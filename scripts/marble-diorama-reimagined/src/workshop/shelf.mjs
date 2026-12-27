// What the workshop remembers: up to twelve courses and the best time over each shape, in a record of its own next to the
// cabinet's. Read afresh before every change, so two open windows do not undo each other; kept in memory if nothing can be stored.
import { KEY, safe } from '../meta/store.mjs'; import { tidySpec, LEAST } from './course.mjs';
export const SHELF = KEY + ':workshop', ROOM = 12; const TIMES = 60, obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
/** Anything that was stored to a valid record. */
export function tidyShelf(raw) {
  const r = obj(raw), out = { v: 1, made: [], times: {} }, seen = new Set(); if (r.v !== 1) return out;
  for (const m of Array.isArray(r.made) ? r.made.slice(0, 40) : []) { const s = tidySpec(m); if (!s || s.p.length < LEAST || !/^[a-z0-9]{1,16}$/.test(m.id) || seen.has(m.id) || out.made.length >= ROOM) continue; seen.add(m.id); delete s.dropped; out.made.push({ id: m.id, ...s }); }
  for (const [k, t] of Object.entries(obj(r.times)).filter(([k, t]) => /^[a-z][1-5][0-9a-z]\.[0-9A-Za-z]{3,12}$/.test(k) && Array.isArray(t) && Number.isFinite(t[0]) && t[0] > 0 && Number.isFinite(t[1])).sort((a, b) => b[1][1] - a[1][1]).slice(0, TIMES)) out.times[k] = [t[0], t[1]];
  return out;
}
export class Shelf {
  constructor() { this.data = tidyShelf(null); this.read(); }
  read() { if (this.unsaved) return this.data; const t = safe.get(SHELF); if (t) try { this.data = tidyShelf(JSON.parse(t)); } catch { /* corrupted: keep what is in memory */ } return this.data; }
  write() { this.unsaved = !safe.set(SHELF, JSON.stringify(this.data)); if (this.unsaved && !this.told) { this.told = true; this.onfail?.(); } return !this.unsaved; } // a full disk: from then on this window's own copy counts, and is offered again with every change
  get made() { return this.data.made; }
  /** Keeps a course, newest first. With an id it replaces that one. Returns its id, or null when the shelf is full. */
  put(spec, id) { const D = this.read(), i = D.made.findIndex((m) => m.id === id), { name, world, hour, d, v, p } = spec; if (i < 0 && D.made.length >= ROOM) return null; let key = id; if (i < 0) do key = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); while (D.made.some((m) => m.id === key)); /* two in one millisecond may draw the same */ if (i >= 0) D.made.splice(i, 1); D.made.unshift({ id: key, name, world, hour, d, v, p: [...p] }); this.write(); return key; }
  drop(id) { const D = this.read(); D.made = D.made.filter((m) => m.id !== id); this.write(); }
  /** Best time over a shape, unless it was set before the player last cleared the records. */
  best(shape, since = 0) { const t = this.data.times[shape]; return t && t[1] >= since ? t[0] : null; }
  race(shape, time, since = 0) { this.read(); const previous = this.best(shape, since), best = previous === null || time < previous - 1e-6; if (best) { this.data.times[shape] = [+time.toFixed(3), Date.now()]; this.data = tidyShelf(this.data); this.write(); } return { best, previous }; }
}
