package com.aryanmouli.tinystep;

import java.util.Map;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * POST /api/coach answers with the live Gemini coach when
 * GEMINI_API_KEY is configured, and with the labelled demo coach
 * (source "demo") otherwise. The response always says which.
 */
@RestController
@CrossOrigin(origins = "*")
public class CoachController {

  private final GeminiClient gemini;
  private final StepLadderEngine engine;

  public CoachController(GeminiClient gemini, StepLadderEngine engine) {
    this.gemini = gemini;
    this.engine = engine;
  }

  @GetMapping("/api/health")
  public Map<String, String> health() {
    return Map.of("status", "ok", "app", "tinystep",
        "coach", gemini.isConfigured() ? "live" : "demo");
  }

  @PostMapping("/api/coach")
  public CoachDtos.CoachResponse coach(
      @RequestBody(required = false) CoachDtos.CoachRequest request) {
    CoachDtos.CoachRequest r = request == null
        ? new CoachDtos.CoachRequest("encourage", null, "") : request;
    if (gemini.isConfigured()) {
      try {
        return gemini.coach(r);
      } catch (Exception e) {
        return engine.demoCoach(r);
      }
    }
    return engine.demoCoach(r);
  }
}
