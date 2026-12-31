# TinyStep

One tiny daily step toward a goal you choose.

New Year resolutions usually die by week two, and it is rarely a
willpower problem. The step is too big. TinyStep breaks one goal into
a 14 day ladder of tiny steps, 2 to 10 minutes each, small enough to
do on a bad day, so the chain stays alive.

**Live link:** coming soon (to be filled in at publish time).

## Who it helps

Anyone who has started a resolution strong and quietly stopped by
week two: getting healthier, saving money, learning something, fixing
up home, being kinder, or a custom goal in your own words.

## Features

- **Pick a goal area** — health, money, learning, home, kindness, or
  custom — and name your goal in your words.
- **14 day ladder** — the app builds tiny steps for your area, starting
  at 2 minutes and growing gently to 10 minutes by day 14.
- **Staircase home** — your ladder as a vertical staircase of glowing
  step stones. Check off today's step and watch it light up mint.
  Every step has a one minute bad day version.
- **Streak and weekly review** — steps this week, current streak, best
  streak, and honest progress, in gentle words.
- **Plain words coach** — an encouragement note, a restart plan after
  a missed day, or a ready to send message to an accountability buddy,
  written from your real steps. Labelled DEMO when written on device,
  LIVE when the server coach writes it.
- **Accounts** — Continue with Google, create account, log in, or
  continue without an account (guest mode lasts for this visit only).
  Three labelled DEMO goals are seeded and removable any time.
- **History** — goals started, steps checked, coach notes, with clear.

TinyStep gives general habit guidance only. It is not medical advice
and not financial advice.

## How to run

Install dependencies once:

```bash
npm install
```

### Web

```bash
npm run web
```

### Android

```bash
npm run android
```

Or build an installable preview APK with EAS (`eas.json` preview
profile):

```bash
npx eas build --platform android --profile preview
```

### iOS

```bash
npm run ios
```

### Backend (optional)

The coach works on device in DEMO mode with no backend. For the live
coach, either deploy the Vercel serverless endpoint in `api/coach.js`
or run the Spring Boot service in `backend/`, with `GEMINI_API_KEY`
set in the environment (server side only, never in app code). Native
builds can point at a deployed backend with `EXPO_PUBLIC_API_URL`.

```bash
cd backend
export JAVA_HOME=$HOME/.jdk21
GEMINI_API_KEY=your_key_here ./mvnw spring-boot:run
```

## Tech stack

- Expo SDK 58, React Native, TypeScript, expo-router
- Outfit display type, deep indigo night sky with mint step glow
- Firebase Auth and Firestore wiring (platform split, guest mode until
  a Firebase project is configured)
- Java 17, Spring Boot 3.3.5 backend in `backend/`
  (`POST /api/coach`, `GET /api/health`, `StepLadderEngine`)
- Vercel serverless `api/coach.js` and `api/health.js` for web
- Google Gemini `gemini-3.5-flash-lite`, server side only, with a
  labelled DEMO fallback when no key is configured

## Tests

```bash
npm test          # step engine unit tests
npm run typecheck
npm run lint
cd backend && ./mvnw test
```

## License

MIT License, Copyright (c) 2026 Aryanmouli Cherupalli. See `LICENSE`.
