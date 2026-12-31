import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, StepCard } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, type CoachKind, type CoachResult } from '@/lib/types';

const KINDS: { id: CoachKind; label: string; icon: string }[] = [
  { id: 'encourage', label: 'Encourage me', icon: 'heart-outline' },
  { id: 'restart', label: 'Restart after a missed day', icon: 'refresh-outline' },
  { id: 'buddy', label: 'Message my buddy', icon: 'people-outline' },
];

export default function CoachScreen() {
  const { goals, recordHistory } = useApp();
  const r = useResponsive();
  const [goalId, setGoalId] = useState<string | null>(null);
  const goal = useMemo(() => goals.find((g) => g.id === goalId) ?? goals[0] ?? null, [goals, goalId]);
  const [kind, setKind] = useState<CoachKind>('encourage');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);

  const runCoach = async () => {
    setBusy(true);
    try {
      const res = await coachMessage(kind, goal, note);
      setResult(res);
      recordHistory('Coach: ' + KINDS.find((k) => k.id === kind)?.label, 'coach', goal?.title ?? null);
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!question.trim()) return;
    setBusy(true);
    try {
      setAnswer(await coachAnswer(question, goal));
    } finally { setBusy(false); }
  };
  const form = (
    <View style={styles.pane}>
      <GlassCard>
        <Text style={styles.cardTitle}>Plain words coach</Text>
        <Text style={styles.body}>An encouragement note, a restart plan after a missed day, or a message for your accountability buddy. Written from your real steps.</Text>
        {goals.length > 1 ? (
          <View style={styles.chipsRow}>
            {goals.map((g) => (
              <Chip key={g.id} label={g.title.replace(/^Demo:\s*/, '')}
                selected={goal?.id === g.id} onPress={() => setGoalId(g.id)} />
            ))}
          </View>
        ) : null}
        <View style={styles.chipsRow}>
          {KINDS.map((k) => (
            <Chip key={k.id} label={k.label} icon={k.icon}
              selected={kind === k.id} onPress={() => setKind(k.id)} />
          ))}
        </View>
        <Field label="Anything on your mind? (optional)" placeholder="Yesterday got away from me"
          value={note} onChangeText={setNote} />
        {busy ? <BouncingDots /> : <PrimaryButton label="Write it for me" onPress={() => void runCoach()} />}
      </GlassCard>
      <StepCard>
        <Text style={styles.cardTitle}>Ask a quick question</Text>
        <Field label="Your question" placeholder="What is my step today?"
          value={question} onChangeText={setQuestion} />
        {busy ? <BouncingDots /> : <PrimaryButton label="Ask" tone="violet" onPress={() => void ask()} />}
        {answer ? (
          <View style={styles.answerBox}>
            <Badge label={answer.source === 'live' ? 'LIVE' : 'DEMO'} tone={answer.source === 'live' ? 'live' : 'demo'} />
            <Text style={styles.body}>{answer.text}</Text>
          </View>
        ) : null}
      </StepCard>
    </View>
  );
  const output = (
    <View style={styles.pane}>
      <SectionTitle>Your note</SectionTitle>
      {result ? (
        <Rise index={0}>
          <StepCard highlight>
            <Badge label={result.source === 'live' ? 'LIVE COACH' : 'DEMO COACH'} tone={result.source === 'live' ? 'live' : 'demo'} />
            <Text style={styles.message}>{result.message}</Text>
            {result.tips.map((tip, i) => (
              <Text key={i} style={styles.body}>• {tip}</Text>
            ))}
          </StepCard>
        </Rise>
      ) : (
        <StepCard>
          <Text style={styles.body}>Your note will appear here. DEMO means it was written on your device from your real steps. LIVE means the server coach wrote it.</Text>
        </StepCard>
      )}
      <Text style={styles.caption}>{DISCLAIMER}</Text>
    </View>
  );
  return (
    <Screen eyebrow="TINYSTEP · COACH" title="Words for the climb"
      sub="Honest encouragement, a kind restart, or a buddy message ready to send.">
      {r.twoPane ? <View style={styles.twoPane}>{form}{output}</View> : (<>{form}{output}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  pane: { flex: 1, gap: 16, minWidth: 0 },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  cardTitle: { ...type.subtitle, color: palette.star },
  body: { ...type.body, color: palette.starSoft },
  message: { fontSize: 17, lineHeight: 25, color: palette.star },
  caption: { ...type.caption, color: palette.starLight, textAlign: 'center', lineHeight: 18 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  answerBox: { gap: 8, marginTop: 4 },
});
