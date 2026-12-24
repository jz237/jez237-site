// Silent last shot. Camera coordinates are shared with the movie player so a
// visitor's own river can be projected onto the paper even without WebGL.
((L) => {
  const { sin, cos, PI, TAU, clamp, ease, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a));
  const desk = 3.026;
  const lens = (t) =>
    L.path(
      [
        [0, 0.04, 5.72, -5.35, 0, 5.71, -19, 41],
        [1.68, 0.15, 5.72, -3.71, 0, 5.71, -19, 42],
        [4.23, -1.34, 5.52, 3.15, 0.29, 5.1, -17.9, 51],
        [6.02, -2.1, 4.55, 8.34, 0.11, 4.15, -10.7, 55],
        [7.03, -1.41, 4.49, 10.89, 0.62, 3.92, 3.31, 54],
        [8.19, -0.58, 4.33, 12.61, 0.28, 3.9, 8.75, 49],
        [9.28, -0.22, 4.096, 12.627, -0.19, 3.369, 10.539, 41.6],
        [10.67, -0.42, 4.15, 12.077, -0.367, 3.215, 10.948, 44.9],
        [11.83, -0.467, 4.182, 12.008, -0.527, 3.136, 10.967, 39.6],
        [13.19, -0.014, 4.052, 12.241, -0.104, 3.194, 11.008, 44.4],
        [14.6, 0.282, 4.029, 12.011, 0.21, 3.196, 11.032, 40.8],
        [15.66, 0.568, 3.819, 11.655, 0.574, 3.111, 11.137, 37.1],
        [16, 0.589, 3.796, 11.639, 0.59, 3.113, 11.132, 37.1],
      ],
      t,
    );
  const page = [-0.983, desk + 0.009, 10.987, 0.713, 0.4278, -0.118];
  const paint = (g) => L.drawPaper(g, 23);
  function hand(k, parent) {
    const { T, group, rod, cyl, oval, ring, block } = k;
    const palm = group(parent),
      skin = 0xc8835d,
      tip = 0xf0b090,
      ochre = 0xe7a020;
    const end = [0.49, -0.116, 0.811],
      joint = [0.103, -0.004, 0.218];
    rod(palm, ochre, joint, end, 0.092, 1.43, 24);
    const a = [0.04, 0.004, 0.108],
      b = [0.103, -0.004, 0.218];
    rod(palm, 0x135664, a, b, 0.086, 1.066, 32);
    for (let i = 0; i < 3; i++) {
      const pt = 0.235 + i * 0.034;
      rod(
        palm,
        0xffc439,
        [0.114 + i * 0.024, -0.009, pt],
        [0.124 + i * 0.024, -0.011, pt + 0.012],
        0.098,
        1,
        26,
      );
    }
    const watch = L.wristwatch(k, palm);
    watch.position.set(0.074, 0.013, 0.163);
    watch.scale.setScalar(1.575);
    watch.rotation.set(0.03, -0.46, -0.135);
    oval(palm, skin, 0.019, 0.012, 0.014, 0.098, 0.048, 0.121, 28).rotation.y = 0.26;
    rod(palm, skin, [0.025, 0.006, 0.048], [0.055, 0.003, 0.144], 0.058, 1.106, 24);
    const thumb = group(palm, -0.046, -0.003, 0.014);
    rod(thumb, skin, [0, 0, 0], [-0.032, -0.021, -0.052], 0.033, 0.83, 20);
    oval(thumb, skin, -0.034, -0.019, -0.052, 0.028, 0.028, 0.032, 18);
    rod(thumb, skin, [-0.036, -0.019, -0.053], [-0.047, -0.035, -0.107], 0.026, 0.77, 20);
    oval(thumb, skin, -0.049, -0.035, -0.107, 0.02, 0.021, 0.022);
    oval(thumb, tip, -0.061, -0.023, -0.109, 0.009, 0.009, 0.014);
    const fingers = [];
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.34) * 0.0421;
      const finger = group(palm, x, 0.015, -0.046 + 0.007 * j);
      const length = [0.157, 0.167, 0.153, 0.116][j];
      const p = [
        [0.001, 0.004, 0.011],
        [-0.01, 0.006, -length * 0.457],
        [-0.011, -0.016, -length * 0.824],
        [-0.007, -0.034, -length],
      ];
      for (let n = 0; n < 4; n++) {
        const r = 0.0235 * (1 - j * 0.042 - n * 0.058);
        if (n) rod(finger, skin, p[n - 1], p[n], r * 1.052, 0.938, 18);
        oval(finger, skin, ...p[n], r, r * 0.98, r, 18);
      }
      const nail = oval(finger, tip, -0.007, -0.018, -length + 0.004, 0.011, 0.0066, 0.0164, 18);
      nail.rotation.x = -0.56;
      finger.rotation.y = 0.03 - 0.035 * j;
      fingers.push(finger);
    }
    return (t) => {
      const reach = ramp(11.11, 13.91, t),
        click = ramp(15.19, 15.35, t) * (1 - ramp(15.48, 15.69, t));
      palm.position.set(
        0.671 + 0.74 * (1 - reach),
        desk + 0.102 + 0.141 * (1 - reach) + 0.075 * sin(PI * reach),
        11.102 + 0.63 * (1 - reach),
      );
      palm.rotation.set(
        -0.055 - 0.23 * (1 - reach),
        0.136 + 0.27 * (1 - reach),
        -0.054 + 0.09 * sin(PI * reach),
      );
      fingers.forEach((a, j) => {
        a.rotation.x =
          (j ? 0.011 : 0.047) - 0.092 * (j === 0 ? click : 0) + 0.139 * (1 - reach) * sin(j + reach * 2);
      });
      thumb.rotation.x = 0.165 * (1 - reach);
      return click;
    };
  }
  L.auditorium = (ctx) => {
    const k = L.kit(ctx, 0x030610, 0xa5c6ff, 0x455a92);
    const {
      T,
      scene,
      sun,
      shade,
      cam,
      group,
      mesh,
      block,
      oval,
      cyl,
      rod,
      ring,
      cable,
      glow,
      screen,
      bake,
      camera,
      draw,
    } = k;
    const random = rng(2050);
    sun.castShadow = false;
    sun.position.set(1, 6, -7);
    sun.intensity = 0.91;
    shade.intensity = 1.26;
    shade.groundColor.set(0x482c31);
    const dark = 0x10151e,
      alloy = 0x5f6874,
      wall = 0x181627;
    const hall = group(scene);
    block(hall, dark, 0, 0.154, -2, 26, 0.31, 36);
    block(hall, wall, 0, 6, -19.39, 26, 15, 0.31);
    block(hall, dark, 0, 12.16, -2, 26, 0.4, 36);
    const aisle = glow(0xff963c, 1.35),
      cold = glow(0xa4e0ff, 2.41);
    for (let a of [-1, 1]) {
      block(hall, wall, 12.93 * a, 5.7, -3, 0.49, 13, 34);
      for (let j = 0; j < 29; j++) {
        const z = -18 + j * 1.067;
        block(hall, j % 2 ? 0x412e33 : 0x342632, a * 12.56, 5.6, z, 0.33, 12, 0.88);
        if (j % 4 === 0) {
          block(hall, aisle, a * 12.366, 5.86, z, 0.061, 5.72, 0.044);
          block(hall, alloy, a * 12.314, 6.7, z, 0.127, 0.864, 0.247);
          block(hall, cold, a * 12.26, 7.17, z, 0.242, 0.037, 0.205);
        }
      }
      for (let j = 0; j < 20; j++)
        block(
          hall,
          0x331528,
          a * (9.46 + j * 0.155),
          5.68,
          -18.29 + sin(2 * j) * 0.154,
          0.189,
          12.5,
          0.335,
        );
      for (let j = 0; j < 9; j++)
        block(hall, 0x4d2730, a * 10.54, 10.18, -17.66 + j * 3.2, 4.26, 0.363, 0.145);
    }
    block(hall, 0x443548, 0, 0.61, -16.65, 23, 0.684, 5.15);
    block(hall, 0x151926, 0, 5.69, -19.157, 18.8, 10.7, 0.236);
    const stage = screen(hall, 0, 5.69, -19, 18.31, 10.303, (g, w, h) => L.typePage(g, w, h, 0.324), 1600);
    stage.material.color.setRGB(0.934, 0.963, 1);
    // Raked floor, aisle guides and a varied, silhouetted audience.
    const people = group(scene);
    for (let row = 0; row < 13; row++) {
      const z = -12.8 + 1.62 * row,
        y = 0.411 + row * 0.115;
      block(hall, 0x231c2b, 0, y - 0.151, z, 24, 0.264, 1.62);
      for (let a of [-1, 1]) {
        block(hall, aisle, 0.91 * a, y - 0.031, z, 0.037, 0.039, 1.248);
        for (let i = 0; i < 11; i++) {
          const x = (1.418 + i * 0.968) * a;
          block(hall, 0x351526, x, y + 0.44, z, 0.835, 0.179, 0.694);
          block(hall, 0x602134, x, y + 0.806, z + 0.35, 0.825, 0.756, 0.252).rotation.x = 0.127;
          oval(hall, 0x5b1c2e, x, y + 1.152, z + 0.383, 0.415, 0.18, 0.136, 10);
          block(hall, 0x14192a, x - 0.44, y + 0.603, z, 0.086, 0.125, 0.74);
          if (random() > 0.28) {
            const dy = 0.086 * random();
            oval(
              people,
              [0x101c30, 0x100e1b, 0x211829][i % 3],
              x,
              y + 0.926 + dy,
              z,
              0.333,
              0.469,
              0.214,
              9,
            );
            oval(people, 0x160f1c, x + random() * 0.082 - 0.04, y + 1.433 + dy, z, 0.197, 0.261, 0.195, 12);
          }
        }
      }
    }
    bake(hall);
    bake(people);
    const rimlight = new T.PointLight(0x86b9ff, 31, 16);
    rimlight.position.set(0.13, 5, -9.8);
    scene.add(rimlight);
    const rear = new T.PointLight(0xf2824d, 14, 12);
    rear.position.set(-1, 5.4, 3.38);
    scene.add(rear);
    const projector = group(scene, 1.318, 3.98, 9.438);
    block(projector, 0x252835, 0, -0.125, 0, 0.861, 0.442, 0.779);
    for (let i = 0; i < 16; i++)
      block(projector, 0x0c1019, -0.436, -0.146, -0.281 + i * 0.034, 0.023, 0.154, 0.018);
    cyl(projector, alloy, 0, 0, -0.427, 0.168, 0.263, 1, 32).rotation.x = PI / 2;
    cyl(projector, cold, 0, 0, -0.576, 0.139, 0.032, 1, 32).rotation.x = PI / 2;
    oval(projector, glow(0x46d090, 2.1), -0.311, -0.12, 0.393, 0.029);
    block(projector, 0x333341, 0, -0.394, 0, 1.078, 0.092, 0.936);
    cyl(projector, 0x333341, 0, -1.15, 0, 0.07, 1.62);
    // Four translucent faces and a field of motes suspended inside the beam.
    const pts = [],
      coords = [];
    const line = (u, v, t) => [
      1.318 * (1 - t) + u * 9.155 * t,
      3.98 + 1.71 * t + v * 5.15 * t,
      8.88 - 27.86 * t,
    ];
    for (let i = 0; i < 4; i++) {
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      const a = corners[i],
        b = corners[(i + 1) % 4];
      pts.push(...line(0, 0, 0), ...line(...a, 1), ...line(...b, 1));
      coords.push(0.5, 0, 0, 1, 1, 1);
    }
    const surface = new T.BufferGeometry();
    surface.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    surface.setAttribute('uv', new T.Float32BufferAttribute(coords, 2));
    const uni = { value: 0 };
    const beam = mesh(
      scene,
      surface,
      new T.ShaderMaterial({
        uniforms: { t: uni },
        transparent: true,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        depthWrite: false,
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float t;
      void main(){float x=(v.x-.5)/max(v.y,.001);
      float rays=.85+.09*sin(187.*x+.38*t)+.04*cos(x*41.+t*.59);
      gl_FragColor=vec4(.36,.59,.99,rays*(.04+.42*exp(-v.y*5.))*(1.-smoothstep(.37,.5,abs(x))));}`,
      }),
    );
    const dust = new T.BufferGeometry(),
      specks = [];
    for (let i = 0; i < 2670; i++) {
      const u = random() ** 0.75;
      specks.push(...line(random() * 2 - 1, random() * 2 - 1, u));
    }
    dust.setAttribute('position', new T.Float32BufferAttribute(specks, 3));
    const motes = new T.Points(
      dust,
      new T.PointsMaterial({
        color: 0xbacfff,
        transparent: true,
        size: 0.014,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    scene.add(motes);
    const glowLamp = new T.PointLight(0x9cc6ff, 3, 5);
    glowLamp.position.set(1.328, 3.98, 8.79);
    scene.add(glowLamp);

    // The desk is just behind the projector. The opening slide appears in
    // presenter view beside the child's actual drawing, down to its last bend.
    const booth = group(scene);
    block(booth, 0x12182d, 0, 1.437, 11.431, 14, 2.278, 5.8);
    block(booth, 0x653a24, 0, desk - 0.108, 11, 5.95, 0.216, 1.59);
    const wood = screen(
      booth,
      0,
      desk + 0.001,
      11,
      5.96,
      1.59,
      (g, w, h) => {
        g.fillStyle = '#935831';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 700; i++) {
          const x = random() * w,
            y = random() * h;
          g.fillStyle = random() > 0.43 ? '#68332044' : '#d5925244';
          g.fillRect(x, y, random() * 0.394 * w, random() * 2.12);
        }
      },
      1600,
    );
    wood.rotation.x = -PI / 2;
    wood.material = new T.MeshStandardMaterial({ map: wood.material.map, roughness: 0.72 });
    const laptop = group(booth, -0.048, desk + 0.025, 10.956);
    const back = group(laptop, 0, 0.003, -0.303);
    back.rotation.x = -0.149;
    block(back, dark, 0, 0.31, 0, 1.041, 0.627, 0.042);
    block(laptop, alloy, 0, 0, 0, 1.041, 0.042, 0.647);
    block(laptop, 0x273343, 0, 0.024, -0.071, 0.977, 0.011, 0.35);
    for (let j = 0; j < 5; j++)
      for (let col = 0; col < 14; col++) {
        if (j === 4 && col > 3 && col < 10) continue;
        const x = 0.0668 * (col - 6.5);
        block(laptop, 0x111926, x, 0.034, -0.205 + j * 0.064, 0.0597, 0.016, 0.056);
        if (j < 4) block(laptop, 0xa0b4bd, x - 0.008, 0.0429, -0.21 + j * 0.064, 0.008, 0.001, 0.004);
      }
    block(laptop, 0x131b25, 0, 0.034, 0.051, 0.376, 0.016, 0.057);
    block(laptop, 0x4d5964, 0, 0.022, 0.208, 0.369, 0.007, 0.171);
    block(laptop, 0x7b8996, 0, 0.027, 0.207, 0.362, 0.002, 0.165);
    const deck = screen(
      back,
      0,
      0.309,
      0.023,
      0.995,
      0.56,
      (g, w, h) => {
        L.typePage(g, w, h, 0.58);
      },
      1024,
    );
    deck.material.color.setRGB(0.925, 0.949, 0.996);
    oval(back, 0x15181e, 0, 0.608, 0.022, 0.007);
    const cursor = screen(
      back,
      0,
      0.173,
      0.025,
      0.039,
      0.046,
      (g, w, h) => {
        g.fillStyle = '#142133';
        g.beginPath();
        g.moveTo(1, 1);
        g.lineTo(1, h * 0.831);
        g.lineTo(w * 0.315, h * 0.652);
        g.lineTo(w * 0.572, h);
        g.lineTo(w * 0.706, h * 0.906);
        g.lineTo(w * 0.492, h * 0.563);
        g.lineTo(w * 0.814, h * 0.535);
        g.fill();
      },
      128,
    );
    cursor.material.transparent = true;
    const mouse = group(booth, 0.662, desk + 0.009, 11.021);
    oval(mouse, 0xd5d4cd, 0, 0.033, 0, 0.091, 0.055, 0.14, 34);
    oval(mouse, 0x282c31, 0, 0.056, -0.071, 0.012, 0.012, 0.061);
    cyl(mouse, dark, 0, 0.077, -0.034, 0.023, 0.014, 1, 24).rotation.z = PI / 2;
    cable(
      booth,
      0x13151b,
      [
        [0.662, desk + 0.04, 10.89],
        [0.661, desk + 0.012, 10.622],
        [0.473, desk + 0.024, 10.471],
        [0.353, desk + 0.01, 10.68],
      ],
      0.005,
    );
    const [x, y, z, w, h, angle] = page;
    const copy = group(booth, x, y, z);
    copy.rotation.y = angle;
    block(copy, 0xf7db99, 0, -0.005, 0, w + 0.003, 0.009, h + 0.003);
    const note = screen(copy, 0, 0.0003, 0, w, h, paint, 1280);
    note.rotation.x = -PI / 2;
    note.material.color.setRGB(0.781, 0.711, 0.543);
    for (let n = 0; n < 3; n++) {
      const px = -1.474 + 0.038 * n;
      rod(
        booth,
        [0x1684a5, 0xcf4022, 0xeab237][n],
        [px, desk + 0.016, 10.841],
        [px - 0.161, desk + 0.016, 11.284],
        0.014,
        1,
        6,
      );
      rod(booth, 0xefa569, [px, desk + 0.016, 10.841], [px + 0.013, desk + 0.016, 10.806], 0.014, 0.061, 7);
    }
    bake(laptop);
    const wrist = hand(k, scene);
    const blue = new T.PointLight(0x86caff, 0.611, 1.95),
      reading = new T.PointLight(0xffc477, 1.119, 2.41);
    blue.position.set(-0.189, 3.3, 10.81);
    reading.position.set(0.854, 3.759, 11.24);
    scene.add(blue, reading);
    const shadow = oval(
      scene,
      new T.MeshBasicMaterial({ color: 0x271711, transparent: true, opacity: 0.46, depthWrite: false }),
      0.64,
      desk + 0.006,
      11.16,
      0.161,
      0.002,
      0.254,
    );
    let revision = -1;
    return (out, t) => {
      if (revision !== L.river.revision) {
        revision = L.river.revision;
        note.refresh(23);
      }
      const click = wrist(t),
        f = ramp(11.11, 13.91, t);
      shadow.position.x = 0.76 + 0.74 * (1 - f);
      shadow.position.z = 11.16 + 0.62 * (1 - f);
      shadow.material.opacity = 0.49 * f;
      cursor.position.x = 0.213 + 0.178 * ramp(13.76, 15.11, t);
      cursor.position.y = 0.202 - 0.123 * ramp(13.93, 15.13, t);
      mouse.scale.y = 1 - 0.121 * click;
      deck.material.color.setScalar(0.92 + 0.61 * ramp(15.39, 15.76, t));
      const pull = ramp(3.2, 7.69, t);
      uni.value = t;
      motes.position.set(0.087 * sin(t * 0.638), 0.057 * cos(t * 0.83), 0);
      beam.visible = motes.visible = t < 9.94;
      people.visible = t < 10.26;
      glowLamp.intensity = 2.74 + 0.24 * cos(31 * t);
      camera(...lens(t));
      draw(out, t, {
        fade: Math.max(1 - ramp(0, 0.95, t), ramp(15.58, 16, t)),
        exposure: 1.08 + 0.237 * pull,
        bloom: 0.219 - 0.097 * pull,
        threshold: 0.875,
        contrast: 1.058,
        vignette: 0.362,
        grain: 0.019,
      });
    };
  };

  // Use the same perspective projection with a 2D context. The pre-rendered shot
  // already carries the default line. Only a visitor's change needs compositing.
  let sketch,
    revision = -1;
  const diff = (a, b) => a.map((x, i) => x - b[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
  const unit = (v) => v.map((x) => x / Math.hypot(...v));
  L.deskDrawing = (g, t) => {
    if (!L.river.changed || t < 8.667 || t > 15.57) return;
    if (!sketch || revision !== L.river.revision) {
      revision = L.river.revision;
      sketch = document.createElement('canvas');
      sketch.width = 1280;
      sketch.height = 768;
      const pen = sketch.getContext('2d');
      paint(pen);
      pen.fillStyle = '#99653b32';
      pen.fillRect(0, 0, 1280, 768);
    }
    const shot = lens(t),
      eye = shot.slice(0, 3);
    const aim = unit(diff(shot.slice(3, 6), eye)),
      right = unit(cross(aim, [0, 1, 0])),
      up = cross(right, aim);
    const W = g.canvas.width,
      H = g.canvas.height,
      f = (0.5 * H) / Math.tan((PI * shot[6]) / 360);
    const [x, y, z, w, h, angle] = page;
    const project = (u, v) => {
      const dx = (u - 0.5) * w,
        dz = (v - 0.5) * h;
      const vec = diff(
        [x + cos(angle) * dx + sin(angle) * dz, y + 0.0003, z - sin(angle) * dx + cos(angle) * dz],
        eye,
      );
      const scale = f / dot(vec, aim);
      return [W * 0.5 + dot(vec, right) * scale, H * 0.5 - dot(vec, up) * scale];
    };
    g.save();
    g.globalAlpha = ramp(8.667, 9.78, t);
    // Small overlapping affine strips keep even the lower edge flush with the desk.
    const cols = 12,
      rows = 10;
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const u = col / cols,
          v = row / rows,
          a = project(u, v),
          b = project(u + 1 / cols, v),
          c = project(u, v + 1 / rows);
        const sw = 1280 / cols,
          sh = 768 / rows;
        g.setTransform(
          (b[0] - a[0]) / sw,
          (b[1] - a[1]) / sw,
          (c[0] - a[0]) / sh,
          (c[1] - a[1]) / sh,
          a[0],
          a[1],
        );
        g.drawImage(sketch, u * 1280, v * 768, sw + 3, sh + 3, 0, 0, sw + 3, sh + 3);
      }
    g.restore();
  };
})(window.LBS);
