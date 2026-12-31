import type { Goal, GoalArea, LadderStep } from './types';

export const LADDER_DAYS = 14;
/**
 * TinyStep step engine. Pure logic, no React: build a 14 day ladder
 * of tiny steps (2 to 10 minutes each) for a goal area, find today's
 * step, measure progress and streaks, and summarise the week.
 * Resolutions fail on size, not willpower: every step here is small
 * enough to do on a bad day, so the chain stays alive.
 */
const LADDERS: Record<GoalArea, string[]> = {
  health: [
    'Walk to the end of your street and back',
    'Drink one full glass of water before coffee',
    'Stretch your neck and shoulders for two minutes',
    'Take the stairs once today',
    'Put one vegetable on your plate',
    'Walk for five minutes after one meal',
    'Lights out ten minutes earlier tonight',
    'Do ten slow squats, holding a chair if needed',
    'Walk for seven minutes, any pace',
    'Swap one sweet drink for water',
    'Stretch for five minutes before bed',
    'Walk for eight minutes and notice three things',
    'Prep tomorrow: shoes by the door, water bottle filled',
    'Walk for ten minutes and pick next week\'s tiny step',
  ],
  money: [
    'Open your banking app and just look at the balance',
    'Move one small amount to savings, even one dollar',
    'Write down yesterday\'s spending from memory',
    'Cancel or pause one thing you no longer use',
    'Check one bill for a charge you do not recognise',
    'Pack one meal or drink instead of buying it',
    'List three things you already own and enjoy',
    'Move a slightly bigger amount to savings',
    'Compare one regular price with one alternative',
    'Set one spending limit for the weekend',
    'Read one page about saving or investing basics',
    'Tidy your wallet and cards for five minutes',
    'Name one thing you are saving for, in writing',
    'Review the two weeks and set next week\'s amount',
  ],
  learning: [
    'Open the book or course and read one page',
    'Write down one thing you want to understand',
    'Watch or read for five minutes, phone face down',
    'Teach one idea out loud to an empty room',
    'Do one practice question or one small exercise',
    'Write three lines about what you learned',
    'Review yesterday\'s notes for three minutes',
    'Read for seven minutes before any scrolling',
    'Make one flashcard or one worked example',
    'Ask one question in a forum, class, or to a friend',
    'Redo one thing you got wrong, slowly',
    'Build or write one tiny piece of the skill',
    'Summarise the two weeks in five lines',
    'Choose the next tiny topic and read its first page',
  ],
  home: [
    'Clear one small surface completely',
    'Put five things back where they belong',
    'Empty one bin and replace the bag',
    'Wipe the kitchen counter for two minutes',
    'Sort one drawer, keep only what you use',
    'Make the bed, however simply',
    'Water the plants or open a window for fresh air',
    'Clear the entryway so shoes have one home',
    'Clean one shelf for seven minutes',
    'Fix or list one small repair you keep seeing',
    'Fold or hang the clothes chair, all of it',
    'Vacuum or sweep one room',
    'Set out tomorrow\'s things in one calm spot',
    'Walk through and enjoy one corner you improved',
  ],
  kindness: [
    'Send one thank you message to someone',
    'Hold a door and make eye contact, smile',
    'Ask one person how their day really is',
    'Leave one kind comment somewhere it matters',
    'Offer one small help you can finish today',
    'Text a friend you have not spoken to in a while',
    'Thank someone whose work is usually invisible',
    'Share one useful thing: a link, a tip, a snack',
    'Listen for five minutes without fixing anything',
    'Write one short note and leave it to be found',
    'Check on a neighbour or relative, briefly',
    'Give one honest compliment, specific and true',
    'Plan one small kind thing for next week',
    'Tell your buddy one good thing about them',
  ],
  custom: [
    'Write the goal in one plain sentence',
    'Do the smallest possible version for two minutes',
    'Put the tools where you will see them',
    'Tell one person what you are starting',
    'Do it again, same tiny size',
    'Note what made it easy or hard, in one line',
    'Rest or repeat the easiest step, your choice',
    'Add one minute, only if it still feels easy',
    'Do it at the same time as yesterday',
    'Remove one small obstacle in your way',
    'Do the tiny version even if the day is messy',
    'Look back at day one and notice the difference',
    'Prepare tomorrow\'s step tonight',
    'Finish the ladder and choose the next tiny goal',
  ],
};
/** Minutes ramp: 2 minutes on day 1, growing gently to 10 by day 14. */
export function minutesForDay(day: number): number {
  const d = Math.max(1, Math.min(LADDER_DAYS, Math.round(day) || 1));
  return Math.round(2 + ((d - 1) * 8) / (LADDER_DAYS - 1));
}
export function buildLadder(area: GoalArea): LadderStep[] {
  const titles = LADDERS[area] ?? LADDERS.custom;
  return titles.slice(0, LADDER_DAYS).map((title, i) => ({
    day: i + 1, title, minutes: minutesForDay(i + 1),
  }));
}
export function validateGoalTitle(title: string): string | null {
  const clean = title.trim();
  if (!clean) return 'Give your goal a short name first.';
  if (clean.length < 3) return 'That name is a little too short. Three characters or more.';
  if (clean.length > 80) return 'Keep the name under 80 characters so it fits on a step stone.';
  return null;
}
/** The next unchecked day, or null when the ladder is complete. */
export function todayStep(goal: Goal): LadderStep | null {
  for (const step of goal.ladder) {
    if (!goal.doneDays.includes(step.day)) return step;
  }
  return null;
}
export function progressPercent(goal: Goal): number {
  if (goal.ladder.length === 0) return 0;
  const done = goal.doneDays.filter((d) => d >= 1 && d <= goal.ladder.length).length;
  return Math.round((done / goal.ladder.length) * 100);
}
export function isComplete(goal: Goal): boolean {
  return goal.ladder.length > 0 && todayStep(goal) === null;
}
export function isoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}
/**
 * Current streak in days from a set of done dates. Today counts if
 * done; if today is not done yet, the streak runs through yesterday
 * so a morning check does not break the chain.
 */
export function currentStreak(doneDates: string[], today: Date = new Date()): number {
  const set = new Set(doneDates);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!set.has(isoDate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (set.has(isoDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
export function longestStreak(doneDates: string[]): number {
  const sorted = [...new Set(doneDates)].sort();
  let best = 0; let run = 0; let prev: Date | null = null;
  for (const iso of sorted) {
    const [y, m, d] = iso.split('-').map(Number);
    const cur = new Date(y, (m ?? 1) - 1, d ?? 1);
    if (prev && Math.round((cur.getTime() - prev.getTime()) / 86400000) === 1) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = cur;
  }
  return best;
}
export interface WeekReview {
  doneThisWeek: number; totalDone: number; percent: number;
  streak: number; bestStreak: number; nextStep: LadderStep | null; headline: string;
}
export function weeklyReview(goal: Goal, today: Date = new Date()): WeekReview {
  const weekAgo = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
  const doneThisWeek = goal.doneDates.filter((iso) => iso >= isoDate(weekAgo) && iso <= isoDate(today)).length;
  const percent = progressPercent(goal);
  const next = todayStep(goal);
  const headline = isComplete(goal)
    ? 'Ladder complete. Fourteen tiny steps, done.'
    : doneThisWeek >= 5
      ? 'A strong week. The chain is holding.'
      : doneThisWeek >= 2
        ? 'A real week. Small steps, still moving.'
        : doneThisWeek === 1
          ? 'One step this week. That still counts.'
          : 'A quiet week. The next step is tiny on purpose.';
  return {
    doneThisWeek, totalDone: goal.doneDays.length, percent,
    streak: currentStreak(goal.doneDates, today),
    bestStreak: longestStreak(goal.doneDates),
    nextStep: next, headline,
  };
}
/** A step small enough for a bad day: shrink today's step, never skip the chain. */
export function badDayVersion(step: LadderStep): string {
  return 'Bad day version: just start "' + step.title.charAt(0).toLowerCase() + step.title.slice(1) +
    '" for one minute. Stopping after one minute still counts as showing up.';
}
export function buddyMessage(goal: Goal): string {
  const next = todayStep(goal);
  const done = goal.doneDays.length;
  if (!next) {
    return 'Hi! Quick update: I finished my 14 day TinyStep ladder for "' + goal.title +
      '". Fourteen tiny steps, done. Thanks for being in my corner. Want to pick a tiny goal together next?';
  }
  return 'Hi! I am on day ' + next.day + ' of 14 for "' + goal.title + '" (' + done +
    ' steps done). Today is tiny: ' + next.title.toLowerCase() + ' (' + next.minutes +
    ' minutes). Could you check in on me tonight? A short "did you do your step?" is perfect.';
}
