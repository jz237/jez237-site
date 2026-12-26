// Two recorders fed from Sim.writeFrame: a full tape of the last race for the replay theatre, and a tiny ghost
// (one marble, position and rotation as 16/8 bit numbers) that is kept with the best time.
export const RATE = 30, CHUNK = 450, LIMIT = 30 * 60 * 6; // fifteen seconds per chunk, six minutes at most
export class Tape {
  constructor(size) { this.size = size; this.chunks = [new Float32Array(size * CHUNK), new Float32Array(size * CHUNK), new Float32Array(size * CHUNK), new Float32Array(size * CHUNK)]; this.n = 0; this.events = []; this.next = -1e9; }
  /** Offer the current frame (frame[0] is time); stored when a thirtieth of a second has passed. */
  offer(frame, force = false) { const t = frame[0]; if ((!force && t < this.next - 1e-6) || this.n >= LIMIT) return; this.next = Math.max(this.next + 1 / RATE, t + 0.5 / RATE); if (this.next < t) this.next = t + 1 / RATE; const c = Math.floor(this.n / CHUNK); (this.chunks[c] ||= new Float32Array(this.size * CHUNK)).set(frame, (this.n % CHUNK) * this.size); this.n++; }
  note(e) { if (this.events.length < 4000) this.events.push(e); }
  frame(k) { k = Math.max(0, Math.min(this.n - 1, k)); const c = this.chunks[Math.floor(k / CHUNK)], o = (k % CHUNK) * this.size; return c.subarray(o, o + this.size); }
  get start() { return this.n ? this.frame(0)[0] : 0; } get end() { return this.n ? this.frame(this.n - 1)[0] : 0; }
  /** Frames either side of time t and the blend between them. */
  at(t, out = {}) { let lo = 0, hi = this.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.frame(m)[0] <= t) lo = m; else hi = m; } out.a = this.frame(lo); out.b = this.frame(hi); const d = out.b[0] - out.a[0]; out.f = d > 0 ? Math.min(1, Math.max(0, (t - out.a[0]) / d)) : 1; return out; }
}
const b64 = (u8) => { let s = ''; for (let k = 0; k < u8.length; k += 8192) s += String.fromCharCode(...u8.subarray(k, k + 8192)); return btoa(s); };
export const signature = (c) => [c.id, c.statics.reduce((s, x) => s + x.positions.length, 0), c.movers.length, c.spawn.map((v) => Math.round(v * 10)).join('.'), c.path.length].join('/');
const HZ = 20, BYTES = 10;
/** Squeeze the marble's track out of a tape. */
export function makeGhost(tape, course, time, marble, splits) {
  const n = Math.max(2, Math.ceil(time * HZ) + 1), u = new Uint8Array(n * BYTES), v = new DataView(u.buffer), s = {}; for (let k = 0; k < n; k++) { tape.at(k / HZ, s); const o = k * BYTES, j = s.f < 0.5 ? s.a : s.b, gap = Math.hypot(s.a[1] - s.b[1], s.a[2] - s.b[2], s.a[3] - s.b[3]) > 3; for (let i = 0; i < 3; i++) v.setInt16(o + i * 2, Math.round(Math.max(-163, Math.min(163, gap ? j[1 + i] : s.a[1 + i] + (s.b[1 + i] - s.a[1 + i]) * s.f)) * 200)); for (let i = 0; i < 4; i++) v.setInt8(o + 6 + i, Math.round(j[4 + i] * 127)); }
  return { sig: signature(course), t: +time.toFixed(3), m: marble, s: splits.map((x) => +x.toFixed(2)), d: b64(u) };
}
export class Ghost {
  constructor(g) { this.time = g.t; this.marble = g.m; this.splits = g.s || []; const s = atob(g.d), u = Uint8Array.from(s, (c) => c.charCodeAt(0)); this.v = new DataView(u.buffer); this.n = Math.floor(u.length / BYTES); if (this.n < 2) throw new Error('empty ghost'); }
  static open(raw, course) { try { return raw && raw.sig === signature(course) ? new Ghost(raw) : null; } catch { return null; } }
  /** Writes the pose at time t into a THREE object. Returns false after the ghost has finished. */
  pose(t, object) {
    const x = Math.max(0, t * HZ), k = Math.min(this.n - 2, Math.floor(x)), f = Math.min(1, x - k), v = this.v, P = (j, i) => v.getInt16((k + j) * BYTES + i * 2) / 200, Q = (j, i) => v.getInt8((k + j) * BYTES + 6 + i) / 127; let far = 0; for (let i = 0; i < 3; i++) far += Math.abs(P(0, i) - P(1, i)); const g = far > 4 ? 1 : f;
    object.position.set(P(0, 0) + (P(1, 0) - P(0, 0)) * g, P(0, 1) + (P(1, 1) - P(0, 1)) * g, P(0, 2) + (P(1, 2) - P(0, 2)) * g); const s = Q(0, 0) * Q(1, 0) + Q(0, 1) * Q(1, 1) + Q(0, 2) * Q(1, 2) + Q(0, 3) * Q(1, 3) < 0 ? -1 : 1; object.quaternion.set(Q(0, 0) + (Q(1, 0) * s - Q(0, 0)) * g, Q(0, 1) + (Q(1, 1) * s - Q(0, 1)) * g, Q(0, 2) + (Q(1, 2) * s - Q(0, 2)) * g, Q(0, 3) + (Q(1, 3) * s - Q(0, 3)) * g).normalize(); return t <= this.time + 0.4;
  }
}
