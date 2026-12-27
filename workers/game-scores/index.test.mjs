import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { cleanGameId } from './index.mjs';

function makeEnv({ limits = {} } = {}) {
  const store = new Map();
  const ends = new Map();
  const writes = [];
  const deletes = [];
  const limiter = (name) => {
    const seen = new Map();
    return { async limit({ key }) {
      const count = (seen.get(key) || 0) + 1; seen.set(key, count);
      return { success: count <= (limits[name] ?? Infinity) };
    } };
  };
  return {
    store, writes, deletes, ends,
    SCORES: {
      async get(key) { return store.has(key) ? store.get(key) : null; },
      async put(key, value, options) { store.set(key, value); ends.set(key, options?.expirationTtl); writes.push(key); },
      async delete(key) { store.delete(key); deletes.push(key); },
      async list({ prefix }) { return { keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; },
    },
    WRITE_LIMIT: limiter('write'), NEW_BOARD_LIMIT: limiter('board'), READ_LIMIT: limiter('read'),
  };
}
const post = (env, game, body, ip = '203.0.113.7') => worker.fetch(new Request(`https://x/scores/${game}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
  body: typeof body === 'string' ? body : JSON.stringify(body) }), env);
const get = (env, path, ip = '203.0.113.7') => worker.fetch(new Request(`https://x${path}`, { headers: { 'CF-Connecting-IP': ip } }), env);

test('a normal score is stored and ranked, as before', async () => {
  const env = makeEnv();
  const res = await post(env, 'asteroids-hd', { initials: 'jez', score: 1234.9, level: 3 });
  assert.deepEqual(await res.json(), { ok: true, rank: 1, total: 1 });
  const board = await (await get(env, '/scores/asteroids-hd')).json();
  assert.equal(board.length, 1);
  assert.deepEqual({ ...board[0], ts: 0 }, { initials: 'JEZ', score: 1234, level: 3, ts: 0 });
  assert.deepEqual(await (await get(env, '/games')).json(), ['asteroids-hd']);
});

test('dated and per-table ids keep working without registration', async () => {
  const env = makeEnv();
  for (const id of ['pay-dirt-daily-2026-11-18', 'pinball-illusions-law-n-justice', 'invaders-daily-20261118']) {
    assert.equal((await post(env, id, { initials: 'AAA', score: 10 })).status, 200, id);
  }
});

test('stored values can never carry markup', async () => {
  const env = makeEnv();
  await post(env, 'g', { initials: '<b>', score: 5, wave: '<img onerror=x>', level: '7', phase: 1e99 });
  const [row] = await (await get(env, '/scores/g')).json();
  assert.deepEqual(Object.keys(row).sort(), ['initials', 'level', 'score', 'ts']);
  assert.equal(row.initials, 'B'); assert.equal(row.level, 7);
  assert.equal((await post(env, 'g2', { initials: 'AAA', score: '9' })).status, 400);
  assert.equal((await post(env, 'g2', { initials: 'AAAAA', score: 9 })).status, 400);
  assert.equal((await post(env, 'g2', '{nope')).status, 400);
  assert.equal((await post(env, 'g2', 'null')).status, 400);
  assert.equal((await post(env, 'g2', JSON.stringify({ initials: 'AAA', score: 1, pad: 'x'.repeat(4000) }))).status, 413);
  assert.equal(cleanGameId('../<x>'), 'x');
  assert.equal((await post(env, '~~~', { initials: 'AAA', score: 1 })).status, 400);
});

test('same board twice in a minute is refused, as before', async () => {
  const env = makeEnv();
  assert.equal((await post(env, 'g', { initials: 'AAA', score: 1 })).status, 200);
  const again = await post(env, 'g', { initials: 'AAA', score: 2 });
  assert.equal(again.status, 429);
  assert.deepEqual(await again.json(), { error: 'too fast, wait a moment' });
  assert.equal((await post(env, 'g', { initials: 'BBB', score: 2 }, '203.0.113.8')).status, 200);
});

test('changing the board id no longer dodges the limit', async () => {
  const env = makeEnv({ limits: { write: 8, board: 3 } });
  const statuses = [];
  for (let i = 0; i < 12; i++) statuses.push((await post(env, `junk-${i}`, { initials: 'AAA', score: 1 })).status);
  assert.deepEqual(statuses.slice(0, 3), [200, 200, 200]);
  assert.ok(statuses.slice(3).every((s) => s === 429), statuses.join(','));
  assert.equal([...env.store.keys()].filter((k) => k.startsWith('lb:')).length, 3);
  // another visitor is unaffected
  assert.equal((await post(env, 'real-game', { initials: 'AAA', score: 1 }, '198.51.100.9')).status, 200);
});

test('a score that cannot enter a full board costs no board write', async () => {
  const env = makeEnv();
  env.store.set('lb:g', JSON.stringify(Array.from({ length: 50 }, (_, i) => ({ initials: 'AAA', score: 1000 - i, ts: i }))));
  const res = await post(env, 'g', { initials: 'LOW', score: 5 });
  assert.deepEqual(await res.json(), { ok: true, rank: -1, total: 50 });
  assert.ok(!env.writes.includes('lb:g'));
  const top = await post(env, 'g', { initials: 'TOP', score: 5000 }, '203.0.113.9');
  assert.deepEqual(await top.json(), { ok: true, rank: 1, total: 50 });
});

test('reads are limited per address and a missing limiter fails open', async () => {
  const env = makeEnv({ limits: { read: 2 } });
  assert.equal((await get(env, '/scores/g')).status, 200);
  assert.equal((await get(env, '/scores/g')).status, 200);
  assert.equal((await get(env, '/scores/g')).status, 429);
  const bare = makeEnv(); delete bare.WRITE_LIMIT; delete bare.NEW_BOARD_LIMIT; delete bare.READ_LIMIT;
  assert.equal((await post(bare, 'g', { initials: 'AAA', score: 1 })).status, 200);
  assert.equal((await get(bare, '/scores/g')).status, 200);
});

test('errors do not leak internals; other routes answer as before', async () => {
  const env = makeEnv(); env.SCORES.get = async () => { throw new Error('secret detail'); };
  const res = await get(env, '/scores/g');
  assert.equal(res.status, 500); assert.deepEqual(await res.json(), { error: 'internal error' });
  const nf = await get(makeEnv(), '/');
  assert.equal(nf.status, 404);
  assert.deepEqual(await nf.json(), { error: 'not found', usage: 'GET/POST /scores/:gameId' });
  const pre = await worker.fetch(new Request('https://x/scores/g', { method: 'OPTIONS' }), makeEnv());
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), '*');
});

test('retry after an unconfirmed response returns the original result without consuming the board cooldown or making a duplicate', async () => {
  const env = makeEnv();
  const submission = { initials: 'TST', score: 23456, level: 2, submissionId: 'a6d8c47f-20cd-4949-a540-ff3788b180c1' };
  assert.deepEqual(await (await post(env, 'skyhold-test', submission)).json(), { ok: true, rank: 1, total: 1 });
  const writes = env.writes.length;
  assert.deepEqual(await (await post(env, 'skyhold-test', submission)).json(), { ok: true, rank: 1, total: 1 });
  assert.equal(env.writes.length, writes);
  const rows = await (await get(env, '/scores/skyhold-test')).json();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].submissionId, undefined);
  assert.equal((await post(env, 'skyhold-test', { ...submission, submissionId: 'invalid' })).status, 400);
  assert.equal((await post(env, 'skyhold-test', { ...submission, submissionId: 'b6d8c47f-20cd-4949-a540-ff3788b180c1' })).status, 429);
});

// ---------- runs, kept for the first ten rows of the boards of Marble Madness courses ----------
const B = 'marble-diorama-practice';
const RUN = 'Y9wQo9kvyiSQ2qRbIM7AwMT4i8FBioGRiYGBPOIAKysFuhsY-RgYGRmZ';
const COURSES = ['practice', 'beginner', 'intermediate', 'aerial', 'silly', 'ultimate', 'express', 'classic-practice', 'classic-beginner', 'classic-intermediate', 'classic-aerial', 'classic-silly', 'classic-ultimate'];
const BOARDS = COURSES.flatMap((id) => [`marble-diorama-${id}`, `marble-diorama-${id}-mirror`]);
const DAY = 86400;
const runsIn = (env) => [...env.store.keys()].filter((k) => k.startsWith('run:'));
const board = async (env, game = B) => (await get(env, `/scores/${game}`)).json();
let host = 0;
const nextIp = () => `198.51.100.${++host}`;

test('a run is kept with its row and can be fetched by its id', async () => {
  const env = makeEnv();
  const res = await post(env, B, { initials: 'JEZ', score: 14250, level: 1, run: RUN });
  assert.equal(await res.text(), '{"ok":true,"rank":1,"total":1}');
  const [row] = await board(env);
  assert.deepEqual(Object.keys(row), ['initials', 'score', 'ts', 'level', 'run']);
  assert.match(row.run, /^[A-Za-z0-9_-]{12}$/);
  assert.deepEqual(runsIn(env), [`run:${B}:${row.run}`]);
  assert.ok(!env.store.get(`lb:${B}`).includes(RUN), 'the board itself stays small');
  const run = await get(env, `/runs/${B}/${row.run}`);
  assert.equal(run.status, 200);
  assert.equal(run.headers.get('Cache-Control'), 'public, max-age=86400, immutable');
  assert.equal(run.headers.get('Access-Control-Allow-Origin'), '*');
  assert.deepEqual(await run.json(), { run: RUN });
  assert.deepEqual(await (await get(env, '/games')).json(), [B], 'runs are not boards');
});

test('ids are random, and an unknown or malformed one finds nothing', async () => {
  const env = makeEnv(); const ids = new Set();
  for (const game of BOARDS) {
    await post(env, game, { initials: 'AAA', score: 1, run: RUN }, nextIp());
    ids.add((await board(env, game))[0].run);
  }
  assert.equal(ids.size, 26);
  const [id] = ids;
  for (const path of [`/runs/${B}/AAAAAAAAAAAA`, `/runs/${B}-mirror/${id}`, `/runs/${B}/${id}x`, `/runs/${B}/..%2F..`, `/runs/${B}/lb:${B}`]) {
    const res = await get(env, path);
    assert.equal(res.status, 404, path); assert.equal(res.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(await res.json(), { error: 'no such run' });
  }
  assert.equal((await get(env, `/runs/${B}/${id}`)).status, 200, 'and only on its own board');
  for (const path of [`/runs/${B}`, `/runs/${B}/${id}/x`, `/runs/asteroids-hd/${id}`, `/runs/marble-diorama-journey-7/${id}`, '/runs']) {
    const res = await get(env, path);
    assert.equal(res.status, 404, path); assert.deepEqual(await res.json(), { error: 'not found', usage: 'GET/POST /scores/:gameId' });
  }
  const put = await worker.fetch(new Request(`https://x/runs/${B}/${id}`, { method: 'POST', body: '{}' }), env);
  assert.equal(put.status, 404);
});

test('a bad run is ignored and its score is kept', async () => {
  const env = makeEnv(); let n = 0;
  for (const run of ['', 'short', RUN + '<b>', RUN + ' ', RUN + '\n', 'A'.repeat(6001), 'A'.repeat(12000), 42, null, true, [RUN], { run: RUN }, { a: 'x'.repeat(5000) }]) {
    const res = await post(env, BOARDS[n], { initials: 'AAA', score: 7, run }, nextIp());
    assert.equal(res.status, 200, JSON.stringify(run)?.slice(0, 40));
    assert.deepEqual(await res.json(), { ok: true, rank: 1, total: 1 });
    const [row] = await board(env, BOARDS[n]); assert.equal(row.score, 7); assert.ok(!Object.hasOwn(row, 'run')); n++;
  }
  assert.deepEqual(runsIn(env), []);
  await post(env, BOARDS[20], { initials: 'AAA', score: 7, run: 'A'.repeat(6000) }, nextIp());
  assert.equal(runsIn(env).length, 1, 'the longest one allowed');
});

test('the larger body is for the run alone, and only on these boards', async () => {
  const env = makeEnv(); const big = 'A'.repeat(4000);
  assert.equal((await post(env, 'asteroids-hd', { initials: 'AAA', score: 1, run: big })).status, 413);
  assert.equal((await post(env, 'x-marble-diorama-practice', { initials: 'AAA', score: 1, run: big })).status, 413);
  assert.equal((await post(env, 'marble-diorama-journey-7', { initials: 'AAA', score: 1, run: big })).status, 413);
  for (const body of [{ initials: 'AAA', score: 1, pad: big }, { initials: 'AAA', score: 1, run: RUN, pad: big }, [big], `"${big}"`, `{"initials":"${big}`, { initials: 'AAA', score: 1, run: 'A'.repeat(17000) }]) {
    const res = await post(env, B, body); assert.equal(res.status, 413); assert.deepEqual(await res.json(), { error: 'request too large' });
  }
  const claimed = new Request(`https://x/scores/${B}`, { method: 'POST', headers: { 'Content-Length': '17000' }, body: '{}' });
  assert.equal((await worker.fetch(claimed, env)).status, 413);
  assert.equal(env.writes.length, 0);
  assert.equal((await post(env, B, '{nope')).status, 400);
  assert.equal((await post(env, B, { initials: 'AAA', score: 1, run: big })).status, 200, 'none of those used up the minute');
});

test('other games are not touched: a run is ignored, answers and stored text stay the same', async () => {
  const env = makeEnv(); const now = Date.now; Date.now = () => 1700000000000;
  try {
    const res = await post(env, 'asteroids-hd', { initials: 'jez', score: 12, level: 3, run: RUN });
    assert.equal(await res.text(), '{"ok":true,"rank":1,"total":1}');
    for (let i = 0; i < 12; i++) await post(env, 'asteroids-hd', { initials: 'B', score: 100 + i, run: RUN }, nextIp());
  } finally { Date.now = now; }
  assert.deepEqual([runsIn(env), env.deletes], [[], []]);
  const rows = JSON.parse(env.store.get('lb:asteroids-hd'));
  assert.equal(JSON.stringify(rows.at(-1)), '{"initials":"JEZ","score":12,"ts":1700000000000,"level":3}');
  assert.ok(rows.every((r) => !Object.hasOwn(r, 'run')));
  assert.equal(await (await get(env, '/scores/asteroids-hd')).text(), env.store.get('lb:asteroids-hd'));
  // a foreign row that happens to have such a field is passed through as it always was
  env.store.set('lb:odd', JSON.stringify(Array.from({ length: 12 }, (_, i) => ({ initials: 'A', score: 99 - i, run: 'mine' }))));
  await post(env, 'odd', { initials: 'B', score: 1 }, nextIp());
  assert.equal(JSON.parse(env.store.get('lb:odd')).filter((r) => r.run === 'mine').length, 12);
});

test('a row that leaves the first ten loses its run, and its score stays', async () => {
  const env = makeEnv();
  for (let i = 0; i < 10; i++) await post(env, B, { initials: 'A' + i, score: 100 + i, run: RUN + i }, nextIp());
  assert.equal(runsIn(env).length, 10); assert.equal(env.deletes.length, 0);
  const before = await board(env), last = before[9]; assert.equal(last.initials, 'A0');
  // below the first ten: on the board, but its run is not kept
  assert.equal((await (await post(env, B, { initials: 'LOW', score: 5, run: RUN }, nextIp())).json()).rank, 11);
  assert.equal(runsIn(env).length, 10); assert.ok(!Object.hasOwn((await board(env))[10], 'run'));
  // equal to the tenth: the older row keeps its place
  assert.equal((await (await post(env, B, { initials: 'EQ', score: 100, run: RUN }, nextIp())).json()).rank, 11);
  assert.equal(env.deletes.length, 0);
  // into the first ten without a run: the one pushed out still goes
  await post(env, B, { initials: 'TOP', score: 999 }, nextIp());
  const after = await board(env);
  assert.deepEqual(env.deletes, [`run:${B}:${last.run}`]); assert.equal(runsIn(env).length, 9);
  assert.equal(after[0].initials, 'TOP'); assert.ok(!Object.hasOwn(after[0], 'run'));
  assert.equal(after[10].initials, 'A0'); assert.ok(!Object.hasOwn(after[10], 'run'));
  assert.equal((await get(env, `/runs/${B}/${last.run}`)).status, 404);
  assert.deepEqual(new Set(after.filter((r) => r.run).map((r) => `run:${B}:${r.run}`)), new Set(runsIn(env)), 'rows and runs agree');
  for (const row of after.filter((r) => r.run)) assert.equal((await (await get(env, `/runs/${B}/${row.run}`)).json()).run, RUN + row.initials[1]);
});

test('only the boards of real courses keep runs, every run has an end, and impossible scores are refused there', async () => {
  const env = makeEnv();
  for (const game of ['marble-diorama-x1', 'marble-diorama-practice-b', 'marble-diorama-dream-20261226', 'marble-diorama-journey-7', 'marble-diorama-classic-campaign', 'marble-diorama-express-mirror-mirror']) {
    assert.equal((await post(env, game, { initials: 'AAA', score: 300000, run: RUN }, nextIp())).status, 200, game);
    assert.ok(!Object.hasOwn((await board(env, game))[0], 'run'), game);
  }
  assert.deepEqual(runsIn(env), []);
  for (const game of BOARDS) assert.equal((await post(env, game, { initials: 'AAA', score: 200000, run: RUN }, nextIp())).status, 200, game);
  assert.equal(runsIn(env).length, 26);
  for (const key of runsIn(env)) assert.equal(env.ends.get(key), 730 * DAY);
  for (const score of [200001, 999999999]) assert.equal((await post(env, B, { initials: 'XXX', score }, nextIp())).status, 400);
  assert.equal((await post(env, 'asteroids-hd', { initials: 'XXX', score: 999999999 }, nextIp())).status, 200, 'other games as before');
});

test('a run that stood for a day rests for a month when it is pushed out, and comes back with its row', async () => {
  const env = makeEnv(); const now = Date.now; let t = 1700000000000; Date.now = () => t;
  try {
    for (let i = 0; i < 10; i++) await post(env, B, { initials: 'A' + i, score: 100 + i, run: RUN + i }, nextIp());
    t += 2 * DAY * 1000;
    const real = await board(env); for (let i = 0; i < 10; i++) await post(env, B, { initials: 'X', score: 150000 }, nextIp());
    assert.deepEqual(env.deletes, []); assert.equal(runsIn(env).length, 10);
    for (const key of runsIn(env)) assert.equal(env.ends.get(key), 30 * DAY);
    for (const row of await board(env)) assert.deepEqual(Object.keys(row), ['initials', 'score', 'ts'], 'nothing of it can be seen');
    // the owner takes the false rows away
    const honest = () => env.store.set(`lb:${B}`, JSON.stringify(JSON.parse(env.store.get(`lb:${B}`)).filter((r) => r.initials !== 'X')));
    honest(); assert.deepEqual(await board(env), real, 'and all is as it was');
    await post(env, B, { initials: 'NEW', score: 5 }, nextIp());
    for (const key of runsIn(env)) assert.equal(env.ends.get(key), 730 * DAY, 'kept again');
    assert.ok(!env.store.get(`lb:${B}`).includes('rest')); assert.equal((await board(env)).filter((r) => r.run).length, 10);
    // left alone for longer than a month, the mark goes too
    for (let i = 0; i < 10; i++) await post(env, B, { initials: 'X', score: 150000 }, nextIp());
    t += 31 * DAY * 1000; honest(); assert.equal((await board(env)).filter((r) => r.run).length, 0);
    await post(env, B, { initials: 'NEW', score: 6 }, nextIp()); assert.ok(!/"run"|"rest"/.test(env.store.get(`lb:${B}`)));
  } finally { Date.now = now; }
});

test('rows from before runs existed stay as they are; a full board still works', async () => {
  const env = makeEnv(); const old = Array.from({ length: 50 }, (_, i) => ({ initials: 'OLD', score: 1000 - i, ts: i, level: 1 }));
  env.store.set(`lb:${B}`, JSON.stringify(old));
  assert.deepEqual(await (await post(env, B, { initials: 'LOW', score: 5, run: RUN }, nextIp())).json(), { ok: true, rank: -1, total: 50 });
  assert.deepEqual([runsIn(env), env.writes.filter((k) => !k.startsWith('rl:'))], [[], []], 'nothing written for a score that does not enter');
  assert.deepEqual(await (await post(env, B, { initials: 'NEW', score: 998, run: RUN }, nextIp())).json(), { ok: true, rank: 4, total: 50 });
  const rows = await board(env); assert.deepEqual(rows.filter((r) => r.initials === 'OLD'), old.slice(0, 49)); assert.ok(rows[3].run);
  assert.equal(env.deletes.length, 0);
});

test('one post is still one post: the same limits, with and without a run', async () => {
  const env = makeEnv({ limits: { write: 3, read: 2 } }); const body = { initials: 'AAA', score: 1, run: RUN };
  assert.equal((await post(env, B, body)).status, 200);
  assert.equal((await post(env, B, { ...body, score: 2 })).status, 429, 'the minute on one board');
  assert.equal((await post(env, BOARDS[2], body)).status, 200);
  assert.equal((await post(env, BOARDS[4], body)).status, 429, 'posts to all boards');
  assert.equal(runsIn(env).length, 2);
  const id = JSON.parse(env.store.get(`lb:${B}`))[0].run;
  assert.equal((await get(env, `/runs/${B}/${id}`)).status, 200);
  assert.equal((await get(env, `/runs/${B}/${id}`)).status, 200);
  const over = await get(env, `/runs/${B}/${id}`);
  assert.equal(over.status, 429); assert.equal(over.headers.get('Retry-After'), '60');
  assert.equal((await get(env, `/scores/${B}`)).status, 429, 'boards and runs are read from one allowance');
});

test('submission ids stay private beside a run, and a retry keeps the first run', async () => {
  const env = makeEnv(); const s = { initials: 'TST', score: 5, run: RUN, submissionId: 'a6d8c47f-20cd-4949-a540-ff3788b180c1' };
  await post(env, B, s); const [row] = await board(env); assert.ok(row.run); assert.ok(!Object.hasOwn(row, 'submissionId'));
  assert.deepEqual(await (await post(env, B, { ...s, run: RUN + 'zz' })).json(), { ok: true, rank: 1, total: 1 });
  assert.equal(runsIn(env).length, 1); assert.equal((await board(env))[0].run, row.run);
  assert.equal((await (await get(env, `/runs/${B}/${row.run}`)).json()).run, RUN);
});

test('storage trouble with a run never costs the score', async () => {
  const env = makeEnv(); const { put } = env.SCORES; const quiet = console.error; console.error = () => {};
  try {
    env.SCORES.put = async (k, v) => { if (k.startsWith('run:')) throw new Error('full'); return put(k, v); };
    assert.equal((await post(env, B, { initials: 'AAA', score: 5, run: RUN }, nextIp())).status, 200);
    assert.deepEqual((await board(env)).map((r) => [r.score, Object.hasOwn(r, 'run')]), [[5, false]]);
    env.SCORES.put = put; env.SCORES.delete = async () => { throw new Error('busy'); };
    for (let i = 0; i < 11; i++) assert.equal((await post(env, B, { initials: 'BBB', score: 10 + i, run: RUN }, nextIp())).status, 200);
    assert.equal((await board(env)).filter((r) => r.run).length, 10);
  } finally { console.error = quiet; }
});

// ---------- the World ranking of Marble Madness: one row per player ----------
const W = 'marble-diorama-world';
const secret = (n) => `player-secret-${String(n).padStart(12, '0')}`;
const total = (n, score, level = 5, initials = 'P' + n) => ({ initials, score, level, player: secret(n) });

test('the World ranking has one row per player: better totals replace it, lower ones never do', async () => {
  const env = makeEnv(); const now = Date.now; let t = 1700000000000; Date.now = () => t++;
  try {
    assert.deepEqual(await (await post(env, W, total(1, 50000, 5, 'jez'), nextIp())).json(), { ok: true, rank: 1, total: 1, score: 50000, level: 5, ts: 1700000000000 });
    await post(env, W, total(2, 60000, 6), nextIp());
    // the same letters, another player: a row of their own
    assert.equal((await (await post(env, W, total(3, 40000, 4, 'JEZ'), nextIp())).json()).rank, 3);
    const up = await (await post(env, W, total(1, 70000, 7, 'JEZ'), nextIp())).json();
    assert.deepEqual([up.rank, up.total, up.score, up.level], [1, 3, 70000, 7]);
    // lower: the row stays as it was, with the newest letters, and the answer says how it stands
    const down = await (await post(env, W, total(1, 1000, 1, 'NEW'), nextIp())).json();
    assert.deepEqual(down, { ok: true, rank: 1, total: 3, score: 70000, level: 7, ts: up.ts });
    assert.deepEqual((await board(env, W)).map((r) => [r.initials, r.score, r.level]), [['NEW', 70000, 7], ['P2', 60000, 6], ['JEZ', 40000, 4]]);
  } finally { Date.now = now; }
});

test('equal totals keep their order, and a post that changes nothing writes nothing', async () => {
  const env = makeEnv(); for (const n of [1, 2, 3]) await post(env, W, total(n, 5000), nextIp());
  const before = env.store.get(`lb:${W}`), writes = env.writes.filter((k) => k.startsWith('lb:')).length;
  assert.equal((await (await post(env, W, total(1, 5000), nextIp())).json()).rank, 1);
  assert.equal(env.store.get(`lb:${W}`), before); assert.equal(env.writes.filter((k) => k.startsWith('lb:')).length, writes);
  await post(env, W, total(2, 5000, 5, 'TWO'), nextIp());
  assert.deepEqual((await board(env, W)).map((r) => r.initials), ['P1', 'TWO', 'P3']);
});

test('nothing public tells whose row it is', async () => {
  const env = makeEnv(); const answer = await (await post(env, W, total(1, 5000), nextIp())).text();
  const text = await (await get(env, `/scores/${W}`)).text(), [row] = JSON.parse(env.store.get(`lb:${W}`));
  assert.match(row.player, /^[A-Za-z0-9_-]{16}$/, 'a short hash is stored');
  for (const said of [answer, text]) { assert.ok(!said.includes(row.player)); assert.ok(!said.includes('player')); }
  assert.ok(!env.store.get(`lb:${W}`).includes(secret(1)), 'and never the secret');
  assert.deepEqual(Object.keys(JSON.parse(text)[0]), ['initials', 'score', 'ts', 'level']);
  // the hash itself opens nothing, should it ever get out
  assert.equal((await post(env, W, { ...total(1, 9000), player: row.player }, nextIp())).status, 400);
  await post(env, W, { ...total(1, 9000), player: row.player.padEnd(24, '0') }, nextIp());
  assert.equal((await board(env, W)).length, 2);
});

test('without a valid player, course count or total a post to the World ranking is refused, and costs no cooldown', async () => {
  const env = makeEnv(); const good = total(1, 5000);
  for (const player of [undefined, null, '', 'short', 'x'.repeat(21), 'x'.repeat(65), 'x'.repeat(30) + '<', 7, {}, [secret(1)]]) {
    const res = await post(env, W, { ...good, player }); assert.equal(res.status, 400, String(player)); assert.deepEqual(await res.json(), { error: 'invalid player' });
  }
  for (const bad of [{ level: undefined }, { level: 0 }, { level: 14 }, { level: 2.5 }, { level: '5' }, { score: 0 }, { score: 0.5 }, { score: 200001 }, { score: 40001, level: 1 }, { score: 520001, level: 13 }, { score: -1 }, { score: '9' }]) {
    const res = await post(env, W, { ...good, ...bad }); assert.equal(res.status, 400, JSON.stringify(bad)); assert.deepEqual(await res.json(), { error: 'invalid score' });
  }
  assert.equal(env.writes.length, 0);
  assert.equal((await post(env, W, { ...good, run: 'A'.repeat(4000) })).status, 413, 'no room for a run here');
  assert.equal((await post(env, W, { ...good, run: RUN, submissionId: 'x' })).status, 200, 'the most a course may bring in, five times, is 200000');
  assert.deepEqual(Object.keys((await board(env, W))[0]), ['initials', 'score', 'ts', 'level']); assert.deepEqual(runsIn(env), []);
  assert.equal((await post(env, W, total(2, 520000, 13), nextIp())).status, 200);
});

test('the World ranking has the usual limits: one post a minute, fifty rows', async () => {
  const env = makeEnv(); assert.equal((await post(env, W, total(1, 5000))).status, 200);
  const again = await post(env, W, total(1, 6000)); assert.equal(again.status, 429); assert.deepEqual(await again.json(), { error: 'too fast, wait a moment' });
  assert.equal((await board(env, W))[0].score, 5000);
  for (let n = 2; n <= 50; n++) await post(env, W, total(n, 5000 + n), nextIp());
  assert.deepEqual(await (await post(env, W, total(99, 4000), nextIp())).json(), { ok: true, rank: -1, total: 50 });
  assert.deepEqual(await (await post(env, W, total(99, 5000), nextIp())).json(), { ok: true, rank: -1, total: 50 }, 'equal to the last one is not enough');
  const last = await (await post(env, W, total(1, 5000, 5, 'NEW'), nextIp())).json(); assert.equal(last.rank, 50, 'the last one can still change its letters');
  assert.equal((await (await post(env, W, total(99, 9000), nextIp())).json()).rank, 1);
  const rows = await board(env, W); assert.equal(rows.length, 50); assert.ok(!rows.some((r) => r.initials === 'NEW'));
  // whoever was pushed out comes back with the next better total
  assert.equal((await (await post(env, W, total(1, 9500), nextIp())).json()).rank, 1);
});

test('the rule of one row holds for the World ranking alone', async () => {
  const env = makeEnv();
  for (const game of ['asteroids-hd', B, 'marble-diorama-world-2', 'marble-diorama-journey-7b']) {
    for (const score of [30, 20]) assert.equal(await (await post(env, game, { ...total(1, score) }, nextIp())).text(), `{"ok":true,"rank":${score === 30 ? 1 : 2},"total":${score === 30 ? 1 : 2}}`);
    assert.ok(!env.store.get(`lb:${game}`).includes('player')); assert.equal((await board(env, game)).length, 2, game);
  }
  // a foreign row that happens to have such a field is passed through as it always was
  env.store.set('lb:odd', '[{"initials":"A","score":9,"player":"mine"}]');
  assert.equal(await (await get(env, '/scores/odd')).text(), '[{"initials":"A","score":9,"player":"mine"}]');
  env.store.set(`lb:${W}`, '[null,7,{"initials":"A","score":9}]'); assert.deepEqual(await board(env, W), [{ initials: 'A', score: 9 }], 'broken rows do no harm');
  assert.equal((await post(env, W, total(1, 5000), nextIp())).status, 200); assert.equal((await board(env, W)).length, 2);
});
