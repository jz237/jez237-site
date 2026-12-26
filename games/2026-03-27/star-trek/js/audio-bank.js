// Where cast instruments are kept. Rendering happens in a worker; if that is refused, in short slices on the page.
import { SR, SOUND_IDS, renderSound, renderHall } from './audio-dsp.js';

export function createBank({ worker = true, keep = false } = {}) {
  const raw = new Map(), bufs = new Map(), waiting = new Set(SOUND_IDS), had = new Set(), total = waiting.size;
  let w = null, started = false, done, timer = 0, dead = false, patience = 0;
  const ready = new Promise(r => { done = r; });

  function accept(s) {
    if (!s || !waiting.has(s.id)) return;
    waiting.delete(s.id);
    if (!s.error) { raw.set(s.id, s); had.add(s.id); }
    if (!waiting.size) { w?.terminate(); w = null; clearTimeout(patience); done(true); }
  }
  function sliceOnPage() {
    if (dead || timer) return;
    try { w?.terminate(); } catch { /* already gone */ }
    w = null; clearTimeout(patience);
    const next = () => {
      timer = 0;
      if (dead) return;
      const id = waiting.values().next().value; if (!id) return;
      let s; try { s = renderSound(id); } catch (e) { s = { id, error: String(e) }; }
      accept(s);
      if (waiting.size) timer = setTimeout(next, 12);
    };
    timer = setTimeout(next, 0);
  }

  return {
    ready,
    get progress() { return 1 - waiting.size / total; },
    start() {
      if (started) return ready; started = true;
      if (worker && typeof Worker === 'function') {
        try {
          w = new Worker(new URL('./audio-worker.js', import.meta.url), { type: 'module' });
          const nudge = () => { clearTimeout(patience); patience = setTimeout(sliceOnPage, 6000); };
          w.onmessage = e => { nudge(); accept(e.data); };
          w.onerror = e => { e.preventDefault?.(); sliceOnPage(); };
          w.onmessageerror = sliceOnPage;
          w.postMessage([...waiting]); nudge();
          return ready;
        } catch { /* fall through */ }
      }
      sliceOnPage();
      return ready;
    },
    renderAllNow() { started = true; for (const id of [...waiting]) accept(renderSound(id)); return ready; },
    has: id => had.has(id), keep,
    // Raw channels for the audio thread. Handed over once (unless kept for tests) so the page does not hold two copies.
    take(id) { const s = raw.get(id); if (s && !keep) raw.delete(id); return s || null; },
    // Everything was given away and has to be made again.
    recast() { for (const id of SOUND_IDS) if (!raw.has(id) && !bufs.has(id)) raw.set(id, renderSound(id)); return Promise.resolve(); },
    // AudioBuffers belong to no context, so they are made once and the raw arrays let go.
    get(ctx, id) {
      let b = bufs.get(id); if (b) return b;
      const s = raw.get(id); if (!s) return null;
      const ab = ctx.createBuffer(s.R ? 2 : 1, s.L.length, SR);
      ab.getChannelData(0).set(s.L); if (s.R) ab.getChannelData(1).set(s.R);
      b = { buffer: ab, base: s.base, loop: s.loop };
      bufs.set(id, b); if (!keep) raw.delete(id);
      return b;
    },
    // A convolver only accepts a room measured at the context's own rate.
    hall(ctx, seconds) {
      const s = renderHall(ctx.sampleRate, seconds), ab = ctx.createBuffer(2, s.L.length, ctx.sampleRate);
      ab.getChannelData(0).set(s.L); ab.getChannelData(1).set(s.R);
      return ab;
    },
    dispose() { dead = true; clearTimeout(timer); clearTimeout(patience); w?.terminate(); w = null; },
  };
}
