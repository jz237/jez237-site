import { PI, TAU, clamp, mod, chapter, chapters, numeral, format, drip } from './math.js';
const $ = (name) => document.getElementById(name);
// Some touch browsers suppress the compatibility click immediately
// following a slider drag. Honour a stationary pointer release once,
// without also consuming the synthetic compatibility click.
function action(el, fn) {
  let touch = null,
    last = -Infinity;
  const execute = (e) => {
    el.blur();
    fn(e);
  };
  el.addEventListener('pointerdown', (e) => {
    touch = e.isPrimary && e.pointerType === 'touch' ? [e.pointerId, e.clientX, e.clientY] : null;
  });
  el.addEventListener('pointercancel', () => (touch = null));
  el.addEventListener('pointerup', (e) => {
    const start = touch;
    touch = null;
    if (
      !start ||
      start[0] !== e.pointerId ||
      Math.hypot(e.clientX - start[1], e.clientY - start[2]) > 11 ||
      el.disabled
    )
      return;
    last = performance.now();
    execute(e);
  });
  el.addEventListener('click', (e) => {
    if (e.detail > 0 && performance.now() - last < 560) return;
    execute(e);
  });
}
const on = (id, fn) => action($(id), fn);
const icon = (id, name) =>
  $(id)
    .querySelector('use')
    .setAttribute('href', '#' + name);
const bind = (target, action, fn, opts) => target.addEventListener(action, fn, opts);
const now = () => performance.now();
import { FieldGuide } from './folio.js';
export class Controls {
  constructor(app) {
    this.a = app;
    this.last = 0;
    this.syncAt = 0;
    this.keys = new Set();
    this.stick = [0, 0];
    this.lift = 0;
    this.tracking = new Map();
    this.wake();
    this.timeText = format;
    document.body.classList.toggle('tactile', app.touch);
    $('gentle').checked = app.gentle;
    $('list').innerHTML = chapters
      .map(
        ([t, n], i) =>
          '<button data-idx="' +
          i +
          '"><i>' +
          numeral[i] +
          '</i><span>' +
          n +
          '</span><small>' +
          format(t) +
          '</small></button>'
      )
      .join('');
    $('ticks').innerHTML = chapters
      .slice(1)
      .map(([t]) => '<i style="left:' + t / 6 + '%"></i>')
      .join('');
    for (const b of document.querySelectorAll('#list button')) action(b, () => this.go(+b.dataset.idx));
    for (const el of document.querySelectorAll('.dismiss')) action(el, () => this.panel());
    on('start', () => app.start(true));
    on('mutedStart', () => app.start(false));
    on('homeButton', () => app.home());
    on('playButton', () => app.toggle());
    on('paused', () => app.play());
    on('restart', () => {
      this.panel();
      app.play(0);
    });
    on('fs', () => this.fullscreen());
    on('chapterToggle', () => this.panel('chapters'));
    on('settingsToggle', () => this.panel('preferences'));
    on('helpToggle', () => this.panel('guide'));
    on('shot', () => app.capture());
    on('explore', () => (app.mode === 'free' ? app.resume() : app.explore()));
    on('throw', () => app.release());
    on('clearBall', () => app.resetBall());
    on('context', () => app.interact());
    on('labToggle', () => this.panel('lab'));
    on('mute', () => this.mute());
    for (const id of ['volume', 'prefVolume'])
      bind($(id), 'input', (e) => {
        const n = +e.target.value / 100;
        app.audio.setMute(!n);
        app.audio.volumeTo(n);
        this.sync(true);
      });
    bind($('quality'), 'change', (e) => app.setQuality(e.target.value));
    for (const id of ['grade', 'beams', 'bloom', 'dof', 'lamp', 'music', 'gentle'])
      bind($(id), 'change', (e) => {
        const v = e.target.checked;
        if (id === 'music') app.audio.setMusic(v);
        else if (id === 'gentle') app.setGentle(v);
        else if (app.view) app.view.options[id] = v;
        app.dirty = true;
      });
    bind(window, 'resize', () => app.resize());
    bind(document, 'visibilitychange', () => app.visibilityChange());
    for (const name of ['fullscreenchange', 'webkitfullscreenchange'])
      bind(document, name, () => {
        icon('fs', document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'full');
        app.resize();
        this.wake();
      });
    bind(window, 'blur', () => this.release());
    bind(window, 'pointermove', (e) => {
      if (e.pointerType !== 'touch') this.wake();
    });
    bind(window, 'keydown', (e) => this.key(e));
    bind(window, 'keyup', (e) => this.keys.delete(e.code));
    bind(
      window,
      'pointerdown',
      (e) => {
        this.wake();
        if (e.pointerType === 'touch') {
          app.touch = true;
          document.body.classList.add('tactile');
        }
        if (this.panelId && !e.target.closest('.panel,.furniture') && this.panelId !== 'lab') this.panel();
      },
      true
    );
    const scrub = $('scrub');
    bind(scrub, 'pointerdown', (e) => {
      this.panel();
      this.scrubbing = true;
      this.wasPlaying = app.mode === 'film';
      app.pause();
      document.body.classList.add('scrubbing');
      scrub.setPointerCapture(e.pointerId);
      this.peek(e);
    });
    bind(scrub, 'input', () => {
      app.seek(+scrub.value, false);
      this.sync(true);
    });
    const up = () => {
      if (!this.scrubbing) return;
      this.scrubbing = false;
      document.body.classList.remove('scrubbing');
      if (this.wasPlaying) app.play(+scrub.value);
      scrub.blur();
      this.wake();
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) bind(scrub, event, up);
    bind(scrub, 'pointermove', (e) => this.peek(e));
    this.pointing(app);
    this.lab(app);
    this.field = new FieldGuide(this, action);
  }
  ready() {
    $('start').disabled = $('mutedStart').disabled = false;
    this.field.ready();
    this.sync(true);
  }
  release() {
    this.keys.clear();
    this.stick = [0, 0];
    this.lift = 0;
    this.tracking.clear();
    this.drag = null;
    $('pad').firstElementChild.style.transform = '';
  }
  wake() {
    this.last = now();
    document.body.classList.remove('idle');
  }
  mode() {
    const a = this.a,
      free = a.mode === 'free';
    document.body.dataset.mode = a.mode;
    icon('playButton', a.mode === 'film' ? 'pause' : 'play');
    icon('explore', free ? 'back' : 'compass');
    $('explore').querySelector('span').textContent = free ? 'Return to film' : 'Explore';
    if (a.mode === 'return') {
      this.setHidden(true);
      this.inReturn = true;
    } else if (this.inReturn) {
      this.inReturn = false;
      this.setHidden(false);
    }
    if (!free && this.panelId === 'lab') this.panel();
    this.sync(true);
  }
  panel(name) {
    if (name && this.panelId === name) name = null;
    for (const el of document.querySelectorAll('.panel')) el.hidden = el.id !== name;
    const resized = (name === 'lab') !== (this.panelId === 'lab');
    this.panelId = name;
    document.body.classList.toggle('panelOpen', !!name);
    document.body.classList.toggle('indexOpen', name === 'discoveries');
    this.wake();
    document.body.classList.toggle('labOpen', name === 'lab');
    if (resized) this.a.resize();
    if (name === 'lab') {
      this.labSync();
      $('toast').classList.remove('show');
    }
    this.sync(true);
  }
  go(index) {
    this.panel();
    this.setHidden(false);
    const t = chapters[index][0];
    this.a.seek(t, this.a.mode !== 'paused');
  }
  setHidden(v) {
    document.body.classList.toggle('clean', v);
    if (!v) this.wake();
  }
  notify(msg, ms = 2150) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this.announcement);
    this.announcement = setTimeout(() => el.classList.remove('show'), ms);
  }
  mute() {
    const s = this.a.audio;
    try {
      s.setMute(!s.muted);
      if (!s.muted && !s.volume) s.volumeTo(0.63);
    } catch {
      this.notify('Audio is unavailable in this browser');
    }
    this.sync(true);
  }
  fullscreen() {
    const doc = document,
      el = doc.documentElement;
    try {
      const p =
        doc.fullscreenElement || doc.webkitFullscreenElement
          ? (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)
          : (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      p?.catch(() => this.notify('Use the browser fullscreen command'));
    } catch {
      this.notify('Use the browser fullscreen command');
    }
  }
  peek(e) {
    const t = $('scrubline').getBoundingClientRect(),
      x = clamp(e.clientX - t.left, 0, t.width),
      sec = (x / t.width) * 600;
    const out = $('peek');
    out.textContent = format(sec) + '  ·  ' + chapters[chapter(sec)][1];
    const width = $('scrubline').clientWidth;
    out.style.left =
      clamp((x * width) / Math.max(1, t.width) - out.offsetWidth / 2, 0, Math.max(width - out.offsetWidth, 0)) +
      'px';
  }
  key(e) {
    if (e.ctrlKey || e.metaKey) return;
    const a = this.a,
      code = e.code;
    if (a.ready && this.field.key(e)) return;
    if (code === 'Escape') {
      if (this.panelId) this.panel();
      else if (document.body.classList.contains('clean')) this.setHidden(false);
      else if (a.mode === 'free') a.resume();
      else if (a.mode === 'film') a.pause();
      this.wake();
      return;
    }
    if (
      e.target.closest?.('select,input,[role=slider]') &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Space', 'Home', 'End'].includes(code)
    )
      return;
    if (e.target.closest?.('button') && ['Enter', 'Space'].includes(code)) return;
    if (!a.ready) return;
    if (e.key === '?' || code === 'Slash') {
      this.panel('guide');
      return;
    }
    if (code === 'KeyF') {
      this.fullscreen();
      return;
    }
    if (code === 'Backquote' || code === 'F3') {
      e.preventDefault();
      $('stats').hidden = !$('stats').hidden;
      a.dirty = true;
      this.sync(true);
      return;
    }
    if (a.mode === 'cover') {
      if (code === 'Space' || code === 'Enter') {
        e.preventDefault();
        a.start(true);
      }
      return;
    }
    if (/^Digit[1-8]$/.test(code)) {
      this.go(Number(code.at(-1)) - 1);
      return;
    }
    if (code === 'KeyH') {
      this.setHidden(!document.body.classList.contains('clean'));
      return;
    }
    if (code === 'KeyM') {
      this.mute();
      return;
    }
    if (code === 'KeyP') {
      a.capture();
      return;
    }
    if (code === 'KeyL' && !e.repeat) {
      const lit = (a.view.options.lamp = !a.view.options.lamp);
      $('lamp').checked = lit;
      a.dirty = true;
      this.notify(lit ? 'Grazing light on' : 'Grazing light off', 1180);
      return;
    }
    if (code === 'KeyC') {
      this.panel('chapters');
      return;
    }
    if (code === 'KeyB' && !e.repeat) {
      a.release();
      return;
    }
    if (code === 'KeyR' && !e.repeat && a.mode === 'free') {
      a.resetBall();
      return;
    }
    if (code === 'KeyX' && !e.repeat) {
      a.interact();
      return;
    }
    if (code === 'KeyG' && a.mode === 'free') {
      a.walk.floor();
      return;
    }
    if (code === 'KeyT' && !e.repeat && a.mode === 'free') {
      a.frameLab();
      return;
    }
    if (code === 'KeyV' && !e.repeat) {
      if (a.mode === 'free') a.resume();
      else a.explore();
      return;
    }
    if (code === 'Space' || code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) a.toggle();
      return;
    }
    if (code === 'Home') {
      a.play(0);
      return;
    }
    if (a.mode !== 'free' && code.startsWith('Arrow')) {
      e.preventDefault();
      if (code === 'ArrowUp' || code === 'ArrowDown') {
        a.audio.setMute(false);
        a.audio.volumeTo(clamp(a.audio.volume + (code === 'ArrowUp' ? 0.05 : -0.05)));
        this.sync(true);
      } else a.seek(mod(a.t + (code === 'ArrowRight' ? 5 : -5), 600));
      return;
    }
    if (/^Key[WASDQE]$/.test(code) && a.mode !== 'free') a.explore();
    if (a.mode === 'free') {
      if (code.startsWith('Arrow') || code === 'AltLeft') e.preventDefault();
      this.keys.add(code);
    }
  }
  input() {
    const k = (code) => +this.keys.has(code);
    return {
      forward: clamp(k('KeyW') - k('KeyS') + this.stick[1], -1, 1),
      side: clamp(k('KeyD') - k('KeyA') + this.stick[0], -1, 1),
      lift: k('KeyE') - k('KeyQ') + this.lift,
      pan: k('ArrowLeft') - k('ArrowRight'),
      tilt: k('ArrowUp') - k('ArrowDown'),
      fast: k('ShiftLeft') || k('ShiftRight'),
      slow: k('AltLeft') || k('AltRight'),
    };
  }
  pointing(a) {
    const c = a.canvas,
      pt = (e) => ({ x: e.clientX, y: e.clientY }),
      dist = () => {
        const [a, b] = Array.from(this.tracking.values());
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
    bind(c, 'pointerdown', (e) => {
      if (!a.ready || a.mode === 'cover' || e.button > 0) return;
      if (document.body.classList.contains('clean')) this.setHidden(false);
      c.setPointerCapture(e.pointerId);
      this.tracking.set(e.pointerId, pt(e));
      this.drag = { x: e.clientX, y: e.clientY, turned: false, t: now(), drive: a.wing.grab(e) };
      if (this.tracking.size === 2) this.pinch = dist();
    });
    bind(c, 'pointermove', (e) => {
      const old = this.tracking.get(e.pointerId);
      if (!old || !this.drag) return;
      this.tracking.set(e.pointerId, pt(e));
      if (this.tracking.size === 2) {
        if (a.mode !== 'free') a.explore();
        this.drag.drive = null;
        let d = dist();
        a.walk?.zoom((this.pinch - d) * 0.156);
        this.pinch = d;
        this.drag.turned = true;
        return;
      }
      const d = Math.hypot(e.clientX - this.drag.x, e.clientY - this.drag.y);
      if (!this.drag.turned && d < 4) return;
      if (a.mode !== 'free') a.explore();
      if (!this.drag) return;
      this.drag.turned = true;
      if (this.drag.drive) {
        a.wing.stop();
        this.drag.drive(e.clientX - this.drag.x, e.clientY - this.drag.y);
        this.wake();
        return;
      }
      const scale = e.pointerType === 'touch' ? 2.38 : 1.27;
      a.walk?.look((e.clientX - old.x) * scale, (e.clientY - old.y) * scale);
    });
    const finish = (e) => {
      const ok = this.tracking.delete(e.pointerId);
      if (ok && e.type === 'pointerup' && this.drag && !this.drag.turned && now() - this.drag.t < 340) {
        if (a.mode === 'free') {
          if (a.wing?.tapAt(e)) this.wake();
          else if (a.byCase(4.2)) a.toggleCabinet();
          else if (a.pose.room === 'O' && this.panelId !== 'lab') this.panel('lab');
          else this.wake();
        } else if (e.pointerType !== 'touch') a.toggle();
      }
      if (!this.tracking.size) this.drag = null;
    };
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) bind(c, ev, finish);
    bind(
      c,
      'wheel',
      (e) => {
        if (a.mode === 'free') {
          e.preventDefault();
          a.walk.zoom(e.deltaY * 0.026);
        }
      },
      { passive: false }
    );
    const pad = $('pad');
    const apply = (e) => {
      const b = pad.getBoundingClientRect(),
        dx = e.clientX - (b.x + b.width / 2),
        dy = e.clientY - (b.y + b.height / 2),
        r = b.width * 0.357;
      const m = Math.max(r, Math.hypot(dx, dy));
      this.stick = [dx / m, -dy / m];
      pad.firstElementChild.style.transform = 'translate(' + (dx * r) / m + 'px,' + (dy * r) / m + 'px)';
    };
    bind(pad, 'pointerdown', (e) => {
      pad.setPointerCapture(e.pointerId);
      apply(e);
    });
    bind(pad, 'pointermove', (e) => {
      if (pad.hasPointerCapture(e.pointerId)) apply(e);
    });
    bind(pad, 'lostpointercapture', () => {
      this.stick = [0, 0];
      pad.firstElementChild.style.transform = '';
    });
    for (const [id, sign] of [
      ['rise', 1],
      ['sink', -1],
    ]) {
      bind($(id), 'pointerdown', (e) => {
        this.lift = sign;
        $(id).setPointerCapture(e.pointerId);
      });
      bind($(id), 'lostpointercapture', () => (this.lift = 0));
    }
  }
  lab(a) {
    const set = (el, key, fn) => {
      for (const b of $(el).children)
        action(b, () => {
          fn(b.dataset[key]);
          this.labSync();
        });
    };
    set('objects', 'solid', (n) => {
      a.manual.solid = Number(n);
      a.manual.scale = 1.51;
      a.manual.plan = 0;
    });
    set('display', 'style', (s) => {
      a.manual.mode = s;
      a.manual.section = +(s === 'section');
    });
    set('axis', 'axis', (n) => (a.manual.axis = +n));
    on('labels', () => {
      a.manual.labels = !a.manual.labels;
      this.labSync();
    });
    on('spin', () => {
      a.manual.spin = !a.manual.spin;
      this.labSync();
    });
    on('resetLab', () => a.labReset());
    on('frameLab', () => a.frameLab());
    bind($('slice'), 'pointerup', (e) => e.target.blur());
    bind($('slice'), 'input', (e) => {
      Object.assign(a.manual, { slice: +e.target.value, section: 1, mode: 'section' });
      this.labSync();
    });
    const strip = $('rotate');
    const adjust = (n) => {
      a.manual.spin = false;
      a.manual.angle[a.manual.axis] += n;
      this.labSync();
    };
    bind(strip, 'pointerdown', (e) => {
      this.turn = e.clientX;
      strip.setPointerCapture(e.pointerId);
    });
    bind(strip, 'pointermove', (e) => {
      if (strip.hasPointerCapture(e.pointerId)) {
        adjust((e.clientX - this.turn) * 0.013);
        this.turn = e.clientX;
      }
    });
    bind(strip, 'keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        adjust(e.key === 'ArrowRight' ? 0.047 : -0.047);
      }
    });
  }
  labSync() {
    const a = this.a,
      s = a.manual;
    if (!s) return;
    for (const [section, key, state] of [
      ['objects', 'solid', 'solid'],
      ['display', 'style', 'mode'],
      ['axis', 'axis', 'axis'],
    ]) {
      for (const b of $(section).children) {
        const active = b.dataset[key] === String(s[state]);
        b.classList.toggle('on', active);
        b.setAttribute('aria-pressed', active);
      }
    }
    $('slice').value = s.slice;
    $('sliceValue').textContent = s.slice.toFixed(2);
    $('spin').textContent = s.spin ? 'Pause' : 'Animate';
    $('labels').classList.toggle('on', s.labels);
    $('counts').hidden = !s.labels;
    $('rotate').setAttribute('aria-valuenow', Math.round((mod(s.angle[s.axis], TAU) * 180) / PI));
  }
  sync(force = false) {
    const a = this.a;
    if (!a.ready) return;
    const t = now();
    if (!force && t < this.syncAt) return;
    this.syncAt = t + 81;
    this.field?.sync();
    const sec = a.t,
      i = chapter(sec);
    if (!this.scrubbing) $('scrub').value = sec;
    $('rail').style.setProperty('--time', sec / 6 + '%');
    if (force || this.act !== i) {
      $('current').textContent = chapters[i][1];
      this.act = i;
      for (const b of $('list').children) b.classList.toggle('selected', +b.dataset.idx === i);
    }
    $('elapsed').textContent = format(sec);
    $('scrub').setAttribute('aria-valuetext', format(sec) + ' · ' + chapters[i][1]);
    if (a.mode === 'free') {
      const c = a.pose.room === 'C',
        o = a.pose.room === 'O',
        f = a.pose.room === 'F';
      const course = a.wing?.trail;
      const ballLabel = course?.on
        ? course.hold
          ? 'Continue'
          : course.phase === 'ready'
            ? 'Lift & roll'
            : course.phase === 'perched'
              ? 'Roll ball'
              : course.phase === 'home'
                ? 'Retrieve'
                : 'Pause ball'
        : 'Drop ball';
      const release = $('throw');
      if (release.querySelector('span').textContent !== ballLabel) {
        release.querySelector('span').textContent = ballLabel;
        release.title = ballLabel + ' (B)';
      }
      const part = a.byStudy(),
        box = a.byCase(5.9),
        well = c && a.pose.p.distanceTo(drip) < 7;
      $('labToggle').hidden = !o;
      $('context').hidden = !!a.wing?.place || !(part || box || well || f);
      if (part || box || well || f) {
        const verb = part
          ? a.walk.inspect?.dir > 0
            ? 'Pull back'
            : 'Inspect'
          : box
            ? a.shutter > 0.5
              ? 'Close cabinet'
              : 'Open cabinet'
            : well
              ? 'Make ripple'
              : a.freeFold
                ? 'Hold fold'
                : 'Fold';
        $('context').querySelector('span').textContent = verb;
        $('context').ariaLabel = verb;
        icon('context', part ? 'loupe' : box ? 'door' : well ? 'ball' : 'cube');
      }
      if (o && this.panelId === 'lab' && a.manual?.labels) {
        const u = a.instrument.info;
        $('counts').textContent =
          u.mode === 'section'
            ? u.section[0] + ' vertices · ' + u.section[1] + ' edges · ' + u.section[2] + ' faces'
            : u.vertices + ' vertices · ' + u.edges + ' edges · perspective';
      } else if (!o && this.panelId === 'lab') this.panel();
    }
    if (force) {
      icon('mute', a.audio.muted || !a.audio.volume ? 'silent' : 'sound');
      $('volume').value = $('prefVolume').value = a.audio.volume * 100;
      $('quality').value = a.quality;
      $('res').textContent =
        a.view.size.w +
        ' × ' +
        a.view.size.h +
        ' · ' +
        (a.quality === 'auto' ? 'Adaptive' : 'Fixed') +
        ' · WebGL 2';
    }
    if (!$('stats').hidden) {
      const s = a.state(),
        mb = performance.memory?.usedJSHeapSize;
      const windows = a.frametimes.slice().sort((x, y) => x - y);
      const q = (x) => (windows.length ? (windows[Math.floor(x * windows.length)] * 1000).toFixed(1) : '—');
      $('stats').textContent = [
        s.mode.toUpperCase() + '    ' + s.time.toFixed(2) + ' / 600    ' + s.room + '   ' + s.chart,
        s.w +
          '×' +
          s.h +
          ' ' +
          s.display +
          '    ' +
          s.fps.toFixed(1) +
          ' fps    ' +
          (1000 / (s.fps || 60)).toFixed(1) +
          ' ms',
        'p50 / p95 ' + q(0.5) + ' / ' + q(0.95) + ' ms     CPU ' + (s.cpuMs || 0).toFixed(1) + ' ms',
        s.calls +
          ' draws    ' +
          Math.round(s.triangles * 0.001) +
          'k triangles    ' +
          s.views +
          ' portals / ' +
          s.depth +
          ' deep',
        s.geo +
          ' meshes    ' +
          s.tex +
          ' textures    ' +
          (mb ? Math.round(mb / 1048576) + ' MiB JS' : 'JS heap n/a'),
        (s.mp || 0).toFixed(2) + ' MP views     ~' + s.framebufferMiB + ' MiB targets',
        'sound ' + s.audio.decoded.length + ' sources · ' + s.audio.state + ' · rms ' + s.audio.rms.toFixed(4),
      ].join('\n');
    }
    if (
      !this.panelId &&
      !this.scrubbing &&
      t - this.last > (a.mode === 'free' ? 4050 : 2700) &&
      (a.mode === 'film' || (a.mode === 'free' && !a.touch))
    )
      document.body.classList.add('idle');
  }
}
