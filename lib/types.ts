/** TinyStep core types. */
export type GoalArea = 'health' | 'money' | 'learning' | 'home' | 'kindness' | 'custom';
export const GOAL_AREAS: { id: GoalArea; label: string; icon: string; hint: string }[] = [
  { id: 'health', label: 'Health', icon: 'heart-outline', hint: 'Move, sleep, eat a little better' },
  { id: 'money', label: 'Money', icon: 'wallet-outline', hint: 'Save, track, spend on purpose' },
  { id: 'learning', label: 'Learning', icon: 'book-outline', hint: 'Read, practise, build a skill' },
  { id: 'home', label: 'Home', icon: 'home-outline', hint: 'Tidy, fix, make it calm' },
  { id: 'kindness', label: 'Kindness', icon: 'people-outline', hint: 'Reach out, help, thank' },
  { id: 'custom', label: 'Custom', icon: 'sparkles-outline', hint: 'Your own goal, your words' },
];
export interface LadderStep { day: number; title: string; minutes: number; }
export interface Goal {
  id: string;
  area: GoalArea;
  title: string;
  ladder: LadderStep[];
  /** Day numbers (1 to 14) checked off. */
  doneDays: number[];
  /** ISO dates (yyyy-mm-dd) a step was checked, for streaks. */
  doneDates: string[];
  startedAt: number;
  demo?: boolean;
}
export interface GoalInput { area: GoalArea; title: string; }
export type CoachKind = 'encourage' | 'restart' | 'buddy';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export interface HistoryEntry {
  id: string; at: number; title: string;
  kind: 'goal' | 'step' | 'coach' | 'review';
  detail: string | null;
}
export const LADDER_DAYS = 14;
export const DISCLAIMER =
  'TinyStep gives general habit guidance only. It is not medical advice and not financial advice. For health or money decisions, talk to a qualified professional.';
