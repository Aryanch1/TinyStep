import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BouncingDots, Field, GhostButton, NightSky, PrimaryButton } from '@/components/ui';
import { firebaseConfigured } from '@/lib/config';
import { StepMark } from '@/lib/icons';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

export default function WelcomeScreen() {
  const router = useRouter();
  const { signIn, signInWithEmail, signUpWithEmail, resetPasswordForEmail, continueAsGuest } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [mode, setMode] = useState<'menu' | 'login' | 'signup' | 'forgot'>('menu');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(null); setMessage(null);
    try { await fn(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong. Try again.'); }
    finally { setBusy(false); }
  };
  const submit = () => {
    if (!firebaseConfigured) { setError('Accounts are not set up for this app yet. Guest mode works fully until then.'); return; }
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    if (mode === 'signup') {
      if (!name.trim()) { setError('Enter your display name.'); return; }
      if (password !== confirm) { setError('Passwords do not match.'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
      void run(() => signUpWithEmail(name, email, password));
      return;
    }
    void run(() => signInWithEmail(email, password));
  };
  const submitForgot = () => {
    if (!email.trim()) { setError('Enter your email address.'); return; }
    void run(async () => { await resetPasswordForEmail(email); setMessage('Password reset email sent. Check your inbox.'); });
  };

  return (
    <LinearGradient colors={['#1E1A52', '#13103A', '#0C0A2A']} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={styles.safe}>
      <NightSky />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <StepMark size={64} fill={0.7} />
            <Text style={styles.kicker}>TINYSTEP</Text>
            <Text style={styles.display}>One tiny step. Every day.</Text>
            <Text style={styles.intro}>
              Resolutions die by week two because the step is too big, not because you are weak. TinyStep breaks one goal into a 14 day ladder of 2 to 10 minute steps, small enough to do on a bad day, so the chain stays alive.
            </Text>
          </View>
          {mode === 'menu' ? (
            <>
              <PrimaryButton label="Continue with Google" onPress={() => {
                if (!firebaseConfigured) { setError('Accounts are not set up for this app yet. Guest mode works fully until then.'); return; }
                void run(() => signIn());
              }} />
              <View style={styles.gap} />
              <PrimaryButton label="Create account" tone="violet" onPress={() => setMode('signup')} />
              <View style={styles.gap} />
              <GhostButton label="Log in" onPress={() => setMode('login')} />
              <View style={styles.gap} />
              <GhostButton label="Continue without an account" onPress={() => { continueAsGuest(); router.replace('/'); }} />
              <Text style={styles.guestNote}>Guest mode lasts for this visit only.</Text>
            </>
          ) : (
            <>
              {mode === 'signup' ? <Field label="Display name" placeholder="Your name" value={name} onChangeText={setName} /> : null}
              <Field label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              {mode !== 'forgot' ? <Field label="Password" placeholder="Your password" value={password} onChangeText={setPassword} secureTextEntry /> : null}
              {mode === 'signup' ? <Field label="Confirm password" placeholder="Repeat your password" value={confirm} onChangeText={setConfirm} secureTextEntry /> : null}
              {busy ? <BouncingDots /> : (
                <PrimaryButton label={mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset email' : 'Log in'}
                  onPress={mode === 'forgot' ? submitForgot : submit} />
              )}
              <View style={styles.gap} />
              {mode === 'login' ? (<><GhostButton label="Forgot password?" onPress={() => setMode('forgot')} /><View style={styles.gap} /></>) : null}
              <GhostButton label="← Back" onPress={() => { setMode('menu'); setError(null); setMessage(null); }} />
            </>
          )}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {message ? <Text style={styles.messageText}>{message}</Text> : null}
          <Text style={styles.privacy}>{DISCLAIMER}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.night },
  scroll: { flex: 1 },
  content: { paddingTop: 40, paddingBottom: 28, alignSelf: 'center', width: '100%', gap: 4 },
  hero: { marginBottom: 24 },
  kicker: { ...type.label, color: palette.mint, marginTop: 12, textTransform: 'uppercase' },
  display: { fontFamily: 'Outfit_800ExtraBold', fontSize: 44, lineHeight: 50, color: palette.star, marginTop: 6 },
  intro: { fontSize: 16, lineHeight: 24, color: palette.starSoft, marginTop: 12 },
  gap: { height: 12 },
  guestNote: { ...type.caption, color: palette.starLight, textAlign: 'center', marginTop: 12 },
  errorText: { color: palette.error, ...type.body, marginTop: 14 },
  messageText: { color: palette.mint, ...type.body, marginTop: 14 },
  privacy: { ...type.caption, color: palette.starLight, marginTop: 22, textAlign: 'center', lineHeight: 18 },
});
