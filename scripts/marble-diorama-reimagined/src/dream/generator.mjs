// THE DREAM MACHINE: grows a complete marble course from any word. Same word and difficulty, same course, everywhere.
// 1. The word is read (words.mjs): world, light, which moments it loves, a title.
// 2. A rhythm of calm, flow and tense moments is written, building to one climactic set piece.
// 3. Layouts are searched dry: footprints must not collide, later pieces may only cross earlier ones with 5 units of
//    air between them, and nothing may stand between the path and the camera. The best of several layouts wins.
// 4. The winner is built for real with CourseBuilder.
import { CourseBuilder } from '../sim/builder.mjs';
import { rng, hashString } from '../sim/math.mjs';
import { Plan, HEADROOM, sq, smooth, lerp, turned } from './plan.mjs';
import { MOMENTS } from './moments.mjs';
import { readWord, cleanText, dreamName, WORLDS, EGGS } from './words.mjs';
import { SALT } from './salt.mjs';
export { dreamName, cleanText, WORLDS, EGGS, MOMENTS };

const RAILS = [1, 0.8, 0.55, 0.3, 0.12], FLOATS = { papersky: true, starglass: true };
/** The word for a given day (UTC). */
export function dailySeed(date = new Date()) { return 'daily ' + date.toISOString().slice(0, 10); }

// ---------- joining pieces ----------
function start(p) { const r = p.r; p.floor(0, 8, -4, 4, 0).guard(0.16, 7.8, -3.84).guard(0.16, 7.8, 3.84).rail([[0.16, -3.84], [0.16, 3.84]]); p.backdrop(0, 8, -4, 0, ['towers', 'crenel', 'columns'][Math.floor(r() * 3)]); p.block(-1.2, 0, -4, -2.2, 3.2, null, 'side').block(-1.3, 0.1, -4.1, -2.1, 3.5, 3.2, 'accent').block(-1.2, 0, -4, -2.2, 5, 3.5, 'wall', 0.96); p.spawn = p.W(2.4, 0, 1); p.go(3.5, 0, 0, { v: 6 }).go(7, 0, 0, { v: 7 }); return p.exit(8, 0, 0, 0, 6); }
function finish(p) {
  p.slope(0, 6, -3, 3, 0, -1.5).guard(0.2, 6, -2.84, (f) => -1.5 * smooth(f / 6)).guard(0.2, 6, 2.84, (f) => -1.5 * smooth(f / 6)); p.floor(6, 18, -6, 6, -1.5, { mat: 'floor2' }).guard(6.16, 17.84, -5.84, -1.5).guard(6.16, 17.84, 5.84, -1.5).rail([[17.84, -5.84, -1.5], [17.84, 5.84, -1.5]]).rail([[6.16, 5.84, -1.5], [6.16, 3.2, -1.5]]).rail([[6.16, -5.84, -1.5], [6.16, -3.2, -1.5]]);
  p.backdrop(6, 18, -6, -1.5, 'columns'); for (const s of [-4.9, 4.9]) p.block(16.2, 17.2, s - 0.5, s + 0.5, s < 0 ? 1.6 : -0.6, -1.7, 'side').block(16.1, 17.3, s - 0.6, s + 0.6, (s < 0 ? 1.6 : -0.6) + 0.25, s < 0 ? 1.6 : -0.6, 'accent').block(16.3, 17.1, s - 0.4, s + 0.4, (s < 0 ? 1.6 : -0.6) + 1.2, (s < 0 ? 1.6 : -0.6) + 0.25, 'wall', 0.96);
  p.b?.goal({ box: p.zoneBox(10, 15, -2.5, 2.5, -1.9, 1.5) }); p.go(6.5, 0, -1.5, { v: 6 }).go(12.5, 0, -1.5, { v: 4.5 }); return p.exit(18, 0, -1.5);
}
const LINKS = {
  ramp(p, w, drop) { const L = drop > 2.2 ? 7 : drop > 1.5 ? 6 : 5; p.slope(0, L, -w / 2, w / 2, 0, -drop, { slab: p.ctx.airy }).sides(0, L, -w / 2, w / 2, (f) => -drop * smooth(f / L), 0.45); p.go(L - 0.5, 0, -drop, { v: 7.5 }); return p.exit(L, 0, -drop, 0, w); },
  court(p, w, drop, t) { const c = Math.max(6, w), h = c / 2; p.floor(0, c, -h, h, 0, { mat: 'floor2' }).guard(0.16, c - 0.16, -t * (h - 0.16)).rail([[c - 0.16, -h + 0.16], [c - 0.16, h - 0.16]]); if (p.r() < p.ctx.rails) p.rail([[0.16, t * (h - 0.16)], [0.16, t * 3.2]]); p.go(h, 0, 0, { v: 6 }).go(h, t * (h - 0.4), 0, { v: 6.5 }); return p.exit(h, t * h, 0, t, w); },
  bend(p, w, drop, t) { const r0 = 2, m = r0 + w / 2, q = Math.round(m * 0.70710678 * 64) / 64; p.arc({ cf: 0, cs: t * m, r0, r1: r0 + w, a0: -90 * t, a1: 0, y0: 0, y1: -drop, bank: 1.3, inner: p.D < 3, slab: p.ctx.airy }); p.go(q, t * (m - q), -drop / 2 + 0.2, { v: 7, r: 1.5 }).go(m, t * m, -drop, { v: 7 }); return p.exit(m, t * m, -drop, t, w); },
  post(p, w, drop, t, k) { // checkpoint terrace: a small gate with a flag of light, always full width
    const L = 6, h = 4; p.inlaid(0, L, -h, h, 0, { f0: 2, f1: 4, s0: -h + 1, s1: h - 1, mat: 'accent' }).guard(0.16, L - 0.16, -h + 0.16).guard(0.16, L - 0.16, h - 0.16); p.portal(3, 2 * h, 0, 3); p.b?.checkpoint({ box: p.zoneBox(1, 5, -h, h, -0.5, 3), spawn: p.W(3, 0, 0.9) }); p.go(3, 0, 0, { v: 6.5 }).go(L - 0.4, 0, 0, { v: 6.5 }); return p.exit(L, 0, 0, 0, w); },
};

// ---------- the score: which moments, in which order ----------
function score(word, D, r) {
  const e = word.egg, n = e.n || 9 + Math.floor(r() * 2.6), names = Object.keys(MOMENTS), only = e.only ? new Set(e.only) : null, weight = {}, floats = FLOATS[word.world];
  for (const k of names) { const m = MOMENTS[k]; let v = 1; for (const c of m.letters) v += (word.counts[c] || 0) * 2.2; if (e.love?.includes(k)) v = 14; if (only && !only.has(k)) v = 0; if (e.ban?.includes(k)) v = 0; if (k === 'well') v *= floats ? 1.4 : 0.35; if (k === 'gears' && word.world === 'clockwork') v *= 2; if (k === 'wind' && word.world === 'papersky') v *= 1.8; if (k === 'bumpers' && word.world === 'sweetshop') v *= 1.8; if (D === 1 && ['stampers', 'blink', 'crumble'].includes(k)) v *= 0.4; weight[k] = v * (0.8 + (SECONDS[k] || 2) * 0.14); }
  const PATTERNS = [['calm', 'flow', 'tense'], ['calm', 'tense', 'flow', 'tense'], ['flow', 'tense', 'calm', 'tense'], ['calm', 'tense', 'tense', 'flow'], ['flow', 'calm', 'tense', 'flow', 'tense']], pat = PATTERNS[Math.floor(r() * PATTERNS.length)], used = {};
  const choose = (ok, last) => { const c = names.filter((k) => weight[k] > 0 && k !== last && ok(k)); let t = 0; const q = c.map((k) => weight[k] / (1 + (used[k] || 0) * (k === e.more ? 0.15 : 7)) ** 1); for (const v of q) t += v; let x = r() * t; for (let i = 0; i < c.length; i++) if ((x -= q[i]) <= 0) return c[i]; return c[c.length - 1]; };
  let best = null, off = 1e9; for (let go = 0; go < 12 && off > 0; go++) { // write the rhythm; try again if it would take too long or be over too soon
    for (const k of names) used[k] = 0; const seq = []; let sum = 0;
    for (let k = 0; k < n; k++) { const last = seq[k - 1], climax = k === n - 2, kind = pat[k % pat.length], okKind = (x) => (climax ? MOMENTS[x].big : MOMENTS[x].kind === kind || (e.love?.includes(x) && r() < 0.5)), name = choose(okKind, last) || choose(() => true, last); used[name]++; seq.push(name); sum += SECONDS[name] || 2; }
    const miss = Math.max(0, sum - 27, 17 - sum); if (miss < off) { off = miss; best = seq; }
  }
  return best;
}
// roughly how long each moment takes to play
const SECONDS = { washboard: 1.6, garden: 1.2, stairs: 1.4, bowl: 1.4, hairpin: 3, switchback: 6, serpent: 2.4, halfpipe: 3, tube: 4.3, catapult: 3, corkscrew: 8, trampoline: 2.5, pendulums: 2.6, pistons: 6, steelies: 1.5, wind: 1.6, blink: 4.6, piano: 4, gears: 3.3, shuttle: 4.5, elevator: 5.5, split: 3.5, clockhand: 6, well: 1.6, hoppers: 4, zigzag: 5, turnstile: 4, stampers: 6 };

// ---------- the search ----------
const CAM = [0.5337, 0.656, 0.5337]; // toward the camera
const hits = (B, x, y, z) => { // does the ray from a point toward the camera strike the box?
  if (B.clear || B.x1 < x || B.z1 < z || B.hi < y) return false; const t0 = Math.max((B.x0 - x) / CAM[0], (B.z0 - z) / CAM[2], (B.lo - y) / CAM[1], 0.6), t1 = Math.min((B.x1 - x) / CAM[0], (B.z1 - z) / CAM[2], (B.hi - y) / CAM[1]); return t1 - t0 > 0.05;
};
const clash = (A, B, gap) => { // gap: horizontal breathing room between strangers
  if (A.x0 >= B.x1 + gap || B.x0 >= A.x1 + gap || A.z0 >= B.z1 + gap || B.z0 >= A.z1 + gap) return false; return !(A.lo >= B.hi + HEADROOM || B.lo >= A.hi + HEADROOM);
};
const samples = (plan) => { const P = plan.way.map((w) => w.p), out = []; let last = [plan.pose.x, plan.pose.y, plan.pose.z]; for (const q of P) { const d = sq((q[0] - last[0]) ** 2 + (q[1] - last[1]) ** 2 + (q[2] - last[2]) ** 2), n = Math.max(1, Math.ceil(d / 1.4)); for (let k = 1; k <= n; k++) out.push([lerp(last[0], q[0], k / n), lerp(last[1], q[1], k / n) + 0.6, lerp(last[2], q[2], k / n)]); last = q; } return out; };
class Layout {
  constructor(word, D, salt, r) { this.word = word; this.D = D; this.salt = salt; this.solid = !FLOATS[word.world]; this.airy = r() < 0.5; this.steps = []; this.plans = []; this.hidden = 0; this.b0 = [1e9, 1e9, -1e9, -1e9]; }
  make(b, pose, step, k, base) { const r = rng(step.seed), p = new Plan(b, pose, { r, D: this.D, k, solid: this.solid, base, rails: RAILS[this.D - 1], airy: this.airy && this.solid, heart: !!this.word.egg.heart }, step.name); if (this.solid && step.pier) p.style = 'pier'; step.fn(p, r, this.D); return p; }
  /** Would these plans fit? No collisions, nothing hidden for more than a blink. */
  fits(list) {
    const P = this.plans, all = [...P, ...list], from = P.length; let hidden = 0; for (const p of list) measure(p);
    for (let i = from; i < all.length; i++) { const A = all[i], a = A.hull; for (let j = 0; j < i; j++) { const B = all[j], q = B.hull, gap = i - j < 3 ? -0.45 : 1; if (a.x0 >= q.x1 + gap || q.x0 >= a.x1 + gap || a.z0 >= q.z1 + gap || q.z0 >= a.z1 + gap) continue; for (const x of A.boxes) for (const y of B.boxes) if (clash(x, y, gap)) return false; } }
    const look = (S, B) => { const e = S.eyes, q = B.hull; if (q.x1 < e.x0 || q.z1 < e.z0 || q.hi < e.y0 || q.x0 - q.z1 > e.d1 || q.x1 - q.z0 < e.d0) return true; const T = B.boxes.filter((k) => !k.clear && k.x1 > e.x0 && k.z1 > e.z0 && k.hi > e.y0 && k.x0 - k.z1 < e.d1 && k.x1 - k.z0 > e.d0); if (!T.length) return true; let run = 0; for (const s of e.pts) { let hit = false; for (const k of T) if (hits(k, s[0], s[1], s[2])) { hit = true; break; } if (hit) { hidden++; if (++run > 2) return false; } else run = 0; } return true; };
    for (let i = from; i < all.length; i++) for (let j = 0; j < i; j++) if (!look(all[i], all[j]) || !look(all[j], all[i])) return false;
    if (this.hidden + hidden > 5) return false; this.hidden += hidden; return true;
  }
}
function measure(p) {
  const h = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, hi: -1e9 }; for (const q of p.boxes) { h.x0 = Math.min(h.x0, q.x0); h.x1 = Math.max(h.x1, q.x1); h.z0 = Math.min(h.z0, q.z0); h.z1 = Math.max(h.z1, q.z1); h.hi = Math.max(h.hi, q.hi); } p.hull = h;
  const e = { pts: samples(p), x0: 1e9, z0: 1e9, y0: 1e9, d0: 1e9, d1: -1e9 }; for (const s of e.pts) { e.x0 = Math.min(e.x0, s[0]); e.z0 = Math.min(e.z0, s[2]); e.y0 = Math.min(e.y0, s[1]); e.d0 = Math.min(e.d0, s[0] - s[2]); e.d1 = Math.max(e.d1, s[0] - s[2]); } p.eyes = e;
}
const crossings = (P) => { let n = 0; for (let i = 3; i < P.length; i++) for (let j = 0; j < i - 2; j++) { const a = P[i].hull, b = P[j].hull; if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.z0 < b.z1 - 1 && b.z0 < a.z1 - 1 && P[i].boxes.some((x) => P[j].boxes.some((y) => x.x0 < y.x1 - 1 && y.x0 < x.x1 - 1 && x.z0 < y.z1 - 1 && y.z0 < x.z1 - 1))) n++; } return n; };
const extent = (plans) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of plans) for (const q of p.boxes) { a = Math.min(a, q.x0); b = Math.min(b, q.z0); c = Math.max(c, q.x1); d = Math.max(d, q.z1); } return [c - a, d - b, a, b, c, d]; };

function search(word, D, salt, names, r) {
  const L = new Layout(word, D, salt, r), key = `${word.text}|${D}|${salt}`; let budget = 420; const n = names.length, posts = [Math.round(n / 3), Math.round((2 * n) / 3)];
  const add = (step, pose) => { const p = L.make(null, pose, step, L.steps.length, null); return p; };
  const first = { name: 'start', fn: start, seed: key + 'start' }; L.steps.push(first); L.plans.push(add(first, { x: 0, y: 0, z: 0, h: r() < 0.5 ? 0 : 1, w: 6 })); measure(L.plans[0]);
  const span = 42 + 2.5 * n; // roughly how wide the finished model should be
  const walk = (k) => {
    if (k > n) return true; if (budget-- <= 0) return false; const pose = L.plans[L.plans.length - 1].end, goal = k === n, name = goal ? 'finish' : names[k], prevTurn = L.lastTurn || 0;
    // ways to get there: straight ramp, or a turn to either side (square court or banked bend)
    const ways = []; for (const t of [0, 1, -1]) { const h = turned(pose.h, t), away = h >= 2; let c = r() * 5; const e = extent(L.plans), sx = pose.x - (e[2] + e[4]) / 2, sz = pose.z - (e[3] + e[5]) / 2, toward = [[1, 0], [0, 1], [-1, 0], [0, -1]][h]; c += (toward[0] * sx + toward[1] * sz) * 0.13; if (h === 3) c += 7; if (h === 2) c += 1.2; if (t === 0) c += L.straight ? 3.5 : 0.4; const over = h === 0 ? pose.x + 20 - e[2] - span : h === 1 ? pose.z + 20 - e[3] - span : 0; if (over > 0) c += over * 0.4; ways.push({ t, c, away }); }
    ways.sort((a, b) => a.c - b.c); const variants = goal ? 1 : 2;
    for (const way of ways) for (let v = 0; v < variants; v++) {
      const add0 = L.plans.length, tries = [], hid = L.hidden, base = `${key}|${k}|${way.t}|${v}`, q = rng(base), w = word.egg.w === 'narrow' ? 4 : word.egg.w === 'wide' ? 8 : [8, 6, 6, 6, 4][D - 1], drop = [1.2, 1.6, 2, 2.4, 2.8][Math.floor(q() * 5)]; let at = pose; const push = (nm, fn, seed, pier) => { const st = { name: nm, fn, seed, pier }, p = L.make(null, at, st, L.steps.length + tries.length, null); tries.push({ st, p }); at = p.end; };
      const lw = Math.max(4, Math.min(w, 6)); if (posts.includes(k) && !goal) push('post', (p) => LINKS.post(p, lw), base + 'post'); if (way.t) { if (q() < 0.5) { push('court', (p) => LINKS.court(p, 6, 0, way.t), base + 'turn'); if (q() < 0.75 || D > 3) push('ramp', (p) => LINKS.ramp(p, lw, drop), base + 'ramp', L.airy); } else push('bend', (p) => LINKS.bend(p, 6, drop, way.t), base + 'turn', L.airy); } else if (!goal) push('ramp', (p) => LINKS.ramp(p, lw, drop), base + 'ramp', L.airy);
      push(name, goal ? finish : MOMENTS[name].fn, base + name, !goal && q() < 0.35);
      if (L.fits(tries.map((t) => t.p))) { for (const t of tries) { L.steps.push(t.st); L.plans.push(t.p); } const s0 = L.straight; L.straight = way.t === 0; if (walk(k + 1)) return true; L.straight = s0; L.plans.length = add0; L.steps.length = add0; L.hidden = hid; }
      if (budget <= 0) return false;
    }
    return false;
  };
  return walk(0) ? L : null;
}
// Seconds a tidy run takes, from the measured route.
function clockOf(plans) { let t = 1.2, len = 0, last = null; for (const p of plans) { t += p.wait * 0.8; for (const w of p.way) { if (last) { const d = sq((w.p[0] - last.p[0]) ** 2 + (w.p[1] - last.p[1]) ** 2 + (w.p[2] - last.p[2]) ** 2); len += d; t += d / (Math.min(9, w.o.v) * 0.9); } last = w; } } return { t, len }; }

/** Grow the course for a word. difficulty 1 (gentle) .. 5 (merciless). */
export function growCourse(seedText, { difficulty = 3, salt: forced } = {}) {
  const text = cleanText(seedText), word = readWord(text), D0 = Math.min(5, Math.max(1, Math.round(difficulty) || 3)), D = Math.min(5, D0 + (D0 < 5 ? word.egg.d || 0 : 0)), first = forced ?? SALT[`${text}|${D0}`] ?? 0; let best = null, bestScore = 1e9;
  for (let round = 0; round < 60 && !(best && round >= 13); round++) {
    const salt = first * 1000 + round, r = rng(hashString(`${text}|${D}|${salt}`)), names = score(word, D, r); const L = search(word, D, salt, names, r); if (!L) continue;
    const [ex, ez] = extent(L.plans), { t } = clockOf(L.plans), fall = -L.plans[L.plans.length - 1].end.y; // judge: compact, square, a good length, a good drop
    const s = Math.max(ex, ez) * 0.6 + Math.abs(ex - ez) * 0.25 + Math.max(0, Math.max(ex, ez) - 82) * 1.5 + Math.max(0, t - 46) * 3 + Math.max(0, t - 54) * 5 + Math.max(0, 36 - t) * 3 + Math.max(0, 20 - fall) * 2 + Math.max(0, fall - 38) * 2 + L.hidden * 1.5 - Math.min(2, crossings(L.plans)) * 5; if (s < bestScore) { bestScore = s; best = { L, names, salt, t }; }
  }
  if (!best) throw new Error('The Dream Machine lost its thread: ' + text); return build(word, D, D0, best);
}
function build(word, D, D0, { L, names, salt }) {
  const { solid } = L, end = L.plans[L.plans.length - 1].end; let lowest = end.y; for (const p of L.plans) for (const w of p.way) lowest = Math.min(lowest, w.p[1]); const e = extent(L.plans), up = (solid ? 4 : 8) - lowest, first = L.plans[0].pose, dx = -e[2], dz = -e[3];
  const { t, len } = clockOf(L.plans), gold = Math.round(t * 1.02 + 1), b = new CourseBuilder({ id: 'dream:' + word.text, seed: `dream:${word.text}|${D0}|${salt}`, name: dreamName(word.text), classic: 'Dream', dream: { text: word.text, difficulty: D0, world: word.world, hour: word.hour, hue: word.hue, moments: names, salt, hidden: L.hidden, crossings: crossings(L.plans) }, theme: word.world, mood: { hour: word.hour, hue: word.hue }, blurb: blurb(word, names), gravity: word.egg.g || 28, time: Math.round((t * [2.2, 1.9, 1.7, 1.5, 1.35][D0 - 1] + 12) / 5) * 5, par: { gold, silver: Math.round(gold * 1.25), bronze: Math.round(gold * 1.6) }, baseY: solid ? 0 : null, slope: 1, spawn: [0, 0, 0] });
  let pose = { ...first, x: Math.round(first.x + dx), y: up, z: Math.round(first.z + dz) }; const plans = L.steps.map((st, k) => { const p = L.make(b, pose, st, k, 0); pose = p.end; return p; }); b.meta.spawn = plans[0].spawn; b.meta.spawn2 = plans[0].W(2.4, 2, 1);
  for (const p of plans) for (const w of p.way) b.wp(w.p, w.o);
  // three crystals: an easy one early, one off the line, one that takes nerve
  const G = plans.flatMap((p, i) => p.gems.map((g) => ({ ...g, i, u: i / plans.length }))), taken = []; for (const [kind, want] of [['easy', 0.2], ['off', 0.5], ['daring', 0.8]]) { const free = G.filter((g) => !taken.some((o) => o.i === g.i)); let c = free.filter((g) => g.kind === kind); if (!c.length) c = free.length ? free : G.filter((g) => !taken.includes(g)); c.sort((a, z) => Math.abs(a.u - want) - Math.abs(z.u - want) || a.i - z.i); if (c[0]) taken.push(c[0]); }
  while (taken.length < 3) { const p = plans[1 + taken.length], w = p.way[p.way.length - 1]; taken.push({ p: [w.p[0], w.p[1] + 0.85, w.p[2]], i: -taken.length }); } b.crystal(...taken.map((g) => g.p));
  const c = b.build(); c.pathLength = len; c.estimate = t; Object.defineProperty(c, 'plans', { value: plans, enumerable: false }); return c;
}
const PHRASE = { domino: 'a queue of dominoes', washboard: 'rolling ridges', garden: 'a small garden', stairs: 'a tumbling staircase', bowl: 'a deep dish', boost: 'a very fast straight', ice: 'a frozen pond', hairpin: 'a banked hairpin', switchback: 'stacked switchbacks', serpent: 'banked S-bends', halfpipe: 'a plunging half-pipe', tube: 'a winding glass tube', funnel: 'a glass funnel', jump: 'a leap', catapult: 'a catapult', corkscrew: 'a helter-skelter', trampoline: 'springboards', pendulums: 'swinging pendulums', pistons: 'mallets in the wall', steelies: 'a bully in the courtyard', ink: 'creeping ink', wind: 'a gale', blink: 'stones that come and go', piano: 'a piano that plays itself', gears: 'turning cogs', shuttle: 'a ferry', elevator: 'a lift', crumble: 'a crumbling shortcut', split: 'a high road and a low road', bumpers: 'bumpers', clockhand: 'a sweeping hand', well: 'a small planet', hoppers: 'things that hop', zigzag: 'a narrow zigzag', turnstile: 'a turning bridge', stampers: 'pile-drivers' };
function blurb(word, names) { const r = rng('blurb:' + word.text), u = [...new Set(names)], a = u.splice(Math.floor(r() * u.length), 1)[0], b = names[names.length - 2] !== a ? names[names.length - 2] : u[0], c = u.filter((k) => k !== b)[Math.floor(r() * (u.length - 1))] || u[0], s = `${PHRASE[a]}, ${PHRASE[c]}, and ${PHRASE[b]} near the end.`; return s[0].toUpperCase() + s.slice(1); }
// For the workshop (src/workshop/course.mjs), where a person writes the score by hand. Nothing a dream does depends on this.
export { search, build, extent, clockOf, crossings, SECONDS, PHRASE };
