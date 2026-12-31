// TinyStep coach endpoint (Vercel serverless, Node).
// Calls Google Gemini (gemini-3.5-flash-lite) server side with the
// GEMINI_API_KEY environment variable. The key never reaches the
// client. Without a key (or on any failure) it returns a labelled
// DEMO reply built from the goal data, source: "demo".
const SYSTEM_PROMPT =
  'You are a plain words habit coach for TinyStep, an app that breaks one goal into a 14 day ladder of tiny 2 to 10 minute steps. ' +
  'Reply with ONLY a JSON object, no markdown fences, with fields message (string under 160 words, warm and concrete; ' +
  'encourage = encouragement note, restart = restart plan after a missed day, buddy = a short message to an accountability buddy) ' +
  'and tips (array of 3 short sentences). Never shame a missed day. General habit guidance only: not medical advice, not financial advice.';

function demoCoach(kind, goal, note) {
  const extra = note && note.trim() ? ' You said: "' + note.trim() + '".' : '';
  if (!goal || !goal.title) {
    return {
      message: 'Pick one goal area first, and I will help you word the next tiny step.' + extra,
      tips: ['Start with the goal that feels lightest, not the biggest one.',
        'Two minutes counts. That is the whole idea.',
        'General habit guidance only, not medical or financial advice.'],
      source: 'demo',
    };
  }
  const done = Array.isArray(goal.doneDays) ? goal.doneDays.length : 0;
  const ladder = Array.isArray(goal.ladder) ? goal.ladder : [];
  const next = ladder.find((s) => !(goal.doneDays || []).includes(s.day)) || null;
  if (kind === 'buddy') {
    return {
      message: next
        ? 'Hi! I am on day ' + next.day + ' of 14 for "' + goal.title + '" (' + done +
          ' steps done). Today is tiny: ' + String(next.title).toLowerCase() + ' (' + next.minutes +
          ' minutes). Could you check in on me tonight? A short "did you do your step?" is perfect.'
        : 'Hi! I finished my 14 day TinyStep ladder for "' + goal.title + '". Fourteen tiny steps, done. Thanks for being in my corner.',
      tips: ['Send it as is, or change the name and one detail.',
        'Ask for one check in tonight, not daily pressure.',
        'Thank them either way. Buddies stay when it stays light.'],
      source: 'demo',
    };
  }
  if (kind === 'restart') {
    return {
      message: 'A missed day is information, not failure.' + extra + ' Your goal "' + goal.title +
        '" is still here, and so are your ' + done + ' finished steps. Do not double up to catch up. ' +
        (next ? 'Restart with day ' + next.day + ', shrunk to one minute: ' + String(next.title).toLowerCase() + '.'
          : 'The ladder is complete, so pick the next tiny goal when you are ready.'),
      tips: ['Never miss twice on purpose: make the restart step almost too easy.',
        'Put the step next to something you already do every day.',
        'General habit guidance only, not medical or financial advice.'],
      source: 'demo',
    };
  }
  return {
    message: 'For "' + goal.title + '" you have finished ' + done + ' of 14 steps.' + extra + ' ' +
      (next ? 'Today is only day ' + next.day + ': ' + String(next.title).toLowerCase() + ', about ' + next.minutes + ' minutes.'
        : 'The ladder is complete. Enjoy the view from the top step.'),
    tips: ['Small enough for a bad day beats perfect on a good day.',
      'Check the step off right after you do it. The glow is the reward.',
      'General habit guidance only, not medical or financial advice.'],
    source: 'demo',
  };
}

async function liveCoach(kind, goal, note, apiKey) {
  const done = goal && Array.isArray(goal.doneDays) ? goal.doneDays.length : 0;
  const ladder = goal && Array.isArray(goal.ladder) ? goal.ladder : [];
  const next = ladder.find((s) => !(goal.doneDays || []).includes(s.day)) || null;
  const userPrompt =
    'Kind: ' + kind + '. Goal: ' + (goal ? goal.title : 'none yet') +
    ' (area ' + (goal ? goal.area : 'none') + '). Steps done: ' + done + ' of 14.' +
    (next ? ' Next step day ' + next.day + ': ' + next.title + ' (' + next.minutes + ' minutes).' : ' Ladder complete.') +
    (note && note.trim() ? ' Note: ' + note.trim() : '');
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
    body: JSON.stringify({
      model: 'gemini-3.5-flash-lite',
      temperature: 0.6,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
  const data = await res.json();
  const content = data && data.choices && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content : '';
  if (!content) throw new Error('Empty Gemini reply');
  const cleaned = content.trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned);
  if (!parsed.message) throw new Error('Gemini reply had no message');
  const tips = Array.isArray(parsed.tips) ? parsed.tips.filter((t) => typeof t === 'string' && t.trim()) : [];
  return {
    message: parsed.message,
    tips: tips.length ? tips : demoCoach(kind, goal, note).tips,
    source: 'live',
  };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST only' });
    return;
  }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const kind = ['encourage', 'restart', 'buddy'].includes(body.kind) ? body.kind : 'encourage';
  const goal = body.goal || null;
  const note = typeof body.note === 'string' ? body.note : '';
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey) {
    try {
      res.status(200).json(await liveCoach(kind, goal, note, apiKey));
      return;
    } catch (e) {
      // Fall through to the labelled demo coach.
    }
  }
  res.status(200).json(demoCoach(kind, goal, note));
};
