import { applyChannels, defaults, saveLevels } from './levels.js';

const rows = {
  master: 'Master volume',
  steps: 'Footsteps',
  calls: 'Animal calls',
  habitat: 'Forest & weather',
  detail: 'Feeding & movement',
};
const glyph = (path) =>
  `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const sliders = glyph(
  '<path d="M4 6h3m5 0h8M4 12h10m5 0h1M4 18h5m5 0h6"/><circle cx="9.5" cy="6" r="2.3"/><circle cx="16.5" cy="12" r="2.3"/><circle cx="11.5" cy="18" r="2.3"/>',
);
const close = glyph('<path d="M6 6l12 12M6 18L18 6"/>');
const format = (n) => (n ? n + '%' : 'Off');

export function soundPanel(mod, host) {
  const sound = host.querySelector('[data-act="sound"]');
  const audio = mod.ctx.audio;
  if (!sound || !audio?.available) return;
  const v = mod.voice,
    levels = v.levels;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'wg-ibtn jt-mix-launch';
  button.setAttribute('aria-label', 'Sound mix');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'jt-mix');
  button.innerHTML = sliders + '<span class="wg-tip wg-tip-below">Sound mix</span>';
  sound.after(button);

  const el = document.createElement('section');
  el.className = 'wg-panel jt-mix';
  el.id = 'jt-mix';
  el.hidden = true;
  el.setAttribute('aria-labelledby', 'jt-mix-title');
  el.innerHTML = `<div class="jt-mix-heading">
    <strong id="jt-mix-title">Sound mix</strong>
    <button class="jt-mix-enable" type="button" hidden>Unmute</button>
    <button class="jt-mix-reset" type="button" aria-label="Reset sound mix">Reset</button>
    <button class="jt-mix-close" type="button" aria-label="Close sound mix">${close}</button>
  </div>${Object.entries(rows)
    .map(
      ([k, label]) => `<div class="jt-level">
  <label for="jt-gain-${k}">${label}</label>
  <output for="jt-gain-${k}" aria-live="off"></output>
  <input id="jt-gain-${k}" data-gain="${k}" type="range" min="0" max="100" step="1">
  </div>`,
    )
    .join('')}`;
  host.append(el);
  for (const name of ['pointerdown', 'wheel', 'click']) el.addEventListener(name, (e) => e.stopPropagation());
  button.addEventListener('pointerdown', (e) => e.stopPropagation());
  const unmute = el.querySelector('.jt-mix-enable');
  const inputs = [...el.querySelectorAll('input')];
  const update = () => {
    for (const input of inputs) {
      const n = levels[input.dataset.gain];
      input.value = String(n);
      input.setAttribute('aria-valuetext', format(n));
      input.style.setProperty('--fill', n + '%');
      input.previousElementSibling.value = format(n);
    }
    unmute.hidden = !audio.muted;
  };
  const set = (open, focus = false) => {
    el.hidden = !open;
    host.classList.toggle('jt-mixing', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) update();
    mod.guide?.panelFrame?.invalidate?.();
    if (focus) (open ? inputs[0] : button).focus({ preventScroll: true });
  };
  const apply = () => {
    saveLevels(levels);
    audio.setVolume(levels.master / 100);
    if (v.library) applyChannels(v.library, levels);
    update();
  };
  button.addEventListener('click', (e) => set(el.hidden, e.detail === 0));
  el.querySelector('.jt-mix-close').addEventListener('click', () => set(false, true));
  el.querySelector('.jt-mix-reset').addEventListener('click', () => {
    const off = !levels.master;
    Object.assign(levels, defaults);
    apply();
    if (off) audio.setMuted(false);
  });
  unmute.addEventListener('click', () => {
    audio.setMuted(false);
    audio.resume();
    inputs[0].focus({ preventScroll: true });
  });
  mod.ctx.events?.on?.('audio:mute', ({ muted }) => {
    if (!muted && !levels.master) {
      levels.master = 70;
      apply();
    }
    unmute.hidden = !muted;
  });
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.gain;
    if (!Object.hasOwn(rows, k)) return;
    const off = !levels.master;
    levels[k] = e.target.valueAsNumber;
    apply();
    if (k === 'master') {
      if (!levels.master) audio.setMuted(true);
      else if (off) audio.setMuted(false);
    }
  });
  const outside = (e) => {
    if (!el.hidden && !el.contains(e.target) && !button.contains(e.target) && !sound.contains(e.target)) set(false);
  };
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('focusin', outside, true);
  window.addEventListener(
    'keydown',
    (e) => {
      if (el.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        set(false, true);
      } else if (e.key.toLowerCase() === 'u') set(false);
      else if (
        el.contains(e.target) &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)
      )
        e.stopImmediatePropagation();
    },
    true,
  );
  matchMedia('(max-width:720px)').addEventListener('change', () => set(false));
  update();
}
