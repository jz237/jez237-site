import { PI, V, format } from './math.js';
import { chip } from './inclusion.js';
import { cell } from './slices.js';
import { names } from './harmonics.js';
const $ = (id) => document.getElementById(id);
const letters = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const places = [
  ['stone', 'The museum inside the stone', 'Release a speck of brass into a dark vein of limestone.'],
  ['lift', 'The fourth-dimensional elevator', 'Turn a meridian dial. Stop between three rooms.'],
  ['tide', 'The inverted ocean', 'Wind the pool toward its reflection and walk between them.'],
  ['screw', 'The impossible screw', 'Try two sockets with a single, unchanging thread.'],
  ['library', 'The infinite library', 'Take a volume from the shelves. Step into the page.'],
  ['music', 'The architecture of sound', 'Find the four notes that open a hidden court.'],
  ['trail', 'The Wet Trail', 'Lift a brass ball from the pool. Follow its wet track onto the ceiling.'],
  ['garden', 'Court of four waters', 'Tap the four crystal springs to play the chord again.'],
];
const symbols = [
  'M10 19 32 7l21 10 4 27-25 13L8 44Z M10 19l22 11 21-13M32 30v27M16 22l15-8 15 7M14 39l14 8M19 31l9 5v8l-9-5ZM37 32l14-8v9L37 41ZM37 46l14-8',
  'M8 43l24 13 24-13-24-13ZM8 32l24 13 24-13-24-13ZM8 21l24 13 24-13L32 8ZM32 34v22M8 21v22M56 21v22M20 15l24 13M44 15 20 28',
  'M5 19q9-5 18 0t18 0 18 0M5 25q9-5 18 0t18 0 18 0M5 39q9 5 18 0t18 0 18 0M5 45q9 5 18 0t18 0 18 0M31 7v8m0 34v8M31 28a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z',
  'M21 19a12 4 0 1 0 22 0 12 4 0 1 0-22 0ZM21 19v26q10 9 22 0V19M21 26q12 2 22-5M21 32q12 2 22-5M21 38q12 2 22-5M21 44q12 2 22-5M12 36a23 23 0 0 1 35-24l-6 1m6-1-1-6M52 28a23 23 0 0 1-35 24l6-1m-6 1 1 6',
  'M5 14q14-2 27 6 13-8 27-6v35q-14-2-27 5-13-7-27-5ZM32 20v34M10 20q9-1 17 4M10 25q9-1 17 4M10 30q9-1 17 4M10 35q9-1 17 4M38 44V25l15-4v19ZM42 38v-9l7-2v9Z',
  'M6 51h52M10 51V26a4 4 0 0 1 8 0v25m4 0V17a4 4 0 0 1 8 0v34m4 0V31a4 4 0 0 1 8 0v20m4 0V21a4 4 0 0 1 8 0v30M6 41h52M8 55h48',
  'M8 49h43M9 42h26a11 11 0 1 0 0-22h-8M7 54h41M17 27a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM15 30q-4 2-4 6M35 8q-10 12 0 12t0-12ZM48 15q14 9 6 23',
];
const entry = (key) => places.find((x) => x[0] === key);
const number = (key) => places.findIndex((x) => key === x[0]);
const b = (id, label, opts = '') => '<button type="button" id="' + id + '" ' + opts + '>' + label + '</button>';
const slider = (id, label, max, step) =>
  '<label class="drive"><span>' +
  label +
  '</span><input id="' +
  id +
  '" aria-label="' +
  label +
  '" type="range" min="0" max="' +
  max +
  '" step="' +
  step +
  '"><output id="' +
  id +
  'Read"></output></label>';
const status = () => '<div class="clue" id="tip"></div>';
const row = (...items) => '<div class="toolRow">' + items.join('') + '</div>';
const set = (id, label) => {
  const o = $(id);
  if (o && o.textContent !== label) o.textContent = label;
};
const show = (id, on) => {
  if ($(id)) $(id).hidden = !on;
};
function read(id, n, description) {
  const el = $(id);
  if (!el.matches(':active')) el.value = String(n);
  el.setAttribute('aria-valuetext', description);
  set(id + 'Read', description);
}
function drive(key) {
  switch (key) {
    case 'trail':
      return (
        row(b('trailRide', 'Lift & follow'), b('trailAction', 'Lift only')) +
        row(b('trailFind', 'Find ball'), b('trailBank', 'Poolside'), b('trailClear', 'Reset')) +
        status()
      );
    case 'stone':
      return (
        slider('glassPower', 'Lens', 1, 0.001) +
        row(b('seed', 'Drop in stone'), b('poolView', 'See the pool')) +
        status()
      );
    case 'lift':
      return (
        slider('sectionW', 'W', 3, 0.001) +
        row(b('turn1', 'Machine'), b('turn2', 'Library'), b('turn3', 'Organ')) +
        row(b('passLift', 'Walk in'), b('centreLift', 'Centre'), b('atDial', 'Dial')) +
        status()
      );
    case 'tide':
      return (
        slider('tideTurn', 'Tide', 1, 0.001) +
        row(b('wind', 'Wind up'), b('under', 'Between'), b('disturb', 'Ripple')) +
        status()
      );
    case 'screw':
      return (
        slider('xw', 'XW', 180, 0.1) +
        row(b('flip', 'Turn 180°'), b('leftTap', 'Try L'), b('rightTap', 'Try R')) +
        row(b('unscrew', 'Withdraw'), b('resetTap', 'Reset'), b('elevator', 'Lift')) +
        status()
      );
    case 'library':
      return (
        row(b('openPage', 'Open'), b('walkPage', 'Enlarge'), b('pullBook', 'Next book')) +
        row(b('reader', 'Read'), b('elevator', 'Lift')) +
        status()
      );
    case 'music':
      return (
        '<div id="glassKeys">' +
        names
          .map((name, i) =>
            b(
              'pipe' + i,
              '<b>' + name + '</b><span>' + (i % 2 ? '·' : '◆') + '</span>',
              'aria-label="Play ' + name + '"'
            )
          )
          .join('') +
        '</div>' +
        row(b('listen', 'Listen'), b('silence', 'Reset'), b('walkChord', 'Cross'), b('elevator', 'Lift')) +
        status()
      );
    case 'garden':
      return row(b('reprise', 'Play the springs'), b('walkEcho', 'Walk back')) + status();
  }
}
export class FieldGuide {
  constructor(ui, action) {
    this.ui = ui;
    this.a = ui.a;
    this.action = action;
    this.folded = false;
    this.current = '';
    this.entry = new URLSearchParams(location.search).get('discover') === 'trail';
    if (this.entry) {
      const copy = [
        ['.overline', '<span class="dash"></span>The Fourth Dimension'],
        ['h1', 'The Wet<br>Trail'],
        ['.length', '<span>Discovery VII</span><b>◆</b><span>Follow the ball</span>'],
        ['#discover', '<svg><use href="#play"/></svg>Go to the ten-minute film <b aria-hidden="true">→</b>'],
        ['.take-note span', 'Take control at any moment'],
      ];
      this.original = copy.map(([selector, text]) => {
        const element = document.querySelector('#cover ' + selector);
        const original = element.innerHTML;
        element.innerHTML = text;
        return [element, original];
      });
      this.pageTitle = document.title;
      document.title = 'The Wet Trail · The Fourth Dimension';
      $('discover').removeAttribute('aria-haspopup');
      document.body.classList.add('trail-entry');
    }
    $('visits').innerHTML = places
      .slice(0, 7)
      .map(
        ([k, n, t], i) =>
          '<button id="to-' +
          k +
          '" data-visit="' +
          k +
          '"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="' +
          symbols[i] +
          '"/></svg><i>' +
          letters[i] +
          '</i><strong>' +
          n +
          '</strong><small>' +
          t +
          '</small></button>'
      )
      .join('');
    for (const el of $('visits').children) action(el, () => this.choose(el.dataset.visit));
    for (const id of ['discover', 'discoverToggle', 'nextRoom'])
      action($(id), () => (this.entry && id === 'discover' ? this.a.home() : this.index()));
    action($('indexClose'), () => this.close());
    // A compatibility click after pointerup can be retargeted to the
    // just-opened backdrop. Only a press *begun* on that backdrop dismisses.
    let down = null;
    const panel = $('discoveries');
    panel.addEventListener('pointerdown', (e) => {
      down = e.target === panel ? e.pointerId : null;
    });
    panel.addEventListener('pointerup', (e) => {
      if (e.target === panel && e.pointerId === down) this.close();
      down = null;
    });
    panel.addEventListener('pointercancel', () => {
      down = null;
    });
    action($('foldTools'), () => this.expand(this.folded));
    action($('operate'), () => this.a.wing.operate(this.a.wing.nearest));
  }
  restore() {
    if (!this.entry) return;
    document.title = this.pageTitle;
    for (const [element, original] of this.original) element.innerHTML = original;
    $('discover').setAttribute('aria-haspopup', 'dialog');
    document.body.classList.remove('trail-entry');
    this.entry = false;
  }
  ready() {
    $('discover').disabled = false;
    if (this.entry) return;
    const key = new URLSearchParams(location.search).get('discover');
    if (key === 'all' || (number(key) >= 0 && number(key) < 7)) this.index(key);
  }
  index(k = '') {
    if (this.ui.panelId === 'discoveries') {
      this.close();
      return;
    }
    const a = this.a;
    if (!a.ready) return;
    this.backTo = document.activeElement;
    this.wasPlaying = a.mode === 'film';
    if (this.wasPlaying) a.pause();
    a.ui.setHidden(false);
    a.ui.release();
    a.wing.stop();
    this.ui.panel('discoveries');
    a.wing.prepareWing();
    const start = a.mode === 'cover';
    $('soundChoice').hidden = !start;
    $('indexHelp').textContent = start
      ? 'Choose an exhibit to enter.'
      : 'Return to the film at ' + format(a.t) + ' with V.';
    const key = k && k !== 'all' ? k : a.wing.place || 'stone';
    for (const o of $('visits').children)
      o.classList.toggle('selected', o.dataset.visit === key && !!(a.wing.on || (k && k !== 'all')));
    const item = $('to-' + key) || $('to-stone');
    item.focus({ preventScroll: true });
    item.scrollIntoView({ block: 'nearest' });
  }
  close() {
    this.ui.panel();
    if (this.wasPlaying && this.a.mode === 'paused') this.a.play();
    this.wasPlaying = false;
    this.backTo?.focus?.({ preventScroll: true });
  }
  choose(key) {
    const play = this.wasPlaying;
    this.wasPlaying = false;
    this.a.wing.visit(key, $('entrySound').checked);
    if (play) this.a.resumePlaying = true;
  }
  expand(on) {
    this.folded = !on;
    $('foldTools').setAttribute('aria-expanded', String(on));
    $('foldTools').querySelector('b').textContent = on ? '−' : '+';
    $('tools').hidden = !on;
    $('workbench').classList.toggle('small', !on);
  }
  key(e) {
    const index = this.ui.panelId === 'discoveries',
      key = e.code;
    if (key === 'KeyJ' && !e.repeat) {
      e.preventDefault();
      this.index();
      return true;
    }
    if (index) {
      if (key === 'Escape') {
        this.close();
        e.preventDefault();
      } else if (/^Digit[1-7]$/.test(key) && !e.repeat) this.choose(places[+key.at(-1) - 1][0]);
      else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) {
        const m = [...$('visits').children],
          i = Math.max(0, m.indexOf(document.activeElement)),
          line = m.filter((t) => t.offsetTop === m[0].offsetTop).length;
        const step = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : key === 'ArrowUp' ? -line : line;
        m[(i + step + m.length) % m.length].focus();
        e.preventDefault();
      } else if (key === 'Tab') {
        const focus = Array.from($('discoveries').querySelectorAll('button,input')).filter(
          (o) => o.offsetWidth
        );
        const i = focus.indexOf(document.activeElement);
        focus[(i + (e.shiftKey ? -1 : 1) + focus.length) % focus.length].focus();
        e.preventDefault();
      }
      return true;
    }
    if (this.a.mode === 'free' && this.a.wing?.place === 'music' && /^Digit[1-7]$/.test(key)) {
      if (!e.repeat) this.a.wing.organ.press(+key.at(-1) - 1);
      e.preventDefault();
      return true;
    }
    return false;
  }
  controls(k) {
    const a = this.a,
      h = a.wing,
      room = () => a.pose.room;
    $('tools').innerHTML = drive(k);
    const on = (id, f) =>
      this.action($(id), () => {
        f();
        this.ui.wake();
        this.ui.sync(true);
      });
    const bind = (id, f) => {
      $(id).oninput = (e) => {
        f(+e.target.value);
        this.ui.wake();
        this.ui.sync(true);
      };
      $(id).onpointerup = (e) => e.target.blur();
    };
    if (k === 'trail') {
      const t = h.trail;
      on('trailRide', () => t.play());
      on('trailAction', () => t.action(t.phase === 'perched'));
      on('trailFind', () => t.look());
      on('trailBank', () => h.position(h.lastPlace === 'bank' ? 'trail' : 'bank'));
      on('trailClear', () => {
        t.reset();
        h.position('trail');
      });
    }
    if (k === 'stone') {
      bind('glassPower', (v) => {
        a.pose.fov = 74 - 55 * v;
        a.walk.wheel = 0;
      });
      on('seed', () => h.quarry.drop());
      on('poolView', () => h.position(a.pose.p.distanceTo(chip) < 2.811 ? 'pool' : 'stone'));
    }
    if (k === 'tide') {
      bind('tideTurn', (v) => h.tide.set(v));
      on('wind', () => h.tide.set(h.tide.want > 0.5 ? 0 : 1));
      on('under', () => {
        if (h.atSea) h.stroll('tide');
        else {
          h.tide.set(1);
          h.stroll('surface');
        }
      });
      on('disturb', () => h.tide.strike(V(0.331, 0, 0.596), !!(this.top = !this.top)));
    }
    if (k === 'lift') {
      bind('sectionW', (v) => h.lift.set(v));
      for (let i = 1; i <= 3; i++) on('turn' + i, () => h.lift.set(i));
      on('passLift', () => {
        if (room() === 'C') h.walk('meridian');
        else {
          const name = ['', 'screw', 'library', 'music'][cell(a.pose.p.x, h.lift.h)];
          if (name) {
            h.name = name;
            if (a.pose.p.z > 8.11) h.stroll(name);
          }
        }
      });
      on('centreLift', () => (room() === 'E' ? h.position('chamber') : h.lift.set(1.5)));
      on('atDial', () => {
        if (room() === 'E') h.walk('dialReturn');
        else h.lift.set(0);
      });
    }
    if (k === 'screw') {
      const t = h.tap;
      bind('xw', (v) => t.angleTo((v * PI) / 180));
      on('leftTap', () => t.try(-1));
      on('rightTap', () => t.try(1));
      on('flip', () => t.flip());
      on('unscrew', () => t.angleTo(t.want));
      on('resetTap', () => t.reset());
    }
    if (k === 'library') {
      const b = h.books;
      on('openPage', () => b.toggle());
      on('walkPage', () => {
        if (b.width < 1) b.unfold();
        else if (a.pose.p.z < 0 && h.ports.frontispiece.side(a.pose.p) > 0) h.walk('frontispiece');
        else h.walk('folio');
      });
      on('pullBook', () => b.next());
      on('reader', () =>
        h.position(b.wantWidth > 0 ? 'library' : h.lastPlace === 'reader' ? 'library' : 'reader')
      );
    }
    if (k === 'music') {
      for (let i = 0; i < 7; i++) on('pipe' + i, () => h.organ.press(i));
      on('listen', () => h.organ.listen());
      on('silence', () => h.organ.release());
      on('walkChord', () => h.walk('chord'));
    }
    if (k === 'garden') {
      on('walkEcho', () => h.walk('echo'));
      on('reprise', () => {
        for (let j = 0; j < 4; j++)
          h.fx(
            'glass',
            V(Math.sin((j * PI) / 2) * 1.341, 2 - 0.23 * j, Math.cos((j * PI) / 2) * 1.341),
            0.097,
            { n: 50 + j * 7, dur: 8, cat: true },
            'G'
          );
      });
    }
    if ($('elevator'))
      on('elevator', () => {
        h.name = 'lift';
        this.sync();
      });
    const title = $('foldTools');
    title.querySelector('span').textContent = k === 'lift' ? 'The 4D elevator' : entry(k)[1];
    title.querySelector('i').textContent = letters[number(k)] || '◆';
    this.current = k;
  }
  sync() {
    const a = this.a,
      h = a.wing,
      k = h?.place;
    const alone = a.mode === 'free' && !this.ui.panelId;
    const sense = alone && h?.nearest;
    const operate = !!sense && sense !== k;
    $('operate').hidden = !operate;
    if (operate)
      set('operate', sense === 'stone' ? 'Examine stone' : sense === 'tide' ? 'Turn winch' : 'Turn dial');
    $('workbench').hidden = !alone || !k || !!operate;
    if (!k || !alone) return;
    if (k !== this.current) this.controls(k);
    if (this.folded) return;
    const inHall = a.pose.room === 'E';
    let tip = '';
    if (k === 'trail') {
      const t = h.trail,
        phase = t.phase;
      set('trailRide', phase === 'ready' ? (a.gentle ? 'Lift & roll' : 'Lift & follow') : 'Replay');
      set(
        'trailAction',
        t.hold
          ? 'Continue'
          : phase === 'ready'
            ? 'Lift only'
            : phase === 'perched'
              ? 'Roll'
              : phase === 'home'
                ? 'Retrieve'
                : 'Pause'
      );
      set('trailFind', t.follow ? 'Walk' : a.gentle ? 'Wide view' : 'Find ball');
      set('trailBank', h.lastPlace === 'bank' ? 'At scoop' : 'Poolside');
      tip = t.hold
        ? 'The ball is still. Walk along the waterline.'
        : phase === 'ready'
          ? 'Ride with the ball or lift it and walk beside it.'
          : phase === 'perched'
            ? 'Tap Roll to release the ball.'
            : phase === 'home'
              ? 'Back in the pool. Retrieve the same ball.'
              : phase === 'returning'
                ? 'Look beneath the surface.'
                : t.follow
                  ? 'Move or look to take the controls.'
                  : 'Follow the wet line through the first door.';
    } else if (k === 'stone') {
      const at = a.pose.p.distanceTo(chip) < 2.811;
      read(
        'glassPower',
        (74 - a.pose.fov) / 55,
        (Math.tan((74 * PI) / 360) / Math.tan((a.pose.fov * PI) / 360)).toFixed(2) + '×'
      );
      set('poolView', at ? 'See the pool' : 'Back to lens');
      tip = at
        ? h.quarry.open < 0.484
          ? 'Magnify the vein to part the stone.'
          : 'Tap the dark water. Listen behind you.'
        : 'The same ball, in the full-size court.';
    } else if (k === 'lift') {
      const { h: v, want } = h.lift;
      read('sectionW', want, v.toFixed(2));
      for (let i = 1; i <= 3; i++) $('turn' + i).classList.toggle('hot', Math.abs(want - i) < 0.01);
      $('sectionW').min = inHall ? 0.57 : 0;
      $('passLift').disabled =
        !h.ports.meridian.passable || !h.ports.meridian.enabled || Math.abs(v - want) > 0.002;
      set('passLift', inHall ? 'Use room' : 'Walk in');
      set('centreLift', inHall ? 'Wide view' : 'Halfway');
      set('atDial', inHall ? 'Walk out' : 'Shut');
      tip = inHall
        ? 'Stop at 1.50 or 2.50. Walk across the brass cut.'
        : 'Drag the dial or choose a room. Then walk in.';
    } else if (k === 'tide') {
      read('tideTurn', h.tide.want, Math.round(h.tide.h * 100) + '%');
      set('wind', h.tide.want > 0.5 ? 'Unwind' : 'Wind up');
      set('under', h.atSea ? 'Winch' : 'Walk in');
      tip = h.atSea
        ? 'Tap either surface. One ripple travels across both.'
        : 'Drag the winch, then walk between the pools.';
    } else if (k === 'screw') {
      const t = h.tap;
      read('xw', (t.want * 180) / PI, Math.round((t.angle * 180) / PI) + '°');
      set('flip', t.want > PI * 0.5 ? 'Turn back' : 'Turn 180°');
      $('leftTap').classList.toggle('hot', !!(t.won & 2));
      $('rightTap').classList.toggle('hot', !!(t.won & 1));
      tip =
        t.last ||
        (Math.abs(t.angle - PI / 2) < 0.012
          ? 'Edge on. The fourth axis has taken the width.'
          : t.phase === 'turn'
            ? 'Watch the cutaway as the crests mesh.'
            : 'Try a socket. Drag the screw through XW. Try again.');
    } else if (k === 'library') {
      const b = h.books;
      const back = a.pose.p.z < 0 && h.ports.frontispiece.side(a.pose.p) > 0;
      set('openPage', b.wantWidth ? 'Reduce' : b.wantOpen ? 'Close' : 'Open');
      set('walkPage', !b.wantWidth ? 'Enlarge' : back ? 'Walk back' : 'Walk in');
      set('reader', b.wantWidth ? 'Reframe' : h.lastPlace === 'reader' ? 'Pull back' : 'Read');
      $('walkPage').disabled = !!b.wantWidth && b.width !== 1;
      let cue = 'Tap a spine, or open this volume.';
      if (b.wantWidth) {
        if (b.width < 1) cue = 'The page is widening.';
        else if (back)
          cue = b.depth
            ? 'Depth ' + b.depth + ' · Look back at the binding.'
            : 'Walk back through the giant page.';
        else cue = 'Step into the right-hand page.';
      } else if (b.wantOpen) cue = 'Enlarge the page to step inside.';
      tip = 'Vol. ' + String(b.book.id).padStart(4, '0') + ' / ' + b.volumes.length + ' · ' + cue;
    } else if (k === 'music') {
      const o = h.organ;
      for (let i = 0; i < 7; i++) {
        const key = $('pipe' + i);
        key.classList.toggle('hot', i % 2 === 0 && !!(o.register & (1 << (i / 2))));
        key.classList.toggle('sounding', o.keys[i] > 0.29 || o.hint === i);
      }
      show('walkChord', o.open);
      tip = o.open
        ? 'The garden is open. Walk past the instrument.'
        : o.notice ||
          (o.hint >= 0 ? 'Listen · ' + names[o.hint] : 'Play the four gold notes on the glass or keys 1–7.');
    } else if (k === 'garden') tip = entry(k)[2];
    set('tip', tip);
  }
}
