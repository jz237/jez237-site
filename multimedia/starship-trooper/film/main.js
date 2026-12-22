// Halcyon: a real-time film for Starship Trooper. Player, clock and quality control.
import * as THREE from '../vendor/three.module.min.js';
import { DURATION } from './score.js?v=232e78d4';
import { Finish, mobile } from './engine.js?v=232e78d4';
import { makeDirector, CHAPTERS } from './director.js?v=232e78d4';

const $ = s => document.querySelector(s), stage = $('#stage'), canvas = $('#film'), audio = $('#sound'), q = new URLSearchParams(location.search);
let gl, dir, fin, ready = false, t = 0, playing = false, wanted = false, last = 0, dirty = true;
const strong = (() => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; g.getExtension('WEBGL_lose_context')?.loseContext(); return !mobile && /RTX (3080|3090|[4-9]0[7-9]0)|RX (6[89]|7[89]|9[0-9])\d\d|Apple M\d+ (Max|Ultra)/.test(n); } catch { return false; } })();
let quality = mobile ? .3 : strong ? 1 : .85, scale = mobile ? .62 : strong ? 1.4 : .9, cap = strong ? 1.5 : 1, slow = 0, fast = 0, acc = 0, n = 0;
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function build() {
  gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('still') });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false; gl.setClearColor(0, 1);
  dir = makeDirector(gl); fin = new Finish(gl); fin.resolve.uniforms.uNoise.value = dir.U.uNoise.value; ready = true; resize();
}
function resize() {
  if (!ready) return; const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, mobile || strong ? 2 : 1.5); let w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
  const lim = mobile ? 1.5e6 : strong ? 8.4e6 : 3.7e6, k = Math.min(1, Math.sqrt(lim / (w * h))); w = Math.round(w * k); h = Math.round(h * k); gl.setPixelRatio(1); if (canvas.width !== w || canvas.height !== h) gl.setSize(w, h, false);
  const lim2 = mobile ? .75e6 : 2.1e6, s = Math.min(strong ? 1.5 : 1, scale, scale * Math.sqrt(lim2 / (w * h))); const a = Math.round(w * s / 8) * 8, b = Math.round(h * s / 8) * 8; fin.size(a, b, mobile ? 2 : 4); dir.pixels(b); dir.U.uQ.value = quality; dirty = true;
}
const draw = time => dir.frame(time, canvas.width / canvas.height, fin);
function govern(dt) { // hold a smooth frame rate by trading resolution first, then ray steps
  if (dt > .25 || document.hidden) return; acc += dt; n++; if (n < 45) return; const ms = acc / n * 1000; acc = n = 0;
  if (ms > 23) { slow++; fast = 0; } else if (ms < 17.6) { fast++; slow = 0; } else slow = fast = 0;
  if (slow >= 1) { slow = 0; const f = ms > 45 ? .72 : .86; cap = Math.max(.4, scale * .97); scale = Math.max(.32, scale * f); quality = Math.max(.05, quality - (ms > 45 ? .3 : .12)); resize(); }
  else if (fast >= 6 && scale < cap - .02) { fast = 0; scale = Math.min(cap, scale * 1.07); quality = Math.min(1, quality + .05); resize(); }
}
const ui = { bar: $('#bar'), fill: $('#fill'), time: $('#time'), play: $('#play'), big: $('#begin'), cover: $('#cover'), wait: $('#wait'), chap: $('#chap'), title: $('#title') };
const CARDS = [[4.6, 12.6, 'Halcyon', 'a flight for Starship Trooper'], [25.8, 31, 'I', 'Life Seeker'], [200.5, 206.5, 'II', 'Disillusion'], [339.6, 346, 'III', 'Würm'], [559.6, 567.2, 'Halcyon', 'Music by Yes · The Yes Album, 1971']];
let card = -1, chap = -1;
function hud() {
  ui.fill.style.transform = `scaleX(${t / DURATION})`; ui.time.textContent = `${fmt(t)} / 9:29`; ui.bar.setAttribute('aria-valuenow', Math.round(t)); ui.bar.setAttribute('aria-valuetext', fmt(t));
  const c = CARDS.findIndex(c => t >= c[0] && t < c[1]); if (c !== card) { card = c; if (c >= 0) { ui.title.innerHTML = ''; const b = document.createElement('b'), i = document.createElement('span'); b.textContent = CARDS[c][2]; i.textContent = CARDS[c][3]; ui.title.append(b, i); } ui.title.classList.toggle('on', c >= 0); }
  let k = 0; CHAPTERS.forEach((x, i) => { if (t >= x.t - .02) k = i; }); if (k !== chap) { chap = k; ui.chap.textContent = CHAPTERS[k].n; document.querySelectorAll('#chapter-list a').forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
}
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.5, (now - last) / 1000); last = now; if (!ready) return;
  if (playing) { const c = audio.currentTime; t += dt; const e = c - t; if (Math.abs(e) > .14) t = c; else t += e * .12; const f = draw(t); if (!f.dual) govern(dt); else acc = n = 0; hud(); }
  else if (dirty) { dirty = false; draw(t); hud(); }
}
export function seek(s) { s = Math.max(0, Math.min(DURATION - .2, s)); t = s; try { audio.currentTime = s; } catch {} dirty = true; if (ready) hud(); }
async function play() {
  wanted = true; ui.cover.hidden = true; stage.classList.add('live'); if (Math.abs(audio.currentTime - t) > .3) audio.currentTime = t; if (audio.ended || t >= DURATION - .5) seek(0);
  try { await audio.play(); } catch (e) { if (e.name !== 'AbortError') { wanted = false; ui.cover.hidden = false; $('#err').textContent = 'The soundtrack could not start. Check your connection and press play again.'; } }
}
function pause() { wanted = false; audio.pause(); }
const state = () => { const p = !audio.paused && !audio.ended && audio.readyState > 2; playing = p; ui.wait.hidden = p || !wanted; ui.play.setAttribute('aria-label', wanted ? 'Pause' : 'Play'); ui.play.classList.toggle('on', wanted); };
for (const e of ['play', 'playing', 'pause', 'waiting', 'ended', 'seeked', 'canplay', 'stalled']) audio.addEventListener(e, () => { if (e === 'ended') { wanted = false; ui.cover.hidden = false; } if (e === 'pause' && !audio.seeking && !audio.ended && audio.readyState > 2) wanted = false; if (e === 'waiting') { playing = false; ui.wait.hidden = !wanted; return; } state(); });

const toggle = () => wanted ? pause() : play();
ui.big.addEventListener('click', play); ui.play.addEventListener('click', toggle);
let tapT = 0; canvas.addEventListener('click', () => { if (matchMedia('(hover:none)').matches && !stage.classList.contains('show')) return wake(); toggle(); });
const at = e => { const r = ui.bar.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * DURATION; };
let drag = false; ui.bar.addEventListener('pointerdown', e => { drag = true; ui.bar.setPointerCapture(e.pointerId); seek(at(e)); }); ui.bar.addEventListener('pointermove', e => { if (drag) { t = at(e); dirty = true; hud(); } }); ui.bar.addEventListener('pointerup', e => { if (drag) { drag = false; seek(at(e)); } }); ui.bar.addEventListener('pointercancel', () => drag = false);
$('#mute').addEventListener('click', e => { audio.muted = !audio.muted; e.currentTarget.classList.toggle('on', audio.muted); e.currentTarget.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute'); });
const calm = $('#calm'), setCalm = v => { calm.setAttribute('aria-pressed', v); dir?.setCalm(v ? .22 : 1); dirty = true; };
calm.addEventListener('click', () => setCalm(calm.getAttribute('aria-pressed') !== 'true'));
const full = async () => { if (document.fullscreenElement || document.webkitFullscreenElement) return (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (stage.classList.contains('fill')) { stage.classList.remove('fill'); document.body.style.overflow = ''; return resize(); } const f = stage.requestFullscreen || stage.webkitRequestFullscreen; if (f) { try { await f.call(stage); screen.orientation?.lock?.('landscape').catch(() => {}); } catch {} } else { stage.classList.add('fill'); document.body.style.overflow = 'hidden'; resize(); } };
$('#full').addEventListener('click', full);
let idle; function wake() { stage.classList.add('show'); clearTimeout(idle); idle = setTimeout(() => { if (wanted) stage.classList.remove('show'); }, 2600); }
stage.addEventListener('pointermove', wake); stage.addEventListener('focusin', wake);
addEventListener('keydown', e => { if (e.target.matches('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === ' ' && e.target.matches('button,a,summary')) return; if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); } else if (k === 'arrowright' && stage.contains(e.target) || k === 'l') seek(t + 10); else if (k === 'arrowleft' && stage.contains(e.target) || k === 'j') seek(t - 10); else if (k === 'f') full(); else if (k === 'm') $('#mute').click(); else return; wake(); });
$('#chapter-list').addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); history.replaceState(null, '', a.hash); seek(+a.hash.slice(3)); stage.scrollIntoView({ block: 'center', behavior: 'smooth' }); play(); });
const frag = () => { const m = /^#t=(\d+(?:\.\d+)?)$/.exec(location.hash); if (m) { seek(+m[1]); return true; } };
addEventListener('hashchange', frag); addEventListener('resize', resize); document.addEventListener('fullscreenchange', () => setTimeout(resize, 60)); new ResizeObserver(resize).observe(stage);
document.addEventListener('visibilitychange', () => { if (!document.hidden && wanted) t = audio.currentTime; });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; pause(); $('#err').textContent = 'The graphics driver reset. Reload the page to carry on.'; ui.cover.hidden = false; });

// Compile and upload everything before the first beat, so nothing ever stalls on a shader.
async function warm(note) {
  const seen = new Set(), list = dir.shots.filter(q => !seen.has(q.r) && seen.add(q.r)), objs = dir.scene.children, was = objs.map(o => o.visible); let n = 0; fin.size(160, 90, mobile ? 2 : 4); gl.setRenderTarget(fin.sA);
  await Promise.all(objs.map(async o => { o.visible = true; await gl.compileAsync(o, dir.cam, dir.scene); note(++n / objs.length * .7); })); objs.forEach((o, i) => o.visible = was[i]);
  for (let i = 0; i < list.length; i++) { dir.frame(list[i].t + 2.5, 16 / 9, fin); note(.7 + .3 * (i + 1) / list.length); await new Promise(r => setTimeout(r, 0)); }
}
requestAnimationFrame(() => setTimeout(async () => {
  try { build(); ready = false; const w = $('#warm'); if (!q.has('still')) await warm(k => { w.style.transform = `scaleX(${k})`; }); ready = true; resize(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) setCalm(true); if (!frag()) t = q.has('t') ? +q.get('t') : 0; if (!t) { dirty = false; draw(279.6); } stage.classList.add('ready'); requestAnimationFrame(loop); }
  catch (e) { console.error(e); stage.classList.add('failed'); $('#err').textContent = 'This film needs WebGL 2, which this browser does not offer. Try a recent Chrome, Edge, Firefox or Safari.'; }
}, 30));
if (q.has('still')) window.halcyon = { at(time, w, h, qual = 1) { if (fin.w !== w || fin.h !== h) { gl.setSize(w, h, false); fin.size(w, h, 4); dir.pixels(h); } dir.U.uQ.value = qual; const f = draw(time); return f.q.r; }, get dir() { return dir; }, get ready() { return ready; } };
