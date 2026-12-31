package com.aryanmouli.tinystep;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

class StepLadderEngineTest {

  private final StepLadderEngine engine = new StepLadderEngine();

  @Test
  void everyAreaBuildsA14DayLadder() {
    for (String area : List.of("health", "money", "learning", "home", "kindness", "custom")) {
      List<StepLadderEngine.LadderStep> ladder = engine.buildLadder(area);
      assertEquals(14, ladder.size(), area);
      assertEquals(1, ladder.get(0).day());
      assertEquals(14, ladder.get(13).day());
      assertTrue(ladder.stream().allMatch(s -> s.title().length() > 5));
    }
    assertEquals(14, engine.buildLadder(null).size());
    assertEquals(14, engine.buildLadder("unknown").size());
  }

  @Test
  void minutesRampFrom2To10() {
    assertEquals(2, engine.minutesForDay(1));
    assertEquals(10, engine.minutesForDay(14));
    int prev = 0;
    for (int day = 1; day <= 14; day++) {
      int minutes = engine.minutesForDay(day);
      assertTrue(minutes >= 2 && minutes <= 10);
      assertTrue(minutes >= prev);
      prev = minutes;
    }
    assertEquals(2, engine.minutesForDay(0));
    assertEquals(10, engine.minutesForDay(99));
  }

  @Test
  void nextDayAndProgress() {
    assertEquals(1, engine.nextDay(List.of()));
    assertEquals(3, engine.nextDay(List.of(1, 2, 4)));
    assertEquals(0, engine.nextDay(List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)));
    assertEquals(0, engine.progressPercent(List.of()));
    assertEquals(50, engine.progressPercent(List.of(1, 2, 3, 4, 5, 6, 7)));
    assertEquals(100, engine.progressPercent(List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)));
  }

  @Test
  void currentStreakCountsTodayOrThroughYesterday() {
    LocalDate today = LocalDate.of(2026, 12, 31);
    assertEquals(3, engine.currentStreak(
        List.of("2026-12-29", "2026-12-30", "2026-12-31"), today));
    assertEquals(2, engine.currentStreak(List.of("2026-12-29", "2026-12-30"), today));
    assertEquals(0, engine.currentStreak(List.of("2026-12-28"), today));
    assertEquals(0, engine.currentStreak(List.of(), today));
  }

  @Test
  void demoCoachIsLabelledAndUsesRealProgress() {
    CoachDtos.GoalDto goal = new CoachDtos.GoalDto(
        "health", "Walk daily", List.of(1, 2), List.of(), List.of());
    CoachDtos.CoachResponse encourage = engine.demoCoach(
        new CoachDtos.CoachRequest("encourage", goal, ""));
    assertEquals("demo", encourage.source());
    assertEquals(2, encourage.doneCount());
    assertEquals(3, encourage.nextDay());
    assertTrue(encourage.message().contains("Walk daily"));
    assertEquals(3, encourage.tips().size());

    CoachDtos.CoachResponse restart = engine.demoCoach(
        new CoachDtos.CoachRequest("restart", goal, "busy week"));
    assertTrue(restart.message().contains("missed day"));
    assertTrue(restart.message().contains("busy week"));

    CoachDtos.CoachResponse buddy = engine.demoCoach(
        new CoachDtos.CoachRequest("buddy", goal, ""));
    assertTrue(buddy.message().contains("day 3 of 14"));

    CoachDtos.CoachResponse noGoal = engine.demoCoach(
        new CoachDtos.CoachRequest("encourage", null, ""));
    assertEquals("demo", noGoal.source());
  }
}
