import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, GlassCard, ProgressStones, Rise, Screen, SectionTitle, StepCard } from '@/components/ui';
import { weeklyReview } from '@/lib/steps';
import { useApp } from '@/lib/store';
import { font, palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

export default function ReviewScreen() {
  const { goals } = useApp();
  const r = useResponsive();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const goal = useMemo(() => goals.find((g) => g.id === selectedId) ?? goals[0] ?? null, [goals, selectedId]);
  if (!goal) {
    return (
      <Screen eyebrow="TINYSTEP · REVIEW" title="Your week" sub="Streaks and weekly reviews appear once you start a goal.">
        <GlassCard><Text style={styles.body}>No goals yet. Pick one on the Goals tab and your first week starts today.</Text></GlassCard>
      </Screen>
    );
  }
  const review = weeklyReview(goal);
  const summary = (
    <View style={styles.pane}>
      <Rise index={0}>
        <GlassCard>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{goal.title}</Text>
            {goal.demo ? <Badge label="DEMO" /> : null}
          </View>
          <Text style={styles.headline}>{review.headline}</Text>
          <ProgressStones done={goal.doneDays.length} total={14} label={goal.doneDays.length + ' of 14 steps done'} />
          <View style={styles.statsRow}>
            <View style={styles.stat}><Text style={styles.statNumber}>{review.doneThisWeek}</Text><Text style={styles.statLabel}>steps this week</Text></View>
            <View style={styles.stat}><Text style={styles.statNumber}>{review.streak}</Text><Text style={styles.statLabel}>day streak</Text></View>
            <View style={styles.stat}><Text style={styles.statNumber}>{review.bestStreak}</Text><Text style={styles.statLabel}>best streak</Text></View>
            <View style={styles.stat}><Text style={styles.statNumber}>{review.percent}%</Text><Text style={styles.statLabel}>ladder done</Text></View>
          </View>
        </GlassCard>
      </Rise>
      {goals.length > 1 ? (
        <View style={styles.chipsRow}>
          {goals.map((g) => (
            <Chip key={g.id} label={g.title.replace(/^Demo:\s*/, '')}
              selected={g.id === goal.id} onPress={() => setSelectedId(g.id)} />
          ))}
        </View>
      ) : null}
    </View>
  );
  const detail = (
    <View style={styles.pane}>
      <SectionTitle>How to read this</SectionTitle>
      <StepCard>
        <Text style={styles.body}>
          {review.nextStep
            ? 'Next step: day ' + review.nextStep.day + ', ' + review.nextStep.title.toLowerCase() +
              ' (about ' + review.nextStep.minutes + ' minutes). One step a day keeps the chain alive.'
            : 'This ladder is complete. Fourteen tiny steps became a finished climb.'}
        </Text>
        <Text style={styles.body}>
          A streak is a friendly signal, not a judge. Missed a day? Shrink the next step to one minute and restart. Never double up to catch up.
        </Text>
        <Text style={styles.body}>
          Resolutions fail on size, not willpower. If a step feels hard twice in a row, it is too big. Make it smaller and keep going.
        </Text>
      </StepCard>
      <Text style={styles.caption}>{DISCLAIMER}</Text>
    </View>
  );
  return (
    <Screen eyebrow="TINYSTEP · REVIEW" title="Your week in steps"
      sub="Honest numbers, gentle words. Progress you can see on the staircase.">
      {r.twoPane ? <View style={styles.twoPane}>{summary}{detail}</View> : (<>{summary}{detail}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  pane: { flex: 1, gap: 16, minWidth: 0 },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  cardTitle: { ...type.subtitle, color: palette.star, flex: 1 },
  headline: { fontFamily: font.display, fontSize: 26, lineHeight: 31, color: palette.mint },
  body: { ...type.body, color: palette.starSoft },
  caption: { ...type.caption, color: palette.starLight, textAlign: 'center', lineHeight: 18 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  stat: { flexGrow: 1, flexBasis: '22%', minWidth: 70, alignItems: 'center', backgroundColor: palette.mintSoft, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 6 },
  statNumber: { fontFamily: font.display, fontSize: 26, color: palette.mint },
  statLabel: { ...type.caption, color: palette.starSoft, textAlign: 'center' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
