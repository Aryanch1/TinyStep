// Node test for the TinyStep step engine (lib/steps.ts).
// Run: node tests/steps.test.mjs  (Node type-strips the .ts import)
import assert from 'node:assert';
import {
  badDayVersion, buddyMessage, buildLadder, currentStreak, isoDate,
  longestStreak, minutesForDay, progressPercent, todayStep,
  validateGoalTitle, weeklyReview,
} from '../lib/steps.ts';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }
const goal = (extra = {}) => ({
  id: 'g1', area: 'health', title: 'Walk daily',
  ladder: buildLadder('health'), doneDays: [], doneDates: [],
  startedAt: 0, ...extra,
});

check('every area builds a 14 day ladder', () => {
  for (const area of ['health', 'money', 'learning', 'home', 'kindness', 'custom']) {
    const ladder = buildLadder(area);
    assert.equal(ladder.length, 14);
    assert.equal(ladder[0].day, 1);
    assert.equal(ladder[13].day, 14);
    assert.ok(ladder.every((s) => s.title.length > 5));
  }
});
check('minutes ramp from 2 to 10 and stay in range', () => {
  assert.equal(minutesForDay(1), 2);
  assert.equal(minutesForDay(14), 10);
  for (let d = 1; d <= 14; d += 1) {
    assert.ok(minutesForDay(d) >= 2 && minutesForDay(d) <= 10);
    if (d > 1) assert.ok(minutesForDay(d) >= minutesForDay(d - 1));
  }
  assert.equal(minutesForDay(0), 2);
  assert.equal(minutesForDay(99), 10);
});
check('title validation', () => {
  assert.ok(validateGoalTitle(''));
  assert.ok(validateGoalTitle('ab'));
  assert.ok(validateGoalTitle('x'.repeat(81)));
  assert.equal(validateGoalTitle('Walk daily'), null);
});
check('today step is the first unchecked day', () => {
  assert.equal(todayStep(goal()).day, 1);
  assert.equal(todayStep(goal({ doneDays: [1, 2, 4] })).day, 3);
  assert.equal(todayStep(goal({ doneDays: [1,2,3,4,5,6,7,8,9,10,11,12,13,14] })), null);
});
check('progress percent', () => {
  assert.equal(progressPercent(goal()), 0);
  assert.equal(progressPercent(goal({ doneDays: [1,2,3,4,5,6,7] })), 50);
  assert.equal(progressPercent(goal({ doneDays: [1,2,3,4,5,6,7,8,9,10,11,12,13,14] })), 100);
});
check('current streak counts today, or through yesterday', () => {
  const today = new Date(2026, 11, 31);
  assert.equal(currentStreak(['2026-12-29', '2026-12-30', '2026-12-31'], today), 3);
  assert.equal(currentStreak(['2026-12-29', '2026-12-30'], today), 2);
  assert.equal(currentStreak(['2026-12-28'], today), 0);
  assert.equal(currentStreak([], today), 0);
  assert.equal(isoDate(today), '2026-12-31');
});
check('longest streak finds the best run', () => {
  assert.equal(longestStreak(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06']), 3);
  assert.equal(longestStreak([]), 0);
});
check('weekly review summarises the last 7 days', () => {
  const today = new Date(2026, 11, 31);
  const g = goal({ doneDays: [1, 2, 3], doneDates: ['2026-12-29', '2026-12-30', '2026-12-31'] });
  const review = weeklyReview(g, today);
  assert.equal(review.doneThisWeek, 3);
  assert.equal(review.streak, 3);
  assert.equal(review.nextStep.day, 4);
  assert.ok(review.headline.length > 0);
});
check('bad day version shrinks the step to one minute', () => {
  const text = badDayVersion(buildLadder('health')[0]);
  assert.ok(text.includes('one minute'));
});
check('buddy message names the goal and today step', () => {
  const text = buddyMessage(goal({ doneDays: [1] }));
  assert.ok(text.includes('Walk daily'));
  assert.ok(text.includes('day 2 of 14'));
  const doneText = buddyMessage(goal({ doneDays: [1,2,3,4,5,6,7,8,9,10,11,12,13,14] }));
  assert.ok(doneText.includes('finished'));
});
console.log(passed + ' tests passed');
