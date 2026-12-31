package com.aryanmouli.tinystep;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class CoachControllerTest {

  private CoachController controllerWithoutKey() {
    StepLadderEngine engine = new StepLadderEngine();
    GeminiClient gemini = new GeminiClient(
        "", "gemini-3.5-flash-lite", "https://example.invalid/",
        HttpClient.newHttpClient(), new ObjectMapper(), engine);
    return new CoachController(gemini, engine);
  }

  @Test
  void healthReportsDemoWithoutKey() {
    Map<String, String> health = controllerWithoutKey().health();
    assertEquals("ok", health.get("status"));
    assertEquals("tinystep", health.get("app"));
    assertEquals("demo", health.get("coach"));
  }

  @Test
  void coachFallsBackToLabelledDemo() {
    CoachDtos.GoalDto goal = new CoachDtos.GoalDto(
        "learning", "Read daily", List.of(1), List.of(), List.of());
    CoachDtos.CoachResponse response = controllerWithoutKey().coach(
        new CoachDtos.CoachRequest("encourage", goal, ""));
    assertEquals("demo", response.source());
    assertTrue(response.message().contains("Read daily"));
  }

  @Test
  void coachHandlesEmptyRequest() {
    CoachDtos.CoachResponse response = controllerWithoutKey().coach(null);
    assertEquals("demo", response.source());
    assertTrue(!response.message().isBlank());
  }
}
