// game-scores — shared leaderboard API for the games on jez237.com.
//
//   GET  /scores/:gameId   top scores for one board (JSON array, best first)
//   POST /scores/:gameId   { initials, score, wave?, level?, wallsCleared?, phase? }
//   GET  /games            ids of every board that has a score
//   GET  /runs/:gameId/:id the run behind one row, on the boards that keep them
//
// The API is public and unauthenticated by design (static browser games post
// to it), so everything stored is reduced to letters, digits and numbers, and
// abuse is bounded per visitor address rather than per board:
//   · WRITE_LIMIT      posts per address per minute, across all boards
//   · NEW_BOARD_LIMIT  boards one address may create per minute
//   · READ_LIMIT       reads per address per minute
// The original one-post-per-board-per-minute cooldown is unchanged.
//
// Boards whose id starts with RUN_BOARDS may also carry "run", the packed track
// of the marble. It is an opaque text here (the game checks it before use) and
// is kept, under a key of its own, only while its row stands in the first ten.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const BOARD_SIZE = 50;
const MAX_BODY_BYTES = 2048;
const MAX_SCORE = 999999999;
const EXTRA_FIELDS = ['wave', 'level', 'wallsCleared', 'phase'];
const RUN_BOARDS = 'marble-diorama-';
const RUN_ROWS = 10;
const MAX_RUN_CHARS = 8192;
// Room for a run and the usual fields, and for one a little too long: that run
// is dropped but its score is kept.
const MAX_RUN_BODY_BYTES = 16384;

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json', ...extra },
  });
}

const tooFast = () => json({ error: 'too fast, wait a moment' }, 429, { 'Retry-After': '60' });

// A missing limiter (local tests, a binding removed by mistake) must never
// take the leaderboards down, so it counts as "allowed".
async function allowed(limiter, key) {
  if (!limiter) return true;
  try {
    return (await limiter.limit({ key })).success;
  } catch {
    return true;
  }
}

export function cleanGameId(raw) {
  return String(raw || '').replace(/[^a-z0-9_-]/gi, '').substring(0, 64);
}

function readBoard(raw) {
  try {
    const rows = raw ? JSON.parse(raw) : [];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

async function readBody(request, limit) {
  if (Number(request.headers.get('Content-Length')) > limit) return null;
  const text = await request.text();
  if (text.length > limit) return null;
  return text;
}

const keepsRuns = (gameId) => gameId.startsWith(RUN_BOARDS);
const runKey = (gameId, id) => `run:${gameId}:${id}`;
const cleanRun = (run) =>
  typeof run === 'string' && run.length <= MAX_RUN_CHARS && /^[A-Za-z0-9_-]{20,}$/.test(run) ? run : null;

// The larger body is for the run alone: everything else still has to fit.
function fitsWithoutRun(body) {
  if (!body || typeof body !== 'object' || !Object.hasOwn(body, 'run')) return false;
  return JSON.stringify({ ...body, run: undefined }).length <= MAX_BODY_BYTES;
}

// Twelve letters, 72 random bits.
function newRunId() {
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_');
}

// Stores the run of a row that has just entered the first ten. The run is
// written before the board, so a public row never points at nothing; if it
// cannot be written, the score stands without it.
async function attachRun(env, gameId, rows, entry, run) {
  const place = rows.indexOf(entry);
  if (!run || place < 0 || place >= RUN_ROWS) return;
  const id = newRunId();
  try {
    await env.SCORES.put(runKey(gameId, id), run);
    entry.run = id;
  } catch {
    console.error(JSON.stringify({ event: 'game-scores-run-not-stored' }));
  }
}

// Takes the run away from every row that is no longer in the first ten and
// returns the ids to delete once the board itself is written.
function dropRuns(rows) {
  const gone = [];
  for (const row of rows.slice(RUN_ROWS)) {
    if (!row?.run) continue;
    gone.push(row.run);
    delete row.run;
  }
  return gone;
}

async function postScore(request, env, gameId, ip) {
  if (!(await allowed(env.WRITE_LIMIT, ip))) return tooFast();

  const withRuns = keepsRuns(gameId);
  const text = await readBody(request, withRuns ? MAX_RUN_BODY_BYTES : MAX_BODY_BYTES);
  if (text === null) return json({ error: 'request too large' }, 413);
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    if (text.length > MAX_BODY_BYTES) return json({ error: 'request too large' }, 413);
    return json({ error: 'invalid JSON' }, 400);
  }
  if (text.length > MAX_BODY_BYTES && !fitsWithoutRun(body)) return json({ error: 'request too large' }, 413);
  if (!body || typeof body !== 'object') return json({ error: 'invalid JSON' }, 400);

  const { initials, score } = body;
  if (!initials || typeof initials !== 'string' || initials.length < 1 || initials.length > 4) {
    return json({ error: 'initials must be 1-4 chars' }, 400);
  }
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > MAX_SCORE) {
    return json({ error: 'invalid score' }, 400);
  }
  const clean = initials.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4) || '???';

  const boardKey = `lb:${gameId}`;
  const raw = await env.SCORES.get(boardKey);
  const current = readBoard(raw);
  const id = body.submissionId;
  if (id !== undefined && (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id))) {
    return json({ error: 'invalid submission id' }, 400);
  }
  if (id) {
    const existing = current.findIndex((row) => row?.submissionId === id);
    if (existing >= 0) return json({ ok: true, rank: existing + 1, total: current.length });
  }

  const cooldownKey = `rl:${gameId}:${ip}`;
  if (await env.SCORES.get(cooldownKey)) return tooFast();
  if (raw === null && !(await allowed(env.NEW_BOARD_LIMIT, ip))) return tooFast();
  await env.SCORES.put(cooldownKey, '1', { expirationTtl: 60 });

  const entry = { initials: clean, score: Math.floor(score), ts: Date.now() };
  if (id) entry.submissionId = id;
  for (const field of EXTRA_FIELDS) {
    if (body[field] === undefined) continue;
    const value = Math.floor(Number(body[field]));
    if (Number.isFinite(value) && Math.abs(value) <= MAX_SCORE) entry[field] = value;
  }

  // A score that cannot enter a full board changes nothing, so skip the write.
  const full = current.length >= BOARD_SIZE;
  if (full && entry.score <= Number(current[current.length - 1]?.score)) {
    return json({ ok: true, rank: -1, total: current.length });
  }

  current.push(entry);
  current.sort((a, b) => b.score - a.score);
  const updated = current.slice(0, BOARD_SIZE);
  let gone = [];
  if (withRuns) {
    await attachRun(env, gameId, updated, entry, cleanRun(body.run));
    gone = dropRuns(current);
  }
  await env.SCORES.put(boardKey, JSON.stringify(updated));
  // The board no longer names these; one that cannot be deleted does no harm.
  await Promise.allSettled(gone.map((run) => env.SCORES.delete(runKey(gameId, run))));
  const index = updated.indexOf(entry);
  return json({ ok: true, rank: index < 0 ? -1 : index + 1, total: updated.length });
}

async function getRun(env, gameId, id) {
  const run = /^[A-Za-z0-9_-]{12}$/.test(id) ? await env.SCORES.get(runKey(gameId, id)) : null;
  if (!run) return json({ error: 'no such run' }, 404, { 'Cache-Control': 'no-store' });
  // An id always means the same run, so a browser may keep it for a day.
  return json({ run }, 200, { 'Cache-Control': 'public, max-age=86400, immutable' });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    try {
      const parts = new URL(request.url).pathname.split('/').filter(Boolean);
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';

      if (parts[0] === 'scores' && parts[1] && (request.method === 'GET' || request.method === 'POST')) {
        const gameId = cleanGameId(parts[1]);
        if (!gameId) return json({ error: 'invalid game id' }, 400);
        if (request.method === 'POST') return await postScore(request, env, gameId, ip);
        if (!(await allowed(env.READ_LIMIT, ip))) return tooFast();
        const rows = readBoard(await env.SCORES.get(`lb:${gameId}`));
        return json(rows.map((row) => {
          if (!row || !Object.hasOwn(row, 'submissionId')) return row;
          const { submissionId, ...publicRow } = row;
          return publicRow;
        }));
      }

      if (request.method === 'GET' && parts[0] === 'runs' && parts.length === 3 && keepsRuns(cleanGameId(parts[1]))) {
        if (!(await allowed(env.READ_LIMIT, ip))) return tooFast();
        return await getRun(env, cleanGameId(parts[1]), parts[2]);
      }

      if (request.method === 'GET' && parts[0] === 'games') {
        if (!(await allowed(env.READ_LIMIT, ip))) return tooFast();
        const list = await env.SCORES.list({ prefix: 'lb:' });
        return json(list.keys.map((key) => key.name.replace('lb:', '')));
      }

      return json({ error: 'not found', usage: 'GET/POST /scores/:gameId' }, 404);
    } catch {
      console.error(JSON.stringify({ event: 'game-scores-error' }));
      return json({ error: 'internal error' }, 500);
    }
  },
};
