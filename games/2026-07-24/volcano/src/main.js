import { Engine, TIERS, TOWN, VENT } from './engine.js';
import { SPOTS, TOWNDIR, OUT, pierAt, houseSize } from './town.js';
import { Sound, LAG } from './audio.js';
import { WORLDS, BIRTH, BORN, ioSky, marsSky } from './worlds.js';
import { clamp, mix, smooth, norm, cross, sub } from './gpu.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// for a few minutes after a release the page can be older than this file: give it the parts it lacks, out of sight
if (!$('#worlds-b')) document.body.insertAdjacentHTML('beforeend', '<div hidden>' + ['worlds-b', 'w-close', 'b-again', 'hide', 'veil', 'b-bar', 'b-name', 'w1', 'w2', 'w3', 'w4', 'w1-t', 'w2-t', 'w3-t', 'w4-t'].map(i => `<i id="${i}"></i>`).join('') + '<div id="worlds" hidden><ol></ol></div></div>');
const qs = new URLSearchParams(location.search), QA = qs.has('qa');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);

// ------------------------------------------------------------------ where we are. Styles, notes and camera shots live in worlds.js
const W = () => WORLDS[st.world], styles = () => W().styles, home0 = () => st.world === 'ember', kind = () => styles()[st.style].like || st.style;
const TOOLS = { orbit: -1, raise: 0, dig: 1, lava: 2, cool: 3, vent: 4 };

const st = {
  time: 0, speed: 1, paused: false, world: 'ember', style: 'rest', p: { ...WORLDS.ember.styles.rest }, hour: 16.7, hourAuto: true, wind: [0.42, -0.10], drift: [0, 0], rain: 0,
  shock: [0, 0], coll: [0, 0.6, 0, 0], surge: 0, surgeDir: 1, kick: 0, burst: 0, bolt: [0, 3, 0, 0], boltT: 0, fissures: [], bombs: [], shake: 0, tremor: 0.1,
  tool: 'orbit', brushR: 0.24, story: true, cinema: !reduced, script: null, defend: null, visc: 1, cool: 1, homes0: 0, next: 0, exposure: 1, clear: 0, calm: 99, since: 0, vent: [0, 2.0, 0], doom: null, globe: null, flash: 0,
  town: null, evac: 0, evacDir: 1, turn: 1, wet: 0, storm: 0, mudT: 0, lit: [0, 0, 0], litT: 1, blanket: 0, coast: false, surgeT: 99, adapt: 0, warm: 0,
  waves: [], wav: [0, 0], broken: 0, birth: null, bld: [0, 0, 0], grow: 0, set: 0, plume: null, pulse: [-1e4, 0], fall: 0, trip: false, push: [0, 0, 0], seaT: 0, seaR: [0.2, 0.3], rough: 0, high: 0, ride: 0, heave: [0, 0], shot: 0, volley: 0, shouts: [],
};
const cam = { az: 1.95, el: 0.10, dist: 10.5, tx: 0, ty: 1.55, tz: 0, fov: 0.62, g: null }; cam.g = { ...cam };
const mouse = { x: 0.5, y: 0.5, down: false, sculpt: false, over: false }, ptr = new Map();
let eng, snd = new Sound(), started = false, last = 0, fps = 60, acc = 0, ui = true;

// ------------------------------------------------------------------ events
const ear = () => st.town ? [st.town.x, 0.04, st.town.z] : eye();
const dist = () => st.globe ? 2.5 : Math.hypot(...sub(ear(), st.vent));
function blast(k = 1, sea = true) {
  const d = dist(); st.kick = Math.max(st.kick, k); st.burst = Math.max(st.burst, k); st.tremor = 1.4;
  // on Io nothing carries a wave: the plume takes the kick, and the thump comes through the rock
  if (!W().air) { st.shake = Math.max(st.shake, 0.5 * k); st.pulse = [st.time, 2.4 * k]; snd.explode(k, Math.min(d, 8)); return; }
  // the ground shakes at once; the air takes its time, and you can watch it come
  st.shock = [0.12, Math.min(1.5, 0.75 * k)]; st.shake = Math.max(st.shake, 0.35 * k); { const last = st.waves[st.waves.length - 1]; if (last && last.r < 0.6) last.k = Math.max(last.k, k); else st.waves.push({ r: 0.12, k, hit: false, boom: 0, town: false }); } /* blasts almost together share one wave, so none is lost on the way */ snd.play('rumble', 0.35 * k, 0.8, Math.min(d, 9), st.vent, 0.1);
  if (sea && st.world === 'birth') splash(0.75 * k); for (let i = 0; i < Math.round(5 + 6 * k); i++) launchBomb(k);
}
// every wave runs out over the sea. When it reaches you: a jolt, the windows, and right behind it the sound
function waveStep(dt) {
  const d = dist(), home = home0(); st.wav = [0, 0];
  for (const w of st.waves) {
    w.r += dt * W().wave; const y = Math.min(1.4, 0.85 * w.k) / (1 + 0.13 * w.r) * (1 - smooth(20, 30, w.r)) * (st.world === 'mars' ? 0.5 : 1); if (y > st.wav[1] * 0.8) st.wav = [w.r, y];
    if (home && !w.town && w.r > 4.48) { w.town = true; if (w.k > 1.2) st.broken = Math.min(0.8, st.broken + 0.13 * (w.k - 0.6)); }
    if (!w.hit && w.r >= d) { w.hit = true; w.boom = 0.17; const a = clamp(7 / (d + 2.5), 0, 1.2); st.shake = Math.max(st.shake, 0.95 * w.k * a); if (home && Math.hypot(...sub(ear(), [TOWN[0], 0.05, TOWN[1]])) < 1.3) snd.rattle(Math.min(1, 0.45 * w.k), w.k > 1.2 ? w.k - 0.6 : 0); }
    if (w.boom > 0) { w.boom -= dt; if (w.boom <= 0) { snd.explode(w.k, d, st.vent, 0); /* and once more off the far slopes */ snd.explode(0.3 * w.k, d + 8, [st.vent[0] - st.vent[2] - 6, 0.5, 7], 1.15); } }
  }
  st.waves = st.waves.filter(w => w.r < 32 || !w.hit || w.boom > 0);
  st.shouts = st.shouts.filter(x => { x.r += dt * W().wave; if (x.r < d + 0.17 * W().wave) return true; snd.explode(x.k, d, x.at, 0); return false; });
}
// the sound of a small shot. It travels in the volcano's own time beside the great waves, so nothing is heard out of turn, not in slow motion and not after a pause
function shout(k, at = [...st.vent]) { if (W().air) st.shouts.push({ r: 0, k, at }); else snd.explode(k, dist(), at); }
// the view is about to leave for orbit, where no wave can follow: let this one be heard on its way out
function heard(delay) { const w = st.waves[st.waves.length - 1]; if (!w || w.hit) return; w.hit = true; snd.explode(w.k, dist(), st.vent, delay); }
// Between the great blasts a vent is never silent. every: seconds between shots. k: how big. one in so many is a real one, with its own wave
const CHAT = {
  hawaii: { every: [0.7, 2.4], k: [0.14, 0.36], puff: 0.10 }, stromb: { every: [1.1, 3.6], k: [0.35, 0.78], puff: 1.05, big: 9, B: [0.9, 1.1] }, vulcan: { every: [1.4, 3.6], k: [0.32, 0.68], puff: 0.25 },
  plinian: { every: [0.8, 2.3], k: [0.45, 0.84], puff: 0.30, big: 4, B: [0.85, 1.15] }, caldera: { every: [0.7, 2.0], k: [0.42, 0.80], puff: 0.30, big: 3, B: [1.0, 1.25] }, doom: { every: [0.3, 0.8], k: [0.35, 0.8], puff: 0.35 },
  curtain: { every: [1.2, 3.2], k: [0.25, 0.55], puff: 0.10 }, plume: { every: [4, 8], k: [0.55, 1.0], puff: 0.15 }, giant: { every: [3, 6.5], k: [0.7, 1.4], puff: 0.15 }, // on Io, felt through the rock
};
const chatter = like => CHAT[st.birth ? (st.birth.s === 3 ? 'hawaii' : '') : st.doom ? 'doom' : st.script ? 'caldera' : CHAT[st.style] ? st.style : like];
function shots(dt, like) {
  const c = chatter(like); if (!c || (st.script && !st.script.hit) || (st.doom && st.doom.t > 1.9) || st.waves.some(w => w.k > 1.6 && !w.hit)) { st.shot = 0.5; return; } /* it holds its breath until the greatest blasts have been heard */
  st.shot -= dt; if (st.shot > 0) return; st.shot = rnd(...c.every) * (st.volley > 0 ? 0.35 : 1); if (st.volley > 0) st.volley--;
  if (c.big && !st.shock[1] && !st.defend && Math.random() < 1 / c.big) { blast(rnd(...c.B), false); st.shot += 1; return; }
  const k = rnd(...c.k), d = dist(), a = rnd(0, 6.283); if (!st.defend) { st.burst = Math.max(st.burst, k * c.puff); st.shake = Math.max(st.shake, Math.min(0.2, 0.9 * k / (d + 1))); }
  if (like === 'stromb') { st.tremor = 0.9; if (!st.defend) st.shake = Math.max(st.shake, 0.12); if (Math.random() < 0.4) launchBomb(0.5); }
  shout(k, [st.vent[0] + Math.cos(a) * 0.5, st.vent[1], st.vent[2] + Math.sin(a) * 0.5]);
}
// black jets of wet ash, several from one burst, all leaning the same way
function jets(n, k) { const a = rnd(0, 6.283); for (let i = 0; i < n; i++) { if (st.bombs.length >= 16) st.bombs.shift(); const g = a + rnd(-0.7, 0.7), sp = k * rnd(0.55, 1.05), out = rnd(0.12, 0.75); st.bombs.push({ p: [st.vent[0] + rnd(-0.08, 0.08), Math.max(st.vent[1], 0) + 0.04, st.vent[2] + rnd(-0.08, 0.08)], v: [Math.cos(g) * sp * out, sp, Math.sin(g) * sp * out], t: 0 }); } }
function launchBomb(k) {
  if (st.bombs.length >= 16) st.bombs.shift(); const a = rnd(0, 6.283), sp = rnd(0.75, 1.45) * (0.75 + 0.3 * k), out = rnd(0.15, 0.62);
  st.bombs.push({ p: [st.vent[0], st.vent[1] + 0.1, st.vent[2]], v: [Math.cos(a) * sp * out, sp, Math.sin(a) * sp * out], t: 0 });
}
// a shove that sets the sea going. k: how hard, km/s. lean: the side that gets most of it
const HEAVE = 0.19;
function splash(k, lean = null) { if (W().id > 1) return; st.seaT = 70; st.push = [Math.max(st.push[0], k), ...(lean === null ? [0, 0] : [Math.cos(lean) * 0.95, Math.sin(lean) * 0.95])]; }
function seaStep(dt) {
  if (st.seaT <= 0) { st.rough *= Math.exp(-dt * 0.4); return; } st.seaT -= dt; st.push[0] *= Math.exp(-dt * 6); if (st.push[0] < 0.002) st.push[0] = 0;
  // while the island is born the sea bed never keeps still: between the blasts it heaves up and down, and one great swell after another rolls out
  const bt = st.birth?.t ?? 0, hv = st.heave; hv[0] += dt * (1.50 + 0.18 * Math.sin(st.time * 0.31)); hv[1] = HEAVE * smooth(20, 27, bt) * (1 - smooth(98, 110, bt)) * Math.sin(hv[0]) * (1 + 0.35 * Math.sin(hv[0] * 0.29));
  // the push starts where the water does: over the vent at first, round the shore once there is land
  const land = eng.stats?.land || 0, r = home0() ? 4.4 : Math.sqrt(land / Math.PI); st.seaR = home0() ? [5.3, 0.55] : [Math.max(0.42, r + 0.22), 0.38]; const h = eng.swell; st.rough += (Math.min(1, h[0] * 9) - st.rough) * (1 - Math.exp(-dt * 0.6)); st.high = Math.max(h[0], st.high * Math.exp(-dt * 0.25));
}
// someone standing in the town gets the avalanche that comes their way
function collapseColumn(k = 1) { st.surge = Math.max(st.surge, k); st.surgeDir = st.town ? TOWNDIR + rnd(-0.12, 0.12) : rnd(0, 6.283); if (st.surgeT > 25) st.surgeT = 0; if (W().id < 2) st.seaT = Math.max(st.seaT, 60); snd.play('surge', 0.9, 0.8, dist()); }
// lava reaching the sea goes off like a kettle
function seaBlast() { const e = eng.stats?.entry; if (!e) { st.litT = 0.6; return; } const k = rnd(0.55, 1) * Math.min(1, 0.35 + e[2] / 240); st.lit = [e[0], e[1], k]; st.litT = rnd(1.4, 4); const d = Math.hypot(...sub(st.town ? [st.town.x, 0, st.town.z] : eye(), [e[0], 0, e[1]])); snd.hiss(k, d, [e[0], 0, e[1]]); if (k > 0.5) snd.explode(0.45 * k, d, [e[0], 0, e[1]], undefined, true); }
function lightning(storm = false) {
  const h = rnd(0.5, 1.2 + st.p.up * 1.0), w = st.wind, v = st.vent; const spread = 0.18 + h * 0.16;
  const a = [v[0] + w[0] * h * 0.42 + rnd(-spread, spread), v[1] + h, v[2] + w[1] * h * 0.42 + rnd(-spread, spread)];
  const cloud = Math.random() < 0.7; let b = cloud ? [a[0] + rnd(-1, 1) * 0.9, a[1] + rnd(-0.8, 0.7), a[2] + rnd(-1, 1) * 0.9] : [v[0] + rnd(-0.6, 0.6), v[1] + 0.02, v[2] + rnd(-0.6, 0.6)];
  // a rainstorm strikes from its own cloud base, anywhere over the island
  if (storm) { const g = rnd(0, 6.283), r = 1.0 + 3.6 * Math.sqrt(Math.random()), x = Math.cos(g) * r, z = Math.sin(g) * r; a.splice(0, 3, x + rnd(-0.5, 0.5), 3.6, z + rnd(-0.5, 0.5)); b = [x, Math.max(0, eng.heightAt(x, z)), z]; }
  const seg = []; const grow = (p, q, width, br, depth) => {
    let pts = [p, q], amp = Math.hypot(...sub(q, p)) * 0.17; for (let i = 0; i < 5; i++) { const n = [pts[0]]; for (let j = 1; j < pts.length; j++) { const m = pts[j - 1].map((x, k) => (x + pts[j][k]) / 2 + rnd(-amp, amp)); n.push(m, pts[j]); } pts = n; amp *= 0.53; }
    for (let j = 1; j < pts.length && seg.length < 3900; j++) { seg.push(...pts[j - 1], width, ...pts[j], br); if (depth < 2 && Math.random() < 0.10) { const d = sub(pts[j], pts[j - 1]).map(x => x * rnd(6, 13) + rnd(-0.22, 0.22)); grow(pts[j], pts[j].map((x, k) => x + d[k]), width * 0.55, br * 0.5, depth + 1); } }
  }; grow(a, b, 1, 1, 0);
  eng.setBolt(seg.slice(0, 4096)); st.bolt = [...a.map((x, i) => (x + b[i]) / 2), 0]; st.boltT = 0.42; st.boltK = rnd(0.7, 1.5);
  if (Math.random() < 0.65) { const m = st.bolt.slice(0, 3); snd.play('thunder', 0.5 * st.boltK, rnd(0.75, 1.25), Math.hypot(...sub(ear(), m)), m); }
}
function setStyle(k, user = true) {
  if (user) { st.story = false; endDefend(); $('#result').hidden = true; } if (st.globe) reset(false); if (st.birth) endBirth(); if (st.doom && k !== 'doom') eng.closePlanet(); st.storm = 0;
  if (st.doom) st.fissures = []; st.doom = k === 'doom' ? { t: 0, n: 0, hit: 0, wait: 0 } : null; if (st.doom) { setTool('orbit'); st.fissures = []; toast('Something far bigger is rising'); }
  if (k === 'caldera') { st.script = { t: st.story ? -3.5 : 0, hit: false }; toast('The chamber is emptying'); } else { st.script = null; }
  // Hawaiian: the last fissure opens near the shore, so the sea gets its share early
  const was = styles()[st.style]; st.style = k; st.since = 0; st.next = 0.4; if (!home0()) { st.fissures = [...(W().cracks?.[k] || []).map(f => [...f]), ...st.fissures.filter(f => f[4])].slice(0, 7); if (st.world === 'birth' && k === 'hawaii') st.fissures.push([0.30, 0.34, 0.026, 0.035, 0], [-0.36, 0.24, 0.026, 0.035, 0]); const T = styles()[k]; if (T.H) { const o = st.plume, young = o && o.A0 > 0 && st.time - o.t < 5; /* two changes in quick succession: the plume still hanging in the sky counts, not the one that has hardly left the ground */
    st.plume = { H: T.H, A: T.A, t: st.time, ...(young ? { H0: o.H0, A0: o.A0, t0: o.t0 } : { H0: was.H || 1, A0: o?.A || 0, t0: o?.t ?? -1e4 }) }; } }
  else if (k === 'hawaii') st.fissures = [[0.50, 0.78, 0.030, 0.045, 0], [0.62, 1.00, 0.030, 0.04, 0], [3.55, 1.95, 0.026, 0.045, 0]]; else if (k !== 'plinian' && k !== 'doom') st.fissures = st.fissures.filter(f => f[4]);
  if (kind() === 'plinian') { blast(1.1); st.next = 16; } else if (user && (k === 'flood' || k === 'curtain' || k === 'giant')) { blast(0.9); snd.play('rockfall', 0.8, 0.8, 3); } else if (user && home0() && (k === 'hawaii' || k === 'stromb')) blast(k === 'hawaii' ? 0.7 : 0.9); $$('#scale button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#note').textContent = W().notes[k]; syncStory();
}

// ------------------------------------------------------------------ self-running story: afternoon, one long night, and a sunrise nobody sleeps through
const STORY = [
  ['rest', 9, { hour: 16.7, az: 1.95, el: 0.055, dist: 11.5, ty: 1.35 }], ['stromb', 20, { hour: 17.72, az: 1.12, el: 0.16, dist: 7.2, ty: 1.7 }], ['hawaii', 34, { hour: 18.3, az: 0.98, el: 0.23, dist: 6.4, ty: 1.4 }],
  ['vulcan', 24, { hour: 18.62, az: 1.75, el: 0.09, dist: 11.8, ty: 2.0 }], ['plinian', 46, { hour: 18.95, az: 1.28, el: 0.05, dist: 21, ty: 3.9, out: 8 }], ['caldera', 60, { hour: 30.28, az: 1.55, el: 0.13, dist: 20, ty: 3.4 }], ['rest', 22, { hour: 32.2, az: 0.9, el: 0.36, dist: 9.0, ty: 0.9 }],
];
let si = 0, sT = 0, beat = false;
function story(dt) {
  if (!st.story) st.storm = 0;
  if (st.story && started) { sT += dt; if (sT > STORY[si][1]) { sT = 0; si++; if (si >= STORY.length) { si = 0; reset(true); return; } if (st.town && !st.town.user) leaveTown(); setStyle(STORY[si][0], false); } storyBeat(); }
  if (st.cinema) { const s = !home0() ? (st.birth ? BIRTH[Math.max(0, st.birth.s)].shot : W().shots[st.style]) : st.doom ? { az: 1.32, el: 0.12, dist: 15, ty: 2.0 } : STORY[st.story ? si : Math.max(0, STORY.findIndex(x => x[0] === st.style))][2], t = st.time; const g = cam.g, k = 1 - Math.exp(-dt * 0.42); const portrait = innerWidth < innerHeight ? 1.45 : 1, o = s.out ? 1 - smooth(4, 16, st.since) : 0; // big columns: stay close until there is something to back away from
    g.az += (s.az + Math.sin(t * 0.045) * (st.world === 'io' ? 0.14 : 0.34) - g.az) * k; g.el += (s.el + Math.sin(t * 0.07 + 1) * 0.028 - g.el) * k; g.dist += ((s.dist - o * (s.out || 0)) * portrait - g.dist) * k; g.tx += (0 - g.tx) * k; g.ty += (s.ty - o * 1.8 - g.ty) * k; g.tz += (0 - g.tz) * k; }
  if (st.hourAuto && started && !home0()) { const h = (st.birth ? BIRTH[Math.max(0, st.birth.s)].shot : W().shots[st.style]).hour; if (h !== undefined && !(st.birth?.s === 5)) st.hour += clamp((h - st.hour) * (1 - Math.exp(-dt * 0.30)), -2.2 * dt, 2.2 * dt); }
  if (st.hourAuto && started && st.story) { const d = STORY[si][2].hour - st.hour; st.hour += clamp(d * (1 - Math.exp(-dt * 0.42)), -3.0 * dt, 3.0 * dt); }
}
// two scenes the island view cannot give: the avalanche seen from the pier, and the rain that comes after
function storyBeat() {
  const k = STORY[si][0]; if (sT < 7) beat = false; if (k === 'plinian' && st.cinema) { if (!beat && sT > 7 && sT < 8) { beat = true; if (!st.town) { enterTown('pier', false); st.next = 3.4; } } else if (st.town && !st.town.user && sT > 16.6) leaveTown(); }
  if (si === STORY.length - 1) st.storm = 0.85 * smooth(1.5, 5, sT) * (1 - smooth(15, 19, sT));
}
function syncStory() { $('#cinema').setAttribute('aria-pressed', st.town ? !st.town.free : st.cinema); $('#story').hidden = st.story; }

// ------------------------------------------------------------------ simulation step
function step(dt) {
  st.time += dt; st.drift = st.drift.map((x, i) => x + st.wind[i] * dt); const T = st.birth && st.birth.s >= 0 ? BIRTH[st.birth.s].p : styles()[st.style], like = st.birth ? 'birth' : kind(), p = st.p, k = 1 - Math.exp(-dt * 1.1);
  for (const n in T) if (typeof T[n] === 'number') p[n] += (T[n] - p[n]) * k;
  st.next -= dt;
  if (st.next <= 0) {
    if (like === 'vulcan') { blast(rnd(0.9, 1.45)); st.volley = 2 + (Math.random() * 4 | 0); st.shot = rnd(0.7, 1.3); st.next = rnd(5.5, 9); }
    else if (like === 'plinian') { collapseColumn(rnd(0.7, 1)); st.shake = Math.max(st.shake, 0.3); st.next = rnd(15, 22); }
    else st.next = 3;
  }
  shots(dt, like);
  if (st.script) { const s = st.script; s.t += dt; st.coll[0] = 0;
    if (s.t < 5) { st.tremor = 0.4 + Math.max(0, s.t) * 0.2; st.shake = Math.max(st.shake, s.t * 0.05); /* the roof cracks, faster and faster */ if (s.t > (s.c ?? 0.6)) { s.c = s.t + rnd(0.5, 0.9) * (1.15 - s.t * 0.16); shout(0.3 + s.t * 0.09); } }
    else if (!s.hit) { s.hit = true; blast(2.3); collapseColumn(1.25); st.coll[1] = 0.55; splash(0.75); toast('The sea is pulled in, and thrown back out'); }
    if (s.hit && s.t < 20) { st.coll[0] = 0.20; st.coll[1] = mix(0.55, 1.18, smooth(5, 17, s.t)); st.shake = Math.max(st.shake, 0.22); if (s.t > 10 && !s.b) { s.b = 1; blast(1.5); splash(0.4); collapseColumn(0.5); } }
    if (s.t > 42 && !st.story) setStyle('rest', false);
  } else st.coll[0] = 0;
  st.wet += (Math.max(st.rain, st.storm, st.defend?.storm || 0) - st.wet) * (1 - Math.exp(-dt * 0.7)); if (st.wet < 0.004 && !(st.rain || st.storm || st.defend?.storm)) st.wet = 0; if (st.wet > 0) st.mudT = 150; else st.mudT = Math.max(0, st.mudT - dt); st.surgeT += dt;
  st.adapt += ((st.town ? 1.7 * smooth(0.1, 1.2, eng.stats?.at.ash || 0) : st.defend && (st.hour > 18.2 || st.hour < 6) ? 0.55 + 1.7 * st.wet : 0) - st.adapt) * (1 - Math.exp(-dt * 0.8)); // eyes get used to the dark under an ash cloud
  st.lit[2] *= Math.exp(-dt * 2.1); if (st.lit[2] < 0.01) st.lit[2] = 0; st.litT -= dt; if (st.litT <= 0) seaBlast();
  evacuate(dt); if (st.wet > 0.45 && Math.random() < dt * 0.22 * st.wet && st.boltT < -0.5) lightning(true);
  if (st.birth) birthStep(dt); else if (st.grow > 0 && st.style !== 'rest') st.grow = Math.max(0, st.grow - dt / 18); /* a new eruption buries the green */ waveStep(dt); if (!W().air) st.fall = Math.min(1, st.fall + dt * 0.025 * (st.plume?.A || 0));
  if (st.doom) doomStep(dt); else st.flash *= Math.exp(-dt * 1.6);
  if (eng.stats) st.vent[1] += (clamp(eng.heightAt(0.01, 0.01), W().low, 2.6) - st.vent[1]) * Math.min(1, dt * 1.5);
  seaStep(dt);
  if (st.shock[1] > 0) { st.shock[0] += dt * 2.7; st.shock[1] *= Math.exp(-dt * 0.75); if (st.shock[0] > 16) st.shock[1] = 0; }
  st.since += dt; st.calm = st.style === 'rest' ? st.calm + dt : 0; st.clear += ((st.style === 'rest' ? (st.calm > 16 ? 0.08 : 0.30) : like === 'hawaii' ? 0.05 : 0.0) - st.clear) * Math.min(1, dt * 0.5); st.burst *= Math.exp(-dt * 1.5); st.kick *= Math.exp(-dt * 0.9); st.surge *= Math.exp(-dt * 0.62); if (st.surge < 0.02) st.surge = 0; st.shake *= Math.exp(-dt * 1.6); st.tremor += (T.tremor - st.tremor) * Math.min(1, dt * 1.2);
  for (const b of st.bombs) { b.t += dt; b.v[1] -= 0.42 * W().g * dt; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; if (b.p[1] < Math.max(0, eng.heightAt(b.p[0], b.p[2])) && b.t > 0.5) b.t = 99; } st.bombs = st.bombs.filter(b => b.t < 9);
  st.boltT -= dt; if (st.boltT > 0) { const x = st.boltT / 0.42; st.bolt[3] = st.boltK * 9 * x * (reduced ? 0.4 : 0.35 + 0.65 * (Math.sin(st.boltT * 95) > -0.2)); } else { st.bolt[3] = 0; if (Math.random() < p.bolt * dt * 1.5) lightning(); }
  if (st.defend) defendStep(dt);
}

// ------------------------------------------------------------------ extinction: the island fails, then the view has to move to orbit
function doomStep(dt) {
  const d = st.doom; d.t += dt; if (eng.hasPlanet) d.map = eng.bakePlanet(d.t > 5.6 ? 6 : 0); if (!d.map && d.t > 5.8) { d.t = 5.8; d.wait += dt / st.speed; if (eng.planetFailed || d.wait > 30) { setStyle('caldera', false); toast('The planet view could not load'); return; } } // hold before the flash, never in it
  st.shake = Math.max(st.shake, 0.10 + d.t * 0.09); st.tremor = Math.max(st.tremor, 0.5 + d.t * 0.12);
  if (d.n < 7 && d.t > 0.6 + d.n * 0.62) { const a = d.n * 2.4 + rnd(0, 0.5), r = 0.9 + d.n * 0.42; st.fissures.push([Math.cos(a) * r, Math.sin(a) * r, 0.05, 0.07, 1]); d.n++; snd.explode(0.4 + 0.07 * d.n, dist(), [Math.cos(a) * r, 0.5, Math.sin(a) * r], rnd(0, 0.5)); st.burst = Math.max(st.burst, 0.5); }
  if (d.hit === 0 && d.t > 3.4) { d.hit = 1; blast(1.7); heard(2.4); collapseColumn(0.8); }
  if (d.hit === 1 && d.t > 6) { d.hit = 2; blast(2.8); heard(1.3); collapseColumn(1.5); splash(1.0); st.coll = [0.2, 0.6, 0, 0]; }
  const f = smooth(5.9, 7.6, d.t); st.flash = f * f; if (d.t > 7.7) toOrbit();
}
const front = t => 1.60 * Math.min(1, (1 - Math.exp(-t / 12)) / (1 - Math.exp(-36 / 12)));
let home = null, homeCinema = false, cutT = -1e9;
function toOrbit() { leaveTown(); home = { ...cam, g: null }; homeCinema = st.cinema; ptr.clear(); cutT = performance.now(); eng.openPlanet(); setTool('orbit'); mouse.sculpt = false; st.doom = null; st.shouts = []; st.globe = { t: 0, said: false }; document.body.classList.add('orbit'); replay(); }
function replay() { if (st.paused) pause(false); const G = st.globe; G.t = 0; G.n = 0; G.said = false; G.age = 0; G.play = !reduced; document.body.classList.remove('aft', 'aged'); eng.pstats = null; eng.pgen++; hudT = 0; st.cinema = true; orbitShot(0, true); syncStory(); snd.explode(2.6, 1, undefined, 0.05); snd.explode(2.2, 3, undefined, 1.1); snd.explode(2.6, 2, undefined, 2.9); snd.play('surge', 1, 0.5, 1); snd.play('rumble', 1, 0.5, 1); G.shot = 4.2; }
function toIsland() { if (!st.globe) return; st.globe = null; eng.closePlanet(); document.body.classList.remove('orbit', 'aft', 'aged'); Object.assign(cam, home); cam.g = { ...home }; st.cinema = homeCinema; st.flash = 0.85; }
function orbitShot(dt, cut) {
  const t = reduced ? 30 : st.globe.t, k = smooth(3, 15, t), wide = Math.max(1, 0.92 * innerHeight / innerWidth); const s = { az: 0.45 - 0.85 * smooth(0, 32, t) + Math.max(0, t - 40) ** 2 / (Math.max(0, t - 40) + 12) * 0.032, el: mix(0.04, 0.30, k), dist: mix(1.02, 4.15 * wide, k) }; const e = cut ? 1 : 1 - Math.exp(-dt * 1.2);
  const turn = Math.round((s.az - cam.g.az) / (2 * Math.PI)) * 2 * Math.PI; cam.g.az += turn; cam.az += turn; VENT.forEach((v, i) => { const n = ['tx', 'ty', 'tz'][i]; cam.g[n] += (v * 0.80 * (1 - k) - (i === 1 ? 0.17 * k : 0) - cam.g[n]) * e; }); for (const n in s) cam.g[n] += (s[n] - cam.g[n]) * e; if (cut) for (const n of ['az', 'el', 'dist', 'tx', 'ty', 'tz']) cam[n] = cam.g[n];
}
function globeStep(dt) {
  const G = st.globe, t = G.t += G.n++ ? dt : 0; st.time += dt; st.flash = 1 - smooth(0.1, 2.6, t); if (st.cinema) orbitShot(dt); else for (const n of ['tx', 'ty', 'tz']) cam.g[n] += ((n === 'ty' ? -0.12 : 0) - cam.g[n]) * (1 - Math.exp(-dt * 2));
  st.tremor = 0.12 + 1.1 * (1 - smooth(20, 48, t)); st.shake = 0.9 * (1 - smooth(1, 9, t)); if (t > G.shot && t < 40) { G.shot = t + rnd(0.7, 2.2) * (1 + 3 * smooth(16, 40, t)); const a = rnd(0, 6.283); snd.explode((Math.random() < 0.28 ? rnd(1.3, 2.1) : rnd(0.3, 0.8)) * (1 - 0.5 * smooth(14, 40, t)), rnd(4, 14), [Math.cos(a), 0.2, Math.sin(a)], 0); }
  if (!G.said && t > 41 && eng.pstats) { G.said = true; toast(`${Math.round(eng.pstats.lost * 100)}% of the planet’s surface is gone`); }
  if (t > AFT && !document.body.classList.contains('aft')) { document.body.classList.add('aft'); syncAge(); }
  if (t > AFT + 3 && G.play) { G.age = Math.min(1, G.age + dt / 52); if (G.age >= 1) G.play = false; syncAge(); }
}
// ------------------------------------------------------------------ the million years after: a log clock, nine hours to a million years
const AFT = 47, years = a => Math.pow(10, a * 9 - 3);
const lerpY = (a, b, y) => smooth(a, b, y);
function ageText(a) { const y = years(a), r = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return (Math.round(n / p) * p).toLocaleString('en-US'); }, s = (n, w) => `${r(n)} ${w}${r(n) === '1' ? '' : 's'}`; return y < 1 / 183 ? s(Math.max(9, y * 8766), 'hour') : y < 1 / 6 ? s(y * 365.25, 'day') : y < 2 ? s(y * 12, 'month') : y > 9.6e5 ? '1 million years' : s(y, 'year'); }
function syncAge() { const G = st.globe; if (!G) return; document.body.classList.toggle('aged', G.age > 0); if (document.activeElement !== $('#age') || G.play) $('#age').value = G.age; const v = ageText(G.age); if ($('#age-v').textContent !== v) $('#age-v').textContent = v; $('#age').setAttribute('aria-valuetext', v); $('#age-play').textContent = G.play ? 'Stop' : 'Play'; }
function setAge(a, play = false) { const G = st.globe; if (!G) return; G.age = clamp(a, 0, 1); G.play = play; syncAge(); }
function globeScene(dt) {
  const G = st.globe, t = G.t, A = G.age || 0, Y = A * 9 - 3, fade = A > 0 ? 1 - smooth(0, 0.05, A) : 1, ember = A > 0 ? 1 - lerpY(-2, 1.5, Y) : 1, g = cam.g, k = 1 - Math.exp(-dt * (st.cinema ? 3 : 9)); g.el = clamp(g.el, -1.45, 1.45); g.dist = clamp(g.dist, st.cinema ? 0.9 : 1.35, 10); for (const n of ['az', 'el', 'dist', 'tx', 'ty', 'tz']) cam[n] += (g[n] - cam[n]) * k;
  let e = eye(); const l = Math.hypot(...e); if (l < 1.12) e = e.map(x => x * 1.12 / l); const T = [cam.tx, cam.ty, cam.tz]; if (st.shake > 0.004 && !reduced) for (let i = 0; i < 3; i++) T[i] += (Math.sin(st.time * 31 + i * 2.1) * 0.6 + Math.sin(st.time * 53 + i * 4.8) * 0.4) * st.shake * 0.008;
  const sun = norm([Math.cos(0.15) * 0.97, 0.24, Math.sin(0.15) * 0.97]), z = [0, 0, 0, 0];
  return { eye: e, target: T, up: [0, 1, 0], fov: cam.fov, time: st.time, sun, key: sun, keyCol: [2.7, 2.6, 2.48], night: 1, amb: [0, 0, 0], exposure: 0.80 * st.exposure, skyI: 0, haze: 0, wind: [0, 0], vent: z, er: z, bolt: z, shock: [0, 0], surge: z, coll: z, brush: z, mouse: [0, 0], rain: 0, pr: z, misc: z, vents: [], bombs: [], after: [A, 0, 0, 0],
    planet: [reduced ? st.flash * 0.5 : st.flash, t, front(t), 0, ...VENT, Math.max(1 - smooth(45, 120, t), 0) * fade, smooth(0, 0.8, t) * (1 - smooth(30, 42, t)) * ember, 0.20 * (1 - Math.exp(-t / 5)), 0.10 + 0.34 * (1 - Math.exp(-t / 10)), smooth(0, 1, t) * (1 - smooth(26, 48, t)) * fade] };
}
const erupt = () => st.globe ? replay() : blast(1.25);

// ------------------------------------------------------------------ camera + sun
function eye() { const c = Math.cos(cam.el); return [cam.tx + Math.cos(cam.az) * c * cam.dist, cam.ty + Math.sin(cam.el) * cam.dist, cam.tz + Math.sin(cam.az) * c * cam.dist]; }
// ------------------------------------------------------------------ standing in the town
const STANDING = 0.0021, held = new Set();
function enterTown(spot = 'pier', user = true) {
  if (st.globe || st.doom?.t > 5.2 || st.defend || !home0()) return; $('#result').hidden = true; const s = SPOTS[spot], at = s.at || eng.town.church.map((x, i) => x - OUT[i] * 0.0068), from = st.town, tall = innerHeight > innerWidth;
  // the first view of the harbour starts on the boats and comes round to the mountain
  st.town = { spot, x: at[0], z: at[1], up: s.up, y: null, look: s.look, yaw: s.look + (!from && !reduced && spot === 'pier' ? 1.25 : 0), pitch: 0.12, gy: s.look, gp: 0.2, fov: tall ? 1.22 : 0.98, gf: tall ? 1.22 : 0.98, free: false, user, at: 0 };
  if (from) { st.town.fov = st.town.gf = from.gf; if (from.free) { st.town.free = true; st.town.gy = st.town.yaw = s.look; st.town.gp = st.town.pitch = 0.22; } } setTool('orbit'); document.body.classList.add('town'); cutView((spot === 'pier' ? eng.swell[2] : spot === 'street' ? eng.swell[3] : 0) || 0); if (st.evac > 0 && st.evacDir > 0) snd.siren(9, [TOWN[0], 0.05, TOWN[1]]); syncTown(); syncStory(); }
function leaveTown() { if (!st.town) return; st.town = null; held.clear(); document.body.classList.remove('town'); cutView(); syncTown(); syncStory(); }
function syncTown() { $('#town').setAttribute('aria-pressed', !!st.town); $$('#tools [data-s]').forEach(b => b.setAttribute('aria-pressed', st.town?.spot === b.dataset.s)); $('#gl').style.cursor = 'grab'; }
function lookFree() { const t = st.town; if (!t.free) { t.free = true; t.user = true; t.gy = t.yaw; t.gp = t.pitch; syncStory(); } return t; }
// feet stay on dry ground or on the pier, and out of the houses
function walk(t, dx, dz) {
  let x = t.x + dx, z = t.z + dz; const H = eng.homes; for (let i = 0; i < H.length; i += 8) { const ex = x - H[i], ez = z - H[i + 1]; if (ex * ex + ez * ez > 0.0009) continue; const c = Math.cos(H[i + 2]), s = Math.sin(H[i + 2]), hx = H[i + 3] + 0.0016, hz = houseSize(H[i + 3], H[i + 6])[2] + 0.0016; let u = ex * c + ez * s, v = -ex * s + ez * c; if (Math.abs(u) < hx && Math.abs(v) < hz) { if (hx - Math.abs(u) < hz - Math.abs(v)) u = Math.sign(u || 1) * hx; else v = Math.sign(v || 1) * hz; x = H[i] + u * c - v * s; z = H[i + 1] + u * s + v * c; } }
  const C = eng.town.church, cx = x - C[0], cz = z - C[1], cd = Math.hypot(cx, cz); if (cd < 0.0064) { x = C[0] + cx / (cd || 1) * 0.0064; z = C[1] + cz / (cd || 1) * 0.0064; }
  if (Math.hypot(x - TOWN[0], z - TOWN[1]) > 0.98 || (pierAt(x, z) === null && eng.groundAt(x, z) < 0.0006)) return false; t.x = x; t.z = z; t.up = 0; t.spot = ''; return true;
}
// how high the water stands round the camera. After a cut in the open it is known two frames later
function waterHere(dt, up, down) { const w = eng.swell[1]; if (w < 0) st.ride = -1; else st.ride = st.ride < 0 ? w : st.ride + (w - st.ride) * (1 - Math.exp(-dt * (w > st.ride ? up : down))); return Math.max(0, st.ride); }
function cutView(w = -1) { const s = eng.swell; eng.histReset = 1; eng.cut++; eng.swell = [s[0], w, s[2], s[3]]; st.ride = w; }
function townCamera(dt) {
  const t = st.town, at = eng.stats?.at, k = 1 - Math.exp(-dt * 10); t.at += dt;
  if (held.size && dt > 0) { const f = (held.has('ArrowUp') || held.has('KeyW') ? 1 : 0) - (held.has('ArrowDown') || held.has('KeyS') ? 1 : 0), r = (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0), y = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0), v = 0.009 * dt * (held.has('Shift') ? 3 : 1); t.gy += y * dt * 1.3; if (f || r) { const c = Math.cos(t.yaw), s = Math.sin(t.yaw); if (t.up) syncTown(); walk(t, (c * f - s * r) * v, 0) ; walk(t, 0, (s * f + c * r) * v); if (t.spot === '') syncTown(); } }
  // left alone, the view follows the column and drops when an avalanche is on its way
  if (!t.free) { const pan = t.at < 7 && !t.user ? 1 : 0, big = { plinian: 0.38, caldera: 0.40, doom: 0.40, vulcan: 0.30 }[st.style] ?? 0.22, sur = st.surgeT > 1.5 && st.surgeT < 26; t.gy = t.look + (reduced ? 0 : Math.sin(t.at * 0.11) * 0.07); t.gp = (sur ? 0.17 : big) + (reduced ? 0 : Math.sin(t.at * 0.17) * 0.012); const e = 1 - Math.exp(-dt * (t.at < 7 ? 0.75 : 0.9)); t.yaw += (t.gy - t.yaw) * e * (t.at < 1.2 ? 0.15 : 1); t.pitch += (t.gp - t.pitch) * e; }
  else { t.yaw += (t.gy - t.yaw) * k; t.pitch += (t.gp - t.pitch) * k; } t.gp = clamp(t.gp, -0.7, 1.35); t.gf = clamp(t.gf, 0.22, 1.35); t.fov += (t.gf - t.fov) * k;
  const deck = pierAt(t.x, t.z); let g = eng.groundAt(t.x, t.z); if (deck !== null) g = Math.max(g, deck); else { if (at && Math.hypot(at.x - t.x, at.z - t.z) < 0.03 && eng.ground) g += Math.max(0, at.ground - eng.groundAt(at.x, at.z)) + at.mud; } const feet = g = Math.max(g, 0.0004); g += STANDING + t.up; if (t.y === null || !dt) t.y = t.y ?? g; t.y += (g - t.y) * k;
  // a tsunami takes you with it, head above water
  const w = waterHere(dt, 22, 5), deep = w - feet; if (deep > 0) t.y = Math.max(t.y, w + (0.004 + deep * 0.12) * smooth(0, 0.006, deep));
  const e = [t.x, t.y, t.z], c = Math.cos(t.pitch), d = [Math.cos(t.yaw) * c, Math.sin(t.pitch), Math.sin(t.yaw) * c]; if (st.shake > 0.004 && !reduced) for (let i = 0; i < 3; i++) d[i] += (Math.sin(st.time * 31 + i * 2.1) * 0.6 + Math.sin(st.time * 53 + i * 4.8) * 0.4) * Math.min(st.shake, 1.2) * 0.010;
  return { e, t: e.map((x, i) => x + d[i]) };
}
// boats put to sea when the big styles start, and come home once it has been quiet for a while
function evacuate(dt) {
  if (!home0()) return; const bad = st.style === 'plinian' || st.style === 'caldera' || st.style === 'doom' || (st.defend && st.homes0 && eng.stats?.homes < st.homes0);
  if (bad || (st.evac > 0 && st.evacDir > 0 && st.calm <= 12)) { if (bad && st.evac <= 0 && st.town) snd.siren(11, [TOWN[0], 0.05, TOWN[1]]); st.evacDir = 1; st.evac = Math.min(420, st.evac + dt * Math.max(0, st.turn)); } else if (st.evac > 0) { st.evacDir = -1; st.evac = Math.max(0, st.evac - dt * 1.4 * Math.max(1, st.evac / 60) * Math.max(0, -st.turn)); if (st.evac === 0) st.evacDir = 1; }
  st.turn += clamp(st.evacDir - st.turn, -dt / 1.5, dt / 1.5);
}
function camera(dt) {
  const g = cam.g, k = 1 - Math.exp(-dt * (st.cinema ? 2 : 9)); g.el = clamp(g.el, -0.32, 1.45); g.dist = clamp(g.dist, 0.7, W().far); for (const n of ['az', 'el', 'dist', 'tx', 'ty', 'tz']) cam[n] += (g[n] - cam[n]) * k;
  let e = eye(); const floor = Math.max(waterHere(dt, 7, 7), eng.heightAt(e[0], e[2])) + (W().id === 1 ? 0.06 : 0.10) + (st.world === 'io' ? 9 * smooth(38, 80, Math.hypot(e[0], e[2])) : 0); if (e[1] < floor) e[1] = floor; /* low over the water, the view lifts over the waves */ const t = [cam.tx, cam.ty, cam.tz];
  if (st.shake > 0.004 && !reduced) { const a = st.shake * 0.011 * Math.min(cam.dist, 9), w = st.time; const n = (s) => Math.sin(w * 31 + s) * 0.6 + Math.sin(w * 53 + s * 2.3) * 0.4; for (let i = 0; i < 3; i++) { t[i] += n(i * 2.1) * a; } }
  return { e, t };
}
function sky() {
  if (W().id > 1) { const k = (W().id === 2 ? ioSky : marsSky)(st.hour); k.exposure *= st.exposure; return k; }
  const a = (st.hour - 6) / 12 * Math.PI, c = Math.cos(a), s = Math.sin(a); const sun = norm([c * 0.80 - s * 0.32, s * 0.85, c * 0.60 + s * 0.42]); const y = sun[1];
  const el = Math.max(y, -0.05), deg = Math.asin(clamp(el, -1, 1)) * 57.3, m = 1 / (Math.max(el, 0) + 0.15 * Math.pow(Math.max(deg, 0) + 3.9, -1.25)); const vis = smooth(-0.035, 0.03, y);
  const col = [5.8e-3, 13.5e-3, 33.1e-3].map(b => Math.exp(-(b * 8 * m * 0.62 + 4.5e-3 * 1.3 * m)) * 4.4 * vis); const night = smooth(-0.03, -0.17, y);
  const moon = norm([-0.40, 0.27, -0.85]); const useMoon = y < -0.055; const mk = smooth(-0.055, -0.16, y) * 0.20;
  const day = smooth(-0.05, 0.45, y), dusk = smooth(-0.2, 0.02, y); const amb = [0, 1, 2].map(i => mix(mix([0.013, 0.0185, 0.034][i], [0.115, 0.125, 0.185][i], dusk), [0.46, 0.58, 0.82][i], day));
  const fire = clamp(st.p.f * 0.5 + st.p.lava * 6 + st.burst * 0.5, 0, 1.2); const exposure = mix(mix(1.95, 1.25, dusk) * (1 - fire * 0.22), 0.62, day) * st.exposure;
  const w = st.wet, dim = 1 - 0.88 * w, grey = amb[0] * 0.3 + amb[1] * 0.5 + amb[2] * 0.2; // storm cloud eats the sun and greys what is left
  return { sun, key: useMoon ? moon : sun, keyCol: (useMoon ? [mk * 0.72, mk * 0.84, mk * 1.1] : col).map(x => x * dim), night, amb: amb.map((x, i) => mix(x, grey * [0.92, 1, 1.08][i], w * 0.8) * (1 - 0.30 * w)), exposure: exposure * (1 + 0.22 * w) * (1 + 1.3 * st.adapt), skyI: 21 };
}

function scene(dt) {
  if (st.globe) return globeScene(dt);
  const T = st.town, c = T ? townCamera(dt) : camera(dt), k = sky(), p = st.p, t = st.time; const b = st.burst, s = st.surge;
  const vents = [[st.vent[0], st.vent[2], (p.lava + b * 0.03) * (st.script?.hit ? 0.3 : 1) * (1 - st.set), st.script?.hit ? 0.24 : 0.11], ...st.fissures.map(f => [f[0], f[1], f[2] * 6.0 * (f[4] ? 1 : 1), f[3]])];
  const sculpt = st.tool !== 'orbit' && ui; const active = sculpt && mouse.sculpt && st.tool !== 'vent' && (!st.defend || st.tool === 'orbit' || st.defend.rock > 0 || st.tool === 'cool');
  const strength = { raise: 0.34, dig: 0.34, lava: 0.42, cool: 1.0 }[st.tool] || 0;
  const dry = 1 - st.bld[2], G = st.plume, tail = G ? 2 * Math.sqrt(2 * G.H0 / (0.42 * W().g * RUSH)) + 4 : 0;
  return { flash: reduced ? st.flash * 0.5 : st.flash, eye: c.e, target: c.t, up: [0, 1, 0], fov: T ? T.fov : cam.fov, near: T ? 0.0009 : 0.02, fall: !!T, time: t, haze: 0.0062 + st.wet * 0.028, ...k,
    wld: [W().id, W().g, W().air, W().id === 1 ? st.grow : st.fall], bld: [...st.bld, st.broken], wav: [...st.wav, W().shore ?? 1e3, st.rough], sea: [st.seaT > 0 ? 1 : 0, 0, (st.push[0] + st.heave[1]) * 6, st.seaR[0]], se2: [st.push[1], st.push[2], 0.020 + 1.6 * smooth(9, 2, st.seaT), st.seaR[1]], iop: G ? [G.H, G.A, G.t, G.H0] : null, io2: G ? [t - G.t < tail ? G.A0 : 0, ...st.pulse, G.t0 ?? -1e4] : null,
    town: [st.evac, T ? 1 : 0, st.wet, st.coast ? 1 : 0], probe: T ? [T.x, T.z] : [TOWN[0], TOWN[1]], lit: [...st.lit, st.turn], mud: st.mudT > 0, wind: st.wind, drift: st.drift, vent: [...st.vent, p.r * (1 + b * 0.35)],
    er: [p.up + b * 2.6, p.ash + b * 0.85, p.heat + b * 0.9, p.burst + b * 5.5], bolt: st.bolt, shock: st.shock, surge: [s * 2.4, 0.46, 1.0, st.surgeDir], coll: st.coll,
    brush: [TOOLS[st.tool], st.brushR, active ? strength : 0, sculpt && mouse.over ? 1 : 0], mouse: [mouse.x, mouse.y], rain: st.wet,
    pr: [(p.f + b * p.fb) * dry, (p.b + b * 0.005) * dry, (p.e + b * (0.005 + 0.02 * p.fb)) * dry, p.v + b * 0.55], misc: [st.defend?.visc ?? st.visc, 1 + st.blanket, st.cool * (1 + 40 * st.set) * (st.defend ? 0.81 : W().id === 2 ? 1.5 : 1) * (eng.q.N < 1024 ? 2.1 : 1), st.clear], vents, bombs: st.bombs.map(x => [...x.p, clamp(1.6 - x.t * 0.30, 0, 1) * 1.1]) };
}

// ------------------------------------------------------------------ defend the town
// vents: [seconds in, x, z, rate, radius]. storm: [start, strength]. ash: how much old ash lies on the slopes
// the half-size grid of the low setting lets lava and mud run faster and further, so there it cools sooner and less of it comes
const LEVELS = [
  { id: 'river', name: 'Slow river', note: 'One vent, high above the town.', t: 90, rock: 90, hour: 16.6, vents: [[1, 1.42, 2.30, 0.050, 0.04]], say: ['A vent has opened above the town'] },
  { id: 'three', name: 'Three fissures', note: 'A new one every 26 seconds.', t: 120, rock: 100, hour: 17.88, vents: [[0, 1.42, 2.30, 0.039, 0.04], [26, 1.78, 2.12, 0.046, 0.04], [52, 1.10, 2.62, 0.053, 0.04]], say: ['Fissure open above the town', 'Second fissure', 'Third fissure'] },
  { id: 'mud', name: 'Mud season', note: 'No lava. Old ash on the slopes, and heavy rain coming.', t: 100, rock: 110, hour: 15.2, ash: 1, storm: [3, 1], feed: 0.055, vents: [], say: [] },
  { id: 'short', name: 'Short notice', note: 'Runny lava, close to the first houses, after dark.', t: 100, rock: 120, hour: 20.4, visc: 1.45, vents: [[3, 1.92, 2.78, 0.040, 0.04], [30, 1.66, 3.02, 0.044, 0.04]], say: ['Fissure at the edge of town', 'Another one, further west'] },
  { id: 'worst', name: 'The worst night', note: 'Fissures first. Then the storm.', t: 150, rock: 150, hour: 18.7, ash: 1, storm: [62, 1], vents: [[1, 1.42, 2.30, 0.044, 0.04], [24, 1.95, 2.35, 0.046, 0.04], [48, 1.15, 2.95, 0.050, 0.04]], say: ['Fissure open above the town', 'Second fissure', 'Third fissure'] },
];
const STARS = [35, 60, 85], stars = p => STARS.filter(x => p >= x).length, starRow = n => `<em>${'★'.repeat(n)}</em>${'☆'.repeat(3 - n)}`;
let level = 0, best = {}; try { best = JSON.parse(localStorage.getItem('volcano.levels')) || {}; const o = +localStorage.getItem('volcano.best'); if (o && best.three === undefined) best.three = o; } catch { /* storage blocked */ }
function openLevels() {
  closeWorlds();  leaveTown(); $('#panel').classList.remove('on'); $('#more').setAttribute('aria-expanded', false); $('#result').hidden = true;
  $('#levels ol').innerHTML = LEVELS.map((L, i) => `<li><button data-l="${i}"><b>${L.name}</b><small>${L.note}</small><span aria-label="${best[L.id] === undefined ? 'Not played' : `${stars(best[L.id])} of 3 stars, best ${best[L.id]} percent`}"><span class="stars" aria-hidden="true">${starRow(stars(best[L.id] ?? 0))}</span>${best[L.id] === undefined ? '' : `Best ${best[L.id]}%`}</span></button></li>`).join('');
  $('#levels').hidden = false; $('#levels').focus();
}
const closeLevels = () => { $('#levels').hidden = true; };
function startDefend(n = level) {
  if (!home0()) return;  level = clamp(n | 0, 0, LEVELS.length - 1); const L = LEVELS[level]; closeLevels(); leaveTown(); if (st.paused) pause(false);
  endDefend(); reset(false); st.story = false; st.cinema = false; setStyle('hawaii', false); st.fissures = []; Object.assign(cam.g, { az: 1.02, el: 0.66, dist: innerWidth < innerHeight ? 6.4 : 4.7, tx: 1.95, ty: 0.15, tz: 3.0 }); st.hour = L.hour; st.hourAuto = false; document.body.classList.add('mission'); if (L.ash) { st.blanket = 1; prewarm(44); st.blanket = 0; }
  st.defend = { t: L.t, rock: L.rock, n: 0, storm: 0, visc: L.visc || 1, L }; setTool('raise'); $('#mission').hidden = false; $('#result').hidden = true; toast(L.vents.length ? 'Wall off Port Ember. Lava follows the slope.' : 'Mud follows the valleys. Turn it away from the town.'); syncStory();
}
function defendStep(dt) {
  const d = st.defend, L = d.L; d.t -= dt; const e = L.t - d.t, f = L.vents[d.n]; if (f && e >= f[0]) { st.fissures.push([f[1], f[2], f[3] * (eng.q.N < 1024 ? 0.66 : 1), f[4], 1]); st.shake = 0.6; snd.explode(0.9, 4, [f[1], 0.3, f[2]], 0.05); toast(L.say[d.n++]); }
  if (L.storm) { if (e > L.storm[0] && !d.rained) { d.rained = true; toast('The storm is here. Watch the valleys.'); } d.storm = L.storm[1] * smooth(L.storm[0], L.storm[0] + 5, e) * smooth(4, 14, d.t); st.blanket = (L.feed || 0) * d.storm * (eng.q.N < 1024 ? 0.65 : 1); }
  if (mouse.sculpt && (st.tool === 'raise' || st.tool === 'dig')) d.rock = Math.max(0, d.rock - dt * 7);
  if (d.t < 14) st.fissures = [];
  const h = eng.stats?.homes ?? st.homes0; if (d.t <= 0 || (h === 0 && st.homes0)) { st.homes0 = Math.max(st.homes0, h, 1); const pct = Math.round(100 * h / st.homes0), s = stars(pct), old = best[L.id]; endDefend(); best[L.id] = Math.max(pct, old ?? 0); try { localStorage.setItem('volcano.levels', JSON.stringify(best)); } catch { /* storage blocked */ }
    $('#r-s').innerHTML = starRow(s); $('#r-s').setAttribute('aria-label', `${s} of 3 stars`); const more = level < LEVELS.length - 1; $('#next').hidden = !more;
    $('#result b').textContent = `${h} of ${st.homes0} homes standing`; $('#result p').textContent = (s === 3 ? 'The harbor sleeps through it.' : s === 2 ? 'Port Ember will rebuild.' : pct > 0 ? 'It found a way around.' : 'The town is buried.') + (old !== undefined && pct > old ? ` New best, up from ${old}%.` : ` Best: ${best[L.id]}%.`) + (s < 3 ? ` Next star at ${STARS[s]}%.` : ''); $('#result').hidden = false; $('#result').focus(); }
}
function endDefend() { if (st.defend) { st.defend = null; st.fissures = []; st.blanket = 0; setTool('orbit'); setStyle('rest', false); } $('#mission').hidden = true; document.body.classList.remove('mission'); }

function reset(keepStory) { const far = !!st.globe; if (st.town && !st.town.user) leaveTown(); $('#result').hidden = true;
  toIsland(); snd.hush(); rock0 = null; eng.resetWorld(W().id); const born = st.world === 'birth'; Object.assign(st, { waves: [], wav: [0, 0], broken: 0, push: [0, 0, 0], seaT: 0, rough: 0, high: 0, ride: 0, heave: [0, 0], shot: 0.5, volley: 0, shouts: [], bld: [0, 0, 0], grow: 0, set: 0, fall: 0, pulse: [-1e4, 0], birth: born ? { t: 0, s: -1, out: 0, jet: 0 } : null, plume: styles().rest.H ? { H: styles().rest.H, A: styles().rest.A, t: st.time - 60, H0: 1, A0: 0 } : null, doom: null, calm: 99, clear: 0.08, since: 0, shock: [0, 0], coll: [0, 0.6, 0, 0], surge: 0, burst: 0, fissures: [], bombs: [], script: null, vent: [0, W().vent, 0], homes0: 0, next: 3, bolt: [0, 3, 0, 0], boltT: 0, evac: 0, evacDir: 1, turn: 1, wet: 0, storm: 0, mudT: 0, lit: [0, 0, 0], litT: 1, blanket: 0, surgeT: 99 }); eng.closePlanet(); if (st.town) st.town.y = null; st.p = { ...(born ? BIRTH[0].p : styles().rest) }; st.style = 'rest'; if (born && st.hourAuto) st.hour = BIRTH[0].shot.hour; syncBirth();
  if (keepStory) { si = 0; sT = 0; st.story = true; st.hour = 16.7; } $$('#scale button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === 'rest')); $('#note').textContent = born ? BIRTH[0].note : W().notes.rest; st.warm = far || st.trip ? 90 : 0; if (!st.warm) prewarm(90);
}
function prewarm(n) { for (let i = 0; i < n; i++) { st.time += 1 / 40; const s = scene(0); s.headless = true; eng.render(s, 1 / 40, true); } }

// ------------------------------------------------------------------ an island is born
const RUSH = 2.0; // the plume on Io flies faster than the lava, so that you need not wait a minute for it
function birthStep(dt) {
  const b = st.birth; b.t += dt; const up = eng.stats?.top > 0.003; if (up && !b.out && b.t > 16) { b.t = Math.max(b.t, 48); b.out = b.t; b.jet = 1.5; blast(1.8, false); splash(0.9); toast('Land. A new island breaks the surface'); }
  // no island yet: hold here until there is one, so the words always match the picture
  if (!b.out && b.t > 47.9) b.t = 47.9; const t = b.t; let s = 0; while (s + 1 < BIRTH.length && t >= BIRTH[s + 1].t) s++;
  if (s !== b.s) { b.s = s; $('#note').textContent = BIRTH[s].note; if (s === 1) { jets(7, 1.0); splash(0.95); st.burst = 0.8; snd.explode(1.3, dist(), undefined, undefined, true); st.shake = 0.5; } if (s === 3) { const r = 0.60; st.fissures = [0.7, 2.6, 4.9].map(a => [Math.cos(a) * r, Math.sin(a) * r, 0.030, 0.035, 0]); st.burst = 0.6; } if (s === 4) st.fissures = []; if (s === 5) toast('Fifty years later'); syncBirth(); }
  st.bld = [t < 9 || t > 116 ? 0 : (t < 48 ? 0.0066 : 0.0135) * (1 - 0.75 * smooth(70, 114, t)) * smooth(9, 18, t), mix(0.20, 0.64, smooth(12, 104, t)), smooth(1, 14, t) * (1 - smooth(108, 124, t))];
  b.jet -= dt; if (s >= 1 && s <= 2 && b.jet <= 0) { const k = s === 1 ? 0.95 : 1.15; const j = rnd(0.75, 1.15); jets(3 + (Math.random() * 5 | 0), k * j); splash(0.60 * j * j); st.burst = Math.max(st.burst, rnd(0.3, 0.7)); st.shake = Math.max(st.shake, 0.18); snd.explode(0.5 * j, dist(), undefined, undefined, t < 60 || Math.random() < 0.4); if (Math.random() < 0.6) snd.explode(rnd(0.25, 0.5), dist(), undefined, dist() * LAG + rnd(0.25, 0.8), true); snd.hiss(0.6, dist()); b.jet = rnd(0.9, 2.6) * (t > 96 ? 1.6 : 1); if (t > 54 && t < 100 && Math.random() < 0.07) collapseColumn(rnd(0.2, 0.35)); }
  // once, a whole flank goes: the avalanche runs out over the sea on the side you are watching from
  if (t > 74 && !b.slide) { b.slide = true; const a = cam.az + 0.75; collapseColumn(0.75); st.surgeDir = a; splash(0.75, a); st.shake = Math.max(st.shake, 0.7); snd.play('rockfall', 1, 0.7, 4); toast('An avalanche hits the sea'); }
  if (s === 0 && t > 6 && Math.random() < dt * 0.5) { st.lit = [rnd(-0.15, 0.15), rnd(-0.15, 0.15), 0.25 + 0.03 * t]; snd.hiss(0.4, dist()); snd.explode(0.15 + 0.012 * t, dist(), undefined, undefined, true); splash(0.08 + 0.010 * t); }
  st.set = smooth(166, 170, t); if (s >= 4) { st.litT = 2; st.lit[2] = 0; } st.grow = smooth(180, 194, t); if (s === 5 && st.hourAuto) { b.h0 ??= st.hour; st.hour = mix(b.h0, reduced ? 33.4 : 129.4, smooth(182, 201, t)); } /* four days flicker past, and it ends on a bright morning */
  $('#b-bar').style.transform = `scaleX(${Math.min(1, t / BORN)})`; if (t >= BORN) { endBirth(); toast('The island is yours. Wake it again, or reshape it'); }
}
function endBirth() { if (!st.birth) return; st.birth = null; st.set = 0; st.bld = [0, 0, 0]; st.fissures = []; st.hour = st.hour % 24; st.style = 'rest'; $('#note').textContent = 'A quiet green island. Pick an eruption to wake it.'; syncBirth(); }
function syncBirth() { const b = st.birth; document.body.classList.toggle('birthing', !!b); if (b) { $('#b-name').textContent = BIRTH[Math.max(0, b.s)].name; $('#b-bar').style.transform = `scaleX(${Math.min(1, b.t / BORN)})`; } }

// ------------------------------------------------------------------ other worlds
function drawScale() { const e = Object.entries(styles()), m = 44 / Math.pow(e.length - 1 || 1, 2); $('#scale').style.setProperty('--n', e.length); $('#scale').innerHTML = e.map(([k, s], i) => `<button data-k="${k}" aria-pressed="${k === st.style}"><i style="height:${Math.min(44, 7 + i * i * (home0() ? 1.15 : m))}px"></i><span>${s.name}</span></button>`).join(''); }
function openWorlds() {
  leaveTown(); $('#panel').classList.remove('on'); $('#more').setAttribute('aria-expanded', false); $('#result').hidden = true; closeLevels();
  $('#worlds ol').innerHTML = Object.entries(WORLDS).map(([k, w]) => `<li><button data-w="${k}"><b>${w.name}</b><small>${w.about}</small>${k === st.world ? '<span>You are here</span>' : ''}</button></li>`).join(''); $('#worlds').hidden = false; $('#worlds').focus();
}
const closeWorlds = () => { $('#worlds').hidden = true; };
// behind a dark screen the ground is remade and the air gets a head start, a little each frame
async function travel(id, story = false) {
  closeWorlds(); if (st.trip || !WORLDS[id]) return; if (id === st.world && !story) { return; }
  st.trip = true; if (st.paused) pause(false); const veil = $('#veil'); veil.classList.add('on'); await new Promise(r => setTimeout(r, reduced ? 30 : 420));
  if (WORLDS[id].id && !eng.hasWorlds) { await eng.worldsReady; if (!eng.hasWorlds) { st.trip = false; veil.classList.remove('on'); toast('That world could not load'); return; } }
  endDefend(); leaveTown(); setTool('orbit'); if (st.globe) toIsland(); st.world = id; st.story = false; if (!home0()) { st.rain = 0; $('#rain').value = 0; $('#rain-v').textContent = 'Off'; } st.hourAuto = true; snd.setAir(W().air); const w = W(); for (const n of ['io', 'mars', 'birth']) document.body.classList.toggle('w-' + n, id === n); document.body.classList.toggle('away', !home0());
  $('#read h1').textContent = home0() ? 'Volcano' : w.name; $('#reset').textContent = home0() ? 'Restore the island' : id === 'birth' ? 'Start again from open sea' : 'Restore this world'; reset(story); drawScale(); farRows(); st.trip = true;
  const s = home0() ? STORY[0][2] : id === 'birth' ? BIRTH[0].shot : w.shots.rest, tall = innerWidth < innerHeight ? 1.45 : 1; cam.g = { ...cam.g, az: s.az, el: s.el, dist: Math.min(s.dist * tall, w.far), tx: 0, ty: s.ty, tz: 0 }; Object.assign(cam, cam.g, { g: cam.g }); if (s.hour !== undefined) st.hour = s.hour; st.cinema = !reduced; cam.fov = w.fov || 0.62; eng.histReset = 1; syncStory();
}
function arrive() { st.trip = false; eng.histReset = 1; $('#veil').classList.remove('on'); toast(W().hello); if (!st.story) return; sT = 0; }
function farRows() { if (home0()) return; const r = W().rows || ['Height', 'Molten lava', 'New land', 'Age']; r.forEach((n, i) => { $(`#w${i + 1}-t`).textContent = n; $(`#w${i + 1}`).textContent = '–'; }); if (W().g !== 1) $('#w4').textContent = W().g.toFixed(2) + ' g'; }
let rock0 = null; // the lake that was there before you came is not new rock
function farHud(s) {
  const id = st.world, top = s.top + (W().base || 0), n = x => Math.round(x).toLocaleString('en-US'); $('#w2').textContent = (s.lava * 1000).toFixed(1) + ' M m³';
  if (id === 'birth') { const h = s.top > 0.0005 ? s.top : Math.min(0, eng.heightAt(0.01, 0.01)); $('#w1').textContent = h >= 0 ? n(h * 1000) + ' m' : n(-h * 1000) + ' m deep'; $('#w3').textContent = n(s.land * 100) + ' ha'; const b = st.birth, wv = b && b.s < 3; $('#w2-t').textContent = wv ? 'Highest wave' : 'Molten lava'; if (wv) $('#w2').textContent = n(st.high * 1000) + ' m'; const a = b?.out ? b.t - b.out : -1; $('#w4').textContent = !b || b.s === 5 ? '50 years' : a < 0 ? 'Not born' : `${a / 60 | 0} min ${String(Math.floor(a % 60)).padStart(2, '0')} s`; return; }
  const G = st.plume, g = 0.42 * W().g * RUSH; $('#w1').textContent = G ? n(Math.min(G.H, Math.max(0, Math.sqrt(2 * g * G.H) * Math.min(st.time - G.t, Math.sqrt(2 * G.H / g)) - g / 2 * Math.min(st.time - G.t, Math.sqrt(2 * G.H / g)) ** 2))) + ' km' : n(top * 1000) + ' m'; $('#w3').textContent = Math.max(0, s.rock - (rock0 ??= s.rock)).toFixed(2) + ' km²';
}

// ------------------------------------------------------------------ interface
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); }
function setTool(k) { st.tool = k; $$('#tools button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === k)); $('#gl').style.cursor = k === 'orbit' ? 'grab' : 'crosshair'; if (k !== 'orbit') { leaveTown(); st.cinema = false; syncStory(); } }
function pause(v = !st.paused) { st.paused = v; $('#pause').setAttribute('aria-pressed', v); $('#pause').textContent = v ? 'Resume' : 'Pause'; }
// with the controls away there is only the eruption. A tap brings them back, and the screen is asked not to dim meanwhile
let wake = null, quietT; function hideUI(v = ui) {
  if (v) { closeLevels(); closeWorlds(); } ui = !v; document.body.classList.toggle('bare', v); document.body.classList.remove('quiet'); clearTimeout(quietT); if (v) quietT = setTimeout(() => document.body.classList.add('quiet'), 2600);
  if (v) keepAwake(); else { wake?.release().catch(() => {}); wake = null; }
}
function keepAwake() { navigator.wakeLock?.request('screen').then(w => { if (ui) w.release().catch(() => {}); else wake = w; }, () => {}); }
function photo() { const s = scene(0); eng.render(s, 0, false); eng.canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `volcano-${st.style}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); toast('Photo saved'); }

const seis = { c: null, x: 0, v: 0 };
function seismo(dt) {
  const c = seis.c ||= $('#seis').getContext('2d'), W = c.canvas.width, H = c.canvas.height; const n = Math.max(1, Math.round(dt * 90)); c.lineWidth = 1.4;
  for (let i = 0; i < n; i++) { const amp = st.paused ? 0.01 : st.tremor * 0.30 + st.shake * 0.9; const y = clamp((rnd(-1, 1) * 0.6 + Math.sin(st.time * 40 + i * 2.1) * 0.5) * amp, -0.98, 0.98); const x = seis.x; c.clearRect(x + 1, 0, 14, H); c.strokeStyle = amp > 0.55 ? '#ff9a5c' : '#e6d27a'; c.beginPath(); c.moveTo(x, H / 2 + seis.v * H / 2); c.lineTo(x + 1, H / 2 + y * H / 2); c.stroke(); seis.v = y; seis.x = x + 1; if (seis.x >= W) { seis.x = 0; c.clearRect(0, 0, 14, H); } }
}
let hudT = 0, land0 = 0;
function hud(dt) {
  seismo(dt); hudT -= dt; if (hudT > 0) return; hudT = 0.25; $('#fps').textContent = `${eng.q === TIERS.low ? 'Low' : eng.tierName[0].toUpperCase() + eng.tierName.slice(1)}, ${Math.round(fps)} fps`;
  if (st.globe) { const p = eng.pstats || { lost: 0, ash: 0, city: 1 }, m = Math.round(st.globe.t * 5.2), pc = x => Math.round(x * 100) + '%'; $('#g-lost').textContent = pc(p.lost); $('#g-lost').classList.toggle('bad', p.lost > 0.01); $('#g-ash').textContent = pc(p.ash); $('#g-city').textContent = pc(p.city); if (st.globe.age > 0) { const Y = st.globe.age * 9 - 3, veil = smooth(-2.8, -1.8, Y) * (1 - smooth(0.2, 1.3, Y)); $('#g-sun').textContent = pc(1 - 0.94 * veil); $('#g-ice').textContent = pc(p.ice || 0); $('#g-green').textContent = pc(p.green || 0); } $('#g-front').textContent = Math.round(front(st.globe.t) * 637.1) * 10 + ' km'; $('#g-time').textContent = `${m / 60 | 0} h ${String(m % 60).padStart(2, '0')} min`; return; }
  const s = eng.stats; if (!s) return; if (!home0()) farHud(s);
  if (!st.homes0) { st.homes0 = s.homes; land0 = s.land; } const dl = (s.land - land0) * 100;
  $('#h-top').textContent = Math.round(s.top * 1000).toLocaleString('en-US') + ' m'; $('#h-lava').textContent = (s.lava * 1000).toFixed(1) + ' M m³'; $('#h-land').textContent = (dl >= 0 ? '+' : '−') + Math.abs(dl).toFixed(1) + ' ha'; $('#h-home').textContent = `${s.homes} / ${st.homes0}`; $('#h-home').classList.toggle('bad', s.homes < st.homes0);
  if (st.defend) { $('#m-time').textContent = Math.ceil(st.defend.t) + ' s'; $('#m-rock').style.width = 100 * st.defend.rock / st.defend.L.rock + '%'; $('#m-home').textContent = `${s.homes} / ${st.homes0}`; }
  if (document.activeElement !== $('#hour')) $('#hour').value = st.hour % 24; $('#hour-v').textContent = `${String(Math.floor(st.hour) % 24).padStart(2, '0')}:${String(Math.floor(st.hour % 1 * 60)).padStart(2, '0')}`;
}

function bindUI() {
  const cv = $('#gl'); let pinch = 0, moved = 0;
  drawScale();
  $('#scale').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setStyle(b.dataset.k); }); $('#tools').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) enterTown(b.dataset.s, true); else setTool(b.dataset.t); });
  $('#erupt').onclick = erupt; $('#pause').onclick = () => pause(); $('#photo').onclick = photo; $('#reset').onclick = () => { endDefend(); st.story = false; reset(false); syncStory(); toast(home0() ? 'Island restored' : st.birth ? 'Open sea again' : 'Back to how it was'); }; $('#defend').onclick = openLevels; $('#worlds-b').onclick = openWorlds; $('#w-close').onclick = closeWorlds; $('#worlds').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) travel(b.dataset.w); }); $('#b-again').onclick = () => { reset(false); st.cinema = !reduced; syncStory(); }; $('#hide').onclick = () => hideUI(true); $('#again').onclick = () => startDefend(level); $('#next').onclick = () => startDefend(level + 1); $('#l-close').onclick = closeLevels; $('#levels').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) startDefend(+b.dataset.l); });
  $('#town').onclick = () => { if (st.town) leaveTown(); else enterTown('pier'); }; $('#coast').onchange = e => { st.coast = e.target.checked; }; $('#age').oninput = e => setAge(+e.target.value); $('#age-play').onclick = () => { const G = st.globe; if (G) setAge(G.age >= 1 ? 0.001 : G.age, !G.play); if (st.paused) pause(false); }; $('#done').onclick = () => { $('#result').hidden = true; };
  $('#cinema').onclick = () => { if (st.town) { const t = st.town; if (t.free) { t.free = false; t.at = Math.max(t.at, 8); t.look = t.yaw + ((Math.atan2(-t.z, -t.x) - t.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; } else lookFree(); syncStory(); return; } st.cinema = !st.cinema; if (st.cinema) setTool('orbit'); syncStory(); }; $('#story').onclick = () => { if (!home0()) { travel('ember', true); return; } endDefend(); st.hourAuto = true; reset(true); st.cinema = !reduced; syncStory(); };
  $('#sound').onclick = () => { const v = !snd.on; snd.start(); snd.toggle(v); $('#sound').setAttribute('aria-pressed', v); };
  $('#more').onclick = () => { const o = $('#panel').classList.toggle('on'); $('#more').setAttribute('aria-expanded', o); };
  $('#hour').oninput = e => { st.hour = +e.target.value; st.hourAuto = false; }; $('#speed').oninput = e => { st.speed = +e.target.value; $('#speed-v').textContent = st.speed.toFixed(2).replace(/0$/, '') + '×'; };
  $('#wind').oninput = e => { const v = +e.target.value; st.wind = [v, -Math.abs(v) * 0.22]; $('#wind-v').textContent = Math.round(Math.abs(v) * 60) + ' km/h'; }; $('#visc').oninput = e => { st.visc = +e.target.value; $('#visc-v').textContent = st.visc < 0.7 ? 'Sticky' : st.visc > 1.4 ? 'Runny' : 'Normal'; };
  $('#rain').oninput = e => { st.rain = +e.target.value; $('#rain-v').textContent = st.rain ? Math.round(st.rain * 100) + '%' : 'Off'; }; $('#size').oninput = e => { st.brushR = +e.target.value; $('#size-v').textContent = Math.round(st.brushR * 1000) + ' m'; };
  $('#quality').value = eng.tierName; $('#quality').onchange = e => { const u = new URL(location.href); u.searchParams.set('q', e.target.value); location.href = u; };
  const pos = e => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); pos(e); mouse.over = true; moved = 0; mouse.sculpt = ui && st.tool !== 'orbit' && e.button === 0 && ptr.size === 1; if (ptr.size === 2) mouse.sculpt = false; if (mouse.sculpt && st.story) { st.story = false; syncStory(); } cv.style.cursor = st.tool === 'orbit' ? 'grabbing' : 'crosshair'; });
  cv.addEventListener('pointermove', e => { pos(e); mouse.over = true; const o = ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (mouse.sculpt) return;
    if (st.town) { if (moved <= 4) return; const t = lookFree(), s = t.fov / innerHeight * 1.15; if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) t.gf *= pinch / d; pinch = d; } else { t.gy -= dx * s; t.gp += dy * s; } return; } if (moved > 4 && st.cinema) { st.cinema = false; cam.g = { ...cam.g, ...{ az: cam.az, el: cam.el, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz } }; syncStory(); }
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.g.dist *= pinch / d; pinch = d; cam.g.az += dx * 0.002; cam.g.el += dy * 0.002; }
    else if ((e.shiftKey || e.buttons === 4) && !st.globe) { const s = cam.dist * 0.0011, r = [Math.sin(cam.az), -Math.cos(cam.az)]; cam.g.tx = clamp(cam.g.tx - r[0] * dx * s, -6, 6); cam.g.tz = clamp(cam.g.tz - r[1] * dx * s, -6, 6); cam.g.ty = clamp(cam.g.ty + dy * s, 0, st.world === 'io' ? 20 : 7); }
    else { cam.g.az += dx * 0.005; cam.g.el += dy * 0.004; } });
  const up = e => { if (ptr.has(e.pointerId) && moved < 6 && e.type === 'pointerup' && e.button === 0) { if (!ui && (e.pointerType !== 'mouse' || innerWidth <= 820)) setTimeout(() => hideUI(false), 80); /* a moment later, so the same tap cannot press what appears */ else if (ui && st.tool === 'vent') eng.wantPick = a => { if (a[3] > 0 && a[1] > 0.01) { st.fissures = [...st.fissures.slice(-5), [a[0], a[2], 0.034, 0.045, 1]]; st.shake = 0.5; snd.play('rockfall', 0.8, 1, 3); toast('New vent open'); } else toast('Pick a spot on land'); }; } ptr.delete(e.pointerId); pinch = 0; mouse.sculpt = false; if (e.pointerType === 'touch') mouse.over = false; cv.style.cursor = st.tool === 'orbit' ? 'grab' : 'crosshair'; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { mouse.over = false; }); cv.addEventListener('dblclick', () => { if (st.tool === 'orbit') erupt(); }); cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); if (performance.now() - cutT < 1500) return; if (st.town) { st.town.gf *= Math.exp(e.deltaY * 0.0008); return; } if (st.cinema) { st.cinema = false; Object.assign(cam.g, { az: cam.az, el: cam.el, dist: cam.dist, ty: cam.ty }); syncStory(); } cam.g.dist *= Math.exp(e.deltaY * 0.0011); }, { passive: false });
  addEventListener('keydown', e => { if (e.target.matches('select') && e.code !== 'Escape' || e.metaKey || e.ctrlKey || e.altKey || !started || st.trip) return; const n = +e.key; if (st.town && /^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code) && !(e.target.matches('input') && e.code.startsWith('Arrow'))) { e.preventDefault(); lookFree(); held.add(e.code); if (e.shiftKey) held.add('Shift'); return; } if ((!$('#levels').hidden || !$('#worlds').hidden) && e.code !== 'Escape') return;
    if (n >= 1 && n <= 7) { const k = Object.keys(styles())[n - 1]; if (k && !st.birth) setStyle(k); } else if (e.code === 'Space') { if (e.target.matches('button,input[type=checkbox]')) return; e.preventDefault(); pause(); } else if (e.code === 'KeyE') erupt(); else if (e.code === 'KeyH') hideUI(); else if (e.code === 'KeyT') { if (!st.globe && !st.defend && home0()) $('#town').click(); } else if (e.code === 'KeyC') $('#cinema').click(); else if (e.code === 'KeyM') $('#sound').click(); else if (e.code === 'KeyP') photo(); else if (e.code === 'KeyR') $('#reset').click(); else if (/^Arrow/.test(e.code) && !e.target.matches('input') || '+=-'.includes(e.key)) {
      e.preventDefault(); const g = cam.g; if (st.cinema) { st.cinema = false; for (const n of ['az', 'el', 'dist', 'tx', 'ty', 'tz']) g[n] = cam[n]; syncStory(); }
      if (e.code === 'ArrowLeft') g.az -= 0.12; else if (e.code === 'ArrowRight') g.az += 0.12; else if (e.code === 'ArrowUp') g.el += 0.08; else if (e.code === 'ArrowDown') g.el -= 0.08; else g.dist *= e.key === '-' ? 1.12 : 0.89;
    } else if (e.code === 'Escape') { if (!$('#levels').hidden) { closeLevels(); return; } if (!$('#worlds').hidden) { closeWorlds(); return; } $('#result').hidden = true; if (!ui) hideUI(false); else if (st.town) leaveTown(); setTool('orbit'); } });
  addEventListener('keyup', e => { held.delete(e.code); if (e.key === 'Shift') held.delete('Shift'); }); addEventListener('blur', () => held.clear());
  addEventListener('resize', () => eng.resize(innerWidth, innerHeight)); $('#bare').onclick = () => hideUI(); $('#unbare').onclick = () => hideUI(false);
  addEventListener('click', e => { if (e.detail > 0) e.target.closest?.('button,input[type=checkbox]')?.blur(); }); // keep shortcuts working after a mouse click
  document.addEventListener('visibilitychange', () => { if (!snd.ac) return; if (document.hidden) snd.ac.suspend(); else if (started && !eng.dead) snd.ac.resume(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && !ui) keepAwake(); });
}

// ------------------------------------------------------------------ loop with adaptive resolution
let slow = 0, fast = 0, stall = 0, cap = false; // cap: the browser itself limits us to about 30 fps
function adapt(ms) {
  fps += (1000 / Math.max(ms, 1) - fps) * 0.05; if (document.hidden) { stall = 0; return; }
  if (ms > 250) { fast = 0; if (++stall < 3) return; slow += 14; } else { stall = 0; if (ms > (cap ? 42 : 27)) { slow++; fast = 0; } else { slow = Math.max(0, slow - 1); if (ms < 17.5 && ++fast > 240) cap = false; } }
  if (slow > 40) { slow = 0; if (eng.scale > 0.5) { eng.scale = Math.max(0.5, eng.scale * 0.86); eng.resize(innerWidth, innerHeight); } else if (!cap && fps > 27 && !st.doom && !st.globe) { cap = true; eng.scale = 1; eng.resize(innerWidth, innerHeight); } } else if (fast > 900 && eng.scale < 1 && !st.doom && !st.globe) { eng.scale = Math.min(1, eng.scale * 1.08); fast = 0; eng.resize(innerWidth, innerHeight); }
}
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (eng.dead) return; adapt(ms); tick(clamp(ms / 1000, 1 / 240, 1 / 30));
}
function tick(real) {
  // back from orbit, the island's head start is spread over the fading flash
  if (st.warm > 0 && !st.globe) { prewarm(2); st.warm -= 2; if (st.warm <= 0 && st.trip) arrive(); }
  const dt = st.paused ? 0 : real * st.speed; if (dt) { if (st.globe) globeStep(dt); else { story(dt); step(dt); } } else if (!st.globe && !(st.doom && st.doom.t > 5.9)) st.flash *= Math.exp(-real * 1.6); { const s = scene(real); eng.render(s, dt, dt > 0); snd.hear(s.eye, s.target, st.globe ? [0, 0, 0] : st.vent); } hud(real);
  snd.update({ dist: dist(), power: st.globe ? 0.42 * (1 - smooth(10, 42, st.globe.t)) + 0.05 : clamp(st.p.up / 4.6 + st.burst * 0.35, 0, 1.2), fountain: st.globe ? 0 : st.p.f, rain: st.globe ? 0 : st.wet, swell: st.globe ? 0 : st.rough + 14 * Math.max(0, eng.swell[1]), shore: !!st.town, dry: W().id > 1, tremor: Math.min(st.globe ? 0.55 : 1.2, st.tremor), paused: st.paused });
}
function classic(why) { console.warn('[volcano]', why); snd.ac?.suspend(); document.body.classList.remove('live', 'bare'); $('#boot').classList.remove('gone'); $('#boot').classList.add('fail'); $('#boot-msg').textContent = why === 'nogpu' ? 'The new eruption runs on WebGPU, which this browser does not offer yet. The earlier version still runs here.' : 'The graphics device stopped responding. Reload to try again, or open the earlier version.'; $('#go').hidden = true; $('#old').hidden = false; }

async function boot() {
  try { eng = await Engine.create($('#gl'), qs.get('q'), p => { $('#bar i').style.transform = `scaleX(${p})`; }); }
  catch (e) { classic(e.message === 'nogpu' ? 'nogpu' : e.stack); if (QA) window.__err = e.message; return; }
  eng.onlost = () => classic('lost'); eng.resize(innerWidth, innerHeight); bindUI(); syncStory(); prewarm(160);
  const go = () => { if (started) return; started = true; $('#boot').classList.add('gone'); document.body.classList.add('live'); snd.start(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)); st.story = true; sT = 0; const w = qs.get('world'); if (WORLDS[w] && w !== 'ember') travel(w); };
  $('#go').onclick = go; $('#go').disabled = false; $('#go').textContent = 'Wake it'; $('#bar').style.visibility = 'hidden'; if (qs.has('go')) go();
  if (QA) window.__v = { toOrbit, replay, setAge, enterTown, leaveTown, openLevels, openWorlds, travel, WORLDS, BIRTH, snd, LEVELS, eng, st, cam, tick, setStyle, blast, reset, startDefend, lightning, collapseColumn, hideUI, setTool, mouse, si: i => { si = i; sT = 0; }, run(n, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt); return eng.device.queue.onSubmittedWorkDone(); } };
  if (!qs.has('manual')) requestAnimationFrame(t => { last = t; frame(t); });
}
boot();
