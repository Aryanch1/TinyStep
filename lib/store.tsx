import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { buildLadder, isoDate } from './steps';
import type { Goal, GoalInput, HistoryEntry } from './types';

const HISTORY_KEY = 'tinystep:history:v1';
const GOALS_KEY = 'tinystep:goals:v1';
const HISTORY_LIMIT = 40;
const GOALS_LIMIT = 50;

/** Three seeded DEMO goals, clearly labelled and removable. */
export function demoGoals(): Goal[] {
  const now = Date.now();
  const today = new Date();
  const daysAgo = (n: number) => isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n));
  return [
    {
      id: 'demo-1', area: 'health', title: 'Demo: walk a little every day',
      ladder: buildLadder('health'), doneDays: [1, 2, 3],
      doneDates: [daysAgo(2), daysAgo(1), daysAgo(0)], startedAt: now, demo: true,
    },
    {
      id: 'demo-2', area: 'money', title: 'Demo: save a small amount weekly',
      ladder: buildLadder('money'), doneDays: [1, 2],
      doneDates: [daysAgo(1), daysAgo(0)], startedAt: now, demo: true,
    },
    {
      id: 'demo-3', area: 'learning', title: 'Demo: read ten pages a day',
      ladder: buildLadder('learning'), doneDays: [],
      doneDates: [], startedAt: now, demo: true,
    },
  ];
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; goals: Goal[]; demoActive: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addGoal: (input: GoalInput) => Goal;
  deleteGoal: (id: string) => void; clearDemo: () => void; loadDemo: () => void;
  toggleStep: (goalId: string, day: number) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], detail?: string | null) => void;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Goals persist on device (and under users/{uid} once Firebase is
  // configured). Form and coach selections are per visit. Guest mode
  // is per visit only and is never persisted.
  const [goals, setGoals] = useState<Goal[]>(() => demoGoals());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, gRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(GOALS_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    const saved = loadJson<Goal[]>(gRaw);
    if (saved) setGoals(saved);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals)).catch(() => undefined); }, [goals]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], detail: string | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const addGoal = useCallback((input: GoalInput): Goal => {
    const goal: Goal = {
      id: uid('g'), area: input.area, title: input.title.trim(),
      ladder: buildLadder(input.area), doneDays: [], doneDates: [],
      startedAt: Date.now(),
    };
    setGoals((prev) => [goal, ...prev].slice(0, GOALS_LIMIT));
    return goal;
  }, []);
  const deleteGoal = useCallback((id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);
  const clearDemo = useCallback(() => { setGoals((prev) => prev.filter((g) => !g.demo)); }, []);
  const loadDemo = useCallback(() => { setGoals((prev) => [...demoGoals(), ...prev.filter((g) => !g.demo)]); }, []);
  const toggleStep = useCallback((goalId: string, day: number) => {
    setGoals((prev) => prev.map((g) => {
      if (g.id !== goalId) return g;
      const done = g.doneDays.includes(day);
      const todayIso = isoDate(new Date());
      return {
        ...g,
        doneDays: done ? g.doneDays.filter((d) => d !== day) : [...g.doneDays, day].sort((a, b) => a - b),
        doneDates: done ? g.doneDates : [...new Set([...g.doneDates, todayIso])],
      };
    }));
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const demoActive = goals.some((g) => g.demo);
  const value: AppState = useMemo(() => ({ history, goals, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addGoal, deleteGoal, clearDemo, loadDemo, toggleStep, recordHistory, clearHistory }), [history, goals, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addGoal, deleteGoal, clearDemo, loadDemo, toggleStep, recordHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
