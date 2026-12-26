import { Engine, TIERS, TOWN } from './engine.js';
import { Sound } from './audio.js';
import { clamp, mix, smooth, norm, cross, sub } from './gpu.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const qs = new URLSearchParams(location.search), QA = qs.has('qa');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);

// ------------------------------------------------------------------ eruption styles
// up = jet speed, ash/heat = plume load, burst = gas expansion, f/b/e = fountain, bomb, ember rates
const STYLES = {
  rest:     { name: 'Resting',      vei: '0', up: 0.55, ash: 0.10, heat: 0.45, burst: 0.0, r: 0.13, f: 0.00, b: 0.00, e: 0.0,   v: 0.35, lava: 0.005, bolt: 0.00, tremor: 0.10 },
  hawaii:   { name: 'Hawaiian',     vei: '1', up: 1.10, ash: 0.13, heat: 0.95, burst: 0.0, r: 0.15, f: 0.55, b: 0.00, e: 0.015, v: 0.92, lava: 0.050, bolt: 0.00, tremor: 0.42 },
  stromb:   { name: 'Strombolian',  vei: '2', up: 0.95, ash: 0.42, heat: 0.75, burst: 0.2, r: 0.15, f: 0.04, b: 0.00, e: 0.012, v: 0.75, lava: 0.022, bolt: 0.00, tremor: 0.35 },
  vulcan:   { name: 'Vulcanian',    vei: '3', up: 1.25, ash: 0.95, heat: 1.15, burst: 0.8, r: 0.20, f: 0.02, b: 0.00, e: 0.015, v: 1.05, lava: 0.016, bolt: 0.12, tremor: 0.50 },
  plinian:  { name: 'Plinian',      vei: '5', up: 2.50, ash: 1.95, heat: 2.35, burst: 3.8, r: 0.39, f: 0.04, b: 0.0012, e: 0.004, v: 1.25, lava: 0.028, bolt: 0.85, tremor: 0.80 },
  caldera:  { name: 'Caldera',      vei: '7', up: 3.10, ash: 2.00, heat: 2.60, burst: 5.0, r: 0.46, f: 0.03, b: 0.0010, e: 0.006, v: 1.55, lava: 0.060, bolt: 1.70, tremor: 1.00 },
};
const NOTES = {
  rest: 'Gas and steam. The lake in the crater stays molten.', hawaii: 'Runny basalt. Fire fountains feed rivers that build new land.', stromb: 'Gas slugs burst every few seconds.',
  vulcan: 'A plugged vent fails in single cannon shots.', plinian: 'A column climbs until the air stops lifting it. Then it can fall.', caldera: 'The chamber empties and the summit drops into it.',
};
const TOOLS = { orbit: -1, raise: 0, dig: 1, lava: 2, cool: 3, vent: 4 };

const st = {
  time: 0, speed: 1, paused: false, style: 'rest', p: { ...STYLES.rest }, hour: 16.7, hourAuto: true, wind: [0.42, -0.10], rain: 0,
  shock: [0, 0], coll: [0, 0.6, 0, 0], surge: 0, surgeDir: 1, kick: 0, burst: 0, bolt: [0, 3, 0, 0], boltT: 0, fissures: [], bombs: [], shake: 0, tremor: 0.1,
  tool: 'orbit', brushR: 0.24, story: true, cinema: !reduced, script: null, defend: null, visc: 1, cool: 1, homes0: 0, next: 0, exposure: 1, clear: 0, vent: [0, 2.0, 0],
};
const cam = { az: 1.42, el: 0.10, dist: 10.5, tx: 0, ty: 1.55, tz: 0, fov: 0.62, g: null }; cam.g = { ...cam };
const mouse = { x: 0.5, y: 0.5, down: false, sculpt: false, over: false };
let eng, snd = new Sound(), started = false, last = 0, fps = 60, acc = 0, ui = true;

// ------------------------------------------------------------------ events
const dist = () => Math.hypot(...sub(eye(), st.vent));
function blast(k = 1) {
  st.shock = [0.12, Math.min(1.5, 0.75 * k)]; st.kick = Math.max(st.kick, k); st.shake = Math.max(st.shake, 0.7 * k); st.burst = Math.max(st.burst, k); st.tremor = 1.4;
  snd.play('blast', 0.9 * k, 1.05 - 0.22 * Math.min(k, 2), dist()); if (k > 0.8) snd.play('rockfall', 0.5, 0.9, dist() + 3);
  for (let i = 0; i < Math.round(5 + 6 * k); i++) launchBomb(k);
}
function launchBomb(k) {
  if (st.bombs.length >= 16) st.bombs.shift(); const a = rnd(0, 6.283), sp = rnd(0.75, 1.45) * (0.75 + 0.3 * k), out = rnd(0.15, 0.62);
  st.bombs.push({ p: [st.vent[0], st.vent[1] + 0.1, st.vent[2]], v: [Math.cos(a) * sp * out, sp, Math.sin(a) * sp * out], t: 0 });
}
function collapseColumn(k = 1) { st.surge = Math.max(st.surge, k); st.surgeDir = rnd(0, 6.283); snd.play('surge', 0.9, 0.8, dist()); }
function lightning() {
  const h = rnd(0.5, 1.2 + st.p.up * 1.0), w = st.wind, v = st.vent; const spread = 0.18 + h * 0.16;
  const a = [v[0] + w[0] * h * 0.42 + rnd(-spread, spread), v[1] + h, v[2] + w[1] * h * 0.42 + rnd(-spread, spread)];
  const cloud = Math.random() < 0.7, b = cloud ? [a[0] + rnd(-1, 1) * 0.9, a[1] + rnd(-0.8, 0.7), a[2] + rnd(-1, 1) * 0.9] : [v[0] + rnd(-0.6, 0.6), v[1] + 0.02, v[2] + rnd(-0.6, 0.6)];
  const seg = []; const grow = (p, q, width, br, depth) => {
    let pts = [p, q], amp = Math.hypot(...sub(q, p)) * 0.17; for (let i = 0; i < 5; i++) { const n = [pts[0]]; for (let j = 1; j < pts.length; j++) { const m = pts[j - 1].map((x, k) => (x + pts[j][k]) / 2 + rnd(-amp, amp)); n.push(m, pts[j]); } pts = n; amp *= 0.53; }
    for (let j = 1; j < pts.length && seg.length < 3900; j++) { seg.push(...pts[j - 1], width, ...pts[j], br); if (depth < 2 && Math.random() < 0.10) { const d = sub(pts[j], pts[j - 1]).map(x => x * rnd(6, 13) + rnd(-0.22, 0.22)); grow(pts[j], pts[j].map((x, k) => x + d[k]), width * 0.55, br * 0.5, depth + 1); } }
  }; grow(a, b, 1, 1, 0);
  eng.setBolt(seg.slice(0, 4096)); st.bolt = [...a.map((x, i) => (x + b[i]) / 2), 0]; st.boltT = 0.42; st.boltK = rnd(0.7, 1.5);
  if (Math.random() < 0.65) snd.play('thunder', 0.5 * st.boltK, rnd(0.75, 1.25), dist());
}
function setStyle(k, user = true) {
  if (user) { st.story = false; endDefend(); }
  if (k === 'caldera') { st.script = { t: st.story ? -3.5 : 0, hit: false }; toast('The chamber is emptying'); } else { st.script = null; }
  st.style = k; st.next = 0.4; if (k === 'hawaii') st.fissures = [[0.50, 0.78, 0.030, 0.045, 0], [0.62, 1.00, 0.030, 0.04, 0]]; else if (k !== 'plinian') st.fissures = st.fissures.filter(f => f[4]);
  if (k === 'plinian') { blast(1.1); st.next = 16; } $$('#scale button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#note').textContent = NOTES[k]; syncStory();
}

// ------------------------------------------------------------------ self-running story: afternoon, one long night, and a sunrise nobody sleeps through
const STORY = [
  ['rest', 9, { hour: 16.7, az: 1.42, el: 0.055, dist: 11.5, ty: 1.35 }], ['stromb', 20, { hour: 17.72, az: 1.12, el: 0.16, dist: 7.2, ty: 1.7 }], ['hawaii', 34, { hour: 18.3, az: 0.98, el: 0.23, dist: 6.4, ty: 1.4 }],
  ['vulcan', 24, { hour: 18.62, az: 1.75, el: 0.09, dist: 11.8, ty: 2.0 }], ['plinian', 44, { hour: 19.3, az: 1.28, el: 0.05, dist: 15.5, ty: 2.75 }], ['caldera', 60, { hour: 30.28, az: 1.55, el: 0.13, dist: 15.5, ty: 2.1 }], ['rest', 22, { hour: 32.2, az: 0.9, el: 0.36, dist: 9.0, ty: 0.9 }],
];
let si = 0, sT = 0;
function story(dt) {
  if (st.story && started) { sT += dt; if (sT > STORY[si][1]) { sT = 0; si++; if (si >= STORY.length) { si = 0; reset(true); return; } setStyle(STORY[si][0], false); } }
  if (st.cinema) { const s = STORY[st.story ? si : Math.max(0, STORY.findIndex(x => x[0] === st.style))][2], t = st.time; const g = cam.g, k = 1 - Math.exp(-dt * 0.42); const portrait = innerWidth < innerHeight ? 1.45 : 1;
    g.az += (s.az + Math.sin(t * 0.045) * 0.34 - g.az) * k; g.el += (s.el + Math.sin(t * 0.07 + 1) * 0.028 - g.el) * k; g.dist += (s.dist * portrait - g.dist) * k; g.tx += (0 - g.tx) * k; g.ty += (s.ty - g.ty) * k; g.tz += (0 - g.tz) * k; }
  if (st.hourAuto && started && st.story) { const d = STORY[si][2].hour - st.hour; st.hour += clamp(d * (1 - Math.exp(-dt * 0.42)), -3.0 * dt, 3.0 * dt); }
}
function syncStory() { $('#cinema').setAttribute('aria-pressed', st.cinema); $('#story').hidden = st.story; }

// ------------------------------------------------------------------ simulation step
function step(dt) {
  st.time += dt; const T = STYLES[st.style], p = st.p, k = 1 - Math.exp(-dt * 1.1);
  for (const n in T) if (typeof T[n] === 'number') p[n] += (T[n] - p[n]) * k;
  st.next -= dt;
  if (st.next <= 0) {
    if (st.style === 'stromb') { st.burst = Math.max(st.burst, rnd(0.45, 0.8)); st.shake = Math.max(st.shake, 0.12); st.tremor = 0.9; if (Math.random() < 0.4) launchBomb(0.5); snd.play('blast', 0.35, rnd(1.25, 1.6), dist()); st.next = rnd(1.8, 4.6); }
    else if (st.style === 'vulcan') { blast(rnd(0.9, 1.35)); st.next = rnd(6.5, 10); }
    else if (st.style === 'plinian') { collapseColumn(rnd(0.7, 1)); st.shake = Math.max(st.shake, 0.3); st.next = rnd(15, 22); }
    else st.next = 3;
  }
  if (st.script) { const s = st.script; s.t += dt; st.coll[0] = 0;
    if (s.t < 5) { st.tremor = 0.4 + Math.max(0, s.t) * 0.2; st.shake = Math.max(st.shake, s.t * 0.05); }
    else if (!s.hit) { s.hit = true; blast(2.3); collapseColumn(1.25); st.coll[1] = 0.55; st.coll[2] = 3.5; st.coll[3] = 1; }
    if (s.hit && s.t < 20) { st.coll[0] = 0.20; st.coll[1] = mix(0.55, 1.18, smooth(5, 17, s.t)); st.shake = Math.max(st.shake, 0.22); if (s.t > 10 && !s.b) { s.b = 1; blast(1.5); collapseColumn(0.5); } }
    if (s.t > 42 && !st.story) setStyle('rest', false);
  } else st.coll[0] = 0;
  if (eng.stats) st.vent[1] += (clamp(eng.heightAt(0.01, 0.01), 0.3, 2.6) - st.vent[1]) * Math.min(1, dt * 1.5);
  if (st.coll[3] > 0) { st.coll[2] += dt * 0.95; st.coll[3] = Math.max(0, st.coll[3] - dt * 0.055); }
  if (st.shock[1] > 0) { st.shock[0] += dt * 2.7; st.shock[1] *= Math.exp(-dt * 0.42); if (st.shock[0] > 16) st.shock[1] = 0; }
  st.clear += ((st.style === 'rest' ? 0.30 : st.style === 'hawaii' ? 0.05 : 0.0) - st.clear) * Math.min(1, dt * 0.5); st.burst *= Math.exp(-dt * 1.5); st.kick *= Math.exp(-dt * 0.9); st.surge *= Math.exp(-dt * 0.62); if (st.surge < 0.02) st.surge = 0; st.shake *= Math.exp(-dt * 1.6); st.tremor += (T.tremor - st.tremor) * Math.min(1, dt * 1.2);
  for (const b of st.bombs) { b.t += dt; b.v[1] -= 0.42 * dt; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; if (b.p[1] < Math.max(0, eng.heightAt(b.p[0], b.p[2])) && b.t > 0.5) b.t = 99; } st.bombs = st.bombs.filter(b => b.t < 9);
  st.boltT -= dt; if (st.boltT > 0) { const x = st.boltT / 0.42; st.bolt[3] = st.boltK * 9 * x * (reduced ? 0.4 : 0.35 + 0.65 * (Math.sin(st.boltT * 95) > -0.2)); } else { st.bolt[3] = 0; if (Math.random() < p.bolt * dt * 1.5) lightning(); }
  if (st.defend) defendStep(dt);
}

// ------------------------------------------------------------------ camera + sun
function eye() { const c = Math.cos(cam.el); return [cam.tx + Math.cos(cam.az) * c * cam.dist, cam.ty + Math.sin(cam.el) * cam.dist, cam.tz + Math.sin(cam.az) * c * cam.dist]; }
function camera(dt) {
  const g = cam.g, k = 1 - Math.exp(-dt * (st.cinema ? 2 : 9)); g.el = clamp(g.el, -0.32, 1.45); g.dist = clamp(g.dist, 0.7, 34); for (const n of ['az', 'el', 'dist', 'tx', 'ty', 'tz']) cam[n] += (g[n] - cam[n]) * k;
  let e = eye(); const floor = Math.max(0, eng.heightAt(e[0], e[2])) + 0.10; if (e[1] < floor) e[1] = floor; const t = [cam.tx, cam.ty, cam.tz];
  if (st.shake > 0.004 && !reduced) { const a = st.shake * 0.011 * Math.min(cam.dist, 9), w = st.time; const n = (s) => Math.sin(w * 31 + s) * 0.6 + Math.sin(w * 53 + s * 2.3) * 0.4; for (let i = 0; i < 3; i++) { t[i] += n(i * 2.1) * a; } }
  return { e, t };
}
function sky() {
  const a = (st.hour - 6) / 12 * Math.PI, c = Math.cos(a), s = Math.sin(a); const sun = norm([c * 0.80 - s * 0.32, s * 0.85, c * 0.60 + s * 0.42]); const y = sun[1];
  const el = Math.max(y, -0.05), deg = Math.asin(clamp(el, -1, 1)) * 57.3, m = 1 / (Math.max(el, 0) + 0.15 * Math.pow(Math.max(deg, 0) + 3.9, -1.25)); const vis = smooth(-0.035, 0.03, y);
  const col = [5.8e-3, 13.5e-3, 33.1e-3].map(b => Math.exp(-(b * 8 * m * 0.62 + 4.5e-3 * 1.3 * m)) * 4.4 * vis); const night = smooth(-0.03, -0.17, y);
  const moon = norm([-0.40, 0.27, -0.85]); const useMoon = y < -0.055; const mk = smooth(-0.055, -0.16, y) * 0.20;
  const day = smooth(-0.05, 0.45, y), dusk = smooth(-0.2, 0.02, y); const amb = [0, 1, 2].map(i => mix(mix([0.013, 0.0185, 0.034][i], [0.115, 0.125, 0.185][i], dusk), [0.46, 0.58, 0.82][i], day));
  const fire = clamp(st.p.f * 0.5 + st.p.lava * 6 + st.burst * 0.5, 0, 1.2); const exposure = mix(mix(1.95, 1.25, dusk) * (1 - fire * 0.22), 0.62, day) * st.exposure;
  return { sun, key: useMoon ? moon : sun, keyCol: useMoon ? [mk * 0.72, mk * 0.84, mk * 1.1] : col, night, amb, exposure, skyI: 21 };
}

function scene(dt) {
  const c = camera(dt), k = sky(), p = st.p, t = st.time; const b = st.burst, s = st.surge;
  const vents = [[st.vent[0], st.vent[2], (p.lava + b * 0.03) * (st.script?.hit ? 2.2 : 1), st.script?.hit ? 0.24 : 0.11], ...st.fissures.map(f => [f[0], f[1], f[2] * 6.0 * (f[4] ? 1 : 1), f[3]])];
  const sculpt = st.tool !== 'orbit' && ui; const active = sculpt && mouse.sculpt && st.tool !== 'vent' && (!st.defend || st.tool === 'orbit' || st.defend.rock > 0 || st.tool === 'cool');
  const strength = { raise: 0.34, dig: 0.34, lava: 0.42, cool: 1.0 }[st.tool] || 0;
  return { eye: c.e, target: c.t, up: [0, 1, 0], fov: cam.fov, time: t, ...k, haze: 0.0062 + st.rain * 0.03, wind: st.wind, vent: [...st.vent, p.r * (1 + b * 0.35)],
    er: [p.up + b * 2.6, p.ash + b * 0.85, p.heat + b * 0.9, p.burst + b * 5.5], bolt: st.bolt, shock: st.shock, surge: [s * 2.4, 0.46, 1.0, st.surgeDir], coll: st.coll,
    brush: [TOOLS[st.tool], st.brushR, active ? strength : 0, sculpt && mouse.over ? 1 : 0], mouse: [mouse.x, mouse.y], rain: st.rain,
    pr: [p.f + b * 1.5, p.b + b * 0.003, p.e + b * 0.03, p.v + b * 0.55], misc: [st.visc, 1, st.cool, st.clear], vents, bombs: st.bombs.map(x => [...x.p, clamp(1.6 - x.t * 0.30, 0, 1) * 1.1]) };
}

// ------------------------------------------------------------------ defend the town
function startDefend() {
  reset(false); st.story = false; st.cinema = false; setStyle('hawaii', false); st.fissures = []; Object.assign(cam.g, { az: 1.02, el: 0.66, dist: innerWidth < innerHeight ? 6.4 : 4.7, tx: 1.95, ty: 0.15, tz: 3.0 }); st.hour = 17.88; st.hourAuto = false; document.body.classList.add('mission');
  st.defend = { t: 120, rock: 100, wave: 0, n: 0 }; setTool('raise'); $('#mission').hidden = false; $('#result').hidden = true; toast('Wall off Port Ember. Lava follows the slope.'); syncStory();
}
function defendStep(dt) {
  const d = st.defend; d.t -= dt; d.wave -= dt; if (d.wave <= 0 && d.n < 3) { const f = [[1.42, 2.30], [1.78, 2.12], [1.10, 2.62]][d.n++]; st.fissures.push([f[0], f[1], 0.032 + d.n * 0.007, 0.04, 1]); st.shake = 0.6; snd.play('rockfall', 0.8, 0.9, 3); toast(['Fissure open above the town', 'Second fissure', 'Third fissure'][d.n - 1]); d.wave = 26; }
  if (mouse.sculpt && (st.tool === 'raise' || st.tool === 'dig')) d.rock = Math.max(0, d.rock - dt * 7);
  if (d.t < 14) st.fissures = [];
  const h = eng.stats?.homes ?? st.homes0; if (d.t <= 0 || (h === 0 && st.homes0)) { const pct = Math.round(100 * h / Math.max(1, st.homes0)); endDefend(); let best = pct; try { best = Math.max(pct, +(localStorage.getItem('volcano.best') || 0)); localStorage.setItem('volcano.best', best); } catch { /* storage blocked */ }
    $('#result b').textContent = `${h} of ${st.homes0} homes standing`; $('#result p').textContent = (pct > 90 ? 'The harbor sleeps through it.' : pct > 60 ? 'Port Ember will rebuild.' : pct > 0 ? 'The lava found a way around.' : 'The town is under new rock.') + ` Best: ${best}%.`; $('#result').hidden = false; $('#result').focus(); }
}
function endDefend() { if (st.defend) { st.defend = null; st.fissures = []; setTool('orbit'); setStyle('rest', false); } $('#mission').hidden = true; document.body.classList.remove('mission'); }

function reset(keepStory) {
  eng.resetWorld(); Object.assign(st, { shock: [0, 0], coll: [0, 0.6, 0, 0], surge: 0, burst: 0, fissures: [], bombs: [], script: null, vent: [0, 2.0, 0], homes0: 0, next: 3, bolt: [0, 3, 0, 0], boltT: 0 }); st.p = { ...STYLES.rest }; st.style = 'rest';
  if (keepStory) { si = 0; sT = 0; st.story = true; st.hour = 16.7; } $$('#scale button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === 'rest')); $('#note').textContent = NOTES.rest; prewarm(90);
}
function prewarm(n) { for (let i = 0; i < n; i++) { st.time += 1 / 40; const s = scene(0); s.headless = true; eng.render(s, 1 / 40, true); } }

// ------------------------------------------------------------------ interface
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); }
function setTool(k) { st.tool = k; $$('#tools button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === k)); $('#gl').style.cursor = k === 'orbit' ? 'grab' : 'crosshair'; if (k !== 'orbit') { st.cinema = false; syncStory(); } }
function pause(v = !st.paused) { st.paused = v; $('#pause').setAttribute('aria-pressed', v); $('#pause').textContent = v ? 'Resume' : 'Pause'; }
function hideUI(v = ui) { ui = !v; document.body.classList.toggle('bare', v); }
function photo() { const s = scene(0); eng.render(s, 0, false); eng.canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `volcano-${st.style}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); toast('Photo saved'); }

const seis = { c: null, x: 0, v: 0 };
function seismo(dt) {
  const c = seis.c ||= $('#seis').getContext('2d'), W = c.canvas.width, H = c.canvas.height; const n = Math.max(1, Math.round(dt * 90)); c.lineWidth = 1.4;
  for (let i = 0; i < n; i++) { const amp = st.paused ? 0.01 : st.tremor * 0.30 + st.shake * 0.9; const y = clamp((rnd(-1, 1) * 0.6 + Math.sin(st.time * 40 + i * 2.1) * 0.5) * amp, -0.98, 0.98); const x = seis.x; c.clearRect(x + 1, 0, 14, H); c.strokeStyle = amp > 0.55 ? '#ff9a5c' : '#e6d27a'; c.beginPath(); c.moveTo(x, H / 2 + seis.v * H / 2); c.lineTo(x + 1, H / 2 + y * H / 2); c.stroke(); seis.v = y; seis.x = x + 1; if (seis.x >= W) { seis.x = 0; c.clearRect(0, 0, 14, H); } }
}
let hudT = 0, land0 = 0;
function hud(dt) {
  seismo(dt); hudT -= dt; if (hudT > 0) return; hudT = 0.25; const s = eng.stats; if (!s) return;
  if (!st.homes0) { st.homes0 = s.homes; land0 = s.land; } const dl = (s.land - land0) * 100;
  $('#h-top').textContent = Math.round(s.top * 1000).toLocaleString('en-US') + ' m'; $('#h-lava').textContent = (s.lava * 1000).toFixed(1) + ' M m³'; $('#h-land').textContent = (dl >= 0 ? '+' : '−') + Math.abs(dl).toFixed(1) + ' ha'; $('#h-home').textContent = `${s.homes} / ${st.homes0}`; $('#h-home').classList.toggle('bad', s.homes < st.homes0);
  if (st.defend) { $('#m-time').textContent = Math.ceil(st.defend.t) + ' s'; $('#m-rock').style.width = st.defend.rock + '%'; $('#m-home').textContent = `${s.homes} / ${st.homes0}`; }
  if (document.activeElement !== $('#hour')) $('#hour').value = st.hour % 24; $('#hour-v').textContent = `${String(Math.floor(st.hour) % 24).padStart(2, '0')}:${String(Math.floor(st.hour % 1 * 60)).padStart(2, '0')}`;
  $('#fps').textContent = `${eng.q === TIERS.low ? 'Low' : eng.tierName[0].toUpperCase() + eng.tierName.slice(1)}, ${Math.round(fps)} fps`;
}

function bindUI() {
  const cv = $('#gl'), ptr = new Map(); let pinch = 0, moved = 0;
  $('#scale').innerHTML = Object.entries(STYLES).map(([k, s], i) => `<button data-k="${k}" aria-pressed="${k === 'rest'}"><i style="height:${7 + i * i * 1.15}px"></i><span>${s.name}</span></button>`).join('');
  $('#scale').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setStyle(b.dataset.k); }); $('#tools').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTool(b.dataset.t); });
  $('#erupt').onclick = () => { blast(1.25); }; $('#pause').onclick = () => pause(); $('#photo').onclick = photo; $('#reset').onclick = () => { endDefend(); st.story = false; reset(false); syncStory(); toast('Island restored'); }; $('#defend').onclick = startDefend; $('#again').onclick = startDefend; $('#done').onclick = () => { $('#result').hidden = true; };
  $('#cinema').onclick = () => { st.cinema = !st.cinema; if (st.cinema) setTool('orbit'); syncStory(); }; $('#story').onclick = () => { endDefend(); st.cinema = !reduced; st.hourAuto = true; reset(true); syncStory(); };
  $('#sound').onclick = () => { const v = !snd.on; snd.start(); snd.toggle(v); $('#sound').setAttribute('aria-pressed', v); };
  $('#more').onclick = () => { const o = $('#panel').classList.toggle('on'); $('#more').setAttribute('aria-expanded', o); };
  $('#hour').oninput = e => { st.hour = +e.target.value; st.hourAuto = false; }; $('#speed').oninput = e => { st.speed = +e.target.value; $('#speed-v').textContent = st.speed.toFixed(2).replace(/0$/, '') + '×'; };
  $('#wind').oninput = e => { const v = +e.target.value; st.wind = [v, -Math.abs(v) * 0.22]; $('#wind-v').textContent = Math.round(Math.abs(v) * 60) + ' km/h'; }; $('#visc').oninput = e => { st.visc = +e.target.value; $('#visc-v').textContent = st.visc < 0.7 ? 'Sticky' : st.visc > 1.4 ? 'Runny' : 'Normal'; };
  $('#rain').oninput = e => { st.rain = +e.target.value; $('#rain-v').textContent = st.rain ? Math.round(st.rain * 100) + '%' : 'Off'; }; $('#size').oninput = e => { st.brushR = +e.target.value; $('#size-v').textContent = Math.round(st.brushR * 1000) + ' m'; };
  $('#quality').value = eng.tierName; $('#quality').onchange = e => { const u = new URL(location.href); u.searchParams.set('q', e.target.value); location.href = u; };
  const pos = e => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); pos(e); mouse.over = true; moved = 0; mouse.sculpt = st.tool !== 'orbit' && e.button === 0 && ptr.size === 1; if (ptr.size === 2) mouse.sculpt = false; if (mouse.sculpt && st.story) { st.story = false; syncStory(); } cv.style.cursor = st.tool === 'orbit' ? 'grabbing' : 'crosshair'; });
  cv.addEventListener('pointermove', e => { pos(e); mouse.over = true; const o = ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (mouse.sculpt) return; if (moved > 4 && st.cinema) { st.cinema = false; cam.g = { ...cam.g, ...{ az: cam.az, el: cam.el, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz } }; syncStory(); }
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.g.dist *= pinch / d; pinch = d; cam.g.az += dx * 0.002; cam.g.el += dy * 0.002; }
    else if (e.shiftKey || e.buttons === 4) { const s = cam.dist * 0.0011, r = [Math.sin(cam.az), -Math.cos(cam.az)]; cam.g.tx = clamp(cam.g.tx - r[0] * dx * s, -6, 6); cam.g.tz = clamp(cam.g.tz - r[1] * dx * s, -6, 6); cam.g.ty = clamp(cam.g.ty + dy * s, 0, 7); }
    else { cam.g.az += dx * 0.005; cam.g.el += dy * 0.004; } });
  const up = e => { if (ptr.has(e.pointerId) && moved < 6 && e.type === 'pointerup' && e.button === 0) { if (!ui && e.pointerType !== 'mouse') hideUI(false); else if (st.tool === 'vent') eng.wantPick = a => { if (a[3] > 0 && a[1] > 0.01) { st.fissures = [...st.fissures.slice(-5), [a[0], a[2], 0.034, 0.045, 1]]; st.shake = 0.5; snd.play('rockfall', 0.8, 1, 3); toast('New vent open'); } else toast('Pick a spot on land'); }; } ptr.delete(e.pointerId); pinch = 0; mouse.sculpt = false; if (e.pointerType === 'touch') mouse.over = false; cv.style.cursor = st.tool === 'orbit' ? 'grab' : 'crosshair'; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { mouse.over = false; }); cv.addEventListener('dblclick', () => { if (st.tool === 'orbit') blast(1.25); }); cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); if (st.cinema) { st.cinema = false; Object.assign(cam.g, { az: cam.az, el: cam.el, dist: cam.dist, ty: cam.ty }); syncStory(); } cam.g.dist *= Math.exp(e.deltaY * 0.0011); }, { passive: false });
  addEventListener('keydown', e => { if (e.target.matches('select') && e.code !== 'Escape' || e.metaKey || e.ctrlKey || e.altKey || !started) return; const n = +e.key; if (n >= 1 && n <= 6) setStyle(Object.keys(STYLES)[n - 1]); else if (e.code === 'Space') { if (e.target.matches('button')) return; e.preventDefault(); pause(); } else if (e.code === 'KeyE') blast(1.25); else if (e.code === 'KeyH') hideUI(); else if (e.code === 'KeyC') $('#cinema').click(); else if (e.code === 'KeyM') $('#sound').click(); else if (e.code === 'KeyP') photo(); else if (e.code === 'KeyR') $('#reset').click(); else if (/^Arrow/.test(e.code) && !e.target.matches('input') || '+=-'.includes(e.key)) {
      e.preventDefault(); const g = cam.g; if (st.cinema) { st.cinema = false; for (const n of ['az', 'el', 'dist', 'tx', 'ty', 'tz']) g[n] = cam[n]; syncStory(); }
      if (e.code === 'ArrowLeft') g.az -= 0.12; else if (e.code === 'ArrowRight') g.az += 0.12; else if (e.code === 'ArrowUp') g.el += 0.08; else if (e.code === 'ArrowDown') g.el -= 0.08; else g.dist *= e.key === '-' ? 1.12 : 0.89;
    } else if (e.code === 'Escape') { $('#result').hidden = true; if (!ui) hideUI(false); setTool('orbit'); } });
  addEventListener('resize', () => eng.resize(innerWidth, innerHeight)); $('#bare').onclick = () => hideUI(); $('#unbare').onclick = () => hideUI(false);
  addEventListener('click', e => { if (e.detail > 0) e.target.closest?.('button')?.blur(); }); // keep shortcuts working after a mouse click
  document.addEventListener('visibilitychange', () => { if (!snd.ac) return; if (document.hidden) snd.ac.suspend(); else if (started && !eng.dead) snd.ac.resume(); });
}

// ------------------------------------------------------------------ loop with adaptive resolution
let slow = 0, fast = 0, stall = 0, cap = false; // cap: the browser itself limits us to about 30 fps
function adapt(ms) {
  fps += (1000 / Math.max(ms, 1) - fps) * 0.05; if (document.hidden) { stall = 0; return; }
  if (ms > 250) { fast = 0; if (++stall < 3) return; slow += 14; } else { stall = 0; if (ms > (cap ? 42 : 27)) { slow++; fast = 0; } else { slow = Math.max(0, slow - 1); if (ms < 17.5 && ++fast > 240) cap = false; } }
  if (slow > 40) { slow = 0; if (eng.scale > 0.5) { eng.scale = Math.max(0.5, eng.scale * 0.86); eng.resize(innerWidth, innerHeight); } else if (!cap && fps > 27) { cap = true; eng.scale = 1; eng.resize(innerWidth, innerHeight); } } else if (fast > 900 && eng.scale < 1) { eng.scale = Math.min(1, eng.scale * 1.08); fast = 0; eng.resize(innerWidth, innerHeight); }
}
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (eng.dead) return; adapt(ms); tick(clamp(ms / 1000, 1 / 240, 1 / 30));
}
function tick(real) {
  const dt = st.paused ? 0 : real * st.speed; if (dt) { story(dt); step(dt); } eng.render(scene(real), dt, dt > 0); hud(real);
  snd.update({ dist: dist(), power: clamp(st.p.up / 4.6 + st.burst * 0.35, 0, 1.2), fountain: st.p.f, rain: st.rain, tremor: Math.min(1.2, st.tremor), paused: st.paused });
}
function classic(why) { console.warn('[volcano]', why); snd.ac?.suspend(); document.body.classList.remove('live', 'bare'); $('#boot').classList.remove('gone'); $('#boot').classList.add('fail'); $('#boot-msg').textContent = why === 'nogpu' ? 'The new eruption runs on WebGPU, which this browser does not offer yet. The earlier version still runs here.' : 'The graphics device stopped responding. Reload to try again, or open the earlier version.'; $('#go').hidden = true; $('#old').hidden = false; }

async function boot() {
  try { eng = await Engine.create($('#gl'), qs.get('q'), p => { $('#bar i').style.transform = `scaleX(${p})`; }); }
  catch (e) { classic(e.message === 'nogpu' ? 'nogpu' : e.stack); if (QA) window.__err = e.message; return; }
  eng.onlost = () => classic('lost'); eng.resize(innerWidth, innerHeight); bindUI(); syncStory(); prewarm(160);
  const go = () => { if (started) return; started = true; $('#boot').classList.add('gone'); document.body.classList.add('live'); snd.start(); st.story = true; sT = 0; };
  $('#go').onclick = go; $('#go').disabled = false; $('#go').textContent = 'Wake it'; $('#bar').style.visibility = 'hidden'; if (qs.has('go')) go();
  if (QA) window.__v = { eng, st, cam, tick, setStyle, blast, reset, startDefend, lightning, collapseColumn, hideUI, setTool, mouse, si: i => { si = i; sT = 0; }, run(n, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt); return eng.device.queue.onSubmittedWorkDone(); } };
  if (!qs.has('manual')) requestAnimationFrame(t => { last = t; frame(t); });
}
boot();
