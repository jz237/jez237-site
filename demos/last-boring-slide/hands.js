// The drawing and the handoff share a paper boat, a crayon palette and the cut
// of a yellow sleeve. Hands are lit geometry so they cast shadows on the page.
((L) => {
  const { PI, TAU, rng, sin, cos, ease, clamp } = L.math;
  const smooth = (a, b, t) => ease((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const honey = 0xf0ad24,
    teal = 0x066989,
    skin = 0xc8835d;
  function digit(k, parent, c, points, r) {
    const { oval, rod } = k;
    let last;
    points.forEach((p, i) => {
      const w = r * (1 - (0.27 * i) / (points.length - 1));
      oval(parent, c, ...p, w, w, w, 14);
      if (i) rod(parent, c, points[i - 1], p, last, w / last, 14);
      last = w;
    });
  }
  function pencil(k, parent, color) {
    const g = k.group(parent);
    k.cyl(g, 0xeac182, 0, 0.122, 0, 0.056, 0.157, 0.22, 9).rotation.z = PI;
    k.cyl(g, color, 0, 0.036, 0, 0.021, 0.073, 0.034, 10).rotation.z = PI;
    k.cyl(g, color, 0, 0.729, 0, 0.056, 1.062, 1, 6);
    k.cyl(g, 0xf9dd8b, 0, 1.211, 0, 0.058, 0.035, 1, 6);
    return g;
  }
  function drawingHand(k) {
    const { scene, group, oval, rod } = k;
    const h = group(scene),
      tool = pencil(k, h, teal);
    const pencils = [tool, pencil(k, h, 0xcf4022), pencil(k, h, 0xf3ad18)];
    for (const pen of pencils) pen.rotation.set(0.21, 0.06, -0.45);
    h.crayon = (which) => pencils.forEach((pen, j) => (pen.visible = j === which));
    h.crayon(0);
    const fist = group(h, 0.116, 0.225, 0.053);
    oval(fist, skin, 0.246, -0.045, 0.15, 0.236, 0.149, 0.193, 22).rotation.z = -0.26;
    // Thumb and index wrap around the shaft. Three fingertips curl against the page.
    digit(
      k,
      fist,
      skin,
      [
        [0.291, -0.052, 0.248],
        [0.132, -0.023, 0.191],
        [0.024, 0.009, 0.091],
        [-0.013, 0.016, 0.059],
      ],
      0.081,
    );
    digit(
      k,
      fist,
      skin,
      [
        [0.238, 0.011, 0.015],
        [0.128, 0.086, -0.028],
        [-0.008, 0.066, -0.066],
        [-0.066, 0.015, -0.036],
        [-0.066, -0.036, 0.001],
      ],
      0.064,
    );
    for (let i = 0; i < 3; i++)
      digit(
        k,
        fist,
        skin,
        [
          [0.255 + 0.045 * i, -0.008, 0.041 + 0.073 * i],
          [0.151 + 0.036 * i, -0.065, 0.001 + 0.071 * i],
          [0.045 + 0.062 * i, -0.109, -0.012 + 0.072 * i],
          [0.065 + 0.044 * i, -0.147, 0.051 + 0.074 * i],
        ],
        0.057 - 0.005 * i,
      );
    const wrist = [0.502, 0.169, 0.261];
    rod(h, skin, [0.394, 0.176, 0.231], [0.64, 0.184, 0.379], 0.139, 1.02, 22);
    rod(h, honey, wrist, [2.48, 0.41, 1.46], 0.194, 1.44, 22);
    rod(h, 0xffce4d, [0.529, 0.175, 0.277], [0.683, 0.194, 0.372], 0.209, 1.02, 22);
    for (let i = 0; i < 3; i++)
      rod(
        h,
        0xe89d1b,
        [0.562 + i * 0.044, 0.175 + i * 0.005, 0.299 + i * 0.026],
        [0.574 + i * 0.044, 0.18 + i * 0.005, 0.307 + i * 0.026],
        0.212,
        1,
        20,
      );
    k.bake(fist);
    return h;
  }
  const path = (u, version) => L.river.path(u, version);
  function sketch(t) {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 768;
    const g = canvas.getContext('2d'),
      rnd = rng(643);
    const sky = '#4393bf',
      brown = '#9a4e28',
      grass = '#6a9846',
      red = '#d04724',
      gold = '#f4b328';
    g.fillStyle = '#fff8e9';
    g.fillRect(0, 0, 1280, 768);
    function wax(points, c, w = 12) {
      for (let k = 0; k < 4; k++) {
        g.globalAlpha = 0.33;
        g.strokeStyle = c;
        g.lineWidth = (0.44 + 0.38 * rnd()) * w;
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        for (const [x, y] of points) g.lineTo(x + (rnd() - 0.5) * w * 0.79, y + (rnd() - 0.5) * w * 0.69);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    // Sun, birds, shore and the same double red arch as the landing.
    const curve = (x, y, r) =>
      Array.from({ length: 47 }, (_, j) => [
        x + (r + 4 * rnd()) * cos(j * 0.14),
        y + (r + 5 * rnd()) * sin(j * 0.14),
      ]);
    wax(curve(1026, 144, 52), gold, 17);
    for (let i = 0; i < 11; i++) {
      const a = (i * TAU) / 11;
      wax(
        [
          [1026 + 68 * cos(a), 144 + 68 * sin(a)],
          [1026 + (97 + 16 * rnd()) * cos(a), 144 + (97 + 18 * rnd()) * sin(a)],
        ],
        gold,
        12,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = 489 + j * 88,
        y = 126 + sin(j * 3) * 45 + j * 19;
      wax(
        [
          [x - 29, y - 17],
          [x - 11, y - 13],
          [x, y],
          [x + 11, y - 9],
          [x + 31, y - 18],
        ],
        sky,
        7,
      );
    }
    wax(
      [
        [68, 358],
        [170, 343],
        [363, 356],
        [521, 334],
        [854, 342],
        [1022, 337],
        [1204, 359],
      ],
      grass,
      18,
    );
    wax(
      [
        [227, 339],
        [223, 241],
        [356, 239],
        [362, 345],
      ],
      brown,
    );
    wax(
      [
        [202, 249],
        [268, 166],
        [385, 239],
        [209, 242],
      ],
      red,
      17,
    );
    for (let i = 0; i < 11; i++)
      wax(
        [
          [225 + i * 12, 238],
          [224 + i * 12, 232 - Math.min(i, 10 - i) * 10],
        ],
        red,
        9,
      );
    wax(
      [
        [247, 334],
        [245, 275],
        [285, 279],
        [289, 339],
      ],
      brown,
    );
    wax(
      [
        [310, 275],
        [343, 276],
        [340, 298],
        [311, 299],
        [310, 278],
      ],
      sky,
      9,
    );
    for (let [x, y, h] of [
      [146, 353, 130],
      [416, 345, 109],
      [1119, 355, 133],
      [976, 339, 93],
    ]) {
      wax(
        [
          [x, y],
          [x + 5, y - h],
        ],
        brown,
        14,
      );
      for (let a = 0; a < 3; a++) wax(curve(x + 27 * cos(a * 2), y - h + 24 * sin(a * 2), 33), grass, 18);
    }
    for (let j = 0; j <= 2; j++) {
      const x = 519 + j * 136;
      wax(
        [
          [x, 419],
          [x - 9, 284],
        ],
        red,
        15,
      );
    }
    for (let j = 0; j < 2; j++) {
      const x = 513 + j * 136;
      wax(
        [
          [x, 305],
          [x + 26, 272],
          [x + 60, 256],
          [x + 88, 264],
          [x + 136, 306],
        ],
        red,
        13,
      );
      for (let i = 1; i < 5; i++)
        wax(
          [
            [x + i * 27, 351],
            [x + i * 27, 290 - 28 * sin((i * PI) / 5)],
          ],
          red,
          7,
        );
    }
    wax(
      [
        [445, 353],
        [661, 349],
        [898, 362],
      ],
      red,
      18,
    );
    wax(
      [
        [463, 382],
        [667, 376],
        [846, 390],
      ],
      brown,
      8,
    );
    for (let i = 0; i < 16; i++) {
      const x = 84 + rnd() * 1064,
        y = 668 + rnd() * 62;
      wax(
        [
          [x, y],
          [x + 19, y + 4],
          [x + 42, y - 3],
        ],
        sky,
        6,
      );
    }
    return canvas;
  }
  function table(k) {
    const { T, scene, block, rod, group, oval } = k;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const g = c.getContext('2d'),
      r = rng(72);
    g.fillStyle = '#c9915d';
    g.fillRect(0, 0, 1024, 256);
    for (let j = 0; j < 870; j++) {
      const y = r() * 257,
        x = r() * 1428 - 516;
      g.strokeStyle = j % 3 ? '#8b4a261a' : '#ffebb032';
      g.lineWidth = 0.4 + r() * 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 180, y - 2, x + 305, y + 7, x + 479, y - 1);
      g.stroke();
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    const surface = new T.MeshStandardMaterial({ map: tex });
    for (let n = -4; n <= 4; n++) block(scene, surface, 0, -0.069, n * 0.657, 7, 0.138, 0.653);
    const pencils = group(scene);
    for (let j = 0; j < 3; j++) {
      const p = pencil(k, pencils, [0xb7320b, 0x417452, 0xf4ae1e][j]);
      p.rotation.set(-1.57, 0, -0.16 + 0.19 * j);
      p.position.set(-2.15 - j * 0.14, 0.06, 1.15 - 0.21 * j);
    }
    const bottom = group(scene, 2.19, 0.045, -0.54);
    bottom.rotation.y = 0.24;
    block(bottom, 0x8b311f, 0, 0, 0, 0.6, 0.07, 0.39);
    block(bottom, 0xeac3a5, -0.014, 0.05, 0, 0.57, 0.041, 0.372);
    block(bottom, 0xd95832, 0, 0.092, 0, 0.61, 0.044, 0.39);
    const boat = k.boat(scene, -2.067, 0.025, -0.618, 0.396);
    boat.rotation.y = 0.55;
    for (let n = 0; n < 14; n++)
      oval(
        pencils,
        n % 2 ? 0xe9c995 : 0x637678,
        1.879 + r() * 0.23,
        0.019,
        0.41 + r() * 0.29,
        0.012,
        0.011,
        0.024,
      ).rotation.y = r() * 6;
    k.bake(pencils);
  }

  let outline;
  L.drawPaper = (g, raw, models) => {
    outline ??= sketch();
    g.drawImage(outline, 0, 0);
    const t = L.river.local(raw);
    L.river.drawFigures(g, raw, models);

    const river = (version, done, straight, alpha, color) => {
      const count = Math.ceil(done * 161);
      if (!count || alpha < 0.002) return;
      const rnd = rng(714 + version);
      g.save();
      g.lineCap = g.lineJoin = 'round';
      for (let i = 0; i < 9; i++) {
        g.lineWidth = i === 0 ? 22 : i < 5 ? 6 : 3;
        g.strokeStyle = i % 3 ? color : '#4ca0c1';
        g.globalAlpha = alpha * (i ? 0.44 : 0.87);
        g.beginPath();
        for (let j = 0; j <= count; j++) {
          const [x, y] = path(Math.min(done, j / 161), version);
          g.lineTo(x, lerp(y + (i ? 8 * sin(j * 0.07 + i) + 7 * rnd() - 4 : 0), 520, straight));
        }
        g.stroke();
      }
      g.restore();
    };
    const one = L.river.changed && raw >= 4 ? 1 : smooth(0.61, 3.92, t),
      two = smooth(6.49, 9.13, t),
      undo = smooth(10.79, 11.54, t);
    const edit = smooth(5.03, 5.8, t) * (1 - undo);
    river(0, one, edit, 1 - 0.3 * two * (1 - undo), '#0a6994');
    river(1, two, 0, 1 - undo, '#0a588a');
    if (t >= 4.1 && t < 12.75) {
      const click = smooth(4.1, 5.04, t),
        pick = smooth(5.94, 6.51, t),
        watch = smooth(8.8, 10.33, t),
        away = smooth(11.76, 12.75, t);
      const x = 1314 - 473 * click + 192 * pick - 159 * watch + 553 * away;
      const y = 76 + 336 * click - 238 * pick + 193 * watch - 213 * away + sin(PI * watch) * 38;
      const tilt = -0.13 * sin(PI * watch);
      g.save();
      if ((t > 4.97 && t < 5.78) || (t > 10.77 && t < 11.58)) {
        g.strokeStyle = '#2a78f9';
        g.lineWidth = 3;
        g.setLineDash([11, 5]);
        g.strokeRect(88, 389, 1102, 250);
      }
      g.restore();
      g.save();
      g.translate(x, y);
      g.rotate(tilt);
      L.pointer(g, 0, 0, 1.43, t - (t > 9.8 ? 10.77 : 5.03));
      g.restore();
    }
  };

  L.lesson = (ctx) => {
    const k = L.kit(ctx, 0x7c634d, 0xfff3d9, 0xffe3be),
      { T, scene, group, cam, screen, sun, shade, camera, draw } = k;
    table(k);
    const hand = drawingHand(k);
    const sheet = group(scene, 0, 0.027, 0.016);
    sheet.rotation.y = -0.059;

    const w = 3.54,
      h = w * 0.6;
    const card = screen(
      sheet,
      0,
      0,
      0,
      w,
      h,
      (g, width, height, raw) => {
        L.drawPaper(g, raw);
      },
      1280,
    );
    card.rotation.x = -PI / 2;
    const map = card.material.map;
    card.material = new T.MeshStandardMaterial({ map, roughness: 0.92 });
    sun.position.set(-3.3, 8, -3.7);
    sun.intensity = 2.08;
    shade.intensity = 1.72;
    const shadows = sun.shadow.camera;
    Object.assign(shadows, { left: -2.8, right: 2.8, top: 2.8, bottom: -2.8 });
    shadows.updateProjectionMatrix();
    sun.shadow.normalBias = 0.002;
    const ray = new T.Raycaster();
    const pick = (nx, ny) => {
      cam.updateMatrixWorld();
      card.updateWorldMatrix(true, false);
      ray.setFromCamera({ x: nx * 2 - 1, y: 1 - ny * 2 }, cam);
      const uv = ray.intersectObject(card, false)[0]?.uv;
      return uv ? [uv.x * 1280, (1 - uv.y) * 768] : null;
    };
    return (out, raw) => {
      const t = L.river.local(raw);
      const redo = t >= 5.62;
      const u = redo ? smooth(6.49, 9.13, t) : smooth(0.61, 3.92, t);
      const leave = redo ? smooth(9.14, 10.07, t) : smooth(3.93, 4.89, t);
      const enter = redo ? 1 - smooth(5.62, 6.49, t) : 1 - smooth(0, 0.59, t);
      const figures = raw < 4;
      const [x, y] = figures ? L.river.drawFigures(null, raw) : path(u, redo ? 1 : 0);
      hand.crayon(figures ? (raw < 1.92 ? 1 : 2) : 0);
      const pose = sheet.localToWorld(k.V((x / 1280 - 0.5) * w, 0, (y / 768 - 0.5) * h));
      hand.position.copy(pose);
      const lift = figures
        ? 1 - smooth(0.02, 0.2, raw) + 0.3 * sin(PI * smooth(1.82, 2.04, raw)) + smooth(3.63, 3.98, raw)
        : enter + leave;
      hand.position.x += 0.94 * (figures ? 0 : leave);
      hand.position.y += 0.009 + 0.17 * lift;
      hand.position.z += lift * 1.02;
      hand.rotation.y = 0.09 + 0.2 * sin(u * 8.2);
      hand.rotation.z = 0.08 * sin(u * 26.7);
      hand.visible =
        lift < 0.997 && (raw < 8.24 || raw > 13.35) && !(L.river.changed && raw >= 4 && raw < 13.1);
      card.refresh(raw);
      L.river.hit = pick;
      camera(
        0.25 - 0.24 * smooth(0, 12, t),
        3.315 - 0.26 * smooth(3, 11, t),
        1.94,
        -0.035,
        0.05,
        0.069,
        39.3,
      );
      draw(out, t, {
        bloom: 0.078,
        vignette: 0.21,
        grain: 0.018,
        exposure: 1.01,
        fade: 1 - smooth(0, 0.29, raw),
      });
    };
  };
})(window.LBS);

// Match the index finger and thumb in the same camera at the instant of the cut.
// All measurements below are local to the family on the landing.
((L) => {
  const { sin, cos, PI, ease } = L.math;
  const step = (a, b, t) => ease((t - a) / (b - a));
  const mix = (a, b, f) => a + (b - a) * f;
  const skin = 0xc8835d,
    ochre = 0xe9b32b;
  L.handoff = (k, family, mother, son) => {
    const { V, group, cyl, block, oval, rod, boat, human } = k;
    const cast = group(family),
      early = group(cast);
    const adult = human(early, -0.315, 0, -0.06, 0.65, 0xd4522c, 0xb86c47, true);
    const child = human(early, 0.253, 0.099, -0.09, 0.512, ochre, skin);
    child.arms[0][0].visible = false;
    child.body.rotation.y = -0.32;
    adult.body.rotation.y = 0.38;
    adult.head.rotation.x = 0.24;
    const figure = boat(cast, 0, 0.732, 0.2, 0.121);
    block(cast, 0x91603d, 0, 0.695, 0.214, 1.21, 0.062, 0.155);
    block(cast, 0xd28e58, 0, 0.725, 0.214, 1.217, 0.012, 0.163);
    for (let j of [-1, 1]) {
      block(cast, 0x7b4e35, 0.52 * j, 0.315, 0.212, 0.06, 0.69, 0.061);
      for (let n = 0; n < 2; n++) cyl(cast, 0x786454, 0.52 * j, 0.733, 0.173 + 0.08 * n, 0.009, 0.006);
    }
    const grain = group(cast);
    for (let i = 0; i < 52; i++)
      block(
        grain,
        i % 3 === 1 ? 0xb87749 : 0xeaa970,
        0.31 * sin(i * 2.7),
        0.7314,
        0.14 + 0.00287 * i,
        0.18 + 0.08 * sin(i),
        0.0006,
        0.0007,
      );
    k.bake(grain);
    function digit(parent, points, r) {
      for (let i = 0; i < points.length; i++) {
        const radius = r * (1 - 0.1 * i);
        oval(parent, skin, ...points[i], radius, radius * 0.91, radius, 12);
        if (i) rod(parent, skin, points[i - 1], points[i], radius + r * 0.1, radius / (radius + r * 0.1));
      }
    }
    function reach(older) {
      const arm = group(cast),
        palm = group(arm);
      // Coordinates follow the pinch point on the two sides of the folded sail.
      oval(palm, skin, 0.088, 0.039, -0.024, 0.066, 0.032, 0.045, 18).rotation.z = 0.26;
      const index = group(palm),
        thumb = group(palm);
      digit(
        index,
        [
          [0.079, 0.047, -0.038],
          [0.048, 0.051, -0.037],
          [0.014, 0.033, -0.023],
          [0.002, 0.009, -0.014],
        ],
        0.0148,
      );
      digit(
        thumb,
        [
          [0.097, 0.022, 0.002],
          [0.066, 0.013, 0.012],
          [0.032, 0.004, 0.018],
          [0.01, 0, 0.014],
        ],
        0.0185,
      );
      for (let i = 0; i < 3; i++) {
        const x = 0.006 * i,
          z = -0.047 - i * 0.012;
        digit(
          palm,
          [
            [0.091 + x, 0.045, z],
            [0.059 + x * 2, 0.034, z - 0.009],
            [0.045 + x * 2, 0.007, z - 0.006],
            [0.06 + x * 2, -0.003, z],
          ],
          0.014 - 0.001 * i,
        );
      }
      const nail = oval(thumb, 0xe7b58e, 0.013, -0.001, 0.025, 0.009, 0.007, 0.004);
      const top = rod(arm, ochre, [0, 0, 0], [0, 1, 0], 0.06, 1.05, 18);
      const lower = rod(arm, ochre, [0, 0, 0], [0, 1, 0], 0.046, 1.12, 18);
      const cuff = rod(arm, older ? 0x135664 : 0xffce57, [0, 0, 0], [0, 1, 0], 0.053, 1.06, 24);
      const wrist = rod(arm, skin, [0, 0, 0], [0, 1, 0], 0.037, 1.12, 18);
      const elbow = oval(arm, ochre, 0, 0, 0, 0.058, 0.06, 0.058, 18);
      const watch = group(arm);
      if (older) {
        cyl(watch, 0xe2b879, 0, 0.054, 0, 0.032, 0.015, 1, 22);
        cyl(watch, 0x102232, 0, 0.064, 0, 0.027, 0.007, 1, 22);
        rod(watch, 0xf4d78e, [0, 0.068, 0], [-0.012, 0.068, 0.013], 0.00175);
        rod(watch, 0xf4d78e, [0, 0.068, 0], [0.012, 0.068, 0.001], 0.0014);
      }
      const up = V(0, 1, 0);
      function span(tube, a, b) {
        const axis = b.clone().sub(a);
        tube.position.copy(a).lerp(b, 0.5);
        tube.scale.y = axis.length();
        tube.quaternion.setFromUnitVectors(up, axis.normalize());
      }
      const scale = older ? 1.09 : 0.777;
      palm.scale.setScalar(scale);
      for (const limb of [top, lower, cuff, wrist, elbow]) {
        limb.scale.x *= scale;
        limb.scale.z *= scale;
      }
      return (show, hand, pinch, raise) => {
        arm.visible = show;
        if (!show) return;
        palm.position.copy(hand);
        const anchor = older ? V(0.181, 0.955, -0.157) : V(0.157, 0.78, -0.121);
        const joint = V(
          0.258 + 0.126 * (1 - pinch),
          0.717 + (older ? 0.063 : 0) + 0.117 * raise,
          0.095 - 0.04 * (1 - pinch),
        );
        const end = hand.clone().add(V(0.123, 0.048, -0.032).multiplyScalar(scale));
        const carpus = end.clone().lerp(joint, 0.34),
          start = end.clone().lerp(joint, 0.144);
        span(top, anchor, joint);
        span(lower, carpus, joint);
        span(cuff, start, carpus);
        span(wrist, end, carpus);
        elbow.position.copy(joint);
        watch.position.copy(start).lerp(carpus, 0.47);
        watch.rotation.y = -0.46;
        watch.rotation.z = -0.22;
        thumb.rotation.y = 0.32 * (1 - pinch);
        thumb.rotation.x = -0.19 * (1 - pinch);
        index.rotation.x = 0.36 * (1 - pinch);
      };
    }
    const young = reach(false),
      grown = reach(true);
    return (t, enabled) => {
      cast.visible = enabled;
      if (!enabled) {
        mother.body.visible = son.body.visible = true;
        son.arms[0][0].visible = true;
        return;
      }
      const past = t < 3.65;
      mother.body.visible = son.body.visible = !past;
      son.arms[0][0].visible = false;
      early.visible = past;
      const move = step(1.7, 4.96, t),
        pinch = step(4.34, 5.09, t),
        raise = step(5.12, 7.9, t);
      child.head.rotation.x = 0.38;
      child.head.rotation.y = -0.08 - 0.21 * move;
      adult.head.rotation.y = 0.21 * move;
      const center = V(-0.04 + 0.067 * raise, 0.735 + 0.159 * raise, 0.22 - 0.036 * raise);
      figure.position.copy(center);
      figure.rotation.z = -0.066 * raise;
      const hand = center
        .clone()
        .add(
          V(
            0.262 * (1 - move),
            0.082 - 0.013 * (1 - move) + 0.049 * sin(move * PI),
            0.007 - 0.044 * (1 - move),
          ),
        );
      young(past, hand, pinch, raise);
      grown(!past, hand, pinch, raise);
      const zoom = step(0.13, 2.63, t) * (1 - step(6.32, 10.55, t));
      const focus = 1.098 + 0.143 * raise;
      return [
        mix(-2.29, -2.405, zoom),
        mix(1.361, focus + 0.124, zoom),
        mix(1.474, 0.369, zoom),
        mix(-2.5, -2.511, zoom),
        mix(past ? 1.147 : 1.203, focus, zoom),
        mix(-0.205, -0.047, zoom),
        mix(38, 31, zoom),
      ];
    };
  };
})(window.LBS);
