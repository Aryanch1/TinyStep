import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, Field, GhostButton, GlassCard, PrimaryButton, ProgressStones, Rise, Screen, SectionTitle, StepCard } from '@/components/ui';
import { buildLadder, progressPercent, todayStep, validateGoalTitle } from '@/lib/steps';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, GOAL_AREAS, type GoalArea } from '@/lib/types';

export default function GoalsScreen() {
  const router = useRouter();
  const { goals, addGoal, deleteGoal, recordHistory, demoActive, clearDemo } = useApp();
  const r = useResponsive();
  const [area, setArea] = useState<GoalArea>('health');
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const preview = buildLadder(area);
  const create = () => {
    const problem = validateGoalTitle(title);
    if (problem) { setError(problem); return; }
    const goal = addGoal({ area, title });
    recordHistory('Goal started', 'goal', goal.title);
    setTitle(''); setError(null);
    router.replace('/');
  };
  const form = (
    <View style={styles.pane}>
      <GlassCard>
        <Text style={styles.cardTitle}>Pick a goal area</Text>
        <View style={styles.chipsRow}>
          {GOAL_AREAS.map((a) => (
            <Chip key={a.id} label={a.label} icon={a.icon}
              selected={area === a.id} onPress={() => setArea(a.id)} />
          ))}
        </View>
        <Text style={styles.body}>{GOAL_AREAS.find((a) => a.id === area)?.hint}. Your ladder is 14 tiny steps, 2 to 10 minutes each.</Text>
        <Field label="Your goal, in your words" placeholder="Walk a little every day"
          value={title} onChangeText={setTitle} autoCapitalize="sentences" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label="Build my 14 day ladder" onPress={create} />
      </GlassCard>
      <StepCard>
        <Text style={styles.kicker}>LADDER PREVIEW · FIRST THREE STEPS</Text>
        {preview.slice(0, 3).map((s) => (
          <Text key={s.day} style={styles.body}>Day {s.day} ({s.minutes} min): {s.title}</Text>
        ))}
        <Text style={styles.body}>Then eleven more, growing gently to 10 minutes by day 14.</Text>
      </StepCard>
    </View>
  );
  const list = (
    <View style={styles.pane}>
      <SectionTitle>Your goals</SectionTitle>
      {goals.length === 0 ? (
        <StepCard><Text style={styles.body}>No goals yet. Your first ladder takes ten seconds to build.</Text></StepCard>
      ) : goals.map((g, i) => {
        const next = todayStep(g);
        return (
          <Rise key={g.id} index={Math.min(i, 5)}>
            <StepCard highlight={!!next}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>{g.title}</Text>
                {g.demo ? <Badge label="DEMO" /> : null}
              </View>
              <Text style={styles.body}>
                {GOAL_AREAS.find((a) => a.id === g.area)?.label} · {g.doneDays.length} of 14 done · {progressPercent(g)}%
                {next ? ' · next: day ' + next.day : ' · complete'}
              </Text>
              <ProgressStones done={g.doneDays.length} total={14} label={g.doneDays.length + ' of 14 steps done'} />
              <GhostButton label="Remove this goal" onPress={() => deleteGoal(g.id)} />
            </StepCard>
          </Rise>
        );
      })}
      {demoActive ? <GhostButton label="Remove all demo goals" onPress={clearDemo} /> : null}
      <Text style={styles.caption}>{DISCLAIMER}</Text>
    </View>
  );
  return (
    <Screen eyebrow="TINYSTEP · GOALS" title="Choose your climb"
      sub="One goal, fourteen tiny steps. Small enough for a bad day.">
      {r.twoPane ? <View style={styles.twoPane}>{form}{list}</View> : (<>{form}{list}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  pane: { flex: 1, gap: 16, minWidth: 0 },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  cardTitle: { ...type.subtitle, color: palette.star, flex: 1 },
  body: { ...type.body, color: palette.starSoft },
  caption: { ...type.caption, color: palette.starLight, textAlign: 'center', lineHeight: 18 },
  kicker: { ...type.label, color: palette.mint },
  error: { ...type.body, color: palette.error },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
