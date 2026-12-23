// The second half of the garden: brought in while the first is already flying. Lost wheels to find, a hive to feed, and a bee on the bench that was never finished.
import { pack, image } from './gl.js';
import { mm, T, RX, RY, RZ, I4, cols, add, sub, mul, dot, len, norm, lerp3, mix, sm, clamp, wob, xf } from './math.js';
import { Solid } from './solid.js';
import { Wild } from './wild.js';
import { Mate } from './life.js';
import { Pose, LEGS } from './bee.js';
const KEY = 'clockwork-garden-finds';
export class Places {
  constructor(o) { Object.assign(this, o); this.on = false; this.st = { found: [], fed: 0 }; try { Object.assign(this.st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* private window */ } }
  async load(low) {
    const { scene, flight, life, rig, grid } = this, J = await pack('r2a9e30c8/public/places.bin.gz'), M = new Set(Object.values(J.mesh).map((m) => m.mat)); for (const k of ['skin', 'water', 'glass', 'iron', 'brick', 'stone', 'silt', 'soil', 'bark']) M.delete(k); M.add('bark_brown_02'); const N = [...M].flatMap((n) => [n + '_c', n + '_n']), im = await Promise.all(N.map((n) => image(`r2a9e30c8/public/tex/${n}.webp`, null, low, { aniso: 4, big: 512 })));
    await scene.add(J, Object.fromEntries(N.map((n, i) => [n, im[i]]))); await flight.pl.add();
    // what is hard: the new things, and the ground
    const G = scene.J, tri = (J, m) => { const p = J.arr(m.p), i = J.arr(m.i), o = new Float32Array(i.length * 3); for (let k = 0; k < i.length; k++) { o[k * 3] = p[i[k] * 3]; o[k * 3 + 1] = p[i[k] * 3 + 1]; o[k * 3 + 2] = p[i[k] * 3 + 2]; } return o; }; await scene.rest(); const a = tri(J, J.hard); await scene.rest(); const b = tri(G, G.mesh.soil), c = tri(G, G.mesh.stone); await scene.rest(); this.hard = new Solid([a, b, c]); await scene.rest();
    this.wild = new Wild(scene, flight, life, this.hard, this.sound, low ? 'low' : ''); flight.hard = this.hard; flight.pl.hard = this.hard; flight.pool = this.wild.pool; this.J = J; this.cleared = {}; for (const F of J.finds) { this.cleared[F.key] = flight.pl.open_(F, this.hard); await scene.rest(); }
    // bees in pieces on the bench: some joints were never made
    this.crafts = J.crafts.map((c, k) => { const W = mm(T(c.p), RZ(c.yaw), RY(c.tilt)), P = new Pose(); P.sweep = 2.62; for (const L of LEGS) P.feet[L] = scene.B.legs[L][3]; const out = rig.solve(P, W); rig.wings(P, W, 0, out); for (const b in out) if (c.off.some((q) => b.startsWith(q))) delete out[b]; scene.setBones(3 + k, [out], null, { still: true, load: 0, hue: 0, pos: W.slice(12, 15), bald: true }); return { W, P, out }; });
    for (const g of scene.cogs) g.gone = this.st.found.includes(g.find.key); if (this.st.found.length === scene.cogs.length) this.wake(true); scene.fill = 0; this.cells = J.cells; this.N = flight.plants.length; this.want = this.shown = this.st.fed / this.N; flight.gave = (n) => { this.st.fed = Math.min(this.N, this.st.fed + n); this.want = this.st.fed / this.N; this.keep(); this.tell('Pollen left at the hive', this.st.fed >= this.N ? 'every cell is full' : `${Math.round(this.want * 100)}% of the cells are full`); this.sound.note(3); };
    this.scene_ = scene; this.eng.staticDone = false; this.on = true; this.count(); }
  keep() { try { localStorage.setItem(KEY, JSON.stringify(this.st)); } catch { /* private window */ } }
  reset() { this.st = { found: [], fed: 0 }; this.keep(); if (!this.on) return; for (const g of this.scene.cogs) { g.gone = false; g.got = 0; } this.want = 0; this.count(); }
  count() { const n = this.st.found.length, N = this.scene.cogs.length; this.$('finds').textContent = n ? `${n} of ${N} hidden places` : ''; }
  tell(a, b) { const e = this.$('tell'); e.replaceChildren(Object.assign(document.createElement('b'), { textContent: a }), Object.assign(document.createElement('span'), { textContent: b || '' })); e.classList.add('on'); clearTimeout(this.z); this.z = setTimeout(() => e.classList.remove('on'), 5200); }
  // the third bee, complete but for its thirteen wheels
  wake(quiet) { if (this.up) return; this.up = true; const c = this.crafts[2], M = new Mate(this.life, 5, Object.assign({ now: c.W, c: c.W.slice(12, 15), z: norm(c.W.slice(8, 11)), vel: [0, 0], top: 0 }, { L: [{ org: [0, 0, 0], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], feet: Object.fromEntries(LEGS.map((L) => [L, mul(this.scene.B.legs[L][3], .001)])) }] })); M.hue = 0; M.load = 0; M.stay = quiet ? 1 : 4; M.t0 = 0; this.life.bees.push(M); }
  update(t, dt) {
    if (!this.on) return; const f = this.flight, s = this.scene; this.wild.update(t, dt); this.shown += clamp(this.want - this.shown, -dt, dt * .06); s.fill = Math.round(this.shown * this.cells) * 12;
    for (const g of s.cogs) { if (g.gone) continue; const F = g.find, q = g.M; g.spin += dt * (g.got ? 9 : .5); if (!g.got) { const d = len(sub(f.pos, F.gear)); if (f.on && (d < .045 || (len(sub(f.pos, F.p)) < F.r && d < .12 && !this.hard.ray(f.pos, mul(sub(add(F.gear, F.n, .012), f.pos), 1 / d), d - .012)))) { g.got = 1e-6; this.st.found.push(F.key); this.keep(); this.count(); const n = this.st.found.length, N = s.cogs.length; this.tell(`Found: ${F.name}`, n === N ? 'All thirteen wheels. Something on the workbench has begun to tick.' : `${n} of ${N} hidden places`); this.sound.find?.(n); if (n === N) setTimeout(() => this.wake(), 2600); } } else { g.got += dt; if (g.got > 1.3) g.gone = true; }
      const k = g.got ? sm(.35, 1.25, g.got) : 0, p = g.got ? lerp3(add(q.slice(12, 15), [0, 0, 1], .035 * sm(0, .4, g.got)), f.pos, k) : q.slice(12, 15), S = 1 - k * .85; g.now = mm(T(p), [...q.slice(0, 12), 0, 0, 0, 1], RZ(g.spin), [S, 0, 0, 0, 0, S, 0, 0, 0, 0, S, 0, 0, 0, 0, 1]); }
  }
}
// How bright it is somewhere, from the stored light: what an eye there would open to.
export class Eye { constructor(L) { this.g = L.arr(L.grid); this.v = 0; }
  at(p) { const x = clamp((p[0] + 2.2) / .2, 0, 29), y = clamp((p[1] + 4.1) / .2, 0, 125), z = clamp((p[2] - .06) / .16, 0, 30); let s = 0; for (let k = 0; k < 8; k++) { const i = Math.min(29, Math.floor(x) + (k & 1)), j = Math.min(125, Math.floor(y) + (k >> 1 & 1)), l = Math.min(30, Math.floor(z) + (k >> 2)), w = (k & 1 ? x % 1 : 1 - x % 1) * (k >> 1 & 1 ? y % 1 : 1 - y % 1) * (k >> 2 ? z % 1 : 1 - z % 1); for (let d = 0; d < 6; d++) { const v = this.g[i + 30 * (j + 126 * (d * 31 + l))], e = 2 ** ((v >>> 27) - 24); s += w / 6 * e * (.2126 * (v & 511) + .7152 * (v >>> 9 & 511) + .0722 * (v >>> 18 & 511)); } } return s; }
  update(p, hard, dt) { this.n = (this.n || 0) + 1; if (this.n % 6 === 1) { let c = 0; const N = 14; if (hard) for (let i = 0; i < N; i++) { const z = 1 - 2 * (i + .5) / N, a = i * 2.39996 + this.n, r = Math.sqrt(1 - z * z), h = hard.ray(p, [r * Math.cos(a), r * Math.sin(a), z], .22); if (h) c += 1 - h[0] / .30; } this.shut = mix(this.shut || 0, c / N, .5); this.l = this.at(p); } const open = .75 + 1.15 * Math.max(sm(0, .22, this.shut || 0), 1 - sm(.045, .085, this.l)), want = clamp(Math.log2(.55 / (this.l * (1 - .8 * sm(.25, .8, this.shut || 0)) + .01)) * .55, -.1, open); this.lamp = sm(1.35, 1.85, this.v) * (.4 + .6 * sm(.02, .3, this.shut || 0)); this.v += (want - this.v) * (1 - Math.exp(-dt * (want > this.v ? .9 : 1.8))); return this.v; }
}
