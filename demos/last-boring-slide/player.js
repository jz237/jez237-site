// Playback, reading tracks and the private ending. No answers leave this page.
((L) => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const time = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const paths = {
    play: 'M6 4L20 12L6 20Z',
    pause: 'M7 5V19M17 5V19',
    next: 'M5 5L15 12L5 19ZM19 5V19',
    prev: 'M19 5L9 12L19 19ZM5 5V19',
    replay: 'M4 12a8 8 0 1 0 2-5M4 3V9H10',
    chapters: 'M3 4H10V10H3ZM14 4H21V10H14ZM3 14H10V20H3ZM14 14H21V20H14Z',
    sound: 'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
    mute: 'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
    full: 'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15',
    menu: 'M3 6H21M3 12H21M3 18H21',
    close: 'M5 5L19 19M19 5L5 19',
    back: 'M20 12H4M10 6L4 12L10 18',
    share: 'M9 8L12 5Q19 -1 22 6Q23 9 20 12L16 16M15 16L12 19Q5 25 2 18Q1 15 4 12L8 8M8 16L16 8',
    cc: 'M2 4H22V20H2ZM10 9H6V15H10M18 9H14V15H18',
    book: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  };
  const icon = (name) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
  const btn = (action, label, svg = action, extra = '') =>
    '<button data-act="' +
    action +
    '" title="' +
    label +
    '" aria-label="' +
    label +
    '">' +
    (svg ? icon(svg) : '') +
    extra +
    '</button>';
  let deck,
    stage,
    root,
    now,
    panel,
    filmTime = 0,
    paused = true,
    busy = false,
    modal = false,
    ended = false,
    afterTime = null,
    mode = 'film',
    started = false,
    cc = true,
    serial = 0,
    lastCue,
    hideTimer,
    dirty = true,
    lastCaption = '',
    staticTime = 0,
    muted = false,
    dragging = false,
    restoreFocus = null,
    comparing = null,
    lastRail = -1,
    startedAt = 0,
    quietEnding = false;
  L.redraw = () => {
    dirty = true;
  };
  L.address = ({ scene, beat }) => {
    const url = new URL(location.href);
    url.hash = scene + (beat ? '-' + (beat + 1) : '');
    url.searchParams.delete('at');
    history.replaceState(null, '', url);
  };
  const set = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
  };
  // Cinematic plays on every system. Keep a deliberate motion choice available before and during playback.
  let reduced = new URLSearchParams(location.search).get('motion') === 'reduce';
  const cueOf = () =>
    L.cues.find((c) => c.index === (deck.trans?.to ?? deck.cur) && c.i === deck.info().beat);
  const target = (c) => deck.R[c.index].s;
  function captionText(c) {
    if (c.id === 'calendar' && L.timeline && c.i > 0)
      return L.timeline === 1
        ? 'With steadier progress the months take up similar amounts of space. The milestones have no fixed dates.'
        : 'A slower ramp leaves more room for spring. This comparison does not assign dates to breakthroughs.';
    if (c.id === 'dominoes' && c.i === 2)
      return 'At ' + L.ratio.toFixed(2) + '× growth, the thirtieth piece stands ' + L.lastHeight + ' tall.';
    if (c.id === 'aim' && c.i === 2)
      return (
        'At ' +
        L.angle.toFixed(2) +
        '°, we are ' +
        L.offset(384400000) +
        ' off target at the distance of the Moon./Extend both lines to the nearest star. The gap now spans ' +
        L.starOffset +
        ' astronomical units.'
      );
    if (c.id === 'aim' && c.i === 1)
      return 'At ' + L.angle + '°, we miss by ' + L.offset(10) + ' over ten metres.';
    return c.text;
  }
  function place(c, at = 0, go = true) {
    if (!c) return;
    const ticket = ++serial;
    if (c.id !== 'questions' || c.i !== 2 || at < 9.5) $('#finale').hidden = true;
    busy = true;
    const row = deck.R[c.index];
    row._warm = true;
    return row
      .init()
      .then(() => {
        if (ticket !== serial) return;
        row.park(false);
        row.reset(c.i);
        const s = row.s;
        for (let k = 0; k < c.i; k++) {
          s.p[k] = 1;
          s._since[k] = L.length(row.def, k);
        }
        s.t = L.cues.filter((x) => x.index === c.index && x.i < c.i).reduce((sum, c) => sum + c.length, 0);
        s.dir = 1;
        row.inst.enter?.(s);
        staticTime = at;
        if (reduced) {
          const key = c.id + '-' + c.i;
          const still = {
            'office-2': 10.6,
            'boat-1': 5,
            'aim-2': 8,
            'dominoes-1': 13.5,
            'dominoes-2': 4.5,
            'lamp-2': 16,
            'loop-3': 11,
            'swarm-0': 6,
            'selectall-0': 6.4,
            'selectall-1': 10.5,
            'selectall-2': 13.5,
            'selectall-3': 37.72,
            'tuesday-1': 19.2,
            'futures-2': 43,
            'questions-2': 9,
          };
          at =
            still[key] ??
            Math.min(c.length - 0.5, (row.def.beats[c.i].delay || 0) + row.def.beats[c.i].dur + 0.25);
        }
        const quiet = deck.audio.quiet;
        deck.audio.quiet = true;
        try {
          for (let j = 0; j < at; j += 0.125) row.step(Math.min(0.125, at - j));
          row.step(0);
        } finally {
          deck.audio.quiet = quiet;
        }
        deck.cut(c.index);
        L.rescore?.();
        busy = false;
        dirty = true;
        if (go) play(true);
        L.display(deck);
      })
      .catch((error) => {
        busy = false;
        console.error(error);
        tell('Could not open this scene. Try another chapter.');
      });
  }
  function jumpTo(t, run = !paused) {
    const c = L.lastMatching(L.cues, (c) => c.start <= t) || L.cues[0];
    return place(c, clamp(t - c.start, 0, c.length - 0.05), run);
  }
  const active = () => started && !paused && !modal && !document.hidden && !ended;
  function sync() {
    L.audioActive = active();
    const auto = L.audioActive && mode === 'film' && !reduced;
    L.keepShore = mode !== 'film' || comparing !== null;
    if (deck.auto !== auto) deck.setAuto(auto);
    if (!L.audioActive || reduced) L.freezeMovies?.();
    const ctx = L.engine?.ctx;
    if (ctx && ctx.state !== 'closed') {
      // Queue the desired state even if an earlier resume or suspend is still pending.
      (active() ? ctx.resume() : ctx.suspend()).catch(() => {});
    }
  }
  function play(on) {
    paused = !on;
    sync();
    dirty = true;
    const b = $('#transport');
    b.innerHTML = icon(paused ? 'play' : 'pause');
    b.title = paused ? 'Play' : 'Pause';
    b.ariaLabel = b.title;
    wake();
  }
  function step(dir) {
    if (ended || busy) return;
    if (!started) {
      start('presenter');
      return;
    }
    now = cueOf() || now;
    if (!dir) {
      place(now);
      return;
    }
    if (
      dir > 0 &&
      !reduced &&
      !deck.trans &&
      mode === 'presenter' &&
      !paused &&
      now !== L.cues[L.cues.length - 1]
    ) {
      deck.advance();
      return;
    }
    if (dir > 0 && now === L.cues[L.cues.length - 1]) {
      place(now, 10);
      return;
    }
    place(L.cues[clamp(L.cues.indexOf(now) + dir, 0, L.cues.length - 1)]);
  }
  L.step = step;
  L.tap = () => {
    if (!started) start('film');
    else if (mode === 'film') play(paused);
    else step(1);
  };
  L.frame = (ms, d) => {
    if (ended && afterTime !== null && !document.hidden) {
      afterTime += clamp(ms / 1000, 0, 0.2);
      advanceTitle(afterTime);
      return L.coda?.choice === 'theater' ? 0 : -1;
    }
    if (ended && L.coda && !document.hidden) {
      const e = L.coda;
      if (!dirty && !e.choice && (reduced || e.time >= 11.2)) return -1;
      dirty = false;
      const dt = clamp(ms / 1000, 0, 0.2);
      if (!reduced) e.time += dt;
      if (e.choice) {
        e.elapsed += dt;
        L.homeward?.($('#route'), e);
        if (e.elapsed >= (reduced ? 6.5 : 23.55)) {
          reflect();
          return -1;
        }
      } else if (e.time >= 3.86 && $('#reality').hidden) {
        $('#reality').hidden = false;
        $('#cancel').focus({ preventScroll: true });
      }
      if (e.choice) L.clearActor();
      else L.selectReality(e, reduced);
      return 0;
    }
    if (!started || busy || document.hidden || modal || ended || paused) {
      if (dirty && !busy) {
        dirty = false;
        return 0;
      }
      return -1;
    }
    const dt = clamp(ms / 1000, 0, 0.25) * L.rate;
    L.bend += ([1, 0, 0.45][L.timeline] - L.bend) * (1 - Math.exp(-5 * dt));
    if (reduced) {
      staticTime += dt;
      if (staticTime >= now.length && mode === 'film' && now !== L.cues[L.cues.length - 1]) {
        step(1);
        return -1;
      }
      L.display(d);
      if (!dirty) return -1;
      dirty = false;
      return 0;
    }
    return dt;
  };
  function wake() {
    if (!root) return;
    clearTimeout(hideTimer);
    root.classList.remove('idle');
    if (started && !modal && !paused && !ended)
      hideTimer = setTimeout(() => {
        if (!dragging && !root.matches(':focus-within.keyboard')) root.classList.add('idle');
      }, 3100);
  }
  function toggleMode(next, notify = true) {
    mode = next;
    root.dataset.mode = next;
    $('#mode').value = next;
    if (mode === 'presenter') cc = false;
    if (mode === 'film') cc = true;
    if (started) {
      sync();
      dirty = true;
      if (notify)
        tell(
          {
            film: 'Cinematic playback',
            presenter: 'Use the arrows to advance. Press P for notes.',
            explore: 'Choose a chapter or step through each moment.',
          }[mode],
        );
    }
  }
  function start(next) {
    started = true;
    toggleMode(next, next === 'presenter');
    root.classList.add('running');
    $('#opening').hidden = true;
    stage.inert = false;
    stage.focus({ preventScroll: true });
    deck.audio.unlock();
    deck.mute(muted || quietEnding);
    if (reduced) place(now, startedAt, false);
    startedAt = 0;
    play(true);
    if (next === 'explore') openPanel('chapters');
  }
  let toastTimer;
  function tell(text) {
    $('#notice').textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($('#notice').textContent = ''), 2600);
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().catch(() => tell('Use the browser full screen option.'));
    else tell('Rotate your device to landscape.');
  }
  function transcript() {
    return (
      'THE LAST BORING SLIDE\nAn interactive film about AI with instrumental music and sound effects.\nTimes follow the default playback and examples.\n\n' +
      L.scenes
        .map((def, i) => {
          const cues = L.cues.filter((c) => c.index === i);
          return (
            time(cues[0].start) +
            '   ' +
            def.title +
            '\n' +
            cues
              .map(
                (c) =>
                  '[' +
                  time(c.start) +
                  '] ' +
                  (c.kind ? c.kind + '  ' : '') +
                  [
                    c.text ? c.text.replaceAll('/', ' ').trim() : L.descriptions[c.id][c.i],
                    L.visuals[c.id + '-' + c.i],
                  ]
                    .filter(Boolean)
                    .join(' '),
              )
              .join('\n')
          );
        })
        .join('\n\n') +
      '\n\nHow precisely would you have to explain that to something more intelligent than you?\n\nAfter several seconds of darkness, the original white slide returns. It reads “The Future of Humanity” and “An Overview”. The river from the drawing underlines “Humanity” in blue. A pointer approaches the bend. A straight guide appears and then fades. The pointer moves away. The line stays crooked.\n\nSOURCES\n' +
      L.research
        .map(([title, text, links]) => [title, text, ...links.map((a) => a.join('  '))].join('\n'))
        .join('\n\n')
    );
  }
  L.textTranscript = transcript;
  L.unavailable = () => {
    const ui = $('#ui');
    ui.classList.add('reader');
    const title = document.createElement('h1'),
      note = document.createElement('p'),
      link = document.createElement('a'),
      content = document.createElement('pre');
    title.textContent = 'The Last Boring Slide';
    note.textContent = 'The full text, visual descriptions and sources follow.';
    content.textContent = transcript();
    link.textContent = 'Download transcript';
    link.download = 'The Last Boring Slide.txt';
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(content.textContent);
    ui.replaceChildren(title, note, link, content);
    $('#stage').hidden = true;
  };
  function closePanel() {
    if (!modal) return;
    modal = false;
    if (panel.close) panel.close();
    else panel.removeAttribute('open');
    panel.replaceChildren();
    sync();
    wake();
    restoreFocus?.focus?.({ preventScroll: true });
  }
  function openPanel(type) {
    if (!modal) {
      restoreFocus = document.activeElement;
      modal = true;
      sync();
      if (panel.showModal) panel.showModal();
      else panel.setAttribute('open', '');
    }
    const title = {
      chapters: 'Chapters',
      settings: 'Playback',
      sources: 'Evidence and assumptions',
      help: 'Keyboard controls',
      read: 'Transcript',
    }[type];
    let body = '';
    if (type === 'chapters')
      body =
        '<div id="chapters">' +
        L.scenes
          .map((s, i) => {
            const c = L.cues.find((c) => c.index === i);
            return (
              '<button data-jump="' +
              c.start +
              '" aria-current="' +
              (i === now.index) +
              '"><img alt="" src="' +
              (['dominoes', 'selectall', 'futures'].includes(s.id)
                ? L.asset('assets/thumb-' + s.id + '.jpg')
                : deck.ctx.asset('thumb-' + s.id + '.jpg')) +
              '"><span>' +
              s.title +
              '</span><small>' +
              time(c.start) +
              '</small></button>'
            );
          })
          .join('') +
        '</div>';
    if (type === 'sources')
      body = L.research
        .map(
          ([h, p, links]) =>
            '<h3>' +
            h +
            '</h3><p>' +
            p +
            '</p>' +
            links
              .map(
                ([label, url]) =>
                  '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>',
              )
              .join(''),
        )
        .join('');
    if (type === 'read')
      body = '<a id="download" download="The Last Boring Slide.txt">Download transcript ↓</a><pre></pre>';
    if (type === 'help')
      body =
        '<dl>' +
        Object.entries({
          Space: 'Play or pause in Cinematic. Advance in Presenter and Explore.',
          '←   →': 'Previous or next moment',
          'Home / End': 'First or last chapter',
          A: 'Switch between manual and automatic playback',
          O: 'Chapters',
          M: 'Music and effects',
          C: 'Captions',
          'N / P': 'Notes here or in a separate window',
          F: 'Full screen',
          B: 'Blank the screen',
          Esc: 'Close a panel',
          '?': 'Keyboard controls',
        })
          .map(([k, t]) => '<dt>' + k + '</dt><dd>' + t + '</dd>')
          .join('') +
        '</dl>';
    if (type === 'settings')
      body = `<label>Playback speed <select id="rate">${[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((x) => '<option ' + (x === L.rate ? 'selected' : '') + ' value="' + x + '">' + x + '×</option>').join('')}</select></label>
      <label>Reduced motion <input type="checkbox" id="motion" ${reduced ? 'checked' : ''}></label>
      ${deck.compatible ? '<p>Compatibility playback is active.</p>' : '<button data-act="compatible">Use compatibility playback</button>'}
      <label>Captions <input type="checkbox" id="subtitles" ${cc ? 'checked' : ''}></label>
      <button data-act="sources">Evidence and assumptions</button>
      <button data-act="read">Read or download transcript</button>
      <button data-act="share">${location.protocol === 'file:' ? 'Copy chapter and time' : 'Copy link to this moment'}</button>
      <button data-act="notes">Speaker notes on this screen</button>
      <button data-act="present">Open presenter window</button>
      <button data-act="help">Keyboard controls</button>
      <button data-act="restart">Return to the title</button>
      <a href="https://jez237.com/demos/page-2#experiments">Back to Interactive 3D Lab</a>`;
    panel.className = type;
    panel.innerHTML =
      '<header><h2 id="panelTitle">' +
      title +
      '</h2>' +
      btn('close', 'Close') +
      '</header><article>' +
      body +
      '</article>';
    if (type === 'read') {
      const text = transcript();
      panel.querySelector('pre').textContent = text;
      $('#download').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
    }
    panel.querySelector('button').focus();
    panel.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' });
  }
  function share() {
    const link = new URL(location.href);
    link.hash = now.hash;
    for (const k of ['ratio', 'angle', 'timeline', 'at', 'split']) link.searchParams.delete(k);
    link.searchParams.set('at', Math.floor(filmTime - now.start));
    if (now.id === 'dominoes') link.searchParams.set('ratio', L.ratio);
    if (now.id === 'aim') link.searchParams.set('angle', L.angle);
    if (now.id === 'calendar') link.searchParams.set('timeline', L.timeline);
    if (now.id === 'futures' && now.i === 2) link.searchParams.set('split', L.split);
    if (now.id === 'futures' && now.i === 0) link.searchParams.set('split', L.cityPosition ?? 0.5);
    closePanel();
    const offline = link.protocol === 'file:';
    const text = offline
      ? time(filmTime) + ' · ' + deck.scenes[now.index].title + ' — The Last Boring Slide'
      : link.href;
    const fallback = () => prompt(offline ? 'Copy chapter and time' : 'Copy this link', text);
    if (navigator.clipboard)
      navigator.clipboard
        .writeText(text)
        .then(() => tell(offline ? 'Chapter and time copied' : 'Link copied'), fallback);
    else fallback();
  }
  function controls(c) {
    let html = '';
    if (c.id === 'boat' && c.i === 1) html = '<button data-act="release">Release the anchor</button>';
    if (c.id === 'dominoes')
      html = `<label>Growth <input type="range" id="growth" min="1.1" max="2" step=".01" value="${L.ratio}"><output></output></label><button data-act="fall">Tip the first</button>`;
    if (c.id === 'aim')
      html = `<label>Aim <input type="range" id="angle" min=".01" max="5" step=".01" value="${L.angle}"><output></output></label><button data-act="fire">Trace the miss</button>`;
    if (c.id === 'calendar')
      html = `<label>2027 <select id="path"><option value="0">Rapid takeoff</option><option value="2">Slower growth</option><option value="1">Steady pace</option></select></label>`;
    if (c.id === 'futures' && c.i === 0)
      html =
        '<label>Compare cities <input type="range" id="city" min="0" max="1" step=".01" value="' +
        (L.cityPosition ?? 0.5) +
        '"></label>';
    if (c.id === 'futures' && c.i === 2)
      html =
        '<label>Compare shores <input type="range" id="shore" min="0" max="1" step=".01" value="' +
        L.split +
        '"></label>';
    const box = $('#tools');
    if (box.dataset.id !== c.id || c.id === 'boat' || c.id === 'futures') box.innerHTML = html;
    box.dataset.id = c.id;
    box.hidden = false;
    if ($('#path')) $('#path').value = L.timeline;
    updateTool();
  }
  function updateTool() {
    L.refreshNotes();
    const out = $('#tools output');
    if (out)
      out.textContent = $('#growth')
        ? L.ratio.toFixed(2) + '×  ·  #30  ' + L.lastHeight
        : L.angle.toFixed(2) + '°  ·  Moon  ' + L.offset(384400000);
    if (out) out.title = $('#growth') ? 'Height of domino 30' : 'Miss at the Moon';
    dirty = true;
  }
  function updateMotion(on) {
    reduced = on;
    $('#openingMotion').checked = on;
    root.classList.toggle('reduced', on);
    L.bend = [1, 0, 0.45][L.timeline];
    place(now, filmTime - now.start, false);
    sync();
  }
  function action(name) {
    switch (name) {
      case 'start':
        return start($('#pick').value);
      case 'compatible':
        closePanel();
        return L.recover();
      case 'menu':
        return openPanel('settings');
      case 'pause':
        return play(paused);
      case 'prev':
        return step(-1);
      case 'next':
        return step(1);
      case 'replay':
        return step(0);
      case 'full':
        return fullscreen();
      case 'sound':
        muted = !muted;
        if (!quietEnding) deck.mute(muted);
        updateSound();
        return;
      case 'cc':
        cc = !cc;
        L.display(deck);
        return;
      case 'share':
        return share();
      case 'close':
        return closePanel();
      case 'notes':
      case 'present':
        closePanel();
        if (name === 'notes') {
          L.toggleNotes();
          dirty = true;
          L.display(deck);
        } else L.presenter();
        return;
      case 'restart':
        closePanel();
        started = false;
        ended = false;
        afterTime = null;
        L.coda = null;
        L.clearActor();
        $('#reality').hidden = true;
        $('#bar').inert = false;
        $('#words').inert = false;
        $('#tools').inert = false;
        setEnding(false);
        paused = true;
        sync();
        $('#finale').hidden = true;
        $('#answer').value = '';
        $('#opening').hidden = false;
        root.classList.remove('running', 'closing', 'idle', 'blackout');
        stage.inert = true;
        L.river.reset();
        $('#route').hidden = true;
        L.dropLandscape?.();
        L.ratio = 1.5;
        L.angle = 1;
        L.timeline = 0;
        L.bend = 1;
        L.split = 0.5;
        L.city = null;
        if ($('#ui .notes')) L.toggleNotes();
        $('#opening').classList.remove('deep');
        $('#pick').value = 'film';
        $('#begin').textContent = 'Play presentation';
        $('#notice').textContent = '';
        $('#beginBtn').focus();
        L.rate = 1;
        lastCue = null;
        lastRail = -1;
        const fresh = new URL(location.href);
        for (const k of ['ratio', 'angle', 'timeline', 'split', 'at']) fresh.searchParams.delete(k);
        history.replaceState(null, '', fresh);
        return place(L.cues[0], 0, false);
      case 'fall':
        return place(L.cues.find((c) => c.id === 'dominoes' && c.i === 1));
      case 'fire':
        return place(L.cues.find((c) => c.id === 'aim' && c.i === 1));
      case 'release':
        deck.audio.hit('creak', { gain: 0.75 });
        return place(L.cues.find((c) => c.id === 'boat' && c.i === 2));
      case 'apply':
      case 'cancel':
        return decide(name);
      case 'skip':
        return finish();
      default:
        openPanel(name);
    }
  }
  function setEnding(on) {
    if (quietEnding === on) return;
    quietEnding = on;
    const E = L.engine;
    if (!E) return;
    if (!on) {
      deck.mute(muted);
      return;
    }
    // Fade the whole graph, including the room tone and any reverberation tails.
    const t = E.ctx.currentTime,
      g = E.master.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.24);
  }
  function updateSound() {
    all('[data-act=sound]').forEach((b) => {
      b.innerHTML = icon(muted ? 'mute' : 'sound');
      b.title = muted ? 'Enable music and sound effects' : 'Mute music and sound effects';
      b.ariaLabel = b.title;
    });
  }
  function key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    let k = e.key.toLowerCase();
    if (ended && L.coda) {
      e.stopImmediatePropagation();
      if (!$('#reality').hidden) {
        if (k === 'escape') {
          e.preventDefault();
          decide('cancel');
        }
        if (['tab', 'arrowleft', 'arrowright'].includes(k)) {
          e.preventDefault();
          (document.activeElement === $('#cancel') ? $('#apply') : $('#cancel')).focus();
        }
      }
      return;
    }
    if (e.target === $('#answer') && k === 'enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      e.stopImmediatePropagation();
      $('#question').requestSubmit();
      return;
    }
    if (
      e.target.closest?.('textarea,input,select') ||
      (e.target.closest?.('button,a') && ['enter', ' '].includes(k))
    ) {
      e.stopImmediatePropagation();
      if (k === 'escape' && modal) closePanel();
      return;
    }
    if (k === 'escape' && root.classList.contains('blackout')) {
      root.classList.remove('blackout');
      return;
    }
    if (modal || ended || !started) {
      e.stopImmediatePropagation();
      if (modal && k === 'escape') {
        e.preventDefault();
        closePanel();
      } else if (!modal && !ended && (k === ' ' || k === 'enter' || k === 'arrowright')) {
        e.preventDefault();
        action('start');
      } else if (!ended && k === 'm') action('sound');
      return;
    }
    if (k === 'n' || k === 'p') {
      e.preventDefault();
      if (!e.repeat) action(k === 'n' ? 'notes' : 'present');
      return;
    }
    let fn = {
      arrowleft: 'prev',
      arrowup: 'prev',
      pageup: 'prev',
      backspace: 'prev',
      arrowright: 'next',
      arrowdown: 'next',
      pagedown: 'next',
      enter: 'next',
      ' ': mode === 'film' ? 'pause' : 'next',
      f: 'full',
      m: 'sound',
      h: 'help',
      '?': 'help',
      o: 'chapters',
      c: 'cc',
      r: 'replay',
    }[k];
    e.stopImmediatePropagation();
    if (k === 'tab') {
      root.classList.add('keyboard');
      wake();
      return;
    }
    if (e.repeat) return;
    if (fn) {
      e.preventDefault();
      action(fn);
    } else if (k === 'a') {
      toggleMode(mode === 'film' ? 'presenter' : 'film');
      play(true);
    } else if (k === 'home' || k === 'end')
      place(k === 'home' ? L.cues[0] : L.cues.find((c) => c.id === 'questions'));
    else if (k === '.' || k === 'b') root.classList.toggle('blackout');
  }
  function input(e) {
    const el = e.target,
      n = +el.value;
    switch (el.id) {
      case 'growth':
        L.ratio = n;
        updateTool();
        break;
      case 'angle':
        L.angle = n;
        updateTool();
        break;
      case 'path':
        L.timeline = n;
        L.refreshNotes();
        if (reduced || paused) L.bend = [1, 0, 0.45][n];
        dirty = true;
        if (now.i === 0 || now.i === 3)
          place(
            L.cues.find((c) => c.id === 'calendar' && c.i === 1),
            0,
            true,
          );
        break;
      case 'shore':
        L.split = n;
        dirty = true;
        break;
      case 'city':
        L.city = n;
        dirty = true;
        break;
      case 'seek':
        dragging = true;
        $('#counter').textContent = time(n) + ' / ' + time(L.total);
        $('#where').textContent = L.scenes[L.lastMatching(L.cues, (c) => c.start <= n).index].title;
        break;
      case 'openingMotion':
      case 'motion':
        updateMotion(el.checked);
        break;
      case 'subtitles':
        cc = el.checked;
        L.display(deck);
        break;
      case 'rate':
        L.rate = n;
        if (now?.id === 'selectall' || now?.id === 'tuesday') L.rescore?.();
        break;
      case 'mode':
        toggleMode(el.value);
        if (mode === 'explore') openPanel('chapters');
        break;
      case 'pick':
        $('#begin').textContent = {
          film: 'Play presentation',
          explore: 'Explore chapters',
          presenter: 'Start presenting',
        }[el.value];
        break;
    }
  }
  function finish() {
    if (ended) return;
    if ($('#ui .notes')) L.toggleNotes();
    ended = true;
    sync();
    root.classList.remove('blackout');
    root.classList.add('closing');
    const el = $('#finale');
    el.hidden = false;
    $('#answer').value = '';
    el.className = 'universe';
    stage.inert = true;
    $('#bar').inert = true;
    $('#words').inert = true;
    $('#tools').inert = true;
    el.focus({ preventScroll: true });
    L.coda = { time: reduced ? 8 : 0, choice: null, elapsed: 0, still: reduced };
    $('#choiceDescription').textContent = '';
    dirty = true;
  }
  function decide(which) {
    if (!ended || !L.coda || L.coda.choice || $('#reality').hidden) return;
    L.coda.choice = which;
    $('#reality').hidden = true;
    $('#finale').classList.add('chosen');
    $('#choiceDescription').textContent =
      which === 'apply'
        ? 'The universe snaps into a grid. Thousands of identical boats fill a straight canal. Mara’s bridge stands over the dry bed of the old river.'
        : 'The stars scatter. One handmade paper boat follows the bends of the drawing and slips beneath Mara’s bridge.';
    $('#finale').focus({ preventScroll: true });
    dirty = true;
  }
  function reflect() {
    $('#route').hidden = true;
    L.coda = null;
    L.clearActor();
    const el = $('#finale');
    el.className = 'reflect';
    afterTime = 0;
    advanceTitle(0);
    $('#reflection').focus({ preventScroll: true });
  }
  // Count visible frames only. Switching tabs must not make the viewer miss the return.
  function advanceTitle(t) {
    const el = $('#finale'),
      duration = reduced ? 7 : 8.2;
    if (t < duration) {
      $('#reflection').style.opacity = reduced
        ? 1
        : Math.min(clamp(t / 1.36), clamp((duration - t) / 1.83));
      return;
    }
    const show = t - duration,
      seconds = reduced ? 5 : 16;
    if (show < seconds) {
      if (el.className !== 'universe chosen theater') {
        el.className = 'universe chosen theater';
        L.coda = { choice: 'theater', elapsed: 0, time: 0, still: reduced };
        $('#choiceDescription').textContent = '';
      }
      L.coda.elapsed = reduced ? 14.35 : show;
      L.coda.time = L.coda.elapsed;
      if (L.coda.elapsed >= 13.46 && !$('#choiceDescription').textContent)
        $('#choiceDescription').textContent =
          'A hand reaches for the mouse beside the childhood drawing. The gold watch and yellow sleeve belong to Mara’s grown son. He has been giving the presentation.';
      return;
    }
    L.coda = null;
    const delta = show - seconds - 0.86;
    if (delta < 0) {
      if (el.className !== 'dark') el.className = 'dark';
      return;
    }
    if (el.className !== 'return') {
      el.className = 'return';
      $('#afterTitle').focus({ preventScroll: true });
    }
    const title = $('#afterTitle');
    title.style.opacity = reduced ? 1 : clamp(delta / 1.05);
    title.classList.toggle('blink', !reduced && delta >= 1.94 && delta < 2.54);
    L.signOff($('#lastStroke'), delta, reduced);
    if (delta >= (reduced ? 4.1 : 8.62)) {
      afterTime = null;
      el.classList.add('again');
      $('#again').focus({ preventScroll: true });
    }
  }
  function bind() {
    L.key = key;
    document.addEventListener('keydown', key, true);
    document.addEventListener('visibilitychange', sync);
    panel.addEventListener('cancel', (e) => {
      e.preventDefault();
      closePanel();
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (e.target === panel) {
        const rect = panel.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          return closePanel();
      }
      if (!b) return;
      if (b.dataset.act) action(b.dataset.act);
      if (b.dataset.jump != null) {
        closePanel();
        jumpTo(+b.dataset.jump, true);
        stage.focus({ preventScroll: true });
      }
      if (b.dataset.jump != null || (b.dataset.act && !modal && b.matches(':focus') && e.detail)) b.blur();
    });
    document.addEventListener('input', input);
    $('#seek').onchange = (e) => {
      dragging = false;
      jumpTo(+e.target.value);
      wake();
    };
    $('#seek').onpointercancel = () => {
      dragging = false;
    };
    $('#question').onsubmit = (e) => {
      e.preventDefault();
      if ($('#answer').value.trim()) finish();
      else $('#answer').focus();
    };

    document.addEventListener('pointerdown', () => {
      root.classList.remove('keyboard');
      wake();
    });
    document.addEventListener('pointermove', wake);
    window.addEventListener('resize', () => {
      dirty = true;
    });
    // CSS can resize just the stage, for instance on rotation or when the answer box opens.
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        deck.test.resize();
        dirty = true;
      }).observe(stage);
    L.attachPencil(stage, root, active, play);
    L.watchPointer(stage);
    const divide = (e) => {
      if (e.pointerId !== comparing) return;
      e.stopImmediatePropagation();
      const rect = stage.getBoundingClientRect();
      L.split = clamp((e.clientX - rect.left) / rect.width);
      const slider = $('#shore');
      if (slider) slider.value = L.split;
      dirty = true;
    };
    stage.addEventListener(
      'pointerdown',
      (e) => {
        if (!root.classList.contains('shore') || e.button !== 0) return;
        const rect = stage.getBoundingClientRect();
        if (Math.abs(e.clientX - rect.left - rect.width * L.split) > Math.max(42, rect.width * 0.09))
          return;
        stage.setPointerCapture(e.pointerId);
        comparing = e.pointerId;
        L.keepShore = true;
        wake();
        divide(e);
      },
      true,
    );
    stage.addEventListener('pointermove', divide, true);
    for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture'])
      stage.addEventListener(
        kind,
        (e) => {
          if (e.pointerId !== comparing) return;
          e.stopImmediatePropagation();
          comparing = null;
          L.keepShore = mode !== 'film';
          wake();
        },
        true,
      );
    window.addEventListener('hashchange', () => {
      const c = L.cues.find((c) => c.hash === location.hash.slice(1));
      if (c) place(c, 0, false);
    });
    stage.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      L.recover();
    });
  }
  function rail(c) {
    const tick = Math.floor(10 * filmTime);
    if (tick === lastRail) return;
    lastRail = tick;
    const p = (filmTime / L.total) * 100;
    $('#seek').value = filmTime;
    $('#seek').style.setProperty('--t', p + '%');
    $('#seek').setAttribute('aria-valuetext', time(filmTime) + ' of ' + time(L.total));
    set($('#counter'), time(filmTime) + ' / ' + time(L.total));
    set($('#where'), deck.scenes[c.index].title);
  }
  L.display = (d) => {
    if (!deck || busy || ended) return;
    const c = (now = cueOf());
    if (!c) return;
    const state = target(c);
    const t = reduced ? staticTime : state.since(c.i);
    filmTime = c.start + clamp(t, 0, c.length - 0.01);
    L.musicTime = filmTime - L.cues.find((x) => x.index === c.index).start;
    if (c !== lastCue) {
      root.dataset.scene = c.id;
      root.dataset.beat = c.i;
      $('#chapterNumber').textContent = String(c.index + 1).padStart(2, '0');
      controls(c);
      lastCue = c;
      lastRail = -1;
      $('#finale').hidden = true;
      if (started && mode !== 'film') wake();
    }
    const shore = c.id === 'futures' && c.i === 2 && state.since(2) >= 16.44;
    root.classList.toggle('shore', shore);
    if ($('#shore')) $('#tools').hidden = !shore;
    const city = $('#city');
    if (city && L.city == null) city.value = L.cityPosition ?? 0.5;
    if (!dragging) rail(c);
    const cards = captionText(c).split('/');
    const starts = {
      'tuesday-0': [8.48],
      'tuesday-1': [7.2, 11.2, 20.55],
      'tuesday-4': [5.16, 11, 16.09],
      'selectall-2': [10.5, 17.45, 25.12],
      'selectall-3': [7.2, 14.4, 20],
      'boat-1': [5.76, 14.94],
      'futures-2': [9.48, 16.44, 25.3, 38.5, 50, 59.75, 65.21],
    }[c.id + '-' + c.i];
    const part = starts ? starts.filter((at) => at <= t).length : Math.floor((t / c.length) * cards.length);
    const cap = cards[clamp(part, 0, cards.length - 1)];
    const pencil = started && c.id === 'tuesday' && c.i === 1 && (reduced || (t >= 11.2 && t < 20.15));
    root.classList.toggle('sketching', pencil);
    $('#drawHint').hidden = !pencil || !!L.river.drawing || L.river.changed;
    L.memoryShot($('#memory'), !reduced && c.id === 'futures' && c.i === 2 ? t : -1);
    const eclipse = c.id === 'selectall' && c.i === 2 && t > 6.29 && t < 8.46 && !reduced;
    const watching = c.id === 'selectall' && c.i === 3 && t >= 36.24 && t < 39.61 && started;
    L.tracking = !reduced && started && c.id === 'selectall' && c.i === 3 && t >= 32.45 && t < 39.61;
    if (!L.tracking) L.gaze();
    root.classList.toggle('selected', watching);
    const gesture =
      (c.id === 'futures' && c.i === 2 && t < 7.15) || (c.id === 'tuesday' && c.i === 5 && t >= 10.35);
    const visible = cc && started && !(d.trans?.p < 0.52) && !$('#ui .notes') && !eclipse && !gesture;
    const line = visible ? cap : '';
    if (line !== lastCaption) {
      $('#caption').textContent = line;
      lastCaption = line;
    }
    root.classList.toggle('reading', !!line);
    $('#sub').setAttribute('aria-pressed', String(cc));
    const kind = c.id === 'calendar' && L.timeline ? 'Illustration' : c.kind;
    set(
      $('#kind'),
      eclipse || gesture || (c.id === 'selectall' && (!cap || (c.i === 3 && t > 19.75))) ? '' : kind,
    );
    const title =
      c.id === 'tuesday'
        ? [
            '06:15   Tuesday, 2030',
            t > 7.2 ? '07:43   The river bend' : '07:40   Fractions',
            '10:25   A second look',
            '13:05   The leak',
            t > 11 ? 'The eighth span' : '16:30   The bridge',
            '19:10   The empty shift',
          ][c.i]
        : c.id === 'futures' && c.i === 2 && state.since(2) < 15.36
          ? state.since(2) < 3.65
            ? '19:10   Tuesday, 2030'
            : '19:10   Tuesday, 2050'
          : '';
    set($('#timeplace'), title);
    const note = $('#evidence');
    if (c.id === 'tower' && c.i === 2 && t > 5) {
      if (!note.querySelector('strong'))
        note.innerHTML =
          '<strong>40 hours</strong><span>95% interval, 13 to 2,645 hours</span><i></i><small>METR estimate on TH1.1, log scale</small>';
    } else
      set(
        note,
        c.id === 'calendar' && c.i >= 1
          ? [
              'One simulation from the AI Futures Project',
              'Constant progress per day',
              'A slower illustrative trajectory',
            ][L.timeline]
          : '',
      );
    L.accents?.(c, t, reduced);
    if (started) L.perform(c, t, reduced);
    else L.clearActor();
    L.mixImpact?.(c, t, muted);
    if (L.audioActive && !quietEnding) L.soundtrack?.(c, t);
    setEnding(started && c.id === 'questions' && c.i === 2 && t >= 9.5);
    if (quietEnding && $('#finale').hidden) {
      $('#finale').className = 'write';
      $('#finale').hidden = false;
    }
  };
  // Retain the clock, audio context, controls, pencil line and private answer.
  L.recover = () => {
    if (!deck || deck.compatible) return;
    const c = now || cueOf();
    ++serial;
    busy = false;
    const old = deck;
    const at = reduced ? target(c).since(c.i) : Math.max(0, filmTime - c.start);
    deck = L.startMovie({ index: c.index, i: c.i, at }, old);
    deck.on('move', () => {
      if (!busy) L.display(deck);
    });
    deck.mute(muted || quietEnding);
    sync();
    dirty = true;
    if (started && !ended) tell('Continuing in compatibility playback.');
  };
  L.mount = (d) => {
    deck = d;
    stage = $('#stage');
    const q = new URLSearchParams(location.search);
    if (q.has('ratio')) L.ratio = clamp(Number(q.get('ratio')) || 1.5, 1.1, 2);
    if (q.has('angle')) L.angle = clamp(Number(q.get('angle')) || 1, 0.01, 5);
    if (q.has('timeline')) L.timeline = clamp(Math.round(Number(q.get('timeline')) || 0), 0, 2);
    L.bend = [1, 0, 0.45][L.timeline];
    const split = q.has('split') ? clamp(+q.get('split') || 0) : null;
    L.city = location.hash === '#futures' ? split : null;
    L.split = L.city === null ? (split ?? 0.5) : 0.5;
    const modes =
      '<option value="film">Cinematic</option><option value="presenter">Presenter</option><option value="explore">Explore</option>';
    const markers = d.scenes
      .map(
        (s, i) => '<i style="left:' + (L.cues.find((c) => c.index === i).start / L.total) * 100 + '%"></i>',
      )
      .join('');
    root = document.createElement('main');
    root.id = 'player';
    document.body.append(root);
    root.innerHTML = `
      <div id="frame"><canvas id="accents" aria-hidden="true"></canvas>
 <canvas id="route" aria-hidden="true" hidden></canvas>
 <canvas id="memory" aria-hidden="true" hidden></canvas><div id="drawHint" hidden>Drag to shape the river, or let him draw.</div>
        <div id="timeplace"></div><aside id="evidence"></aside>
        <section id="finale" tabindex="-1" hidden>
          <div id="reality" role="dialog" aria-modal="true" aria-labelledby="promptReality" hidden>
            <p id="promptReality">Apply changes to reality?</p>
            <div><button type="button" id="cancel" data-act="cancel">Cancel</button><button type="button" id="apply" data-act="apply">Apply</button></div>
          </div>
          <form id="question" autocomplete="off">
            <label for="answer">What do you want?</label>
            <textarea id="answer" maxlength="500" rows="2" placeholder="Write your answer here…" spellcheck="false"></textarea>
            <p>Only you can see this. Your answer stays on this screen.</p>
            <div><button type="button" data-act="skip">Think it over</button><button type="submit">Continue</button></div>
          </form>
          <p tabindex="-1" id="reflection">How precisely would you have to explain that to something more intelligent than you?</p>
          <span class="sr" id="choiceDescription" role="status"></span>
          <div tabindex="-1" id="afterTitle"><h1>The Future of <span id="humanity">Humanity</span></h1><p>An Overview</p><canvas id="lastStroke" aria-hidden="true"></canvas></div>
          <button id="again" data-act="restart">${icon('replay')} Watch again</button>
        </section>
        <canvas id="actor" aria-hidden="true"></canvas>
      </div>
      <section id="opening">
        <header><span class="mark"><i></i>The Last Boring Slide</span><span>${time(L.total)} &nbsp; / &nbsp; 14 chapters</span></header>
        <div class="launch"><label><span class="sr">Playback mode</span><select id="pick">${modes}</select></label>
          <button data-act="start" id="beginBtn">${icon('play')}<span id="begin">Play presentation</span></button>
          ${btn('sound', 'Music and sound effects')}
        </div>
        <div id="startOptions"><label><input type="checkbox" id="openingMotion" ${reduced ? 'checked' : ''}> Reduced motion</label><button type="button" data-act="compatible">Compatibility playback</button></div>
        <div class="orientation">Turn your phone sideways for a larger view.</div>
      </section>
      <div id="tools"></div>
      <div id="words"><button data-act="sources" id="kind"></button><div id="caption" aria-live="polite"></div></div>
      <nav id="bar" aria-label="Playback">
        <div id="rail">${markers}<input id="seek" aria-label="Seek in presentation" type="range" min="0" max="${L.total}" step=".1" value="0"></div>
        <div id="buttons">
          ${btn('prev', 'Previous moment')}<button id="transport" data-act="pause" aria-label="Pause">${icon('pause')}</button>
          ${btn('next', 'Next moment')}${btn('replay', 'Replay this moment')}
          <span id="counter"></span>
          <button data-act="chapters" id="whereButton" title="Chapters">${icon('chapters')}<span id="chapterNumber"></span><span id="where"></span></button>
          <select id="mode" aria-label="Playback mode">${modes}</select>
          <button id="sub" data-act="cc" title="Captions" aria-label="Captions">${icon('cc')}</button>
          ${btn('sound', 'Music and sound effects')}${btn('menu', 'Playback settings', 'menu')}${btn('full', 'Full screen')}
        </div>
      </nav>
      <div id="notice" role="status"></div>
      <div id="observer" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <dialog aria-labelledby="panelTitle"></dialog>`;
    panel = root.querySelector('dialog');
    $('#frame').prepend(stage);
    stage.inert = true;
    $('#ui').classList.add('legacy');
    root.classList.toggle('reduced', reduced);
    document.fonts?.ready.then(() => (dirty = true));
    deck.test.resize();
    bind();
    now = cueOf();
    deck.on('move', () => {
      if (!busy) L.display(deck);
    });
    sync();
    L.display(deck);
    updateSound();
    if (location.hash || q.has('at')) {
      const at = clamp(+q.get('at') || 0, 0, now.length - 0.05);
      startedAt = at;
      place(now, at, false);
    }
    if (location.hash && (now.id !== 'office' || now.i > 0)) {
      $('#begin').textContent = 'Play from here';
      $('#opening').classList.add('deep');
    }
    root.querySelector('#beginBtn').focus({ preventScroll: true });
  };
})(window.LBS);

// The pointer which takes over the agenda and the high-altitude weather layer.
((L) => {
  const { ease, clamp, sin, cos } = L.math;
  let painted = false;
  L.accents = (c, t, reduced) => {
    const canvas = document.getElementById('accents');
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (painted) {
      g.resetTransform();
      g.clearRect(0, 0, canvas.width, canvas.height);
      painted = false;
    }
    if (reduced || !['office', 'tower'].includes(c.id)) return;
    if (canvas.width !== 1920 || canvas.height !== 1080) {
      canvas.width = 1920;
      canvas.height = 1080;
    }
    canvas.style.aspectRatio = '16/9';
    canvas.style.objectFit = 'contain';
    painted = true;
    g.save();
    if (c.id === 'office' && c.i >= 1) {
      const u = c.i === 1 ? t - 8 : t;
      const path = [
        [-2.1, 1860, 1080],
        [-1.24, 1334, 679],
        [-0.96, 1330, 686],
        [-0.58, 1366, 692],
        [0.1, 318, 128],
        [0.36, 315, 128],
        [1.7, 504, 149],
        [3.4, 528, 150],
        [4, 760, 267],
        [4.85, 786, 641],
        [5.1, 789, 637],
        [5.65, 1362, 621],
        [6.14, 1361, 620],
        [7.52, 1737, 182],
        [8.83, 1737, 182],
        [9.54, 1384, 640],
        [10.64, 1379, 641],
        [11.7, 2030, 935],
      ];
      const i = path.findIndex((a) => u < a[0]);
      if (i > 0) {
        const a = path[i - 1],
          b = path[i],
          p = ease((u - a[0]) / (b[0] - a[0]));
        g.translate(a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p + sin(p * Math.PI) * 27);
        for (let click of [0.12, 4.83, 6.12, 9.56]) {
          const dt = u - click;
          if (dt >= 0 && dt < 0.44) {
            g.strokeStyle = 'rgba(40,96,255,' + (1 - dt / 0.44) + ')';
            g.lineWidth = 4;
            g.beginPath();
            g.arc(0, 0, 8 + dt * 99, 0, 7);
            g.stroke();
          }
        }
        g.shadowColor = '#0007';
        g.shadowBlur = 6;
        g.shadowOffsetY = 3;
        const cursor = new Path2D('M0 0L1 40L12 30L21 49L29 45L20 26L35 26Z');
        g.strokeStyle = 'white';
        g.fillStyle = '#161616';
        g.lineWidth = 4;
        g.stroke(cursor);
        g.fill(cursor);
      }
    }
    if (c.id === 'tower' && c.i === 2 && t < 12) {
      const q = clamp((t - 0.9) / 10.7);
      g.globalAlpha = ease(q * 6) * ease((1 - q) * 7);
      const haze = g.createLinearGradient(0, 430, 0, 1080);
      haze.addColorStop(0, '#516d8700');
      haze.addColorStop(0.62, '#6b707b36');
      haze.addColorStop(1, '#ecf4ff55');
      g.fillStyle = haze;
      g.fillRect(0, 430, 1920, 650);
      g.translate(24 + q * 1120, 415 + q * 310 + 44 * sin(4 * q));
      g.rotate(0.14);
      const trail = g.createLinearGradient(-500, 0, 0, 0);
      trail.addColorStop(0, '#fdfeff00');
      trail.addColorStop(1, '#ffffffbd');
      g.fillStyle = trail;
      for (const h of [-3, 3]) {
        g.beginPath();
        g.moveTo(-21, h);
        g.lineTo(-499, h - 11);
        g.lineTo(-499, h + 9);
        g.fill();
      }
      g.fillStyle = '#314659';
      g.fill(
        new Path2D(
          'M33 0Q29 -4 21 -4L6 -4L-12 -22L-18 -21L-6 -3L-23 -2L-30 -10L-33 -10L-30 1L-9 4L-17 14L-12 14L6 4L22 4Q31 4 33 0',
        ),
      );
      g.fillStyle = '#eff5ff';
      g.fillRect(-14, -3, 35, 2);
      g.fillStyle = '#e6443e';
      g.fillRect(-31, -10, 4, 8);
      if (sin(t * 7) > 0.68) {
        g.fillStyle = '#fff';
        g.fillRect(-17, -22, 4, 4);
      }
    }
    g.restore();
  };
})(window.LBS);
