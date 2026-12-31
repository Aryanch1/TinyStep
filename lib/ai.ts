import { Platform } from 'react-native';
import { backendUrl } from './config';
import { demoAnswer, demoCoach } from './demoCoach';
import type { CoachKind, CoachResult, Goal } from './types';
/**
 * Live route: POST /api/coach (api/coach.js on Vercel, or the Spring
 * Boot service in backend/, Gemini gemini-3.5-flash-lite server
 * side). On web the endpoint is same origin on Vercel; native builds
 * use EXPO_PUBLIC_API_URL when set. Any failure falls back to the
 * labelled DEMO on-device engine.
 */
function coachEndpoint(): string | null {
  if (backendUrl) return backendUrl + '/api/coach';
  if (Platform.OS === 'web') return '/api/coach';
  return null;
}
async function postCoach(body: Record<string, unknown>): Promise<{ message?: string; tips?: string[]; source?: string } | null> {
  const url = coachEndpoint();
  if (!url) return null;
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) return null;
    return (await res.json()) as { message?: string; tips?: string[]; source?: string };
  } catch { return null; }
}
function goalPayload(goal: Goal | null): Record<string, unknown> | null {
  if (!goal) return null;
  return {
    area: goal.area, title: goal.title,
    doneDays: goal.doneDays, doneDates: goal.doneDates,
    ladder: goal.ladder,
  };
}
export async function coachMessage(kind: CoachKind, goal: Goal | null, note: string): Promise<CoachResult> {
  const data = await postCoach({ kind, goal: goalPayload(goal), note });
  if (data?.message) return { message: data.message, tips: data.tips ?? [], source: data.source === 'live' ? 'live' : 'demo' };
  return demoCoach(kind, goal, note);
}
export async function coachAnswer(question: string, goal: Goal | null): Promise<{ text: string; source: 'live' | 'demo' }> {
  const data = await postCoach({ kind: 'encourage', goal: goalPayload(goal), note: question });
  if (data?.message && data.source === 'live') return { text: data.message, source: 'live' };
  return { text: demoAnswer(question, goal), source: 'demo' };
}
