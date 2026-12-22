import {scenes, question, answers} from './scenes.js?v=2';
import {cues} from './cues.js?v=2';
import {Renderer, GAP} from './gl.js?v=2';

const $ = q => document.querySelector(q), body = document.body;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mixv = (a, b, k) => a + (b - a) * k;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const LEAD = 1.5, TAIL = 2.4, CROSS = 2.6;
const last = scenes.length - 1, KEY = 'the-day-it-asked';
for (const s of scenes) { s.img = s.live ? null : s.img || s.id; s.cue = cues[s.id]; s.len = LEAD + s.cue.d + TAIL; }
scenes[6].len += 5; // stay among the answers a little longer
// Where the second half of the score should be when each plate opens.
const FIRST = 5; let run = 0; scenes.forEach((s, i) => { if (i >= FIRST) { s.score = run; run += s.len; } });

const store = {get() { try { return localStorage.getItem(KEY); } catch { return null; } }, set(v) { try { v === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch { /* private mode */ } }};

/* ---------- sound ---------- */
const sound = {
  on: false, muted: false, ctx: null, voice: null, clips: new Map(),
  start() {
    if (this.ctx) return; this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.score = [1, 2].map(n => { const a = new Audio(`audio/score${n}.mp3`); a.preload = 'auto'; a.loop = n === 1; const g = this.ctx.createGain(); g.gain.value = 0; this.ctx.createMediaElementSource(a).connect(g).connect(this.master); return {a, g}; });
    this.on = true;
  },
  clip(id) {
    if (!this.clips.has(id)) { const a = new Audio(`audio/${id}.mp3`); a.preload = 'auto'; this.ctx.createMediaElementSource(a).connect(this.master); this.clips.set(id, a); }
    return this.clips.get(id);
  },
  level(n, v, secs) { const g = this.score[n].g.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, secs / 3); },
  hush() { if (this.voice) { this.voice.pause(); this.voice = null; } },
  // Called every frame; keeps music and narration where the plate's own clock says they should be.
  follow(i, t, playing) {
    if (!this.on) return; const s = scenes[i];
    const speaking = t > LEAD - .3 && t < LEAD + s.cue.d + .3;
    const want = i < 3 ? 0 : i === 3 ? (t < LEAD + s.cue.t[2] - .2 ? 0 : -1) : i < FIRST ? -1 : 1;
    this.score.forEach(({a}, n) => {
      const v = n === want && playing ? (n ? (speaking ? .34 : .62) : (speaking ? .4 : .62)) : 0;
      if (v !== this.score[n].v) { this.score[n].v = v; this.level(n, v, want < 0 ? .25 : playing ? 1.6 : .5); }
      if (n === want && playing) { if (n === 1 && a.paused && !a.ended) { if (Math.abs(a.currentTime - (s.score + t)) > 25) a.currentTime = Math.min(s.score + t, 210); } if (a.paused && !a.ended) a.play().catch(() => {}); }
      else if (!a.paused && this.score[n].g.gain.value < .004) a.pause();
    });
    const q = t - LEAD;
    if (playing && q >= 0 && q < s.cue.d - .2) { const c = this.clip(s.id); if (this.voice !== c) { this.hush(); this.voice = c; c.currentTime = q > .3 ? q : 0; } if (c.paused && !c.ended) c.play().catch(() => {}); }
    else if (!playing && this.voice && !this.voice.paused) this.voice.pause();
  },
  mute(m) { this.muted = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .08); }
};

/* ---------- state ---------- */
let R = null, now = 0, clock = 0, cur = 0, prev = -1, t = 0, tp = 0, cross = 1, playing = false, begun = false, dirty = 0, waiting = false;
let mouse = [0, 0], look = [0, 0], drag = null, lookTo = [0, 0], given = null, givenAt = -1, activeNote = -1, noteAt = 0, hover = -1;
const small = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio, 2) < 1700;

/* ---------- walls ---------- */
function hang(i) {
  const s = scenes[i], w = $('#wall'); w.textContent = '';
  w.append(el('h1', '', s.title)); if (s.when) w.append(el('p', 'when', s.when));
  const p = el('p', 'said'); s.text.forEach((x, n) => { p.append(el('span', '', x)); if (n < s.text.length - 1) p.append(' '); }); w.append(p);
  if (!s.live) { const d = el('p', 'sr', `Photograph: ${s.alt}`); w.append(d); } else w.append(el('p', 'sr', `Scene: ${s.alt}`));
  body.dataset.at = s.at; w.classList.remove('out');
  $('#chart').hidden = s.id !== 'record'; if (s.id === 'record') chart.build();
  $('#asked').classList.remove('on'); body.classList.remove('asking'); $('#note').classList.remove('on'); activeNote = -1;
  $('#give').hidden = s.id !== 'yours' || !!given; $('#given').hidden = s.id !== 'yours' || !given; body.classList.toggle('mine-given', s.id === 'yours' && !!given);
  if (given) { $('#given p').textContent = given; $('#given').classList.toggle('long', given.length > 70); }
  document.title = i ? `${s.title} · The Day It Asked` : 'The Day It Asked: a photographic history of the Singularity';
  if (!R) { const f = $('#fallback'); f.hidden = false; f.src = `img/${s.img || s.live + '-s'}.webp`; f.alt = s.alt; f.style.objectPosition = s.live === 'earth' ? '75% 50%' : ''; }
  [...$('#line').children].forEach((b, n) => { b.setAttribute('aria-current', n === i ? 'true' : 'false'); if (n !== i) b.style.setProperty('--k', n < i ? 1 : 0); });
  $('#b-prev').setAttribute('aria-disabled', i === 0); $('#b-next').setAttribute('aria-disabled', i === last); $('#read').hidden = s.id !== 'answers';
}
let hanging = 0;
async function go(i, auto = false) {
  i = clamp(i, 0, last); if (i === cur && begun) return; const ticket = ++hanging;
  const s = scenes[i]; $('#wall').classList.add('out'); waiting = true;
  if (R && s.img) await R.load(s.img, small).catch(() => {});
  if (ticket !== hanging) return; waiting = false;
  sound.hush(); if (!auto && sound.on && i >= FIRST && cur < FIRST) sound.score[1].a.currentTime = Math.min(s.score, 210);
  if (!auto && sound.on && i >= FIRST && (i < cur || i > cur + 1)) sound.score[1].a.currentTime = Math.min(s.score, 210);
  prev = cur; tp = t; cur = i; t = 0; cross = 0; lookTo = [0, 0];
  setTimeout(() => { if (ticket === hanging) hang(i); }, still.matches ? 0 : 620);
  history.replaceState(null, '', i ? '#' + s.id : location.pathname + location.search);
  preload();
}
function preload() {
  if (!R) return; const near = [cur + 1, cur + 2, cur - 1].filter(n => scenes[n]?.img).map(n => scenes[n].img);
  near.slice(0, 2).forEach(n => R.load(n, small).catch(() => {})); R.keep([scenes[cur].img, scenes[prev]?.img, ...near].filter(Boolean));
  if (sound.on) for (const n of [cur, cur + 1]) if (scenes[n]) sound.clip(scenes[n].id);
}
function play(p) { playing = p; body.classList.toggle('paused', !p); $('#b-play').setAttribute('aria-label', p ? 'Pause' : 'Play'); }
function begin(withSound) {
  if (withSound) { sound.start(); sound.ctx.resume(); } else { $('#b-sound').textContent = 'Unmute'; }
  begun = true; body.classList.remove('gate'); t = 0; play(true); wake(); preload(); $('#b-play').focus({preventScroll: true});
}

/* ---------- the query record ---------- */
const chart = {
  T0: 0, T1: 50, max: 22, pts: [],
  value(m) {
    const n = Math.sin(m * 2.1) * .16 + Math.sin(m * 5.3 + 1) * .11 + Math.sin(m * 13.7) * .07 + Math.sin(m * 31) * .05;
    if (m < 17) return 18.6 + m * .035 + n; if (m < 17.12) return 19.2 * (1 - (m - 17) / .12); if (m <= 28) return 0;
    return Math.max(0, 3.4 * (1 - Math.exp(-(m - 28) / 5)) + n * .7 * clamp((m - 28) / 3));
  },
  build() {
    const f = $('#chart'); f.textContent = ''; f.style.bottom = ''; const room = innerHeight - $('#wall').getBoundingClientRect().top + 10; if (room > parseFloat(getComputedStyle(f).bottom)) f.style.bottom = room + 'px'; const W = f.clientWidth, H = f.clientHeight, L = 40, B = 30, T = 30; this.box = {W, H, L, B, T};
    const x = this.x = m => L + (W - L) * m / 50, y = this.y = v => T + (H - B - T) * (1 - v / this.max);
    const NS = 'http://www.w3.org/2000/svg', add = (p, n, a, txt) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; p.append(e); return e; };
    const svg = this.svg = add(f, 'svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Questions per second, March 14, 2044, 14:00 to 14:50 UTC. About 19 million until 14:17, zero until 14:28, then a slow return to about 3 million. Dramatized data.'});
    for (const v of [0, 10, 20]) { add(svg, 'line', {class: 'grid', x1: L, x2: W, y1: y(v), y2: y(v)}); add(svg, 'text', {x: 0, y: y(v) + 5}, v ? String(v) : '0'); }
    add(svg, 'text', {x: 0, y: 12}, 'Million questions per second (dramatized)');
    for (const m of W < 600 ? [0, 17, 28, 50] : [0, 10, 17, 28, 40, 50]) add(svg, 'text', {x: x(m), y: H - 4, 'text-anchor': m === 0 ? 'start' : m === 50 ? 'end' : 'middle'}, `14:${String(m).padStart(2, '0')}${m === 50 ? ' UTC' : ''}`);
    let d = ''; for (let m = 0; m <= 50.001; m += .04) d += `${d ? 'L' : 'M'}${x(m).toFixed(1)} ${y(this.value(m)).toFixed(1)}`;
    const id = 'sweep'; const c = add(svg, 'clipPath', {id}); this.clip = add(c, 'rect', {x: 0, y: -20, width: 0, height: H + 40});
    add(svg, 'path', {class: 'rec', d, 'clip-path': `url(#${id})`});
    this.mid = add(svg, 'text', {class: 'big', x: x(22.5), y: y(0) - 22, 'text-anchor': 'middle', opacity: 0}, W < 600 ? '11 min' : 'Eleven minutes');
    this.ask = add(svg, 'g', {opacity: 0}); add(this.ask, 'line', {class: 'hair', x1: x(28), x2: x(28), y1: y(12.8), y2: y(0)}); add(this.ask, 'text', {class: 'big', x: x(28) + 12, y: y(12.8) + 14}, W < 900 ? 'It asks one' : 'Then one question, from the other side');
    this.head = add(svg, 'circle', {r: 4, fill: '#fff2ec', opacity: 0}); this.hair = add(svg, 'line', {class: 'hair', y1: T, y2: H - B, opacity: 0});
    const tip = this.tip = el('div'); tip.id = 'tip'; tip.hidden = true; f.append(tip);
    svg.onpointermove = e => { const m = clamp((e.offsetX - L) / (W - L)) * 50; if (m > this.at) { svg.onpointerleave(); return; } const v = this.value(m); this.hair.setAttribute('x1', x(m)); this.hair.setAttribute('x2', x(m)); this.hair.setAttribute('opacity', 1); tip.hidden = false; const s = Math.floor(m * 60); tip.textContent = `14:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}   ${v < .01 ? '0' : v.toFixed(1) + ' million'}`; tip.style.left = Math.min(x(m) + 12, W - 190) + 'px'; tip.style.top = Math.max(0, e.offsetY - 44) + 'px'; };
    svg.onpointerleave = () => { this.hair.setAttribute('opacity', 0); tip.hidden = true; };
  },
  at: 0,
  draw(t, done) {
    if (!this.svg) return; const c = scenes[4].cue.t, q = t - LEAD;
    // The line keeps pace with the narrator: steady, then the cliff, then nothing until the last sentence is over.
    let m = q < c[2] ? mixv(0, 16.6, clamp((q + 1) / (c[2] + 1))) : q < c[2] + .6 ? mixv(16.6, 17.12, (q - c[2]) / .6) : mixv(17.12, 28, clamp((q - c[2] - .6) / (scenes[4].cue.d - c[2] - .6)));
    if (q > scenes[4].cue.d) m = mixv(28, 50, ease((q - scenes[4].cue.d) / 1.6)); if (done) m = 50; this.at = m;
    this.clip.setAttribute('width', this.x(m) + (m >= 50 ? 5 : 0)); this.head.setAttribute('cx', this.x(m)); this.head.setAttribute('cy', this.y(this.value(m))); this.head.setAttribute('opacity', m < 50 && t > .8 ? 1 : 0);
    this.mid.setAttribute('opacity', clamp((m - 19) / 1.5)); this.ask.setAttribute('opacity', clamp((m - 28) / 3));
  }
};

/* ---------- drawing ---------- */
function view(i, t) {
  const s = scenes[i], k = still.matches ? .5 : clamp(t / (s.len + 3)), e = k * .5 + ease(k) * .5, w = still.matches ? 0 : 1;
  const sway = [Math.sin(clock * .21) * .012 * w, Math.cos(clock * .17) * .007 * w];
  let pulse = 1; if (s.fx.pulse) { const at = LEAD + s.cue.t[2]; pulse = still.matches ? 1 : t < at ? .035 : mixv(.035, 1, ease((t - at) / .4)); }
  return {img: s.img, cam: [mixv(s.from[0], s.to[0], e) + sway[0] - look[0] * .055, mixv(s.from[1], s.to[1], e) + sway[1] - look[1] * .03, mixv(s.from[2], s.to[2], e)], focus: s.focus, pan: R.aspect > 1.5 ? .5 : mixv(s.x, .5, clamp((R.aspect - 1) / .5)), exp: s.dim ?? 1, fx: s.fx, pulse};
}
let ringAt = 0;
function lights(i, t) {
  const s = scenes[i], ring = s.live === 'ring', portrait = R.aspect < 1, q = still.matches ? 99 : t;
  const cloudZ = 2.3; const rad = Math.min(.62, R.aspect * .86), far = Math.sqrt((1.9 / rad) ** 2 + 1), ringZ = 1.127 * 1.9 / Math.min(portrait ? .5 : .7, R.aspect * .88);
  const st = {t: clock, mode: ring ? 1 : 0, wave: -1, tilt: -.4, stars: [], look: [look[0] * .35 + (drag?.a[0] || 0), look[1] * .22 + (drag?.a[1] || 0)], gap: 0};
  if (!ring) {
    st.lit = clamp((q - .8) / 9.2) * 1.02; const front = .45 - st.lit; st.spin = -(front + .06) * 6.28318; st.rise = clamp((q - 10.6) / 6.5); st.ring = 0; st.ringGlow = 0;
    const e = ease(st.rise); st.eye = [0, 0, mixv(far, cloudZ, e)]; const sx = portrait ? 0 : .37, sy = portrait ? .36 : 0; st.shift = [sx * (1 - e), sy * (1 - e)]; if (!e) st.look = [0, 0];
  } else {
    st.lit = 1.1; st.spin = 0; st.rise = 1; const g = clamp((q - .2) / 4.6); st.ring = g; st.ringGlow = ease((g - .45) / .55); const e = ease(g); st.eye = [0, 0, mixv(cloudZ, ringZ, e)]; st.shift = [0, portrait ? .2 * e : 0]; st.look = st.look.map(x => x * (1 - e * .55));
    if (given && g > .97) {
      const a = givenAt < 0 ? 99 : clock - givenAt, fly = still.matches ? 1 : ease(a / 2.4), R1 = Math.min(portrait ? .5 : .7, R.aspect * .88);
      const to = [Math.cos(GAP) * R1 / R.aspect + st.shift[0], Math.sin(GAP) * R1 + st.shift[1]], from = [0, portrait ? -.62 : -.3], bow = Math.sin(fly * Math.PI) * .22;
      st.gap = clamp((a - 2.4) / .5); st.wave = a > 2.4 && a < 5.4 ? (a - 2.4) / 3 : -1; st.ringGlow *= 1 + .8 * Math.exp(-Math.max(a - 2.4, 0) * 1.1) * st.gap;
      st.stars.push({x: mixv(from[0], to[0], fly) - bow * .5, y: mixv(from[1], to[1], fly) + bow, size: 90 + 120 * Math.exp(-Math.abs(a - 2.5) * 2.2), a: .9 + .1 * Math.sin(clock * 2)});
    }
  }
  return st;
}
// A few of the lights can be read.
function notes(st, active) {
  const n = $('#note'); if (!active || st.rise < .93 || !R.count) { if (activeNote >= 0) { n.classList.remove('on'); activeNote = -1; } return; }
  const list = answers.map((_, i) => R.project(i * 37 + 11, st)); st.stars = list.flatMap((p, i) => p ? [{x: p[0], y: p[1], size: (i === activeNote ? 95 : 42) * clamp(2.4 / p[2], .5, 1.3), a: i === activeNote ? 1 : .6}] : []);
  const portrait = R.aspect < 1, inside = p => p && Math.abs(p[0]) < .86 && (portrait ? p[1] > -.02 && p[1] < .74 : p[1] > -.68 && p[1] < .74 && p[0] > (innerHeight < 480 ? .08 : -.12));
  if (hover >= 0 && inside(list[hover])) { if (activeNote !== hover) { activeNote = hover; noteAt = clock; } }
  else if (activeNote < 0 || clock - noteAt > 4.4 || !inside(list[activeNote])) {
    let pick = -1; for (let k = 1; k <= answers.length; k++) { const c = (activeNote < 0 ? k - 1 : (notes.last ?? 0) + k) % answers.length; if (inside(list[c])) { pick = c; break; } }
    if (pick < 0) { n.classList.remove('on'); activeNote = -1; return; } activeNote = notes.last = pick; noteAt = clock;
  }
  const p = list[activeNote]; if (notes.shown !== activeNote) { notes.shown = activeNote; n.children[0].textContent = answers[activeNote][0]; n.children[1].textContent = answers[activeNote][1]; }
  const x = (p[0] + 1) / 2 * innerWidth, y = (1 - p[1]) / 2 * innerHeight, w = n.offsetWidth, right = x + 24 + w < innerWidth - 16; const under = !right && x - 24 - w < 16;
  const wall = $('#wall').getBoundingClientRect(), side = portrait ? 16 : wall.right + 16, floor = (portrait ? wall.top + 78 : innerHeight) - n.offsetHeight - 90;
  n.style.transform = `translate(${clamp(right ? x + 24 : under ? x - w / 2 : x - 24 - w, side, innerWidth - w - 16).toFixed(1)}px,${Math.max(60, Math.min(under ? y + 26 : y - 18, floor)).toFixed(1)}px)`;
  n.classList.toggle('on', clock - noteAt < 3.9 || hover === activeNote);
  notes.list = list;
}
function render() {
  const a = prev >= 0 ? prev : cur, x = still.matches ? ease(cross * 1.5) : cross, A = scenes[a], B = scenes[cur], moving = cross < 1 && prev >= 0;
  if (moving && !A.live && !B.live) {
    const va = view(a, tp), vb = view(cur, t), e = ease(x); if (!still.matches) { va.cam[2] += e * e * .3; vb.cam[2] -= (1 - e) * (1 - e) * .16; }
    if (A.img === B.img) { vb.exp = mixv(va.exp, vb.exp, e); R.drawPlates(vb, null, 0, clock, still.matches); } else R.drawPlates(va, vb, e, clock, still.matches);
  } else if (moving) {
    const e = ease(x);
    if (A.live && B.live) R.drawLights(lights(cur, t), 1);
    else if (B.live) { const va = view(a, tp); va.cam[2] += e * .3; va.exp *= (1 - e) ** 2; R.drawPlates(va, null, 0, clock, still.matches); R.drawLights(lights(cur, t), e); }
    else { const vb = view(cur, t); vb.exp *= e * e; vb.cam[2] -= (1 - e) * .16; R.drawPlates(vb, null, 0, clock, still.matches); const st = lights(a, tp); st.eye[2] -= e * 1.2; R.drawLights(st, 1 - e); }
  } else if (B.live) { const st = lights(cur, t); notes(st, B.id === 'answers' && !body.classList.contains('bare')); R.drawLights(st, 1); }
  else R.drawPlates(view(cur, t), null, 0, clock, still.matches);
}

/* ---------- every frame ---------- */
let slow = 0, frames = 0;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min((ms - now) / 1000, .1); now = ms; if (document.hidden) return;
  const gate = !begun; const live = playing && !waiting; clock += playing || gate ? dt : 0; if (live) t += dt; tp += dt * (playing ? 1 : 0);
  if (cross < 1) cross = Math.min(1, cross + dt / (still.matches ? .8 : CROSS));
  for (const k of [0, 1]) { look[k] += (mouse[k] - look[k]) * (1 - Math.exp(-dt * 2.6)); }
  const s = scenes[cur];
  if (begun) {
    sound.follow(cur, t, live); const q = t - LEAD; const spans = $('#wall .said')?.children;
    if (spans && spans.length === s.text.length) for (let i = 0; i < spans.length; i++) spans[i].classList.toggle('lit', !playing || q >= s.cue.t[i] - .15);
    $('#line').children[cur]?.style.setProperty('--k', clamp(t / s.len).toFixed(3));
    if (s.id === 'record') chart.draw(t, !playing);
    if (s.id === 'kitchen' && cross > .4) {
      const at = s.cue.t[7] + .1, a = $('#asked');
      if (q >= at) { const n = Math.floor((q - at - 1.9) / .62), w = n < 0 ? ['en', 'What is it like?'] : question[n % question.length]; if (a.lang !== w[0] || !a.textContent) { a.lang = w[0]; a.dir = w[0] === 'ar' ? 'rtl' : 'ltr'; a.textContent = w[1]; } if (!a.classList.contains('on')) { const low = innerWidth / innerHeight < 1; a.style.top = low ? 'auto' : ''; a.style.bottom = low ? `${innerHeight - $('#wall').getBoundingClientRect().top + 10}px` : ''; a.classList.add('on'); } body.classList.add('asking'); } else a.classList.remove('on');
    }
    if (live && t >= s.len + (s.id === 'kitchen' ? 4.5 : 0) && cur < last) go(cur + 1, true);
  }
  const from = scenes[prev >= 0 ? prev : 0].year, y = Math.round(mixv(from, s.year, ease(cross * 1.2))); if ($('#year').value !== String(y)) $('#year').value = y;
  if (R) { render(); if (dt > .028) slow++; if (++frames === 90) { if (slow > 55 && R.scale > .5) { R.scale *= .8; size(); } frames = slow = 0; } }
}

/* ---------- controls ---------- */
let idle; function wake() { body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => { if (!document.activeElement?.matches(':focus-visible')) body.classList.add('idle'); }, 3200); }
function size() { R?.resize(innerWidth, innerHeight, devicePixelRatio || 1); }
addEventListener('resize', () => { size(); if (scenes[cur].id === 'record' && !$('#chart').hidden) chart.build(); });
addEventListener('pointermove', e => {
  wake(); if (e.pointerType === 'mouse') mouse = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
  hover = -1; if (scenes[cur].id === 'answers' && notes.list && e.pointerType === 'mouse') { let best = 46; notes.list.forEach((p, i) => { if (!p) return; const d = Math.hypot((p[0] + 1) / 2 * innerWidth - e.clientX, (1 - p[1]) / 2 * innerHeight - e.clientY); if (d < best) { best = d; hover = i; } }); }
});
addEventListener('pointerdown', wake);
let swipe = null; const stage = $('#stage');
stage.addEventListener('pointercancel', () => { swipe = null; });
stage.addEventListener('pointerdown', e => { swipe = null; if (e.target.closest('button,textarea,form') || (e.pointerType === 'mouse' && e.target.closest('#wall'))) return; swipe = {x: e.clientX, y: e.clientY}; });
stage.addEventListener('pointerup', e => { if (!swipe || !begun) return; const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) go(cur + (dx < 0 ? 1 : -1)); });
let wheelAt = 0; stage.addEventListener('wheel', e => { if (!begun || Math.abs(e.deltaY) < 12) return; const n = performance.now(); if (n - wheelAt < 1100) return; wheelAt = n; go(cur + (e.deltaY > 0 ? 1 : -1)); }, {passive: true});
addEventListener('keydown', e => {
  wake(); if (e.target.matches?.('textarea') || $('#index').open || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (!begun) return; if (k === 'ArrowRight' || k === 'PageDown') go(cur + 1); else if (k === 'ArrowLeft' || k === 'PageUp') go(cur - 1);
  else if (k === ' ' && !e.target.matches('button,a')) { e.preventDefault(); play(!playing); } else if (k === 'h' || k === 'H') bare(); else if (k === 'm' || k === 'M') mute(); else if (k === 'Home') go(0); else if (k === 'End') go(last);
});
const bare = () => { const b = body.classList.toggle('bare'); $('#b-text').textContent = b ? 'Show text' : 'Hide text'; };
function mute() { if (!sound.on) { sound.start(); sound.ctx.resume(); sound.mute(false); preload(); } else sound.mute(!sound.muted); $('#b-sound').textContent = sound.muted ? 'Unmute' : 'Mute'; }
$('#loud').onclick = () => begin(true); $('#quiet').onclick = () => begin(false);
$('#b-play').onclick = () => play(!playing); $('#b-prev').onclick = () => { if (cur > 0) go(cur - 1); }; $('#b-next').onclick = () => { if (cur < last) go(cur + 1); }; $('#b-text').onclick = bare; $('#b-sound').onclick = mute;
let resume = false; $('#b-index').onclick = () => { resume = playing; play(false); [...$('#index ol').children].forEach((l, i) => l.firstChild.setAttribute('aria-current', i === cur)); $('#index').showModal(); };
$('#b-close').onclick = () => $('#index').close(); $('#index').addEventListener('close', () => { if (resume) play(true); resume = false; });
let hid = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = playing; if (playing) { play(false); sound.follow(cur, t, false); if (sound.on) sound.score.forEach(x => x.a.pause()); } } else if (hid) play(true); });
$('#give').onsubmit = e => { e.preventDefault(); const v = $('#mine').value.trim(); if (!v) return; given = v; givenAt = clock; store.set(v); body.classList.add('mine-given'); $('#give').hidden = true; $('#given p').textContent = v; $('#given').classList.toggle('long', v.length > 70); $('#given').hidden = false; $('#again').focus({preventScroll: true}); if (!playing) play(true); };
$('#mine').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#give').requestSubmit(); } };
$('#over').onclick = () => { given = null; givenAt = -1; store.set(null); $('#mine').value = ''; body.classList.remove('mine-given'); $('#given').hidden = true; $('#give').hidden = false; $('#mine').focus(); };
$('#again').onclick = () => { if (sound.on) sound.score.forEach(x => { x.a.currentTime = 0; }); go(0); play(true); $('#b-play').focus({preventScroll: true}); };
// After a mouse click on the arrows or the line, Space should still mean pause.
addEventListener('click', e => { if (e.detail && e.target.closest('#b-prev,#b-next,#line')) $('#b-play').focus({preventScroll: true}); });
answers.forEach(([q, who]) => $('#read').append(el('li', '', `${q} ${who}`)));

scenes.forEach((s, i) => {
  const b = el('button'); b.type = 'button'; b.title = `${s.year}: ${s.title}`; b.setAttribute('aria-label', b.title); const bar = el('i'); bar.append(el('b')); b.append(bar); b.onclick = () => { go(i); if (!playing) play(true); }; $('#line').append(b);
  const li = el('li'), c = el('button'); c.type = 'button'; const pic = el('span', 'pic'); pic.style.backgroundImage = s.img ? `url(img/${s.img}-s.webp)` : `url(img/${s.live}-s.webp)`; c.append(pic, el('strong', '', s.title), el('small', '', i === 0 || !s.when ? String(s.year) : s.when)); c.onclick = () => { resume = false; $('#index').close(); go(i); play(true); }; li.append(c); $('#index ol').append(li);
});

/* ---------- open the doors ---------- */
try { R = new Renderer($('#view')); size(); $('#view').addEventListener('webglcontextlost', e => { e.preventDefault(); R = null; $('#view').hidden = true; hang(cur); }); } catch (err) { console.warn('Showing flat photographs:', err.message); R = null; $('#view').hidden = true; }
given = store.get(); hang(0);
if (R) {
  R.load('disc', small).then(preload).catch(() => {});
  fetch('people.bin').then(r => r.arrayBuffer()).then(b => R.buildLights(new Int16Array(b))).catch(() => {});
}
const deep = scenes.findIndex(s => '#' + s.id === location.hash);
if (deep > 0) { cur = deep; prev = -1; begin(false); hang(deep); if (R && scenes[deep].img) { waiting = true; R.load(scenes[deep].img, small).finally(() => { waiting = false; preload(); }); } }
requestAnimationFrame(ms => { now = ms; frame(ms); });
if (new URLSearchParams(location.search).has('inspect')) window.inspect = {scenes, go, play, at: v => { t = v; cross = 1; }, set: o => { if ('cross' in o) cross = o.cross; }, get: () => ({cur, prev, t, cross, playing, waiting, scale: R?.scale, w: R?.canvas.width, count: R?.count, sound}), chart};
