// The same chapter clock, score, controls and interactive layers, with a 2D
// projection screen instead of an active 3D context. Media is requested only
// for this player. Nothing here probes a device model or collects telemetry.
((L) => {
  const { sin, cos, PI, ease, clamp } = L.math;
  const query = new URLSearchParams(location.search);
  const sheetOnly = query.get('compat') === 'frames';
  const W = 1024,
    H = 576;
  const fade = (a, b, t) => ease((t - a) / (b - a));
  const redraw = () => L.redraw?.();
  const stage = () => document.getElementById('stage');
  L.useMovie = () => {
    if (query.get('compat') === '1' || sheetOnly) return true;
    let gl;
    try {
      gl = document.createElement('canvas').getContext('webgl2', { antialias: false });
      return (
        !gl ||
        gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096 ||
        !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
      );
    } catch {
      return true;
    } finally {
      try {
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {}
    }
  };
  let stalled = 0;
  L.watchFrames = (ms) => {
    if (!L.audioActive || L.coda || document.hidden) {
      stalled = 0;
      return false;
    }
    // Allow a slow shader compile. Sustained sub-6-fps rendering, including
    // drivers that return only every few seconds, should switch automatically.
    stalled = ms > 169 ? stalled + Math.min(ms, 515) : Math.max(0, stalled - 173);
    if (stalled >= 2850) {
      L.recover?.();
      return true;
    }
    return false;
  };
  // There are two independent sources in the split shot and one elsewhere.
  // Keep a short lookahead and release old decoders at chapter boundaries.
  const pool = new Map();
  const unusablePictures = new Set();
  function release(id) {
    const entry = pool.get(id);
    if (!entry) return;
    entry.closed = true;
    const { video } = entry;
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
    for (const img of entry.images.values()) {
      img.onload = img.onerror = null;
    }
    entry.images.clear();
    pool.delete(id);
  }
  function medium(id) {
    if (pool.has(id)) return pool.get(id);
    const v = document.createElement('video');
    const o = {
      id,
      images: new Map(),
      video: null,
      failed: false,
      waiting: false,
      presented: -1,
      videoAt: 0,
      sampledAt: 0,
      lastDraw: 0,
      first: performance.now(),
    };
    pool.set(id, o);
    if (sheetOnly || unusablePictures.size >= 2 || !v.canPlayType('video/mp4; codecs="avc1.42E01E"')) {
      o.failed = true;
      return o;
    }
    o.video = v;
    v.preload = 'auto';
    v.defaultMuted = v.muted = true;
    v.playsInline = true;
    v.disableRemotePlayback = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.className = 'filmBuffer';
    v.tabIndex = -1;
    const fail = () => {
      if (!o.closed) {
        o.failed = true;
        v.pause();
        redraw();
      }
    };
    o.fail = fail;
    v.addEventListener('error', fail);
    for (const event of ['loadeddata', 'canplay', 'seeked', 'playing', 'ended'])
      v.addEventListener(event, () => {
        if (!o.closed) redraw();
      });
    document.body.appendChild(v);
    v.src = L.asset('cinema/' + id + '.mp4');
    v.load();
    return o;
  }
  const frameAt = (o, t, duration) => {
    const j = Math.max(0, Math.min(Math.ceil(4 * duration) - 1, Math.floor(t * 4 + 0.0001)));
    const id = Math.floor(j / 32);
    const request = (i) => {
      if (!o.images.has(i)) {
        const img = new Image();
        img.onload = redraw;
        img.onerror = redraw;
        img.decoding = 'async';
        img.src = L.asset('frames/' + o.id + '-' + String(i).padStart(2, '0') + '.jpg');
        o.images.set(i, img);
      }
      return o.images.get(i);
    };
    const sheet = request(id);
    if (j % 32 >= 19 && (id + 1) * 8 < duration) request(id + 1);
    for (const i of o.images.keys()) if (i < id - 1 || i > id + 1) o.images.delete(i);
    if (!sheet.complete || !sheet.naturalWidth) return null;
    return [sheet, (j % 4) * 416, Math.floor((j % 32) / 4) * 234, 416, 234];
  };
  function pixels(o, time, duration, running, rate) {
    const v = o.video,
      t = Math.min(duration - 1 / 24, Math.max(0, time));
    // Some WebKit video backends report successful playback but supply only
    // one pixel. Once two different clips fail, skip the remaining downloads.
    // The smallest usable alternative is already a 416 by 234 image.
    if (v && !o.failed && v.readyState >= 2 && !v.seeking && (v.videoWidth < 416 || v.videoHeight < 234)) {
      unusablePictures.add(o.id);
      o.fail();
    }
    // Some decoders advance currentTime while repeatedly returning the very
    // same picture. Measure presented frames independently of the media clock.
    if (v && !o.failed && typeof v.getVideoPlaybackQuality === 'function') {
      const stamp = performance.now();
      if (!running || document.hidden || v.ended || t >= duration - 0.55) {
        o.videoAt = 0;
        o.sampledAt = 0;
      } else if (stamp - o.sampledAt >= 265) {
        o.sampledAt = stamp;
        try {
          const quality = v.getVideoPlaybackQuality();
          const seen = quality.totalVideoFrames - quality.droppedVideoFrames;
          if (!o.videoAt || seen !== o.presented) {
            o.presented = seen;
            o.videoAt = stamp;
          } else if (stamp - o.videoAt > 1740 && v.readyState >= 2 && !v.seeking) o.fail();
        } catch {}
      }
    }
    if (v && !o.failed) {
      if (v.readyState >= 1) {
        const delta = Math.abs(v.currentTime - t);
        if (!v.seeking && delta > (running ? 0.29 : 0.031)) {
          try {
            v.currentTime = t;
          } catch {}
        }
        if (v.playbackRate !== rate)
          try {
            v.playbackRate = rate;
          } catch {}
        if (running && !o.waiting && v.paused && !v.ended) {
          o.waiting = true;
          v.play()
            .catch((err) => {
              if (!o.closed && err.name !== 'AbortError') o.fail();
            })
            .finally(() => {
              o.waiting = false;
            });
        }
        if (!running && !v.paused) v.pause();
        if (v.readyState >= 2 && !v.seeking && delta < 0.44) {
          o.lastDraw = performance.now();
          o.path = 'film';
          return [v, 0, 0, v.videoWidth, v.videoHeight];
        }
      }
      // Allow short decoder seeks without flashing a coarser image.
      if (performance.now() - o.lastDraw < 214 && o.lastDraw > 0) return null;
    }
    o.path = 'frames';
    return frameAt(o, t, duration);
  }
  const freeze = () => {
    for (const { video } of pool.values()) if (video && !video.paused) video.pause();
  };
  L.freezeMovies = freeze;
  // When the viewer takes the pencil, re-paint the same artwork immediately.
  // This layer stays live even on a computer with no usable video decoder.
  let paper = null;
  function drawPage(g, t) {
    const raw = t - 7.2,
      f = L.river.local(raw),
      v = L.river;
    const a = 0.666,
      b = 0.061,
      c = -0.093,
      d = 0.614,
      tx = 118,
      ty = 4;
    v.hit = (nx, ny) => {
      const x = nx * W - tx,
        y = ny * H - ty,
        det = a * d - b * c;
      return [(d * x - c * y) / det, (a * y - b * x) / det];
    };
    if (!v.changed) return;
    if (!paper) {
      paper = document.createElement('canvas');
      paper.width = 1280;
      paper.height = 768;
    }
    L.drawPaper(paper.getContext('2d'), raw);
    g.save();
    const wood = g.createLinearGradient(0, 0, 28, H);
    wood.addColorStop(0, '#ab6e36');
    wood.addColorStop(0.6, '#e8b260');
    wood.addColorStop(1, '#b27235');
    g.fillStyle = wood;
    g.fillRect(0, 0, W, H);
    for (let i = -20; i < 160; i++) {
      g.strokeStyle = i % 3 ? '#ffe3a42e' : '#81432325';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(0, i * 4.6);
      g.lineTo(W, i * 4.6 + 36 + 4 * sin(i * 3));
      g.stroke();
    }
    g.transform(a, b, c, d, tx, ty);
    g.shadowBlur = 20;
    g.shadowColor = '#351a14aa';
    g.shadowOffsetY = 9;
    g.drawImage(paper, 0, 0);
    if (f > 5.62 && f < 10.07) {
      const u = fade(6.49, 9.13, f);
      const [x, y] = v.path(u, 1);
      g.translate(x, y + 530 * (1 - fade(5.62, 6.49, f) + fade(9.14, 10.07, f)));
      g.rotate(-0.54 + 0.083 * sin(u * 9));
      const coat = g.createLinearGradient(0, -20, 0, 20);
      coat.addColorStop(0, '#1e6081');
      coat.addColorStop(0.34, '#267c9a');
      coat.addColorStop(1, '#082433');
      g.fillStyle = coat;
      g.fillRect(62, -18, 448, 36);
      g.fillStyle = '#e6ae62';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(64, -18);
      g.lineTo(64, 18);
      g.closePath();
      g.fill();
      g.fillStyle = '#1c4a67';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(19, -6);
      g.lineTo(19, 6);
      g.closePath();
      g.fill();
    }
    g.restore();
  }
  function look(g, t) {
    const [dx, dy] = L.gaze();
    if (Math.abs(dx) + Math.abs(dy) < 0.01) return;
    g.save();
    for (const side of [-1, 1]) {
      const cx = W * (0.5 + side * 0.062),
        cy = H * 0.491;
      g.fillStyle = '#090e19';
      g.beginPath();
      g.ellipse(cx, cy, 27.3, 10.1, 0, 0, PI * 2);
      g.fill();
      const x = cx + dx * 16.1,
        y = cy - dy * 4;
      const iris = g.createRadialGradient(x, y, 0, x, y, 13.2);
      for (const [f, color] of [
        [0, '#111722'],
        [0.4, '#141d2e'],
        [0.48, '#f9ffff'],
        [0.54, '#ffbd55'],
        [0.8, '#fff5d7'],
        [1, '#ffd388'],
      ])
        iris.addColorStop(f, color);
      g.shadowBlur = 9;
      g.shadowColor = '#ebbd6e';
      g.fillStyle = iris;
      g.beginPath();
      g.arc(x, y, 11.24, 0, 2 * PI);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x - 2.4, y - 3.6, 1.94, 0, 2 * PI);
      g.fill();
    }
    g.restore();
  }
  function experiment(g, id, beat, t) {
    const growth = id === 'dominoes' && L.ratio !== 1.5;
    const angle = id === 'aim' && L.angle !== 1;
    const calendar = id === 'calendar' && L.timeline !== 0;
    if (!growth && !angle && !calendar) return;
    g.save();
    const ground = g.createLinearGradient(0, 20, 0, H);
    const dark = calendar ? '#162337' : growth ? '#303634' : '#101831';
    ground.addColorStop(0, dark);
    ground.addColorStop(1, '#050b19');
    g.fillStyle = ground;
    g.fillRect(0, 0, W, H);
    const title = (text, x, y, size = 40, color = '#fff') => {
      g.fillStyle = color;
      g.font = '500 ' + size + 'px Arial';
      g.fillText(text, x, y, 870);
    };
    const line = (x, y, u, v, color, w) => {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(u, v);
      g.stroke();
    };
    if (growth) {
      const n = beat === 0 ? 8 : beat === 1 ? Math.min(30, 6 + Math.floor(t * 1.47)) : 30;
      title('Each domino is ' + L.ratio.toFixed(2) + '× taller', 52, 90);
      title('No. ' + n + '    ' + L.distance(0.01 * L.ratio ** (n - 1)), 54, 132, 27, '#ffba6a');
      line(46, 445, W - 48, 445, '#d1d9cc', 2);
      for (let j = 0; j < n; j++) {
        const h = Math.max(2, 272 * L.ratio ** (j - n + 1));
        g.save();
        g.translate(72 + j * (861 / n), 444);
        const fall = beat === 1 ? fade(j * 0.62, j * 0.62 + 1.2, t) : 0;
        g.rotate(fall * (j === n - 1 ? 0.18 : 0.57));
        const w = Math.min(22, h * 0.24);
        g.fillStyle = j === n - 1 ? '#ff9145' : '#fbecd6';
        g.fillRect(-w / 2, -h, w, h);
        line(-w / 2, -h * 0.49, w / 2, -h * 0.49, '#392738', 1.4);
        if (h > 34) {
          g.fillStyle = '#32253a';
          g.beginPath();
          g.arc(0, -h * 0.74, w * 0.16, 0, PI * 2);
          g.fill();
        }
        g.restore();
      }
    } else if (angle) {
      const r = beat === 0 ? 1 : beat === 1 ? 10 : 384400000;
      title('Off by ' + L.angle.toFixed(2) + '°', 51, 98, 48);
      title(
        'At ' + (beat === 2 ? 'the Moon' : r + ' m') + ' the gap is ' + L.offset(r),
        53,
        145,
        29,
        '#f9ce79',
      );
      const dx = 814,
        dy = (150 * L.angle) / 5,
        end = fade(0.05, 3.45, t);
      for (let j = 0; j < 230; j++)
        ((g.fillStyle = '#dfedff83'), g.fillRect((j * 31.69) % 1000, 155 + ((j * 170.5) % 306), 1.8, 1.8));
      const y = 379;
      line(86, y, 900, y, '#80baff', 2.4);
      line(86, y, 86 + dx * end, y - dy * end, '#ffb468', 4);
      line(900, y, 900, y - dy * end, '#ffde9c', 3);
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(86 + end * dx, y - dy * end, 7, 0, PI * 2);
      g.fill();
      title('Illustration with an enlarged angle', 82, 436, 18, '#acc5df');
    } else {
      title(L.timeline === 1 ? 'Steady progress' : 'Slower acceleration', 48, 79);
      title('One year, 365 days', 51, 119, 24, '#9ddcfa');
      for (let m = 0; m < 12; m++) {
        const days = new Date(2027, m + 1, 0).getDate();
        const width = 906 / 12;
        const f = fade(0, 4, t);
        const vol = L.timeline === 2 ? 0.32 + 0.68 * (m / 11) ** 2 : 0.73;
        const h = 220 * (0.54 + f * (vol - 0.54));
        for (let j = 0; j < days; j++) {
          g.fillStyle = 'hsl(' + (192 + m * 2) + ' 75% ' + (45 + j * 0.94) + '%)';
          g.fillRect(
            55 + m * width + (j % 5) * 13.8,
            405 - h + (Math.floor(j / 5) * h) / 7,
            11.9,
            h / 7 - 2,
          );
        }
        title('JFMAMJJASOND'[m], 79 + width * m, 438, 18, '#c9efff');
      }
    }
    g.restore();
  }
  function screen(d) {
    let canvas = stage(),
      g;
    try {
      g = canvas.getContext('2d', { alpha: false });
    } catch {}
    if (!g) {
      canvas = document.createElement('canvas');
      canvas.id = 'movie';
      canvas.setAttribute('aria-hidden', 'true');
      stage().after(canvas);
      g = canvas.getContext('2d', { alpha: false });
      stage().style.opacity = '0';
    }
    if (!g) throw Error('This browser cannot display a 2D canvas.');
    canvas.width = W;
    canvas.height = H;
    g.fillStyle = 'white';
    g.fillRect(0, 0, W, H);
    const duration = d.R.map((r) => r.def.beats.reduce((a, b, i) => a + L.length(r.def, i), 0));
    const pageStarts = d.R.map((r) =>
      r.def.beats.map((b, i) => r.def.beats.slice(0, i).reduce((a, b, j) => a + L.length(r.def, j), 0)),
    );
    let previous = '';
    const fill = (parts) => {
      if (!parts) return false;
      g.drawImage(...parts, 0, 0, W, H);
      return true;
    };
    return (playing) => {
      const row = d.R[d.cur],
        i = row.s.beat,
        t = row.s.since(i);
      const c = L.coda;
      const theater = c?.choice === 'theater';
      if (c?.choice && !theater && (c.still || c.elapsed > 19)) {
        const final = medium('theater');
        if (final.failed) frameAt(final, c.still ? 14.35 : 0, 16);
      }
      if (c?.choice && !theater && (c.still || c.elapsed >= 12.64)) {
        freeze();
        return;
      }
      const id = c ? c.choice || 'skies' : row.def.id;
      const seconds = theater ? 16 : c ? (c.choice ? 13 : 12) : duration[d.cur];
      const time = c
        ? c.choice
          ? c.elapsed
          : c.time
        : pageStarts[d.cur][i] + Math.min(t, L.length(row.def, i) - 0.052);
      const running = c ? !c.still && !document.hidden : playing;
      const speed = c ? 1 : L.rate;
      const compare = id === 'futures' && (i === 0 || (i === 2 && t >= 15.35));
      const current = medium(id),
        keep = [id];
      let side = null;
      if (id === 'futures') {
        side = medium('riverbank');
        keep.push('riverbank');
        if (i === 0) L.cityPosition = L.city ?? 0.497 + 0.143 * sin(time * 0.24 - 0.35);
      }
      const warm =
        seconds - time < 3.4 && !c && d.cur < d.R.length - 1
          ? d.R[d.cur + 1].def.id
          : id === 'questions' && i === 2 && t >= 7.8
            ? 'skies'
            : null;
      if (warm) {
        keep.push(warm);
        const next = medium(warm);
        if (next.failed) frameAt(next, 0, duration[d.cur + 1] || 12);
      }
      if (id === 'skies' && time > 1.5)
        for (const key of ['apply', 'cancel']) {
          keep.push(key);
          medium(key);
        }
      for (const key of pool.keys()) if (!keep.includes(key)) release(key);
      const frame = pixels(current, time, seconds, running, speed);
      const other = side && compare ? pixels(side, time, seconds, running, speed) : null;
      if (side && !compare) side.video?.pause();
      d.media = { id, path: current.path, time, ready: !!frame, other: side?.path };
      if (!frame && previous !== id) {
        g.fillStyle = id === 'office' ? 'white' : '#091223';
        g.fillRect(0, 0, W, H);
        g.fillStyle = id === 'office' ? 'black' : '#dbeaf9';
        g.textAlign = 'center';
        g.font = '38px Arial';
        g.fillText(id === 'office' ? 'The Future of AI' : row.def.title, W / 2, H * 0.43);
        g.font = '18px Arial';
        g.fillStyle = '#848c99';
        g.fillText(id === 'office' ? 'An Overview' : 'Loading scene…', W / 2, H * 0.545);
        g.textAlign = 'start';
      }
      if (frame && (!compare || other)) {
        fill(frame);
        previous = id;
        if (compare) {
          const split = i === 0 ? L.cityPosition : -0.04 + (0.04 + L.split) * fade(15.35, 16.44, t);
          const x = clamp(split) * W;
          g.save();
          g.beginPath();
          g.rect(x, 0, W - x, H);
          g.clip();
          fill(other);
          g.restore();
          if (split >= 0) {
            g.fillStyle = '#326ef5';
            g.fillRect(x - 1.5, 0, 3, H);
            g.beginPath();
            g.arc(x, H / 2, 7.6, 0, PI * 2);
            g.fillStyle = 'white';
            g.fill();
          }
        }
        if (theater) L.deskDrawing(g, frame[0]?.currentTime ?? Math.floor(time * 4) / 4);
        if (id === 'selectall' && i === 3 && t > 33.54 && L.tracking) look(g, t - 6);
      }
      if (id === 'tuesday' && i === 1 && t >= 11.04) drawPage(g, t);
      experiment(g, id, i, t);
      if (id === 'office' && i === 0 && t < 0.26) {
        g.fillStyle = '#fff';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#3069bf';
        g.fillRect(0, 563, W, 13);
        g.textAlign = 'center';
        g.fillStyle = '#000';
        g.font = '51px Arial';
        g.fillText('The Future of AI', 512, 257);
        g.font = '23.5px Arial';
        g.fillStyle = '#7f7f7f';
        g.fillText('An Overview', 512, 323);
        L.coffee(g, 0.275);
        g.textAlign = 'start';
        g.font = '12px Arial';
        g.fillText('1', 986, 549);
      }
    };
  }

  // Keep the deck interface narrow. Cut, scrub and automatic playback all
  // consult the exact same 50 cues as the native renderer.
  function flatDeck(audio, initial) {
    const callbacks = new Set(),
      scenes = L.scenes;
    const R = scenes.map((def, index) => {
      const s = {
        n: def.beats.length,
        t: 0,
        beat: 0,
        dir: 1,
        _since: [],
        p: [],
        since(j) {
          return this._since[j] || 0;
        },
      };
      const row = {
        s,
        def,
        i: index,
        ready: true,
        inst: {},
        async init() {},
        park() {},
        reset(i) {
          s.beat = i;
          s.t = 0;
          s.p = Array(s.n).fill(0);
          s._since = Array(s.n).fill(0);
          for (let b = 0; b < i; b++) {
            const len = L.length(def, b);
            s.p[b] = 1;
            s._since[b] = len;
            s.t += len;
          }
        },
        step(dt) {
          const i = s.beat,
            b = def.beats[i];
          s.t += dt;
          s._since[i] += dt;
          s.p[i] = clamp((s._since[i] - (b.delay || 0)) / b.dur);
        },
      };
      row.reset(0);
      return row;
    });
    let index = initial.index || 0;
    R[index].reset(initial.i);
    R[index].step(initial.at || 0);
    const notify = () => {
      for (const cb of callbacks) cb();
      redraw();
    };
    const deck = {
      R,
      scenes,
      compatible: true,
      trans: null,
      audio,
      auto: false,
      muted: false,
      ctx: { asset: (name) => window.__ASSETS?.[name] || L.asset('assets/' + name) },
      get cur() {
        return index;
      },
      info() {
        const { def, s } = R[index];
        return { scene: def.id, index, beat: s.beat, title: def.title, notes: def.notes?.[s.beat] || '' };
      },
      on(event, fn) {
        if (event === 'move') callbacks.add(fn);
        return this;
      },
      mute(v) {
        this.muted = v ?? !this.muted;
        audio.mute(this.muted);
      },
      setAuto(v) {
        this.auto = v;
      },
      cut(j) {
        index = j;
        notify();
      },
      jump(id, i = 0) {
        const j = typeof id === 'number' ? id : scenes.findIndex((c) => c.id === id);
        if (R[j]) {
          R[j].reset(i);
          this.cut(j);
        }
      },
      advance() {
        const { s, def } = R[index];
        if (s.beat + 1 < s.n) {
          s.beat++;
          audio.emit?.('beat', { scene: def.id, beat: s.beat });
          notify();
        } else if (index + 1 < R.length) {
          audio.emit?.('transition', {
            name: R[index + 1].def.enterWith || 'fade',
            from: def.id,
            to: R[index + 1].def.id,
            dur: 0.7,
          });
          this.jump(index + 1);
        } else this.auto = false;
      },
      test: { resize: redraw },
    };
    return deck;
  }
  L.startMovie = (initial = null, prior = null) => {
    if (window.__deck?.compatible) return window.__deck;
    const scene = L.cues.find((c) => c.hash === location.hash.slice(1)) || L.cues[0];
    const d = flatDeck(prior?.audio || L.audioFactory(), initial || scene);
    window.__deck = d;
    let draw;
    try {
      draw = screen(d);
    } catch {
      L.unavailable();
      window.ready = true;
      return d;
    }
    if (!prior) {
      L.notes(d, L.scenes);
      L.mount(d);
    } else d.on('move', () => L.address(d.info()));
    const movie = document.getElementById('movie');
    if (movie) stage().after(movie);
    document.getElementById('player').classList.add('compatible');
    let start = null;
    stage().addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0) return;
        start = [e.clientX, e.clientY, performance.now()];
        e.stopImmediatePropagation();
      },
      true,
    );
    stage().addEventListener(
      'pointerup',
      (e) => {
        if (!start || e.button !== 0) return;
        e.stopImmediatePropagation();
        const x = e.clientX - start[0],
          y = e.clientY - start[1];
        if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) L.step(x < 0 ? 1 : -1);
        else if (Math.abs(x) < 12 && Math.abs(y) < 12 && performance.now() - start[2] < 600) L.tap();
        start = null;
      },
      true,
    );
    stage().addEventListener(
      'contextmenu',
      (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        L.step(-1);
      },
      true,
    );
    let last = performance.now();
    const tick = (now) => {
      if (d !== window.__deck) return;
      requestAnimationFrame(tick);
      const dt = L.frame(now - last, d);
      last = now;
      if (dt < 0) {
        freeze();
        return;
      }
      if (dt > 0) {
        const row = d.R[d.cur],
          s = row.s;
        row.step(dt);
        if (d.auto && s.since(s.beat) >= L.length(row.def, s.beat)) d.advance();
        const { scene, beat } = d.info();
        d.audio.update(dt, { scene, beat });
      }
      draw(dt > 0);
      L.display(d);
    };
    requestAnimationFrame(tick);
    redraw();
    window.ready = true;
    return d;
  };
})(window.LBS);
