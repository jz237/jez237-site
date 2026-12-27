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
// The boards in RUN_BOARDS may also carry "run", the packed track of the
// marble. It is an opaque text here (the game checks it before use), kept under
// a key of its own, and offered only while its row stands in the first ten.
//
// WORLD_BOARD is the one board with a single row per player; see postWorld().

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const BOARD_SIZE = 50;
const MAX_BODY_BYTES = 2048;
const MAX_SCORE = 999999999;
const EXTRA_FIELDS = ['wave', 'level', 'wallsCleared', 'phase'];
// The courses of Marble Madness, each with a second board for its looking glass.
// A new course has to be added here before its ghosts can be raced.
const COURSES = ['practice', 'beginner', 'intermediate', 'aerial', 'silly', 'ultimate', 'express',
  'classic-practice', 'classic-beginner', 'classic-intermediate', 'classic-aerial', 'classic-silly', 'classic-ultimate'];
const RUN_BOARDS = new Set(COURSES.flatMap((id) => [`marble-diorama-${id}`, `marble-diorama-${id}-mirror`]));
// No run on one of these comes anywhere near it: the best stay below 40,000.
const MAX_COURSE_SCORE = 200000;
const RUN_ROWS = 10;
// The World ranking: a player's best on each of those courses, added up, with the
// number of courses in "level". No course may bring in more than any honest run.
const WORLD_BOARD = 'marble-diorama-world';
const MAX_WORLD_SHARE = 40000;
// The game itself neither writes nor reads a longer one.
const MAX_RUN_CHARS = 6000;
const DAY = 86400;
// Long enough for any champion, and an end for a run no row names any more.
const RUN_LIFE = 730 * DAY;
// A run pushed out of the first ten waits this long, so that taking false scores
// off a board by hand brings the ghosts back as well. Only runs that stood for a
// day are worth it; otherwise pushing out one's own would fill the storage.
// The next score posted after such a repair makes them permanent again.
const RUN_REST = 30 * DAY;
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

const keepsRuns = (gameId) => RUN_BOARDS.has(gameId);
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
    await env.SCORES.put(runKey(gameId, id), run, { expirationTtl: RUN_LIFE });
    entry.run = id;
  } catch {
    console.error(JSON.stringify({ event: 'game-scores-run-not-stored' }));
  }
}

// Sorts out the runs of rows that are no longer in the first ten. Returns the ids
// to delete, those to let run out and those that came back, all to be seen to
// once the board itself is written. A row
// whose run rests keeps the id, with "rest" for when it ends; publicRows() hides it.
function dropRuns(rows, onBoard) {
  const gone = [], rest = [], back = [], now = Date.now();
  for (const row of onBoard.slice(0, RUN_ROWS)) {
    if (!row?.run || !row.rest) continue;
    if (row.rest > now) back.push(row.run);
    else delete row.run;
    delete row.rest;
  }
  for (const row of rows.slice(RUN_ROWS)) {
    if (!row?.run || (row.rest > now && onBoard.includes(row))) continue;
    if (!row.rest && onBoard.includes(row) && now - row.ts > DAY * 1000) {
      rest.push(row.run);
      row.rest = now + RUN_REST * 1000;
      continue;
    }
    gone.push(row.run);
    delete row.run;
    delete row.rest;
  }
  return { gone, rest, back };
}

// Writes the run again with another end to it. If that fails it keeps the old one.
async function keepRun(env, gameId, id, life) {
  const run = await env.SCORES.get(runKey(gameId, id));
  if (run) await env.SCORES.put(runKey(gameId, id), run, { expirationTtl: life });
}

// What anybody may see: no submission ids, and a run only in the first ten.
function publicRows(rows, withRuns) {
  return rows.map((row, place) => {
    if (!row || typeof row !== 'object') return row;
    const hide = withRuns && row.run && (place >= RUN_ROWS || row.rest <= Date.now());
    if (!hide && !Object.hasOwn(row, 'submissionId') && !(withRuns && row.rest)) return row;
    const { submissionId, ...shown } = row;
    if (withRuns) delete shown.rest;
    if (hide) delete shown.run;
    return shown;
  });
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
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > (withRuns ? MAX_COURSE_SCORE : MAX_SCORE)) {
    return json({ error: 'invalid score' }, 400);
  }
  const clean = initials.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4) || '???';
  if (gameId === WORLD_BOARD) return postWorld(env, ip, body, clean);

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
  let drop = { gone: [], rest: [], back: [] };
  if (withRuns) {
    await attachRun(env, gameId, updated, entry, cleanRun(body.run));
    drop = dropRuns(current, updated);
  }
  await env.SCORES.put(boardKey, JSON.stringify(updated));
  // The board no longer shows these; one that cannot be put away does no harm.
  await Promise.allSettled([
    ...drop.gone.map((run) => env.SCORES.delete(runKey(gameId, run))),
    ...drop.rest.map((run) => keepRun(env, gameId, run, RUN_REST)),
    ...drop.back.map((run) => keepRun(env, gameId, run, RUN_LIFE)),
  ]);
  const index = updated.indexOf(entry);
  return json({ ok: true, rank: index < 0 ? -1 : index + 1, total: updated.length });
}

// Who a row of the World ranking belongs to. The browser keeps a random secret of
// at least 128 bits; stored is only this part of its hash, and no answer ever
// shows even that, so nobody can take over a row by reading the board.
async function ownerOf(player) {
  if (typeof player !== 'string' || !/^[A-Za-z0-9_-]{22,64}$/.test(player)) return null;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${WORLD_BOARD}:${player}`));
  return btoa(String.fromCharCode(...new Uint8Array(hash, 0, 12))).replaceAll('+', '-').replaceAll('/', '_');
}

// One row per player: a better total replaces the player's own row, a lower one
// leaves score and level as they are, and the newest initials always count. The
// answer tells how the row now stands, which may be better than what was sent.
async function postWorld(env, ip, body, initials) {
  const owner = await ownerOf(body.player);
  if (!owner) return json({ error: 'invalid player' }, 400);
  const { level } = body, score = Math.floor(body.score);
  if (!Number.isInteger(level) || level < 1 || level > COURSES.length || score < 1 || score > level * MAX_WORLD_SHARE) {
    return json({ error: 'invalid score' }, 400);
  }

  const cooldownKey = `rl:${WORLD_BOARD}:${ip}`;
  if (await env.SCORES.get(cooldownKey)) return tooFast();
  await env.SCORES.put(cooldownKey, '1', { expirationTtl: 60 });

  const boardKey = `lb:${WORLD_BOARD}`;
  const stored = readBoard(await env.SCORES.get(boardKey)).filter((row) => row && typeof row === 'object');
  const mine = stored.find((row) => row.player === owner);
  const entry = mine && mine.score >= score
    ? { ...mine, initials }
    : { initials, score, ts: Date.now(), level, player: owner };
  // An unchanged score keeps its place among equals; a new one stands behind them.
  const rows = entry.score === mine?.score
    ? stored.map((row) => (row === mine ? entry : row))
    : [...stored.filter((row) => row !== mine), entry];
  rows.sort((a, b) => b.score - a.score);
  const updated = rows.slice(0, BOARD_SIZE), place = updated.indexOf(entry);
  if (place < 0) return json({ ok: true, rank: -1, total: updated.length });
  if (entry.score !== mine?.score || initials !== mine.initials) await env.SCORES.put(boardKey, JSON.stringify(updated));
  return json({ ok: true, rank: place + 1, total: updated.length, score: entry.score, level: entry.level, ts: entry.ts });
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
        if (gameId === WORLD_BOARD) return json(rows.filter((row) => row && typeof row === 'object').map(({ initials, score, ts, level }) => ({ initials, score, ts, level })));
        return json(publicRows(rows, keepsRuns(gameId)));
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
