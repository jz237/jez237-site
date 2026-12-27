// Autopilot: drives with exactly the same inputs a person has. Used by Watch mode, the title screen and course tests.
import { clamp, sub, mul, dot, norm, len, dist } from './math.mjs';
import { MODE } from './sim.mjs';
export class Pilot {
  constructor(sim, i = 0, { skill = 1 } = {}) { this.sim = sim; this.i = i; this.k = 0; this.skill = skill; this.stuck = 0; this.last = null; this.lost = 0; }
  /** Picks the waypoint to drive toward. low: the marble has dropped beside the road and cannot get up there: go back to where the road is level with it. */
  relocate(m, low = false) { const P = this.sim.path; let best = 0, bd = 1e9; for (let k = 0; k <= Math.min(P.length - 1, Math.max(this.far + 1, m.progress)); k++) { const d = dist(P[k].p, m.p) + Math.abs(P[k].p[1] - m.p[1]) * 2 - k * 0.02 + (low && P[k].p[1] > m.p[1] ? 12 : 0); if (d < bd) { bd = d; best = k; } } this.k = best; this.was = undefined; const n = P[this.after(best)]; if (n && dist(n.p, m.p) < dist(P[best].p, n.p) && !P[best].gate && !(n.p[1] > P[best].p[1] + 1 && this.beside(P[best].p, n.p, m.p))) this.k = this.after(best); }
  /** Has the marble dropped off the side of the road that leads from a to b (it stands lower than the road does there)? */
  beside(a, b, p) { const d = [b[0] - a[0], b[2] - a[2]], t = clamp(((p[0] - a[0]) * d[0] + (p[2] - a[2]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)); return p[1] < a[1] + (b[1] - a[1]) * t; }
  /** On the classic boards a marble often drops onto a lower floor and lives: after a moment there it goes back to where the road is level with it. */
  fallen(m, dt) { const w = this.sim.path[this.k], a = this.before(); if (this.sim.course.theme !== 'classic' || !a || !w || w.on || a.on) return; this.down = m.grounded && this.beside(a.p, w.p, m.p) ? (this.down || 0) + dt : 0; if (this.down > 0.4) { this.down = 0; this.relocate(m, true); } }
  /** The waypoint that comes after k, and the one the marble came from (roads may part, see CourseBuilder.wp). */
  after(k) { return this.sim.path[k]?.then ?? k + 1; }
  before() { const P = this.sim.path, k = this.k, w = this.was; return w !== undefined && this.after(w) === k ? P[w] : P[k - 1]?.then === undefined || P[k - 1].then === k ? P[k - 1] : undefined; }
  /** Where two roads begin: it is the one whose first waypoint is nearer. What brought the marble there (a pipe) may have done so without the last waypoint before the parting being touched. */
  part(m) { const P = this.sim.path, n = this.after(this.k), far = (q) => Math.hypot(P[q].p[0] - m.p[0], 3 * (P[q].p[1] - m.p[1]), P[q].p[2] - m.p[2]); if (P[n]?.or !== undefined && m.grounded && [n, P[n].or].some((q) => far(q) < 0.6 * far(this.k))) this.onward(); const o = P[this.k]?.or; if (o !== undefined && dist(P[o].p, m.p) < dist(P[this.k].p, m.p)) { this.k = o; this.far = Math.max(this.far, o); } }
  /** For a waypoint with {look: true}, on floor that comes and goes: is there nothing to roll onto r units further toward it? */
  missing(w, p, r) { const d = [w.p[0] - p[0], w.p[2] - p[2]], l = Math.hypot(...d) || 1, hole = (q) => q < l + 0.5 && !this.sim.world.castRay(new this.sim.R.Ray({ x: p[0] + (d[0] / l) * q, y: p[1] + 1.2, z: p[2] + (d[1] / l) * q }, { x: 0, y: -1, z: 0 }), 2.6, true, undefined, undefined, undefined, this.sim.marbles[this.i].body); return hole(r) && hole(r + 0.4); }
  onward() { this.was = this.k; this.k = this.after(this.k); this.far = Math.max(this.far, this.k); }
  far = 0;
  // A waypoint may ride on a moving piece: {on: moverId, p: offset is ignored, at: [dx,dy,dz] from its centre}
  spot(w) { if (!w.on) return w.p; const o = this.sim.movers.find((x) => x.m.id === w.on), a = w.at || [0, 0, 0]; return [o.pose.p[0] + a[0], o.pose.p[1] + a[1], o.pose.p[2] + a[2]]; }
  update() {
    const m = this.sim.marbles[this.i], P = this.sim.path; if (!P.length || (m.mode !== MODE.rolling && m.mode !== MODE.dizzy)) { this.dead = m.mode === MODE.broken; return { x: 0, z: 0, turbo: false }; }
    if (this.dead) { this.dead = false; this.relocate(m); }
    this.part(m); this.fallen(m, 1 / 120); const live = (k) => { const q = P[k]; return q && q.on ? { ...q, p: this.spot(q) } : q; };
    let w = live(this.k); const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    while (w && this.k < P.length - 1) {
      const n = live(this.after(this.k)), close = flat(w.p, m.p) < w.r && Math.abs(w.p[1] - m.p[1]) < 3, seg = norm(sub(n.p, w.p)), passed = !w.strict && dot(sub(m.p, w.p), seg) > 0 && flat(w.p, m.p) < w.r * 2.2 && Math.abs(w.p[1] - m.p[1]) < 3;
      if (!(close || passed)) break; if (w.gate && !w.gate(this.sim, m)) break; this.onward(); w = live(this.k);
    }
    const waiting = w.gate && flat(w.p, m.p) < w.r * 1.5, d = [w.p[0] - m.p[0], 0, w.p[2] - m.p[2]], l = Math.hypot(d[0], d[2]) || 1e-6;
    let speed = w.v * this.skill; if (waiting || w.stop || w.on) speed = Math.min(speed, l * 2.2); if (w.look && m.grounded && this.missing(w, m.p, 0.7 + len(m.v) * 0.12)) return { x: clamp(-m.v[0] * 0.6, -1, 1), z: clamp(-m.v[2] * 0.6, -1, 1), turbo: false };
    // follow the line between waypoints rather than cutting corners
    let dir = [d[0] / l, 0, d[2] / l]; const prev = this.before();
    if (prev && !waiting && !w.on && !prev.on) { const s = [w.p[0] - prev.p[0], 0, w.p[2] - prev.p[2]], sl = Math.hypot(s[0], s[2]); if (sl > 0.5) { const u = [s[0] / sl, 0, s[2] / sl], rel = [m.p[0] - prev.p[0], 0, m.p[2] - prev.p[2]], a = clamp(dot(rel, u), 0, sl), look = Math.min(sl, a + 1.4 + len(m.v) * 0.16), tgt = [prev.p[0] + u[0] * look, 0, prev.p[2] + u[2] * look], e = [tgt[0] - m.p[0], 0, tgt[2] - m.p[2]], el = Math.hypot(e[0], e[2]); if (el > 0.2) dir = [e[0] / el, 0, e[2] / el]; } }
    const next = P[this.after(this.k)]; if (next && !w.gate) { const slow = next.v < w.v ? next.v : w.v, turn = l < 3 ? slow : w.v; speed = Math.min(speed, Math.max(turn, slow) * this.skill); }
    const base = w.on && m.grounded && m.ground?.kind === 'mover' ? m.support : [0, 0, 0], want = mul(dir, speed), e = [want[0] - m.v[0] + base[0], 0, want[2] - m.v[2] + base[2]], k = 0.42; let x = e[0] * k + dir[0] * 0.12, z = e[2] * k + dir[2] * 0.12; const q = Math.hypot(x, z); if (q > 1) { x /= q; z /= q; }
    // if nothing has moved for a while, wriggle free
    if (len(m.v) < 0.25 && !waiting) this.stuck += 1 / 120; else this.stuck = Math.max(0, this.stuck - 1 / 60);
    if (this.stuck > 1.2) { const a = this.sim.t * 3; x = Math.cos(a); z = Math.sin(a); if (this.stuck > 2.2) { this.stuck = 0; this.relocate(m, w.p[1] > m.p[1]); } }
    return { x, z, turbo: w.turbo || speed > 10.5 };
  }
}
/** A showing: takes marble i from its safe place past the spot where somebody keeps falling, and then gives it back. Ask for step() once per step of the
 *  simulation and roll the marble with what comes back; null says that it is over, and end() must follow. */
export class Guide {
  static LONGEST = 14; static RIDE = 22; static NEAR = 4; static AHEAD = 3; // seconds, seconds when it has to wait for a ride and take it, units, waypoints
  constructor(sim, i = 0) {
    this.sim = sim; const m = (this.m = sim.marbles[i]); this.goal = Math.min(sim.path.length, m.progress + Guide.AHEAD); this.ok = !!sim.path.length && sim.show(m); if (!this.ok) return;
    this.from = m.p.slice(); this.t0 = sim.t; this.falls = m.falls; this.pilot = new Pilot(sim, i); this.pilot.far = m.progress; this.pilot.relocate(m); this.across = 0; this.land = null; // across: how long it took
  }
  get lasted() { return this.sim.t - this.t0; }
  step() {
    const { m, sim } = this, g = sim.course.goal.box, home = m.p[0] > g.x && m.p[0] < g.x + g.w && m.p[1] > g.y && m.p[1] < g.y + g.h && m.p[2] > g.z && m.p[2] < g.z + g.d;
    if (!this.across && (home || (m.grounded && m.ground?.kind === 'static' && m.mode === MODE.rolling && m.progress >= this.goal && dist(m.p, this.from) > Guide.NEAR))) this.across ||= this.lasted;
    // once across it rolls on for a moment if need be, to a place where a marble can be set down and stays
    if ((this.across && (home || this.spot || this.lasted > this.across + 1.5)) || this.lasted > (this.across || this.waits ? Guide.RIDE : Guide.LONGEST) || m.falls >= this.falls + 2) return null; return this.pilot.update();
  }
  /** Waiting for something that moves, or riding on it: that is not cut off half way. */
  get waits() { return this.m.ground?.kind === 'mover' || !!this.sim.path[this.pilot.k]?.gate; }
  /** The place of the showing that the course itself would bring a marble back to: the last but one it found safe, if there are two. */
  get spot() { const s = this.m.history.filter((h) => h.t > this.t0 && dist(h.p, this.from) > Guide.NEAR); return s.at(-2) || s.at(-1); }
  /** land: where somebody could be set down who cannot get past the spot at all, if the showing got that far. */
  end() { const { m, sim } = this; if (!m.shown) return; if (this.across && this.spot) this.land = { p: this.spot.p.slice(), progress: m.progress }; sim.unshow(m); }
}
