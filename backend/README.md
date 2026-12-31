# TinyStep backend

Spring Boot (Java 17) service for TinyStep.

## Endpoints

- `GET /api/health` — `{ status, app, coach }` where coach is `live` when
  `GEMINI_API_KEY` is set, otherwise `demo`.
- `POST /api/coach` — body `{ kind, goal, note }` where kind is
  `encourage`, `restart`, or `buddy`, and goal is
  `{ area, title, doneDays, doneDates, ladder }`. Returns
  `{ message, tips, source, doneCount, nextDay }`. With a Gemini key the
  reply comes from Gemini `gemini-3.5-flash-lite` (source `live`);
  without one, the labelled demo coach answers (source `demo`).

The `StepLadderEngine` mirrors the app's on-device engine: a 14 day
ladder of tiny steps (2 to 10 minutes each) per goal area, next day,
progress percent, and streaks.

## Run

```bash
export JAVA_HOME=$HOME/.jdk21
GEMINI_API_KEY=your_key_here ./mvnw spring-boot:run
```

The key is read from the environment only. Never commit a key.

## Test

```bash
export JAVA_HOME=$HOME/.jdk21
./mvnw test
```
