import Constants from 'expo-constants';
/**
 * TinyStep runtime config. The serverless endpoint api/coach.js on
 * Vercel (and the Spring Boot service in backend/) calls Gemini
 * server side with the GEMINI_API_KEY environment variable. On the
 * deployed web app the coach endpoint is same origin (/api/coach).
 * Builds can set EXPO_PUBLIC_API_URL to a deployed backend origin
 * instead. Without a reachable backend the app uses its on-device
 * demo coach and labels the result DEMO. The Gemini key lives
 * server-side only, never in app code. No Firebase project exists
 * today: firebaseConfigured stays false and the app runs in local
 * and guest mode.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const appName: string = Constants.expoConfig?.name ?? 'TinyStep';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
