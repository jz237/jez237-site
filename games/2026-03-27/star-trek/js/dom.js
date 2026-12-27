// Tiny DOM helpers shared by every screen.
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k]; if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const s in v) e.style.setProperty(s, v[s]);
    else e.setAttribute(k, v === true ? '' : v);
  }
  add(e, kids); return e;
}
function add(e, kids) { for (const k of kids) { if (k == null || k === false) continue; if (Array.isArray(k)) add(e, k); else e.append(k.nodeType ? k : document.createTextNode(k)); } }
export const clear = (e) => { while (e.firstChild) e.firstChild.remove(); return e; };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** Run a CSS animation class once. */
export function flash(e, cls, ms = 700) {
  if (!e) return; clearTimeout(e['_' + cls]); cancelAnimationFrame(e['_f' + cls]);
  // Running it again means taking the class off for one frame, which costs no forced layout.
  if (e.classList.contains(cls)) { e.classList.remove(cls); e['_f' + cls] = requestAnimationFrame(() => e.classList.add(cls)); } else e.classList.add(cls);
  e['_' + cls] = setTimeout(() => e.classList.remove(cls), ms);
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const word = (n) => WORDS[n] || String(n);
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const live = {};
/** Speak to screen readers without moving focus. */
export function say(text, urgent = false) {
  const id = urgent ? 'say-now' : 'say', e = document.getElementById(id); if (!e || !text) return;
  if (live[id]) clearTimeout(live[id]); e.textContent = ''; live[id] = setTimeout(() => { e.textContent = text; if (urgent) live[id] = setTimeout(() => { e.textContent = ''; }, 1500); }, 40);
}
