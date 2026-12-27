// Small helpers shared by the interface files.
import { DEFAULT_KEYS } from '../core/input.js';
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// h('button.item', {onclick}, 'text', child...)
export function h(tag, attrs, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  for (const k in attrs || {}) { const v = attrs[k]; if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style') el.style.cssText = v; else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c); return el;
}
export const svg = (w, hgt, body, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${hgt}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
// Only touches the page when the value changes
export function text(el, s) { if (el._t !== s) { el._t = s; el.textContent = s; } }
export function flag(el, name, on) { const k = '_c' + name; if (el[k] !== on) { el[k] = on; el.classList.toggle(name, on); } }
export const clock = t => { t = Math.max(0, t || 0); const m = Math.floor(t / 60); return m + ':' + String(Math.floor(t % 60)).padStart(2, '0'); };
export const num = n => Math.round(n || 0).toLocaleString('en-US');
const NAMES = { ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Right Alt', MetaLeft: 'Cmd', Space: 'Space', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'Caps', Enter: 'Enter', Backspace: 'Backspace' };
export const keyName = code => NAMES[code] || code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ').replace(/^Mouse/, 'Mouse ');
export const bound = (settings, a) => keyName(settings.keys?.[a] || DEFAULT_KEYS[a]);
// The lantern that hangs on the cord beside every menu
export const LANTERN = '<svg viewBox="0 0 24 38" aria-hidden="true"><path d="M12 0v6M5 13l7-7 7 7-2 18H7z" fill="rgba(20,12,4,.55)" stroke="#ffd591" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 13h14M7 31v3h10v-3" fill="none" stroke="#ffd591" stroke-width="1"/><path class="flame" d="M12 14.500c4.200 4.600 3.600 10 0 13-3.600-3-4.200-8.400 0-13z" fill="#ffb65c"/><path class="flame" d="M12 19c2 2.600 1.700 5.600 0 7.200-1.700-1.600-2-4.600 0-7.200z" fill="#fff3d6"/></svg>';
