// Autopilot: drives with exactly the same inputs a person has. Used by Watch mode, the title screen and course tests.
import { clamp, sub, mul, dot, norm, len, dist } from './math.mjs';
import { MODE } from './sim.mjs';
export class Pilot {
  constructor(sim, i = 0, { skill = 1 } = {}) { this.sim = sim; this.i = i; this.k = 0; this.skill = skill; this.stuck = 0; this.last = null; this.lost = 0; }
  /** index of the waypoint being driven toward */
  relocate(m) { const P = this.sim.path; let best = 0, bd = 1e9; for (let k = 0; k <= Math.min(P.length - 1, Math.max(this.far + 1, m.progress)); k++) { const d = dist(P[k].p, m.p) + Math.abs(P[k].p[1] - m.p[1]) * 2 - k * 0.02; if (d < bd) { bd = d; best = k; } } this.k = best; const n = P[best + 1]; if (n && dist(n.p, m.p) < dist(P[best].p, n.p) && !P[best].gate) this.k = best + 1; }
  far = 0;
  // A waypoint may ride on a moving piece: {on: moverId, p: offset is ignored, at: [dx,dy,dz] from its centre}
  spot(w) { if (!w.on) return w.p; const o = this.sim.movers.find((x) => x.m.id === w.on), a = w.at || [0, 0, 0]; return [o.pose.p[0] + a[0], o.pose.p[1] + a[1], o.pose.p[2] + a[2]]; }
  update() {
    const m = this.sim.marbles[this.i], P = this.sim.path; if (!P.length || (m.mode !== MODE.rolling && m.mode !== MODE.dizzy)) { this.dead = m.mode === MODE.broken; return { x: 0, z: 0, turbo: false }; }
    if (this.dead) { this.dead = false; this.relocate(m); }
    const live = (k) => { const q = P[k]; return q && q.on ? { ...q, p: this.spot(q) } : q; };
    let w = live(this.k); const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    while (w && this.k < P.length - 1) {
      const n = live(this.k + 1), close = flat(w.p, m.p) < w.r && Math.abs(w.p[1] - m.p[1]) < 3, seg = norm(sub(n.p, w.p)), passed = !w.strict && dot(sub(m.p, w.p), seg) > 0 && flat(w.p, m.p) < w.r * 2.2 && Math.abs(w.p[1] - m.p[1]) < 3;
      if (!(close || passed)) break; if (w.gate && !w.gate(this.sim, m)) break; this.k++; this.far = Math.max(this.far, this.k); w = live(this.k);
    }
    const waiting = w.gate && flat(w.p, m.p) < w.r * 1.5, d = [w.p[0] - m.p[0], 0, w.p[2] - m.p[2]], l = Math.hypot(d[0], d[2]) || 1e-6;
    let speed = w.v * this.skill; if (waiting || w.stop || w.on) speed = Math.min(speed, l * 2.2);
    // follow the line between waypoints rather than cutting corners
    let dir = [d[0] / l, 0, d[2] / l]; const prev = P[this.k - 1];
    if (prev && !waiting && !w.on && !prev.on) { const s = [w.p[0] - prev.p[0], 0, w.p[2] - prev.p[2]], sl = Math.hypot(s[0], s[2]); if (sl > 0.5) { const u = [s[0] / sl, 0, s[2] / sl], rel = [m.p[0] - prev.p[0], 0, m.p[2] - prev.p[2]], a = clamp(dot(rel, u), 0, sl), look = Math.min(sl, a + 1.4 + len(m.v) * 0.16), tgt = [prev.p[0] + u[0] * look, 0, prev.p[2] + u[2] * look], e = [tgt[0] - m.p[0], 0, tgt[2] - m.p[2]], el = Math.hypot(e[0], e[2]); if (el > 0.2) dir = [e[0] / el, 0, e[2] / el]; } }
    const next = P[this.k + 1]; if (next && !w.gate) { const slow = next.v < w.v ? next.v : w.v, turn = l < 3 ? slow : w.v; speed = Math.min(speed, Math.max(turn, slow) * this.skill); }
    const base = w.on && m.grounded && m.ground?.kind === 'mover' ? m.support : [0, 0, 0], want = mul(dir, speed), e = [want[0] - m.v[0] + base[0], 0, want[2] - m.v[2] + base[2]], k = 0.42; let x = e[0] * k + dir[0] * 0.12, z = e[2] * k + dir[2] * 0.12; const q = Math.hypot(x, z); if (q > 1) { x /= q; z /= q; }
    // if nothing has moved for a while, wriggle free
    if (len(m.v) < 0.25 && !waiting) this.stuck += 1 / 120; else this.stuck = Math.max(0, this.stuck - 1 / 60);
    if (this.stuck > 1.2) { const a = this.sim.t * 3; x = Math.cos(a); z = Math.sin(a); if (this.stuck > 2.2) { this.stuck = 0; this.relocate(m); } }
    return { x, z, turbo: w.turbo || speed > 10.5 };
  }
}
