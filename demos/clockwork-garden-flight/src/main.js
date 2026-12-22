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
import { clamp, sm } from './math.js';
const $ = (i) => document.getElementById(i), Q = new URLSearchParams(location.search), canvas = $('view');
const TIERS = { high: { ssr: 1, motes: 900, life: [2, 6], shadow: 2048, lod: 1.3, hair: 1, sh1: 1, bokeh: 44, sharp: .7, scale: .8, max: 1920 }, medium: { ssr: 1, motes: 600, life: [2, 5], shadow: 2048, lod: .9, hair: .6, sh1: 2, bokeh: 34, sharp: .55, scale: .67, max: 1600 }, low: { motes: 260, life: [1, 3], shadow: 1024, lod: .6, hair: .3, sh1: 2, bokeh: 24, sharp: .6, scale: .6, max: 1280 } };
const tier = Q.get('q') in TIERS ? Q.get('q') : matchMedia('(pointer: coarse)').matches ? 'low' : 'high', q = { ...TIERS[tier] }; if (Q.get('scale')) q.scale = +Q.get('scale');
const sound = new Sound(); let dead = false; const fail = (e) => { dead = true; console.error(e); document.body.classList.remove('flying'); document.body.classList.add('failed'); if (sound.on) sound.toggle(false); document.exitPointerLock?.(); $('load').classList.add('ready'); $('note').textContent = e.plain || 'The garden could not be loaded. Check the connection and try again.'; $('start').hidden = true; $('card').hidden = false; };
let scene, eng, flight, life, scale = q.scale; const TOTAL = 23.85e6; let got = 0; const tick = (n) => { got += n; $('bar').style.transform = `scaleX(${clamp(got / TOTAL) * .92})`; };
async function load() {
  init(canvas); const names = TEX.flatMap((n) => [n + '_c', n + '_n']).concat('petal_c', 'sky'), [G, L, B, ...im] = await Promise.all([pack('public/garden.bin.gz', tick), pack('public/light.bin.gz', tick), pack('public/bee.bin.gz', tick), ...names.map((n) => image(`public/tex/${n}.webp`, tick, tier === 'low', n === 'sky' ? { mips: false } : { aniso: n === 'petal_c' ? 8 : 4 }))]);
  scene = new Scene(G, B, L, Object.fromEntries(names.map((n, i) => [n, im[i]])), q); eng = new Engine(scene, q); await compiled((k) => ($('bar').style.transform = `scaleX(${.92 + .08 * k})`)); const rig = new Rig(B); flight = new Flight(scene, rig, canvas, $, new Plants(scene)); flight.pos = flight.F.c; life = new Life(scene, rig, flight, q.life); visits(); flight.touch = matchMedia('(pointer: coarse)').matches; touch(flight, $); window.CG = { sound, life, scene, eng, flight, G, step, q, gl }; if (Q.has('debug')) (await import('./debug.js').catch(() => null))?.debug(window.CG);
}
function fit() { const z = window.CG?.size; if (z) { if (canvas.width !== z[0] || canvas.height !== z[1]) [canvas.width, canvas.height] = z; eng.size(z[0], z[1], scale); return; } const d = Math.min(devicePixelRatio || 1, 2), r = canvas.clientWidth / Math.max(1, canvas.clientHeight), W0 = canvas.clientWidth * d, k = Math.min(1, q.max / Math.max(W0, W0 / r)), W = Math.max(320, Math.round(W0 * k)) & ~1, H = Math.max(180, Math.round(canvas.clientHeight * d * k)) & ~1; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } eng.size(W, H, scale); }
// flowers already visited, remembered on this device
const KEY = 'clockwork-garden-flowers'; function visits() {
  const L = scene.F.filter((F) => F.land), N = L.length, show = (n) => { $('n').textContent = n; $('of').textContent = n === N ? 'flowers: every one in the garden' : `of ${N} flowers`; $('back').hidden = !n; $('back0').textContent = n === N ? 'You have visited every flower.' : `You have visited ${n} of ${N} flowers.`; }; let old = []; try { old = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* private window */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(L.filter((F) => F.done).map((F) => F.i))); } catch { /* private window */ } }; for (const F of L) if (old.includes(F.i)) { F.done = true; F.glow = 1; } show(flight.got); flight.load = Math.sqrt(Math.min(1, flight.got / 30));
  flight.took = (F, n) => { show(n); keep(); sound.note(n); $('count').classList.add('new'); setTimeout(() => $('count').classList.remove('new'), 1600); }; $('again').addEventListener('click', () => { for (const F of L) { F.done = false; F.glow = 0; } flight.load = 0; keep(); show(0); });
}
let last = 0, slow = 0, quick = 0, T = 0, lag = 0; const top = q.max;
function step(dt, o = {}) { fit(); T += dt; const f = flight.update(T, dt); scene.sway(T, dt); if (!o.alone) life.update(T, dt); f.bee && flight.rigUp(T, dt, f); const cam = o.cam || f.cam; eng.frame(cam, o.nobee ? null : f.bee, T, dt, { cut: f.cut || o.cut, ...o }); return eng.ms; }
function loop(now) {
  if (dead) return; requestAnimationFrame(loop); if (window.CG.hold) return; const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 1 / 240, 1 / 20); if (document.hidden) return; eng.fade = Math.min(1, eng.fade + dt / 1.2); step(dt); sound.update(T, dt, flight, life);
  // too slow: draw smaller, first inside the frame, then the frame itself. Without a timer on the graphics card, go by how far apart the frames come.
  const timed = ext.time && !Q.has('notimer'), ms = timed ? eng.ms : (lag = lag ? lag * .93 + Math.min(raw * 1000, 80) * .07 : 16), hot = timed ? 14.5 : 21, cool = timed ? 8.5 : 0;
  if (!Q.has('scale') && ms) { slow = ms > hot ? slow + 1 : 0; quick = ms < cool ? quick + 1 : 0; if (slow > 45 && (scale > .5 || q.max > 800)) { if (scale > .5) scale = Math.max(.5, scale - .08); else q.max = Math.max(800, q.max * .84); slow = 0; lag = 16; eng.ms = 0; } else if (quick > 240 && (scale < q.scale || q.max < top)) { if (q.max < top) q.max = Math.min(top, q.max / .84); else scale = Math.min(q.scale, scale + .08); quick = 0; eng.ms = 0; } }
  if (Q.has('stats')) $('stats').textContent = `${ms.toFixed(1)} ms ${timed ? 'gpu' : 'frame'} · ${(1 / Math.max(raw, .001)).toFixed(0)} fps · ${eng.w}×${eng.h} → ${eng.W}×${eng.H}`;
}
load().then(() => { $('load').classList.add('ready'); $('start').disabled = false; $('start').textContent = 'Fly'; requestAnimationFrame((t) => { last = t; loop(t); }); if (Q.has('go')) $('start').click(); }).catch(fail);
const hear = (on) => { const s = sound.toggle(on); $('snd').setAttribute('aria-pressed', s); $('snd').textContent = s ? 'Sound on' : 'Sound off'; };
$('start').addEventListener('click', () => { document.body.classList.add('flying'); flight.start(); canvas.focus(); }); $('snd').addEventListener('click', () => { hear(); if (flight?.on) canvas.focus(); }); addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) hear(); }); document.addEventListener('visibilitychange', () => sound.hush(document.hidden));
addEventListener('pointerdown', (e) => { if (flight && e.pointerType !== 'mouse' !== !!flight.touch) { flight.touch = !flight.touch; flight.last = null; $('hint').classList.remove('on'); } document.body.classList.toggle('touch', e.pointerType !== 'mouse'); }, true); document.body.classList.toggle('touch', matchMedia('(pointer: coarse)').matches);
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(Object.assign(new Error('context lost'), { plain: 'The graphics card stopped drawing the garden. Reload to start again.' })); });
