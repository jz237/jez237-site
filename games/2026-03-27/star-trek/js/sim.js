// BELLWETHER rules engine. Pure, deterministic, JSON-serialisable. No DOM, no Math.random, no Date.
//
// Clock: state.tick is absolute (it never resets), state.barTick runs 0..240 inside a bar. A wave's front radius at
// a (fractional) tick is speed * (tick - wave.tick0) / 60. Angles: direction = (cos a, sin a) on (x, z).
// Beats and slots are 0-based in data and 1-based in every `text`.

export const VERSION = 1;
export const TICKS_PER_BEAT = 60;
export const BAR_TICKS = 240;
export const ARENA_R = 100;
export const DT = 1 / 60;

export const TOLL_POWER = 2, TOLL_FAR = 40, TOLL_R = 75, BELL_SPEED = 38;
export const LANCE_POWER = 3, LANCE_RANGE = 220;
export const GONG_R = 48, CHIME_R = 34, GEN_LIMIT = 5, GONG_COOLDOWN = 60;
export const CHIME_RANGE = 45, CHIME_BARS = 3, CHIME_MAX = 6;
export const WINDOW = 27;              // 0.45 s
export const MUTE_SPEED = 32;
export const THRUST = 16, THRUST_TICKS = 72, DRAG = 0.55, SHIP_R = 3;
export const SHROUD_R = 16;
export const RING = { hush: 70, hushElite: 82, echo: 36, echoElite: 48, belch: 40, caesura1: 64, caesura2: 84, mask: 56, listener: 66, verse: 58, cry: 90, lineHalf: 3 };
export const PRESSURE_BAR = 12;
// The three bells. bellwether is the first edition exactly; the others say only how they differ from it.
// toll: added to a toll's power (never below 1). tollR: how far a toll carries. lance: added to a lance. helm: thrust.
// hang: a chime rings as it is hung.
export const BELL_RULES = {
  bellwether: { toll: 0, tollR: TOLL_R, lance: 0, helm: 1, hang: false },
  carillon: { toll: -1, tollR: TOLL_R, lance: 0, helm: 1, hang: true },
  tocsin: { toll: 0, tollR: 65, lance: 2, helm: 0.9, hang: false },
};
const bellOf = (s) => BELL_RULES[s.loadout.bell] || BELL_RULES.bellwether;
const helmOf = (s) => (s.ot.silk_sails ? THRUST * 1.5 : THRUST) * bellOf(s).helm;

// The four skies.
export const SKY_RULES = {
  answerTicks: 120, answerR: 44,                 // echo: how late the answer comes, and how far it carries
  tideW: 0.05,                                   // tide: radians a second, about 11 degrees a bar
  cometEvery: 3, cometR: 4.5, cometMute: 3, cometShip: 2, cometWake: 12,   // wake: how near a stone must be to ring
  twinR: 3, twinGap: 11, twinW: 0.22,            // twin: its size, how far out it goes round, radians a second
};
// An Eavesdrop leaps this fast and for at most this long; it stops where the sound came from if that is nearer.
// `reach` is what a full leap covers in the open, with the few paces it slides on landing. It is told to the player.
export const LEAP = { speed: 46, ticks: 46, reach: 40, bite: 2, crash: 2 };
export const SNUFF = { take: 3, rest: 240 };     // what a Snuffer pinches out, and how long it backs away for
export const COSTS = { toll: 2, lance: 2, chime: 1 };
export const CHORD_NAMES = ['', '', 'dyad', 'triad', 'tetrad', 'full choir'];
export const chordName = (n) => (n < 2 ? '' : CHORD_NAMES[Math.min(n, 5)]);

export const MUTE_BASE = {
  mote:       { name: 'Mote', hp: 2, r: 2.2, speed: 21, accel: 20 },
  hush:       { name: 'Hush', hp: 4, r: 3.4, speed: 9, accel: 7 },
  needle:     { name: 'Needle', hp: 3, r: 2.8, speed: 11, accel: 9 },
  shroud:     { name: 'Shroud', hp: 5, r: 4.0, speed: 7, accel: 6 },
  glutton:    { name: 'Glutton', hp: 6, r: 4.2, speed: 8, accel: 7 },
  mirrorling: { name: 'Mirrorling', hp: 3, r: 2.8, speed: 12, accel: 10 },
  eaves:      { name: 'Eavesdrop', hp: 4, r: 3.0, speed: 26, accel: 60 },
  snuffer:    { name: 'Snuffer', hp: 4, r: 2.8, speed: 9, accel: 7 },
  caesura:    { name: 'The Caesura', hp: 24, r: 7.0, speed: 5, accel: 4 },
  unsung:     { name: 'The Unsung', hp: 68, r: 8.5, speed: 4, accel: 3 },
};

// ------------------------------------------------------------------ small helpers
export function rnd(s) {
  s.rng = (s.rng + 0x6D2B79F5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rint = (s, n) => Math.floor(rnd(s) * n);
const hyp = (x, z) => Math.sqrt(x * x + z * z);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v) => (Number.isFinite(v) ? v + 0 : 0);
const ang = (dz, dx) => Math.atan2(dz + 0, dx + 0) + 0;

export function hashState(s) {
  const str = JSON.stringify(s, (k, v) => (k === 'events' || k === 'quiet' ? undefined : v));
  let h = 0x811c9dc5, g = 0x1b873593;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h = Math.imul(h ^ c, 0x01000193); g = Math.imul(g ^ c, 0x5bd1e995); g ^= g >>> 13;
  }
  return (h >>> 0).toString(16).padStart(8, '0') + (g >>> 0).toString(16).padStart(8, '0');
}

function ev(s, o) { o.tick = s.tick; o.bt = s.barTick; s.events.push(o); }

function rayCircle(x, z, dx, dz, cx, cz, r) { // first positive hit distance or -1
  const ox = x - cx, oz = z - cz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - r * r;
  if (c < 0) return -1;                       // starting inside: ignore
  const q = b * b - c;
  if (q < 0 || b > 0) return -1;
  return -b - Math.sqrt(q);
}

/** The planet that puts (tx,tz) in sound-shadow from (ox,oz), or null. */
export function shadowPlanet(s, ox, oz, tx, tz) {
  const ps = s.planets, dx = tx - ox, dz = tz - oz, l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return null;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], r2 = p.r * p.r, ax = p.x - ox, az = p.z - oz;
    if (ax * ax + az * az <= r2) continue;     // origin inside the planet
    const bx = p.x - tx, bz = p.z - tz;
    if (bx * bx + bz * bz <= r2) continue;
    const t = (ax * dx + az * dz) / l2;
    if (t <= 0 || t >= 1) continue;
    const ex = ax - dx * t, ez = az - dz * t;
    if (ex * ex + ez * ez < r2) return p;
  }
  return null;
}

// ------------------------------------------------------------------ creation
function makeMute(s, d) {
  const b = MUTE_BASE[d.type];
  const hp = Math.max(1, Math.round(d.hp || (b.hp * (d.elite ? 2 : 1)) + (d.hpAdd || 0)));
  const m = {
    id: s.nextId++, type: d.type, name: d.name || b.name, x: fin(d.x), z: fin(d.z), px: fin(d.x), pz: fin(d.z), vx: 0, vz: 0,
    heading: ang(-d.z, -d.x), hp, hpMax: hp, r: d.r || (d.elite ? b.r * 1.35 : b.r), speed: b.speed * (d.elite ? 1.1 : 1),
    elite: !!d.elite, boss: d.type === 'caesura' || d.type === 'unsung', chordN: 0, chordT: -999, biteAt: 0, hitAt: -999,
    ate: 0, crashAt: 0, scale: 1, echoed: false, born: s.bar, leap: 0, back: 0, intent: null, parts: null, phaseN: 0, held: false, hits: 0,
  };
  if (m.boss) { m.elite = false; m.scale = d.scale || 1; m.r = b.r; bossPhase(s, m, 1); m.hpMax = m.hp; }
  s.mutes.push(m);
  return m;
}

export function createBattle(spec, loadout = {}) {
  const lo = {
    overtones: (loadout.overtones || []).slice(), hullMax: loadout.hullMax || 10, breathMax: loadout.breathMax || 6,
    breathStart: loadout.breathStart == null ? 4 : loadout.breathStart, difficulty: loadout.difficulty || spec.difficulty || 'true', bell: loadout.bell || 'bellwether',
  };
  lo.hull = loadout.hull == null ? lo.hullMax : loadout.hull;
  const ot = {};
  for (const id of lo.overtones) ot[id] = (ot[id] || 0) + 1;
  if (ot.deep_lungs) lo.breathMax += 2;
  const st = spec.star || {};
  const s = {
    version: VERSION, tick: 0, bar: 0, barTick: 0, phase: 'plan', how: null, rng: (spec.seed | 0) || 1, nextId: 1, sky: spec.sky || null, tide: null, comet: null, star2: null,
    ship: {
      x: fin(spec.ship ? spec.ship.x : 0), z: fin(spec.ship ? spec.ship.z : 58), px: 0, pz: 0, vx: 0, vz: 0, heading: 0, r: SHIP_R,
      hull: lo.hull, hullMax: lo.hullMax, breath: Math.min(lo.breathMax, lo.breathStart), breathMax: lo.breathMax, bumpUntil: 0, tollAt: -999,
    },
    star: { x: 0, z: 0, r: st.r || 8, gm: st.gm == null ? 1500 : st.gm, kindle: 0, need: st.need || 10, lit: false, voice: st.voice || null, name: st.name || spec.name || '', cls: st.cls || 'gold', lastK: -999, sealed: false, novas: 0 },
    planets: [], gongs: [], mutes: [], waves: [], arrivals: [], queue: [], plan: null, lastPlan: null, loadout: lo, ot,
    bar1: { rests: 0, tolls: 0, lances: 0, allRest: true, after: false, vigil: false, upbeat: false },
    once: { opening: false, last: false }, pressure: 0,
    dmg: { ring: 2, line: 2, bite: 1, bump: 2, reflect: 2 },
    meta: { name: spec.name || '', kind: spec.kind || 'mute', seed: spec.seed | 0, layer: spec.layer || 1, look: spec.look || null, tutorial: !!spec.tutorial, swallowed: !!spec.swallowed, calm: !!spec.calm },
    stats: { dealt: 0, taken: 0, kills: 0, kindled: 0, tolls: 0, lances: 0, chimes: 0, rests: 0, fizzles: 0, gongRings: 0, chords: [0, 0, 0, 0, 0, 0], bestChord: 0, lured: 0, bars: 0, mended: 0, blocked: 0 },
    quiet: false, events: [],
  };
  if (spec.dmg) Object.assign(s.dmg, spec.dmg);
  s.ship.px = s.ship.x; s.ship.pz = s.ship.z; s.ship.heading = ang(-s.ship.z, -s.ship.x);
  for (const p of spec.planets || []) s.planets.push({ id: s.nextId++, x: p.x, z: p.z, r: p.r, gm: p.gm == null ? p.r * p.r * 6 : p.gm, kind: p.kind || 'stone', rings: !!p.rings, name: p.name || '', seed: p.seed | 0, lastRing: -999 });
  for (const g of spec.gongs || []) addGong(s, g.x, g.z, 'stone', g.w == null ? 0 : g.w, g.r || 2.6);
  for (const m of spec.mutes || []) {
    if ((m.bar | 0) > 0) s.arrivals.push({ bar: m.bar | 0, type: m.type, elite: !!m.elite, name: m.name || '', hp: m.hp || 0, hpAdd: m.hpAdd || 0, x: m.x, z: m.z });
    else makeMute(s, m);
  }
  for (const m of s.mutes) if (m.boss) s.star.sealed = true;
  beginSky(s);
  planIntents(s);
  return s;
}

// ------------------------------------------------------------------ skies
/** A stream of its own for the weather, so that a sky never disturbs what the Mutes decide. */
const skyRng = (s, salt) => ({ rng: (s.meta.seed ^ Math.imul(salt + 1, 0x9E3779B1)) | 0 });

function beginSky(s) {
  const R = SKY_RULES, q = skyRng(s, 0), side = rnd(q) < 0.5 ? -1 : 1;
  if (s.sky === 'tide') s.tide = { w: side * R.tideW * (0.9 + rnd(q) * 0.2) };
  else if (s.sky === 'comet') s.comet = nextComet(s, R.cometEvery - 1);
  else if (s.sky === 'twin') {
    let d = s.star.r + R.twinGap;                // tucked in a little if a world stands close
    for (const p of s.planets) d = Math.min(d, hyp(p.x, p.z) - p.r - R.twinR - 1.5);
    d = Math.max(d, s.star.r + R.twinR + 1);
    const a = rnd(q) * 2 * Math.PI - Math.PI;
    s.star2 = { x: 0, z: 0, px: 0, pz: 0, r: R.twinR, d, a, w: side * R.twinW, lastK: -999 };
    placeStar2(s.star2); s.star2.px = s.star2.x; s.star2.pz = s.star2.z;
  }
}
function placeStar2(q) { q.x = Math.cos(q.a) * q.d; q.z = Math.sin(q.a) * q.d; }

/** Where the second star will be `ticks` from now: {x,z}, or null. */
export function star2In(s, ticks) {
  const q = s.star2; if (!q) return null;
  const a = q.a + q.w * ticks * DT; return { x: Math.cos(a) * q.d, z: Math.sin(a) * q.d };
}

/** The next pass of the comet: a straight road across the sky that misses the star and, if it can, every world. */
function nextComet(s, bar) {
  const R = SKY_RULES, q = skyRng(s, 100 + bar), r = R.cometR; let best = null, bs = -1e9;
  for (let k = 0; k < 24; k++) {
    const a = rnd(q) * 2 * Math.PI, off = s.star.r + r + 4 + rnd(q) * 38, dx = Math.cos(a), dz = Math.sin(a);
    const half = Math.sqrt(104 * 104 - off * off), cx = -dz * off, cz = dx * off;
    let room = 0;
    for (const p of s.planets) room = Math.min(room, Math.abs((p.x - cx) * -dz + (p.z - cz) * dx) - p.r - r - 1);
    if (room > bs) { bs = room; best = { bar, x0: cx - dx * half, z0: cz - dz * half, x1: cx + dx * half, z1: cz + dz * half, bt0: 30, bt1: 210, r, hit: [] }; }
    if (room === 0) break;
  }
  return best;
}
/** Where a comet is at a tick of its bar: {x,z}, or null while it is not in the sky. */
export function cometAt(c, barTick) {
  if (!c || barTick < c.bt0 || barTick > c.bt1) return null;
  const f = (barTick - c.bt0) / (c.bt1 - c.bt0);
  return { x: c.x0 + (c.x1 - c.x0) * f, z: c.z0 + (c.z1 - c.z0) * f };
}

function moveComet(s) {
  const c = s.comet, h = s.ship; if (c.bar !== s.bar) return;
  if (s.barTick === c.bt0 && !s.quiet) ev(s, { t: 'comet', on: true, x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1, bt0: c.bt0, bt1: c.bt1 });
  const at = cometAt(c, s.barTick + 1); if (!at) return;       // everything else has already moved this tick
  const near = (e, R) => (e.x - at.x) ** 2 + (e.z - at.z) ** 2 < R * R;
  if (!c.hit.includes(0) && near(h, h.r + c.r)) {
    c.hit.push(0); shoved(h, at, 14);
    if (!s.quiet) ev(s, { t: 'cometHit', id: 0, x: h.x, z: h.z });
    hurtShip(s, SKY_RULES.cometShip, 'comet', at.x, at.z);
  }
  for (let i = 0, n = s.mutes.length; i < n; i++) {
    const m = s.mutes[i]; if (m.hp <= 0 || m.boss || c.hit.includes(m.id) || !near(m, m.r + c.r)) continue;
    c.hit.push(m.id); shoved(m, at, 14); s.stats.lured++;
    if (!s.quiet) ev(s, { t: 'cometHit', id: m.id, x: m.x, z: m.z });
    hitMute(s, m, SKY_RULES.cometMute, 1, 'comet', m.x, m.z, null);
  }
  for (let i = 0, n = s.gongs.length; i < n; i++) {
    const g = s.gongs[i]; if (c.hit.includes(g.id) || !near(g, SKY_RULES.cometWake)) continue;
    c.hit.push(g.id); ringGong(s, g, 1, s.tick);
  }
}
function shoved(e, from, v) {
  const dx = e.x - from.x, dz = e.z - from.z, d = hyp(dx, dz) || 1;
  e.vx += dx / d * v; e.vz += dz / d * v;
}

/** One tick of the slow tide on a thing that has just moved. Distances from the star do not change. */
let TW = 0, TC = 1, TS = 0;                       // the last tide's turn per tick, worked out once
function turnOf(s) { const w = s.tide.w; if (w !== TW) { TW = w; TC = Math.cos(w * DT); TS = Math.sin(w * DT); } }
function drift(s, e) { turnOf(s); const x = e.x; e.x = x * TC - e.z * TS; e.z = x * TS + e.z * TC; }

/** A stone or chime under a tide: its own slow round, and the tide's. A world in the way stops it. */
function drifting(s, g) {
  g.vx = -g.z * g.w; g.vz = g.x * g.w; g.px = g.x; g.pz = g.z; g.x += g.vx * DT; g.z += g.vz * DT; drift(s, g);
  for (const p of s.planets) {
    const dx = g.x - p.x, dz = g.z - p.z, R = p.r + g.r + 1; if (dx * dx + dz * dz >= R * R) continue;
    g.x = g.px; g.z = g.pz; if (g.w * s.tide.w > 0 || Math.abs(g.w) > Math.abs(s.tide.w)) g.w = -g.w;
    break;
  }
}

function addGong(s, x, z, kind, w, r) {
  const g = { id: s.nextId++, x: fin(x), z: fin(z), px: fin(x), pz: fin(z), vx: fin(-z * w), vz: fin(x * w), w: w + 0, r: r || 2, kind, barsLeft: kind === 'chime' ? CHIME_BARS : -1, silencedUntil: 0, lastRing: -999, fedBar: -1, fedBar2: -1 };
  s.gongs.push(g);
  return g;
}

function cloneWave(w) {
  return { id: w.id, team: w.team, x: w.x, z: w.z, tick0: w.tick0, speed: w.speed, maxR: w.maxR, power: w.power, farR: w.farR, farPower: w.farPower, gen: w.gen, src: w.src, srcId: w.srcId, dmg: w.dmg };
}
function clonePlan(p) {
  if (!p) return null;
  const sl = p.slots, o = [null, null, null, null];
  for (let i = 0; i < 4; i++) {
    const a = sl[i];
    if (a) o[i] = a.type === 'lance' ? { type: 'lance', angle: a.angle } : a.type === 'chime' ? { type: 'chime', x: a.x, z: a.z } : { type: a.type };
  }
  return { move: { x: p.move.x, z: p.move.z }, slots: o };
}
function cloneMute(m) {
  // written out in full so that every copy has the same hidden class, wherever the original came from (a save, a spec, a split)
  const c = {
    id: m.id, type: m.type, name: m.name, x: m.x, z: m.z, px: m.px, pz: m.pz, vx: m.vx, vz: m.vz, heading: m.heading, hp: m.hp, hpMax: m.hpMax, r: m.r, speed: m.speed,
    elite: m.elite, boss: m.boss, chordN: m.chordN, chordT: m.chordT, biteAt: m.biteAt, hitAt: m.hitAt, ate: m.ate, crashAt: m.crashAt, scale: m.scale, echoed: m.echoed, born: m.born, leap: m.leap || 0, back: m.back || 0,
    intent: m.intent, parts: null, phaseN: m.phaseN, held: m.held, hits: m.hits,      // intents are replaced, never mutated
  };
  if (m.parts) { c.parts = []; for (let i = 0; i < m.parts.length; i++) c.parts.push(clonePart(m.parts[i])); }
  return c;
}
const clonePart = (p) => ({ id: p.id, name: p.name, hp: p.hp, hpMax: p.hpMax, r: p.r, dist: p.dist, a: p.a, x: p.x, z: p.z, px: p.px, pz: p.pz, open: p.open, beats: p.beats, needRest: p.needRest, needChord: p.needChord, chordN: p.chordN, chordT: p.chordT });
const cloneGong = (g) => ({ id: g.id, x: g.x, z: g.z, px: g.px, pz: g.pz, vx: g.vx, vz: g.vz, w: g.w, r: g.r, kind: g.kind, barsLeft: g.barsLeft, silencedUntil: g.silencedUntil, lastRing: g.lastRing, fedBar: g.fedBar, fedBar2: g.fedBar2 == null ? -1 : g.fedBar2 });
const clonePlanet = (p) => ({ id: p.id, x: p.x, z: p.z, r: p.r, gm: p.gm, kind: p.kind, rings: p.rings, name: p.name, seed: p.seed, lastRing: p.lastRing });
const cloneShip = (h) => ({ x: h.x, z: h.z, px: h.px, pz: h.pz, vx: h.vx, vz: h.vz, heading: h.heading, r: h.r, hull: h.hull, hullMax: h.hullMax, breath: h.breath, breathMax: h.breathMax, bumpUntil: h.bumpUntil, tollAt: h.tollAt });
// skies are missing altogether from battles saved by the first edition
const cloneTide = (q) => (q ? { w: q.w } : null);
const cloneComet = (c) => (c ? { bar: c.bar, x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1, bt0: c.bt0, bt1: c.bt1, r: c.r, hit: c.hit.slice() } : null);
const cloneStar2 = (q) => (q ? { x: q.x, z: q.z, px: q.px, pz: q.pz, r: q.r, d: q.d, a: q.a, w: q.w, lastK: q.lastK } : null);
function cloneList(a, f) { const o = []; for (let i = 0; i < a.length; i++) o.push(f(a[i])); return o; }

/** Deep copy (static shared data such as loadout and intents is shared by reference; it is never mutated). */
export function cloneState(s) {
  return {
    version: s.version, tick: s.tick, bar: s.bar, barTick: s.barTick, phase: s.phase, how: s.how, rng: s.rng, nextId: s.nextId, sky: s.sky || null, tide: cloneTide(s.tide), comet: cloneComet(s.comet), star2: cloneStar2(s.star2), ship: cloneShip(s.ship), star: { ...s.star },
    planets: cloneList(s.planets, clonePlanet), gongs: cloneList(s.gongs, cloneGong), mutes: cloneList(s.mutes, cloneMute), waves: cloneList(s.waves, cloneWave),
    arrivals: s.arrivals.slice(), queue: s.queue.slice(), plan: clonePlan(s.plan), lastPlan: clonePlan(s.lastPlan), loadout: s.loadout, ot: s.ot,
    bar1: { ...s.bar1 }, once: { ...s.once }, pressure: s.pressure, dmg: s.dmg, meta: s.meta, stats: { ...s.stats, chords: s.stats.chords.slice() }, quiet: false, events: [],
  };
}

// ------------------------------------------------------------------ plans and breath
export function emptyPlan() { return { move: { x: 0, z: 0 }, slots: [null, null, null, null] }; }

export function normalizePlan(plan) {
  const p = plan || {}, mv = p.move || { x: 0, z: 0 };
  let x = fin(mv.x), z = fin(mv.z);
  const l = hyp(x, z); if (l > 1) { x /= l; z /= l; }
  const slots = [null, null, null, null];
  for (let i = 0; i < 4; i++) {
    const a = p.slots && p.slots[i];
    if (!a || !COSTS[a.type]) continue;
    if (a.type === 'toll') slots[i] = { type: 'toll' };
    else if (a.type === 'lance') slots[i] = { type: 'lance', angle: fin(a.angle) };
    else slots[i] = { type: 'chime', x: fin(a.x), z: fin(a.z) };
  }
  return { move: { x, z }, slots };
}
const kindAt = (slots, i) => (i < 0 || i > 3 || !slots[i] ? 'rest' : slots[i].type);

/** Breath cost of slot i given the whole bar (overtones can make neighbours cheaper). */
export function slotCost(s, plan, i) {
  const sl = plan.slots, k = kindAt(sl, i);
  if (k === 'rest') return 0;
  let c = COSTS[k];
  const o = s.ot;
  if (o.counterpoint && (k === 'toll' || k === 'lance')) {
    const other = k === 'toll' ? 'lance' : 'toll';
    if (kindAt(sl, i - 1) === other || kindAt(sl, i + 1) === other) c--;
  }
  if (k === 'toll') {
    if (o.staccato && kindAt(sl, i - 1) === 'toll') c--;
    if (o.drawn_breath && i > 0 && kindAt(sl, i - 1) === 'rest') c--;
    if (o.opening_bell && !s.once.opening) {
      let first = true; for (let j = 0; j < i; j++) if (kindAt(sl, j) === 'toll') first = false;
      if (first) c = 0;
    }
  }
  return c < 0 ? 0 : c;
}
const restGain = (s) => (s.ot.second_wind && s.ship.hull <= 4 ? 2 : 1);

export function planCost(s, plan) { let c = 0; for (let i = 0; i < 4; i++) c += slotCost(s, plan, i); return c; }

export function validatePlan(s, plan) {
  const p = normalizePlan(plan), reasons = [], breath = [], costs = [], bad = [];
  let b = s.ship.breath;
  for (let i = 0; i < 4; i++) {
    const k = kindAt(p.slots, i);
    if (k === 'rest') { b = Math.min(s.ship.breathMax, b + restGain(s)); costs.push(0); breath.push(b); continue; }
    const c = slotCost(s, p, i); costs.push(c);
    if (c > b) { reasons.push(`Beat ${i + 1} needs ${c} breath and you will have ${b}.`); bad.push(i); } else b -= c;
    breath.push(b);
  }
  return { ok: reasons.length === 0, reasons, breath, costs, bad, total: costs.reduce((x, y) => x + y, 0) };
}

export function commitPlan(s, plan) {
  if (s.phase !== 'plan') return { ok: false, reasons: ['Not ready for a new bar.'], breath: [] };
  const v = validatePlan(s, plan);
  s.plan = normalizePlan(plan);
  s.phase = 'play'; s.barTick = 0; s.events.length = 0;
  const b = s.bar1; b.rests = 0; b.tolls = 0; b.lances = 0; b.allRest = true; b.after = false; b.upbeat = false;
  for (const m of s.mutes) { m.held = false; m.echoed = false; }
  return v;
}

// ------------------------------------------------------------------ waves
function addWave(s, team, x, z, tick0, speed, maxR, power, farR, farPower, gen, src, srcId, dmg) {
  const w = { id: s.nextId++, team, x: x + 0, z: z + 0, tick0, speed, maxR, power, farR, farPower, gen, src, srcId, dmg };
  s.waves.push(w);
  if (!s.quiet) ev(s, { t: 'wave', wave: w });
  return w;
}
const bellWave = (s, x, z, tick0, maxR, power, gen, src, srcId) => addWave(s, 'bell', x, z, tick0, BELL_SPEED, maxR, power, maxR, power, gen, src, srcId, 0);

function ringGong(s, g, gen, tick0) {
  if (s.tick < g.silencedUntil || s.tick - g.lastRing < GONG_COOLDOWN || gen > GEN_LIMIT) return false;
  g.lastRing = s.tick; s.stats.gongRings++;
  let p = 1;
  if (g.kind === 'chime' && s.ot.deep_chimes) p++;
  if (s.ot.cascade && gen > 1) p += gen - 1;
  const w = bellWave(s, g.x, g.z, tick0, g.kind === 'chime' ? CHIME_R : GONG_R, p, gen, 'gong', g.id);
  if (!s.quiet) ev(s, { t: 'gong', id: g.id, wave: w });
  return true;
}

/** An Eavesdrop leaps when a toll reaches it, toward where the toll was rung. The Big Ear leaps at stones and chimes too. */
function overhear(s, w, m) {
  if (w.src !== 'toll' && !(m.elite && w.src === 'gong' && s.tick >= m.leap)) return;
  const dx = w.x - m.x, dz = w.z - m.z, d = hyp(dx, dz); if (d < 2) return;
  m.vx = dx / d * LEAP.speed; m.vz = dz / d * LEAP.speed; m.heading = ang(dz, dx);
  m.leap = s.tick + 1 + Math.min(LEAP.ticks, Math.max(6, Math.ceil(d / LEAP.speed * 60)));
  if (!s.quiet) ev(s, { t: 'leap', id: m.id, x: w.x, z: w.z });
}

function muteRing(s, m, x, z, maxR, dmg, src) {
  const w = addWave(s, 'mute', x, z, s.tick, MUTE_SPEED, maxR, 0, maxR, 0, 0, src || 'ring', m.id, dmg);
  if (!s.quiet) ev(s, { t: 'muteRing', id: m.id, wave: w, x, z });
}

/** Is this part open right now? */
export function partOpen(m, p, bt) {
  if (p.hp <= 0) return false;
  if (p.needRest >= 0 && !m.held) return false;
  for (let i = 0; i < p.open.length; i += 2) if (bt >= p.open[i] && bt < p.open[i + 1]) return true;
  return false;
}

// ------------------------------------------------------------------ harm
function shrouded(s, m) {
  let g = 0;
  for (let i = 0; i < s.mutes.length; i++) {
    const o = s.mutes[i];
    if (o.type !== 'shroud' || o === m || o.hp <= 0) continue;
    const R = o.elite ? 24 : SHROUD_R, dx = o.x - m.x, dz = o.z - m.z;
    if (dx * dx + dz * dz <= R * R) { g = 1; break; }
  }
  return g;
}

function hitMute(s, m, dmg, chord, how, x, z, part) {
  if (m.hp <= 0) return 0;
  const guard = !m.boss && how !== 'nova' && how !== 'crash' && how !== 'comet' ? shrouded(s, m) : 0;
  let d = Math.max(0, dmg - guard);
  let shut = false;
  if (m.boss) {
    if (!part) return 0;
    if (how !== 'nova' && (!partOpen(m, part, s.barTick) || (part.needChord > 1 && chord < part.needChord))) { d = 0; shut = true; }
    if (d > part.hp) d = part.hp;
    part.hp -= d;
  }
  if (d > m.hp) d = m.hp;
  m.hp -= d; s.stats.dealt += d; m.hitAt = s.tick; m.hits++;
  if (!s.quiet) ev(s, { t: 'hit', id: m.id, part: part ? part.id : 0, dmg: d, chord, x, z, hp: m.hp, how, guard: guard > 0, shut });
  if (chord >= 2 && !shut) {
    s.stats.chords[Math.min(5, chord)]++;
    if (chord > s.stats.bestChord) s.stats.bestChord = chord;
    if (chord === 3 && s.ot.overflow) bellWave(s, x, z, s.tick + 1, 44, 2, 2, 'overflow', m.id);
  }
  if (m.hp <= 0) killMute(s, m, chord, how);
  else if (m.boss && d > 0) { let left = 0; for (const p of m.parts) left += p.hp; if (left <= 0) bossPhase(s, m, m.phaseN + 1); }
  return d;
}

function killMute(s, m, chord, how) {
  m.hp = 0; s.stats.kills++;
  if (!s.quiet) ev(s, { t: 'kill', id: m.id, type: m.type, elite: m.elite, x: m.x, z: m.z, chord, how });
  if (s.ot.kintsugi && chord >= 3) mend(s, 1);
  if (s.ot.unfolding) bellWave(s, m.x, m.z, s.tick + 1, 32, 1, 1, 'unfold', m.id);
  if (s.ot.ember_keeper) kindle(s, 1);
  if (m.ate > 0) for (let i = 0; i < Math.min(3, m.ate); i++) {
    const a = i * 2.1 + m.id, g = addGong(s, clampArena(m.x + Math.cos(a) * 5, m.z + Math.sin(a) * 5, 0), clampArena(m.x + Math.cos(a) * 5, m.z + Math.sin(a) * 5, 1), 'stone', 0, 2.6);
    if (!s.quiet) ev(s, { t: 'spit', id: m.id, gong: g.id, x: g.x, z: g.z });
  }
  if (m.type === 'mote' && m.elite) for (let i = 0; i < 2; i++) {
    const a = m.heading + (i ? 1.6 : -1.6);
    const n = makeMute(s, { type: 'mote', x: m.x + Math.cos(a) * 5, z: m.z + Math.sin(a) * 5 });
    n.vx = Math.cos(a) * 14; n.vz = Math.sin(a) * 14; n.biteAt = s.tick + 60;
    n.intent = intentGlide(s, n);
    if (!s.quiet) ev(s, { t: 'spawn', id: n.id, type: 'mote', x: n.x, z: n.z });
  }
}
function clampArena(x, z, i) { const d = hyp(x, z), k = d > 94 ? 94 / d : 1; return (i ? z : x) * k; }

function mend(s, n) {
  const h = s.ship, a = Math.min(n, h.hullMax - h.hull);
  if (a <= 0) return;
  h.hull += a; s.stats.mended += a;
  if (!s.quiet) ev(s, { t: 'mend', n: a, hull: h.hull });
}

function hurtShip(s, dmg, source, x, z) {
  const h = s.ship;
  if (h.hull <= 0 || dmg <= 0) return;
  if (s.ot.answering_bell && (source === 'ring' || source === 'echo') && s.tick - h.tollAt <= WINDOW) {
    s.stats.blocked++;
    if (!s.quiet) ev(s, { t: 'blocked', source, x, z });
    return;
  }
  h.hull -= dmg; s.stats.taken += dmg;
  if (h.hull <= 0 && s.ot.last_light && !s.once.last) {
    s.once.last = true; h.hull = 1;
    bellWave(s, h.x, h.z, s.tick + 1, 100, 4, 1, 'last', 0);
    if (!s.quiet) ev(s, { t: 'lastLight' });
  }
  if (h.hull < 0) h.hull = 0;
  if (!s.quiet) ev(s, { t: 'hurt', dmg, source, x, z, hull: h.hull });
  if (s.ot.sympathetic_hull && h.hull > 0) bellWave(s, h.x, h.z, s.tick + 1, 60, 2, 0, 'hull', 0);
}

function kindle(s, n, two) {
  const st = s.star;
  if (st.lit) return;
  st.kindle += n; s.stats.kindled += n;
  if (s.quiet) return;
  const e = { t: 'kindle', n: st.kindle, need: st.need, add: n }; if (two) e.two = true;
  ev(s, e);
}

function ignite(s) {
  const st = s.star;
  if (st.sealed) {                             // a boss holds the star: a nova wounds it instead of ending the fight
    st.kindle = 0; st.novas++; st.need += 2;
    if (!s.quiet) ev(s, { t: 'ignite', sealed: true });
  } else {
    st.lit = true; st.kindle = st.need;
    if (!s.quiet) ev(s, { t: 'ignite', sealed: false });
  }
  const n = s.mutes.length;
  for (let i = 0; i < n; i++) {
    const m = s.mutes[i];
    if (m.hp <= 0) continue;
    if (!m.boss) { hitMute(s, m, 5, 1, 'nova', m.x, m.z, null); continue; }
    let left = 6;                              // burns through the current phase, open or shut
    const ph = m.phaseN;
    for (let k = 0; k < m.parts.length && left > 0 && m.hp > 0 && m.phaseN === ph; k++) {
      const p = m.parts[k]; if (p.hp > 0) left -= hitMute(s, m, left, 1, 'nova', p.x, p.z, p);
    }
  }
}

function waveStrike(s, w, m, x, z, d, part) {
  if (shadowPlanetFor(s, w, x, z)) return;
  const win = s.ot.bourdon ? 42 : WINDOW, c = part || m;
  c.chordN = s.tick - c.chordT <= win ? c.chordN + 1 : 1; c.chordT = s.tick;
  const n = c.chordN;
  let p = d > w.farR ? w.farPower : w.power;
  if (n >= 2) p += Math.min(5, n - 1);
  if (n === 3 && s.ot.perfect_third) p += 2;
  if (m.type === 'mirrorling') p += 1;
  if (s.ot.swell && w.src === 'toll' && !m.boss) { const k = 11 / (d || 1); m.vx += (x - w.x) * k; m.vz += (z - w.z) * k; }
  hitMute(s, m, p, n, 'wave', x, z, part);
  if (m.type === 'eaves' && m.hp > 0) overhear(s, w, m);
}
function shadowPlanetFor(s, w, x, z) {
  if (s.planets.length === 0) return false;
  if (w.team === 'bell' && s.ot.world_bells) return false;
  return shadowPlanet(s, w.x, w.z, x, z) !== null;
}

// ------------------------------------------------------------------ player actions
function toll(s, i) {
  const h = s.ship, o = s.ot, b = s.bar1;
  const bell = bellOf(s);
  let p = Math.max(1, TOLL_POWER + bell.toll), far = TOLL_FAR, R = bell.tollR, sp = BELL_SPEED;
  if (o.long_decay) { far = 65; R = 110; }
  if (o.tenuto) sp = 25;
  if (o.fermata && i === 3) p++;
  if (o.anacrusis && b.upbeat) { p++; b.upbeat = false; }
  if (b.vigil) p++;
  if (o.opening_bell && !s.once.opening) { p++; R = Math.max(R, 110); far = Math.max(far, 110); }
  s.once.opening = true;
  h.tollAt = s.tick; b.tolls++; s.stats.tolls++;
  if (!s.quiet) ev(s, { t: 'toll', slot: i, x: h.x, z: h.z, power: p });
  addWave(s, 'bell', h.x, h.z, s.tick, sp, R, p, far, Math.max(1, p - 1), 0, 'toll', 0, 0);
  const echo = s.sky === 'echo', anti = o.antiphon && b.tolls === 1;
  if (echo || anti) s.queue.push({ tick: s.tick + SKY_RULES.answerTicks, k: 'wave', x: -h.x, z: -h.z, ship: false, R: SKY_RULES.answerR, p: echo && anti ? 2 : 1, src: 'answer' });
  if (o.second_harmonic) s.queue.push({ tick: s.tick + 60, k: 'wave', x: 0, z: 0, ship: true, R: 60, p: 1 });
  if (o.shepherd) for (const g of s.gongs) {
    const dx = h.x - g.x, dz = h.z - g.z, d = hyp(dx, dz);
    if (d > 14 && d < 80) { g.x += dx / d * 5; g.z += dz / d * 5; g.px = g.x; g.pz = g.z; }
  }
  for (const m of s.mutes) if (m.type === 'mirrorling' && m.hp > 0 && (m.elite || !m.echoed)) {
    m.echoed = true; s.queue.push({ tick: s.tick + 60, k: 'echo', x: 0, z: 0, id: m.id, R: m.elite ? RING.echoElite : RING.echo, p: 1 });
  }
}

function strikePart(m, x, z, dx, dz) { // nearest part along a ray; returns encoded [distance, part]
  let best = -1, bp = null;
  for (const p of m.parts) { if (p.hp <= 0) continue; const t = rayCircle(x, z, dx, dz, p.x, p.z, p.r + 1); if (t >= 0 && (best < 0 || t < best)) { best = t; bp = p; } }
  HITP = bp; return best;
}
let HITP = null;

function lance(s, i, angle) {
  const base = LANCE_POWER + bellOf(s).lance + (s.ot.hot_iron && kindAt(s.plan.slots, i - 1) === 'toll' ? 2 : 0);
  const h = s.ship, o = s.ot, pts = [[h.x, h.z]], hits = [];
  let x = h.x, z = h.z, dx = Math.cos(angle), dz = Math.sin(angle), left = LANCE_RANGE, bonus = 0, skip = null;
  s.stats.lances++; s.bar1.lances++;
  if (o.recoil) { h.vx -= dx * 13; h.vz -= dz * 13; }
  const struck = [];
  const L = s.quiet ? null : { t: 'lance', slot: i, points: pts, hits };
  if (L) ev(s, L);
  for (let bounce = 0; bounce < 7 && left > 0; bounce++) {
    // what ends this segment
    let end = Math.min(left, exitDist(x, z, dx, dz)), stop = 'rim', wall = null;
    const ts = rayCircle(x, z, dx, dz, 0, 0, s.star.r); if (ts >= 0 && ts < end) { end = ts; stop = 'star'; }
    if (s.star2) { const t = rayCircle(x, z, dx, dz, s.star2.x, s.star2.z, s.star2.r); if (t >= 0 && t < end) { end = t; stop = 'star2'; } }
    for (const p of s.planets) { if (p === skip) continue; const t = rayCircle(x, z, dx, dz, p.x, p.z, p.r); if (t >= 0 && t < end) { end = t; stop = 'planet'; wall = p; } }
    // Mutes on it, nearest first
    let more = true, from = -1, reflected = false;
    while (more) {
      more = false; let bt = end, bm = null, bp = null;
      for (const m of s.mutes) {
        if (m.hp <= 0 || struck.includes(m.id)) continue;
        let t, pp = null;
        if (m.boss) { t = strikePart(m, x, z, dx, dz); pp = HITP; } else t = rayCircle(x, z, dx, dz, m.x, m.z, m.r + 1);
        if (t >= 0 && t > from && t < bt) { bt = t; bm = m; bp = pp; }
      }
      if (!bm) break;
      ringAlong(s, x, z, dx, dz, bt, () => { bonus += o.harp_strings ? 2 : 0; });
      struck.push(bm.id);
      const hx = x + dx * bt, hz = z + dz * bt;
      if (bm.type === 'mirrorling') {
        pts.push([hx, hz], [h.x, h.z]); hits.push({ id: bm.id, x: hx, z: hz, dmg: 0, reflected: true });
        if (!s.quiet) ev(s, { t: 'reflect', id: bm.id, x: hx, z: hz });
        hurtShip(s, s.dmg.reflect, 'lance', hx, hz);
        reflected = true; break;
      }
      let d = base + bonus, chord = 1;
      if (o.struck_string) { const c = bp || bm; c.chordN = s.tick - c.chordT <= (o.bourdon ? 42 : WINDOW) ? c.chordN + 1 : 1; c.chordT = s.tick; chord = c.chordN; if (chord > 1) d += Math.min(5, chord - 1); }
      const got = hitMute(s, bm, d, chord, 'lance', hx, hz, bp);
      hits.push({ id: bm.id, x: hx, z: hz, dmg: got });
      if (o.sounding_board) bellWave(s, hx, hz, s.tick, CHIME_R, 1, 1, 'struck', bm.id);
      if (o.long_string && !bm.boss) { from = bt; more = true; } else { pts.push([hx, hz]); reflected = true; break; }
    }
    if (reflected) return;
    ringAlong(s, x, z, dx, dz, end, () => { bonus += o.harp_strings ? 2 : 0; });
    x += dx * end; z += dz * end; left -= end; pts.push([x, z]);
    if (stop === 'star' || stop === 'star2') { kindle(s, 1, stop === 'star2'); return; }
    if (stop === 'planet' && (wall.kind === 'mirror' || o.silvered)) {
      const nx = (x - wall.x) / wall.r, nz = (z - wall.z) / wall.r, k = 2 * (dx * nx + dz * nz);
      dx -= k * nx; dz -= k * nz; skip = wall;
      if (!s.quiet) ev(s, { t: 'glint', id: wall.id, x, z });
      continue;
    }
    return;
  }
}
function exitDist(x, z, dx, dz) { const b = x * dx + z * dz, c = x * x + z * z - ARENA_R * ARENA_R, q = b * b - c; return q <= 0 ? 0 : Math.max(0, -b + Math.sqrt(q)); }
function ringAlong(s, x, z, dx, dz, dist, cb) {
  for (const g of s.gongs) {
    const t = (g.x - x) * dx + (g.z - z) * dz; if (t < 0 || t > dist) continue;
    const ex = g.x - x - dx * t, ez = g.z - z - dz * t, R = g.r + 1.2;
    if (ex * ex + ez * ez <= R * R && ringGong(s, g, 1, s.tick)) cb();
  }
}

function placeChime(s, x, z) {
  const h = s.ship; let dx = x - h.x, dz = z - h.z, d = hyp(dx, dz);
  if (d > CHIME_RANGE) { dx *= CHIME_RANGE / d; dz *= CHIME_RANGE / d; }
  x = h.x + dx; z = h.z + dz;
  for (let k = 0; k < 2; k++) {
    for (const p of s.planets) { const ex = x - p.x, ez = z - p.z, e = hyp(ex, ez), m = p.r + 3; if (e < m) { const q = m / (e || 1); x = p.x + (e ? ex * q : m); z = p.z + ez * q; } }
    if (s.star2) { const q = s.star2, ex = x - q.x, ez = z - q.z, e = hyp(ex, ez) || 1, m = q.r + 3; if (e < m) { x = q.x + ex * m / e; z = q.z + ez * m / e; } }
    const e = hyp(x, z), m = s.star.r + 3; if (e < m) { const q = m / (e || 1); x = e ? x * q : m; z *= q; }
  }
  const a = hyp(x, z); if (a > 95) { x *= 95 / a; z *= 95 / a; }
  let n = 0, old = null;
  for (const g of s.gongs) if (g.kind === 'chime') { n++; if (!old) old = g; }
  if (n >= CHIME_MAX) s.gongs.splice(s.gongs.indexOf(old), 1);
  const g = addGong(s, x, z, 'chime', 0, 1.6);
  if (s.ot.deep_chimes) g.barsLeft = 6;
  if (!s.quiet) ev(s, { t: 'chime', id: g.id, x: g.x, z: g.z });
  if (bellOf(s).hang) ringGong(s, g, 1, s.tick);
  if (s.ot.change_ringing) for (const o of s.gongs) if (o !== g && o.kind === 'chime') ringGong(s, o, 1, s.tick);
  return g;
}

function fireSlot(s, i) {
  const p = s.plan, h = s.ship, b = s.bar1, k = kindAt(p.slots, i), a = p.slots[i];
  let rest = k === 'rest';
  if (!rest) {
    const c = slotCost(s, p, i);
    if (c > h.breath) { s.stats.fizzles++; if (!s.quiet) ev(s, { t: 'fizzle', slot: i }); b.allRest = false; markHeld(s, i); return; }
    h.breath -= c; b.allRest = false;
    if (k === 'toll') toll(s, i);
    else if (k === 'lance') lance(s, i, a.angle);
    else {
      s.stats.chimes++;
      placeChime(s, a.x, a.z);
      if (s.ot.twin_chimes) placeChime(s, 2 * h.x - a.x, 2 * h.z - a.z);
    }
    return;
  }
  h.breath = Math.min(h.breathMax, h.breath + restGain(s)); s.stats.rests++; b.rests++;
  if (!s.quiet) ev(s, { t: 'rest', slot: i });
  if (i === 0) b.upbeat = true;
  if (s.ot.ghost_note && b.rests === 1) bellWave(s, h.x, h.z, s.tick, 50, 1, 0, 'ghost', 0);
  markHeld(s, i);
}
function markHeld(s, i) { for (const m of s.mutes) if (m.boss && m.hp > 0 && m.parts.length && m.parts[m.parts.length - 1].needRest === i) { m.held = true; if (!s.quiet) ev(s, { t: 'held', id: m.id, beat: i }); } }

// ------------------------------------------------------------------ Mute planning
function coast(s, ticks, out) { // where the ship will be at a bar tick if it is not steered
  const h = s.ship; let x = h.x, z = h.z, vx = h.vx, vz = h.vz; if (s.tide) turnOf(s);
  for (let i = 0; i < ticks; i++) { gravity(s, x, z); vx += GX * DT; vz += GZ * DT; vx *= 1 - DRAG * DT; vz *= 1 - DRAG * DT; x += vx * DT; z += vz * DT; if (s.tide) { const q = x; x = q * TC - z * TS; z = q * TS + z * TC; } }
  out.x = x; out.z = z; return out;
}
const TMP = { x: 0, z: 0 };
let GX = 0, GZ = 0;
function gravity(s, x, z) {
  GX = 0; GZ = 0;
  let d2 = x * x + z * z + 60, k = s.star.gm / (d2 * Math.sqrt(d2)); GX -= x * k; GZ -= z * k;
  for (let i = 0; i < s.planets.length; i++) {
    const p = s.planets[i], dx = p.x - x, dz = p.z - z; d2 = dx * dx + dz * dz + 30; k = p.gm / (d2 * Math.sqrt(d2)); GX += dx * k; GZ += dz * k;
  }
}

/** Ship positions at each 6th tick (41 points) for a course, ignoring bumps. Handy for aiming UI and the autopilot. */
export function predictShip(s, move) {
  const h = s.ship, th = helmOf(s), out = [[h.x, h.z]]; if (s.tide) turnOf(s);
  let l = hyp(move.x, move.z), mx = move.x, mz = move.z; if (l > 1) { mx /= l; mz /= l; }
  let x = h.x, z = h.z, vx = h.vx, vz = h.vz;
  for (let i = 0; i < BAR_TICKS; i++) {
    gravity(s, x, z);
    if (i < THRUST_TICKS) { vx += mx * th * DT; vz += mz * th * DT; }
    vx += GX * DT; vz += GZ * DT; vx *= 1 - DRAG * DT; vz *= 1 - DRAG * DT; x += vx * DT; z += vz * DT;
    if (s.tide) { const q = x; x = q * TC - z * TS; z = q * TS + z * TC; }
    if ((i + 1) % 6 === 0) out.push([x, z]);
  }
  return out;
}

const B = (n) => `beat ${n + 1}`;
function intentGlide(s, m) { return { kind: 'glide', beat: -1, x: s.ship.x, z: s.ship.z, angle: ang(s.ship.z - m.z, s.ship.x - m.x), acts: [], text: m.elite ? 'Glides at you and bites for 1. Splits in two when it dies.' : 'Glides at you and bites for 1.' }; }
function lineAct(s, x, z, beat, jitter, part) {
  coast(s, beat * 60, TMP);
  return { kind: 'line', beat, x, z, angle: ang(TMP.z - z, TMP.x - x) + jitter, part: part || 0, R: 0 };
}

function planIntents(s) {
  for (const m of s.mutes) if (m.hp > 0) planMute(s, m);
}
function planMute(s, m) {
  const h = s.ship, age = s.bar - m.born;
  switch (m.type) {
    case 'mote': m.intent = intentGlide(s, m); break;
    case 'hush': {
      const lesson = s.meta.tutorial && age === 0;        // the ring the lesson talks about: it comes at once, and lands late in the bar
      if (age > 0 || m.elite || lesson || (m.id % 2 && !s.meta.calm)) {
        const b = lesson ? 2 : m.elite ? rint(s, 2) : 1 + rint(s, 3);
        const R = m.elite ? RING.hushElite : RING.hush;
        const acts = [{ kind: 'ring', beat: b, x: m.x, z: m.z, angle: 0, part: 0, R }];
        if (m.elite && age % 2 === 0) acts.push({ kind: 'ring', beat: b + 2, x: m.x, z: m.z, angle: 0, part: 0, R });
        m.intent = { kind: 'ring', beat: b, x: m.x, z: m.z, angle: 0, R, acts, text: acts.length > 1 ? `Spreads silence on beats ${b + 1} and ${b + 3}, ${s.dmg.ring} damage each.` : `Spreads a ring of silence on ${B(b)} for ${s.dmg.ring}. It stills stones and cools the star by 2.` };
      } else m.intent = { kind: 'guard', beat: -1, x: h.x, z: h.z, angle: 0, acts: [], text: 'Draws in its breath. It will ring next bar, and every bar after.' };
      break;
    }
    case 'needle': {
      if (age > 0 || m.elite || (m.id % 2 && !s.meta.calm)) {
        const b = 1 + rint(s, 2), acts = [lineAct(s, m.x, m.z, b, 0)];
        if (m.elite) acts.push(lineAct(s, m.x, m.z, 3, (rnd(s) - 0.5) * 0.5));
        m.intent = { kind: 'line', beat: b, x: m.x, z: m.z, angle: acts[0].angle, acts, text: m.elite ? `Pierces two lines, on beats ${b + 1} and 4, ${s.dmg.line} damage each. They hurt the Mute too.` : `Pierces along its line on ${B(b)} for ${s.dmg.line}. It hurts the Mute too.` };
      } else m.intent = { kind: 'guard', beat: -1, x: h.x, z: h.z, angle: ang(h.z - m.z, h.x - m.x), acts: [], text: 'Turns to find a new line. It will strike next bar, and every bar after.' };
      break;
    }
    case 'shroud': {
      let n = 0, cx = 0, cz = 0; for (const o of s.mutes) if (o !== m && o.hp > 0 && o.type !== 'shroud') { n++; cx += o.x; cz += o.z; }
      m.intent = n ? { kind: 'guard', beat: -1, x: cx / n, z: cz / n, angle: 0, R: m.elite ? 24 : SHROUD_R, acts: [], text: 'Folds over the others. Every hit on those inside its circle does 1 less.' }
        : { kind: 'glide', beat: -1, x: h.x, z: h.z, angle: 0, acts: [], text: 'It has nothing left to cover. It drifts at you and bites for 1.' };
      break;
    }
    case 'glutton': {
      const g = nearestGong(s, m);
      m.intent = g ? { kind: 'eat', beat: -1, x: g.x, z: g.z, target: g.id, angle: ang(g.z - m.z, g.x - m.x), acts: [], text: m.elite ? 'Heads for the nearest stone to eat it, and belches silence when it does.' : 'Heads for the nearest gongstone or chime to eat it. Grows by 1.' }
        : { kind: 'glide', beat: -1, x: h.x, z: h.z, angle: 0, acts: [], text: 'No stones left. It comes for you and bites for 1.' };
      break;
    }
    case 'mirrorling': m.intent = { kind: 'echo', beat: -1, x: -h.x * 0.75, z: -h.z * 0.75, angle: 0, R: m.elite ? RING.echoElite : RING.echo, acts: [], text: m.elite ? 'Answers every toll with silence one beat later, for 1. Throws lances back.' : 'Answers your first toll with a small ring of silence one beat later, for 1. Throws lances back.' }; break;
    case 'eaves': m.intent = {
      kind: 'listen', beat: -1, x: h.x, z: h.z, angle: ang(h.z - m.z, h.x - m.x), reach: LEAP.reach, acts: [],
      text: m.elite ? `Leaps at every toll, stone and chime that reaches it, up to ${LEAP.reach} paces toward the sound. Bites for ${LEAP.bite}.` : `Stays put until a toll reaches it, then leaps up to ${LEAP.reach} paces toward where you rang it. Bites for ${LEAP.bite}.`,
    }; break;
    case 'snuffer': {
      const take = SNUFF.take * (m.elite ? 2 : 1), away = hyp(m.x, m.z) - s.star.r - m.r - 1.2, near = s.tick >= m.back && away < m.speed * 3.8;
      m.intent = {
        kind: 'snuff', beat: -1, x: 0, z: 0, angle: ang(-m.z, -m.x), take, acts: [],
        text: s.tick < m.back ? 'Backs away from the star. It will be back for more.' : near ? `Close enough to pinch ${take} kindling out of the star this bar.` : `Walks to the star to pinch out ${take} kindling. Takes no notice of you.`,
      };
      break;
    }
    default: planBoss(s, m);
  }
}
function nearestGong(s, m) { let b = null, bd = 1e9; for (const g of s.gongs) { const d = (g.x - m.x) ** 2 + (g.z - m.z) ** 2; if (d < bd) { bd = d; b = g; } } return b; }

// ------------------------------------------------------------------ bosses
const part = (s, name, hp, r, dist, a) => ({ id: s.nextId++, name, hp, hpMax: hp, r, dist, a, x: 0, z: 0, px: 0, pz: 0, open: [], beats: [], needRest: -1, needChord: 0, chordN: 0, chordT: -999 });

function bossPhase(s, m, n) {
  const k = m.scale, H = (v) => Math.max(1, Math.round(v * k));
  let spawn = 0;
  if (m.type === 'caesura') {
    if (n === 1) { m.parts = ['First leaf', 'Second leaf', 'Third leaf'].map((nm, i) => part(s, nm, H(5), 4.2, 14, i * 2.0944)); m.hp = H(5) * 3 + H(13); }
    else if (n === 2) { m.parts = [part(s, 'The held breath', H(13), 7, 0, 0)]; spawn = 2; }
    else { m.hp = 0; }
  } else {
    if (n === 1) { m.parts = ['Mask of the first', 'Mask of the second', 'Mask of the third', 'Mask of the last'].map((nm, i) => part(s, nm, H(6), 4.4, 17, i * 1.5708)); m.hp = H(6) * 4 + H(20) + H(24); }
    else if (n === 2) { m.parts = [part(s, 'The listener', H(20), 8, 0, 0)]; spawn = 2; }
    else if (n === 3) { m.parts = [part(s, 'The last verse', H(24), 8, 0, 0)]; spawn = 1; }
    else { m.hp = 0; }
  }
  if (m.phaseN === n) return;
  const was = m.phaseN; m.phaseN = n;
  if (was === 0) { for (const p of m.parts) placePart(m, p); return; }
  if (m.hp <= 0) { killMute(s, m, 0, 'wave'); return; }
  for (const p of m.parts) placePart(m, p);
  if (!s.quiet) ev(s, { t: 'phase', id: m.id, n, name: m.parts[0].name });
  m.intent = { kind: 'boss', beat: -1, x: m.x, z: m.z, angle: 0, acts: [], text: 'Refolding.' };
  for (let i = 0; i < spawn; i++) {
    const a = m.heading + 1.57 + i * 3.1416, q = makeMute(s, { type: 'mote', x: m.x + Math.cos(a) * 12, z: m.z + Math.sin(a) * 12 });
    q.vx = Math.cos(a) * 12; q.vz = Math.sin(a) * 12; q.biteAt = s.tick + 60; q.intent = intentGlide(s, q);
    if (!s.quiet) ev(s, { t: 'spawn', id: q.id, type: 'mote', x: q.x, z: q.z });
  }
}
function placePart(m, p) { p.x = m.x + Math.cos(p.a) * p.dist; p.z = m.z + Math.sin(p.a) * p.dist; p.px = p.x; p.pz = p.z; }
const GRACE = 8;
function openOn(p, beats) { p.beats = beats; p.open = []; for (const b of beats) p.open.push(b * 60 - GRACE, b * 60 + 60 + GRACE); }

function planBoss(s, m) {
  const acts = []; let text = '';
  const n = s.bar;
  if (m.type === 'caesura') {
    if (m.phaseN === 1) {
      const rot = rint(s, 3);
      m.parts.forEach((p, i) => openOn(p, [1 + (i + rot) % 3]));
      const live = m.parts.filter((p) => p.hp > 0), q = live[rint(s, live.length)], b = 1 + rint(s, 3);
      if (n % 2 === 0) acts.push({ kind: 'ring', beat: b, x: m.x, z: m.z, angle: 0, part: 0, R: RING.caesura1 });
      else acts.push(lineAct(s, q.x, q.z, b, 0, q.id));
      text = `Each leaf unfolds on its own beat and can only be hurt then. ${n % 2 === 0 ? `It rings silence on ${B(b)}.` : `It strikes a line on ${B(b)}.`}`;
    } else {
      const h = rint(s, 3), p = m.parts[0];
      p.needRest = h; p.beats = h < 2 ? [h + 1, h + 2] : [3]; p.open = [h * 60 + 50, Math.min(248, h * 60 + 60 + 100)];
      acts.push({ kind: 'ring', beat: h + 1, x: m.x, z: m.z, angle: 0, part: 0, R: RING.caesura2, unlessHeld: true });
      if (n % 3 === 0) acts.push(lineAct(s, m.x, m.z, 3, 0));
      text = `Rest on ${B(h)} and it opens right after. Make any sound on ${B(h)} and it stays shut and rings silence on ${B(h + 1)}.${n % 3 === 0 ? ' It strikes a line on beat 4.' : ''}`;
    }
  } else if (m.phaseN === 1) {
    const b1 = 1 + rint(s, 3); let b2 = 1 + rint(s, 2); if (b2 >= b1) b2++;
    m.parts.forEach((p, i) => openOn(p, [i % 2 ? b2 : b1]));
    const live = m.parts.filter((p) => p.hp > 0), q = live[rint(s, live.length)];
    acts.push({ kind: 'ring', beat: q.beats[0], x: q.x, z: q.z, angle: 0, part: q.id, R: RING.mask });
    text = `Two masks open on ${B(b1)}, two on ${B(b2)}. The ${q.name.toLowerCase()} opens to spread silence on ${B(q.beats[0])}.`;
  } else if (m.phaseN === 2) {
    const p = m.parts[0], shut = rint(s, 3); p.needChord = 2;
    openOn(p, shut === 0 ? [2, 3] : shut === 1 ? [1, 3] : [1, 2]);
    acts.push(lineAct(s, m.x, m.z, 1 + rint(s, 3), 0));
    if (n % 2 === 0) acts.push({ kind: 'ring', beat: 3, x: m.x, z: m.z, angle: 0, part: 0, R: RING.listener });
    text = `It only hears chords. Two waves or more must reach it together, on beats ${p.beats[0] + 1} or ${p.beats[1] + 1}. It strikes a line on ${B(acts[0].beat)}${n % 2 === 0 ? ' and rings on beat 4' : ''}.`;
  } else {
    const p = m.parts[0], beats = [];
    if (s.lastPlan) for (let i = 0; i < 4; i++) if (kindAt(s.lastPlan.slots, i) === 'toll') beats.push(i);
    const none = beats.length === 0; if (none) beats.push(3);
    openOn(p, beats);
    for (const b of beats) acts.push({ kind: 'ring', beat: b, x: m.x, z: m.z, angle: 0, part: p.id, R: none ? RING.cry : RING.verse });
    const list = beats.map((b) => b + 1).join(' and ');
    text = none ? 'You gave it nothing to repeat, so it cries out on beat 4, wide, and opens then.' : `It sings your last bar back as silence. It opens and rings on beat ${list}, where you tolled.`;
  }
  m.intent = { kind: 'boss', beat: acts.length ? acts[0].beat : -1, x: m.x, z: m.z, angle: acts.length ? acts[0].angle : 0, acts, text };
}

function muteBeat(s, m, n) {
  const it = m.intent; if (!it || !it.acts) return;
  for (let k = 0; k < it.acts.length; k++) {
    const a = it.acts[k]; if (a.beat !== n) continue;
    if (a.unlessHeld && m.held) continue;
    let q = null;
    if (a.part && m.parts) { for (const p of m.parts) if (p.id === a.part) q = p; if (!q || q.hp <= 0) continue; }
    if (a.kind === 'ring') muteRing(s, m, q ? q.x : m.x, q ? q.z : m.z, a.R, s.dmg.ring, 'ring');
    else pierce(s, m, a);
    if (m.hp <= 0) return;
  }
}

function pierce(s, m, a) {
  const dx = Math.cos(a.angle), dz = Math.sin(a.angle); let end = exitDist(a.x, a.z, dx, dz);
  for (const p of s.planets) { const t = rayCircle(a.x, a.z, dx, dz, p.x, p.z, p.r); if (t >= 0 && t < end) end = t; }
  const ts = rayCircle(a.x, a.z, dx, dz, 0, 0, s.star.r); if (ts >= 0 && ts < end) end = ts;
  if (s.star2) { const t = rayCircle(a.x, a.z, dx, dz, s.star2.x, s.star2.z, s.star2.r); if (t >= 0 && t < end) end = t; }
  if (!s.quiet) ev(s, { t: 'line', id: m.id, x0: a.x, z0: a.z, x1: a.x + dx * end, z1: a.z + dz * end });
  const near = (x, z, r) => { const t = (x - a.x) * dx + (z - a.z) * dz; if (t < 0 || t > end) return false; const ex = x - a.x - dx * t, ez = z - a.z - dz * t; return ex * ex + ez * ez <= r * r; };
  if (near(s.ship.x, s.ship.z, s.ship.r + RING.lineHalf)) hurtShip(s, s.dmg.line, 'line', s.ship.x, s.ship.z);
  const n = s.mutes.length;
  for (let i = 0; i < n; i++) { const o = s.mutes[i]; if (o === m || o.boss || o.hp <= 0 || !near(o.x, o.z, o.r + 0.6)) continue; s.stats.lured++; hitMute(s, o, 2, 1, 'line', o.x, o.z, null); }
}

/** The line a needle or boss act will trace, clipped by planets and star: {x0,z0,x1,z1}. */
export function traceLine(s, act) {
  const dx = Math.cos(act.angle), dz = Math.sin(act.angle); let end = exitDist(act.x, act.z, dx, dz);
  for (const p of s.planets) { const t = rayCircle(act.x, act.z, dx, dz, p.x, p.z, p.r); if (t >= 0 && t < end) end = t; }
  const ts = rayCircle(act.x, act.z, dx, dz, 0, 0, s.star.r); if (ts >= 0 && ts < end) end = ts;
  const q = star2In(s, act.beat * 60 - s.barTick);
  if (q) { const t = rayCircle(act.x, act.z, dx, dz, q.x, q.z, s.star2.r); if (t >= 0 && t < end) end = t; }
  return { x0: act.x, z0: act.z, x1: act.x + dx * end, z1: act.z + dz * end };
}

// ------------------------------------------------------------------ movement
/**
 * The lesson's hush stands where it can teach: in plain sight of the ship, but only just past the edge of the world
 * beside it, so that its ring will strike a ship that does nothing and a short move puts the world in between.
 */
function lessonSpot(s, x, z, out) {
  const h = s.ship, p = s.planets[0]; let best = 1e9; out.x = x; out.z = z; if (!p) return out;
  const dx = p.x - h.x, dz = p.z - h.z, d = hyp(dx, dz) || 1, mid = Math.atan2(dz, dx), wide = Math.asin(Math.min(0.94, (p.r + 5) / d));
  for (const far of [66, 60, 54]) for (const side of [-1, 1]) {
    const a = mid + side * wide, qx = h.x + Math.cos(a) * far, qz = h.z + Math.sin(a) * far, away = hyp(qx, qz);
    if (away > 90 || away < s.star.r + 9 || hyp(qx - p.x, qz - p.z) < p.r + 6) continue;
    const c = hyp(qx - x, qz - z) + (66 - far) * 2; if (c < best) { best = c; out.x = qx; out.z = qz; }
  }
  return out;
}
const SPOT = { x: 0, z: 0 };
function pinch(s, m) {
  const st = s.star, lost = s.ot.ember_keeper ? 0 : Math.min(SNUFF.take * (m.elite ? 2 : 1), st.kindle);
  m.back = s.tick + SNUFF.rest; if (!lost) return;
  st.kindle -= lost;
  if (!s.quiet) ev(s, { t: 'snuff', id: m.id, n: st.kindle, need: st.need, lost });
}
function moveMute(s, m) {
  const h = s.ship, b = MUTE_BASE[m.type]; let tx = h.x, tz = h.z, sp = m.speed, stop = 0, stay = false;
  switch (m.type) {
    case 'hush': { const dx = m.x - h.x, dz = m.z - h.z, d = hyp(dx, dz) || 1; tx = h.x + dx / d * 32; tz = h.z + dz / d * 32; stop = 3; break; }
    case 'needle': {
      let last = -1; for (const a of m.intent.acts) if (a.beat > last) last = a.beat;
      if (last >= 0 && s.barTick <= last * 60) stay = true;
      else { const dx = m.x - h.x, dz = m.z - h.z, d = hyp(dx, dz) || 1, c = Math.cos(0.7), q = Math.sin(m.id % 2 ? 0.7 : -0.7), ux = dx / d, uz = dz / d; tx = h.x + (ux * c - uz * q) * 44; tz = h.z + (ux * q + uz * c) * 44; stop = 3; }
      break;
    }
    case 'shroud': if (m.intent.kind === 'guard') { let n = 0, cx = 0, cz = 0; for (const o of s.mutes) if (o !== m && o.hp > 0 && o.type !== 'shroud') { n++; cx += o.x; cz += o.z; } if (n) { tx = cx / n; tz = cz / n; stop = 5; } } break;
    case 'glutton': { const g = nearestGong(s, m); if (g) { tx = g.x; tz = g.z; } break; }
    case 'eaves': stay = true; break;             // it only ever leaps
    case 'snuffer': {
      const d = hyp(m.x, m.z) || 1, back = s.tick < (m.back || 0), nx = m.x / d, nz = m.z / d;
      if (!back && d < s.star.r + m.r + 1.2) { pinch(s, m); m.vx = nx * 13; m.vz = nz * 13; }
      tx = back ? nx * 60 : 0; tz = back ? nz * 60 : 0; break;
    }
    case 'mirrorling': tx = -h.x * 0.75; tz = -h.z * 0.75; if (tx * tx + tz * tz < 400) { const q = 20 / (hyp(tx, tz) || 1); tx = tx * q + 0.01; tz *= q; } stop = 3; break;
    case 'caesura': case 'unsung': { const R = m.type === 'caesura' ? 40 : 34, a = Math.atan2(m.z, m.x) + (m.type === 'caesura' ? 0.3 : -0.3); tx = Math.cos(a) * R; tz = Math.sin(a) * R; break; }
  }
  const leaping = m.type === 'eaves' && s.tick < (m.leap || 0);
  if (leaping) { /* nothing steers a leap */ } else if (stay) { const k = m.type === 'eaves' ? 0.85 : 0.94; m.vx *= k; m.vz *= k; }
  else {
    let dx = tx - m.x, dz = tz - m.z, d = hyp(dx, dz);
    if (d <= stop) { m.vx *= 0.96; m.vz *= 0.96; }
    else {
      dx /= d; dz /= d;
      if (!m.boss) {                           // steer round planets and the star; a mote only half manages it
        const w = m.type === 'mote' ? 1.3 : 1.9;
        for (let i = m.type === 'snuffer' ? 0 : -1; i < s.planets.length; i++) {
          const px = i < 0 ? 0 : s.planets[i].x, pz = i < 0 ? 0 : s.planets[i].z, pr = (i < 0 ? s.star.r : s.planets[i].r) + m.r + 3;
          const ex = px - m.x, ez = pz - m.z; if (ex > pr + 26 || ex < -pr - 26 || ez > pr + 26 || ez < -pr - 26) continue;
          const al = ex * dx + ez * dz; if (al < 0 || al > pr + 16) continue;
          const sd = ex * dz - ez * dx; if (Math.abs(sd) > pr) continue;
          const g = (sd >= 0 ? -1 : 1) * w * (1 - Math.abs(sd) / pr * 0.6), qx = dx - g * dz, qz = dz + g * dx, q = hyp(qx, qz) || 1; dx = qx / q; dz = qz / q;
        }
      }
      const ac = b.accel * DT; let ex = dx * sp - m.vx, ez = dz * sp - m.vz; const e = hyp(ex, ez);
      if (e > ac) { ex *= ac / e; ez *= ac / e; }
      m.vx += ex; m.vz += ez;
    }
  }
  m.px = m.x; m.pz = m.z; m.x += m.vx * DT; m.z += m.vz * DT;
  if (s.tide && !(stay && m.type === 'needle')) drift(s, m);            // a needle taking aim holds itself still
  const a2 = m.x * m.x + m.z * m.z; if (a2 > 9409) { const k = 97 / Math.sqrt(a2); m.x *= k; m.z *= k; m.vx *= 0.9; m.vz *= 0.9; }
  if (m.type === 'eaves') { /* it faces the last thing it heard */ } else if (stay) m.heading = m.intent.angle + 0; else if (s.barTick % 3 === 0 && m.vx * m.vx + m.vz * m.vz > 1) m.heading = ang(m.vz, m.vx);
  // crashes
  for (let i = -1, n = s.planets.length + (s.star2 ? 1 : 0); i < n; i++) {
    const p = i < 0 ? s.star : s.planets[i] || s.star2, dx = m.x - p.x, dz = m.z - p.z, R = p.r + m.r * 0.6, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    const d = Math.sqrt(d2) || 1, nx = dx / d, nz = dz / d, vn = m.vx * nx + m.vz * nz;
    m.x = p.x + nx * R; m.z = p.z + nz * R;
    if (vn < 0) { m.vx -= 1.6 * vn * nx; m.vz -= 1.6 * vn * nz; }
    if (leaping) m.leap = 0;
    if (vn < -5 && !m.boss && s.tick >= m.crashAt) { m.crashAt = s.tick + 60; s.stats.lured++; if (!s.quiet) ev(s, { t: 'crash', id: m.id, x: m.x, z: m.z }); hitMute(s, m, 2, 1, 'crash', m.x, m.z, null); }
  }
  if (m.boss) for (let i = 0; i < m.parts.length; i++) { const p = m.parts[i]; p.a += 0.24 * DT; if (p.a > Math.PI) p.a -= 2 * Math.PI; const x = p.x, z = p.z; placePart(m, p); p.px = x; p.pz = z; }
}

function contacts(s) {
  const h = s.ship, ms = s.mutes, n = ms.length;
  for (let i = 0; i < n; i++) {
    const m = ms[i]; if (m.hp <= 0) continue;
    let dx = h.x - m.x, dz = h.z - m.z, R = h.r + m.r, d2 = dx * dx + dz * dz;
    if (d2 < R * R) {
      const d = Math.sqrt(d2) || 1; dx /= d; dz /= d;
      if (m.boss) { h.vx += dx * 1.5; h.vz += dz * 1.5; } else { m.vx = -dx * 15; m.vz = -dz * 15; m.leap = 0; }
      if (s.tick >= m.biteAt && m.type !== 'snuffer') { m.biteAt = s.tick + 100; if (!s.quiet) ev(s, { t: 'bite', id: m.id, x: h.x, z: h.z }); hurtShip(s, m.boss ? 2 : m.type === 'eaves' ? LEAP.bite : s.dmg.bite, m.boss ? m.type : 'bite', m.x, m.z); }
    }
    if (m.boss) continue;
    for (let j = i + 1; j < n; j++) {
      const o = ms[j]; if (o.hp <= 0 || o.boss) continue;
      let ex = o.x - m.x, ez = o.z - m.z; const S = m.r + o.r, e2 = ex * ex + ez * ez; if (e2 >= S * S) continue;
      const e = Math.sqrt(e2) || 1; ex /= e; ez /= e; const rel = (m.vx - o.vx) * ex + (m.vz - o.vz) * ez, push = (S - e) * 0.5;
      m.x -= ex * push; m.z -= ez * push; o.x += ex * push; o.z += ez * push;
      if (rel > 0) { m.vx -= rel * 0.8 * ex; m.vz -= rel * 0.8 * ez; o.vx += rel * 0.8 * ex; o.vz += rel * 0.8 * ez; }
      if (rel > 26) { const hard = m.leap > s.tick || o.leap > s.tick ? LEAP.crash : 1; m.leap = o.leap = 0; s.stats.lured += 2; if (!s.quiet) ev(s, { t: 'clash', id: m.id, other: o.id, x: m.x, z: m.z }); hitMute(s, m, hard, 1, 'crash', m.x, m.z, null); hitMute(s, o, hard, 1, 'crash', o.x, o.z, null); if (m.hp <= 0) break; }
    }
  }
}

function moveShip(s) {
  const h = s.ship, mv = s.plan.move; gravity(s, h.x, h.z);
  if (s.barTick < THRUST_TICKS) { const t = helmOf(s); h.vx += mv.x * t * DT; h.vz += mv.z * t * DT; }
  h.vx += GX * DT; h.vz += GZ * DT; h.vx *= 1 - DRAG * DT; h.vz *= 1 - DRAG * DT;
  h.px = h.x; h.pz = h.z; h.x += h.vx * DT; h.z += h.vz * DT; if (s.tide) drift(s, h);
  if (h.vx * h.vx + h.vz * h.vz > 2) { let d = ang(h.vz, h.vx) - h.heading; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; h.heading += clamp(d, -0.03, 0.03); if (h.heading > Math.PI) h.heading -= 2 * Math.PI; if (h.heading < -Math.PI) h.heading += 2 * Math.PI; }
  const E = ARENA_R - h.r, a2 = h.x * h.x + h.z * h.z;
  if (a2 > E * E) { const a = Math.sqrt(a2), nx = h.x / a, nz = h.z / a, vn = h.vx * nx + h.vz * nz; h.x = nx * E; h.z = nz * E; if (vn > 0) { h.vx -= 1.3 * vn * nx; h.vz -= 1.3 * vn * nz; } }
  for (let i = -1, n = s.planets.length + (s.star2 ? 1 : 0); i < n; i++) {
    const p = i < 0 ? s.star : s.planets[i] || s.star2, dx = h.x - p.x, dz = h.z - p.z, R = p.r + h.r, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    const d = Math.sqrt(d2) || 1, nx = dx / d, nz = dz / d, vn = h.vx * nx + h.vz * nz;
    h.x = p.x + nx * R; h.z = p.z + nz * R; if (vn < 0) { h.vx -= 1.6 * vn * nx; h.vz -= 1.6 * vn * nz; }
    const out = h.vx * nx + h.vz * nz; if (out < 9) { h.vx += (9 - out) * nx; h.vz += (9 - out) * nz; }
    if (s.tick < h.bumpUntil) continue;
    h.bumpUntil = s.tick + 45;
    if (!s.quiet) ev(s, { t: 'bump', id: i < 0 ? 0 : p.id || 0, x: h.x, z: h.z });
    if (s.ot.rough_music) bellWave(s, h.x, h.z, s.tick + 1, 70, 2, 0, 'bump', 0); else hurtShip(s, s.dmg.bump, 'bump', h.x, h.z);
  }
}

// ------------------------------------------------------------------ one tick
export function step(s) {
  if (s.phase !== 'play') return s;
  const h = s.ship, bt = s.barTick;
  if (bt % 60 === 0) {
    const n = bt / 60; if (!s.quiet) ev(s, { t: 'beat', n, bar: s.bar });
    if (n === 0 && s.ot.wind_chimes) for (const g of s.gongs) if (g.kind === 'chime') ringGong(s, g, 1, s.tick);
    fireSlot(s, n);
    for (let i = 0, c = s.mutes.length; i < c; i++) if (s.mutes[i].hp > 0) muteBeat(s, s.mutes[i], n);
  }
  for (let i = 0; i < s.queue.length; i++) {
    const q = s.queue[i]; if (q.tick > s.tick) continue;
    s.queue.splice(i--, 1);
    if (q.k === 'wave') bellWave(s, q.ship ? h.x : q.x, q.ship ? h.z : q.z, s.tick, q.R, q.p, 0, q.src || 'harmonic', 0);
    else for (const m of s.mutes) if (m.id === q.id && m.hp > 0) muteRing(s, m, m.x, m.z, q.R, q.p, 'echo');
  }
  if (s.star2) { const q = s.star2; q.px = q.x; q.pz = q.z; q.a += q.w * DT; if (q.a > Math.PI) q.a -= 2 * Math.PI; else if (q.a < -Math.PI) q.a += 2 * Math.PI; placeStar2(q); }
  moveShip(s);
  for (let i = 0; i < s.gongs.length; i++) {
    const g = s.gongs[i]; if (s.tide) { drifting(s, g); continue; } if (g.w === 0) { g.px = g.x; g.pz = g.z; continue; }
    g.vx = -g.z * g.w; g.vz = g.x * g.w; g.px = g.x; g.pz = g.z; g.x += g.vx * DT; g.z += g.vz * DT;
    for (const p of s.planets) { const dx = g.x - p.x, dz = g.z - p.z, R = p.r + g.r + 1; if (dx * dx + dz * dz < R * R) { g.x = g.px; g.z = g.pz; g.w = -g.w; break; } }
  }
  for (let i = 0, c = s.mutes.length; i < c; i++) if (s.mutes[i].hp > 0) moveMute(s, s.mutes[i]);
  // gluttons
  if (s.gongs.length) for (let i = 0; i < s.mutes.length; i++) {
    const m = s.mutes[i]; if (m.type !== 'glutton' || m.hp <= 0) continue;
    for (let j = 0; j < s.gongs.length; j++) {
      const g = s.gongs[j], dx = g.x - m.x, dz = g.z - m.z, R = m.r + g.r * 0.5; if (dx * dx + dz * dz > R * R) continue;
      s.gongs.splice(j--, 1); if (g.kind === 'stone') m.ate++; m.hp++; m.hpMax++; m.r = Math.min(8, m.r + 0.3);
      if (!s.quiet) ev(s, { t: 'eat', id: m.id, gong: g.id, x: g.x, z: g.z });
      if (m.elite) muteRing(s, m, m.x, m.z, RING.belch, s.dmg.ring, 'ring');
    }
  }
  contacts(s);
  if (s.comet) moveComet(s);
  waves(s);
  s.tick++; s.barTick++;
  // endings
  let left = s.arrivals.length; for (let i = 0; i < s.mutes.length; i++) if (s.mutes[i].hp > 0) left++;
  if (!s.star.lit && s.star.kindle >= s.star.need && h.hull > 0) { ignite(s); if (!s.star.sealed) return finish(s, 'won', 'kindle'); left = s.arrivals.length; for (const m of s.mutes) if (m.hp > 0) left++; }
  if (left === 0) return finish(s, 'won', 'clear');
  if (h.hull <= 0) return finish(s, 'lost', 'hull');
  if (s.star.sealed) { let boss = false; for (const m of s.mutes) if (m.boss && m.hp > 0) boss = true; if (!boss) return finish(s, 'won', 'clear'); }
  if (s.barTick >= BAR_TICKS) endBar(s);
  return s;
}

function waves(s) {
  const n = s.waves.length, T = s.tick, h = s.ship, st = s.star;
  for (let i = 0; i < n; i++) {
    const w = s.waves[i], k = w.speed * DT, r0 = (T - w.tick0) * k; if (r0 < 0) continue;
    const r1 = Math.min(r0 + k, w.maxR), lo = r0 - 1.2, hi = r1 + 1.2; if (r0 >= w.maxR) continue;
    const lo2 = lo > 0 ? lo * lo : 0, hi2 = hi * hi;
    if (w.team === 'bell') {
      for (let j = 0, c = s.mutes.length; j < c; j++) {
        const m = s.mutes[j]; if (m.hp <= 0) continue;
        if (m.boss) {
          const ps = m.parts;
          for (let q = 0; q < ps.length && m.hp > 0 && m.parts === ps; q++) { const p = ps[q]; if (p.hp > 0 && crossed(w, p, r0, r1, lo2, hi2)) waveStrike(s, w, m, p.x, p.z, CD, p); }
        } else if (crossed(w, m, r0, r1, lo2, hi2) && w.srcId !== m.id) waveStrike(s, w, m, m.x, m.z, CD, null);
      }
      if (w.gen < GEN_LIMIT) for (let j = 0, c = s.gongs.length; j < c; j++) {
        const g = s.gongs[j]; if (g.id !== w.srcId && crossed(w, g, r0, r1, lo2, hi2) && !shadowPlanetFor(s, w, g.x, g.z)) ringGong(s, g, w.gen + 1, T + 1);
      }
      if (s.ot.world_bells && w.src === 'toll') for (const p of s.planets) {
        const d = hyp(p.x - w.x, p.z - w.z); if (d > r0 && d <= r1 && T - p.lastRing >= GONG_COOLDOWN) { p.lastRing = T; const q = bellWave(s, p.x, p.z, T + 1, GONG_R, 1, 1, 'planet', p.id); if (!s.quiet) ev(s, { t: 'planet', id: p.id, wave: q }); }
      }
      const d = hyp(w.x, w.z) - st.r;
      if (d > r0 && d <= r1 && !st.lit && !shadowPlanetFor(s, w, 0, 0)) { const win = s.ot.bourdon ? 42 : WINDOW, ch = s.ot.candle_choir && T - st.lastK <= win; st.lastK = T; if (feeds(s, w)) kindle(s, ch ? 2 : 1); }
      if (s.star2) kindleTwin(s, w, r0, r1);
    } else {
      if (crossed(w, h, r0, r1, lo2, hi2)) { if (shadowPlanetFor(s, w, h.x, h.z)) { if (!s.quiet) ev(s, { t: 'sheltered', x: h.x, z: h.z }); } else hurtShip(s, w.dmg, w.src, w.x, w.z); }
      const until = T - s.barTick + BAR_TICKS;
      for (const g of s.gongs) if (crossed(w, g, r0, r1, lo2, hi2) && !shadowPlanetFor(s, w, g.x, g.z)) { g.silencedUntil = until; if (!s.quiet) ev(s, { t: 'silenced', id: g.id, x: g.x, z: g.z }); }
      const d = hyp(w.x, w.z) - st.r;
      if (w.src === 'ring' && d > r0 && d <= r1 && st.kindle > 0 && !s.ot.ember_keeper && !shadowPlanetFor(s, w, 0, 0)) { const lost = Math.min(2, st.kindle); st.kindle -= lost; if (!s.quiet) ev(s, { t: 'snuff', n: st.kindle, need: st.need, lost }); }
    }
  }
  let k = 0;
  for (let i = 0; i < s.waves.length; i++) { const w = s.waves[i]; if ((T + 1 - w.tick0) * w.speed * DT < w.maxR) s.waves[k++] = w; }
  s.waves.length = k;
}
/** The second star is small and moves, casts no shadow and hears each wave for itself. */
function kindleTwin(s, w, r0, r1) {
  const q = s.star2, d = hyp(w.x - q.x, w.z - q.z) - q.r;
  if (d > r1 || s.star.lit || hyp(w.x - q.px, w.z - q.pz) - q.r <= r0 || shadowPlanetFor(s, w, q.x, q.z)) return;
  const chord = s.ot.candle_choir && s.tick - q.lastK <= (s.ot.bourdon ? 42 : WINDOW);
  q.lastK = s.tick;
  if (feeds(s, w, true)) kindle(s, chord ? 2 : 1, true);
}
let CD = 0;
/** Each stone feeds the star once a bar, a chime only once in its life; tolls and every other bell wave always do. */
function feeds(s, w, two) {
  if (w.src !== 'gong') return true;
  for (let i = 0; i < s.gongs.length; i++) { const g = s.gongs[i]; if (g.id !== w.srcId) continue; if (two) { const f = g.fedBar2 == null ? -1 : g.fedBar2; if (f === s.bar || (g.kind === 'chime' && f >= 0)) return false; g.fedBar2 = s.bar; return true; } if (g.fedBar === s.bar || (g.kind === 'chime' && g.fedBar >= 0)) return false; g.fedBar = s.bar; return true; }
  return true;
}
function crossed(w, e, r0, r1, lo2, hi2) {       // did the front pass this moving thing during this tick
  const dx = e.x - w.x, dz = e.z - w.z, d2 = dx * dx + dz * dz; if (d2 < lo2 || d2 > hi2) return false;
  const d = Math.sqrt(d2); if (d > r1) return false;
  const ax = e.px - w.x, az = e.pz - w.z; CD = d; return ax * ax + az * az > r0 * r0;
}

function finish(s, phase, how) {
  s.phase = phase; s.how = how; s.stats.bars = s.bar + 1;
  if (phase === 'won') { s.star.lit = true; if (!s.quiet) ev(s, { t: 'win', how }); } else if (!s.quiet) ev(s, { t: 'lose', how });
  return s;
}

function endBar(s) {
  const h = s.ship, b = s.bar1, o = s.ot;
  s.bar++; s.stats.bars = s.bar; s.barTick = 0;
  // the dead leave the list only between bars, so views can find them during the bar
  let k = 0; for (const m of s.mutes) if (m.hp > 0) s.mutes[k++] = m; s.mutes.length = k;
  k = 0; for (const g of s.gongs) { if (g.kind === 'chime' && --g.barsLeft <= 0) { if (!s.quiet) ev(s, { t: 'fade', id: g.id }); continue; } s.gongs[k++] = g; } s.gongs.length = k;
  h.breath = Math.min(h.breathMax, h.breath + 2);
  if (o.refrain && s.lastPlan && !b.allRest) { let same = true; for (let i = 0; i < 4; i++) if (kindAt(s.lastPlan.slots, i) !== kindAt(s.plan.slots, i)) same = false; if (same) { h.breath = Math.min(h.breathMax, h.breath + 2); if (!s.quiet) ev(s, { t: 'refrain' }); } }
  b.vigil = !!(o.vigil && b.allRest); if (b.vigil && !s.quiet) ev(s, { t: 'vigil' });
  if (o.morning_bells) for (const g of s.gongs) if (g.silencedUntil === s.tick) { g.lastRing = -999; ringGong(s, g, 1, s.tick); }
  if (o.canon) { for (let i = 0; i < 4; i++) if (kindAt(s.plan.slots, i) === 'toll') { bellWave(s, h.x, h.z, s.tick, 75, 1, 0, 'canon', 0); break; } }
  // gentle pressure when a battle drags
  const P = s.star.sealed ? PRESSURE_BAR + 4 : PRESSURE_BAR;
  if (s.bar >= P) {
    const due = 1 + Math.floor((s.bar - P) / 4);
    s.pressure = 1 + Math.floor((s.bar + 1 - P) / 4);      // what the bar about to be written will cost, for the player to read
    if (s.bar > P) { if (!s.quiet) ev(s, { t: 'pressure', dmg: due }); if (!s.star.sealed) s.star.need = Math.max(1, s.star.need - 1); hurtShip(s, due, 'silence', h.x, h.z); if (h.hull <= 0) return finish(s, 'lost', 'silence'); }
  }
  if (s.comet && s.comet.bar < s.bar) s.comet = nextComet(s, s.comet.bar + SKY_RULES.cometEvery);
  s.lastPlan = s.plan; s.plan = null; s.phase = 'plan';
  let live = 0; for (const m of s.mutes) if (m.hp > 0) live++;
  if (live === 0 && s.arrivals.length) { let first = 1e9; for (const a of s.arrivals) first = Math.min(first, a.bar); const back = first - s.bar; if (back > 0) s.arrivals = s.arrivals.map((a) => ({ ...a, bar: a.bar - back })); }
  k = 0;
  for (const a of s.arrivals) {
    if (a.bar > s.bar) { s.arrivals[k++] = a; continue; }
    let x = a.x, z = a.z; if (s.meta.tutorial && a.type === 'hush') { lessonSpot(s, x, z, SPOT); x = SPOT.x; z = SPOT.z; } else if (hyp(x - h.x, z - h.z) < 34) { x = -x; z = -z; if (hyp(x - h.x, z - h.z) < 34) { x = -h.z * 1.2; z = h.x * 1.2; } }
    const m = makeMute(s, { ...a, x, z }); if (!s.quiet) ev(s, { t: 'spawn', id: m.id, type: m.type, x: m.x, z: m.z });
  }
  s.arrivals.length = k;
  planIntents(s);
}

// ------------------------------------------------------------------ whole bars
/** Fast: the state after a full bar, no events and no paths. */
export function rollBar(state, plan) {
  const s = cloneState(state); s.quiet = true; commitPlan(s, plan);
  while (s.phase === 'play') step(s);
  s.quiet = false; return s;
}

/** The exact state at a moment inside the bar (for a scrubber). barTick 0..240. */
export function stateAt(state, plan, barTick) {
  const s = cloneState(state); s.quiet = true; commitPlan(s, plan);
  for (let i = 0; i < barTick && s.phase === 'play'; i++) step(s);
  s.quiet = false; return s;
}

/**
 * The whole bar, seen in advance. summary.kindle is what the star gains, summary.cooled what rings of silence take from
 * it again, and summary.kindleNet the difference: the number to show as progress. novas counts ignitions, after which a
 * star held by a boss starts again from nothing.
 */
export function simulateBar(state, plan) {
  const s = cloneState(state); s.quiet = false; commitPlan(s, plan);
  const t0 = s.tick, dealt = s.stats.dealt, taken = s.stats.taken, kills = s.stats.kills, kindled = s.stats.kindled;
  const shipPath = [[s.ship.x, s.ship.z]], mutePaths = {}, partPaths = {}, seen = s.waves.slice(), hits = [], harm = [];
  const rec = () => {
    for (const m of s.mutes) {
      if (m.hp <= 0) continue;
      (mutePaths[m.id] || (mutePaths[m.id] = [])).push([m.x, m.z]);
      if (m.parts) for (const p of m.parts) if (p.hp > 0) (partPaths[p.id] || (partPaths[p.id] = [])).push([p.x, p.z]);
    }
  };
  rec();
  let ticks = 0;
  while (s.phase === 'play') {
    step(s); ticks++;
    if (ticks % 6 === 0) { shipPath.push([s.ship.x, s.ship.z]); if (s.phase === 'play') rec(); else if (s.phase === 'plan') for (const m of s.mutes) if (mutePaths[m.id]) mutePaths[m.id].push([m.x, m.z]); }
  }
  const chords = [0, 0, 0, 0, 0, 0]; let best = 0, cooled = 0, novas = 0;
  for (const e of s.events) {
    if (e.t === 'wave') seen.push(e.wave);
    else if (e.t === 'hit') { hits.push({ tick: e.tick, bt: e.bt, id: e.id, part: e.part, dmg: e.dmg, chord: e.chord, x: e.x, z: e.z, hp: e.hp, how: e.how, guard: e.guard, shut: e.shut }); if (e.chord > 1 && !e.shut) { chords[Math.min(5, e.chord)]++; if (e.chord > best) best = e.chord; } }
    else if (e.t === 'snuff') cooled += e.lost; else if (e.t === 'ignite') novas++;
    else if (e.t === 'hurt') harm.push({ tick: e.tick, bt: e.bt, dmg: e.dmg, source: e.source, x: e.x, z: e.z });
  }
  return {
    final: s, events: s.events, ticks, tick0: t0, shipPath, mutePaths, partPaths, waves: seen, hits, harm,
    summary: { dealt: s.stats.dealt - dealt, taken: s.stats.taken - taken, kills: s.stats.kills - kills, kindle: s.stats.kindled - kindled, cooled, kindleNet: s.stats.kindled - kindled - cooled, novas, breathEnd: s.ship.breath, hullEnd: s.ship.hull, won: s.phase === 'won', lost: s.phase === 'lost', how: s.how, chords, bestChord: best },
  };
}

/** The first edition saved no skies at all; whatever is there must be whole. */
function validSky(s) {
  const c = s.comet, q = s.star2, ok = (...v) => v.every((x) => Number.isFinite(x));
  if (s.tide && !ok(s.tide.w)) return false;
  if (c && !(ok(c.bar, c.x0, c.z0, c.x1, c.z1, c.bt0, c.bt1, c.r) && Array.isArray(c.hit) && c.bt1 > c.bt0)) return false;
  if (q && !ok(q.x, q.z, q.px, q.pz, q.r, q.d, q.a, q.w, q.lastK)) return false;
  return s.sky == null || (s.sky === 'echo') || (s.sky === 'tide' && !!s.tide) || (s.sky === 'comet' && !!c) || (s.sky === 'twin' && !!q);
}

/** Is this a battle that can be picked up again? Saves outlive the code that wrote them, so it is played for one bar to see. */
export function validBattle(s) {
  try {
    if (!s || s.version !== VERSION || s.phase !== 'plan') return false;
    for (const k of ['planets', 'gongs', 'mutes', 'waves', 'arrivals', 'queue']) if (!Array.isArray(s[k])) return false;
    if (!Array.isArray(s.loadout.overtones) || !Array.isArray(s.stats.chords) || !s.meta || !s.bar1 || !s.once || !(s.ship.hull > 0)) return false;
    for (const m of s.mutes) if (!MUTE_BASE[m.type] || !m.intent || !Array.isArray(m.intent.acts)) return false;
    for (const v of [s.bar, s.tick, s.rng, s.nextId, s.ship.hullMax, s.star.r, s.star.kindle, s.star.need]) if (!Number.isFinite(v)) return false;
    if (!validSky(s)) return false;
    const e = rollBar(s, null); return Number.isFinite(e.ship.x + e.ship.z + e.ship.hull + e.ship.breath);
  } catch (e) { return false; }
}

/** One-line status for a Mute, for hover cards. */
export function describeMute(s, id) {
  for (const m of s.mutes) if (m.id === id) return { id, type: m.type, elite: m.elite, boss: m.boss, name: m.name, hp: m.hp, hpMax: m.hpMax, text: m.intent ? m.intent.text : '', guarded: !m.boss && shrouded(s, m) > 0, parts: m.parts ? m.parts.map((p) => ({ id: p.id, name: p.name, hp: p.hp, hpMax: p.hpMax, beats: p.beats, needRest: p.needRest, needChord: p.needChord })) : null };
  return null;
}
