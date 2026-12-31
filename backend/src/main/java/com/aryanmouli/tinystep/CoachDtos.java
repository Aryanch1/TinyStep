package com.aryanmouli.tinystep;

import java.util.List;

/** Request and response shapes for POST /api/coach. */
public final class CoachDtos {
  private CoachDtos() {}

  public record LadderStepDto(Integer day, String title, Integer minutes) {}

  public record GoalDto(
      String area,
      String title,
      List<Integer> doneDays,
      List<String> doneDates,
      List<LadderStepDto> ladder) {}

  public record CoachRequest(String kind, GoalDto goal, String note) {}

  public record CoachResponse(
      String message, List<String> tips, String source, int doneCount, int nextDay) {}
}
