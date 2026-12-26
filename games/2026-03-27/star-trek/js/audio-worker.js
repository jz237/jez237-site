// Casts instruments off the main thread. Falls back to slices on the page if workers are not allowed (see audio-bank.js).
import { renderSound } from './audio-dsp.js';
self.onmessage = e => {
  for (const id of e.data) {
    try { const s = renderSound(id); self.postMessage(s, s.R ? [s.L.buffer, s.R.buffer] : [s.L.buffer]); }
    catch (err) { self.postMessage({ id, error: String(err) }); }
  }
};
