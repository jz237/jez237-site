import { render } from './forge.js';
let lite = false, rate = 48000; const queue = []; let busy = false;
const turn = () => { const j = queue.shift(); if (!j) { busy = false; return; } let m = null; try { m = render(j, lite, rate); } catch (e) { m = null; } if (m) postMessage(m, m.ch.map(c => c.buffer)); else postMessage({ id: j.join('/'), bad: 1 }); setTimeout(turn, 0); };
onmessage = e => { const m = e.data; if (m.lite !== undefined) { lite = m.lite; rate = m.rate; } if (m.jobs) queue.push(...m.jobs); if (m.first) { const i = queue.findIndex(j => j.join('/') === m.first); if (i > 0) queue.unshift(...queue.splice(i, 1)); } if (!busy) { busy = true; turn(); } };
