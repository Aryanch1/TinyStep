package com.aryanmouli.tinystep;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Mirror of the on-device engine in lib/steps.ts: a 14 day ladder of
 * tiny steps (2 to 10 minutes each) per goal area, today's next
 * step, progress, streaks, and the labelled demo coach.
 * Resolutions fail on size, not willpower. General habit guidance
 * only: not medical advice, not financial advice.
 */
@Component
public class StepLadderEngine {

  public static final int LADDER_DAYS = 14;

  public record LadderStep(int day, String title, int minutes) {}

  public record Assessment(int doneCount, int nextDay, int percent, int streak) {}

  private static final Map<String, List<String>> LADDERS = Map.of(
      "health", List.of(
          "Walk to the end of your street and back",
          "Drink one full glass of water before coffee",
          "Stretch your neck and shoulders for two minutes",
          "Take the stairs once today",
          "Put one vegetable on your plate",
          "Walk for five minutes after one meal",
          "Lights out ten minutes earlier tonight",
          "Do ten slow squats, holding a chair if needed",
          "Walk for seven minutes, any pace",
          "Swap one sweet drink for water",
          "Stretch for five minutes before bed",
          "Walk for eight minutes and notice three things",
          "Prep tomorrow: shoes by the door, water bottle filled",
          "Walk for ten minutes and pick next week's tiny step"),
      "money", List.of(
          "Open your banking app and just look at the balance",
          "Move one small amount to savings, even one dollar",
          "Write down yesterday's spending from memory",
          "Cancel or pause one thing you no longer use",
          "Check one bill for a charge you do not recognise",
          "Pack one meal or drink instead of buying it",
          "List three things you already own and enjoy",
          "Move a slightly bigger amount to savings",
          "Compare one regular price with one alternative",
          "Set one spending limit for the weekend",
          "Read one page about saving or investing basics",
          "Tidy your wallet and cards for five minutes",
          "Name one thing you are saving for, in writing",
          "Review the two weeks and set next week's amount"),
      "learning", List.of(
          "Open the book or course and read one page",
          "Write down one thing you want to understand",
          "Watch or read for five minutes, phone face down",
          "Teach one idea out loud to an empty room",
          "Do one practice question or one small exercise",
          "Write three lines about what you learned",
          "Review yesterday's notes for three minutes",
          "Read for seven minutes before any scrolling",
          "Make one flashcard or one worked example",
          "Ask one question in a forum, class, or to a friend",
          "Redo one thing you got wrong, slowly",
          "Build or write one tiny piece of the skill",
          "Summarise the two weeks in five lines",
          "Choose the next tiny topic and read its first page"),
      "home", List.of(
          "Clear one small surface completely",
          "Put five things back where they belong",
          "Empty one bin and replace the bag",
          "Wipe the kitchen counter for two minutes",
          "Sort one drawer, keep only what you use",
          "Make the bed, however simply",
          "Water the plants or open a window for fresh air",
          "Clear the entryway so shoes have one home",
          "Clean one shelf for seven minutes",
          "Fix or list one small repair you keep seeing",
          "Fold or hang the clothes chair, all of it",
          "Vacuum or sweep one room",
          "Set out tomorrow's things in one calm spot",
          "Walk through and enjoy one corner you improved"),
      "kindness", List.of(
          "Send one thank you message to someone",
          "Hold a door and make eye contact, smile",
          "Ask one person how their day really is",
          "Leave one kind comment somewhere it matters",
          "Offer one small help you can finish today",
          "Text a friend you have not spoken to in a while",
          "Thank someone whose work is usually invisible",
          "Share one useful thing: a link, a tip, a snack",
          "Listen for five minutes without fixing anything",
          "Write one short note and leave it to be found",
          "Check on a neighbour or relative, briefly",
          "Give one honest compliment, specific and true",
          "Plan one small kind thing for next week",
          "Tell your buddy one good thing about them"),
      "custom", List.of(
          "Write the goal in one plain sentence",
          "Do the smallest possible version for two minutes",
          "Put the tools where you will see them",
          "Tell one person what you are starting",
          "Do it again, same tiny size",
          "Note what made it easy or hard, in one line",
          "Rest or repeat the easiest step, your choice",
          "Add one minute, only if it still feels easy",
          "Do it at the same time as yesterday",
          "Remove one small obstacle in your way",
          "Do the tiny version even if the day is messy",
          "Look back at day one and notice the difference",
          "Prepare tomorrow's step tonight",
          "Finish the ladder and choose the next tiny goal"));

  /** Minutes ramp: 2 minutes on day 1, growing gently to 10 by day 14. */
  public int minutesForDay(int day) {
    int d = Math.max(1, Math.min(LADDER_DAYS, day));
    return (int) Math.round(2 + ((d - 1) * 8.0) / (LADDER_DAYS - 1));
  }

  public List<LadderStep> buildLadder(String area) {
    List<String> titles = LADDERS.getOrDefault(
        area == null ? "custom" : area.toLowerCase(), LADDERS.get("custom"));
    List<LadderStep> ladder = new ArrayList<>();
    for (int i = 0; i < LADDER_DAYS; i++) {
      ladder.add(new LadderStep(i + 1, titles.get(i), minutesForDay(i + 1)));
    }
    return ladder;
  }

  /** The next unchecked day (1 to 14), or 0 when the ladder is complete. */
  public int nextDay(List<Integer> doneDays) {
    Set<Integer> done = new HashSet<>(doneDays == null ? List.of() : doneDays);
    for (int day = 1; day <= LADDER_DAYS; day++) {
      if (!done.contains(day)) return day;
    }
    return 0;
  }

  public int progressPercent(List<Integer> doneDays) {
    if (doneDays == null) return 0;
    long done = doneDays.stream().filter(d -> d != null && d >= 1 && d <= LADDER_DAYS)
        .distinct().count();
    return (int) Math.round(done * 100.0 / LADDER_DAYS);
  }

  /**
   * Current streak in days from done dates (ISO yyyy-mm-dd). Today
   * counts if done; if not, the streak runs through yesterday.
   */
  public int currentStreak(List<String> doneDates, LocalDate today) {
    Set<String> set = new HashSet<>(doneDates == null ? List.of() : doneDates);
    LocalDate cursor = today;
    if (!set.contains(cursor.toString())) cursor = cursor.minusDays(1);
    int streak = 0;
    while (set.contains(cursor.toString())) {
      streak++;
      cursor = cursor.minusDays(1);
    }
    return streak;
  }

  public Assessment assess(CoachDtos.GoalDto goal) {
    if (goal == null) return new Assessment(0, 1, 0, 0);
    List<Integer> doneDays = goal.doneDays() == null ? List.of() : goal.doneDays();
    int doneCount = (int) doneDays.stream()
        .filter(d -> d != null && d >= 1 && d <= LADDER_DAYS).distinct().count();
    return new Assessment(
        doneCount,
        nextDay(doneDays),
        progressPercent(doneDays),
        currentStreak(goal.doneDates(), LocalDate.now()));
  }

  private LadderStep nextStep(CoachDtos.GoalDto goal, Assessment a) {
    if (a.nextDay() == 0) return null;
    List<LadderStep> ladder = buildLadder(goal == null ? "custom" : goal.area());
    return ladder.get(a.nextDay() - 1);
  }

  public CoachDtos.CoachResponse demoCoach(CoachDtos.CoachRequest request) {
    CoachDtos.GoalDto goal = request == null ? null : request.goal();
    String kind = request == null || request.kind() == null ? "encourage" : request.kind();
    String note = request == null || request.note() == null ? "" : request.note().trim();
    String extra = note.isBlank() ? "" : " You said: \"" + note + "\".";
    Assessment a = assess(goal);
    if (goal == null || goal.title() == null || goal.title().isBlank()) {
      return new CoachDtos.CoachResponse(
          "Pick one goal area first, and I will help you word the next tiny step." + extra,
          List.of(
              "Start with the goal that feels lightest, not the biggest one.",
              "Two minutes counts. That is the whole idea.",
              "General habit guidance only, not medical or financial advice."),
          "demo", 0, 1);
    }
    LadderStep next = nextStep(goal, a);
    String message;
    switch (kind) {
      case "buddy" -> message = next == null
          ? "Hi! I finished my 14 day TinyStep ladder for \"" + goal.title()
              + "\". Fourteen tiny steps, done. Thanks for being in my corner."
          : "Hi! I am on day " + next.day() + " of 14 for \"" + goal.title() + "\" ("
              + a.doneCount() + " steps done). Today is tiny: "
              + next.title().toLowerCase() + " (" + next.minutes()
              + " minutes). Could you check in on me tonight? A short \"did you do your step?\" is perfect.";
      case "restart" -> message = "A missed day is information, not failure." + extra
          + " Your goal \"" + goal.title() + "\" is still here, and so are your "
          + a.doneCount() + " finished steps. Do not double up to catch up. "
          + (next == null
              ? "The ladder is complete, so pick the next tiny goal when you are ready."
              : "Restart with day " + next.day() + ", shrunk to one minute: "
                  + next.title().toLowerCase() + ".");
      default -> message = "For \"" + goal.title() + "\" you have finished "
          + a.doneCount() + " of 14 steps (" + a.percent() + "%), with a current streak of "
          + a.streak() + (a.streak() == 1 ? " day" : " days") + "." + extra + " "
          + (next == null
              ? "The ladder is complete. Enjoy the view from the top step."
              : "Today is only day " + next.day() + ": " + next.title().toLowerCase()
                  + ", about " + next.minutes() + " minutes.");
    }
    List<String> tips = switch (kind) {
      case "buddy" -> List.of(
          "Send it as is, or change the name and one detail.",
          "Ask for one check in tonight, not daily pressure.",
          "Thank them either way. Buddies stay when it stays light.");
      case "restart" -> List.of(
          "Never miss twice on purpose: make the restart step almost too easy.",
          "Put the step next to something you already do every day.",
          "General habit guidance only, not medical or financial advice.");
      default -> List.of(
          "Small enough for a bad day beats perfect on a good day.",
          "Check the step off right after you do it. The glow is the reward.",
          "General habit guidance only, not medical or financial advice.");
    };
    return new CoachDtos.CoachResponse(message, tips, "demo", a.doneCount(), a.nextDay());
  }
}
