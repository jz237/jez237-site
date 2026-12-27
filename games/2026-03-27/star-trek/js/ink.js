// The penwork: every icon, ornament, vignette and sheet of vellum in the interface is drawn here, in code.
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (seed) => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ------------------------------------------------------------------ icons, 48 x 48, drawn with currentColor
const BELL = 'M24 8.5c-2.2 0-3.4 1.2-3.8 2.7C13.6 13 11.4 18.6 11 25.4c-.3 5-1.6 7.6-4.6 10.2h35.2c-3-2.6-4.300-5.200-4.600-10.200C36.600 18.600 34.400 13 27.800 11.200 27.400 9.700 26.200 8.500 24 8.500Z';
export const ICONS = {
  toll: `<path class="f" d="${BELL}"/><path d="M12 24.500c7 2 17 2 24 0M10.200 31c8.500 2.300 19.100 2.300 27.600 0M20.500 8.600c0-5 7-5 7 0"/><circle class="f" cx="24" cy="39.600" r="3.200"/>`,
  lance: `<path class="f" d="M7 41C11 26 24 12 41 7 36 24 22 37 7 41Z"/><path d="M7 41 41 7M13 41l-6 0 0-6M33 5.500 42.500 5.500 42.500 15"/>`,
  chime: `<path d="M24 5v8M19.500 5h9"/><path class="f" d="M24 13 33 26 24 39 15 26Z"/><path d="M19 26h10M10.500 17.500a13 13 0 0 0 0 17M37.500 17.500a13 13 0 0 1 0 17M5.500 13.500a20 20 0 0 0 0 25M42.500 13.500a20 20 0 0 1 0 25" />`,
  rest: `<path d="M10 33c10 6 24 3 26-8 1.500-9-9-14-15-8-5 5 0 12 5.500 10 4-1.500 3-6.500-.5-6"/><path d="M37 33c-3 6-8 8.500-14 9"/>`,
  ring: `<circle cx="24" cy="24" r="6"/><path d="M24 7a17 17 0 0 1 17 17M41 24a17 17 0 0 1-17 17M24 41A17 17 0 0 1 7 24M7 24A17 17 0 0 1 24 7"/><path d="M24 3v5M24 40v5M3 24h5M40 24h5M9.200 9.200l3.500 3.500M35.300 35.300l3.500 3.500M9.200 38.800l3.500-3.500M35.300 12.700l3.500-3.500"/>`,
  line: `<path class="f" d="M4 30 18 22 30 28 44 14 32 33 19 27Z"/>`,
  bite: `<path class="f" d="M8 12 24 20 40 12 34 30 24 25 14 30Z"/><path d="M14 36l10-5 10 5"/>`,
  eat: `<path class="f" d="M33 9a17 17 0 1 0 8 17c-4 1-7-1-7-4-4 0-6-3-5-6 0-3 2-5 4-7Z"/>`,
  guard: `<path class="f" d="M5 33C8 15 40 15 43 33c-5-3-8-3-12 0-5-3-9-3-14 0-4-3-7-3-12 0Z"/><path d="M24 20v-6"/>`,
  echo: `<path d="M8 12v24M8 24h20M20 16l8 8-8 8"/><path d="M34 14a14 14 0 0 1 0 20M40 9a22 22 0 0 1 0 30"/>`,
  hull: `<path class="f" d="M24 6 39 13c0 14-4 23-15 29C13 36 9 27 9 13Z"/><path d="M24 12v24M15 20h18"/>`,
  crack: `<path d="M24 6 39 13c0 14-4 23-15 29C13 36 9 27 9 13Z"/><path d="M25 8l-5 10 8 5-7 8 4 9"/>`,
  drop: `<path class="f" d="M24 5C31 16 37 23 37 31a13 13 0 0 1-26 0C11 23 17 16 24 5Z"/>`,
  star: `<path class="f" d="M24 4 28 18 42 13 32 24 42 35 28 30 24 44 20 30 6 35 16 24 6 13 20 18Z"/>`,
  chord: `<circle cx="17" cy="20" r="12"/><circle cx="31" cy="20" r="12"/><circle cx="24" cy="31" r="12"/>`,
  stone: `<path class="f" d="M8 36C5 24 13 10 24 10s20 13 16 26c-9 4-23 4-32 0Z"/><path d="M16 27c4-5 12-5 16 0M19 32c3-2.500 7-2.500 10 0"/>`,
  move: `<path d="M8 40C10 26 20 22 40 9M28 8.500l12.500 0-2 12"/><path d="M8 40c8 0 14-2 18-8"/>`,
  undo: `<path d="M14 9 6 18l10 7M7 18c18-4 34 2 34 14 0 6-6 9-13 9"/>`,
  clear: `<path d="M10 40 38 8M8 14c10 2 24 14 30 26M7 42h34"/>`,
  suggest: `<path d="M17 5v16c0 9 14 9 14 0V5M24 28v11"/><circle class="f" cx="24" cy="41" r="2.600"/><path d="M9 9c-3 5-3 10 0 15M39 9c3 5 3 10 0 15"/>`,
  repeat: `<path d="M10 20c4-10 22-12 28-1M38 28c-4 10-22 12-28 1M38 9v10H28M10 39V29h10"/>`,
  now: `<path d="M12 8v32M40 10 20 24 40 38Z"/>`,
  play: `<path class="f" d="M14 8 40 24 14 40Z"/>`,
  skip: `<path class="f" d="M8 10 24 24 8 38ZM24 10 40 24 24 38Z"/>`,
  pause: `<path class="f" d="M14 9h6v30h-6zM28 9h6v30h-6z"/>`,
  back: `<path d="M30 8 12 24 30 40M13 24h28"/>`,
  mend: `<path d="M9 39 27 21M23 13c3-7 10-9 16-6l-7 7 2 5 5 2 6-7c3 6 0 13-6 15-4 1-6 0-8-1L15 44c-4 2-9-3-7-7Z"/>`,
  heart: `<path class="f" d="M24 41C8 31 5 21 9 14c4-6 12-5 15 2 3-7 11-8 15-2 4 7 1 17-15 27Z"/>`,
  close: `<path d="M11 11 37 37M37 11 11 37"/>`,
  lock: `<path d="M12 22h24v18H12zM17 22v-6c0-9 14-9 14 0v6"/>`,
  // the two later kinds of Mute, and what they are about to do
  listen: `<path class="f" d="M15 38C6 30 7 9 24 7c14-1 19 13 12 21-5 6-4 13-11 14-4 .500-7-1.500-10-4Z"/><path d="M17 22c0-8 13-9 13 0 0 6-7 5-7 11"/>`,
  snuff: `<path class="f" d="M24 5 36 27H12Z"/><path d="M9 27h30M36 24c5 0 8-3 8-8"/><path d="M24 32c4 4 5 6 5 8.500a5 5 0 0 1-10 0c0-2.500 1-4.500 5-8.500Z"/>`,
  // one figure for each bell
  bellwether: `<path class="f" d="${BELL}"/><path d="M12 24.500c7 2 17 2 24 0M10.200 31c8.500 2.300 19.100 2.300 27.600 0M20.500 8.600c0-5 7-5 7 0"/><circle class="f" cx="24" cy="39.600" r="3.200"/>`,
  carillon: `<path d="M3 9h42M9 9v3M24 9v6M39 9v3"/><path class="f" d="M9 12c-3 0-3.500 3-3.700 6-.2 2.500-1 4-2.300 5.500h12c-1.300-1.500-2.100-3-2.300-5.500-.2-3-.7-6-3.700-6ZM39 12c-3 0-3.500 3-3.700 6-.2 2.500-1 4-2.300 5.500h12c-1.300-1.500-2.100-3-2.300-5.500-.2-3-.7-6-3.700-6ZM24 15c-4.500 0-5.500 5-5.800 9.500-.3 4-1.200 6.500-3.200 8.500h18c-2-2-2.900-4.500-3.200-8.500-.3-4.500-1.300-9.500-5.800-9.500Z"/><circle class="f" cx="9" cy="26.500" r="1.800"/><circle class="f" cx="39" cy="26.500" r="1.800"/><circle class="f" cx="24" cy="37" r="2.600"/>`,
  tocsin: `<path class="f" d="M24 9c-8 0-13 5-14 13-.8 6-2 9-6 13h40c-4-4-5.200-7-6-13-1-8-6-13-14-13Z"/><path d="M7 30.500c10 2.500 24 2.500 34 0M19 9c0-6 10-6 10 0"/><path class="f" d="M18 38h12l-2 6h-8Z"/><path d="M5 18 1 15M43 18l4-3M8 10 5 6M40 10l3-4"/>`,
};
/** What the weather of a star looks like when an engraver has a thumbnail to do it in. Drawn both on the pages and, by the chart, on the sheet itself. */
export const SKY_SIGNS = {
  echo: { fill: 'M12 24m-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0', line: 'M22 12a17 17 0 0 1 0 24M29.500 15.500a24 24 0 0 0 0 17M36 10a30 30 0 0 0 0 28M42.500 5a40 40 0 0 0 0 38' },
  tide: { fill: 'M24 24m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0', line: 'M8 28C5 14 20 5 32 10M32 10l-7-4M32 10l-6 5M40 20c3 14-12 23-24 18M16 38l7 4M16 38l6-5' },
  comet: { fill: 'M34 34m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0', line: 'M27 25 6 5M34 22 21 5M22 32 5 20M41 23l-4-7M23 40l-7-4' },
  twin: { fill: 'M20 27m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M38 10m-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0', line: 'M28 9.500A19 19 0 1 0 38.500 24' },
};
for (const [k, s] of Object.entries(SKY_SIGNS)) ICONS['sky-' + k] = `<path class="f" d="${s.fill}"/><path d="${s.line}"/>`;
/** The same sign on a canvas, in a box of 48 whose corner is at the origin, with the current stroke and fill. */
export function drawSky(x, id) { const s = SKY_SIGNS[id]; if (!s) return; x.lineCap = x.lineJoin = 'round'; x.fill(new Path2D(s.fill)); x.stroke(new Path2D(s.line)); }
/** An inline icon. Filled parts take --fill (leaf) when set, otherwise nothing. */
export const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

// ------------------------------------------------------------------ the great seal: the Ring button
export function sealSvg() {
  const teeth = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, r0 = i % 6 ? 90 : 86.500, c = Math.cos(a), s = Math.sin(a); return `M${(100 + c * r0).toFixed(1)} ${(100 + s * r0).toFixed(1)}L${(100 + c * 94).toFixed(1)} ${(100 + s * 94).toFixed(1)}`; }).join('');
  const petals = Array.from({ length: 12 }, (_, i) => `<path d="M100 26c7 5 7 13 0 18-7-5-7-13 0-18Z" transform="rotate(${i * 30} 100 100)"/>`).join('');
  return `<svg class="seal" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="sealG" cx=".36" cy=".28" r=".95"><stop offset="0" stop-color="#ffe7ae"/><stop offset=".28" stop-color="#e2ad4d"/><stop offset=".62" stop-color="#a86a22"/><stop offset="1" stop-color="#4b2a10"/></radialGradient>
    <linearGradient id="bellG" x1="0" x2="1"><stop offset="0" stop-color="#6b4015"/><stop offset=".3" stop-color="#ffe3a0"/><stop offset=".52" stop-color="#d79a3c"/><stop offset="1" stop-color="#57310f"/></linearGradient>
    <radialGradient id="wellG" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#1b2c5e"/><stop offset="1" stop-color="#080c1e"/></radialGradient>
  </defs>
  <circle cx="100" cy="100" r="98" fill="url(#sealG)"/><circle cx="100" cy="100" r="96" fill="none" stroke="#3a200c" stroke-width="1.200" opacity=".7"/>
  <path d="${teeth}" stroke="#3a200c" stroke-width="1.600" opacity=".75"/>
  <circle cx="100" cy="100" r="83" fill="none" stroke="#3a200c" stroke-width="1.400"/><circle cx="100" cy="100" r="80.500" fill="none" stroke="#ffe7ae" stroke-width="1" opacity=".7"/>
  <g fill="none" stroke="#3a200c" stroke-width="1.300" opacity=".8">${petals}</g>
  <circle cx="100" cy="100" r="55" fill="url(#wellG)" stroke="#3a200c" stroke-width="2.500"/><circle class="seal-breath" cx="100" cy="100" r="51" fill="none" stroke="#ffd98a" stroke-width="1" opacity=".5"/>
  <g class="seal-bell"><g transform="translate(58 55) scale(1.750)">
    <path d="M20.500 8.600c0-5 7-5 7 0" fill="none" stroke="#ffd98a" stroke-width="2"/><g class="seal-clapper"><path d="M24 12v27" stroke="#8a5a20" stroke-width="1.200"/><circle cx="24" cy="39.600" r="3.400" fill="#ffd98a"/></g>
    <path d="${BELL}" fill="url(#bellG)" stroke="#2a1608" stroke-width="1"/><path d="M12 24.500c7 2 17 2 24 0M10.200 31c8.500 2.300 19.100 2.300 27.600 0M11.500 27c7.500 2.100 17.500 2.100 25 0" fill="none" stroke="#2a1608" stroke-width=".9" opacity=".85"/></g></g>
  </svg>`;
}

// ------------------------------------------------------------------ vellum
let tile = null;
function vellumTile() {
  if (tile) return tile;
  const N = 384, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data, r = rng(77);
  const lat = (n) => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); return (x, y) => { const fx = x / N * n, fy = y / N * n, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (i, j) => a[((j % n) + n) % n * n + ((i % n) + n) % n]; return (q(ix, iy) * (1 - u) + q(ix + 1, iy) * u) * (1 - v) + (q(ix, iy + 1) * (1 - u) + q(ix + 1, iy + 1) * u) * v; }; };
  const a = lat(5), b = lat(17), e = lat(60), f1 = lat(128);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const mott = a(x, y) * .5 + b(x, y) * .3 + e(x, y) * .2, fib = f1(x * .35, y * 1.900), k = (mott - .5) * 46 + (fib - .5) * 13 + (r() - .5) * 9, i = (y * N + x) * 4;
    d[i] = 128 + k; d[i + 1] = 126 + k * 1.050; d[i + 2] = 120 + k * 1.200; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  g.lineCap = 'round'; for (let i = 0; i < 130; i++) { const x = r() * N, y = r() * N, l = 4 + r() * 16, q = r() * 6.3; g.strokeStyle = r() < .6 ? 'rgba(60,40,22,.10)' : 'rgba(255,250,235,.13)'; g.lineWidth = .4 + r() * .6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(q) * l * .6, y + Math.sin(q) * l * .3, x + Math.cos(q) * l, y + Math.sin(q) * l); g.stroke(); }
  return (tile = c);
}
/** A wavering, hand-cut edge round w x h, inset by m. */
function edge(g, w, h, m, rough, seed) {
  const r = rng(seed), n = [Math.max(3, w / 13 | 0), Math.max(3, h / 13 | 0)], p = [], wob = (i, k) => Math.sin(i * .55 + k) * rough * .45 + Math.sin(i * 1.730 + k * 3) * rough * .25 + (r() - .5) * rough * .9;
  for (let i = 0; i < n[0]; i++) p.push([m + (w - 2 * m) * i / n[0], m + wob(i, 1)]);
  for (let i = 0; i < n[1]; i++) p.push([w - m + wob(i, 2), m + (h - 2 * m) * i / n[1]]);
  for (let i = 0; i < n[0]; i++) p.push([w - m - (w - 2 * m) * i / n[0], h - m + wob(i, 3)]);
  for (let i = 0; i < n[1]; i++) p.push([m + wob(i, 4), h - m - (h - 2 * m) * i / n[1]]);
  g.beginPath(); p.forEach(([x, y], i) => { const q = p[(i + 1) % p.length]; if (!i) g.moveTo((x + q[0]) / 2, (y + q[1]) / 2); else g.quadraticCurveTo(x, y, (x + q[0]) / 2, (y + q[1]) / 2); }); { const a = p[0], b = p[1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath();
}
function corner(g, x, y, sx, sy, s) { // a small vine turning a corner
  g.save(); g.translate(x, y); g.scale(sx * s, sy * s); g.beginPath();
  g.moveTo(0, 34); g.bezierCurveTo(-1, 14, 14, -1, 34, 0); g.moveTo(5, 24); g.bezierCurveTo(14, 25, 17, 15, 10, 13); g.bezierCurveTo(5, 12, 4, 19, 9, 18.500); g.moveTo(24, 5); g.bezierCurveTo(25, 14, 15, 17, 13, 10);
  g.moveTo(5, 5); g.bezierCurveTo(-4, 8, -7, 1, -4, -4); g.bezierCurveTo(1, -7, 8, -4, 5, 5); g.stroke(); g.beginPath(); g.arc(24, 24, 1.600, 0, 7); g.arc(30, 14, 1.100, 0, 7); g.moveTo(15.100, 30); g.arc(14, 30, 1.100, 0, 7); g.fill(); g.restore();
}
const sheets = new WeakMap();
const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((es) => { for (const e of es) paint(e.target); });
/** Lay a sheet of vellum behind an element. opts: {rough, rule, corners, bleed, tone:'vellum'|'night', seed} */
export function vellum(el, opts = {}) {
  const c = document.createElement('canvas'); c.className = 'sheet'; c.setAttribute('aria-hidden', 'true'); el.prepend(c);
  sheets.set(el, { c, o: { rough: 3.200, rule: true, corners: true, bleed: 10, tone: 'vellum', seed: hash(el.className + (el.id || '')), ...opts }, key: '' });
  if (watch) watch.observe(el); paint(el); return el;
}
function paint(el) {
  const s = sheets.get(el); if (!s) return; const W = el.offsetWidth, H = el.offsetHeight; if (W < 8 || H < 8) return;
  const { c, o } = s, B = o.bleed, w = W + B * 2, h = H + B * 2, R = Math.min(2, devicePixelRatio || 1), key = `${W}x${H}x${R}`; if (key === s.key) return; s.key = key;
  c.width = Math.round(w * R); c.height = Math.round(h * R); c.style.cssText = `left:${-B}px;top:${-B}px;width:${w}px;height:${h}px`;
  const g = c.getContext('2d'); g.scale(R, R); const night = o.tone === 'night', r = rng(o.seed + 5);
  edge(g, w, h, B, o.rough, o.seed); g.save(); g.shadowColor = 'rgba(2,4,14,.75)'; g.shadowBlur = B * 1.300 * R; g.shadowOffsetY = 3 * R; g.fillStyle = night ? '#101a3c' : '#e6d7b6'; g.fill(); g.restore();
  g.save(); edge(g, w, h, B, o.rough, o.seed); g.clip();
  const gr = g.createRadialGradient(w * .42, h * .35, 10, w * .5, h * .5, Math.hypot(w, h) * .56);
  if (night) { gr.addColorStop(0, '#1a2855'); gr.addColorStop(1, '#0c1330'); } else { gr.addColorStop(0, '#f2e7cc'); gr.addColorStop(.6, '#e7d8b7'); gr.addColorStop(1, '#cfb888'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'soft-light'; g.globalAlpha = night ? .5 : .95; const pat = g.createPattern(vellumTile(), 'repeat'); pat.setTransform?.(new DOMMatrix().translate(r() * 300, r() * 300)); g.fillStyle = pat; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply';
  if (!night) for (let i = 0, n = 2 + (w * h / 90000 | 0); i < Math.min(9, n); i++) { const x = r() * w, y = r() * h, q = 18 + r() * 60, st = g.createRadialGradient(x, y, q * .2, x, y, q); st.addColorStop(0, 'rgba(150,105,50,.10)'); st.addColorStop(.6, 'rgba(150,105,50,.05)'); st.addColorStop(1, 'rgba(120,75,30,0)'); g.fillStyle = st; g.fillRect(x - q, y - q, q * 2, q * 2); }
  // the edges are thumbed and browned
  g.globalCompositeOperation = 'source-over';
  for (const [lw, a] of night ? [[10, .1], [3, .3]] : [[26, .05], [14, .08], [7, .12], [2.500, .35]]) { edge(g, w, h, B, o.rough, o.seed); g.lineWidth = lw; g.strokeStyle = night ? `rgba(217,164,65,${a})` : `rgba(92,56,20,${a})`; g.stroke(); }
  g.restore();
  if (o.rule) {
    const m = B + 9, ink = night ? 'rgba(217,164,65,.62)' : 'rgba(74,48,22,.62)'; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 1; const k = o.corners && Math.min(W, H) > 90 ? Math.min(1, Math.min(W, H) / 260 + .25) : 0, n = 34 * k;
    const side = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    side(m + n, m, w - m - n, m); side(m + n, h - m, w - m - n, h - m); side(m, m + n, m, h - m - n); side(w - m, m + n, w - m, h - m - n);
    g.lineWidth = .5; const q = m + 3; side(q + n, q, w - q - n, q); side(q + n, h - q, w - q - n, h - q); side(q, q + n, q, h - q - n); side(w - q, q + n, w - q, h - q - n);
    if (k) { g.lineWidth = 1.150; g.lineCap = 'round'; corner(g, m, m, 1, 1, k); corner(g, w - m, m, -1, 1, k); corner(g, m, h - m, 1, -1, k); corner(g, w - m, h - m, -1, -1, k); }
  }
}

// ------------------------------------------------------------------ overtone figures: each is the pattern its note draws in sand
const TAG_ICON = { toll: 'toll', lance: 'lance', chime: 'chime', rest: 'rest', stone: 'stone', star: 'star', hull: 'hull', move: 'move', chord: 'chord' };
export function rosette(o, size = 200) {
  const r = rng(hash(o.id + 'fig')), n = 3 + Math.floor(r() * 7), m = n * (2 + Math.floor(r() * 2)) + (r() < .3 ? n : 0), layers = o.rarity === 'mythic' ? 7 : o.rarity === 'rare' ? 6 : 5, tw = (r() - .5) * .22, a = .08 + r() * .16, b = .03 + r() * .06, out = [];
  for (let k = 0; k < layers; k++) {
    const R = 93 - k * (k < 2 ? 6 : 8.500), am = a * (1 - k * .1), ph = tw * k; let d = '';
    for (let i = 0; i <= 240; i++) { const t = i / 240 * Math.PI * 2, q = R * (1 - am + am * Math.cos(n * t + ph) * (k % 2 ? -1 : 1) + b * Math.cos(m * t - ph * 2)); d += `${i ? 'L' : 'M'}${(100 + Math.cos(t - Math.PI / 2) * q).toFixed(1)} ${(100 + Math.sin(t - Math.PI / 2) * q).toFixed(1)}`; }
    out.push(`<path d="${d}Z" class="r${k}"/>`);
  }
  let dots = ''; for (let i = 0; i < n * 2; i++) { const t = i / (n * 2) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? 97 : 95; dots += `<circle cx="${(100 + Math.cos(t) * q).toFixed(1)}" cy="${(100 + Math.sin(t) * q).toFixed(1)}" r="${i % 2 ? 1.300 : 2.300}"/>`; }
  const tags = o.tags.slice(0, 2), g = tags.map((t, i) => `<g transform="translate(${tags.length > 1 ? 63 + i * 38 : 76} ${tags.length > 1 ? 82 : 76}) scale(${tags.length > 1 ? .75 : 1})">${ICONS[TAG_ICON[t]] || ''}</g>`).join('');
  return `<svg class="rosette ${o.rarity}" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true" focusable="false"><g class="lines">${out.join('')}</g><g class="dots">${dots}</g><circle class="well" cx="100" cy="100" r="37"/><g class="glyph">${g}</g></svg>`;
}

// ------------------------------------------------------------------ vignettes for the drift, 240 x 150
const W = (d) => `<path d="${d}"/>`, F = (d) => `<path class="f" d="${d}"/>`, SMALLBELL = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path class="f" d="M0 0c-1 0-2 .6-2 1.500-4 1-5.500 5-5.800 9-.2 3-1 4.500-2.700 6h21c-1.700-1.500-2.500-3-2.700-6C7.500 6.500 6 2.500 2 1.500 2 .6 1 0 0 0Z"/><path d="M-7.500 10c5 1.500 10 1.500 15 0"/><circle class="f" cx="0" cy="18.500" r="1.900"/></g>`;
const STARS = (seed, n = 14) => { const r = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const x = 8 + r() * 224, y = 6 + r() * 70, s = 1.200 + r() * 3; d += `M${x - s} ${y}h${s * 2}M${x} ${y - s}v${s * 2}`; } return `<path class="faint" d="${d}"/>`; };
const SWELL = (y, seed = 1) => { let d = ''; for (let k = 0; k < 4; k++) { d += `M${10 + k * 9} ${y + k * 6}`; for (let i = 0; i < 11 - k; i++) d += `q5 ${i % 2 ? 3 : -3} 10 0t10 0`; } return `<path class="faint" d="${d}"/>`; };
export const VIGNETTES = {
  lamplighter: STARS(3) + SWELL(118) + F('M58 108c30 12 78 12 108 0l-10 16c-24 8-64 8-88 0Z') + W('M62 112c30 11 70 11 100 0M100 114 134 30M112 116 146 34M103 104l12 3M108 92l12 3M113 80l12 3M118 68l12 3M123 56l12 3M128 44l12 3M74 110l-34 20M70 108l-36 8') + F('M84 112c-2-14 1-24 8-24s11 10 9 24Z') + `<circle class="f" cx="92" cy="80" r="6.500"/>` + W('M86 78c1-9 12-9 13 0M97 94l20-14') + F('M146 14h16l4 16h-24ZM149 14c0-8 10-8 10 0') + W('M154 30v8M154 18v8M138 8l-5-4M170 8l5-4M136 20h-7M172 20h7'),
  orphan_bell: STARS(9, 22) + W('M120 0v34') + SMALLBELL(120, 34, 2.900) + `<path class="faint" d="M76 62a48 48 0 0 0 0 44M66 54a62 62 0 0 0 0 60M164 62a48 48 0 0 1 0 44M174 54a62 62 0 0 1 0 60"/>` + W('M96 124c16 4 32 4 48 0'),
  cartographer: STARS(5, 8) + F('M30 112 60 62 190 58 214 108Z') + W('M30 112c-4 6 2 12 8 9L216 116c6-2 4-9-2-8M60 62c-4-6 2-10 6-8L186 50c6 0 8 6 4 8') + `<path class="faint" d="M66 104 92 72M92 72l40 22M132 94l34-26M70 84h40M120 72h52M96 104l70-8"/>` + W('M88 72h8M92 68v8M128 94h8M132 90v8M162 68h8M166 64v8') + F('M150 88c4-6 20-6 24 0l-3 9h-18Z') + W('M190 20C176 34 168 48 162 64M190 20c-2 12-8 22-18 30M190 20c6-6 10-10 12-16M102 46c-2-12 4-20 12-20s14 8 12 20M106 34c4 4 12 4 16 0M108 42c2 10 10 10 12 0'),
  paper_child: STARS(12, 20) + F('M120 40 104 58 100 86 88 102 152 102 140 86 136 58Z') + W('M120 40 118 102M104 58 132 72 100 86M136 58 110 74 140 86M112 102l8 10 8-10') + `<path class="faint" d="M60 122c40 8 80 8 120 0M74 130c30 6 62 6 92 0"/>` + W('M168 50l6-4M170 60h8M72 50l-6-4M70 60h-8'),
  rope_market: STARS(6, 10) + SWELL(116) + F('M14 104h64l-8 16H24ZM88 106h64l-8 16H96ZM162 104h64l-8 16h-48Z') + W('M46 104V50M120 106V40M194 104V50M46 54c24 20 50 12 74-8M120 46c24 20 50 22 74 8M78 108c4 4 6 4 10 0M152 110c4 4 6 4 10 0') + F('M58 62l10 3-2 18-10-3ZM78 66l12-1 1 14-12 1ZM98 60l8-5 5 14-8 5ZM136 58l10 6-4 16-10-6ZM158 66h12l-1 16h-10Z') + W('M30 104v-14h10v14M100 106V94h12v12M206 104V92h10v12'),
  dry_font: STARS(8, 16) + `<ellipse class="f" cx="120" cy="96" rx="98" ry="32"/>` + `<ellipse cx="120" cy="96" rx="82" ry="25"/><ellipse cx="120" cy="96" rx="66" ry="20"/><ellipse cx="120" cy="96" rx="50" ry="15"/><ellipse cx="120" cy="96" rx="34" ry="10"/><ellipse cx="120" cy="96" rx="18" ry="5"/>` + W('M22 98c4 28 40 42 98 42s94-14 98-42M120 92V52') + `<circle class="f" cx="120" cy="48" r="4"/>` + W('M114 40c4-6 8-6 12 0M108 34c8-9 16-9 24 0'),
  goat: STARS(4, 18) + F('M50 128c6-18 30-24 70-24s66 6 72 24Z') + F('M88 98c-6-14-2-30 14-32 16-2 30-2 40 0 6-6 8-14 10-20 8-6 18-4 24 2l12 10c2 6-4 9-10 8l-10-1c-2 10-6 20-12 26l-2 8Z') + W('M96 96v22M104 98v20M142 96v22M150 92v26M94 118h6M102 118h6M140 118h6M148 118h6M156 46c-6-14-16-18-26-14M162 44c-2-14-12-22-24-20M178 66c0 8 2 12 5 16M176 66c1 6 0 10-1 14M88 72c-6-4-8-10-6-16M170 52h.500') + SMALLBELL(164, 72, .62) + W('M184 60c5 0 9 2 14 1M186 63c4 2 8 5 12 5'),
  ferry_of_names: STARS(13, 10) + SWELL(120) + F('M30 100c40 14 130 14 180 0l-14 24c-40 8-110 8-150 0Z') + F('M70 88l22-6 6 18-22 5ZM96 80l24-3 3 22-24 2ZM126 82l22 5-5 18-21-4ZM152 86l20-8 8 16-20 8Z') + W('M76 92l12-3M78 97l12-3M102 84l12-1M103 90l12-1M132 88l11 3M131 93l11 3M158 88l10-4M160 93l10-4M192 100V44') + F('M184 60c0-10 16-10 16 0v30h-16Z') + `<circle class="f" cx="192" cy="44" r="7"/>` + W('M180 40h24M185 40c0-12 14-12 14 0M184 66l-14 12M58 98C50 70 44 50 30 34'),
  wind_harp: STARS(15, 16) + W('M24 118c40 16 150 16 196-4') + F('M24 118c14 14 40 20 70 20h50c36 0 66-10 76-24-46 18-156 20-196 4Z') + W('M48 122C40 80 50 50 70 34M72 128C62 84 72 48 94 28M98 130c-8-46 0-82 24-106M126 130c-4-46 6-82 28-102M154 128c-2-40 8-70 28-88M180 122c0-28 6-48 20-62M70 34c40-18 90-20 130 26') + `<path class="faint" d="M20 60c30-10 50 10 80 0s50-10 80 0 30 6 44 0M14 76c30-10 50 10 80 0s50-10 80 0 36 8 54 0M20 92c30-10 50 10 80 0s50-10 80 0 30 6 40 0"/>`,
  letter: STARS(2, 20) + SWELL(112) + `<g transform="rotate(-16 120 80)">` + F('M66 66h84c12 0 14 6 22 8h18v14h-18c-8 2-10 8-22 8H66c-10 0-10-30 0-30Z') + F('M76 73h54c6 0 6 16 0 16H76c-6 0-6-16 0-16Z') + W('M82 78h42M82 81.500h42M82 85h30M190 72h8v18h-8') + `</g>` + W('M60 104c30 10 80 6 120-14'),
};
export const vignette = (id) => `<svg class="vignette" viewBox="0 0 240 150" aria-hidden="true" focusable="false">${VIGNETTES[id] || VIGNETTES.orphan_bell}</svg>`;

/** The foundry: a bell in its pit under the crane. */
export const foundryArt = () => `<svg class="vignette" viewBox="0 0 240 150" aria-hidden="true" focusable="false">${W('M20 138h200M40 138V22M34 22h120M150 22v18M40 48 66 22M138 22v-8h24v8')}${W('M150 40c-8 0-8 10 0 10s8-10 0-10')}${SMALLBELL(150, 50, 4.200)}${F('M58 138c-6-24 6-34 16-52 4 12 10 12 10 22 4-4 6-8 6-14 12 14 14 30 8 44Z')}${W('M70 138c-2-12 6-18 10-28 4 10 10 16 8 28')}${F('M186 138v-22h30v22ZM180 116h42l-6-8h-30Z')}<path class="faint" d="M100 130h100M96 124h20M190 100h18M70 74v-8M84 66v-10M60 64l-4-8M196 60h22M200 66h14"/></svg>`;

// ------------------------------------------------------------------ small ornaments
export const flourish = () => `<svg class="flourish" viewBox="0 0 320 24" aria-hidden="true" focusable="false"><path d="M160 4c5 5 5 11 0 16-5-5-5-11 0-16ZM150 12C130 2 112 4 104 12c-5 6 4 10 7 5 2-4-4-5-5-2M170 12c20-10 38-8 46 0 5 6-4 10-7 5-2-4 4-5 5-2M98 12H6M222 12h92"/><circle cx="6" cy="12" r="1.800"/><circle cx="314" cy="12" r="1.800"/><circle cx="146" cy="12" r="1.500"/><circle cx="174" cy="12" r="1.500"/></svg>`;
/** An illuminated capital: gold letter on a coloured ground with vines. */
export function dropCap(ch, seed = 1) {
  const r = rng(hash(ch + seed)), ground = ['#8f2a1c', '#1c3a72', '#2f6257'][Math.floor(r() * 3)]; let v = '';
  for (let i = 0; i < 9; i++) { const x = 8 + r() * 84, y = 8 + r() * 84, s = 5 + r() * 9, q = r() < .5 ? 1 : -1; v += `M${x.toFixed(1)} ${y.toFixed(1)}c${s * q} ${-s} ${s * 2 * q} ${s * .4} ${s * q} ${s}s${-s * .8 * q} ${-s * .1} ${-s * .1 * q} ${-s * .5}`; }
  return `<span class="dropcap" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><rect x="2" y="2" width="96" height="96" fill="${ground}" stroke="#4a3016" stroke-width="2"/><rect x="6" y="6" width="88" height="88" fill="none" stroke="#e7c06a" stroke-width="1.500"/><path d="${v}" fill="none" stroke="#e7c06a" stroke-width="1.400" opacity=".7"/><text x="50" y="79" text-anchor="middle" font-size="86" class="cap">${ch}</text></svg></span><span class="sr">${ch}</span>`;
}
/** The clef that opens the staff: an old hook of a sign, nobody's but ours. */
export const clef = () => `<svg class="clef" viewBox="0 0 60 120" aria-hidden="true" focusable="false"><path class="f" d="M30 10c-1.500 0-2.200 1-2.400 2C20 14 17.500 22 17 32c-.3 6-2 9-5.500 12.500h37C45 41 43.300 38 43 32 42.500 22 40 14 32.400 12c-.2-1-.9-2-2.400-2Z"/><path d="M16 36c9 2.500 19 2.500 28 0M30 44.500V96c0 12-16 12-16 2 0-7 9-8 10-2M30 62c14-4 22 4 18 14-4 9-18 8-18-2"/><circle class="f" cx="30" cy="51" r="3.500"/></svg>`;
export { hash };
