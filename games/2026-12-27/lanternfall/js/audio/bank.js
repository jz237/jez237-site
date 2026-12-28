// Keeps every sample. Effects are recordings, fetched as three packs, the third only for the deep hollows, and decoded a few at a time; instruments and echoes are rendered by a worker. Anything not ready yet is simply not played.
import { deepJobs, effects, jobs, render } from './forge.js';
import { SFX, LOOPS } from './recipes.js';
import { INSTR } from './instruments.js';
const HERE = new URL('../../sfx/', import.meta.url), later = f => setTimeout(f, 4), wait = s => new Promise(r => setTimeout(r, s * 1000)), DEEP = 2;
// If the recordings cannot be had, newer sounds borrow the nearest of the old synthesised ones
export const LIKE = {
  'tidebow-draw': 'lamp', tidebow: 'prism', 'tidebow-perfect': 'prism', 'tidebow-pin': 'shatter', halo: 'arc', 'halo-bounce': 'armor', 'halo-catch': 'lock', 'kindle-stick': 'hit', 'kindle-burst': 'explode-s', 'chorus-lock': 'lock', chorus: 'darts', tether: 'arc', 'tether-yank': 'boost', vesper: 'refill', 'vesper-shot': 'pulse', seedstone: 'carve', 'seedstone-shatter': 'shatter', stillwater: 'singularity', 'stillwater-end': 'refill',
  'gong-strike': 'chime-hit', 'gong-block': 'armor', 'chorister-sing': 'wisp', ward: 'lamp', 'ward-break': 'shatter', 'reliquary-open': 'enemy-alert', 'reliquary-spawn': 'enemy-mine', 'tick-latch': 'armor', 'tick-shake': 'arc', 'burr-split': 'shatter', 'toller-mark': 'chime-hit', 'toller-fall': 'explode-m', 'stalk-scan': 'enemy-charge', 'stalk-alarm': 'enemy-alert', 'canticle-pass': 'boost', 'canticle-break': 'shatter', 'twin-voice': 'wisp', 'twin-die': 'kill', 'elite-die': 'explode-m',
  'ember-take': 'wisp', 'ember-drop': 'empty', 'ember-light': 'pickup-big', 'snarl-cut': 'shatter', 'snarl-groan': 'burrow', 'mirror-turn': 'switch', 'mirror-lit': 'pickup', 'beam-lock': 'chime-hit', 'echo-right': 'chime-hit', 'echo-wrong': 'empty', 'siege-pulse': 'explode-s', 'siege-done': 'pickup-big', 'thief-laugh': 'enemy-alert', 'thief-hurt': 'hit', 'thief-break': 'shatter', 'pilgrim-walk': 'hit', 'pilgrim-hurt': 'armor', 'pilgrim-home': 'pickup-big',
  // the deep hollows
  'gear-tick': 'switch', 'gear-clank': 'armor', 'gear-warn': 'enemy-charge', 'tide-rise': 'tide', 'tide-fall': 'tide', geyser: 'boost', 'rain-drop': 'water-drip', 'bolt-warn': 'enemy-charge', 'bolt-strike': 'explode-l', 'glass-crack': 'shatter', 'esc-tick': 'switch', 'esc-strike': 'explode-m', 'esc-wind': 'enemy-charge', 'esc-break': 'shatter', 'esc-chime': 'chime-hit', 'gard-snip': 'armor', 'gard-bloom': 'burrow', 'gard-lash': 'boost', 'gard-seed': 'enemy-mine', 'gard-wilt': 'burrow',
  'temp-charge': 'enemy-charge', 'temp-bolt': 'arc', 'temp-shard': 'enemy-shot', 'temp-eye': 'boost', 'temp-shatter': 'shatter', 'winder-wind': 'enemy-charge', 'winder-rewind': 'wisp', 'sower-seed': 'enemy-mine', 'sower-bloom': 'burrow', 'sower-burst': 'enemy-shot', 'fulgur-charge': 'enemy-charge', 'fulgur-arc': 'arc', temper: 'pickup-big', 'gear-loop': 'warden-hum', 'rain-loop': 'wind', 'storm-loop': 'wind',
  slip: 'boost', graze: 'scrape', upgrade: 'pickup-big', boon: 'refill', vow: 'pickup-big', 'vow-broken': 'gate-shut', shard: 'pickup', 'combo-up': 'pickup', 'low-light': 'empty', auger: 'boost', 'hush-hum': 'enemy-charge', 'kindle-loop': 'auger-loop', 'stillwater-loop': 'hush-hum', 'chorus-loop': 'chime-hum', 'ember-loop': 'chime-hum', 'beam-loop': 'well-hum', 'siege-loop': 'warden-hum'
};
export class Bank {
  constructor(lite) {
    this.lite = lite; this.ctx = null; this.raw = new Map(); this.buf = new Map(); this.last = {}; this.keys = {}; this.done = 0; const all = jobs(lite); this.total = all.length; this.rooms = all.filter(j => j[0] === 'r'); this.list = all.filter(j => j[0] !== 'r'); this.slow = []; this.made = 0; this.due = all.length;
    // recordings: index, clips waiting to be decoded, packs in hand (null) or given up on (the synth stands in)
    this.idx = null; this.clips = []; this.packs = [null, null, null]; this.left = [0, 0, 0]; this.got = [0, 0, 0]; this.busy = 0; this.poor = [false, false, false]; this.went = false; this.asked = new Set(); this.bad = 0;
  }
  // Work starts at boot, before any sound is allowed
  start() { this.hire(this.list); this.fetchAll(); }
  hire(list) {
    try { const w = this.worker = new Worker(new URL('./forge-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => this.take(e.data); w.onerror = e => { e.preventDefault?.(); if (this.worker) { this.worker = null; w.terminate(); const have = new Set([...this.raw.keys(), ...this.buf.keys()]); this.slow = [...(this.ctx ? this.rooms : []), ...this.list].filter(j => !have.has(j.join('/'))); } }; w.postMessage({ lite: this.lite, rate: this.ctx?.sampleRate || 48000, jobs: list }); }
    catch { this.worker = null; this.slow.push(...list); }
  }
  // Echoes must match the sound card's rate, so they wait until it is known
  attach(ctx) { this.ctx = ctx; const R = this.rooms; if (this.worker) { this.worker.postMessage({ lite: this.lite, rate: ctx.sampleRate, jobs: R }); for (const j of [...R].reverse()) this.worker.postMessage({ first: j.join('/') }); } else this.slow.unshift(...R); this.pump(); }
  take(m) { this.done++; this.made++; if (!m.bad) { this.raw.set(m.id, m); const p = m.id.split('/'); if (p[0] === 'n') (this.keys[p[1]] ||= []).push(+p[2]); } if (this.made >= this.due && this.worker) { this.worker.terminate(); this.worker = null; } }
  // More to render than was planned at boot
  more(list) { this.total += list.length; this.due += list.length; if (this.worker) this.worker.postMessage({ jobs: list }); else if (this.slow.length) this.slow.push(...list); else if (list.length) this.hire(list); }
  // A deep hollow is being entered: its recordings, its own instruments and its echo. Everybody else is spared them
  deep() { if (this.went) return; this.went = true; const [n, r] = deepJobs(this.lite); this.list.push(...n); this.rooms.push(...r); if (this.ctx) this.more([...r, ...n]); else { this.more(n); this.total += r.length; this.due += r.length; } this.pack(DEEP); }
  // Without a worker: one sample every few frames
  step() { const j = this.slow.shift(); if (j) this.take(render(j, this.lite, this.ctx?.sampleRate) || { bad: 1 }); }
  // ---- the recordings ----
  async load(file, size) { for (let i = 0; ; i++) { try { const r = await fetch(new URL(file, HERE), size ? { priority: 'low' } : { cache: 'no-cache' }); if (!r.ok) throw Error(r.status); if (!size) return await r.json(); const b = await r.arrayBuffer(); if (b.byteLength !== size) throw Error('size'); return b; } catch (e) { if (i) throw e; await wait(1.5); } } }
  // The pack every fight needs first, then the rest. A connection that hangs gets the synth for the time being
  async fetchAll() {
    const none = () => [0, 1, 2].forEach(p => this.synth(p)), slow = setTimeout(none, 30000); try { this.idx = await this.load('index.json'); } catch { clearTimeout(slow); none(); return; }
    clearTimeout(slow); await this.pack(0); if (this.went) await this.pack(DEEP); await this.pack(1);
    // The deep pack follows by itself once all is quiet, but not onto a phone or a counted connection: there it waits until something in it is wanted
    if (this.lite || navigator.connection?.saveData) return; while (this.clips.length || this.busy || !this.ctx) await wait(3); await wait(20); this.pack(DEEP);
  }
  async pack(p) { const e = this.idx?.packs[p]; if (!e || this.got[p]) return; this.got[p] = 1; const [file, size, v] = e, late = setTimeout(() => this.synth(p), p === 1 ? 60000 : 30000); try { this.packs[p] = await this.load(file + '?v=' + v, size); this.line(p); } catch { this.synth(p); } clearTimeout(late); }
  // Every sound gets its first take before any gets a second. Phones keep two takes of each
  line(p) { const out = [], most = this.lite ? 2 : 9; for (const k of ['s', 'l']) for (const n in this.idx[k]) { const e = this.idx[k][n]; if (e.p === p) e.t.forEach((t, v) => { if (v < most) out.push({ id: `${k}/${n}/${v}`, n, v: k === 'l' ? .5 : v, p, a: t[0], l: t[1], len: e.len || 0 }); }); } out.sort((a, b) => a.v - b.v); this.left[p] = out.length; this.total += out.length; this.clips = p === DEEP && this.went ? [...out, ...this.clips] : [...this.clips, ...out]; this.pump(); }
  // Decoding at a lower rate than the sound card's saves a third of the memory, half on phones, and nothing audible: the packs hold little above it. Older browsers may refuse the rate
  decoder() { const Off = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; if (Off) for (const r of [this.lite ? 24000 : 32000, 44100]) try { return new Off(1, 1, r); } catch { } return this.ctx; }
  // The first pack is decoded as soon as it lands, the others once sound is on. Two at a time on a computer, one on a phone, with a breath between so no frame is held up
  pump() {
    const D = this.dec ||= this.decoder(); if (!D) return;
    while (this.busy < (this.lite ? 1 : 2) && this.clips.length && (this.ctx || this.clips[0].p === 0)) { const c = this.clips.shift(); this.busy++; const end = b => { if (b) try { this.buf.set(c.id, c.len ? this.join(b, c.len) : this.trim(b)); } catch { b = null; } this.done++; if (!b && ++this.bad === 12) { this.synth(0); this.synth(1); } if (!--this.left[c.p]) this.packs[c.p] = null; later(() => { this.busy--; this.pump(); }); }; try { D.decodeAudioData(this.packs[c.p].slice(c.a, c.a + c.l), end, () => end(null))?.catch?.(() => { }); } catch { end(null); } }
  }
  // Copies part of a buffer; phones fold it to one channel
  cut(b, a, n) { const ch = this.lite ? 1 : b.numberOfChannels, o = (this.ctx || this.dec).createBuffer(ch, n, b.sampleRate); for (let c = 0; c < ch; c++) o.copyToChannel(b.getChannelData(c).subarray(a, a + n), c); if (ch < b.numberOfChannels) { const x = o.getChannelData(0), y = b.getChannelData(1); for (let i = 0; i < n; i++) x[i] = (x[i] + y[a + i]) * .5; } return o; }
  // MP3 puts a little silence before the sound, how much depends on the browser: start again right at the attack
  trim(b) {
    const X = b.getChannelData(0), Y = b.getChannelData(b.numberOfChannels - 1), N = X.length, sr = b.sampleRate, amp = i => Math.max(Math.abs(X[i]), Math.abs(Y[i])); let pk = 0; for (let i = 0; i < N; i++) { const v = amp(i); if (v > pk) pk = v; } if (!(pk > 1e-4)) throw Error('silent');
    let a = 0, z = N - 1; while (amp(a) < pk * .03) a++; while (amp(z) < pk * .0012) z--; a = Math.max(0, a - Math.round(sr * .0012)); z = Math.min(N, z + Math.round(sr * .01)); const o = this.cut(b, a, z - a), up = Math.round(sr * .0008), dn = Math.min(o.length >> 2, Math.round(sr * .012)); for (let c = 0; c < o.numberOfChannels; c++) { const x = o.getChannelData(c), n = x.length; for (let i = 0; i < up; i++) x[i] *= i / up; for (let i = 0; i < dn; i++) x[n - 1 - i] *= i / dn; } return o;
  }
  // A loop's file runs on a little past its length. Start well inside it, and cross from the overrun back to the start, holding the power steady whether or not the two agree
  join(b, len) { const sr = b.sampleRate, n = Math.round(len * sr), a = Math.round(.06 * sr), w = Math.min(Math.round(.28 * sr), b.length - a - n); if (w < sr * .02) throw Error('short'); const o = this.cut(b, a, n), over = this.cut(b, a + n, w); for (let c = 0; c < o.numberOfChannels; c++) { const x = o.getChannelData(c), y = over.getChannelData(c); let xy = 0, xx = 1e-9, yy = 1e-9; for (let i = 0; i < w; i++) { xy += x[i] * y[i]; xx += x[i] * x[i]; yy += y[i] * y[i]; } const r = Math.max(-.5, xy / Math.sqrt(xx * yy)); for (let i = 0; i < w; i++) { const t = i / w * Math.PI / 2, s = Math.sin(t), k = Math.cos(t); x[i] = (x[i] * s + y[i] * k) / Math.sqrt(1 + 2 * r * s * k); } } return o; }
  // The synth stands in for a pack that did not come
  synth(p) { if (this.poor[p]) return; this.poor[p] = true; if (p === DEEP && !this.poor[0] && !this.poor[1]) return; const want = new Set(), I = this.idx; if (I) for (const k of ['s', 'l']) for (const n in I[k]) if (I[k][n].p === p) want.add(k + ((k === 's' ? SFX : LOOPS)[n] ? n : LIKE[n])); const list = effects(this.lite).filter(j => I ? want.has(j[0] + j[1]) : p === 0).filter(j => !this.list.some(q => q[0] === j[0] && q[1] === j[1] && q[2] === j[2])); this.list.push(...list); this.more(list); }
  // ---- asking for a sample ----
  get(id) { let b = this.buf.get(id); if (b) return b; const m = this.raw.get(id); if (!m || !this.ctx) return null; b = this.ctx.createBuffer(m.ch.length, m.ch[0].length, m.sr); m.ch.forEach((c, i) => b.copyToChannel(c, i)); this.raw.delete(id); this.buf.set(id, b); return b; }
  // Asked for before its turn: goes to the head of the line
  hurry(k, name) { const id = `${k}/${name}/`; if (!this.clips.length || this.asked.has(id)) return; this.asked.add(id); const f = [], r = []; for (const c of this.clips) (c.id.startsWith(id) ? f : r).push(c); this.clips = [...f, ...r]; }
  // A random take of an effect, never the same one twice running
  sfx(name) { const e = this.idx?.s[name], b = e && this.any(name, e.t.length); if (b) return b; if (e) this.hurry('s', name); if (e?.p === DEEP) this.pack(DEEP); const q = SFX[name] ? name : LIKE[name]; return this.poor.some(Boolean) && SFX[q] ? this.any(q, SFX[q].n) : null; }
  any(name, n) { let v = Math.floor(Math.random() * n); if (n > 1 && v === this.last[name]) v = (v + 1) % n; for (let i = 0; i < n; i++, v = (v + 1) % n) { const b = this.get(`s/${name}/${v}`); if (b) { this.last[name] = v; return b; } } return null; }
  loop(name) { const b = this.get(`l/${name}/0`); if (b) return b; const e = this.idx?.l[name]; if (e) this.hurry('l', name); if (e?.p === DEEP) this.pack(DEEP); return LOOPS[name] || (e && !this.poor[e.p]) ? null : this.get(`l/${LIKE[name]}/0`); }
  // Written in A, so the score may move it to the harmony of the moment; `steady` ones carry their own melody and are never nudged
  tune(name) { const e = this.idx?.s[name]; return e ? !!e.n : !!SFX[name]?.tune; } steady(name) { return this.idx?.s[name]?.j === 0; } loopTune(name) { const e = this.idx?.l[name]; return e ? !!e.n : !!LOOPS[name]?.tune; }
  room(name) { return this.get(`r/${name}/0`); }
  // The recorded pitch nearest to the one wanted
  note(inst, midi) { const K = this.keys[inst]; if (!K) return null; let k = K[0], d = 1e9; for (const q of K) { const e = Math.abs(q - midi); if (e < d) { d = e; k = q; } } if (d > 13 && !INSTR[inst].drum) return null; const buf = this.get(`n/${inst}/${k}`); return buf && { buf, key: k }; }
}
