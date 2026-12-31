import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Screen, SectionTitle, StepCard } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

export default function HelpScreen() {
  return (
    <Screen eyebrow="TINYSTEP · HELP" title="How TinyStep works"
      sub="Why tiny steps work, and how to use each part of the app.">
      <GlassCard>
        <Text style={styles.cardTitle}>The idea in one line</Text>
        <Text style={styles.body}>
          Resolutions fail on size, not willpower. A step small enough to do on a bad day keeps the chain alive, and the chain is what changes you.
        </Text>
      </GlassCard>
      <SectionTitle>Your 14 day ladder</SectionTitle>
      <StepCard>
        <Text style={styles.body}>
          Pick a goal area (health, money, learning, home, kindness, or custom) and name your goal in your words. TinyStep builds 14 steps, starting at 2 minutes and growing gently to 10 minutes by day 14. Check off today&apos;s step on the Today tab; the step stone lights up mint.
        </Text>
        <Text style={styles.body}>
          Bad day? Every step has a one minute version. Showing up tiny beats skipping perfectly.
        </Text>
      </StepCard>
      <SectionTitle>Streaks and weekly review</SectionTitle>
      <StepCard>
        <Text style={styles.body}>
          The Review tab shows steps this week, your current streak, your best streak, and how much of the ladder is done. A streak is a signal, not a judge. Missed a day? Restart small, never double up.
        </Text>
      </StepCard>
      <SectionTitle>The coach</SectionTitle>
      <StepCard>
        <Text style={styles.body}>
          The coach writes an encouragement note, a restart plan after a missed day, or a message to an accountability buddy, from your real steps. DEMO means it was written on your device. LIVE means the server coach wrote it.
        </Text>
      </StepCard>
      <SectionTitle>Demo goals and accounts</SectionTitle>
      <StepCard>
        <Text style={styles.body}>
          Three demo goals are labelled DEMO and can be removed any time from Goals or Profile. Guest mode lasts for this visit only. Your goals and history are stored on this device.
        </Text>
      </StepCard>
      <Text style={styles.caption}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  cardTitle: { ...type.subtitle, color: palette.star },
  body: { ...type.body, color: palette.starSoft },
  caption: { ...type.caption, color: palette.starLight, textAlign: 'center', lineHeight: 18 },
});
