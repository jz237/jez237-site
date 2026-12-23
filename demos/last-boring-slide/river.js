// One pencil line for the drawing, the landing, the two endings and the title.
// Horizontal samples keep the water navigable, even if a stroke doubles back.
// Nothing in this object is put in a URL, persistent storage or an audio track.
((L) => {
  const { PI, sin, cos, clamp, ease } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a));
  const n = 160;
  const line = new Float32Array(n + 1);
  const original = (u) =>
    508 - 89 * sin(2.45 * PI * u - 0.62) + 59 * sin(4.4 * PI * u + 0.44) + 10 * sin(14.5 * PI * u);
  const figures = [
    [835, 243, 1, '#cf4022'],
    [905, 269, 0.77, '#eea20a'],
  ];
  // Each path starts where the preceding line came off the paper.
  const marks = [
    [
      ...Array.from({ length: 23 }, (_, i) => [Math.sin(i * 0.302) * 19, -Math.cos(i * 0.302) * 21]),
      [13, -17],
      [3, -23],
      [-13, -21],
      [-20, -11],
    ],
    [
      [-7, -2],
      [-6, -3],
    ],
    [
      [6, -3],
      [7, -2],
    ],
    [
      [-6, 7],
      [0, 10],
      [7, 6],
    ],
    [
      [0, 23],
      [-16, 44],
      [-22, 72],
      [17, 72],
      [9, 34],
      [0, 23],
      [-5, 60],
      [5, 47],
      [10, 65],
      [-11, 66],
      [-7, 40],
      [7, 32],
      [2, 54],
    ],
    [
      [-9, 33],
      [-30, 47],
      [-37, 39],
    ],
    [
      [7, 33],
      [33, 50],
      [39, 48],
    ],
    [
      [-10, 74],
      [-16, 101],
      [-24, 100],
    ],
    [
      [8, 72],
      [12, 102],
      [23, 101],
    ],
  ];
  function figure(g, model, q) {
    const [x, y, size, color] = model;
    const f = clamp(q);
    if (g) {
      g.save();
      g.translate(x, y);
      g.scale(size, size);
      g.lineCap = g.lineJoin = 'round';
    }
    let i = 0,
      last = [0, -21];
    const count = marks.reduce((n, list) => n + list.length - 1, 0) * f;
    for (let j = 0; j < marks.length; j++) {
      const path = marks[j];
      if (g) {
        g.strokeStyle = j === 4 ? color : j === 0 ? '#844429' : '#65321c';
        g.globalAlpha = 0.94;
        g.lineWidth = j === 4 ? 9 : j >= 1 && j <= 3 ? 3 : 5;
        g.beginPath();
        g.moveTo(...path[0]);
      }
      for (let h = 1; h < path.length; h++, i++) {
        if (i >= count) break;
        const a = path[h - 1],
          b = path[h],
          w = clamp(count - i);
        last = [a[0] + w * (b[0] - a[0]), a[1] + w * (b[1] - a[1])];
        if (g) g.lineTo(...last);
      }
      if (g) g.stroke();
      if (i >= count) break;
    }
    if (g) g.restore();
    return [x + last[0] * size, y + last[1] * size];
  }
  L.river = {
    figures,
    revision: 0,
    drawing: false,
    changed: false,
    reset() {
      for (let i = 0; i <= n; i++) line[i] = original(i / n);
      this.changed = false;
      this.drawing = false;
      this.previous = null;
      this.revision++;
    },
    at(u) {
      const j = clamp(u) * n;
      const a = Math.min(n - 1, Math.floor(j));
      return line[a] + (line[a + 1] - line[a]) * (j - a);
    },
    path(u, version = 0) {
      return [127 + 1026 * u, this.at(u) + (version ? 9 * sin(19 * PI * u) + 15 * cos(5 * PI * u) : 0)];
    },
    // A tap re-shapes the local bend. A drag joins consecutive points,
    // including coalesced or widely spaced events from touch screens.
    move(x, y) {
      const u = clamp((x - 127) / 1026) * n;
      const v = Math.max(395, Math.min(675, y));
      const [a, b] = this.previous || [u, v];
      const lo = Math.max(0, Math.floor(Math.min(a, u) - 13));
      const hi = Math.min(n, Math.ceil(Math.max(a, u) + 13));
      for (let j = lo; j <= hi; j++) {
        const h = a === u ? 1 : clamp((j - a) / (u - a));
        const d = Math.abs(j - (a + (u - a) * h));
        const weight = 1 - ramp(0.35, 13, d);
        line[j] += weight * (b + (v - b) * h - line[j]);
      }
      this.previous = [u, v];
      this.revision++;
      this.changed = true;
    },
    finish() {
      this.previous = null;
      this.drawing = false;
    },
    local(t) {
      return t < 8 ? Math.max(0, t - 4) : t < 13 ? 4 : t - 9;
    },
    drawFigures(g, t, models = figures) {
      const one = figure(g, models[0], ramp(0.2, 1.82, t));
      const two = figure(g, models[1], ramp(2.04, 3.63, t));
      return t < 1.92 ? one : two;
    },
    paint(g, x, y, w, h, color, width) {
      g.save();
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i <= n; i++) g.lineTo(x + (w * i) / n, y + (line[i] - 508) * h);
      g.stroke();
      g.restore();
    },
  };
  L.river.reset();
})(window.LBS);
window.LBS.weatherTime = (t) => (t < 1.4 ? t : t < 7.4 ? 1.4 : t - 6);

// Match the crayon drawing to the actual projected faces in the 2050 shot.
// The yellow figure grows with the push into the picture.
((L) => {
  const { ease } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a));
  let paper;
  L.memoryShot = (canvas, t) => {
    if (t < 9.16 || t > 14.94) {
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    if (canvas.width !== 1920) {
      canvas.width = 1920;
      canvas.height = 1080;
    }
    const g = canvas.getContext('2d');
    if (!paper) {
      paper = document.createElement('canvas');
      paper.width = 1280;
      paper.height = 768;
    }
    const [[ax, ay], [bx, by]] = L.familyScreen || [
      [0.36239, 0.32239],
      [0.65134, 0.2417],
    ];
    const zoom = ramp(10.65, 13.37, t);
    const [[x, y], [sx, sy, size, color]] = L.river.figures;
    const scale = ((bx - ax) * 1920) / (sx - x);
    const fy = sy + (((by - ay) * 1080) / scale - (sy - y)) * zoom;
    const factor = 1.52 * Math.pow(scale / 1.52, zoom);
    const x0 = 0.5 * 1920 + (ax - 0.5) * 1920 * zoom - (640 + (x - 640) * zoom) * factor;
    const y0 = 0.5 * 1080 + (ay - 0.5) * 1080 * zoom - (384 + (y - 384) * zoom) * factor;
    const target = paper.getContext('2d');
    L.drawPaper(target, 23, [
      [x, y, 1 - 0.19 * zoom, L.river.figures[0][3]],
      [sx, fy, size + (0.85 - size) * zoom, color],
    ]);
    g.fillStyle = '#fff8e9';
    g.fillRect(0, 0, 1920, 1080);
    g.imageSmoothingQuality = 'high';
    g.drawImage(paper, x0, y0, 1280 * factor, 768 * factor);
    canvas.style.opacity = ramp(9.16, 10.08, t) * (1 - ramp(13.4, 14.94, t));
  };
  L.attachPencil = (stage, root, active, play) => {
    let finger = null,
      wasPlaying = false;
    function hit(e) {
      const r = stage.getBoundingClientRect();
      return L.river.hit?.((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    }
    const put = (e, pt) => {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (pt) L.river.move(...pt);
      L.redraw();
    };
    stage.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 || finger !== null || !root.classList.contains('sketching')) return;
        const p = hit(e);
        if (!p || p[0] < 54 || p[0] > 1226 || p[1] < 354 || p[1] > 748) return;
        wasPlaying = active();
        finger = e.pointerId;
        stage.setPointerCapture(finger);
        L.river.drawing = true;
        if (wasPlaying) play(false);
        put(e, p);
      },
      true,
    );
    stage.addEventListener(
      'pointermove',
      (e) => {
        if (finger !== e.pointerId) return;
        put(e, hit(e));
      },
      true,
    );
    for (const evt of ['pointerup', 'lostpointercapture', 'pointercancel']) {
      stage.addEventListener(
        evt,
        (e) => {
          if (finger !== e.pointerId) return;
          if (evt === 'pointerup') put(e, hit(e));
          e.stopImmediatePropagation();
          finger = null;
          L.river.finish();
          if (wasPlaying && root.classList.contains('sketching')) play(true);
          wasPlaying = false;
          L.redraw();
        },
        true,
      );
    }
  };
})(window.LBS);
