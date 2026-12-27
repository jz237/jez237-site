// BELLWETHER audio: the instrument, the hall, and what every event in the sky sounds like.
// createAudio() never throws and never blocks: with no Web Audio at all it is simply quiet.
import { TONIC, mulberry, hashStr, SOUND_IDS } from './audio-dsp.js';
import { createBank } from './audio-bank.js';
import { createEngine, workletBackend, nodeBackend } from './audio-engine.js';
import { createMusic, assignLayers, strokeOf, LAYERS } from './audio-music.js';
import { createSongPlayer } from './audio-song.js';

export { LAYERS, assignLayers };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, Number.isFinite(+x) ? +x : a));
const LOOKAHEAD = 0.3, PUMP_MS = 45;
const GONG_NOTES = [3, 4, 2.4, 3.6, 8 / 3, 2, 4.8];           // A D F C G, the notes every chord forgives
const QUARRIES = ['basalt', 'jade', 'slate'];
const KINDLE = [1, 6 / 5, 4 / 3, 3 / 2, 9 / 5, 2, 9 / 4, 12 / 5, 8 / 3, 3, 18 / 5, 15 / 4]; // climbs from home to the leading note
const CHORD_NAMES = { single: 1, note: 1, dyad: 2, triad: 3, tetrad: 4, pentad: 5, 'full choir': 5, full: 5, choir: 5 };
const BELL_IDS = ['bellwether', 'carillon', 'tocsin'];
const num = (x, d = 0) => (Number.isFinite(+x) ? +x : d);
const chordSize = c => typeof c === 'number' ? c : Array.isArray(c) ? c.length : typeof c === 'string' ? CHORD_NAMES[c.toLowerCase()] || +c || 1 : c?.n || c?.size || 1;

/* ---------------------------------------------------------------- createAudio */

export function createAudio(opts = {}) {
  const wall = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  const bank = opts.bank || createBank({ worker: opts.worker !== false });
  const offline = !!opts.context, rnd = mulberry(99);
  let ctx = null, eng = null, music = null, broken = false, timer = 0, disposed = false, asked = offline;
  let desk = Promise.resolve(), wantLast = { name: null, info: null };
  let crash = () => {};
  let ship = 'bellwether', song = null; // whose bell we carry; the voyage being sung back, if any
  let volM = 0.6, volS = 0.7, sil = 0, list = [], want = { name: null, info: null }, lastScene = '';
  let clockAdd = 0, lastClock = 0, wallMark = wall();
  const holds = new Set();                   // reasons to be asleep: 'user', 'hidden'
  const ev = { beat: 0, tolls: 0, lastToll: -9, lastGong: -9, lastChord: { t: -9, n: 0 }, ghost: [], bed: null, kindle: 0, asked: [], gongAt: new Map(), chimes: new Set(), group: new Map(), won: -9 };

  const safe = fn => (...a) => { if (broken || disposed) return undefined; try { return fn(...a); } catch (e) { api.errors.push(String(e?.stack || e)); if (api.errors.length > 40) broken = true; return undefined; } };

  // Making the sound system can hold the page up for a tenth of a second, so it is made behind the loading page and left asleep.
  function open(early) {
    if (ctx || broken) return !!ctx;
    const AC = opts.context ? null : (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext));
    if (!opts.context && !AC) { broken = true; return false; }
    try {
      if (opts.context) ctx = opts.context;
      else {
        try { ctx = new AC({ latencyHint: 'interactive' }); } catch { ctx = new AC(); }
        if (early) sit(ctx);
        // a 96 or 192 kHz device would double the work for sound nobody can hear
        if (ctx.sampleRate > 50000) { try { const c = new AC({ latencyHint: 'interactive', sampleRate: 48000 }); ctx.close?.()?.catch?.(() => {}); ctx = c; if (early) sit(ctx); } catch { /* keep it */ } }
      }
      const nodes = () => bank.has('hall') || offline ? furnish(nodeBackend(ctx, bank)) : bank.ready.then(() => furnish(nodeBackend(ctx, bank)));
      const canWork = opts.engine !== 'nodes' && ctx.audioWorklet && typeof AudioWorkletNode === 'function';
      desk = canWork ? workletBackend(ctx, bank).then(furnish).catch(nodes) : Promise.resolve(nodes());
      desk = desk.catch(e => { api.errors.push(String(e)); broken = true; });
      if (!offline) {
        timer = setInterval(pump, PUMP_MS);
        ctx.onstatechange = () => { if (ctx.state === 'running') pump(); };
      }
      return true;
    } catch (e) { if (early) { ctx = null; return false; } api.errors.push(String(e)); broken = true; return false; } // refused so soon: the first touch asks again
  }

  const sit = c => { try { c.suspend?.()?.catch?.(() => {}); } catch { /* it was not running */ } };

  function furnish(be) { // the desk has arrived: plug everything in, in the state the game already asked for
    if (disposed) return;
    const t = ctx.currentTime;
    eng = createEngine(ctx, be); music = createMusic(eng);
    eng.levels(volM, volS, t, 0.005);
    if (sil) { eng.silence(sil); music.setSilence(sil, t); }
    music.setVoices(list, t);
    bank.ready.then(() => { if (!disposed && eng) eng.preload(SOUND_IDS.filter(i => i !== 'hall')); });
    // If the audio thread ever fails, rebuild from ordinary nodes and carry on.
    const fell = () => { if (disposed || be.kind !== 'worklet') return; api.errors.push('worklet stopped'); eng?.close?.(); eng = music = null; const again = wantLast; bank.recast().then(() => { furnish(nodeBackend(ctx, bank)); want = { ...again }; pump(); }); };
    crash = fell; eng.onCrash?.(fell);
    pump();
  }

  const pump = safe(() => {
    if (!eng || (!offline && ctx.state !== 'running')) return;
    const t = eng.now();
    if (want.name && !song && bank.has('pad2')) { const w = want; want = { name: null, info: null }; music.start(w.name, w.info, t); }
    music.pump(t, LOOKAHEAD);
    if (offline) song?.tick();
    // Waves nobody announced (an echo, a hull that rings when hurt) still deserve a soft bell.
    while (ev.ghost.length) { const g = ev.ghost.shift(); if (t - ev.lastToll > 0.07 && t - ev.lastGong > 0.05) ghostToll(g); }
  });

  /* ------------------------------------------------ who may speak, and how often */
  const allow = (key, gapS) => { const t = eng.now(), l = ev.group.get(key) ?? -9; if (t - l < gapS) return false; ev.group.set(key, t); return true; };
  // several of the same thing at once: each one softer than the last
  const crowd = (key, win = 0.1) => { const t = eng.now(), k = '#' + key, c = ev.group.get(k); if (!c || t - c.t > win) { ev.group.set(k, { t, n: 1 }); return 1; } c.n++; return 1 / Math.pow(c.n, 0.75); };
  const K = () => music.key;
  const strike = (r, gain, o = {}) => { // a bell on a note of the harmony, with the profile that agrees with it
    const maj = music.bellIsMajor(r);
    const id = o.small || r > 2.45 ? (maj ? 'smallMaj' : 'smallMin') : r < 1.42 ? (maj ? 'tollMaj1' : 'tollMin1') : (maj ? 'tollMaj2' : 'tollMin2');
    return eng.play(id, { ratio: r * K(), gain, ...o });
  };
  // The ship's own bell, whichever ship it is. o as for strike.
  const ring = (r, gain, o = {}) => { const t = o.t || eng.now(); for (const [id, x, g, dt, lp] of strokeOf(ship, music.chord, r)) eng.play(id, { ...o, ratio: x * K(), gain: gain * g, t: t + dt, lp: lp && o.lp ? Math.min(lp, o.lp) : lp || o.lp || 0 }); };
  function ghostToll({ pan, power }) { strike(music.chord.toll[ev.beat % 4] * 2, 0.17 * (power > 1 ? 1.3 : 1), { small: true, pan, send: 0.7, lp: 2200, prio: 1 }); ev.lastToll = eng.now(); }

  function resonance(n, pan) {
    const t = eng.now(), c = music.chord, old = ev.lastChord, from = t - old.t < 0.11 ? old.n : 1;
    if (n <= from) return;
    ev.lastChord = { t, n };
    const root = music.near([c.n[0]], 2.1), five = music.near([c.n[2]], 3), third = music.near([c.n[1]], 3.9), color = music.near([c.add], 5);
    const set = [[root, 0.23], [five, 0.21], [third, 0.17], [color, 0.13], [root * 4, 0.08]];
    for (let k = from === 1 ? 0 : from; k < Math.min(5, n); k++) strike(set[k][0], set[k][1] * (0.9 + n * 0.05), { t: t + k * 0.026, pan: pan * 0.5 + (k - 2) * 0.16, send: 0.45 + n * 0.05, prio: 3 });
    if (n >= 3) strike(root / 2, 0.13 + 0.02 * n, { send: 0.4, prio: 3 });
    // the choir answers from the triad up, wider each time
    if (n >= 3) {
      const len = n >= 5 ? 1.5 : n === 4 ? 0.8 : 0.4, v = n >= 5 ? 0.2 : n === 4 ? 0.15 : 0.11, x = { att: 0.09, dur: len, rel: 1.1 + n * 0.12, send: 0.6, prio: 3 };
      eng.play('altoAh1', { ratio: music.near(c.n, 1.6) * K(), gain: v, pan: -0.3, ...x });
      eng.play('altoAh2', { ratio: music.near(c.n, 2.5) * K(), gain: v * 0.9, pan: 0.3, ...x });
      if (n >= 4) { eng.play('tenorAh', { ratio: music.near(c.n, 1.05) * K(), gain: v * 0.8, ...x }); eng.play('bassOh1', { ratio: music.near([c.n[0]], 0.6) * K(), gain: v, ...x }); }
      if (n >= 5) { eng.play('sopAh', { ratio: music.near(c.n, 3.9) * K(), gain: v * 0.5, ...x, att: 0.16 }); eng.play('grand', { ratio: music.near([c.n[0]], 0.6) * K(), gain: 0.3, send: 0.4, prio: 3, lp: 1800 }); }
    }
    eng.duck(0.12 + 0.08 * Math.min(5, n), 0.25 + n * 0.09, 0.35 + n * 0.06);
    music.warm(0.06 * n);
  }

  const BED = [['drone', 1, 0, 0.13], ['pad2', 3, 0.3, 0.08], ['altoAh2', 2, 0.5, 0.13], ['altoAh2', 3, 0.68, 0.11], ['sopOo2', 4, 0.8, 0.06]];
  function kindleBed(x) { // the star hums louder and higher the nearer it is to waking
    const t = eng.now();
    if (x <= 0 || x >= 1) { if (ev.bed) { for (const v of ev.bed) v?.release(t, x >= 1 ? 0.5 : 0.8); ev.bed = null; } return; }
    if (!ev.bed) ev.bed = BED.map(([id, r]) => eng.play(id, { ratio: r * K(), gain: 0.002, att: 0.5, dur: 1e5, rel: 1, send: 0.5, prio: 4 }));
    BED.forEach(([, , from, g], i) => ev.bed[i]?.level(Math.max(0.0006, g * Math.pow(clamp((x - from) / (1 - from)), 1.15)), t, 0.35));
  }

  function ignite(sealed) {
    const t = eng.now(), k = K(), x = { send: 0.55, prio: 5 }, hold = sealed ? 0.35 : 1; // a sealed star flares, and is shut again
    kindleBed(1); eng.unhush(); ev.won = t;
    eng.play('grand', { ratio: 0.5 * k, gain: 0.46, ...x });
    eng.play('dawn', { rate: k, gain: 0.3, ...x });
    strike(1, 0.2, { t: t + 0.03, ...x });
    // the minor third the whole voyage leaned on turns major: that is what a star sounds like
    for (const [id, r, g, pan, d] of [['bassOh1', 0.5, 0.34, 0, 0], ['bassOh2', 0.75, 0.24, -0.2, 0], ['tenorAh', 1, 0.24, 0.25, 0.1], ['tenorAh', 1.25, 0.24, -0.3, 0.2], ['altoAh1', 1.5, 0.24, 0.4, 0.3], ['altoAh2', 2, 0.24, -0.4, 0.4], ['altoAh2', 2.5, 0.22, 0.2, 0.55], ['sopAh', 3, 0.12, -0.15, 0.7], ['sopAh', 4, 0.1, 0.15, 0.9]])
      eng.play(id, { ratio: r * k, t: t + d, gain: g * 0.72, pan, att: 1.1, dur: (3.5 - d * 0.4) * hold, rel: sealed ? 1.6 : 3.2, ...x });
    [4, 5, 6, 7.5, 8, 10, 12].forEach((r, i) => eng.play(r > 5 ? 'tine2' : 'tine1', { ratio: r * k, t: t + 0.75 + i * 0.125, gain: 0.08 - i * 0.006, pan: (i % 2 ? 1 : -1) * 0.4, send: 0.8, prio: 3 }));
    eng.duck(sealed ? 0.5 : 0.72, 3.4 * hold, sealed ? 0.8 : 1.6);
    music.lift(sealed ? ['I'] : ['I', 'IV', 'I']); music.warm(0.6);
  }

  const S = { // one entry per simulation event
    beat(e) { api.beat(e.n); },
    toll(e, pan) {
      const c = music.chord, b = ev.beat % 4, r = c.toll[b], t = eng.now();
      ev.lastToll = t; ev.tolls++;
      ring(r, 0.4, { pan: pan * 0.4, send: 0.34, prio: 4 });
      if (ship === 'bellwether') strike(music.near([c.n[0]], r * 2.02), 0.05, { small: true, pan: 0.2, send: 0.6, lp: 3000 });
      ev.asked.push({ t, r }); if (ev.asked.length > 6) ev.asked.shift();
      eng.duck(0.2, 0.16, 0.4); music.warm(0.05);
    },
    wave(e, pan) { const w = e.wave || e; if (w.team === 'mute') { if (allow('mr', 0.05)) S.muteRing(e, pan); return; } 
      if (/^(toll|gong|chime|planet)$/.test(w.src)) return; // these speak for themselves
      if (w.src === 'answer') { S.answer(w, pan); return; }
      if (w.src) { if (allow('ghost', 0.03)) ghostToll({ pan, power: w.power }); } else if (ev.ghost.length < 4) ev.ghost.push({ pan, power: w.power }); },
    // The echoing sky gives your toll back, two beats late, from the far side of the star: the same note, all hall and no strike.
    answer(e, pan) {
      const t = eng.now(), late = 2 * music.beatDur; let k = -1, bd = 0.6;
      ev.asked.forEach((q, i) => { const d = Math.abs(t - q.t - late); if (d < bd) { bd = d; k = i; } });
      const q = k >= 0 ? ev.asked.splice(k, 1)[0].r : music.chord.toll[ev.beat % 4], r = music.near(music.chord.n, q);
      ev.lastToll = t; strike(r, 0.2, { pan: pan * 0.8, send: 1, lp: 1100, prio: 2 }); eng.play('altoAh1', { ratio: music.near([r], 1.7) * K(), gain: 0.05, att: 0.25, dur: 0.5, rel: 1.4, pan: pan * 0.8, send: 1, lp: 900 });
    },
    gong(e, pan) {
      const t = eng.now(), h = typeof e.id === 'number' ? e.id : hashStr(e.id), chime = e.kind === 'chime' || ev.chimes.has(e.id) || /chime|^c/i.test(String(e.id));
      ev.lastGong = t;
      if (t - (ev.gongAt.get(h) ?? -9) < 0.03) return; ev.gongAt.set(h, t); if (ev.gongAt.size > 200) ev.gongAt.clear();
      const gen = e.wave?.gen || 1, g = Math.pow(0.88, gen - 1) * crowd('gong', 0.06);
      if (chime) return void eng.play('tine1', { ratio: GONG_NOTES[h % 7] * 1.5 * K(), gain: 0.16 * g, pan: pan * 0.7, send: 0.6, prio: 2 });
      const q = (h + (h >>> 3)) % 3;
      eng.play(QUARRIES[q], { ratio: GONG_NOTES[h % 7] * K(), gain: [0.18, 0.19, 0.27][q] * g, pan: pan * 0.7, send: 0.42, prio: 2 });
      music.warm(0.02);
    },
    lance(e, pan) {
      const n = music.chord.n; // a different chord tone each beat, high but round
      eng.play('lance', { ratio: music.near(n, [3, 3.7, 4.4, 3.3][ev.beat % 4]) * K(), gain: 0.15, pan: pan * 0.5, send: 0.45, prio: 4 });
      if (ship === 'tocsin') eng.play('iron1', { ratio: music.near([n[0]], 1.05) * K(), gain: 0.24, pan: pan * 0.5, send: 0.3, prio: 3 }); // she throws the whole bell behind it
      const k = Math.min(3, (e.points?.length || 2) - 2);
      for (let i = 1; i <= k; i++) eng.play('smallMin', { ratio: music.near(n, 4 + i) * K(), t: eng.now() + 0.07 * i, gain: 0.1, pan: i % 2 ? 0.5 : -0.5, send: 0.7 }); // mirrors
      eng.duck(0.16, 0.14, 0.35); music.warm(0.05);
    },
    chime(e, pan) { ev.chimes.add(e.id); eng.play('tine0', { ratio: music.near(music.chord.n, 3.1) * K(), gain: 0.13, pan: pan * 0.7, send: 0.5, prio: 2 }); eng.play('tock', { gain: 0.16, pan: pan * 0.7, send: 0.2 });
      if (ship === 'carillon') eng.play('wed2', { ratio: music.near(music.chord.n, 3.1) * 2 * K(), t: eng.now() + 0.03, gain: 0.12, pan: pan * 0.7, send: 0.5, prio: 2 }); }, // hers rings as it is hung
    hit(e, pan) {
      const n = chordSize(e.chord), d = e.dmg ?? 1, c = crowd('hit', 0.08);
      if (e.how === 'nova') return void eng.play('thwack', { rate: 0.8, gain: 0.3 * c, pan: pan * 0.8, send: 0.4 });
      if (d <= 0) return void eng.play('choke', { gain: 0.3 * c, pan: pan * 0.8, send: 0.12, rate: 0.8 });
      eng.play('thwack', { rate: 1.12 - 0.05 * Math.min(6, d) + rnd() * 0.08, gain: (0.44 + 0.06 * Math.min(6, d)) * c, pan: pan * 0.8, send: 0.16, prio: 2 });
      if (n >= 2) resonance(n, pan); else music.warm(0.03);
    },
    kill(e, pan) { eng.play('dust', { rate: K(), gain: 0.34 * crowd('kill', 0.15), pan: pan * 0.8, send: 0.5, prio: 3 }); music.warm(0.08); },
    hurt(e) {
      const d = clamp(e.dmg ?? 1, 1, 5), c = crowd('hurt', 0.12);
      eng.play('hurt', { rate: K() * (1.06 - 0.03 * d), gain: (0.6 + 0.07 * d) * c, send: 0.25, prio: 5 });
      if (Number.isFinite(e.hull)) music.setPeril(e.hull > 0 && e.hull <= 3);
      eng.duck(0.4, 0.3, 0.6); eng.hush(0.3, 0.12, 0.7); music.warm(0.12);
    },
    muteRing(e, pan) { ev.group.set('mr', eng.now()); const c = crowd('mute', 0.2); eng.play('inhale', { gain: 0.4 * c, pan: pan * 0.4, send: 0, prio: 4, dest: 'ui' }); eng.hush(0.85, 0.75, 1.5); },
    silenced(e, pan) { eng.play('choke', { gain: 0.36 * crowd('sil', 0.1), pan: pan * 0.7, send: 0.05, prio: 1 }); },
    line(e, pan) { eng.play('tear', { gain: 0.44 * crowd('line', 0.1), rate: 0.95 + rnd() * 0.1, pan: pan * 0.6, send: 0.2, prio: 3 }); },
    eat(e, pan) { eng.play('eat', { gain: 0.42, pan: pan * 0.7, send: 0.14, prio: 3 }); },
    bump() { eng.play('bump', { gain: 0.55, send: 0.25, prio: 4 }); eng.duck(0.25, 0.15, 0.4); },
    kindle(e, pan) {
      const x = clamp(e.n / (e.need || 12)), i = Math.min(KINDLE.length - 1, Math.floor(x * KINDLE.length));
      ev.kindle = x;
      const g = (0.13 + 0.09 * x) * crowd('ember', 0.12);
      eng.play('ember', { ratio: KINDLE[i] * K(), gain: g, pan: pan * 0.3, send: 0.5, prio: 3 });
      if (e.two) { // the small star takes it first and hands it to the large one, a fifth below
        const r = music.near([1.5 * KINDLE[i]], 3.4); eng.play('ember', { ratio: r * K(), gain: g * 0.5, pan: pan * 0.8, send: 0.7, prio: 2 }); eng.play('tine1', { ratio: r * K(), t: eng.now() + 0.11, gain: 0.05, pan: -pan * 0.5, send: 0.8, prio: 1 });
      }
      if (x < 1) kindleBed(x);
    },
    ignite(e) { if (allow('ignite', 1)) ignite(!!e.sealed); },
    phase(e) {
      music.setPhase((e.n ?? 1)); music.warm(0.5);
      eng.play('grand', { ratio: 0.5 * 16 / 15 * K(), gain: 0.42, send: 0.6, prio: 5, lp: 2000 });
      eng.play('altoAh1', { ratio: 1.6 * K(), gain: 0.22, att: 0.5, dur: 1.4, rel: 1.6, send: 0.7, prio: 3, lp: 900 });
      eng.play('inhale', { gain: 0.36, send: 0, prio: 3, dest: 'ui' }); eng.hush(0.55, 0.4, 1.2);
    },
    // the smaller happenings
    planet(e, pan) { eng.play('basalt', { ratio: 1.5 * K(), gain: 0.2 * crowd('planet', 0.06), pan: pan * 0.7, send: 0.6, prio: 2, lp: 1500 }); },
    reflect(e, pan) { eng.play('smallMin', { ratio: music.near(music.chord.n, 4.5) * K(), gain: 0.12, pan: pan * 0.7, send: 0.6, prio: 2 }); },
    glint(e, pan) { eng.play('smallMin', { ratio: music.near(music.chord.n, 5) * K(), gain: 0.12, pan: pan * 0.7, send: 0.7, prio: 2 }); },
    spawn(e, pan) { eng.play('page', { rate: 1.25, gain: 0.16 * crowd('spawn', 0.1), pan: pan * 0.7, send: 0.3 }); },
    spit(e, pan) { eng.play('jade', { ratio: 3 * K(), gain: 0.13 * crowd('spit', 0.1), pan: pan * 0.7, send: 0.5 }); eng.play('choke', { gain: 0.2, pan: pan * 0.7, rate: 0.7 }); },
    crash(e, pan) { eng.play('bump', { rate: 1.25, gain: 0.34, pan: pan * 0.7, send: 0.3, prio: 2 }); eng.play('page', { rate: 0.8, gain: 0.16, pan: pan * 0.7 }); },
    clash(e, pan) { eng.play('page', { rate: 0.75, gain: 0.24, pan: pan * 0.7, send: 0.25, prio: 2 }); eng.play('thwack', { rate: 0.75, gain: 0.4, pan: pan * 0.7 }); },
    bite(e, pan) { eng.play('scratch', { rate: 0.6, gain: 0.3, pan: pan * 0.5, send: 0.1, prio: 2 }); eng.play('no', { rate: 0.8, gain: 0.3, pan: pan * 0.5 }); },
    blocked(e, pan) { strike(music.near(music.chord.n, 3), 0.18, { pan: pan * 0.4, send: 0.6, prio: 3 }); eng.play('choke', { gain: 0.24, rate: 0.8 }); },
    sheltered() { eng.play('breath', { gain: 0.16, rate: 0.7, send: 0.3 }); },
    mend(e) { const t = eng.now(), n = music.chord.n; [n[0] * 2, n[2] * 2].forEach((r, i) => eng.play('tine0', { ratio: music.near([r], 2.6 + i) * K(), t: t + i * 0.13, gain: 0.09, send: 0.6, prio: 2 })); if (Number.isFinite(e.hull)) music.setPeril(e.hull <= 3); },
    // A comet goes over: air first, then a low string of light behind it, moving across from one side to the other.
    comet(e) {
      if (e.on === false || !allow('comet', 1)) return;
      const t = eng.now(), d = clamp((num(e.bt1, 200) - num(e.bt0, 20)) / 60, 1, 4) * music.beatDur, a = clamp(num(e.x0) / 100, -0.9, 0.9), b = clamp(num(e.x1) / 100, -0.9, 0.9), n = music.chord.n;
      [[a, 0, 0.42], [(a + b) / 2, 0.22, 0.6], [b, 0.55, 0.4]].forEach(([p, s, l], i) => eng.play('surf', { rate: [1.5, 1.9, 1.2][i], t: t + s * d, gain: [0.2, 0.27, 0.17][i], pan: p, att: d * 0.34, dur: d * l, rel: d * 0.7 + 0.4, send: 0.3, prio: 3 })); // it falls in pitch as it leaves
      [[a, 0.04, 3.3], [b, 0.42, 2.6]].forEach(([p, s, r]) => eng.play('glass1', { ratio: music.near(n, r) * K(), t: t + s * d, gain: 0.06, pan: p, att: d * 0.3, dur: d * 0.45, rel: 1.2, send: 0.7, prio: 2 }));
      for (let i = 0; i < 7; i++) { const u = i / 6; eng.play('tine1', { ratio: music.near(i % 2 ? n : [n[0]], 4.8 - 2.2 * u) * K(), t: t + d * (0.24 + 0.62 * u), gain: 0.042 * (1 - Math.abs(u - 0.4)), pan: a + (b - a) * (0.2 + 0.7 * u), send: 0.8, prio: 1 }); }
    },
    cometHit(e, pan) { // for the ship the hull speaks too, in its own event
      eng.play('bump', { rate: 1.12, gain: 0.3 * crowd('comethit', 0.1), pan: pan * 0.8, send: 0.4, prio: 3 }); eng.play('slate', { ratio: 3.6 * K(), gain: 0.12, pan: pan * 0.8, send: 0.6, prio: 2 });
    },
    leap(e, pan) { eng.play('leap', { rate: 0.94 + rnd() * 0.12, gain: 0.42 * crowd('leap', 0.12), pan: pan * 0.8, send: 0.2, prio: 3 }); },
    // a Snuffer pinches the star: two embers go down a step where they should have gone up, and the bed sinks with them
    pinch(e, pan) {
      const x = clamp((e.n ?? 0) / (e.need || 12)), i = Math.min(KINDLE.length - 1, Math.floor(x * KINDLE.length)), t = eng.now();
      eng.play('pinch', { gain: 0.33, pan: pan * 0.4, send: 0.3, prio: 4 });
      [Math.min(KINDLE.length - 1, i + 2), i].forEach((k, q) => eng.play('ember', { ratio: KINDLE[k] * K(), t: t + 0.05 + q * 0.17, gain: 0.12 - q * 0.03, pan: pan * 0.3, send: 0.5, lp: 1500 - q * 600, prio: 3 }));
      eng.duck(0.3, 0.3, 0.6);
    },
    snuff(e, pan) { if (Number.isFinite(e.n)) kindleBed(clamp(e.n / (e.need || 12))); if (e.id !== undefined && e.id !== null) return S.pinch(e, pan); eng.play('fizzle', { rate: 0.7, gain: 0.34, pan: pan * 0.3, send: 0.4, prio: 2 }); },
    held() { eng.play('altoAh1', { ratio: 1.5 * K(), gain: 0.1, att: 0.5, dur: 0.7, rel: 1, send: 0.7, prio: 3, lp: 1000 }); },
    fade(e, pan) { ev.chimes.delete(e.id); eng.play('tine1', { ratio: 3 * K(), gain: 0.04, pan: pan * 0.6, send: 0.8, prio: 0, lp: 1400 }); },
    refrain() { const t = eng.now(), n = music.chord.n; n.forEach((r, i) => eng.play('string2', { ratio: music.near([r], 2.4 + i * 0.7) * K(), t: t + i * 0.07, gain: 0.1, send: 0.5, prio: 2 })); },
    vigil() { eng.play('altoAh1', { ratio: music.near(music.chord.n, 1.5) * K(), gain: 0.11, att: 0.7, dur: 1.6, rel: 1.6, send: 0.7, prio: 2, lp: 1600 }); },
    pressure() { eng.play('inhale', { rate: 0.7, gain: 0.34, send: 0, dest: 'ui', prio: 3 }); eng.hush(0.5, 0.5, 1.4); },
    lastLight() { ring(1, 0.34, { send: 0.7, prio: 5 }); for (const [r, p] of [[1.5, -0.3], [2, 0.3]]) eng.play('altoAh1', { ratio: r * K(), gain: 0.14, att: 0.3, dur: 1.4, rel: 2, send: 0.7, pan: p, prio: 5 }); eng.unhush(); },
    fizzle() { eng.play('fizzle', { gain: 0.3, send: 0.15, prio: 2 }); },
    rest() { eng.play('breath', { gain: 0.12, rate: 0.96 + rnd() * 0.08, send: 0.3, prio: 0 }); },
    win() {
      if (!allow('win', 2)) return;
      const t = eng.now(), late = t - ev.won < 2.5 ? 2.6 : 0.35; kindleBed(0);
      [[1.5, 0], [2, 0.25], [2.5, 0.5], [3, 1], [4, 1.02], [5, 1.04]].forEach(([r, d], i) => eng.play(r === 2.5 || r === 5 ? 'smallMin' : 'smallMaj', { ratio: r * K(), t: t + late + d, gain: 0.17 - i * 0.014, pan: (i - 2.5) * 0.12, send: 0.7, prio: 5 }));
      eng.play('altoAh1', { ratio: 1.25 * K(), t: t + late + 1, gain: 0.13, att: 0.4, dur: 1.6, rel: 1.8, send: 0.6, prio: 4 });
      eng.play('altoAh2', { ratio: 2 * K(), t: t + late + 1, gain: 0.12, att: 0.4, dur: 1.6, rel: 1.8, send: 0.6, prio: 4 });
      if (late < 1) music.lift(['I', 'IV', 'I']);
      eng.duck(0.45, 1.6 + late, 1.2);
    },
    lose() {
      if (!allow('lose', 2)) return;
      const t = eng.now(); kindleBed(0);
      eng.play('hurt', { rate: 0.8 * K(), gain: 0.5, send: 0.5, prio: 5 });
      [[2, 0.5], [1.5, 1.3], [1.2, 2.2], [1, 3.4]].forEach(([r, d], i) => eng.play(i === 2 ? 'tollMaj1' : i < 2 ? 'tollMin2' : 'tollMin1', { ratio: r * K(), t: t + d, gain: 0.28 - i * 0.045, send: 0.7, lp: 2200 - i * 420, prio: 5 }));
      eng.duck(0.6, 3, 2);
    },
  };

  // The desk: small brass and paper. name -> what it does. Anything unknown is a quiet tick.
  const u = (id, gain, o = {}) => eng.play(id, { gain, dest: 'ui', send: 0.12, prio: 2, ...o });
  const pluck = (rs, gap, gain, id = 'tine1') => rs.forEach((r, i) => u(id, gain, { ratio: r * K(), t: eng.now() + i * gap, send: 0.5, pan: (i - rs.length / 2) * 0.1 }));
  const inkNote = (r, id = 'tine0', g = 0.08) => u(id, g, { ratio: r * K(), send: 0.4 });
  const U = {
    hover() { if (allow('hover', 0.05)) u('tick', 0.11, { rate: 1.18 + rnd() * 0.08 }); },
    tick() { if (allow('tick', 0.03)) u('tick', 0.24, { rate: 0.98 + rnd() * 0.05 }); },
    press() { u('tick', 0.5, { rate: 0.94 }); },
    toggle(o) { u(o?.on === false ? 'tock' : 'tick', 0.46); },
    slide() { if (allow('slide', 0.045)) u('tick', 0.15, { rate: 1 + rnd() * 0.05 }); },
    scrub(o) { if (allow('scrub', 0.05)) u('tick', 0.15, { rate: 0.9 + 0.35 * clamp(o?.at ?? 0.5) }); },
    page() { u('page', 0.14, { rate: 0.95 + rnd() * 0.12 }); },
    back() { u('page', 0.13, { rate: 0.84 }); u('tock', 0.24); },
    ink() { if (allow('ink', 0.06)) u('scratch', 0.09, { rate: 0.9 + rnd() * 0.25 }); },
    erase() { u('scratch', 0.12, { rate: 0.7 }); u('tock', 0.24); },
    no() { u('no', 0.36); },
    ring() { u('latch', 0.46); },
    foundry() { u('ratchet', 0.3); u('smallMin', 0.12, { ratio: 2 * K(), t: eng.now() + 0.42, send: 0.6, lp: 1800 }); },
    mend() { u('ratchet', 0.2); pluck([1.5, 2, 3], 0.14, 0.07, 'tine0'); },
    travel() { u('ratchet', 0.24); u('page', 0.2, { t: eng.now() + 0.1 }); pluck([2, 3, 4], 0.16, 0.09, 'string2'); },
    reward() { pluck([2, 2.4, 3, 3.6, 4], 0.09, 0.075); },
    take() { const g = 0.13; for (const [r, d] of [[1.5, 0], [2, 0.12], [3, 0.24]]) u('smallMin', g, { ratio: r * K(), t: eng.now() + d, send: 0.6 }); u('page', 0.08); },
    voice() { const t = eng.now(); for (const [id, r, d] of [['tenorAh', 1, 0], ['altoAh1', 1.5, 0.35], ['altoAh2', 2, 0.7], ['sopOo1', 3, 1.05]]) eng.play(id, { ratio: r * K(), t: t + d, gain: 0.12, att: 0.5, dur: 2.4 - d, rel: 2, send: 0.7, prio: 4 }); eng.duck(0.4, 2.4, 1.2); },
    begin() { u('latch', 0.24); ring(1, 0.3, { send: 0.6, prio: 4 }); strike(3, 0.07, { t: eng.now() + 0.05, send: 0.7 }); },
    score() { if (allow('score', 0.04)) u('tick', 0.24, { rate: 1.05 }); },
    seal() { u('latch', 0.3, { rate: 0.8 }); u('smallMaj', 0.13, { ratio: 1.8 * K(), send: 0.6 }); },
    leaf() { u('leaf', 0.8, { rate: 0.95 + rnd() * 0.1 }); },
    // a deed goes into the ledger: the page, two small bells a fourth apart, and a drop of wax
    deed() { const t = eng.now(); u('leaf', 0.45); [[3, 0.1, 0.12], [4, 0.27, 0.13], [6, 0.29, 0.04]].forEach(([r, d, g]) => u(r > 5 ? 'wed2' : 'wed1', g, { ratio: r * K(), t: t + d, send: 0.7, prio: 4 })); u('latch', 0.16, { rate: 0.8, t: t + 0.62 }); },
    // choosing a ship: she says her name once
    bell(o) { const was = ship; if (o?.id) ship = BELL_IDS.includes(o.id) ? o.id : 'bellwether'; ring(1, 0.26, { send: 0.5, prio: 4 }); ship = was; },
    // writing a note on the staff lets you hear it, small and close, at the pitch it will ring
    toll(o) { u('scratch', 0.07); const r = music.chord.toll[(o?.slot ?? o?.beat ?? 0) % 4]; u(ship === 'carillon' ? 'wed1' : ship === 'tocsin' ? 'iron2' : music.bellIsMajor(r) ? 'smallMaj' : 'smallMin', 0.1, { ratio: r * 2 * K(), send: 0.35, lp: 2600 }); },
    lance(o) { u('scratch', 0.07); u('lance', 0.045, { ratio: music.near(music.chord.n, [3, 3.7, 4.4, 3.3][(o?.slot ?? o?.beat ?? 0) % 4]) * K(), send: 0.35, lp: 3000 }); },
    chime() { u('scratch', 0.07); inkNote(music.near(music.chord.n, 3.1)); },
    rest() { u('scratch', 0.08); u('breath', 0.09); },
  };
  const ALIAS = {
    select: 'press', click: 'press', tap: 'press', choose: 'press', button: 'press', focus: 'hover', move: 'tick', nudge: 'tick', aim: 'ink', drag: 'ink', draw: 'ink', course: 'ink', slider: 'slide', range: 'slide', volume: 'slide',
    open: 'page', close: 'back', panel: 'page', turn: 'page', next: 'page', prev: 'page', options: 'page', pause: 'page', resume: 'back', cancel: 'back', undo: 'erase', clear: 'erase', remove: 'erase', delete: 'erase',
    error: 'no', forbid: 'no', invalid: 'no', deny: 'no', commit: 'ring', play: 'ring', confirm: 'seal', save: 'seal', start: 'begin', new: 'begin', continue: 'begin', repair: 'mend', heal: 'mend', recast: 'foundry', forge: 'foundry',
    ledger: 'leaf', earned: 'deed',
    jump: 'travel', depart: 'travel', overtone: 'take', accept: 'take', gain: 'take', choices: 'reward', rekindle: 'voice', choir: 'voice', suggest: 'reward', count: 'score', silence: 'back', skip: 'page', speed: 'toggle', on: 'toggle',
  };

  /* ------------------------------------------------ waking, sleeping */
  // Some browsers leave resume() pending for ever when the gesture was not good enough: never make the caller wait on that.
  function resumeCtx() { try { const p = ctx.resume?.(); return Promise.race([p?.catch ? p.catch(() => {}) : new Promise(r => setTimeout(r, 60)), new Promise(r => setTimeout(r, 1500))]); } catch { return Promise.resolve(); } }
  function sleep(why) {
    holds.add(why);
    if (!ctx || offline || ctx.state !== 'running') return;
    eng?.door01(0, 0.025);
    setTimeout(() => { if (holds.size && ctx && ctx.state === 'running') { try { ctx.suspend?.()?.catch?.(() => {}); } catch { /* old browser */ } } }, 160);
  }
  function wake(why) {
    holds.delete(why);
    if (!ctx || offline || !asked || holds.size) return Promise.resolve(false);
    return resumeCtx().then(() => { if (!holds.size) eng?.door01(1, 0.06); return ctx.state === 'running'; });
  }
  let unlocked = false;
  const gestures = ['pointerup', 'touchend', 'mousedown', 'keydown'];
  const onGesture = () => { if (!holds.size) api.unlock(); };
  const onVis = () => { if (document.hidden) sleep('hidden'); else wake('hidden'); };
  const listen = on => { if (offline || typeof window === 'undefined') return; for (const g of gestures) window[on ? 'addEventListener' : 'removeEventListener'](g, onGesture, { capture: true, passive: true }); };

  const songHost = {
    offline, eng: () => eng, running: () => !!ctx && !broken && !disposed && (offline || ctx.state === 'running'), wall, hidden: () => holds.size > 0,
    // the scene's own music steps outside, and any felt or dusk laid over the desk is lifted, until the song is done
    begin() { if (eng) { const t = eng.now(); kindleBed(0); eng.unhush(); eng.silence(0); music.stop(t); } want = { name: null, info: null }; },
    end() { song = null; if (eng) { if (sil) eng.silence(sil); want = { ...wantLast }; } },
  };

  const api = {
    errors: [],
    /** Call from any click, tap or key. Safe to call as often as you like. Resolves true once sound is running. */
    unlock() {
      asked = true;
      if (disposed || !open()) return Promise.resolve(false);
      if (offline) return desk.then(() => !!eng);
      if (holds.size) return Promise.resolve(false);
      if (ctx.state === 'running' && unlocked) return Promise.resolve(true);
      const p = resumeCtx();
      if (!unlocked) { try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0); } catch { /* fine */ } }
      return p.then(() => { unlocked = ctx.state === 'running'; if (unlocked) { eng?.door01(1, 0.05); } return desk; }).then(() => { pump(); return unlocked && !broken; });
    },
    setMusic(v) { volM = clamp(v); if (eng) safe(() => eng.levels(volM, volS, eng.now()))(); },
    setSfx(v) { volS = clamp(v); if (eng) safe(() => eng.levels(volM, volS, eng.now()))(); },
    scene(name, info) {
      const same = JSON.stringify([name, info?.seed ?? info?.system ?? info?.id, info?.won ?? info?.how]);
      if (same === lastScene && !info?.restart) { if (music && info?.phase) music.setPhase(info.phase); return; } // asking twice does not start the tune again
      song?.stop(); lastScene = same;
      want = { name, info: info || {} }; wantLast = want; ev.beat = 0;
      if (eng) safe(() => { kindleBed(0); eng.unhush(); ev.kindle = 0; ev.chimes.clear(); pump(); })();
    },
    voices(l) { list = Array.isArray(l) ? l.slice() : l ? [l] : []; if (music) safe(() => music.setVoices(list, eng.now()))(); },
    beat(n, speed) { ev.beat = ((n | 0) % 4 + 4) % 4; if (eng && (offline || ctx.state === 'running')) safe(() => { music.beat(n | 0, eng.now(), typeof speed === 'number' ? speed : speed?.speed); music.pump(eng.now(), LOOKAHEAD); })(); },
    event(e, pan) {
      if (!eng || !e || (!offline && ctx.state !== 'running')) return;
      safe(() => {
        const w = e.wave, x = e.x ?? w?.x; if (pan === undefined || pan === null) pan = Number.isFinite(x) ? x / 115 : 0;
        if (e.t === 'toll' || e.t === 'lance') { if (Number.isFinite(e.slot)) ev.beat = e.slot & 3; else if (Number.isFinite(e.tick)) ev.beat = Math.round((e.tick % 240) / 60) % 4; }
        const f = Object.prototype.hasOwnProperty.call(S, e.t) && S[e.t]; if (f) f(e, clamp(pan, -1, 1));
      })();
    },
    ui(name, o) {
      if (!eng || (!offline && ctx.state !== 'running')) return;
      safe(() => { name = String(name || 'tick'); const has = (t, k) => Object.prototype.hasOwnProperty.call(t, k); (has(U, name) ? U[name] : has(ALIAS, name) ? U[ALIAS[name]] : U.tick)(o); })();
    },
    silence(x) { sil = clamp(x); if (eng) safe(() => { eng.silence(sil); music.setSilence(sil, eng.now()); })(); },
    suspend() { sleep('user'); },
    resume() { return wake('user'); },
    /** Seconds, never backwards. Follows the audio clock while sound runs, the wall clock otherwise. */
    clockNow() {
      const w = wall(), run = ctx && ctx.state === 'running';
      let t = run ? ctx.currentTime + clockAdd : lastClock + (w - wallMark);
      if (t < lastClock) { clockAdd += lastClock - t; t = lastClock; } else if (!run && ctx) clockAdd = t - ctx.currentTime;
      lastClock = t; wallMark = w; return t;
    },
    /** Which ship's bell we carry: 'bellwether', 'carillon' or 'tocsin'. */
    setBell(id) { ship = BELL_IDS.includes(id) ? id : 'bellwether'; },
    /** The weather of this battle: 'echo' | 'tide' | 'comet' | 'twin' | null. Also read from scene(name, {sky}). */
    sky(id) { if (wantLast.info) wantLast.info = { ...wantLast.info, sky: id || null }; if (want.info) want.info = { ...want.info, sky: id || null }; if (music && !song) safe(() => music.setSky(id, eng.now()))(); },
    /**
     * Play a composed voyage (song.js composeSong). Never throws; without sound it still keeps time.
     * -> {seconds, now(), pause(), resume(), seek(s), stop(), paused, playing, done: Promise<{ended}>}
     */
    playSong(s) {
      if (!s || !Array.isArray(s.notes) || !(s.seconds > 0)) return null;
      song?.stop(); api.unlock();
      const p = createSongPlayer(s, songHost); if (p.playing) song = p; return p;
    },
    /* extras */
    /** Where the music is: {bar, beat: 0..4, playing}. For anything that should breathe with it. */
    musicPhase() { return music ? music.phaseNow() : { bar: 0, beat: (wall() % 4), playing: false }; },
    /** Hum a plan before committing: the four slots, quickly, as a music box would play them. */
    hum(slots) {
      if (!eng || (!offline && ctx.state !== 'running')) return;
      safe(() => { const c = music.chord, t = eng.now(); (slots?.slots || slots || []).slice(0, 4).forEach((a, i) => { if (!a) return; const r = a.type === 'toll' ? c.toll[i] * 2 : a.type === 'lance' ? music.near(c.n, 4.4) : music.near(c.n, 3.1); u(a.type === 'toll' ? 'tine0' : 'tine1', 0.09, { ratio: r * K(), t: t + i * 0.21, send: 0.5 }); }); })();
    },
    /** Soft felt over everything while a menu is open. */
    muffle(on) { if (eng) safe(() => on ? eng.hush(0.55, 36000, 0.4) : eng.unhush())(); },
    ready: bank.ready,
    get progress() { return bank.progress; },
    get state() { return broken ? 'silent' : ctx && asked ? ctx.state : 'locked'; },
    stats() { return eng ? { ...eng.stats(), state: ctx.state, rate: ctx.sampleRate, layers: music.layers, mood: music.mood, cantor: music.cantor, heat: music.heat, playing: music.playing, errors: api.errors.length } : { state: api.state, errors: api.errors.length }; },
    dispose() { if (disposed) return; song?.stop(); clearInterval(timer); listen(false); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis); if (!opts.bank) bank.dispose(); eng?.close?.(); if (ctx && !offline) { try { ctx.close?.()?.catch?.(() => {}); } catch { /* fine */ } } disposed = true; },
    _test: { pump: () => pump(), get eng() { return eng; }, get music() { return music; }, get song() { return song; }, get desk() { return desk; }, crash: () => crash(), bank, TONIC, SOUND_IDS },
  };

  if (offline) open();
  else {
    bank.start(); // cast the instruments behind the loading screen; nothing here needs a gesture
    open(true);
    listen(true);
    if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', onVis); if (document.hidden) holds.add('hidden'); }
  }
  return api;
}
