import { buddyMessage, todayStep, weeklyReview } from './steps';
import type { CoachKind, CoachResult, Goal } from './types';
/**
 * On-device DEMO coach. Used when no backend is reachable, and always
 * labelled DEMO in the UI. Plain words, honest, never medical or
 * financial advice.
 */
export function demoCoach(kind: CoachKind, goal: Goal | null, note: string): CoachResult {
  const extra = note.trim() ? ' You said: "' + note.trim() + '".' : '';
  if (!goal) {
    return {
      message: 'Pick one goal area first, and I will help you word the next tiny step.' + extra,
      tips: ['Start with the goal that feels lightest, not the biggest one.',
        'Two minutes counts. That is the whole idea.',
        'General habit guidance only, not medical or financial advice.'],
      source: 'demo',
    };
  }
  const next = todayStep(goal);
  const review = weeklyReview(goal);
  if (kind === 'buddy') {
    return {
      message: buddyMessage(goal),
      tips: ['Send it as is, or change the name and one detail.',
        'Ask for one check in tonight, not daily pressure.',
        'Thank them either way. Buddies stay when it stays light.'],
      source: 'demo',
    };
  }
  if (kind === 'restart') {
    return {
      message: 'A missed day is information, not failure.' + extra + ' Your goal "' + goal.title +
        '" is still here, and so are your ' + goal.doneDays.length + ' finished steps. Do not double up to catch up. ' +
        (next
          ? 'Restart with day ' + next.day + ', shrunk to one minute: ' + next.title.toLowerCase() + '.'
          : 'The ladder is complete, so pick the next tiny goal when you are ready.'),
      tips: ['Never miss twice on purpose: make the restart step almost too easy.',
        'Put the step next to something you already do every day.',
        'General habit guidance only, not medical or financial advice.'],
      source: 'demo',
    };
  }
  return {
    message: review.headline + extra + ' For "' + goal.title + '" you have finished ' +
      goal.doneDays.length + ' of 14 steps (' + review.percent + '%), with a current streak of ' +
      review.streak + (review.streak === 1 ? ' day' : ' days') + '. ' +
      (next
        ? 'Today is only day ' + next.day + ': ' + next.title.toLowerCase() + ', about ' + next.minutes + ' minutes.'
        : 'The ladder is complete. Enjoy the view from the top step.'),
    tips: ['Small enough for a bad day beats perfect on a good day.',
      'Check the step off right after you do it. The glow is the reward.',
      'General habit guidance only, not medical or financial advice.'],
    source: 'demo',
  };
}
export function demoAnswer(question: string, goal: Goal | null): string {
  const q = question.trim().toLowerCase();
  if (!goal) return 'Pick a goal first, then ask me about its next step.';
  const next = todayStep(goal);
  if (q.includes('miss') || q.includes('restart') || q.includes('fail')) {
    return demoCoach('restart', goal, '').message;
  }
  if (q.includes('buddy') || q.includes('friend') || q.includes('accountab')) {
    return buddyMessage(goal);
  }
  if (next) {
    return 'Today is day ' + next.day + ' of 14 for "' + goal.title + '": ' + next.title +
      ' (about ' + next.minutes + ' minutes). On a bad day, one minute of it still counts.';
  }
  return 'Your ladder for "' + goal.title + '" is complete. Pick the next tiny goal when ready.';
}
