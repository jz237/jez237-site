// Closing sequence. Both renderers use the same pencil samples and bridge plan.
((L) => {
  const { ease, sin, cos, PI, clamp, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a));
  const mix = (a, b, v) => a + (b - a) * v;
  const ink = '#156d9e';
  L.signOff = (canvas, t, still) => {
    const label = document.getElementById('humanity');
    const box = label.getBoundingClientRect(),
      frame = canvas.getBoundingClientRect();
    if (!frame.width || !frame.height) return;
    const px = Math.min(2, Math.max(1, devicePixelRatio || 1));
    const W = Math.round(frame.width * px),
      H = Math.round(frame.height * px);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const g = canvas.getContext('2d');
    g.setTransform(px, 0, 0, px, 0, 0);
    g.clearRect(0, 0, frame.width, frame.height);
    const x = box.left - frame.left,
      y = box.bottom - frame.top + 0.027 * box.height;
    const w = box.width,
      h = box.height;
    const draw = still ? 1 : ramp(0.76, 2.28, t);
    g.save();
    g.beginPath();
    g.rect(x - 4, y - 0.28 * h, draw * (w + 8), 0.57 * h);
    g.clip();
    L.river.paint(g, x, y, w, h * 0.00108, ink, Math.max(1.45, h * 0.033));
    g.restore();
    if (still || t < 2.21 || t > 7.92) return;
    const guide = ramp(3.86, 4.43, t) * (1 - ramp(5.78, 6.26, t));
    const at = x + w * 0.73;
    if (guide > 0) {
      g.save();
      g.globalAlpha = 0.88 * guide;
      g.strokeStyle = '#347ee4';
      g.fillStyle = '#ffffff';
      g.lineWidth = Math.max(0.88, 0.017 * h);
      g.setLineDash([0.082 * h, 0.052 * h]);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.stroke();
      g.setLineDash([]);
      for (const tx of [x, x + w]) {
        const r = Math.max(2, 0.048 * h);
        g.beginPath();
        g.rect(tx - r, y - r, 2 * r, 2 * r);
        g.fill();
        g.stroke();
      }
      g.restore();
    }
    const arrive = ramp(2.21, 4.07, t),
      leave = ramp(5.89, 7.92, t);
    const hesitate = ramp(4.13, 4.86, t) - ramp(5.08, 5.72, t);
    const a = mix(frame.width * 1.03, at, arrive) + h * 0.112 * hesitate;
    const b =
      mix(frame.height * 0.81, y + 0.012 * h, arrive) - h * 0.104 * hesitate - h * 0.54 * sin(PI * arrive);
    L.pointer(
      g,
      mix(a, frame.width * 1.12, leave),
      mix(b, frame.height * 0.73, leave) + 0.68 * h * sin(PI * leave),
      Math.max(0.39, h * 0.0094),
    );
  };
})(window.LBS);

// A high oblique view of the landing. Composite the boat between water and
// superstructure so it disappears from sight while it is under the deck.
((L) => {
  const { PI, TAU, sin, cos, rng, ease, clamp } = L.math;
  const fade = (a, b, t) => ease((t - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const W = 2360,
    H = 1560,
    bank = 216,
    span = W - bank * 2,
    canal = 318;
  const riverY = (u) => 774 + 1.52 * (L.river.at(u) - 508);
  const point = (u, v = 0) => [bank + span * u, mix(riverY(u), canal, v)];
  function layer(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function shape(g, c, pts, thick = 0) {
    g.beginPath();
    for (const p of pts) g.lineTo(...p);
    if (thick) {
      g.strokeStyle = c;
      g.lineWidth = thick;
      g.stroke();
    } else {
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
  }
  function patch(g, c, x, y, w, h = w, a = 0) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, w, h, a, 0, TAU);
    g.fill();
  }
  function gradient(g, x, y, u, v, colors) {
    const p = g.createLinearGradient(x, y, u, v);
    colors.forEach((c, i) => p.addColorStop(i / (colors.length - 1), c));
    return p;
  }
  function meander(f = 0) {
    const p = new Path2D();
    p.moveTo(-242, point(0, f)[1]);
    for (let i = 0; i <= 160; i++) p.lineTo(...point(i / 160, f));
    p.lineTo(W + 242, point(1, f)[1]);
    return p;
  }
  function stroke(g, p, c, w) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(p);
  }
  function plan() {
    let best = 1e6,
      u = 0.48;
    // A bridge crosses the local normal to the line. Keep its piers on land.
    for (let j = 56; j <= 103; j++) {
      const a = j / 160,
        b = riverY(a - 0.017),
        c = riverY(a + 0.017);
      const cost = Math.abs(c - b) + Math.abs(a - 0.5) * 150 + Math.abs(c + b - 2 * riverY(a)) * 0.58;
      if (cost < best) {
        best = cost;
        u = a;
      }
    }
    const [x, y] = point(u);
    return { u, x, y, angle: Math.atan2(riverY(u + 0.012) - riverY(u - 0.012), span * 0.024) };
  }
  function house(g, x, y, s, color, high) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    const h = high ? 54 : 18;
    shape(g, '#122f33a6', [
      [-14, -7],
      [18, -7],
      [47, 20],
      [24, 26],
      [-15, 7],
    ]);
    shape(g, '#ecd6ab', [
      [-17, -h],
      [6, -h - 5],
      [6, 5],
      [-17, 9],
    ]);
    shape(g, '#846355', [
      [6, -h - 5],
      [19, -h],
      [19, 10],
      [6, 5],
    ]);
    for (let j = 0; j < (high ? 5 : 1); j++) {
      for (let i = 0; i < 3; i++) {
        g.fillStyle = i === 2 && j % 2 ? '#ffd482' : '#253a4c';
        g.fillRect(-14 + 7 * i, -h + 5 + j * 10, 3.5, 5.3);
        g.fillStyle = '#49383c';
        g.fillRect(8 + 4 * i, -h + 3 + j * 10, 2.8, 5.1);
      }
    }
    shape(g, color, [
      [-21, -h - 1],
      [-4, -h - 9],
      [20, -h - 7],
      [6, -h + 3],
    ]);
    shape(g, '#773831', [
      [5, -h + 3],
      [19, -h - 7],
      [23, -h - 1],
      [18, -h + 2],
    ]);
    shape(
      g,
      '#faddac',
      [
        [-20, -h],
        [-4, -h - 9],
        [20, -h - 7],
      ],
      1.7,
    );
    g.fillStyle = '#c49679';
    g.fillRect(-1, -h - 13, 4, 8);
    g.restore();
  }
  function tree(g, x, y, h, color, rand) {
    patch(g, '#12252257', x + h * 0.61, y + h * 0.26, h * 0.88, h * 0.34, 0.46);
    shape(
      g,
      '#503b2e',
      [
        [x, y],
        [x, y - h * 0.65],
      ],
      h * 0.106,
    );
    for (let a = 0; a < 4; a++) {
      const ox = x + sin(a * 4.6) * h * 0.168,
        oy = y - (0.45 + a * 0.137) * h;
      const r = h * (0.34 + rand() * 0.13);
      patch(g, color[0], ox, oy, r, r * 0.99);
      patch(g, color[1], ox - r * 0.19, oy - r * 0.24, r * 0.81, r * 0.82);
      patch(g, color[2], ox - r * 0.39, oy - r * 0.55, r * 0.56, r * 0.43, -0.34);
    }
  }
  function terrain(land, apply) {
    const c = layer(W, H),
      g = c.getContext('2d'),
      rand = rng(364),
      p = meander();
    g.fillStyle = gradient(g, 0, -110, W * 0.75, H, [
      '#344f50',
      '#79955b',
      '#bdaf65',
      '#6f904e',
      '#336451',
    ]);
    g.fillRect(0, 0, W, H);
    // Irregular fields and the old towpath, always using the viewer's geography.
    for (let i = 0; i < 650; i++) {
      const x = rand() * W,
        y = rand() * H,
        w = 40 + rand() * 223,
        h = 25 + rand() * 80;
      patch(g, ['#fdce5b24', '#f3ea8e18', '#22533024', '#174f4a28'][i % 4], x, y, w, h, rand() * 2.4);
    }
    for (let i = 0; i < 34000; i++) {
      const x = rand() * W,
        y = rand() * H;
      g.fillStyle = i % 2 ? '#1236282a' : '#ffea973d';
      g.fillRect(x, y, 2 + rand() * 5, 0.7 + rand() * 1.8);
    }
    stroke(g, p, '#355f48', 232);
    stroke(g, p, '#c3be7d', 209);
    stroke(g, p, '#ffe2ad', 193);
    stroke(g, p, '#71924e', 181);
    stroke(g, p, '#aca350', 142);
    stroke(g, p, '#463f38', 117);
    stroke(g, p, '#a06a42', 108);
    stroke(g, p, gradient(g, 0, 200, W, H, ['#bf834e', '#f3cc90', '#a36b42', '#e0bf77']), 94);
    for (let i = 0; i < 1640; i++) {
      const x = rand() * W,
        y = riverY((x - bank) / span) + (rand() - 0.5) * 89;
      const r = 1.4 + rand() * 5;
      patch(g, '#8753398f', x, y, r, r * 0.55, rand());
      patch(g, '#f1d29199', x - 1.2, y - 1, r * 0.75, r * 0.37);
    }
    // The approaches follow the bridge even after the river is diverted.
    g.save();
    g.translate(land.x, land.y);
    g.rotate(land.angle);
    for (const [width, c] of [
      [58, '#536454'],
      [53, '#cdbb91'],
      [36, '#897963'],
      [2, '#fbe5a5'],
    ])
      shape(
        g,
        c,
        [
          [0, -H],
          [0, H],
        ],
        width,
      );
    g.restore();
    const palette = [
      ['#153b31', '#2a7053', '#689649'],
      ['#204834', '#648b36', '#bbbd4f'],
      ['#1b4b3c', '#357747', '#82a849'],
      ['#813d26', '#c76925', '#fcbf45'],
      ['#193834', '#2a5a49', '#498456'],
    ];
    const buildings = [],
      nursery = [];
    for (let j = 0; j < 16; j++) {
      const x = (0.04 + rand() * 0.94) * W,
        y = rand() * H;
      for (let a = -3; a < 4; a++)
        for (let b = -2; b <= 3; b++) {
          if (rand() < 0.28) continue;
          const xx = x + 56 * a + 6 * rand(),
            yy = y + 45 * b;
          if (Math.abs(yy - riverY((xx - bank) / span)) < 176 || Math.abs(xx - land.x) < 89) continue;
          buildings.push([
            xx,
            yy,
            0.71 + rand() * 0.63,
            ['#ac5131', '#aa4140', '#ce7349', '#b77b45', '#677275'][(a + b + 5) % 5],
            yy < 390 && rand() > 0.5,
          ]);
        }
    }
    buildings.sort((a, b) => a[1] - b[1]).forEach((args) => house(g, ...args));
    for (let i = 0; i < 3940; i++) {
      const x = rand() * W,
        y = rand() * H;
      if (Math.abs(y - riverY((x - bank) / span)) < 123 || Math.abs(x - land.x) < 39) continue;
      nursery.push([x, y, 7 + rand() ** 1.9 * 36, palette[Math.floor(rand() * 5)]]);
    }
    nursery.sort((a, b) => a[1] - b[1]).forEach((args) => tree(g, ...args, rand));
    return c;
  }
  function bridge(g, land, apply, drawShadow) {
    g.save();
    g.translate(land.x, land.y);
    g.rotate(land.angle);
    if (drawShadow) {
      for (let i = 0; i <= 24; i++) {
        const a = i / 24;
        const dx = 32 + 25 * sin(a * PI);
        shape(
          g,
          '#0b26341f',
          [
            [0, -108 + a * 216],
            [dx, -96 + a * 216],
          ],
          12,
        );
      }
      shape(
        g,
        '#13223566',
        [
          [15, -97],
          [15, 112],
        ],
        48,
      );
    } else {
      for (const s of [-1, 1]) {
        const y = 69 * s;
        patch(g, '#1a273980', 4, y, 34, 14);
        shape(g, '#63382d', [
          [-23, y - 9],
          [24, y - 9],
          [24, y + 10],
          [-23, y + 10],
        ]);
        shape(g, '#c1895c', [
          [-24, y - 9],
          [18, y - 12],
          [24, y - 6],
          [-23, y - 3],
        ]);
      }
      const arch = (side) => {
        const x = side * 23,
          path = [];
        for (let j = 0; j <= 24; j++) {
          const q = j / 24,
            y = -103 + 206 * q,
            h = 42 * sin(PI * q);
          const p = [x - h * 0.43, y - h * 0.42];
          path.push(p);
          if (j % 2 === 1) shape(g, '#973628', [[x, y], p], 2.3);
        }
        shape(g, '#73322a', path, 8.8);
        shape(
          g,
          '#f35828',
          path.map(([x, y]) => [x, y - 1.6]),
          6.3,
        );
        shape(
          g,
          '#ffba68',
          path.map(([x, y]) => [x - 1.7, y - 2.2]),
          1.4,
        );
      };
      arch(-1);
      shape(
        g,
        '#53392a',
        [
          [0, -117],
          [0, 117],
        ],
        48,
      );
      shape(
        g,
        '#c37f49',
        [
          [0, -112],
          [0, 112],
        ],
        41,
      );
      for (let j = 0; j < 50; j++) {
        const y = mix(-102, 102, j / 49);
        shape(
          g,
          j % 3 ? '#edb871' : '#e89955',
          [
            [-20, y],
            [20, y],
          ],
          2.95,
        );
      }
      for (const s of [-19, 19])
        shape(
          g,
          '#fff0bf',
          [
            [s, -114],
            [s, 114],
          ],
          1.7,
        );
      for (let i = -3; i <= 3; i++)
        for (let x of [-21, 21]) {
          const y = i * 33;
          patch(g, '#77371e', x, y, 3.5);
          patch(g, '#fff2ac', x - 1.5, y - 2.5, 2.66);
        }
      arch(1);
      if (!apply) {
        for (const [y, c] of [
          [-14, '#cb311e'],
          [6, '#f2af21'],
        ]) {
          patch(g, '#563a298f', -1, y + 3, 10, 4, 0.19);
          patch(g, c, -11, y, 6.6, 7.3);
          patch(g, y > 0 ? '#382624' : '#858283', -12, y - 3.5, 4.5);
        }
      }
    }
    g.restore();
  }
  function skiff(g, x, y, a, size) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(size, size);
    patch(g, '#07283381', 6, 7, 24, 8);
    shape(g, '#a17f64', [
      [-26, -5],
      [0, 7],
      [26, -10],
      [13, 8],
      [-15, 11],
    ]);
    shape(g, '#f4d5aa', [
      [-27, -9],
      [4, 1],
      [27, -10],
      [13, 8],
      [-15, 9],
    ]);
    shape(g, '#fffbed', [
      [-27, -9],
      [-4, 1],
      [-15, 9],
    ]);
    shape(g, '#fffdf6', [
      [-13, -3],
      [-2, -22],
      [14, -3],
      [1, 1],
    ]);
    shape(g, '#d6b998', [
      [-3, -21],
      [14, -4],
      [0.4, 0],
    ]);
    shape(g, '#fff7e3', [
      [-18, 8],
      [27, -10],
      [14, 8],
    ]);
    g.restore();
  }
  function tide(g, progress, time, boats, land, u, apply) {
    const path = meander(progress),
      width = 98 + 72 * progress;
    if (progress > 0) {
      stroke(g, path, '#273c43', width + 31);
      stroke(g, path, '#bcb9a4', width + 23);
    }
    stroke(g, path, '#223e43', width + 5);
    stroke(
      g,
      path,
      gradient(
        g,
        0,
        H,
        W,
        0,
        apply
          ? ['#132739', '#296475', '#153b4c', '#53858c', '#103b53']
          : ['#074257', '#267f8e', '#1a7585', '#60b3b2', '#13616f'],
      ),
      width,
    );
    if (!apply) {
      stroke(g, path, '#1163795e', width * 0.78);
      stroke(g, path, '#2275847a', width * 0.59);
      g.lineCap = 'round';
      for (let j = 0; j < 650; j++) {
        const f = (((j * 73.519 + 14 * time) % 2180) - 125) / span;
        const [x, y] = point(f);
        const r = sin(j * 21.72) * 0.46 * width;
        const light = 0.35 + 0.32 * sin(3.33 * time + j * 2);
        g.globalAlpha = light;
        shape(
          g,
          j % 7 ? '#9ee7df' : '#fff1cc',
          [
            [x - 3, y + r],
            [x + 6 + 3 * sin(j), y + r],
          ],
          j % 4 === 1 ? 1.63 : 0.84,
        );
      }
      g.globalAlpha = 1;
      for (const side of [-1, 1]) {
        for (let i = 1; i <= 24; i++) {
          const v = u - i * 0.0019;
          const [x, y] = point(v);
          const slope = Math.atan2(riverY(v + 0.003) - riverY(v - 0.003), span * 0.006);
          g.globalAlpha = 0.84 * (1 - i / 25);
          patch(
            g,
            '#fff6e4',
            x - side * sin(slope) * (7 + 0.62 * i),
            y + side * cos(slope) * (7 + 0.62 * i),
            4,
            1.62,
            slope,
          );
        }
      }
      g.globalAlpha = 1;
    } else {
      const tile = g.createPattern(boats, 'repeat');
      tile.setTransform(new DOMMatrix().translate((time * 24) % 96, canal));
      stroke(g, path, tile, width - 4);
    }
    bridge(g, land, apply, true);
    if (!apply) {
      const [x, y] = point(u);
      const slope = Math.atan2(riverY(u + 0.006) - riverY(u - 0.006), span * 0.012);
      skiff(g, x, y, slope + 0.057 * sin(2.93 * time), 1 + 0.022 * sin(2.4 * time));
    }
    bridge(g, land, apply, false);
  }
  function tile() {
    const c = layer(96, 96),
      g = c.getContext('2d');
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 6; i++) {
        const x = 16 * i + 8,
          y = 12 * j + 7;
        shape(
          g,
          '#9bdddcb8',
          [
            [x - 8, y + 3],
            [x - 4, y],
            [x - 8, y - 3],
          ],
          0.88,
        );
        skiff(g, x, y, 0, 0.219);
      }
    return c;
  }
  let island = null;
  L.dropLandscape = () => {
    island = null;
  };
  L.homeward = (canvas, e) => {
    const t = e.still ? 19.2 : e.elapsed,
      apply = e.choice === 'apply';
    if (t < 2.5) return;
    if (!island || island.revision !== L.river.revision || island.apply !== apply) {
      const land = plan();
      island = { land, apply, revision: L.river.revision, scene: terrain(land, apply), boats: tile() };
    }
    if (t < 10.74) return;
    const portrait = window.innerHeight > window.innerWidth;
    if (canvas.width !== (portrait ? 900 : 1600)) {
      canvas.width = portrait ? 900 : 1600;
      canvas.height = portrait ? 1600 : 900;
    }
    const { land, scene, boats } = island;
    canvas.hidden = false;
    const g = canvas.getContext('2d');
    if (portrait) g.setTransform(0, -1, 1, 0, 0, 1600);
    else g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#101f20';
    g.fillRect(0, 0, 1600, 900);
    g.save();
    const pull = fade(16.1, 21.26, t);
    const open = apply ? fade(10.9, 14.86, t) : pull;
    const dist = apply ? mix(1480, 2210, open) : mix(704, 2170, pull);
    const zoom = 1600 / dist;
    const u = t < 16.25 ? mix(0.13, land.u, (t - 10.74) / 5.51) : mix(land.u, 0.978, (t - 16.25) / 7.3);
    const [x, y] = point(u);
    const tx = apply ? W / 2 : mix(x + 94 * (1 - fade(13, 16, t)), W / 2, pull);
    const ty = apply ? mix(760, 668, open) : mix(0.52 * y + 0.48 * riverY(u + 0.027), 757, pull);
    g.translate(800, 450);
    g.scale(zoom, zoom * (0.72 + 0.18 * open));
    g.translate(-tx, -ty);
    g.drawImage(scene, 0, 0);
    const progress = apply ? fade(13.41, 16.87, t) : 0;
    if (progress) {
      g.fillStyle = 'rgba(54,36,27,' + progress * 0.34 + ')';
      g.fillRect(0, 0, W, H);
    }
    tide(g, progress, t, boats, land, u, apply);
    g.restore();
    const light = g.createRadialGradient(234, 70, 25, 740, 414, 991);
    light.addColorStop(0, '#ffdf8d56');
    light.addColorStop(0.59, '#eb9e4204');
    light.addColorStop(1, '#021730a3');
    g.fillStyle = light;
    g.fillRect(0, 0, 1600, 900);
    if (!apply) {
      // High birds cross the lens independently of the boat and the camera.
      for (let i = 0; i < 8; i++) {
        const x = 1680 - 149 * (t - 12) + i * 62,
          y = 660 - 47 * (t - 12) + 88 * sin(5 * i + 0.63 * t);
        const wing = 5 + 6 * sin(t * (4 + i * 0.17) + i);
        shape(
          g,
          '#12282b',
          [
            [x - 13, y - wing],
            [x - 6, y - 6],
            [x, y],
            [x + 5, y - 4],
            [x + 14, y - wing],
          ],
          2.4,
        );
      }
    }
    g.fillStyle = 'rgba(0,0,0,' + fade(21.83, 23.46, t) + ')';
    g.fillRect(0, 0, 1600, 900);
    canvas.style.opacity = fade(10.74, 12.61, t);
  };
})(window.LBS);
