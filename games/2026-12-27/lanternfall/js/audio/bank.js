// Keeps every rendered sample. A worker renders them in the background; anything not ready yet is simply not played.
import { jobs, render } from './forge.js';
import { SFX } from './recipes.js';
import { INSTR } from './instruments.js';
export class Bank {
  constructor(lite) { this.lite = lite; this.ctx = null; this.raw = new Map(); this.buf = new Map(); this.last = {}; this.keys = {}; this.done = 0; const all = jobs(lite); this.total = all.length; this.rooms = all.filter(j => j[0] === 'r'); this.list = all.filter(j => j[0] !== 'r'); this.slow = []; }
  // Work starts at boot, before any sound is allowed
  start() {
    try { const w = this.worker = new Worker(new URL('./forge-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => this.take(e.data); w.onerror = e => { e.preventDefault?.(); if (this.worker) { this.worker = null; w.terminate(); const have = new Set([...this.raw.keys(), ...this.buf.keys()]); this.slow = [...(this.ctx ? this.rooms : []), ...this.list].filter(j => !have.has(j.join('/'))); } }; w.postMessage({ lite: this.lite, rate: 48000, jobs: this.list }); }
    catch { this.worker = null; this.slow = this.list.slice(); }
  }
  // Echoes must match the sound card's rate, so they wait until it is known
  attach(ctx) { this.ctx = ctx; const R = this.rooms; if (this.worker) { this.worker.postMessage({ lite: this.lite, rate: ctx.sampleRate, jobs: R }); for (const j of [...R].reverse()) this.worker.postMessage({ first: j.join('/') }); } else this.slow.unshift(...R); }
  take(m) { this.done++; if (m.bad) return; this.raw.set(m.id, m); const p = m.id.split('/'); if (p[0] === 'n') (this.keys[p[1]] ||= []).push(+p[2]); if (this.done >= this.total && this.worker) { this.worker.terminate(); this.worker = null; } }
  // Without a worker: one sample every few frames
  step() { const j = this.slow.shift(); if (j) this.take(render(j, this.lite, this.ctx?.sampleRate) || { bad: 1 }); }
  get(id) { let b = this.buf.get(id); if (b) return b; const m = this.raw.get(id); if (!m || !this.ctx) return null; b = this.ctx.createBuffer(m.ch.length, m.ch[0].length, m.sr); m.ch.forEach((c, i) => b.copyToChannel(c, i)); this.raw.delete(id); this.buf.set(id, b); return b; }
  // A random take of an effect, never the same one twice running
  sfx(name) { const n = SFX[name]?.n; if (!n) return null; let v = Math.floor(Math.random() * n); if (n > 1 && v === this.last[name]) v = (v + 1) % n; for (let i = 0; i < n; i++, v = (v + 1) % n) { const b = this.get(`s/${name}/${v}`); if (b) { this.last[name] = v; return b; } } return null; }
  loop(name) { return this.get(`l/${name}/0`); } room(name) { return this.get(`r/${name}/0`); }
  // The recorded pitch nearest to the one wanted
  note(inst, midi) { const K = this.keys[inst]; if (!K) return null; let k = K[0], d = 1e9; for (const q of K) { const e = Math.abs(q - midi); if (e < d) { d = e; k = q; } } if (d > 13 && !INSTR[inst].drum) return null; const buf = this.get(`n/${inst}/${k}`); return buf && { buf, key: k }; }
}
