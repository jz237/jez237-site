// The staff: four beats on a strip of vellum, where the whole game is written.
import { icon, vellum, sealSvg, clef } from './ink.js';
import { h, clear, flash, clamp, cap, $$ } from './dom.js';
import { validatePlan, slotCost, chordName, TOLL_POWER, LANCE_POWER, CHIME_BARS, BELL_RULES } from './sim.js';

export const SOUNDS = [
  { type: 'toll', name: 'Toll', key: 'T' }, { type: 'lance', name: 'Lance', key: 'L' }, { type: 'chime', name: 'Chime', key: 'C' }, { type: 'rest', name: 'Rest', key: 'R' },
];
/** What a sound does on the bell that is being sailed, in one line. */
export function soundTip(type, state) {
  const rules = BELL_RULES?.[state?.loadout?.bell] || BELL_RULES?.bellwether || {}, far = BELL_RULES?.bellwether?.tollR || 0;
  if (type === 'toll') return `Ring the great bell. A ${rules.tollR < far ? 'shorter' : 'wide'} ring, power ${Math.max(1, TOLL_POWER + (rules.toll || 0))}.`;
  if (type === 'lance') return `A struck string. A straight line, power ${LANCE_POWER + (rules.lance || 0)}.`;
  if (type === 'chime') return `Hang a small bell in the sky. ${rules.hang ? 'It rings as it is hung, and answers' : 'It answers'} any ring for ${CHIME_BARS} bars.`;
  return 'Breathe in. Gives 1 breath back.';
}
const nameOf = (a) => (a ? SOUNDS.find((s) => s.type === a.type).name : 'Rest');
const pct = (t) => (t / 240) * 100;

/** cb: {select(i), choose(i,type), move(from,to), scrub(tick|null), ring(), skip(), undo(), clear(), suggest(), repeat(), speed(), hover(id), listen(), ui(name,o)} */
export function createStaff(cb) {
  let M = null, picker = null, pickAt = -1, drag = null;
  const beats = [0, 1, 2, 3].map((i) => {
    const note = h('span', { class: 'note' }), opens = h('span', { class: 'opens', 'aria-hidden': 'true' }, 'opens'), cost = h('span', { class: 'cost' }), after = h('span', { class: 'after' });
    const b = h('button', { class: 'beat', type: 'button', 'data-beat': i, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, h('span', { class: 'num', 'aria-hidden': 'true' }, String(i + 1)), note, opens, cost, after);
    b.addEventListener('pointerdown', (e) => downBeat(e, i));
    b.addEventListener('click', (e) => { if (b._dragged) { b._dragged = false; return; } if (e.detail) b.blur(); toggle(i, !e.detail); });
    b.addEventListener('keydown', (e) => {
      const a = M?.plan.slots[i]; if (a && a.type !== 'toll') return;           // the arrows are aiming it
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); const j = (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4; beats[j].b.focus(); cb.select(j); }
    });
    return { b, note, cost, after };
  });
  const threats = h('div', { class: 'row threats' }), lands = h('div', { class: 'row lands' });
  const lines = h('div', { class: 'lines', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(() => h('i')), [0, 1, 2, 3, 4].map((i) => h('b', { style: { left: i * 25 + '%' } })));
  const head = h('div', { class: 'playhead', 'aria-hidden': 'true' });
  const range = h('input', { type: 'range', class: 'scrub', min: 0, max: 240, step: 1, value: 0, 'aria-label': 'Look ahead through the bar' });
  range.addEventListener('input', () => { cb.scrub(+range.value); cb.ui('scrub', { at: range.value / 240 }); });
  range.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); cb.ring(); } else if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') e.stopPropagation(); });
  range.addEventListener('pointerup', () => range.blur());
  const ruler = h('div', { class: 'ruler' }, h('div', { class: 'ticks', 'aria-hidden': 'true' }), range);
  const grid = h('div', { class: 'grid' }, threats, h('div', { class: 'measure' }, lines, beats.map((x) => x.b)), lands, ruler, head);
  const hull = h('div', { class: 'vital hull', role: 'img' }), breath = h('div', { class: 'vital breath', role: 'img' });
  const vitals = h('div', { class: 'vitals' }, hull, breath);
  const summary = h('p', { class: 'summary' });
  const tool = (name, label, key, fn) => h('button', { class: 'tool ' + name, type: 'button', 'aria-label': label, title: key ? `${label} (${key})` : label, onclick: (e) => { if (e.detail) e.currentTarget.blur(); fn(); }, html: icon(name) + `<span>${label}</span>` });
  const T = { undo: tool('undo', 'Undo', 'Z', () => cb.undo()), clear: tool('clear', 'Clear', 'X', () => cb.clear()), repeat: tool('repeat', 'Again', 'Y', () => cb.repeat()), suggest: tool('suggest', 'Suggest', 'H', () => cb.suggest()) };
  const speed = h('button', { class: 'tool speed', type: 'button', title: 'Speed (F)', onclick: (e) => { if (e.detail) speed.blur(); cb.speed(); } });
  const tools = h('div', { class: 'tools' }, T.suggest, T.undo, T.repeat, T.clear, speed);
  const ringWord = h('span', { class: 'ringword' }, 'Ring');
  const ring = h('button', { class: 'ringer', type: 'button', html: sealSvg() }, ringWord);
  ring.addEventListener('click', (e) => { if (e.detail) ring.blur(); if (M?.playing) cb.skip(); else cb.ring(); });
  const now = h('button', { class: 'nowtag', type: 'button', hidden: true, onclick: (e) => { if (e.detail) now.blur(); cb.scrub(null); }, html: icon('now') + '<span>Back to now</span>' });
  const sheet = h('div', { class: 'staffsheet' }, vitals, h('div', { class: 'clefbox', html: clef() }), grid, tools);
  const above = h('div', { class: 'above' }, summary, now), el = h('section', { class: 'staff', 'aria-label': 'Your bar' }, above, sheet, ring);
  vellum(sheet, { corners: false, bleed: 9, rough: 3.400, rule: true, seed: 41 });

  // ---- moving a note along the staff, or flicking it off the page
  function downBeat(e, i) {
    if (!M || M.playing || M.locked || !M.plan.slots[i] || e.button > 0) return;
    drag = { i, x: e.clientX, y: e.clientY, on: false, id: e.pointerId, ghost: null };
    const mv = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) > 9) { drag.on = true; close(); drag.ghost = h('div', { class: 'dragnote', html: icon(M.plan.slots[i].type) }); document.body.append(drag.ghost); beats[i].b.classList.add('lifted'); cb.ui('ink'); }
      if (drag.on) { drag.ghost.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`; const j = under(ev); beats.forEach((q, k) => q.b.classList.toggle('drop', k === j && k !== i)); drag.ghost.classList.toggle('off', j < 0); }
    };
    const up = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      const d = drag; drag = null; beats.forEach((q) => q.b.classList.remove('drop', 'lifted'));
      if (d.on) { d.ghost.remove(); beats[i].b._dragged = true; setTimeout(() => { beats[i].b._dragged = false; }, 60); if (ev.type === 'pointerup') { const j = under(ev); if (j < 0) cb.choose(i, 'rest'); else if (j !== i) cb.move(i, j); } }
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function under(e) { for (let i = 0; i < 4; i++) { const r = beats[i].b.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX < r.right && e.clientY > r.top - 34 && e.clientY < r.bottom + 34) return i; } return -1; }

  // ---- the picker
  function toggle(i, focus = false) { if (!M || M.playing || M.locked) return; if (pickAt === i) { close(); return; } cb.select(i); open(i, focus); }
  function open(i, focus = false) {
    close(true); if (!M || M.playing) return; pickAt = i;
    const cur = M.plan.slots[i];
    const opts = SOUNDS.map((s) => {
      const p = { move: M.plan.move, slots: M.plan.slots.slice() }; p.slots[i] = s.type === 'rest' ? null : s.type === 'toll' ? { type: 'toll' } : s.type === 'lance' ? { type: 'lance', angle: 0 } : { type: 'chime', x: 0, z: 0 };
      const v = validatePlan(M.state, p), no = v.bad.includes(i), c = slotCost(M.state, p, i), on = (cur ? cur.type : 'rest') === s.type;
      return h('button', { class: `sound ${s.type}${on ? ' on' : ''}`, type: 'button', role: 'menuitemradio', 'aria-checked': on, 'aria-disabled': no, title: soundTip(s.type, M.state), onclick: (e) => { e.stopPropagation(); if (no) { flash(e.currentTarget, 'shake'); cb.ui('no'); cb.note?.(`${s.name} needs ${c} breath here.`); return; } close(); cb.choose(i, s.type); if (!e.detail) beats[i].b.focus({ preventScroll: true }); }, html: icon(s.type) },
        h('span', { class: 'sname' }, s.name), h('span', { class: 'scost' }, s.type === 'rest' ? h('em', null, '+1') : h('em', null, c ? String(c) : 'free'), h('span', { html: icon('drop') })), h('kbd', null, s.key));
    });
    picker = h('div', { class: 'picker', role: 'menu', 'aria-label': `Beat ${i + 1}` }, opts); vellum(picker, { corners: false, rule: false, bleed: 7, rough: 2.500, seed: 90 + i });
    picker.addEventListener('keydown', (e) => {
      const k = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); opts[(k + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 3)) % 4].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); beats[i].b.focus(); } else if (e.key === 'Enter') e.stopPropagation();
    });
    el.append(picker); beats[i].b.setAttribute('aria-expanded', 'true'); place(); cb.ui('page');
    if (focus) (opts.find((o) => o.classList.contains('on')) || opts[0]).focus();
  }
  function place() {
    if (!picker) return; const a = el.getBoundingClientRect(), b = beats[pickAt].b.getBoundingClientRect(), w = picker.offsetWidth, x = clamp(b.left + b.width / 2 - w / 2, 12, innerWidth - w - 12);
    picker.style.left = x - a.left + 'px'; picker.style.bottom = a.bottom - b.top + 12 + 'px'; picker.style.setProperty('--at', b.left + b.width / 2 - x + 'px');
  }
  function close(silent) { if (!picker) return; const p = picker; picker = null; if (pickAt >= 0) beats[pickAt].b.setAttribute('aria-expanded', 'false'); pickAt = -1; if (silent) p.remove(); else { p.classList.add('gone'); setTimeout(() => p.remove(), 160); } }

  // ---- drawing the model
  const pips = (n, max, kind, lose = 0, gain = 0) => { let s = ''; for (let i = 0; i < max; i++) s += `<i class="${i < n - lose ? 'full' : i < n ? 'going' : i < n + gain ? 'coming' : 'empty'}">${icon(kind)}</i>`; return s; };
  let vitalKey = '';
  function drawVitals(sh, lose, end) {
    const key = [sh.hull, sh.hullMax, sh.breath, sh.breathMax, lose, end].join(); if (key === vitalKey) return; vitalKey = key;
    hull.innerHTML = `<b>Hull</b><em>${sh.hull}<small> of ${sh.hullMax}</small></em><span class="pips">${pips(sh.hull, sh.hullMax, 'hull', Math.min(lose, sh.hull))}</span>`; hull.setAttribute('aria-label', `Hull ${sh.hull} of ${sh.hullMax}`); hull.classList.toggle('low', sh.hull <= 3);
    breath.innerHTML = `<b>Breath</b><em>${sh.breath}<small> of ${sh.breathMax}</small></em><span class="pips">${pips(sh.breath, sh.breathMax, 'drop')}</span>`; breath.setAttribute('aria-label', `Breath ${sh.breath} of ${sh.breathMax}`);
  }
  function mark(cls, at, html, label, extra) { return h('span', { class: 'mark ' + cls, style: { left: clamp(at, .8, 99) + '%' }, title: label, html, ...extra }); }

  function render(m) {
    M = m; const { state, plan, sim, playing } = m, v = m.valid || validatePlan(state, plan);
    el.classList.toggle('playing', !!playing); el.classList.toggle('locked', !!m.locked); el.classList.toggle('looking', m.scrub != null && !playing);
    if (pickAt >= 0 && m.selected !== pickAt) close();
    const boss = state.mutes.find((q) => q.boss && q.hp > 0), wide = new Set(boss ? boss.parts.filter((p) => p.hp > 0).flatMap((p) => p.beats || []) : []);
    for (let i = 0; i < 4; i++) {
      const a = plan.slots[i], q = beats[i], bad = v.bad.includes(i), t = a ? a.type : 'rest', key = t + bad + (m.selected === i) + v.costs[i] + '|' + v.breath[i] + state.ship.breathMax + wide.has(i);
      if (q.key !== key) {
        if (q.type !== undefined && q.type !== t) flash(q.b, 'inked', 420);
        q.key = key; q.type = t; q.b.className = `beat ${t}${bad ? ' bad' : ''}${m.selected === i ? ' sel' : ''}${wide.has(i) ? ' open' : ''}`; q.note.innerHTML = icon(t);
        q.cost.innerHTML = a ? (v.costs[i] ? `<em>${v.costs[i]}</em>${icon('drop')}` : '<em>free</em>') : `<em>+1</em>${icon('drop')}`;
        q.after.innerHTML = Array.from({ length: state.ship.breathMax }, (_, k) => `<i class="${k < v.breath[i] ? 'full' : ''}"></i>`).join('');
        q.b.setAttribute('aria-label', `Beat ${i + 1}: ${nameOf(a)}${bad ? ', not enough breath' : ''}. Breath after: ${v.breath[i]}.${wide.has(i) ? ` ${boss.name} opens here.` : ''}`);
      }
    }
    const sum = sim && sim.summary; drawVitals(state.ship, sum && !playing ? sum.taken : 0, sum ? sum.breathEnd : 0);
    if (!playing) drawMarks(m);
    T.undo.disabled = !m.canUndo || playing || m.locked; T.clear.disabled = playing || m.locked || (!plan.slots.some(Boolean) && !plan.move.x && !plan.move.z);
    T.repeat.disabled = !m.last || playing || m.locked; T.suggest.disabled = playing || m.locked; T.suggest.classList.toggle('busy', !!m.thinking);
    speed.innerHTML = `${icon('skip')}<span>${m.speed}× speed</span>`; speed.setAttribute('aria-label', `Speed ${m.speed} times`);
    ring.classList.toggle('no', !v.ok); ring.classList.toggle('playing', !!playing); ringWord.textContent = playing ? 'Skip' : 'Ring';
    ring.setAttribute('aria-label', playing ? 'Skip to the end of the bar' : v.ok ? 'Ring: play this bar' : 'Ring. ' + v.reasons[0]); ring.disabled = !!m.locked && !playing;
    now.hidden = playing || m.scrub == null;
    setHead(playing ? state.barTick : m.scrub);
  }
  let markKey = null;
  // The width of the staff, kept up to date from outside: asking for it here would lay the page out again on every step of a drag.
  let roomy = 0; new ResizeObserver((q) => { const w = q[0].contentRect.width; if (Math.abs(w - roomy) > 2) { roomy = w; markKey = null; } }).observe(lands);
  function drawMarks(m) {
    const { state, sim } = m; if (markKey === sim && sim) return; markKey = sim;
    clear(threats); clear(lands); const by = {};
    for (const q of state.mutes) if (q.hp > 0 && q.intent) for (const a of q.intent.acts || []) { const k = a.beat + a.kind + (a.unlessHeld ? 'u' : ''); (by[k] ||= { a, ids: [], names: [] }).ids.push(q.id); by[k].names.push(q.name || q.type); }
    const slotN = {}, placed = [];
    for (const k in by) {
      const { a, ids, names } = by[k], n = slotN[a.beat] = (slotN[a.beat] || 0) + 1;
      const at = pct(a.beat * 60) + 1.7 + (n - 1) * 5.6, e = mark(`threat ${a.kind}${a.unlessHeld ? ' maybe' : ''}`, at, icon(a.kind) + (ids.length > 1 ? `<em>${ids.length}</em>` : ''), `${names.join(', ')}: ${a.kind === 'ring' ? 'a ring of silence' : 'a piercing line'} on beat ${a.beat + 1}${a.unlessHeld ? ', unless you rest then' : ''}`);
      e.addEventListener('pointerenter', () => cb.hover(ids[0])); e.addEventListener('pointerleave', () => cb.hover(null)); threats.append(e); placed.push({ at, e, kind: a.kind });
    }
    if (!sim) return;
    // Signs that are not on any Mute's own card of beats: a comet entering, a Snuffer reaching the star, an Eavesdrop leaping.
    const later = []; for (const e of sim.events) {
      const who = e.id && [...state.mutes, ...state.arrivals].find((q) => q.id === e.id), snuffs = e.t === 'snuff' && who?.type === 'snuffer'; if (e.t !== 'comet' && e.t !== 'leap' && !snuffs) continue;
      if (e.t === 'leap' && later.some((q) => q.kind === 'leap' && Math.abs(q.t - e.bt) < 14)) continue;
      later.push(e.t === 'comet' ? { t: e.bt0 ?? e.bt, kind: 'comet', icon: 'sky-comet', says: 'The comet enters here' } : snuffs ? { t: e.bt, kind: 'snuff', icon: 'snuff', id: e.id, says: `A Snuffer reaches the star, and pinches out ${e.lost}` } : { t: e.bt, kind: 'leap', icon: 'listen', id: e.id, says: `${who?.elite ? who.name : 'An Eavesdrop'} hears you, and leaps` });
    }
    for (const x of later) {
      let at = clamp(pct(x.t), .8, 95); for (let k = 0; k < 3; k++) for (const q of placed) if (Math.abs(q.at - at) < 5.2) at = q.at + 5.4;
      const e = mark(`threat ${x.kind}`, Math.min(96, at), icon(x.icon), x.says); if (x.id) { e.addEventListener('pointerenter', () => cb.hover(x.id)); e.addEventListener('pointerleave', () => cb.hover(null)); } threats.append(e); placed.push({ at, e, kind: x.kind });
    }
    for (const x of merge(sim.harm.map((e) => ({ t: e.bt, n: e.dmg, s: e.source })))) { const at = Math.max(3.5, Math.min(96, pct(x.t))); for (const q of placed) if (Math.abs(q.at + 1.6 - at) < 6.5) q.e.style.display = 'none'; threats.append(mark('harm', at, `${icon(x.s === 'line' || x.s === 'ring' ? x.s : x.s === 'comet' ? 'sky-comet' : 'crack')}<em>−${x.n}</em>`, `You lose ${x.n} hull${x.s === 'comet' ? ' to the comet' : ''}`)); }
    const hits = merge(sim.hits.filter((e) => e.dmg > 0 && !e.shut).map((e) => ({ t: e.bt, n: e.dmg, chord: e.chord || 1, kill: e.hp <= 0 ? 1 : 0, nova: e.how === 'nova' })), 9);
    // A chord is named on whichever side of its dot has room; the dot itself stays at its true moment.
    const wide = roomy || lands.clientWidth || 540, X = (x) => pct(x.t) / 100 * wide; let taken = -20, at = '';
    const side = (x, i) => { const need = chordName(x.chord).length * (innerWidth < 760 ? 6.8 : 7.6) + 20, me = X(x), from = Math.max(taken, i ? X(hits[i - 1]) + 9 : -20), to = i < hits.length - 1 ? X(hits[i + 1]) - 9 : wide + 14; taken = me + 9; if (to - me >= need) { taken = me + need; return 'rt'; } return me - from >= need ? 'lf' : ''; };
    hits.forEach((x, i) => lands.append(mark(`land c${Math.min(5, x.chord)}${x.kill ? ' kill' : ''}`, pct(x.t), `<i></i>${x.chord > 1 && (at = side(x, i)) ? `<em class="${at}">${chordName(x.chord)}</em>` : ''}`, `${x.chord > 1 ? cap(chordName(x.chord)) + ': ' : ''}${x.n} damage${x.kill ? `, ${x.kill} stilled` : ''}`)));
    for (const x of merge(sim.events.filter((e) => e.t === 'kindle').map((e) => ({ t: e.bt, n: 1 })), 7)) lands.append(mark('kin', pct(x.t), icon('star'), 'The star kindles'));
    for (const x of merge(sim.events.filter((e) => e.t === 'snuff').map((e) => ({ t: e.bt, n: e.lost || 2, s: state.mutes.some((q) => q.id === e.id && q.type === 'snuffer') })), 26)) lands.append(mark('kin cooled', pct(x.t), `${icon('star')}<em>−${x.n}</em>`, x.s ? `A Snuffer pinches out ${x.n}` : `A ring of silence cools the star by ${x.n}`));
  }
  function merge(list, gap = 10) { const o = []; for (const e of list.sort((a, b) => a.t - b.t)) { const l = o[o.length - 1]; if (l && e.t - l.t0 <= gap && !(l.chord > 1 && e.chord <= 1)) { l.n += e.n; if (e.chord > (l.chord || 1)) l.chord = e.chord; l.kill = (l.kill || 0) + (e.kill || 0); } else o.push({ ...e, t0: e.t }); } return o; }
  let headAt = -1;
  function setHead(t) { const x = t == null ? 0 : t; if (x === headAt) return; headAt = x; head.style.left = pct(x) + '%'; head.classList.toggle('on', t != null && t > 0); if (document.activeElement !== range || +range.value !== Math.round(x)) range.value = Math.round(x); range.setAttribute('aria-valuetext', t ? `Beat ${Math.min(4, Math.floor(t / 60) + 1)}, ${Math.round(t % 60 / 6)} tenths` : 'Now'); }

  return {
    el, sheet, ring, above, sentence: summary, beats: beats.map((b) => b.b), range, tools: T, render, setHead, open, close, place, get openAt() { return pickAt; }, get dragging() { return !!drag?.on; },
    vitals(sh) { drawVitals(sh, 0, 0); },
    summary(html, cls = '') { if (summary._h !== html) { summary._h = html; summary.innerHTML = html ? `<span class="sayback">${html}</span>` : ''; summary._long = summary.textContent.length > 84; } summary.className = `summary ${cls}${summary._long ? ' long' : ''}`; },
    swing(hard) { flash(ring, hard ? 'swing' : 'nudge', hard ? 1500 : 500); },
    /** A big chord is written across the bar where it fell. */
    stamp(bt, text, cls = '') {
      const e = h('span', { class: 'stamp ' + cls, style: { left: clamp(pct(bt), 14, 86) + '%' }, 'aria-hidden': 'true' }, text); $$('.stamp', grid).forEach((q) => q.remove()); grid.append(e);
      const b = grid.getBoundingClientRect(), w = e.offsetWidth * .56 + 6, x = b.left + clamp(pct(bt), 14, 86) / 100 * b.width; e.style.left = clamp(x, w, innerWidth - w) - b.left + 'px';      // however long the word, all of it is on the page
      setTimeout(() => e.remove(), 1500); },
    beatFlash(i) { flash(beats[i]?.b, 'struck', 700); },
    landed(bt, chord, kill) { const s = lands.querySelectorAll('.land'); for (const e of s) if (Math.abs(parseFloat(e.style.left) - pct(bt)) < 2.500) flash(e, 'lit', 600); },
    hurt() { flash(hull, 'hurt', 700); flash(sheet, 'jolt', 420); },
    refuse() { flash(ring, 'shake', 420); beats.forEach((q) => { if (q.b.classList.contains('bad')) flash(q.b, 'shake', 420); }); },
    point(i) { beats.forEach((q, k) => q.b.classList.toggle('point', k === i)); }, pointRing(on) { ring.classList.toggle('point', !!on); }, pointRuler(on) { ruler.classList.toggle('point', !!on); },
  };
}
