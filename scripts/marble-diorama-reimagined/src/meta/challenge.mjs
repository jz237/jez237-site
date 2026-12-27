// A run in a link. The marble's track is thinned to ten places a second, written as the change of the change between them
// and squeezed, which brings a whole race to about a thousand letters. It travels behind the # of the address, the part
// a browser never sends to a server. Whatever comes back out of a link was written by a stranger: every number is
// checked against the course it claims to belong to, and nothing in it is ever shown as text.
import { MARBLES } from '../sim/sim.mjs'; import { rollsAs } from './tasks.mjs'; import { signature } from './replay.mjs';
export const MOST = 6000, able = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
/** The number a course has in a link. Links are kept by people: only ever add at the end, and never more than sixteen. */
export const NUMBERS = ['practice', 'beginner', 'intermediate', 'aerial', 'silly', 'ultimate', 'express', 'classic-practice', 'classic-beginner', 'classic-intermediate', 'classic-aerial', 'classic-silly', 'classic-ultimate'];
const VERSION = 1, MARK = '#run=', GRID = 32, STORED = 200, HZ = 20, ROOM = 60000, LONGEST = 360, R = 0.5, SPLITS = 24 /* the release of December 26 knew eight, enough for the six worlds it had */;
const fnv = (u, from = 0) => { let h = 0x811c9dc5; for (let k = from; k < u.length; k++) h = Math.imul(h ^ u[k], 0x01000193); return h >>> 0; };
/** Did it come home? The track of an honest run ends in the goal or a step beside it, and nobody has ever been much faster than gold. */
const FAST = 15, home = (course, end) => { const g = course.goal.box, off = (v, a, l) => Math.max(a - v, v - a - l, 0); return off(end[0], g.x, g.w) < 3 && off(end[1], g.y, g.h) < 5 && off(end[2], g.z, g.d) < 3; };
export const soonest = (course) => Math.max(Math.hypot(...course.spawn.map((v, i) => v - [course.goal.box.x, course.goal.box.y, course.goal.box.z][i])) / FAST, (course.par?.gold || 0) * 0.35);
const stamp = (course) => fnv(new TextEncoder().encode(signature(course)));
const b64 = (u) => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''); };
const unb64 = (s) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
/** Runs bytes through a (de)compressor and gives up as soon as more than `room` bytes come out. */
async function through(kind, bytes, room) {
  const t = new kind('deflate-raw'), w = t.writable.getWriter(), r = t.readable.getReader(), out = []; let n = 0; const fed = w.write(bytes).then(() => w.close()); fed.catch(() => {});
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > room) { r.cancel().catch(() => {}); throw new Error('too much'); } out.push(value); } await fed;
  const u = new Uint8Array(n); let o = 0; for (const x of out) { u.set(x, o); o += x.length; } return u;
}

/** The letters for one run, or null when it cannot be sent. ghost: from makeGhost; mirror, soft: how it was rolled. */
export async function encodeRun(ghost, course, { mirror = false, soft = false } = {}) {
  const world = NUMBERS.indexOf(course.id), marble = MARBLES.findIndex((m) => m.id === rollsAs(ghost.m)); if (world < 0 || marble < 0 || !able() || !(ghost.t > 0 && ghost.t <= LONGEST)) return null;
  const raw = unb64(ghost.d), V = new DataView(raw.buffer), have = Math.floor(raw.length / 10), splits = Array.from({ length: Math.min(SPLITS, ghost.s.length) }, (_, k) => Math.round((ghost.s[k] || 0) * 100));
  for (const step of [2, 4]) { // ten places a second; five for a very long run
    const n = Math.ceil((ghost.t * HZ) / step) + 1, b = [VERSION, 0, 0, 0, 0, world | (mirror ? 16 : 0) | (soft ? 32 : 0), marble], u32 = (x) => b.push(x & 255, (x >>> 8) & 255, (x >>> 16) & 255, x >>> 24); u32(stamp(course)); u32(Math.round(ghost.t * 1000)); b.push(step, splits.length); for (const s of splits) b.push(s & 255, s >> 8);
    for (let i = 0; i < 3; i++) { let p = 0, d = 0; for (let k = 0; k < n; k++) { const q = Math.round((V.getInt16(Math.min(have - 1, k * step) * 10 + i * 2) / STORED) * GRID), e = q - p; let z = e - d; z = z < 0 ? -z * 2 - 1 : z * 2; p = q; d = k ? e : 0; while (z > 127) { b.push((z & 127) | 128); z >>>= 7; } b.push(z); } }
    const u = Uint8Array.from(b), sum = fnv(u, 5); for (let k = 0; k < 4; k++) u[1 + k] = (sum >>> (8 * k)) & 255; const s = b64(await through(CompressionStream, u, ROOM)); if (s.length <= MOST - 500) return s;
  }
  return null;
}
/** The run inside a link, checked, or { error: 'broken' | 'changed' }. courseOf: course id to course. */
export async function decodeRun(code, courseOf) {
  const broken = { error: 'broken' }; if (typeof code !== 'string' || code.length > MOST || !/^[A-Za-z0-9_-]{20,}$/.test(code) || !able()) return broken;
  try {
    const u = await through(DecompressionStream, unb64(code), ROOM), v = new DataView(u.buffer); if (u.length < 24 || u[0] !== VERSION || v.getUint32(1, true) !== fnv(u, 5)) return broken;
    const id = NUMBERS[u[5] & 15], marble = MARBLES[u[6]]?.id, time = v.getUint32(11, true) / 1000, step = u[15], marks = u[16]; if (!id || u[5] > 63 || !marble || !(time >= 0.2 && time <= LONGEST) || ![2, 4].includes(step) || marks > SPLITS) return broken;
    const course = courseOf(id); if (!course) return broken; if (v.getUint32(7, true) !== stamp(course)) return { error: 'changed', world: id }; if (marks > course.checkpoints.length || time < soonest(course)) return broken;
    let o = 17; const s = []; for (let k = 0; k < marks; k++, o += 2) s.push(v.getUint16(o, true) / 100); if (s.some((x) => x > time + 0.01)) return broken;
    const n = Math.ceil((time * HZ) / step) + 1, P = [], { min, max } = course.bounds, low = [min[0] - 40, Math.min(min[1], course.killY) - 40, min[2] - 40];
    for (let i = 0; i < 3; i++) { const a = new Float64Array(n); let p = 0, d = 0; for (let k = 0; k < n; k++) { let z = 0, sh = 0, c; do { if (o >= u.length || sh > 21) return broken; c = u[o++]; z |= (c & 127) << sh; sh += 7; } while (c & 128); d += z & 1 ? -((z + 1) >> 1) : z >> 1; p += d; if (!k) d = 0; a[k] = p / GRID; if (!(a[k] >= low[i] && a[k] <= max[i] + 40)) return broken; } P.push(a); }
    if (o !== u.length || Math.hypot(...(course.go || course.spawn).map((x, i) => x - P[i][0])) > 4 /* go: where the marble has rolled to by the time the flag drops, if not where it was set down */ || !home(course, P.map((a) => a[n - 1]))) return broken;
    return { world: id, marble, time, mirror: !!(u[5] & 16), soft: !!(u[5] & 32), raw: { sig: signature(course), t: time, m: marble, s, d: b64Plain(fill(P, n, step, time)) } };
  } catch { return broken; }
}
const b64Plain = (u) => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s); };
/** Back to twenty places a second for the Ghost: curves between the kept ones, and a roll that follows from the way gone. */
function fill(P, n, step, time) {
  const m = Math.ceil(time * HZ) + 1, u = new Uint8Array(m * 10), v = new DataView(u.buffer), q = [0, 0, 0, 1], was = [0, 0, 0], now = [0, 0, 0], leap = (a, b) => Math.abs(P[0][a] - P[0][b]) + Math.abs(P[1][a] - P[1][b]) + Math.abs(P[2][a] - P[2][b]) > 3 * step;
  for (let k = 0; k < m; k++) {
    const x = Math.min(n - 1, k / step), a = Math.min(n - 2, Math.floor(x)), f = x - a, b = a + 1, z = a && !leap(a - 1, a) ? a - 1 : a, y = b < n - 1 && !leap(b, b + 1) ? b + 1 : b, cut = leap(a, b);
    for (let i = 0; i < 3; i++) { const A = P[i], p0 = A[z], p1 = A[a], p2 = A[b], p3 = A[y]; now[i] = cut ? (f < 0.5 ? p1 : p2) : p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); }
    const dx = k ? now[0] - was[0] : 0, dz = k ? now[2] - was[2] : 0, l = Math.hypot(dx, dz); if (l > 1e-4 && l < 3) { const h = l / R / 2, w = Math.cos(h), t = Math.sin(h) / l, X = dz * t, Z = -dx * t, [i, j, g, r] = q; q[0] = w * i + X * r - Z * j; q[1] = w * j + Z * i - X * g; q[2] = w * g + X * j + Z * r; q[3] = w * r - X * i - Z * g; const e = Math.hypot(...q); for (let c = 0; c < 4; c++) q[c] /= e; }
    for (let i = 0; i < 3; i++) { was[i] = now[i]; v.setInt16(k * 10 + i * 2, Math.round(Math.max(-163, Math.min(163, now[i])) * STORED)); } for (let i = 0; i < 4; i++) v.setInt8(k * 10 + 6 + i, Math.round(q[i] * 127));
  }
  return u;
}
export const linkFor = (code, href) => { const u = new URL(href); u.search = ''; u.hash = ''; return u.href + MARK + code; };
/** The letters behind the #, '' when there is such a mark but nothing usable after it, null when there is none. */
export const codeIn = (hash) => (!hash?.startsWith(MARK) ? null : hash.length <= MOST + MARK.length ? hash.slice(MARK.length) : '');
/** Who was faster, compared the way both times are shown: whole hundredths, cut off. who: a name from the boards, for want of one it came in a link. */
export function verdict(mine, theirs, who) { const c = (t) => Math.floor(t * 100 + 1e-4), d = c(theirs) - c(mine), s = (Math.abs(d) / 100).toFixed(2), it = who || 'the run you were sent'; return d > 0 ? `You beat ${it} by ${s}` : d < 0 ? `${it[0].toUpperCase() + it.slice(1)} was ${s} faster` : `A dead heat with ${it}`; }
