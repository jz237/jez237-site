// The lesson: five short prompts in the first battle. Each waits for the player to do the thing, and none gets in the way.
import { h, say, flash } from './dom.js';
import { vellum } from './ink.js';
import { set } from './store.js';

/** onDone is called once, when the lesson has been given or waved away, and never needs to come back in this voyage. */
export function createTutorial({ audio, onDone }) {
  const n = h('span', { class: 'tn', 'aria-hidden': 'true' }), text = h('p'), next = h('button', { type: 'button', class: 'press small', onclick: (e) => { if (e.detail) next.blur(); if (step?.ok) advance(); } }, h('span', null, 'Go on')), skip = h('button', { type: 'button', class: 'press small quiet', onclick: () => finish() }, h('span', null, 'Skip the lesson'));
  const el = h('aside', { class: 'lesson', hidden: true, 'aria-label': 'Lesson' }, h('div', { class: 'lessonin' }, text, h('div', { class: 'row' }, n, next, skip))); vellum(el, { corners: false, rough: 2.600, bleed: 8, seed: 71 });
  let B = null, sim = null, step = null, done = false, last = null, ringing = false, barNo = null, moving = 0; const seen = new Set();
  /** The same thing said for whatever is in the player's hands. */
  const by = (mouse, touch, keys, pad) => ({ touch, keys, pad }[document.documentElement.dataset.input] || mouse);
  const threat = () => (sim && sim.harm.length ? sim.harm.find((x) => x.source === 'ring') || sim.harm[0] : null);
  const beat = (x) => Math.min(4, Math.floor(x.bt / 60) + 1);
  // Each step: what it says, what it points at, and what moves it on.
  const STEPS = {
    toll: { say: () => `The folded paper things are the Mute. They have quieted this star, and you have come to wake it. This strip is your next four seconds. ${by('Click beat 2 and choose Toll, the big bell.', 'Tap beat 2 and choose Toll, the big bell.', 'Press 2 for beat 2, then T for a toll, the big bell.', 'Press right for beat 2, then X for a toll, the big bell.')}`, point: () => B.staff.point(1), on: (w) => w === 'toll', already: () => last?.slots.some((q) => q?.type === 'toll'), then: 'look' },
    look: { say: () => `Everything in the sky now shows what will happen, exactly. ${by('Slide the marker under the staff to look ahead.', 'Slide the marker under the staff to look ahead.', 'Hold the full stop key to look ahead, and the comma to come back.', 'Press the right shoulder button to look ahead, and the left to come back.')}`, point: () => B.staff.pointRuler(true), on: (w, t) => w === 'scrub' && t > by(100, 100, 100, 40), wait: 900, then: 'ring' },
    ring: { say: () => `${sim?.summary?.bestChord > 1 ? 'Your ring and the ring from a grey stone reach one of them together. That is a dyad, and it hits harder.' : 'The grey stones ring when your ring touches them. Two rings landing together hit harder: that is a dyad.'} ${by('Now press Ring.', 'Now press Ring.', 'Now press Enter to ring.', 'Now press A to ring.')}`, point: () => B.staff.pointRing(true), on: (w) => w === 'ring' },
    steer: {
      say: () => { const t = threat(), go = by('Drag the ship', 'Drag the ship', 'Hold W, A, S or D to steer', 'Push the left stick to steer'); step.threat = !!t;
        if (t?.source === 'ring') return `That red ring reaches you on beat ${beat(t)} and costs ${t.dmg} hull. Silence cannot pass a world. ${go} into the shade behind the planet, until the red mark is gone.`; if (t) return `Something will hurt you on beat ${beat(t)}: look for the red. ${go} out of its way, until the red mark is gone.`;
        return `${by('Now drag the ship to steer it, or use W A S D.', 'Now drag the ship to steer it.', 'Now steer with W, A, S and D.', 'Now steer with the left stick.')} The gold line is just where it will go. Keep clear of anything red.`; },
      hint: 'helm', on: (w) => w === 'steer' && (!step.threat || !sim?.summary.taken), wait: 900, then: 'win' },
    win: { say: () => 'Beats you leave empty give you breath back. Rings that reach the star wake it: fill its circle, or unfold every Mute, and you win. Ring when you are ready.', on: (w) => w === 'ring', then: 'steer' },
  };
  function show(k) {
    clearTimeout(moving); unpoint(); if (!k || seen.has(k)) { step = null; if (seen.size >= 5) finish(); else el.hidden = true; return; } step = STEPS[k]; step.key = k; seen.add(k);
    n.textContent = `${seen.size} of 5`; text.textContent = step.say(); next.hidden = !step.ok; el.hidden = false; flash(el, 'in', 600); step.point?.(); B.insets?.(); say(`Lesson, ${seen.size} of 5. ${text.textContent}`); audio.ui('page');
    if (step.already?.()) moving = setTimeout(advance, 700);
  }
  function unpoint() { B?.staff.point(-1); B?.staff.pointRing(false); B?.staff.pointRuler(false); }
  function advance() { if (!done && step) show(step.then && !(step.key === 'win') ? step.then : null); }
  function finish() { if (done) return; done = true; clearTimeout(moving); unpoint(); step = null; el.classList.add('out'); setTimeout(() => { el.hidden = true; el.remove(); B?.insets?.(); }, 400); set('taught', true); onDone?.(); }
  /** Pick up wherever the battle is: the first bar teaches ringing, and steering waits until there is something to steer clear of. */
  function open() {
    if (done || !B) return; ringing = false; if (barNo === 0) { moving = setTimeout(() => { if (!done && !step && !ringing) show(['toll', 'look', 'ring'].find((k) => !seen.has(k))); }, 900); return; }
    for (const k of ['toll', 'look', 'ring']) seen.add(k); if (barNo > 4) return finish(); show(!seen.has('steer') && (threat() || seen.has('win')) ? 'steer' : !seen.has('win') ? 'win' : null);
  }
  return {
    el, get hint() { return step?.hint && !done ? step.hint : null; }, get step() { return step ? step.key : null; }, get done() { return done; }, finish,
    begin(b) { B = b; b.el.querySelector('.above').append(el); if (barNo != null) open(); },
    /** The controller reports each new bar and each thing the player does. */
    bar(k) { barNo = k; open(); },
    did(what, a) {
      if (done) return; if (what === 'ring') { ringing = true; clearTimeout(moving); unpoint(); el.hidden = true; step = null; if (seen.size >= 5) finish(); return; }
      if (!step || !step.on(what, a)) return; const at = step; clearTimeout(moving); moving = setTimeout(() => { if (step === at && !ringing) advance(); }, step.wait || 350);
    },
    changed(p, s) { last = p; sim = s; },
    /** Other hands, other words. */
    refresh() { if (step && !done) text.textContent = step.say(); },
    /** The battle is over, so there is nothing left to teach in it. */
    over() { if (!done && seen.size >= 3) finish(); }, end() { clearTimeout(moving); unpoint(); el.remove(); },
  };
}
