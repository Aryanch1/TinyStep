import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, GlassCard, PrimaryButton, ProgressStones, Rise, Screen, SectionTitle, StepCard } from '@/components/ui';
import { badDayVersion, currentStreak, progressPercent, todayStep } from '@/lib/steps';
import { useApp } from '@/lib/store';
import { font, palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, GOAL_AREAS } from '@/lib/types';

export default function TodayScreen() {
  const router = useRouter();
  const { goals, toggleStep, recordHistory } = useApp();
  const r = useResponsive();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const goal = useMemo(
    () => goals.find((g) => g.id === selectedId) ?? goals[0] ?? null,
    [goals, selectedId],
  );
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };
  if (!goal) {
    return (
      <Screen eyebrow="TINYSTEP · TODAY" title="Your staircase" sub="Pick one goal and climb one tiny step a day." refreshing={refreshing} onRefresh={refresh}>
        <GlassCard>
          <Text style={styles.cardTitle}>No goals yet</Text>
          <Text style={styles.body}>Choose a goal area and TinyStep builds your 14 day ladder of 2 to 10 minute steps.</Text>
          <PrimaryButton label="Pick my first goal" onPress={() => router.replace('/goals')} />
        </GlassCard>
        <Text style={styles.caption}>{DISCLAIMER}</Text>
      </Screen>
    );
  }
  const next = todayStep(goal);
  const streak = currentStreak(goal.doneDates);
  const percent = progressPercent(goal);
  const area = GOAL_AREAS.find((a) => a.id === goal.area);
  const staircase = [...goal.ladder].reverse();
  const left = (
    <View style={styles.pane}>
      <Rise index={0}>
        <GlassCard>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{goal.title}</Text>
            {goal.demo ? <Badge label="DEMO" /> : null}
          </View>
          <Text style={styles.body}>{area?.label} · {goal.doneDays.length} of 14 steps done · {percent}%</Text>
          <ProgressStones done={goal.doneDays.length} total={14}
            label={goal.doneDays.length + ' of 14 steps done'} />
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{streak}</Text>
              <Text style={styles.statLabel}>day streak</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{next ? next.minutes : 0}</Text>
              <Text style={styles.statLabel}>minutes today</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{next ? 'Day ' + next.day : 'Done'}</Text>
              <Text style={styles.statLabel}>next step</Text>
            </View>
          </View>
        </GlassCard>
      </Rise>
      {next ? (
        <Rise index={1}>
          <StepCard highlight>
            <Text style={styles.kicker}>TODAY · DAY {next.day} OF 14 · ABOUT {next.minutes} MINUTES</Text>
            <Text style={styles.todayTitle}>{next.title}</Text>
            <Text style={styles.body}>{badDayVersion(next)}</Text>
            <PrimaryButton label="Done. Light this step" onPress={() => {
              toggleStep(goal.id, next.day);
              recordHistory('Step done: day ' + next.day, 'step', goal.title + ' — ' + next.title);
            }} />
          </StepCard>
        </Rise>
      ) : (
        <Rise index={1}>
          <StepCard highlight>
            <Text style={styles.todayTitle}>Ladder complete</Text>
            <Text style={styles.body}>Fourteen tiny steps, done. Pick the next goal while the glow is fresh.</Text>
            <PrimaryButton label="Pick the next goal" onPress={() => router.replace('/goals')} />
          </StepCard>
        </Rise>
      )}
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
  const right = (
    <View style={styles.pane}>
      <SectionTitle>Your staircase</SectionTitle>
      <Text style={styles.body}>Top step first. Tap a step stone to check it off or undo it.</Text>
      {staircase.map((step, i) => {
        const done = goal.doneDays.includes(step.day);
        const isNext = next?.day === step.day;
        const indent = Math.min(i, 7) * (r.twoPane ? 10 : 7);
        return (
          <Rise key={step.day} index={Math.min(i, 6)}>
            <Pressable accessibilityRole="button"
              accessibilityLabel={'Day ' + step.day + ': ' + step.title + (done ? ', done' : '')}
              onPress={() => {
                toggleStep(goal.id, step.day);
                if (!done) recordHistory('Step done: day ' + step.day, 'step', goal.title + ' — ' + step.title);
              }}
              style={[styles.stairStep, { marginLeft: indent },
                done ? styles.stairDone : null, isNext ? styles.stairNext : null]}>
              <View style={[styles.stairBadge, done ? styles.stairBadgeDone : null]}>
                {done
                  ? <Ionicons name="checkmark" size={16} color={palette.inkOnMint} />
                  : <Text style={styles.stairBadgeText}>{step.day}</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.stairTitle, done ? styles.stairTitleDone : null]}>{step.title}</Text>
                <Text style={styles.stairMeta}>Day {step.day} · about {step.minutes} minutes{isNext ? ' · today' : ''}</Text>
              </View>
              {isNext ? <Ionicons name="footsteps" size={20} color={palette.mint} /> : null}
            </Pressable>
          </Rise>
        );
      })}
      <Text style={styles.caption}>{DISCLAIMER}</Text>
    </View>
  );
  return (
    <Screen eyebrow="TINYSTEP · TODAY" title="One tiny step"
      sub="Resolutions fail on size, not willpower. Today's step is small on purpose."
      refreshing={refreshing} onRefresh={refresh}>
      {r.twoPane ? (
        <View style={styles.twoPane}>{left}{right}</View>
      ) : (<>{left}{right}</>)}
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
  todayTitle: { fontFamily: font.display, fontSize: 26, lineHeight: 31, color: palette.star },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 6 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: palette.mintSoft, borderRadius: 18, paddingVertical: 12 },
  statNumber: { fontFamily: font.display, fontSize: 26, color: palette.mint },
  statLabel: { ...type.caption, color: palette.starSoft },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stairStep: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64,
    backgroundColor: palette.glass, borderWidth: 1, borderColor: palette.line,
    borderRadius: 22, paddingHorizontal: 14, paddingVertical: 10,
  },
  stairDone: { backgroundColor: palette.mintSoft, borderColor: palette.mint },
  stairNext: { borderColor: palette.mint, borderWidth: 2, backgroundColor: palette.glassStrong },
  stairBadge: {
    width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center',
    backgroundColor: palette.violetSoft, borderWidth: 1, borderColor: palette.line,
  },
  stairBadgeDone: { backgroundColor: palette.mint, borderColor: palette.mint },
  stairBadgeText: { fontFamily: font.bold, color: palette.star, fontSize: 15 },
  stairTitle: { ...type.bodyStrong, color: palette.star },
  stairTitleDone: { color: palette.mint },
  stairMeta: { ...type.caption, color: palette.starLight, marginTop: 2 },
});
