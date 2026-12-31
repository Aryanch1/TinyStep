package com.aryanmouli.tinystep;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Calls Google Gemini (gemini-3.5-flash-lite) through the
 * OpenAI-compatible endpoint for a plain words habit coach reply as
 * strict JSON. The key comes from GEMINI_API_KEY only; when unset or
 * the call fails, the caller falls back to the labelled demo coach.
 */
@Service
public class GeminiClient {

  private static final String SYSTEM_PROMPT =
      "You are a plain words habit coach for TinyStep, an app that breaks one goal into a 14 day "
          + "ladder of tiny 2 to 10 minute steps. Reply with ONLY a JSON object, no markdown "
          + "fences, with fields message (string under 160 words, warm and concrete; encourage = "
          + "encouragement note, restart = restart plan after a missed day, buddy = a short message "
          + "to an accountability buddy) and tips (array of 3 short sentences). Never shame a "
          + "missed day. General habit guidance only: not medical advice, not financial advice.";

  private final String apiKey;
  private final String model;
  private final String baseUrl;
  private final HttpClient http;
  private final ObjectMapper mapper;
  private final StepLadderEngine engine;

  @Autowired
  public GeminiClient(
      @Value("${tinystep.gemini.api-key:}") String apiKey,
      @Value("${tinystep.gemini.model:gemini-3.5-flash-lite}") String model,
      @Value("${tinystep.gemini.base-url:https://generativelanguage.googleapis.com/v1beta/openai/}")
          String baseUrl,
      StepLadderEngine engine) {
    this(apiKey, model, baseUrl,
        HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build(),
        new ObjectMapper(), engine);
  }

  GeminiClient(String apiKey, String model, String baseUrl, HttpClient http,
      ObjectMapper mapper, StepLadderEngine engine) {
    this.apiKey = apiKey == null ? "" : apiKey.trim();
    this.model = model;
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    this.http = http;
    this.mapper = mapper;
    this.engine = engine;
  }

  public boolean isConfigured() {
    return !apiKey.isBlank();
  }

  public CoachDtos.CoachResponse coach(CoachDtos.CoachRequest r) throws Exception {
    if (!isConfigured()) throw new IllegalStateException("GEMINI_API_KEY is not set");
    StepLadderEngine.Assessment a = engine.assess(r.goal());
    String goalTitle = r.goal() == null || r.goal().title() == null ? "none yet" : r.goal().title();
    String userPrompt = "Kind: " + (r.kind() == null ? "encourage" : r.kind())
        + ". Goal: " + goalTitle + ". Steps done: " + a.doneCount() + " of 14 ("
        + a.percent() + "%). Current streak: " + a.streak() + " days. Next day: "
        + (a.nextDay() == 0 ? "ladder complete" : a.nextDay()) + "."
        + (r.note() == null || r.note().isBlank() ? "" : " Note: " + r.note());
    var body = mapper.createObjectNode();
    body.put("model", model);
    body.put("temperature", 0.6);
    var messages = body.putArray("messages");
    messages.addObject().put("role", "system").put("content", SYSTEM_PROMPT);
    messages.addObject().put("role", "user").put("content", userPrompt);
    HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create(baseUrl + "chat/completions"))
        .timeout(Duration.ofSeconds(30))
        .header("Content-Type", "application/json")
        .header("Authorization", "Bearer " + apiKey)
        .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)))
        .build();
    HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() / 100 != 2) {
      throw new IllegalStateException("Gemini HTTP " + response.statusCode());
    }
    JsonNode root = mapper.readTree(response.body());
    String content = root.path("choices").path(0).path("message").path("content").asText("");
    if (content.isBlank()) throw new IllegalStateException("Empty Gemini reply");
    String cleaned = content.trim()
        .replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
    JsonNode parsed = mapper.readTree(cleaned);
    String message = parsed.path("message").asText("");
    if (message.isBlank()) throw new IllegalStateException("Gemini reply had no message");
    List<String> tips = new ArrayList<>();
    for (JsonNode tip : parsed.path("tips")) {
      if (!tip.asText("").isBlank()) tips.add(tip.asText());
    }
    if (tips.isEmpty()) tips = engine.demoCoach(r).tips();
    return new CoachDtos.CoachResponse(message, tips, "live", a.doneCount(), a.nextDay());
  }
}
