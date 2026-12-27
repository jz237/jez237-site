// Performs a composed voyage (see song.js). orchestrate() turns the written notes into sounds of the bank and is pure, so
// it can be checked without ears; createSongPlayer() puts them on the audio clock, and can pause, resume and seek.
import { CHORDS, near, strokeOf } from './audio-music.js';

// name -> [pan, hall send]. Loudness lives in the notes, so these stay at one and serve as the song's own master fader.
const DESK = {
  bell: [0, 0.42], left: [-0.45, 0.5], right: [0.45, 0.5], singL: [-0.28, 0.5], singR: [0.26, 0.5], ground: [0, 0.16], bed: [0, 0.36], drum: [-0.08, 0.2], wound: [0, 0.3],
};
const AHEAD = 0.9, PUMP_MS = 60;
const pick = (r, table) => { let b = table[0], bd = 99; for (const e of table) { const d = Math.abs(Math.log2(r / e[1])); if (d < bd) { bd = d; b = e; } } return b[0]; };
const FAMILY = {
  tine: [['tine0', 2.7], ['tine1', 4], ['tine2', 6]], pad: [['pad1', 1], ['pad2', 2]], bass: [['bassOh1', 0.55], ['bassOh2', 0.8]], alto: [['altoAh1', 1.6], ['altoAh2', 2.4]],
  tenor: [['tenorAh', 1.1], ['altoAh1', 1.9]], string: [['string1', 1.6], ['string2', 2.7]], reed: [['reed1', 1.5], ['reed2', 2.3]], small: [['smallMin', 3]],
};

/** Every sound of the performance: [{t, len, id, ratio, gain, strip, att, dur, rel, lp, vib, prio, of}], in order of time. */
export function orchestrate(song) {
  const out = [], bell = song.bell || 'bellwether';
  const put = (of, strip, id, ratio, t, gain, o = {}) => { if (gain > 0.001) out.push({ of, strip, id, ratio, t: Math.max(0, t), gain, prio: 2, ...o }); };
  const fam = (of, strip, f, r, t, g, o) => put(of, strip, pick(r, FAMILY[f]), r, t, g, o);
  const barAt = t => { let b = song.bars[0]; for (const q of song.bars) { if (q.t > t + 0.02) break; b = q; } return b; };
  const side = x => (x < -0.15 ? 'left' : x > 0.15 ? 'right' : 'bell');
  let count = 0;

  for (const n of song.notes) {
    const b = barAt(n.t), chord = CHORDS[b.harmony] || CHORDS.i, v = n.v, i = count++;
    // the composer's ratios already carry the key; the bell's own chord tones are worked out at home and moved with it
    const key = n.key || 1, home = n.r / key;
    if (n.kind === 'toll') {
      for (const [id, r, g, dt, lp] of strokeOf(bell, chord, home)) put('toll', 'bell', id, r * key, n.t + dt, 0.36 * v * g, { lp, prio: 4 });
    } else if (n.kind === 'lance') {
      put('lance', side(n.x), 'lance', n.r, n.t, 0.13 * v, { prio: 4 }); fam('lance', side(n.x), 'string', n.r, n.t, 0.13 * v);
      if (bell === 'tocsin') put('lance', 'bell', 'iron1', near([chord.n[0]], 1.05) * key, n.t, 0.17 * v);
    } else if (n.kind === 'chime') {
      fam('chime', side(n.x), 'tine', n.r, n.t, 0.2 * v, { prio: 3 });
      if (bell === 'carillon') put('chime', side(n.x), 'wed2', n.r < 4 ? n.r * 2 : n.r / 2, n.t + 0.012, 0.09 * v);
    } else if (n.kind === 'chord') {
      n.rs.forEach((r, k) => put('chord', ['bell', 'left', 'right', 'left', 'right'][k], bell === 'carillon' && k ? (r < 3.6 ? 'wed1' : 'wed2') : smallBell(chord, r / key), r, n.t + k * 0.026, (0.19 - k * 0.022) * v, { prio: 4 }));
      if (n.n >= 3) { // from the triad up, somebody answers
        const o = { att: 0.12, dur: 0.3 + n.n * 0.14, rel: 1.1 }; put('chord', 'singL', 'altoAh1', near(chord.n, 1.6) * key, n.t, 0.045 * v * (n.n - 1.5), o); put('chord', 'singR', 'altoAh2', near(chord.n, 2.5) * key, n.t, 0.04 * v * (n.n - 1.5), o);
      }
    } else if (n.kind === 'star') star(n, chord, key);
    else if (n.kind === 'hush') {
      if (n.n > 0) { put('hush', 'wound', 'choke', 0, n.t, 0.3 * v, { rate: 0.8 }); put('hush', 'wound', 'hurt', 0, n.t, 0.27 * v, { rate: 0.94 * key, lp: 900 }); }
    } else if (n.kind === 'voice') sing(n, i);
  }

  function smallBell(chord, r) { return strokeOf('bellwether', chord, Math.max(2.5, r))[0][0]; }

  function star(n, chord, key) {
    if (n.n < 5 || n.v < 0.55) { put('star', 'bell', 'ember', n.r, n.t, 0.13 * n.v); return; }
    // a star waking: a light run up the chord, and the small bell over it
    const steps = n.n >= 9 ? 9 : n.n >= 7 ? 6 : 4, run = [...chord.n, chord.add].sort((a, b) => a - b); let r = near([chord.n[0]], 2.1);
    for (let k = 0; k < steps; k++) { fam('star', k % 2 ? 'left' : 'right', 'tine', r * key, n.t + k * song.spb / 4, (0.1 - k * 0.005) * n.v); const up = run.map(x => { let q = x; while (q <= r * 1.02) q *= 2; return q; }); r = Math.min(...up.filter(x => chord.n.some(c => Math.abs(Math.log2(x / c) - Math.round(Math.log2(x / c))) < 0.002))); if (r > 8.5) break; }
    put('star', 'bell', 'ember', n.r / 2, n.t, 0.16 * n.v);
    if (n.n >= 9) { put('star', 'bell', 'dawn', 0, n.t - song.spb, 0.2, { rate: 1 }); put('star', 'ground', 'grand', 0.5, n.t - song.spb, 0.34, { prio: 5 }); }
  }

  function sing(n, i) {
    const v = n.v * 1.3, r = n.r, d = n.d, strip = i % 2 ? 'singL' : 'singR', long = d > song.spb * 1.4;
    switch (n.by) {
      case 'formant': fam('voice', strip, 'alto', r, n.t, 0.17 * v, { att: 0.12, dur: d, rel: 0.5, vib: 0.006, prio: 4 }); break;
      case 'glass': put('voice', 'singR', 'glass1', r, n.t, 0.125 * v, { att: 0.16, dur: d, rel: 0.9, prio: 4 }); break;
      case 'musicbox': fam('voice', 'right', 'tine', r, n.t, 0.17 * v, { prio: 4 }); if (long) fam('voice', 'left', 'tine', r * 2 > 7 ? r : r * 2, n.t + song.spb, 0.05 * v); break;
      case 'reed': fam('voice', 'singL', 'reed', r, n.t, 0.115 * v, { att: 0.07, dur: d, rel: 0.25, prio: 4 }); break;
      case 'harp': fam('voice', 'left', 'string', r, n.t, 0.2 * v, { prio: 4 }); if (long) fam('voice', 'left', 'string', r / 2, n.t + song.spb, 0.09 * v); break;
      case 'bourdon': fam('voice', 'bed', 'bass', r, n.t, 0.2 * v, { att: 0.25, dur: d, rel: 1.2, prio: 4 }); break;
      case 'drum': put('voice', 'drum', v > 0.9 ? 'dum' : 'tek', 0, n.t, 0.26 * v, { rate: 1, prio: 4 }); break;
      default: // nobody has joined yet: a far hum, and the box in the cabin picking it out
        fam('voice', strip, 'alto', r / 2 < 1.3 ? r : r / 2, n.t, 0.085 * v, { att: 0.14, dur: d, rel: 0.7, lp: 1000, vib: 0.004, prio: 3 });
        fam('voice', strip, 'tine', r, n.t, 0.14 * v, { lp: 2600, prio: 3 });
    }
  }

  for (const p of song.parts || []) {
    const { t, r, d, v, role } = p;
    switch (role) {
      case 'drone': put(role, 'bed', 'drone', r, t, 0.09 * v, { att: 1.4, dur: d, rel: 1.6, prio: 5 }); break;
      case 'pad': fam(role, 'bed', 'pad', r, t, 0.15 * v, { att: 0.45, dur: d, rel: 1, prio: 3 }); break;
      case 'ground': fam(role, 'ground', 'string', r, t, 0.24 * v, { lp: 1200 }); if (v > 0.55) put(role, 'ground', 'heart', 0, t, 0.12 * v, { rate: 1 }); break;
      case 'bourdon': fam(role, 'bed', 'bass', r, t, 0.16 * v, { att: 0.25, dur: d, rel: 0.8 }); break;
      case 'formant': fam(role, r > 1.8 ? 'singR' : 'singL', 'alto', r, t, 0.15 * v, { att: 0.4, dur: d, rel: 0.9 }); break;
      case 'glass': put(role, 'singR', 'glass1', r, t, 0.09 * v, { att: 0.7, dur: d, rel: 1.4 }); break;
      case 'reed': fam(role, 'singL', 'reed', r, t, 0.14 * v, { att: 0.3, dur: d, rel: 0.5, lp: 1800 }); break;
      case 'harp': fam(role, 'left', 'string', r, t, 0.2 * v); break;
      case 'musicbox': fam(role, 'right', 'tine', r, t, 0.16 * v, { prio: 1 }); break;
      case 'dum': put(role, 'drum', 'dum', 0, t, 0.25 * v, { rate: 1 }); break;
      case 'tek': put(role, 'drum', 'tek', 0, t, 0.44 * v, { rate: r, prio: 1 }); break;
      case 'shade': fam(role, 'bed', 'tenor', r, t, 0.13 * v, { att: 0.2, dur: d, rel: 0.6, lp: 800 }); break;
      case 'sub': put(role, 'ground', 'heart', 0, t, 0.26 * v, { rate: 1 }); put(role, 'bed', 'bassOh1', r, t, 0.13 * v, { att: 0.3, dur: d, rel: 1.6 }); break;
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/**
 * host: { eng() -> engine or null, running() -> is sound really flowing, wall() -> seconds, hidden() -> page asleep,
 *         begin(), end(), offline }
 */
export function createSongPlayer(song, host) {
  const score = orchestrate(song), total = song.seconds, live = new Set();
  let strips = null, on = null, next = 0, mode = 'wait', from = 0, at = 0, held = false, over = false, seen = 0, timer = 0, settle;
  const asked = host.wall(), done = new Promise(r => { settle = r; });
  const clock = () => (mode === 'audio' ? on.now() : host.wall());
  const place = () => { // where we are, in seconds of song
    if (held || mode === 'wait' || over) return from;
    return Math.max(from, Math.min(total, from + clock() - at));
  };
  const lengthOf = e => (e.dur ? e.dur + (e.rel || 0.3) : 6);

  // The song's faders: open, and closed again wherever the music must catch its breath, tails and all.
  function lift(t, tau) {
    const breaths = song.notes.filter(n => n.kind === 'hush' && n.t + n.d > from + 0.1);
    for (const k in strips) {
      const segs = [[t, 1, tau]], low = k === 'bell' ? 0.3 : k === 'wound' ? 1 : 0.07;
      for (const n of breaths) { const a = Math.max(t + tau, at + n.t - from); segs.push([a, n.n ? low : low * 0.6, n.n ? 0.07 : 0.2], [Math.max(a, at + n.t + n.d - from - 0.03), 1, 0.02]); }
      strips[k].curve(segs);
    }
  }
  function drop(tau) { // everything sounding fades, everything promised is taken back
    if (!strips || !on) return; const t = on.now();
    for (const k in strips) strips[k].level(0, t, tau);
    for (const v of live) { if (v.t0 > t + 0.002) v.kill(); else v.release(t, tau); } live.clear();
  }
  function cue(e, skip) {
    const t = at + e.t - from, o = { t: Math.max(on.now(), t), gain: e.gain, dest: strips[e.strip], prio: e.prio, group: 'song', lp: e.lp || 0, vib: e.vib || 0 };
    if (e.ratio) o.ratio = e.ratio; else o.rate = e.rate || 1;
    if (e.dur) { o.att = skip ? 0.06 : e.att; o.dur = e.dur - skip; o.rel = e.rel; if (o.dur < 0.08) return; } else if (skip) { o.skip = skip; o.att = 0.03; }
    const v = on.play(e.id, o); if (v) live.add(v);
  }
  function roll(pos) { // begin, or begin again, from any place in the song
    const eng = host.eng(); on = eng; strips = eng.songStrips ||= Object.fromEntries(Object.entries(DESK).map(([k, [pan, send]]) => [k, eng.strip(1, pan, send)]));
    mode = 'audio'; from = pos; at = eng.now() + (pos > 0 ? 0.05 : 0.14); lift(eng.now(), 0.015);
    next = 0;
    while (next < score.length && score[next].t < pos - 1e-4) { const e = score[next++], gone = pos - e.t; if (gone < lengthOf(e) - 0.15) cue(e, gone); } // what was still ringing rings on
  }
  function finish(ended) {
    if (over) return; from = place(); over = true; clearInterval(timer); drop(ended ? 0.5 : 0.09); host.end(ended); settle({ ended });
  }
  function tick() {
    if (over || held) return;
    const eng = host.eng();
    if (eng && host.running()) {
      if (mode !== 'audio' || on !== eng) { live.clear(); roll(place()); } // sound has woken, or the desk was rebuilt
      const now = on.now(), pos = place(), late = at - from;
      while (next < score.length && late + score[next].t < now + AHEAD) { const e = score[next++], gone = now - late - e.t; if (gone > 0.12) { if (e.dur && e.dur > gone + 0.2) cue(e, gone); continue; } cue(e, 0); }
      if (live.size > 90) for (const v of live) if (v.dead || v.end < now) live.delete(v);
      if (pos >= total) finish(true);
    } else if (mode === 'wait' && !host.hidden() && host.wall() - asked > 1.6) { mode = 'wall'; at = host.wall(); } // no sound here: the score still turns
    else if (mode === 'wall' && place() >= total) finish(true);
  }
  host.begin();
  if (!host.offline) timer = setInterval(tick, PUMP_MS);
  tick();

  return {
    seconds: total, done, score, tick,
    now() { const lag = mode === 'audio' && !held && !over ? Math.min(0.2, on.ctx.outputLatency || on.ctx.baseLatency || 0) : 0, p = Math.max(0, place() - lag); return (seen = held ? seen : Math.max(p, seen)); },
    pause() { if (held || over) return; this.now(); from = place(); held = true; drop(0.035); if (mode === 'audio') { /* the clock is read again on resume */ } },
    resume() { if (!held || over) return; held = false; if (mode === 'wall') at = host.wall(); else if (mode === 'audio') { if (host.eng() && host.running()) roll(from); else mode = 'wait'; } tick(); },
    /** Go to any second of the song, playing or paused. */
    seek(s) { if (over) return; s = Math.max(0, Math.min(total - 0.05, +s || 0)); seen = s; if (held) { from = s; return; } if (mode === 'audio') { drop(0.03); roll(s); } else { from = s; at = host.wall(); } tick(); },
    stop() { finish(false); },
    get paused() { return held; }, get playing() { return !held && !over; },
  };
}
