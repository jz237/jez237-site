// The real score service (workers/game-scores) with its storage in memory, standing in for the live one in a page under
// test. Nothing leaves this computer: the page's requests end here, and the stub in play.mjs still catches any other.
import worker from '../../../workers/game-scores/index.mjs'; import { deflateRawSync, inflateRawSync } from 'node:zlib';
export async function service(page) {
  const kv = new Map(), S = { kv, seen: [], mood: null /* 'down', or milliseconds of delay */, visitor: 0 };
  const env = { SCORES: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => { kv.delete(k); }, list: async () => ({ keys: [] }) } };
  await page.route(/game-scores\.jez237\.workers\.dev/, async (route) => {
    const q = route.request(), path = new URL(q.url()).pathname, body = q.postData(); if (q.method() !== 'OPTIONS') S.seen.push({ method: q.method(), path, body }); if (S.mood === 'down') return route.abort(); if (S.mood) await new Promise((r) => setTimeout(r, S.mood));
    const r = await worker.fetch(new Request(q.url(), { method: q.method(), headers: { 'content-type': 'application/json', 'CF-Connecting-IP': 'visitor' + ++S.visitor }, body: body ?? undefined }), env); await route.fulfill({ status: r.status, headers: { ...Object.fromEntries(r.headers), 'cache-control': 'no-store' }, body: await r.text() }).catch(() => {});
  });
  /** rows: [initials, score, letters of a run or nothing] */
  S.board = (game, rows) => { kv.set('lb:' + game, JSON.stringify(rows.map(([initials, score, run], k) => { const id = run && `Row${k}_${String(kv.size).padStart(7, '0')}`; if (run) kv.set(`run:${game}:${id}`, run); return { initials, score, ts: k, level: 1, ...(run && { run: id }) }; }))); };
  return S;
}
/** The same run, altered behind its checksum the way a changed course or a forger would. */
export function forge(code, fn) { const b = inflateRawSync(Buffer.from(code, 'base64url')); fn(b); let h = 0x811c9dc5; for (let k = 5; k < b.length; k++) h = Math.imul(h ^ b[k], 0x01000193); b.writeUInt32LE(h >>> 0, 1); return deflateRawSync(b).toString('base64url'); }
