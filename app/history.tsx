import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GhostButton, GlassCard, Rise, Screen, StepCard } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';

export default function HistoryScreen() {
  const { history, clearHistory } = useApp();
  return (
    <Screen eyebrow="TINYSTEP · HISTORY" title="Steps you took"
      sub="Goals started, steps checked off, and coach notes, newest first.">
      {history.length === 0 ? (
        <GlassCard>
          <Text style={styles.body}>Nothing here yet. Check off today&apos;s step and it will glow here.</Text>
        </GlassCard>
      ) : (
        <>
          {history.map((entry, i) => (
            <Rise key={entry.id} index={Math.min(i, 5)}>
              <StepCard>
                <Text style={styles.cardTitle}>{entry.title}</Text>
                {entry.detail ? <Text style={styles.body}>{entry.detail}</Text> : null}
                <Text style={styles.caption}>{new Date(entry.at).toLocaleString()}</Text>
              </StepCard>
            </Rise>
          ))}
          <GhostButton label="Clear history" onPress={clearHistory} />
        </>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  cardTitle: { ...type.subtitle, color: palette.star },
  body: { ...type.body, color: palette.starSoft },
  caption: { ...type.caption, color: palette.starLight },
});
