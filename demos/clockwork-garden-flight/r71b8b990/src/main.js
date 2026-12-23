// The Clockwork Garden, to fly through.
import { gl, ext, init, pack, image, compiled } from './gl.js';
import { Scene, TEX } from './scene.js';
import { Engine } from './engine.js';
import { Rig } from './bee.js';
import { Flight } from './flight.js';
import { Life } from './life.js';
import { Plants } from './plants.js';
import { Sound } from './sound.js';
import { touch } from './touch.js';
import { Places, Eye } from './places.js';
import { clamp, sm } from './math.js';
const $ = (i) => document.getElementById(i), Q = new URLSearchParams(location.search), canvas = $('view');
const TIERS = { high: { ssr: 1, motes: 900, life: [2, 6], shadow: 2048, lod: 1.3, hair: 1, sh1: 1, bokeh: 28, sharp: .7, scale: .8, max: 1920 }, medium: { ssr: 1, motes: 600, life: [2, 5], shadow: 2048, lod: .9, hair: .6, sh1: 2, bokeh: 22, sharp: .55, scale: .67, max: 1600 }, low: { motes: 260, life: [1, 3], shadow: 1024, lod: .6, hair: .3, sh1: 2, bokeh: 16, sharp: .6, scale: .6, max: 1280 } };
const tier = Q.get('q') in TIERS ? Q.get('q') : matchMedia('(pointer: coarse)').matches ? 'low' : 'high', q = { ...TIERS[tier] }; if (Q.get('scale')) q.scale = +Q.get('scale');
const sound = new Sound(); let dead = false; const fail = (e) => { dead = true; console.error(e); document.body.classList.remove('flying'); document.body.classList.add('failed'); if (sound.on) sound.toggle(false); document.exitPointerLock?.(); $('load').classList.add('ready'); $('note').textContent = e.plain || 'The garden could not be loaded. Check the connection and try again.'; $('start').hidden = true; $('card').hidden = false; };
let scene, eng, flight, life, places, eye, scale = q.scale; const TOTAL = 26.52e6; let got = 0; const tick = (n) => { got += n; $('bar').style.transform = `scaleX(${clamp(got / TOTAL) * .92})`; };
async function load() {
  init(canvas); const names = TEX.flatMap((n) => [n + '_c', n + '_n']).concat('petal_c', 'sky'), [G, L, B, ...im] = await Promise.all([pack('r71b8b990/public/garden.bin.gz', tick), pack('r71b8b990/public/light.bin.gz', tick), pack('r71b8b990/public/bee.bin.gz', tick), ...names.map((n) => image(`r71b8b990/public/tex/${n}.webp`, tick, tier === 'low', n === 'sky' ? { mips: false } : { aniso: n === 'petal_c' ? 8 : 4 }))]);
  scene = new Scene(G, B, L, Object.fromEntries(names.map((n, i) => [n, im[i]])), q); eng = new Engine(scene, q); await compiled((k) => ($('bar').style.transform = `scaleX(${.92 + .08 * k})`)); const rig = new Rig(B); flight = new Flight(scene, rig, canvas, $, new Plants(scene)); flight.pos = flight.F.c; life = new Life(scene, rig, flight, q.life); eye = new Eye(L); places = new Places({ scene, flight, life, rig, eng, sound, $ }); visits(); $('again').addEventListener('click', () => { for (const F of flight.plants) { F.done = false; F.glow = 0; } flight.load = flight.carry = 0; places.reset(); keep(true); visits(); }); flight.touch = matchMedia('(pointer: coarse)').matches; touch(flight, $); window.CG = { places, eye, sound, life, scene, eng, flight, G, step, q, gl }; if (Q.has('debug')) (await import('./debug.js').catch(() => null))?.debug(window.CG);
}
function fit() { const z = window.CG?.size; if (z) { if (canvas.width !== z[0] || canvas.height !== z[1]) [canvas.width, canvas.height] = z; eng.size(z[0], z[1], scale); return; } const d = Math.min(devicePixelRatio || 1, 2), r = canvas.clientWidth / Math.max(1, canvas.clientHeight), W0 = canvas.clientWidth * d, k = Math.min(1, q.max / Math.max(W0, W0 / r)), W = Math.max(320, Math.round(W0 * k)) & ~1, H = Math.max(180, Math.round(canvas.clientHeight * d * k)) & ~1; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } eng.size(W, H, scale); }
// flowers already visited, remembered on this device
const KEY = 'clockwork-garden-flowers-2', saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; /* private window */ } };
// (flowers of the second half stay on the list while that half is still on its way)
const keep = (wipe) => { const L = flight.plants, here = new Set(L.map((F) => F.i)), old = wipe ? [] : saved().filter((i) => !here.has(i)); try { localStorage.setItem(KEY, JSON.stringify(old.concat(L.filter((F) => F.done).map((F) => F.i)))); } catch { /* private window */ } };
function visits() {
  const L = flight.plants, N = L.length, show = (n) => { $('n').textContent = n; $('of').textContent = n === N ? 'flowers: every one in the garden' : `of ${N} flowers`; $('back').hidden = !n; $('back0').textContent = n === N ? 'You have visited every flower.' : `You have visited ${n} of ${N} flowers.`; }; const old = saved(); for (const F of L) if (old.includes(F.i)) { F.done = true; F.glow = 1; } show(flight.got);
  flight.took = (F, n) => { show(n); keep(); sound.note(n); $('count').classList.add('new'); setTimeout(() => $('count').classList.remove('new'), 1600); };
}
let last = 0, slow = 0, quick = 0, T = 0, lag = 0; const top = q.max;
// Without a timer on the graphics card there is only the time between frames, and a browser that holds itself to 30 a second looks like a slow card. So if drawing as small as possible gains nothing, the size goes back; and after a slow spell it is tried larger again now and then.
let base = 0, held = 0, pause = 300, tried = -1e9;
function step(dt, o = {}) { fit(); T += dt; const f = flight.update(T, dt); scene.sway(T, dt); if (!o.alone) { life.update(T, dt); places.update(T, dt); } eng.exposure = .4 + (o.eye ?? eye.update(f.bee.pos, places.hard, dt)); eng.lit = o.eye == null ? eye.lamp * 1.5 : 0; f.bee && flight.rigUp(T, dt, f); const cam = o.cam || f.cam; eng.frame(cam, o.nobee ? null : f.bee, T, dt, { cut: f.cut || o.cut, ...o }); return eng.ms; }
function loop(now) {
  if (dead) return; requestAnimationFrame(loop); if (window.CG.hold) return; const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 1 / 240, 1 / 20); if (document.hidden) return; eng.fade = Math.min(1, eng.fade + dt / 1.2); step(dt); sound.update(T, dt, flight, life);
  // too slow: draw smaller, first inside the frame, then the frame itself. Without a timer on the graphics card, go by how far apart the frames come.
  const timed = ext.time && !Q.has('notimer'), ms = timed ? eng.ms : (lag = lag ? lag * .93 + Math.min(raw * 1000, 80) * .07 : 16), hot = timed ? 14.5 : Math.max(21, held), cool = timed ? 8.5 : 18;
  if (!Q.has('scale') && ms) { slow = ms > hot ? slow + 1 : 0; quick = ms < cool ? quick + 1 : 0; if (slow > 45 && (scale > .5 || q.max > 800)) { if (!timed) { if (scale === q.scale && q.max === top) base = lag; if (now - tried < 9000) pause = Math.min(pause * 2, 9600); tried = -1e9; } if (scale > .5) scale = Math.max(.5, scale - .08); else q.max = Math.max(800, q.max * .84); slow = 0; lag = 16; eng.ms = 0; } else if (slow > 45 && !timed && base && lag < 45 && lag > base * .8) { scale = q.scale; q.max = top; held = 45; base = slow = 0; } else if (quick > (timed ? 240 : pause) && (scale < q.scale || q.max < top)) { tried = now; if (q.max < top) q.max = Math.min(top, q.max / .84); else scale = Math.min(q.scale, scale + .08); quick = 0; eng.ms = 0; } }
  if (Q.has('stats')) $('stats').textContent = `${ms.toFixed(1)} ms ${timed ? 'gpu' : 'frame'} · ${(1 / Math.max(raw, .001)).toFixed(0)} fps · ${eng.w}×${eng.h} → ${eng.W}×${eng.H}`;
}
load().then(() => { $('load').classList.add('ready'); $('start').disabled = false; $('start').textContent = 'Fly'; requestAnimationFrame((t) => { last = t; loop(t); }); if (Q.has('go')) $('start').click(); if (!Q.has('first')) return places.load(tier === 'low').then(() => { visits(); places.st.fed = Math.min(places.st.fed, flight.got); places.want = places.shown = places.st.fed / places.N; flight.carry = flight.got - places.st.fed; }, (e) => { console.error(e); places.failed = String(e.stack || e); }); }).catch(fail);
const hear = (on) => { const s = sound.toggle(on); $('snd').setAttribute('aria-pressed', s); $('snd').textContent = s ? 'Sound on' : 'Sound off'; };
$('start').addEventListener('click', () => { document.body.classList.add('flying'); flight.start(); canvas.focus(); }); $('snd').addEventListener('click', () => { hear(); if (flight?.on) canvas.focus(); }); addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) hear(); }); document.addEventListener('visibilitychange', () => sound.hush(document.hidden));
addEventListener('pointerdown', (e) => { if (flight && e.pointerType !== 'mouse' !== !!flight.touch) { flight.touch = !flight.touch; flight.last = null; $('hint').classList.remove('on'); } document.body.classList.toggle('touch', e.pointerType !== 'mouse'); }, true); document.body.classList.toggle('touch', matchMedia('(pointer: coarse)').matches);
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(Object.assign(new Error('context lost'), { plain: 'The graphics card stopped drawing the garden. Reload to start again.' })); });
