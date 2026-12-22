// Event Horizon: score, ambience and events.
//
//   const sound = createSound({ base: './assets/audio/' });
//   await sound.load(p => ...);                 // fetches the small set needed to begin, the rest follows quietly
//   await sound.start({ muted });               // call from a click or key press
//   sound.sync({ film, playing, scrubbing, explore, held, pulsarG, pulsarPhase, inside });   // every frame
//
// Every layer's place is a function of film time, so any jump lands correctly. Two clocks:
//   film  : until 5:58 and in the last minute, music runs in film seconds, 60 beats a minute.
//   pulsar: from 5:57 to 11:00 the music was written in the pulsar's own frame and is played at rate 2g,
//           locked to pulsarPhase. When the pulsar slows, tempo and pitch slow with it, because they are the same thing.
const END = 720, CUT = 660, CROSS = 420, FALL = 357;
// g for light from straight behind on the guided fall (src/kerr.js). Only used to find a place in the music after a jump;
// the running speed always comes from the live pulsarG.
const G = [[357, .4902], [360, .4899], [370, .4878], [380, .4857], [390, .4835], [400, .4812], [410, .4789], [420, .4764], [435, .4727], [450, .4687], [465, .4645], [480, .46], [495, .4553], [510, .4503], [527, .4441], [540, .439], [555, .4327], [570, .4257], [585, .418], [600, .4094], [609, .4037], [620, .396], [630, .3883], [640, .3798], [651, .3694], [658, .3628], [662, .359]];
const lerp = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, u] = T[i - 1], [b, v] = T[i]; return u + ((v - u) * (x - a)) / (b - a || 1); } return T[T.length - 1][1]; };
const place = (() => { const S = [0], h = 0.05; let s = 0; for (let f = FALL; f < 662; f += h) { s += h * (lerp(G, f) + lerp(G, f + h)); S.push(s); } return (f) => { const q = Math.max(0, Math.min(S.length - 1.001, (f - FALL) / h)), i = q | 0; return S[i] + (S[i + 1] - S[i]) * (q - i); }; })();
const filmAt = (p) => { let a = FALL, b = 662; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; place(m) < p ? (a = m) : (b = m); } return a; };

// Score: [name, content start, content end]. Neighbours share a few seconds of identical music and are crossfaded across exactly
// that stretch, so the two always add up to one.
const SCORE = [
  ['1-bent-star', 8, 72], ['2-far-side', 68, 152], ['3-skimming', 148, 222], ['4-the-seven', 218, 292], ['5-letting-go', 288, 358], ['8-from-the-station', 662, 712],
].map(([n, a, b]) => ({ n: 'score/' + n, a, b, clock: 'film', from: a, to: b, end: b - a }));
[['6-one-minute', 0, 66.6534], ['7a-out', 64.6534, 147.1807], ['7b-around-in', 145.1807, 269.935]].forEach(([n, a, b]) => SCORE.push({ n: 'score/' + n, a, b, clock: 'pulsar', from: filmAt(a), to: Math.min(CUT, filmAt(b)), end: b - a }));
SCORE.sort((p, q) => p.from - q.from);
for (const s of SCORE) for (const q of SCORE) if (q !== s && q.clock === s.clock) { if (q.a < s.a && q.b > s.a) s.in = q.b - s.a; if (q.b > s.b && q.a < s.b) s.out = s.b - q.a; }   // seconds shared with the file before and after
const dB = (v) => (v <= -90 ? 0 : 10 ** (v / 20));
// Beds and the held note: loops with a level drawn against film time, in dB.
const BEDS = [
  { n: 'score/hold', loop: 24, pulsar: true, score: true, level: [[0, -99], [404, -99], [404.1, -60], [413, -17], [430, -17], [441, -60], [441.1, -99]] },
  { n: 'ambience/lantern', loop: 24, level: [[0, -40], [6, -23], [40, -27], [75, -48], [76, -99], [404, -99], [405, -52], [416, -42], [424, -42], [440, -34], [470, -38], [540, -31], [556, -31], [600, -44], [660, -48], [660.1, -99]] },
  { n: 'ambience/disk', loop: 18, level: [[0, -99], [84, -99], [85, -50], [120, -33], [150, -28], [180, -20], [188, -27], [204, -19], [218, -32], [240, -48], [312, -48], [328, -26], [344, -48], [345, -99]] },
  { n: 'ambience/rim', loop: 24, level: [[0, -99], [494, -99], [495, -60], [540, -36], [600, -30], [640, -25], [660, -24], [660.1, -99]] },
];
const TICKS = [[0, -99], [.8, -99], [1, -30], [30, -34], [70, -44], [100, -60], [101, -99], [345, -99], [346, -56], [380, -40], [408, -34], [420, -32], [430, -36], [495, -40], [560, -37], [600, -38], [659.9, -35], [660, -99]];
const PULSE = [[0, -99], [2.2, -99], [2.4, -19], [70, -22], [100, -27], [215, -28], [232, -22], [290, -23], [350, -22], [360, -18], [402, -21], [414, -42], [414.5, -99], [426, -99], [427, -36], [440, -22], [500, -21], [560, -23], [600, -20], [659.9, -19], [660, -99], [694.5, -99], [695, -28], [706, -18], [720, -18]];
const FILES = [...SCORE.map((s) => s.n), ...BEDS.map((b) => b.n), 'events/lantern-tick'];
const LOOK = 0.14;            // seconds of scheduling ahead
const DEAD = 0.5;             // no sync for this long means the page is asleep

export function createSound({ base = './assets/audio/' } = {}) {
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  const raw = new Map(), bufs = new Map(), jobs = new Map(), bad = new Set(), notes = new Set(), voices = new Map();
  let ac = null, out, vol, world, scoreBus, bedBus, eventBus, pulseBuf, tickBuf, tickAt = [], meter;
  let volume = 1, muted = false, started = false, dead = false, asleep = false, dog = 0, drift = null;
  let last = null, lastAt = 0, running = false, cutAt = 0, nextTick = null, nextPulse = null, jumps = 0, made = 0, trail = 0;
  const safe = (fn, d) => (...a) => { try { return fn(...a); } catch (e) { console.debug('[sound]', e && e.message); return d; } };
  const url = (n) => base.replace(/\/?$/, '/') + n + '.mp3';

  // ---------- files ----------
  function get(n) {
    if (raw.has(n)) return raw.get(n);
    const p = fetch(url(n)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { bad.add(n); return null; });
    raw.set(n, p); return p;
  }
  function decode(n) {
    if (!ac || bad.has(n) || bufs.has(n)) return Promise.resolve(bufs.get(n) || null);
    if (!jobs.has(n)) jobs.set(n, get(n).then((b) => b && ac.decodeAudioData(b.slice(0))).then((b) => { jobs.delete(n); if (b) bufs.set(n, b); return b || null; }).catch(() => { jobs.delete(n); bad.add(n); return null; }));
    return jobs.get(n);
  }
  // some decoders keep the 1105 samples an MP3 encoder puts in front
  const lead = (b, want) => (b.duration - want > 0.02 ? 1105 / 48000 : 0);
  function keepNear(film) {
    for (const s of SCORE) { const near = film > s.from - 25 && film < s.to + 4; if (near) decode(s.n); else if (bufs.has(s.n) && !voices.has(s.n)) bufs.delete(s.n); }
  }
  // ---------- graph ----------
  function build() {
    if (ac || !AC || dead) return;
    try { ac = new AC({ latencyHint: 'interactive', sampleRate: 48000 }); } catch { try { ac = new AC(); } catch { dead = true; return; } }
    const g = (to, v = 1) => { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; };
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -5; lim.ratio.value = 12; lim.knee.value = 3; lim.attack.value = 0.004; lim.release.value = 0.2; lim.connect(ac.destination);
    meter = ac.createAnalyser(); meter.fftSize = 16384; meter.smoothingTimeConstant = 0;
    out = g(lim, 1); out.connect(meter); vol = g(out, muted ? 0 : volume); world = g(vol, 0); scoreBus = g(world, 1.25); bedBus = g(world, 1); eventBus = g(world, 1);
    pulseBuf = heart();
    ac.onstatechange = safe(() => { if (ac.state === 'interrupted') halt(0); });
  }
  // The pulsar: two soft pressures close together, tuned to D, with just enough above the bass to exist on small speakers.
  function heart() {
    const sr = ac.sampleRate, n = Math.floor(sr * 0.5), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    const hit = (t, a, k) => { if (t < 0) return 0; const e = (1 - Math.exp(-t * 170)) * Math.exp(-t * k); return a * e * (Math.sin(2 * Math.PI * 73.416 * t) + 0.5 * Math.sin(2 * Math.PI * 146.83 * t) * Math.exp(-t * 9) + 0.2 * Math.sin(2 * Math.PI * 293.66 * t) * Math.exp(-t * 24)); };
    for (let i = 0; i < n; i++) { const t = i / sr; d[i] = 0.7 * (hit(t, 1, 19) + hit(t - 0.13, 0.42, 25)) * Math.min(1, (0.5 - t) / 0.05); }
    return b;
  }
  function spareTick() { const sr = ac.sampleRate, b = ac.createBuffer(1, Math.floor(sr * .06), sr), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = .3 * Math.exp(-t * 160) * Math.min(1, t * 3000) * (Math.sin(2 * Math.PI * 2350 * t) + .5 * Math.sin(2 * Math.PI * 3910 * t)); } return b; }
  function findTicks(b) { const d = b.getChannelData(0), sr = b.sampleRate, w = Math.floor(sr * .5), o = []; for (let c = 0; c < 4; c++) { let m = 0, at = 0; for (let i = c * w; i < Math.min(d.length, (c + 1) * w + sr * .05); i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); at = i; } if (m > .05) o.push(Math.max(0, at / sr - .012)); } return o; }

  // ---------- voices ----------
  const ramp = (p, v, t, d) => { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + d); };
  function drop(v, fade = 0.06) {
    voices.delete(v.key); const t = ac.currentTime; ramp(v.g.gain, 0, t, fade); try { v.s.stop(t + fade + 0.02); } catch { /* never started */ }
    v.s.onended = () => { v.s.disconnect(); v.g.disconnect(); trail--; }; trail++;
  }
  function voice(key, buf, bus, offset, rate, gain, fade, loop) {
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.025; offset += 0.025 * rate; s.buffer = buf; s.playbackRate.value = rate;   // begin a moment ahead, so it begins exactly where we say
    if (loop) { const L = lead(buf, loop + 2); s.loop = true; s.loopStart = 0.5 + L; s.loopEnd = 0.5 + L + loop; }
    g.gain.value = 0; g.gain.setValueAtTime(0, ac.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + fade); s.connect(g); g.connect(bus); s.start(t, offset);
    const v = { key, s, g, at: t, pos: offset, rate, gain, loop, ready: t + fade }; s.onended = () => { if (voices.get(key) === v) voices.delete(key); s.disconnect(); g.disconnect(); };
    voices.set(key, v); made++; return v;
  }
  function run(v, rate) { const t = ac.currentTime; v.pos += (t - v.at) * v.rate; v.at = t; if (Math.abs(rate - v.rate) > 1e-5) { v.s.playbackRate.setValueAtTime(rate, t); v.rate = rate; } return v.pos; }
  function level(v, x) { const t = ac.currentTime; if (t < v.ready || Math.abs(x - v.gain) < 1e-5) return; v.g.gain.setTargetAtTime(x, t, 0.02); v.gain = x; }

  // The audio clock moves in blocks; the frame clock does not. Smoothing the difference keeps beats even.
  function clock() { const w = performance.now() / 1000, d = ac.currentTime - w; drift = drift === null || Math.abs(d - drift) > 0.08 ? d : drift + (d - drift) * 0.04; return Math.max(ac.currentTime, w + drift); }
  // The live shift drives the music, but a value that cannot belong to this part of the fall may not wrench it.
  const speed = (st) => { const n = lerp(G, st.film); return Math.max(n * 0.85, Math.min(n * 1.15, st.pulsarG > 0 ? st.pulsarG : n)); };
  const lockTo = (p, phase) => { let e = phase - p / 2; e -= Math.round(e); return p + 2 * e; };     // same music, on the pulsar's beat
  function score(st, first) {
    const f = st.film, g = speed(st);
    for (const s of SCORE) {
      const give = s.clock === 'pulsar' ? 1.2 : 0, v = voices.get(s.n);      // on the pulsar's beat a file may sit up to a beat off the guided place
      const on = f >= s.from - (s.in ? give : 0) && f < s.to - 0.02 + (s.out ? give : 0) && !(s.clock === 'pulsar' && f >= CUT);
      if (!on) { if (v) drop(v); continue; }
      const b = bufs.get(s.n); if (!b) { decode(s.n); continue; }
      let want = s.clock === 'film' ? f - s.a : lockTo(place(f), st.pulsarPhase || 0) - s.a, rate = s.clock === 'film' ? 1 : 2 * g;
      const L = lead(b, s.end), gain = (p) => Math.min(1, s.in ? Math.max(0, p / s.in) : 1, s.out ? Math.max(0, (s.end - p) / s.out) : 1);
      if (!v && want >= s.end - 0.05) continue;
      // a neighbour already playing the same bar sets the place to the sample, or the crossfade would sound hollow
      const mate = !v && SCORE.map((q) => q !== s && q.clock === s.clock && voices.get(q.n)).find(Boolean); if (mate) { const q = SCORE.find((o) => o.n === mate.key), at = run(mate, mate.rate) - lead(bufs.get(q.n) || b, q.end) + q.a - s.a; if (Math.abs(at - want) < 3) { if (at < 0 || at >= s.end - 0.05) continue; want = at; rate = mate.rate; } }
      if (!v && want < 0) { if (want < -0.3) continue; want = 0; }
      if (!v) { voice(s.n, b, scoreBus, want + L, rate, gain(want), first ? 0.25 : 0.06); continue; }
      const p = run(v, v.rate) - L; let e;
      if (s.clock === 'film') e = want - p; else { const far = place(f) - s.a - p; e = Math.abs(far) > 6 ? far : lockTo(p + s.a, st.pulsarPhase || 0) - s.a - p; }
      if (Math.abs(e) > (s.clock === 'film' ? 0.12 : 1.5)) { drop(v, 0.08); voice(s.n, b, scoreBus, want + L, rate, gain(want), 0.08); jumps++; continue; }
      run(v, rate * (1 + Math.max(-0.004, Math.min(0.004, (Math.abs(e) < 0.012 ? 0 : e) * 0.06)))); level(v, gain(p));
    }
  }
  function beds(st, moving) {
    const f = st.film, frozen = !moving;
    for (const b of BEDS) {
      let x = f >= CUT && f < END ? 0 : dB(lerp(b.level, f)); if (frozen && b.score) x = 0; if (frozen) x *= 0.7;
      const v = voices.get(b.n); if (x < 0.0005) { if (v) drop(v, 0.1); continue; }
      const rate = b.pulsar ? 2 * speed(st) : 1, buf = bufs.get(b.n); if (!buf) { decode(b.n); continue; }
      if (!v) voice(b.n, buf, b.score ? scoreBus : bedBus, 0.5 + ((f * 0.37) % 1) * b.loop, rate, x, 0.5, b.loop); else { run(v, rate); level(v, x); }
    }
  }
  function note(kind, buf, when, offset, dur, rate, gain) {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(eventBus); s.start(when, offset, dur);
    const o = { kind, s, g, when }; notes.add(o); s.onended = () => { notes.delete(o); s.disconnect(); g.disconnect(); };
    log.push({ kind, when, rate, gain }); if (log.length > 400) log.splice(0, 200);
  }
  const log = [];
  function beats(st, moving, ticking) {
    const now = clock(), f = st.film;
    // The pulsar: where the phase will next be whole, and when that is. The estimate improves until the beat is committed.
    const g = Math.max(0.02, st.pulsarG || 0), ph = st.pulsarPhase;
    if (Number.isFinite(ph) && Number.isFinite(st.pulsarG) && st.pulsarG > 0 && ticking) {
      let k = Math.ceil(ph - 1e-6); if (nextPulse !== null && k <= nextPulse && nextPulse - k < 2) k = nextPulse + 1;
      const wait = (k - ph) / g, x = moving || !st.explore ? dB(lerp(PULSE, Math.min(END, f + (moving ? wait : 0)))) : Math.max(dB(-26), dB(lerp(PULSE, f))); if (wait >= 0 && wait < LOOK) { nextPulse = k; if (x > 0 && !(f < CUT && moving && f + wait >= CUT)) note('pulsar', pulseBuf, now + wait, 0, 0.5, Math.min(2, g), x); }
    }
    // Lantern 8: our own clock. Always once a second, halfway between the pulsar's beats while the two still agree.
    if (moving) {
      let k = Math.ceil(f - 0.5 - 1e-6); if (nextTick !== null && k <= nextTick && nextTick - k < 2) k = nextTick + 1;
      const wait = k + 0.5 - f; if (wait >= 0 && wait < LOOK) { nextTick = k; const x = dB(lerp(TICKS, k + 0.5)); if (x > 0) { const b = tickBuf || (tickBuf = spareTick()), i = tickAt.length ? k % tickAt.length : 0; note('lantern', b, now + wait, tickAt.length ? tickAt[i] : 0, 0.15, k & 1 ? 0.94 : 1, x * 2); } }
    }
  }
  function halt(fade = 0.05) {
    if (!ac) return; running = false; nextTick = nextPulse = null; const t = ac.currentTime;
    ramp(world.gain, 0, t, fade || 0.005); cutAt = 0;
    for (const v of [...voices.values()]) drop(v, Math.max(0.01, fade)); for (const o of notes) { try { o.s.stop(Math.max(t + fade + 0.01, 0)); } catch { /* done */ } }
  }
  // 11:00. The gate closes on the sample, not on the frame.
  function guard(f, moving) {
    const t = ac.currentTime, left = CUT - f + clock() - t;
    if (moving && left > 0 && left < 0.3) { const at = t + left; if (!cutAt || Math.abs(at - cutAt) > 0.004) { world.gain.cancelScheduledValues(t); world.gain.setValueAtTime(1, t); world.gain.setValueAtTime(1, Math.max(t, at - 0.005)); world.gain.linearRampToValueAtTime(0, Math.max(t + 0.001, at)); cutAt = at; } return; }
    if (f >= CUT && f < CUT + 1.5) { if (cutAt !== -1) { for (const v of [...voices.values()]) drop(v, 0.004); for (const o of notes) try { o.s.stop(); } catch { /* done */ } if (t >= cutAt) { world.gain.cancelScheduledValues(t); world.gain.setValueAtTime(0, t); } cutAt = -1; } return; }
    if (cutAt) { cutAt = 0; ramp(world.gain, 1, t, 0.05); }
  }

  let prevMove = 0;
  function sync(st) {
    if (!ac || !started || asleep || !st || !Number.isFinite(st.film)) return;
    if (ac.state !== 'running') { last = null; return; }
    const wall = performance.now() / 1000, dt = wall - lastAt, f = Math.max(0, Math.min(END, st.film)), prev = last; lastAt = wall; st = { ...st, film: f }; last = st; keepNear(f);
    const quiet = st.scrubbing || (!st.playing && !st.explore && !st.held) || (f >= END && !st.explore);
    if (quiet) { if (running) halt(st.scrubbing ? 0.04 : 0.09); prevMove = 0; return; }
    const step = prev && dt < DEAD ? f - prev.film : 0, dph = prev && dt < DEAD ? st.pulsarPhase - prev.pulsarPhase : 0;
    if (running && prev && (step < -0.02 || step > dt + 0.35)) { halt(0.04); jumps++; return; }              // a jump: let go now, take up the new place on the next frame
    if (step > 0) prevMove = wall; const moving = !st.held && st.playing && (step > 0 || wall - prevMove < 0.2 || !running);
    const first = !running;
    if (first) { running = true; cutAt = f >= CUT && f < CUT + 1.5 ? -1 : 0; const t = ac.currentTime; ramp(world.gain, cutAt ? 0 : 1, t, 0.03); }
    if (dph < -0.01) nextPulse = null;
    guard(f, moving);
    if (cutAt !== -1) { if (moving) score(st, first); else for (const s of SCORE) { const v = voices.get(s.n); if (v) drop(v, 0.4); } beds(st, moving); if (!first) beats(st, moving, dph > 0); }
  }
  function event(name, o = {}) {
    if (!ac || !started || asleep || ac.state !== 'running') return; const x = o.gain ?? 1;
    if (name === 'tick') note('event', tickBuf || spareTick(), ac.currentTime + 0.005, tickAt[0] || 0, 0.15, 1, 0.06 * x);
    else if (name === 'pulse') note('event', pulseBuf, ac.currentTime + 0.005, 0, 0.5, o.rate || 1, 0.12 * x);
    // anything else, the crossing included, is deliberately silent
  }
  const onHide = () => { if (document.hidden) api.suspend(); else api.resume(); };
  const api = {
    async load(onProgress) {
      const say = (p) => { try { onProgress && onProgress(p); } catch { /* caller's */ } }, must = ['score/1-bent-star', 'score/2-far-side', 'ambience/lantern', 'events/lantern-tick', 'score/hold']; let k = 0; say(0);
      try { await Promise.all(must.map((n) => get(n).then(() => say(++k / must.length)))); } catch { /* get never rejects */ }
      (async () => { for (const n of FILES) { if (dead) return; await get(n); } })();
      return { ok: must.every((n) => !bad.has(n)), failed: [...bad] };
    },
    async start({ muted: m = false } = {}) {
      muted = !!m; build(); if (!ac) return false; vol.gain.value = muted ? 0 : volume;
      try { await Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 1500))]); } catch { /* needs a gesture; resume() may be called again */ }
      if (!started) {
        started = true; document.addEventListener('visibilitychange', onHide);
        dog = setInterval(safe(() => { if (running && performance.now() / 1000 - lastAt > DEAD) halt(0.05); }), 200);
      }
      await Promise.all([decode('ambience/lantern'), decode('score/hold'), decode('ambience/disk'), decode('ambience/rim'), decode('events/lantern-tick').then((b) => { if (b) { tickAt = findTicks(b); if (tickAt.length) tickBuf = b; } })]);
      return ac.state === 'running';
    },
    sync: safe(sync), event: safe(event),
    setMuted: safe((b) => { muted = !!b; if (ac) ramp(vol.gain, muted ? 0 : volume, ac.currentTime, 0.04); }),
    setVolume: safe((v) => { volume = Math.max(0, Math.min(1, +v || 0)); if (ac && !muted) ramp(vol.gain, volume, ac.currentTime, 0.04); }),
    suspend: safe(() => { asleep = true; if (ac) { halt(0.02); setTimeout(() => { if (asleep && ac && ac.state === 'running') ac.suspend().catch(() => {}); }, 60); } }),
    resume: safe(() => { asleep = false; last = null; if (ac && ac.state !== 'closed') return ac.resume().catch(() => {}); }),
    debug: safe(() => ({ state: ac ? ac.state : AC ? 'idle' : 'unavailable', film: last && last.film, running, voices: [...voices.keys()], fading: trail, notes: notes.size, made, jumps, failed: [...bad], decodedMB: Math.round([...bufs.values()].reduce((q, b) => q + b.length * b.numberOfChannels * 4, 0) / 1048576), gains: Object.fromEntries([...voices].map(([k, v]) => [k, +v.gain.toFixed(4)])), rates: Object.fromEntries([...voices].map(([k, v]) => [k, +v.rate.toFixed(4)])), at: Object.fromEntries([...voices].map(([k, v]) => [k, +(v.pos + (ac.currentTime - v.at) * v.rate).toFixed(3)])), analyser: meter, context: ac, log }), {}),
    dispose: safe(() => { clearInterval(dog); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onHide); dead = true; started = false; if (ac) { halt(0.005); const c = ac; setTimeout(() => c.close().catch(() => {}), 40); } ac = null; raw.clear(); bufs.clear(); voices.clear(); }),
  };
  return api;
}
export default createSound;
