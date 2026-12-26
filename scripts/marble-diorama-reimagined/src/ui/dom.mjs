// Small DOM helpers and the drawn parts of the cabinet: wax seals, crystals, engraved icons.
export function h(tag, attrs = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) { if (v === null || v === undefined || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k in e && typeof v !== 'string' && k !== 'style') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(3)) if (c !== null && c !== undefined && c !== false) e.append(c); return e;
}
export const svg = (body, box = '0 0 24 24', cls = 'ico') => { const t = document.createElement('template'); t.innerHTML = `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`; return t.content.firstChild; };
const I = {
  left: '<path d="M15 4 7 12l8 8"/>', right: '<path d="m9 4 8 8-8 8"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', close: '<path d="m5 5 14 14M19 5 5 19"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9c1.500 1.500 1.500 4.500 0 6M18.500 6.500c3 3 3 8 0 11"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3.300M12 18.200v3.300M2.500 12h3.300M18.200 12h3.300M5.300 5.300l2.300 2.300M16.400 16.400l2.300 2.300M18.700 5.300l-2.300 2.300M7.600 16.400l-2.300 2.300"/><circle cx="12" cy="12" r="6.200"/>', star: '<path d="M17.500 14.500A7.500 7.500 0 0 1 9 5a7.500 7.500 0 1 0 8.500 9.500z"/><path d="M17 4v4M15 6h4"/>', help: '<path d="M8.300 9.200a3.800 3.800 0 1 1 5.600 3.300c-1.300.700-1.900 1.500-1.900 2.900" stroke-width="2.200"/><circle cx="12" cy="19.200" r="1" fill="currentColor" stroke-width=".6"/>', camera: '<path d="M3 7h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3.800"/>', bin: '<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13M10.500 11v5.500M13.500 11v5.500"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
};
export const icon = (n) => svg(I[n]);
let sid = 0;
/** Wax seal: 0 none, 1 bronze, 2 silver, 3 gold. */
export function seal(m, label = true) {
  if (!m) { const s = svg('<circle cx="50" cy="50" r="33" fill="none" stroke="currentColor" stroke-width="1.500" stroke-dasharray="3 5" opacity=".6"/>', '0 0 100 100', 'seal none'); if (label) { s.removeAttribute('aria-hidden'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'No medal yet'); } return s; }
  const C = [, ['#d08a55', '#8a4a22', '#542a10'], ['#dfe3e6', '#8d959c', '#4d545b'], ['#f3d27a', '#b98420', '#6d4708']][m], id = 'sl' + ++sid; let d = ''; const N = 72; for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI * 2, r = 41 + 2.6 * Math.sin(a * 3 + m) + 1.9 * Math.sin(a * 7 + 1.7 * m) + 1.1 * Math.sin(a * 11 + 2); d += (k ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); }
  let laurel = ''; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + s * (0.42 + k * 0.4), x = 50 + Math.cos(a) * 21.5, y = 50 + Math.sin(a) * 21.5; laurel += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.300" ry="1.900" transform="rotate(${((a * 180) / Math.PI + 90 + s * 32).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  const s = svg(`<defs><radialGradient id="${id}" cx=".36" cy=".28" r=".85"><stop stop-color="${C[0]}"/><stop offset=".55" stop-color="${C[1]}"/><stop offset="1" stop-color="${C[2]}"/></radialGradient></defs><path d="${d}Z" fill="url(#${id})"/><path d="${d}Z" fill="none" stroke="${C[2]}" stroke-width="1.200" opacity=".7"/><circle cx="50" cy="50" r="30.500" fill="${C[1]}"/><path d="M50 19.500a30.500 30.500 0 0 1 30.500 30.500" transform="rotate(-135 50 50)" stroke="${C[2]}" stroke-width="2.600" fill="none"/><path d="M50 19.500a30.500 30.500 0 0 1 30.500 30.500" transform="rotate(45 50 50)" stroke="${C[0]}" stroke-width="2" fill="none"/><g fill="${C[2]}" transform="translate(.8 .9)">${laurel}</g><g fill="${C[0]}">${laurel}</g><circle cx="50" cy="49" r="10.500" fill="${C[2]}"/><circle cx="49.400" cy="48.300" r="9.800" fill="${C[0]}"/><path d="M40.500 51c5-8 11 3 18-6 1 8-4 13-9.500 13.300-4.500 0-8-3-8.500-7.300z" fill="${C[1]}"/>`, '0 0 100 100', 'seal m' + m);
  if (label) { s.removeAttribute('aria-hidden'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', ['', 'Bronze', 'Silver', 'Gold'][m] + ' medal'); } return s;
}
export const gem = (on) => svg('<path class="body" d="M12 1.500 20.500 10 12 22.500 3.500 10z"/><path class="facet" d="M3.500 10h17M12 1.500 8.300 10 12 22.500 15.700 10z"/>', '0 0 24 24', 'gem' + (on ? ' on' : ''));
export const gems = (mask, n = 3) => { const w = h('span.gems', { role: 'img', 'aria-label': `${[0, 1, 2].filter((k) => mask & (1 << k)).length} of ${n} crystals` }); for (let k = 0; k < n; k++) w.append(gem(mask & (1 << k))); return w; };
/** A name whose hyphenated words stay in one piece when it wraps. */
export const named = (t) => String(t).split(/(\S+-\S+)/).map((w, i) => (i % 2 ? h('span.nb', {}, w) : w));
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export const thousands = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const focusables = (root) => [...root.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter((e) => !e.disabled && !e.closest('[inert],[hidden]') && e.getClientRects().length);
/** The control that lies in a direction, or null. Something level with where you are (left, right) or in the same column
 *  (up, down) always wins; anything else counts only if it is more that way than sideways, so focus never leaps across. */
export function steerTarget(root, dir) {
  const all = focusables(root).filter((e) => !e.closest('[data-steer="skip"]')), cur = document.activeElement; if (!all.length) return null;
  if (!root.contains(cur) || cur === root || !cur.matches('button,a,input,select,textarea,[tabindex="0"]')) return all.find((e) => e.matches('.primary')) || all[0];
  const V = { up: -1, down: 1, left: -1, right: 1 }[dir], flat = dir === 'left' || dir === 'right', box = (e) => { const r = e.getBoundingClientRect(); return flat ? [r.left, r.right, r.top, r.bottom] : [r.top, r.bottom, r.left, r.right]; };
  let o = box(cur); if (cur.querySelector('button,a,input') || cur.scrollHeight > cur.clientHeight + 4) { const y = V > 0 ? o[0] : o[1]; if (!flat) o = [y, y, o[2], o[3]]; } // from a page of text, count from its edge
  const mid = (a, b) => (a + b) / 2; let best = null, score = Infinity;
  for (const e of all) {
    if (e === cur) continue; const p = box(e), a = (mid(p[0], p[1]) - mid(o[0], o[1])) * V, b = Math.abs(mid(p[2], p[3]) - mid(o[2], o[3])), level = Math.min(p[3], o[3]) - Math.max(p[2], o[2]) > 4; if (a < 6 || (!level && b > a * 1.5) || (flat && !level && b > 60)) continue;
    const s = a + (level ? b * 0.15 : 120 + b * 2.2); if (s < score) { score = s; best = e; }
  }
  return best;
}
/** Move focus that way. Says whether there was anywhere to go. */
export function steerFocus(root, dir) { const e = steerTarget(root, dir); e?.focus(); return !!e; }
