// These inserts share the presentation's WebGL context, projection and post pipeline.
((L) => {
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const cuts = {
    boat: [1, 2.85, 19.66, 'depths'],
    swarm: [0, 3, 13, 'agent'],
    loop: [3, 6, 16, 'workshop'],
    lamp: [2, 12, 22, 'valley'],
    futures: [2, 0, 1e9, 'bay'],
  };
  const films = new Map();
  // Run the offscreen rehearsal twice on drivers that support asynchronous
  // program linking. The first pass asks Three.js to compile the materials.
  // The second performs the real draws into the scene's render targets.
  async function link(ctx, visit) {
    const r = ctx.gfx.r,
      render = r.render,
      old = r.getRenderTarget();
    const waiting = [],
      visited = new WeakSet();
    const quiet = ctx.audio.quiet;
    // This interception is strictly synchronous. Restore drawing and sound
    // before yielding to a frame of the chapter currently on screen.
    try {
      ctx.audio.quiet = true;
      r.render = (scene, camera) => {
        if (visited.has(scene)) return;
        visited.add(scene);
        waiting.push(r.compileAsync(scene, camera));
      };
      visit();
    } finally {
      r.render = render;
      r.setRenderTarget(old);
      ctx.audio.quiet = quiet;
    }
    await Promise.all(waiting);
  }
  // Some scenes also draw into textures during init. Their resources already
  // exist when this hook is reached. Only the scheduled warmup needs a preview.
  L.linkTextures = (ctx, visit) =>
    ctx.gfx.owner?.preparing
      ? link(ctx, visit).catch((error) => console.warn('Using synchronous drawing', error.message))
      : null;
  L.drawTextures = async (ctx, draw) => {
    const pending = L.linkTextures(ctx, draw);
    if (pending) await pending;
    draw();
  };
  L.prepare = async (ctx, row, warm, transition, target, output) => {
    const current = () => row._warm || row.i === ctx.deck.cur || row.i === ctx.deck.trans?.to;
    if (current() || row.preparing) return;
    if (!ctx.gfx.r.extensions.has('KHR_parallel_shader_compile')) return warm(row);
    row.preparing = true;
    try {
      await row.init();
      if (current()) return;
      row.park(false);
      const s = row.s,
        cut = transition(row.def.enterWith || 'fade').inst;
      await link(ctx, () => {
        for (let i = 0; i < s.n; i++) {
          row.reset(i, true);
          s.p[i] = 0.5;
          if (!i) row.inst.enter?.(s);
          row.step(0.0001);
          row.render(target);
        }
        row.reset(0);
        s.enter = 0.5;
        row.step(0.0001);
        cut.start?.();
        cut.render({ A: target, B: target, p: 0.5, out: output, a: row, b: row, sa: s, sb: s, time: 0 });
        row.reset(0);
      });
    } catch (error) {
      console.warn('Preparing ' + row.def.id, error.message);
    } finally {
      row.preparing = false;
    }
    if (!current()) return warm(row);
  };
  // A filmstrip per chapter avoids replaying twelve WebGL scenes in the last shot.
  L.wall = (ctx, id) => {
    if (L.headless && !window.captureWall) return;
    if (!films.has(id)) {
      const tex = new ctx.THREE.TextureLoader().load(L.asset('reel/' + id + '.webp'), () => L.redraw?.());
      tex.generateMipmaps = true;
      tex.anisotropy = 4;
      films.set(id, { texture: tex });
    }
    return films.get(id);
  };
  L.animateWall = (t, panels) => {
    panels.forEach(({ mesh, id }, i) => {
      const u = mesh.material.uniforms,
        tex = films.get(id)?.texture;
      if (tex?.image) {
        u.tA.value = tex;
        u.uTime.value = 1 + Math.round(9.5 - 9.5 * Math.cos(t * 1.5 + i * 0.6));
      }
    });
  };
  L.tuesday = (ctx) => {
    let shot;
    return {
      update() {},
      render(out, s) {
        if (s.beat === 4 && s.since(4) >= 11) return (ctx.beamRun ??= L.foundry(ctx))(out, s.since(4) - 11);
        if (s.beat === 5 && s.since(5) > 10.35)
          return L.dockMemory(ctx, out, s, Math.min(3.649, s.since(5) - 10.35));
        if (s.beat === 1 && s.since(1) >= 7.2) {
          ctx.lesson ??= L.lesson(ctx);
          return ctx.lesson(out, s.since(1) - 7.2);
        }
        shot ??= L.day(ctx);
        shot.draw(out, s);
      },
    };
  };
  L.render = (ctx, row, out) => {
    const s = row.s,
      id = row.def.id;
    if (id === 'questions' && L.coda) return L.endShot(ctx, out, L.coda);
    const high = id === 'dominoes' && L.ratio >= 1.78 && s.beat > 0;
    const street = id === 'dominoes' && s.beat === 2 && 0.01 * L.ratio ** 29 >= 100;
    const item = street
      ? [2, 0.38, 1e9, 'street']
      : high
        ? [s.beat, s.beat === 1 ? 12 : -1, 1e9, 'scale']
        : cuts[id];
    if (!item || item[0] !== s.beat || ctx.audio.quiet || !L.insert) {
      row.inst.render(out, s);
      if (!ctx.audio.quiet && id === 'tower') L.atTower(ctx, s, out);
      if (!ctx.audio.quiet && id === 'swarm' && s.beat === 3) L.rain(ctx, out, s.since(3) - 17);
      if (!ctx.audio.quiet && id === 'tuesday' && s.beat === 0) {
        const time = s.since(0);
        L.rain(ctx, out, L.weatherTime(time));
        L.timeDrop?.(ctx, out, time);
      }
      return;
    }
    const [, begin, end, key] = item,
      t = s.since(s.beat) - begin;
    const stay = id === 'futures';
    const mix = ease((stay ? t : Math.min(t, end - begin - t)) / 0.85);
    if (mix <= 0) {
      row.inst.render(out, s);
      return;
    }
    const { gfx } = ctx;
    const layer = key === 'street' ? (ctx.street ??= L.street(ctx)) : L.insert(ctx, key);
    if (mix === 1) {
      layer.draw(out, s, t);
      return;
    }
    if (!ctx.splice) {
      const owner = gfx.owner;
      gfx.owner = null;
      ctx.splice = {
        base: gfx.target({}),
        insert: gfx.target({}),
        blend: gfx.pass(
          'uniform sampler2D original,cut;uniform float amount;void main(){ o=mix(texture(original,vUv),texture(cut,vUv),amount); }',
          { original: null, cut: null, amount: 0 },
        ),
      };
      gfx.owner = owner;
    }
    const { base, insert, blend } = ctx.splice;
    row.inst.render(base, s);
    layer.draw(insert, s, t);
    blend.u.original.value = base.texture;
    blend.u.cut.value = insert.texture;
    blend.u.amount.value = mix;
    blend.render(out);
  };
})(window.LBS);

// A tabletop story in six shots. Keep the same family, room and prototype throughout.
((L) => {
  const { sin, cos, TAU, PI, ease, clamp } = L.math;
  L.day = (ctx) => {
    const k = L.kit(ctx, 0xeeb98a),
      {
        T,
        scene,
        cam,
        sun,
        shade,
        group,
        block,
        oval,
        cyl,
        rod,
        ring,
        cable,
        screen,
        sign,
        glow,
        leafTree,
        human,
        boat,
        bake,
        camera,
        draw,
        random,
      } = k;
    const wood = 0xc88c56,
      cream = 0xffedce,
      teal = 0x216b6b,
      slate = 0x172c41,
      gold = 0xf5aa33,
      rust = 0xd4522c,
      white = 0xf9faf2;
    sun.position.set(-5, 6, -2);
    sun.intensity = 3.6;
    const fill = new T.DirectionalLight(0xffc197, 1.05);
    fill.position.set(2, 2, 5);
    scene.add(fill);
    const set = group(scene),
      home = group(scene),
      clinic = group(scene),
      evening = group(scene);
    const room = group(home),
      breakfast = group(home),
      books = group(home),
      plumbing = group(home),
      desk = group(home);
    function bridge(p, x, y, z, s) {
      let model = group(p, x, y, z);
      model.scale.setScalar(s);
      block(model, wood, 0, 0.17, 0, 3.55, 0.1, 0.65);
      for (let a of [-1, 1]) {
        const pts = [];
        for (let j = 0; j <= 26; j++) {
          const u = -1 + j / 13,
            h = 0.22 + 0.61 * (1 - u * u);
          pts.push([u * 1.56, h, a * 0.27]);
          if (j % 2 === 1) rod(model, teal, [u * 1.56, 0.19, a * 0.27], [u * 1.56, h, a * 0.27], 0.012);
        }
        cable(model, rust, pts, 0.037);
        block(model, slate, a * 1.41, 0.08, 0, 0.16, 0.16, 0.65);
      }
      return model;
    }
    function buildings(p, x, z) {
      for (let i = 0; i < 36; i++) {
        const h = 1 + random() * 4,
          b = group(p, x + i * 0.9, 0, z + random() * 1.5);
        block(b, [0x999ca0, 0xb99679, 0xb7c3b5][i % 3], 0, h * 0.5, 0, 0.85, h, 0.8);
        for (let f = 0; f < h - 0.45; f += 0.48)
          block(b, i % 3 === 1 ? 0xe6be88 : 0x516373, 0, f + 0.31, 0.409, 0.67, 0.21, 0.02);
      }
    }
    buildings(set, -16, -12);
    for (let i = 0; i < 12; i++)
      leafTree(set, i - 6, -0.3, -5 + random(), 0.62 + random() * 0.52, i % 3 === 0);
    bake(set);
    scene.fog = new T.FogExp2(0xffce9b, 0.064);
    for (let j = 0; j < 18; j++)
      block(room, j % 2 ? wood : 0xcf9767, 0, -0.065, j * 0.42 - 3.5, 12, 0.12, 0.413);
    block(room, teal, 0, 0.43, -2.6, 12, 0.86, 0.2);
    for (let x of [-4.7, 4.7]) block(room, teal, x, 2, -2.6, 3, 4, 0.2);
    for (let j = -3; j <= 3; j++) block(room, 0x705844, j * 1.045, 2.24, -2.6, 0.07, 2.83, 0.12);
    block(room, 0x705844, 0, 2.78, -2.6, 6.3, 0.07, 0.12);
    block(room, cream, 0, 0.86, -2.52, 6.5, 0.12, 0.43);
    block(room, 0x2a5555, -4.68, 1, 0, 0.15, 6, 9);
    for (let j = -2; j <= 2; j++) {
      const g = group(room, -3.29, 1.25 + j * 0.44, -2.33);
      block(g, wood, 0, 0, 0, 1.6, 0.048, 0.45);
      for (let m = 0; m < 12; m++) {
        const h = 0.15 + random() * 0.24;
        block(
          g,
          [0x89b4a8, cream, rust, gold, slate][(m + j + 5) % 5],
          m * 0.115 - 0.6,
          h / 2 + 0.025,
          0,
          0.101,
          h,
          0.22,
        );
      }
    }
    for (let x of [-1.81, 1.67, 2.55]) {
      let plant = group(room, x, 0.93, -2.46);
      cyl(plant, rust, 0, 0.11, 0, 0.106, 0.22, 1.24);
      for (let j = 0; j < 11; j++) {
        const a = j * 2.4;
        oval(
          plant,
          j % 2 ? 0x39865b : 0x96ae52,
          0.13 * cos(a),
          0.31 + random() * 0.2,
          0.12 * sin(a),
          0.055,
          0.2,
          0.04,
        ).rotation.z = 0.95 * cos(a);
      }
    }
    for (let x of [-1.65, 1.65]) {
      rod(room, slate, [x, 2.71, -0.45], [x, 5, -0.45], 0.013);
      cyl(room, 0x146567, x, 2.6, -0.45, 0.33, 0.28, 0.21, 32);
      oval(room, glow(0xffb55d, 4), x, 2.47, -0.45, 0.205, 0.07, 0.205);
    }
    block(room, wood, 0, 0.81, 0, 3.39, 0.12, 1.32);
    for (let i of [-1, 1])
      for (let j of [-1, 1]) rod(room, teal, [1.49 * i, 0, 0.51 * j], [1.32 * i, 0.8, 0.43 * j], 0.053);
    const mug = (p, x, z, c) => {
      cyl(p, c, x, 0.972, z, 0.079, 0.2, 1.12);
      cyl(p, 0x583427, x, 1.074, z, 0.073, 0.003);
      ring(p, c, x + 0.088, 0.985, z, 0.05, 0.014);
    };

    mug(room, 1.18, -0.09, cream);
    for (let j = 0; j < 2; j++) {
      const a = j ? -0.59 : 0.68;
      cyl(breakfast, cream, a, 0.886, -0.16, 0.239, 0.03, 1, 30);
      for (let i = 0; i < 3; i++)
        cyl(breakfast, 0xce8145, a, 0.916 + i * 0.026, -0.17, 0.155, 0.028, 1, 32);
      block(breakfast, 0xffdf74, a, 0.998, -0.17, 0.093, 0.025, 0.065);
    }
    const sail = boat(breakfast, -0.21, 0.882, 0.15, 0.219);
    sail.rotation.y = 0.45;
    const bus = group(home, -3, 0.2, -4);
    block(bus, gold, 0, 0.36, 0, 2, 0.8, 0.73);
    block(bus, slate, 0, 0.47, 0.374, 1.8, 0.35, 0.02);
    for (let j = -3; j <= 3; j++) block(bus, gold, j * 0.23, 0.46, 0.4, 0.03, 0.35, 0.02);
    const adult = human(home, -0.6, 0, -0.94, 1.12, rust, 0xb86c47, true);
    const kid = human(home, 0.66, 0, -0.85, 0.85, 0xe9b32b, 0xc8835d);
    adult.body.rotation.y = 0.3;
    const breakfastCopy = group(home);
    const liftCup = L.breakfast(k, breakfastCopy, adult, teal, rust);
    kid.body.rotation.y = -0.42;
    const pad = group(books, 0.4, 0.875, 0.03);
    pad.rotation.x = -0.52;
    block(pad, slate, 0, 0.31, 0, 1.14, 0.66, 0.04);
    const tutor = screen(pad, 0, 0.31, 0.022, 1.08, 0.6, (g, w, h, t) => {
      g.fillStyle = '#123d49';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#fffadd';
      g.font = 'bold 42px Arial';
      g.fillText('Where is ¾?', 42, 68);
      g.lineWidth = 5;
      g.strokeStyle = '#7ce3c3';
      g.beginPath();
      g.moveTo(51, 227);
      g.lineTo(w - 51, 227);
      g.stroke();
      for (let i = 0; i <= 4; i++) {
        const x = 51 + (i * (w - 102)) / 4;
        g.fillRect(x, 212, 4, 32);
        g.font = '28px Arial';
        g.fillText(['0', '¼', '½', '¾', '1'][i], x - 10, 283);
      }
      const x = 51 + (0.5 + 0.25 * ease((t - 2) / 3)) * (w - 102);
      g.fillStyle = '#ffbc43';
      g.fillRect(x - 10, 124, 20, 80);
      g.fillRect(55, 116, x - 55, 15);
      g.beginPath();
      g.arc(x, 227, 13, 0, TAU);
      g.fill();
    });
    for (let j = 0; j < 3; j++)
      block(books, j % 2 ? teal : rust, -0.61, 0.9 + j * 0.06, 0.12, 0.55, 0.058, 0.41).rotation.y =
        j * 0.17;
    // A doctor's light box with three successive scans.
    const exam = group(clinic);
    block(exam, 0xb2d2ce, 0, 1, -1.1, 13, 6, 0.14);
    block(exam, 0xe1ece6, 0, -0.05, 0, 12, 0.1, 10);
    block(exam, slate, 0, 1.57, -0.94, 2.8, 1.44, 0.13);
    const scans = screen(exam, 0, 1.57, -0.862, 2.69, 1.33, (g, w, h, t) => {
      g.fillStyle = '#142636';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        const x = 110 + i * 210;
        g.font = '22px monospace';
        g.fillStyle = '#b3e0dc';
        g.fillText(['2026', '2028', '2030'][i], x - 27, 52);
        for (let j = 0; j < 25; j++) {
          g.beginPath();
          g.ellipse(x, 160, 80 - j * 2, 99 - j * 2.6, 0, 0, TAU);
          g.strokeStyle = 'rgba(189,233,232,' + (0.27 + 0.14 * cos(j * 2)) + ')';
          g.lineWidth = 3;
          g.stroke();
        }
        for (let k of [-1, 1]) {
          g.beginPath();
          g.ellipse(x + k * 24, 162, 16, 29, k * 0.15, 0, TAU);
          g.fillStyle = '#203445';
          g.fill();
        }
        g.beginPath();
        g.arc(x + 39, 116, 3 + 4 * i, 0, TAU);
        g.fillStyle = '#efffe5';
        g.fill();
        if (i === 2) {
          g.strokeStyle = '#ffb854';
          g.lineWidth = 4;
          g.beginPath();
          g.arc(x + 39, 116, 24 + 2 * sin(t * 2), 0, TAU * ease(t / 3));
          g.stroke();
        }
      }
      g.fillStyle = '#66dfce';
      g.fillRect(0, 287, w * clamp(t / 6), 2);
    });
    const doc = human(clinic, 1.52, 0, -0.04, 1.18, white, 0x804736);
    doc.body.rotation.y = -1.98;
    const patient = human(clinic, -1.19, 0, 0.63, 1.08, rust, 0xb86c47, true);
    patient.body.rotation.y = 2.6;
    const robot = group(plumbing, 0, 0, 0);
    for (let side of [-1, 1]) cyl(robot, slate, side * 0.32, 0.16, 0, 0.15, 0.09).rotation.z = PI / 2;
    block(robot, cream, 0, 0.21, 0, 0.59, 0.25, 0.42);
    cyl(robot, teal, 0, 0.41, 0, 0.12, 0.28);
    block(robot, cream, 0, 0.58, 0, 0.47, 0.25, 0.32);
    block(robot, slate, 0, 0.58, 0.16, 0.4, 0.17, 0.03);
    for (let x of [-1, 1]) oval(robot, glow(0x42ffdb, 2), x * 0.09, 0.58, 0.183, 0.039);
    cable(
      plumbing,
      0xb78351,
      [
        [0.85, 0.82, -0.31],
        [0.85, 0.38, -0.31],
        [1.14, 0.36, -0.31],
        [1.14, 0.8, -0.31],
      ],
      0.041,
    );
    const drip = oval(plumbing, 0x47cdec, 0.99, 0.3, -0.31, 0.023, 0.046, 0.023);
    const arm = group(robot, 0.27, 0.32, 0);
    rod(arm, slate, [0, 0, 0], [0.29, 0.05, 0], 0.04);
    ring(arm, gold, 0.31, 0.07, 0, 0.06, 0.015);
    const blue = group(desk, 0, 0.88, 0.03);
    block(blue, 0x2b6085, 0, 0.01, 0, 2, 0.02, 1.15);
    for (let j = -4; j <= 4; j++) block(blue, 0x95bcbf, 0, 0.024, j * 0.12, 1.92, 0.004, 0.004);
    const model = bridge(blue, 0, 0.03, 0, 0.52);
    const moveBay = L.modifyModel(k, desk, adult);
    const pen = group(desk);
    cyl(pen, slate, 0, 0, 0, 0.018, 0.38).rotation.z = 1.21;
    cyl(pen, gold, 0.198, -0.076, 0, 0.018, 0.053, 0.08).rotation.z = -1.93;
    bridge(evening, 0, 0.095, -2.9, 1.7);
    block(evening, 0x28838e, 0, -0.105, -2, 14, 0.19, 7);
    block(evening, wood, 0, 0.01, 2, 12, 0.22, 2.6);
    const shore = human(evening, 0.98, 0.14, 1.33, 1, rust, 0xb86c47, true);
    shore.body.rotation.y = 3.68;
    const returnBoat = boat(evening, -0.8, 0.03, -0.75, 0.26);
    for (let j = -5; j <= 5; j++) {
      const x = j * 0.93;
      rod(evening, slate, [x, 0.06, 0.73], [x, 0.83, 0.73], 0.026);
    }
    block(evening, 0x91644f, 0, 0.83, 0.73, 10, 0.056, 0.062);
    for (let i = 0; i < 66; i++)
      block(
        evening,
        glow(0xffd292, 1.65),
        random() * 12 - 6,
        0.008,
        -4 + random() * 4,
        0.05 + random() * 0.32,
        0.005,
        0.009,
      );
    const sunset = oval(evening, glow(0xffbd5a, 3), -2, 2.94, -6, 0.71);
    bake(room);
    bake(breakfast);
    bake(model);
    bake(exam);
    const shots = [
      [-2.26, 1.65, 3.43, 0, 1.23, -0.51, 35],
      [1.59, 1.73, 2.26, 0.31, 1.39, -0.16, 35],
      [-0.24, 1.85, 3.86, 0, 1.43, -0.64, 34],
      [0.17, 0.44, 1.87, 0.58, 0.36, -0.19, 31],
      [1.38, 1.89, 2.55, 0, 1.36, 0, 34],
      [-0.88, 1.8, 5.1, 0, 1.21, -1.32, 37],
    ];
    return {
      draw(out, s) {
        const b = s.beat,
          t = b === 0 ? L.weatherTime(s.since(0)) : s.since(b),
          p = s.p[b];
        home.visible = b !== 2 && b !== 5;
        clinic.visible = b === 2;
        evening.visible = b === 5;
        breakfast.visible = b === 0;
        breakfastCopy.visible = b === 0;
        const cupShot = liftCup(b, t);
        const designZoom = moveBay(b, t);
        books.visible = b === 1;
        plumbing.visible = b === 3;
        desk.visible = b === 4;
        adult.body.visible = b !== 3;
        kid.body.visible = b < 2;
        bus.position.x = -4 + t * 0.87;
        adult.head.rotation.y = b === 4 ? -0.12 : 0.19 * sin(t * 0.9);
        adult.head.rotation.x = b === 4 ? 0.54 : 0.21 + 0.08 * sin(t * 1.35);
        kid.head.rotation.x = 0.25 + 0.13 * cos(t * 1.5);
        kid.arms[0][0].rotation.x = -0.9 - 0.18 * sin(t);
        kid.arms[0][1].rotation.x = -0.35;
        adult.arms[1][0].rotation.x = -0.64;
        adult.arms[1][1].rotation.x = -0.51 + 0.22 * sin(t * 2);
        doc.arms[1][0].rotation.x = -1.17 + 0.1 * sin(t);
        doc.arms[1][1].rotation.x = -0.37;
        doc.head.rotation.y = 0.31 * sin(t * 0.65);
        patient.head.rotation.x = 0.08 * cos(t);
        if (b === 1) tutor.refresh(t);
        if (b === 2) scans.refresh(t);
        robot.position.set(-0.7 + ease(t / 5) * 1.15, 0.006, -0.22);
        arm.rotation.z = 0.1 + 0.45 * sin(t * 2);
        drip.position.y = 0.31 - 0.33 * ((t * 1.6) % 1) ** 2;
        drip.visible = t < 7;
        model.scale.y = 0.52 * ease((t - 1) / 6) + 0.003;
        pen.position.set(-0.53, 0.926, 0.41);
        pen.rotation.x = PI / 2;
        returnBoat.position.set(-1.42 + t * 0.164, 0.02 + 0.02 * sin(t * 2), -0.66);
        returnBoat.rotation.z = 0.05 * cos(t * 1.4);
        shore.head.rotation.y = 0.22 * cos(t * 0.4);
        sunset.position.y = 3.27 - p * 0.45;
        const [x, y, z, tx, ty, tz, fov] = shots[b];
        const warm = b === 5;
        scene.background.set(warm ? 0xff9569 : b === 2 ? 0xc6e8ec : 0xffd9a2);
        scene.fog.color.copy(scene.background);
        scene.fog.density = b === 2 ? 0.04 : 0.062;
        shade.intensity = warm ? 0.68 : 1.55;
        sun.intensity = warm ? 1.7 : 3.6;
        const enter = b === 0 ? 1 - ease(t / 5.6) : 0;
        camera(
          x + 0.34 * (p - 0.5) - 0.16 * enter,
          y + 0.04 * sin(t * 0.59) + 0.31 * enter,
          z - 0.32 * p + 0.86 * enter,
          tx,
          ty,
          tz,
          fov,
        );
        if (designZoom > 0) {
          const q = ease((t - 5.35) / 3.5),
            close = [1.126 - 0.67 * q, 1.638, 1.269, 0.476 - 0.38 * q, 1.165, 0.217, 39];
          const far = [x + 0.34 * (p - 0.5), y + 0.04 * sin(t * 0.59), z - 0.32 * p, tx, ty, tz, fov];
          camera(...far.map((a, i) => a + (close[i] - a) * designZoom));
        }
        if (cupShot > 0) {
          const x0 = -0.9 + 0.07 * ease((t - 5) / 6);
          const close = [x0, 1.795, 0.765, -0.88, 0.88, 0.292, 36];
          const wide = [
            x + 0.34 * (p - 0.5) - 0.16 * enter,
            y + 0.04 * sin(t * 0.59) + 0.31 * enter,
            z - 0.32 * p + 0.86 * enter,
            tx,
            ty,
            tz,
            fov,
          ];
          camera(...wide.map((a, i) => a + (close[i] - a) * cupShot));
        }
        draw(out, t, { fade: 1 - ease(t / 0.58), bloom: 0.24 });
      },
    };
  };
})(window.LBS);

// Machine shop, individual research agents and the jump to orbital construction.
((L) => {
  const { PI, TAU, sin, cos, ease, clamp } = L.math;
  const cache = new Map();
  L.insert = (ctx, name) => {
    if (!cache.has(name))
      cache.set(
        name,
        {
          depths: L.seabed,
          agent,
          workshop: factory,
          factory,
          orbit,
          scale: orbit,
          bay: L.estuary,
          valley: L.estuary,
        }[name](ctx, name),
      );
    return cache.get(name);
  };
  function agent(ctx) {
    const K = L.kit(ctx, 0x040b10),
      { T, scene, group, block, mesh, glow, screen, camera, draw, random } = K;
    scene.fog = new T.FogExp2(0x03090e, 0.041);
    K.sun.castShadow = false;
    const array = group(scene);
    for (let i = 0; i < 1100; i++) {
      let x = (random() - 0.5) * 54,
        y = (random() - 0.5) * 32,
        z = -random() * 42 - 2.3;
      const t = block(
        array,
        glow(i % 7 ? 0xefdba9 : 0x98d5ff, i % 3 ? 1.33 : 4),
        x,
        y,
        z,
        0.45,
        0.31,
        0.03,
      );
      t.rotation.y = sin(i) * 0.34;
    }
    const screens = [];
    for (let i = 0; i < 3; i++) {
      const b = group(scene, 4.18 * (i - 1), 0, 0);
      block(b, 0x35322e, 0, 0, 0, 4.05, 2.94, 0.083);
      const card = screen(
        b,
        0,
        0,
        0.05,
        4,
        2.9,
        (g, w, h, t) => {
          g.fillStyle = '#fff9e9';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#7a5933';
          g.font = 'bold 25px monospace';
          g.fillText('AGENT   00' + (i + 1), 40, 54);
          g.fillStyle = '#142333';
          g.font = 'bold 46px Arial';
          g.fillText(['Design a bridge', 'Test the load', 'Report the fault'][i], 40, 117);
          const fixed = i === 2 && t >= 8.13;
          const q = ease((t - i * 2.7 - 0.35) / 2);
          g.lineWidth = 2;
          for (let j = 0; j < 10; j++) {
            g.fillStyle = '#f0e6d3';
            g.fillRect(37, 152 + j * 24, w - 74, 1);
          }
          for (let j = 0; j < 15; j++) {
            let x = 46 + 36 * j,
              y = 309 + Math.sin((j * PI) / 15) * q * (i ? 59 : 0);
            const x2 = x + 36,
              y2 = 309 + Math.sin(((j + 1) * PI) / 15) * q * (i ? 59 : 0);
            g.strokeStyle = i && j === 7 && !fixed ? '#ce431c' : '#166c69';
            g.lineWidth = i === 2 && j === 7 ? 7 : 3;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x2, y2);
            g.lineTo(x + 18, y - 74);
            g.lineTo(x, y);
            if (j < 14) {
              g.moveTo(x + 18, y - 74);
              g.lineTo(x + 54, y2 - 74);
            }
            if (i || j < q * 15) g.stroke();
            if (i === 1 && j === 7) {
              g.lineWidth = 9;
              g.strokeStyle = '#e29423';
              g.beginPath();
              g.moveTo(x + 18, 158);
              g.lineTo(x + 18, 226 + q * 47);
              g.stroke();
            }
            if (i === 2 && j === 7 && !fixed) {
              g.beginPath();
              g.arc(x + 18, y - 39, 60, 0, q * TAU);
              g.stroke();
            }
          }
          if (i === 2 && t > 6.18) {
            const drag = ease((t - 7.06) / 1.07),
              x = 540 - 224 * drag,
              y = 192 + 139 * drag - 44 * sin(PI * drag);
            g.save();
            g.translate(x, y);
            g.rotate((1 - drag) * 0.74);
            g.lineWidth = 12;
            g.strokeStyle = '#d73317';
            g.beginPath();
            g.moveTo(0, -38);
            g.lineTo(0, 38);
            g.stroke();
            g.fillStyle = '#ecbd33';
            for (const yy of [-35, 35]) {
              g.beginPath();
              g.arc(0, yy, 4, 0, TAU);
              g.fill();
            }
            g.restore();
            if (t < 8.72 && L.pointer) {
              const q = ease((t - 6.18) / 0.77),
                v = ease((t - 8.14) / 0.58);
              L.pointer(g, x + 180 * (1 - q) + 125 * v, y + 84 * (1 - q) - 178 * v, 0.96, t - 7.06);
            }
          }
          g.font = 'bold 23px monospace';
          g.fillStyle = '#142333';
          g.fillText(
            [
              Math.round(q * 15) + ' of 15 spans',
              'Load   ' + Math.round(q * 84) + ' kN',
              fixed ? 'Span 8 braced' : q > 0.5 ? 'Span 8 needs a brace' : 'Checking joints…',
            ][i],
            40,
            431,
          );
        },
        640,
      );
      screens.push([b, card]);
    }
    // Repeated sheets use a single instanced draw call.
    const base = array.children[0],
      batch = new T.InstancedMesh(base.geometry, new T.MeshBasicMaterial(), array.children.length);
    array.children.forEach((o, i) => {
      o.updateMatrix();
      batch.setMatrixAt(i, o.matrix);
      batch.setColorAt(i, o.material.color);
    });
    array.clear();
    array.add(batch);
    return {
      draw(out, s, t) {
        const x = 4.18 * (ease((t - 2.5) / 1.2) + ease((t - 5.2) / 1.2) - 1);
        const pull = ease((t - 7.9) / 2);
        screens.forEach(([b, card], i) => {
          card.refresh(t);
          b.rotation.y = (x - b.position.x) * 0.095;
          b.position.y = 0.05 * sin(t + i);
        });
        array.rotation.z = 0.02 * t;
        camera(x * (1 - pull) - 0.38, 0.21, 5.96 + pull * 7, x * (1 - pull), 0, 0, 38);
        draw(out, t, { bloom: 0.26, grain: 0.018 });
      },
    };
  }
  function factory(ctx, name) {
    const blue = name === 'workshop',
      k = L.kit(ctx, blue ? 0x12243c : 0x2f2929, 0xffd59f, 0xbadeff);
    const { T, scene, camera, draw, group, block, cyl, glow, oval, rod, ring, cable, sign, bake, sun } = k;
    const metal = 0x425066,
      dark = 0x1c2635,
      brass = 0xef8a24,
      paint = blue ? 0xffc03f : 0xea562e,
      ice = glow(0x38e9ee, 2);
    const shell = group(scene),
      arms = [],
      units = [];
    scene.fog = new T.FogExp2(blue ? 0x10213b : 0x433345, 0.056);
    sun.position.set(4, 8, 2);
    sun.intensity = 4.2;
    block(shell, metal, 0, -0.27, 0, 22, 0.48, 32);
    for (let i = -12; i <= 12; i++) {
      block(shell, dark, 0, 0.005, i * 1.18, 22, 0.055, 0.015);
      for (let z of [-1, 1]) block(shell, 0xc58d3f, z * 3.03, 0.003, i * 0.97, 0.09, 0.058, 0.56);
    }
    for (let i = -2; i < 7; i++) {
      const z = -i * 3.44;
      for (let a of [-1, 1]) {
        block(shell, metal, 5 * a, 2.38, z, 0.32, 5, 0.34);
        block(shell, dark, 5.3 * a, 2.12, z, 0.23, 4.16, 3.1);
        for (let j = 0; j < 4; j++)
          block(shell, 0x485f75, 5.15 * a, 2.8, z - 1.1 + j * 0.72, 0.17, 1.4, 0.64);
        block(shell, glow(0xffd399, 2.3), 4.66 * a, 3.78, z, 0.09, 0.084, 3.27);
        rod(shell, paint, [a * 4.98, 3.4, z], [a * 3, 4.91, z], 0.11);
      }
      block(shell, metal, 0, 4.94, z, 10, 0.28, 0.32);
      block(shell, glow(0xe4ffff, 3), 0, 4.78, z, 4, 0.052, 0.19);
    }
    for (let a of [-1, 1]) {
      block(shell, metal, a * 1.07, 0.54, -3, 0.13, 0.51, 25);
      block(shell, ice, a * 1.07, 0.8, -3, 0.035, 0.012, 25);
    }
    for (let i = 0; i < 75; i++) cyl(shell, dark, 0, 0.66, 8 - i * 0.31, 0.146, 2).rotation.z = PI / 2;
    function arm(x, z) {
      const g = group(scene, x, 0, z);
      if (x > 0) g.rotation.y = PI;
      cyl(g, dark, 0, 0.34, 0, 0.56, 0.62, 0.75);
      cyl(g, paint, 0, 0.68, 0, 0.41, 0.15);
      const shoulder = group(g, 0, 0.88, 0);
      rod(shoulder, paint, [0, 0, 0], [0, 1.61, 0], 0.23, 0.72, 10);
      block(shoulder, metal, -0.19, 0.7, 0, 0.1, 1.37, 0.28);
      cable(
        shoulder,
        dark,
        [
          [-0.06, 0, 0.03],
          [-0.42, 0.31, 0],
          [-0.42, 1.42, 0],
          [0, 1.65, 0],
        ],
        0.052,
      );
      const elbow = group(shoulder, 0, 1.61, 0);
      rod(elbow, paint, [0, 0, 0], [0, 1.52, 0], 0.168, 0.63);
      block(elbow, dark, -0.12, 0.7, 0, 0.066, 1.06, 0.19);
      const hand = group(elbow, 0, 1.52, 0);
      for (let [g, r] of [
        [shoulder, 0.29],
        [elbow, 0.26],
        [hand, 0.167],
      ]) {
        cyl(g, dark, 0, 0, 0, r, 0.5).rotation.x = PI / 2;
        for (let a of [-1, 1]) {
          cyl(g, metal, 0, 0, 0.26 * a, r * 0.75, 0.02).rotation.x = PI / 2;
          cyl(g, ice, 0, 0, 0.276 * a, r * 0.34, 0.02).rotation.x = PI / 2;
        }
      }
      cyl(hand, metal, 0, -0.19, 0, 0.069, 0.32, 1.56);
      const tip = oval(hand, ice, 0, -0.346, 0, 0.062);
      arms.push({ shoulder, elbow, hand, g, tip });
    }
    for (let j = 0; j < 5; j++) arm((j % 2 ? 1 : -1) * 2.05, -j * 2.5);
    for (let i = 0; i < 6; i++) {
      const unit = group(scene, 0, 0.818, 0);
      units.push(unit);
      block(unit, metal, 0, 0.074, 0, 1.45, 0.14, 1.78);
      block(unit, 0x134348, 0, 0.17, 0, 1.23, 0.115, 1.51);
      for (let q = 0; q < 7; q++) {
        block(unit, brass, -0.45 + q * 0.146, 0.234, 0, 0.022, 0.01, 1.29);
        for (let z of [1, -1]) block(unit, ice, -0.45 + q * 0.146, 0.27, z * 0.6, 0.082, 0.055, 0.12);
      }
      const rotor = group(unit, 0, 0.32, 0);
      unit.userData.rotor = rotor;
      cyl(rotor, dark, 0, 0, 0, 0.39, 0.1);
      for (let q = 0; q < 8 + i * 3; q++) {
        const a = (TAU * q) / (8 + i * 3),
          r = 0.369;
        block(rotor, paint, r * cos(a), 0.04, r * sin(a), 0.106, 0.134, 0.06).rotation.y = -a;
      }
      cyl(rotor, metal, 0, 0.109, 0, 0.24, 0.1);
      cyl(rotor, ice, 0, 0.163, 0, 0.09, 0.036);
      if (blue) sign(unit, 'V' + (i + 1), '#202739', '#f4ce66', 0, 0.08, 0.895, 0.54, 0.12);
      bake(rotor);
    }
    bake(shell);
    const flash = new T.PointLight(0x4deaff, 1, 3.4);
    scene.add(flash);
    const sparks = Array.from({ length: 32 }, () =>
      oval(scene, glow(0xff9b3a, 5), 0, 0, 0, 0.008, 0.033, 0.008, 6),
    );
    return {
      draw(out, s, t) {
        // Solve a two-link arm for the moving weld position.
        const speed = blue ? 1.42 : 1.02;
        arms.forEach(({ shoulder, elbow, hand, g, tip }, i) => {
          const phase = t * speed * 2.38 + i * 1.7,
            dx = 2.04 + 0.3 * cos(phase),
            dy = 0.87 + 0.04 * sin(phase) + 0.64 * (0.5 + 0.5 * sin(phase)) ** 4;
          const a = Math.acos(
            Math.max(-1, Math.min(1, (dx * dx + dy * dy - 1.61 ** 2 - 1.52 ** 2) / (2 * 1.61 * 1.52))),
          );
          shoulder.rotation.z = -(Math.atan2(dx, dy) - Math.atan2(1.52 * sin(a), 1.61 + 1.52 * cos(a)));
          elbow.rotation.z = -a;
          hand.rotation.z = a - shoulder.rotation.z;
          if (!i) tip.getWorldPosition(flash.position);
        });
        const strength = clamp((1.55 - flash.position.y) * 7);
        flash.intensity = strength * (2.5 + 1.8 * sin(t * 59));
        sparks.forEach((sp, j) => {
          const dt = (t * 2.1 + j * 0.618) % 1;
          sp.visible = strength > 0.12;
          sp.position.copy(flash.position);
          sp.position.x += cos(j * 7) * dt * 0.65;
          sp.position.y += dt * (1.6 - 1.8 * dt);
          sp.position.z += sin(j * 7) * dt * 0.67;
          sp.scale.y = 0.03 * (1 - dt);
          sp.rotation.z = -cos(j * 7) * dt;
        });
        units.forEach((u, i) => {
          u.position.z = 2.5 - ((2.5 + i * 2.5 + t * speed) % 15);
          u.userData.rotor.rotation.y = t * (1 + i * 0.28);
        });
        const zoom = ease(t / (blue ? 9 : 12)),
          offset = blue ? zoom * 6.1 : 0;
        camera(
          1.25 + 1.72 * zoom,
          2.44 + zoom * 1.4,
          3.33 - offset + zoom * 1.4,
          -0.42,
          1.4,
          -0.63 - offset,
          40 + zoom * 12,
        );
        draw(out, t, { bloom: 0.34, exposure: 1.07 });
      },
    };
  }
  function orbit(ctx, name) {
    const { T, scene, V, sun, group, mesh, block, oval, glow, ring, camera, draw, random } = L.kit(
      ctx,
      0x01030a,
    );
    sun.castShadow = false;
    sun.position.set(-4, 1.4, 1);
    const earth = group(scene);
    const planet = mesh(
      earth,
      new T.SphereGeometry(2, 96, 64),
      new T.ShaderMaterial({
        uniforms: { time: { value: 0 } },
        vertexShader: `varying vec3 v,n;void main(){v=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 v,n;uniform float time;
      float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
         mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
      float fb(vec3 p){float k=.0,s=.55;for(int i=0;i<7;i++){k+=noise(p)*s;p=p.yzx*2.07+1.2;s*=.48;}return k;}
      void main(){vec3 N=normalize(n),p=normalize(v);float d=max(0.,dot(N,normalize(vec3(-1.,.35,.26))));
        float terrain=fb(p*3.7),land=smoothstep(.543,.565,terrain);
        float cloud=fb(p*6.+terrain*1.8+vec3(time*.03,0.,0.));
        vec3 water=mix(vec3(.004,.024,.094),vec3(.015,.22,.34),smoothstep(.37,.55,terrain));
        vec3 c=mix(water,mix(vec3(.039,.128,.072),vec3(.51,.31,.13),fb(p.yzx*14.)*.86),land);
        c=mix(c,vec3(.96),smoothstep(.54,.77,cloud)+smoothstep(.87,1.,abs(p.y))*.63);
        c*=.035+d*1.85;c+=vec3(1.,.48,.08)*step(.87,noise(floor(p*230.)))*land*(1.-smoothstep(0.,.23,d));
        c+=vec3(.08,.42,1.1)*pow(1.-max(N.z,0.),3.)*(d+.22);
        gl_FragColor=vec4(c,1.);}`,
      }),
    );
    const starGeo = new T.BufferGeometry(),
      stars = [];
    for (let j = 0; j < 5000; j++)
      stars.push((random() - 0.5) * 105, (random() - 0.5) * 67, -18 - random() * 65);
    starGeo.setAttribute('position', new T.Float32BufferAttribute(stars, 3));
    scene.add(new T.Points(starGeo, new T.PointsMaterial({ color: 0xc9defb, size: 0.063 })));
    if (name === 'scale') {
      const pieces = Array.from({ length: 30 }, (_, i) => {
        const b = group(scene),
          h = block(b, 0xffedd6, 0, 0.5, 0, 0.19, 1, 0.3);
        if (i > 23) KSign(b, i + 1);
        return b;
      });
      function KSign(b, n) {
        const g = document.createElement('canvas');
        g.width = 128;
        g.height = 128;
        const c = g.getContext('2d');
        c.fillStyle = '#fff3da';
        c.fillRect(0, 0, 128, 128);
        c.fillStyle = '#15151e';
        c.font = 'bold 78px Arial';
        c.textAlign = 'center';
        c.fillText(String(n), 64, 90);
        const tex = new T.CanvasTexture(g);
        tex.colorSpace = T.SRGBColorSpace;
        mesh(b, new T.PlaneGeometry(0.18, 0.18), new T.MeshBasicMaterial({ map: tex }), 0, 0.66, 0.151);
      }
      const label = ctx.text(' ', {
        x: 95,
        y: 101,
        size: 80,
        font: 'display',
        color: '#ffffff',
        leading: 1.19,
      });
      const layer = ctx.overlay();
      layer.add(label);
      let prev = 0;
      return {
        draw(out, s, t) {
          const height = 0.01 * L.ratio ** 29,
            h = height / 3185500;
          const ct = s.beat === 1 ? ease(t / 5) : 1;
          const zz = s.beat === 1 ? 0 : ease(s.at(2) / 4);
          let pos = 0;
          for (let j = 29; j >= 0; j--) {
            const size = h / L.ratio ** (29 - j),
              b = pieces[j];
            b.scale.setScalar(size);
            b.position.set(2 * sin(pos), 2 * cos(pos), 0);
            b.rotation.z =
              -pos + (j === 29 ? -zz : -(1.27 - ease((j - 25) / 4) * 0.25) * ease(t * 1.2 + 29 - j));
            pos -= (size * (0.125 + 0.5 / L.ratio)) / 2;
          }
          if (prev !== height) {
            label.set('30 dominoes\n' + L.distance(height));
            prev = height;
          }
          label.animate();
          const scale = Math.min(7.2, h * 2.2 + ct * 5.8 + 0.23);
          camera(
            -0.4 * scale,
            2 + h * 0.58,
            scale * 1.22,
            -0.17 * scale,
            2 + h * 0.45 - 0.25 * ct * scale,
            0,
            47,
          );
          planet.material.uniforms.time.value = s.t;
          draw(out, s.t, { bloom: 0.21 });
          layer.render(out);
        },
      };
    }
    const routes = [],
      pads = [];
    for (let j = 0; j < 5; j++) {
      const band = group(scene);
      band.rotation.z = j * 0.43 - 0.87;
      band.rotation.x = 1.27 + j * 0.26;
      const r = 2.7 + j * 0.38;
      ring(band, glow(0x416688, 0.57), 0, 0, 0, r, 0.004);
      for (let n = 0; n < 14; n++) {
        const a = (n / 14) * TAU,
          sat = group(band, r * cos(a), r * sin(a), 0);
        sat.rotation.z = a;
        block(sat, 0xffb14f, 0, 0, 0, 0.138, 0.144, 0.13);
        for (let i of [-1, 1]) {
          block(sat, 0x6392dd, 0, i * 0.17, 0, 0.125, 0.18, 0.028);
          block(sat, glow(0xa2d8ff, 2), 0, i * 0.17, 0.017, 0.11, 0.009, 0.003);
        }
        pads.push(sat);
      }
      routes.push(band);
    }
    return {
      draw(out, s, t) {
        planet.material.uniforms.time.value = t;
        earth.rotation.y = t * 0.083;
        routes.forEach((b, i) => {
          b.rotation.y = 0.2 * sin(t * 0.25 + i);
          b.rotation.z += s.dt * (0.16 + i * 0.045);
        });
        pads.forEach((p, i) => p.scale.setScalar(0.001 + ease((t - i * 0.121) * 2)));
        camera(1.42 * sin(t * 0.27), 1.1 + cos(t * 0.23), 5.9 + ease(t / 11) * 7, 0, 0, 0, 47);
        draw(out, t, { bloom: 0.29, threshold: 0.75 });
      },
    };
  }
})(window.LBS);

// Both sides of the split share the geography, lens, camera clock and landing.
((L) => {
  const { PI, TAU, sin, cos, ease, clamp, rng } = L.math;
  function coast(ctx, industrial) {
    const k = L.kit(
      ctx,
      industrial ? 0x564953 : 0x87caee,
      industrial ? 0xe2c7ac : 0xffdeb0,
      industrial ? 0x98a6c2 : 0xbce6ff,
    );
    const {
      T,
      scene,
      V,
      cam,
      sun,
      shade,
      group,
      mesh,
      block,
      oval,
      cyl,
      ring,
      rod,
      cable,
      mat,
      glow,
      screen,
      sign,
      bake,
      leafTree,
      boat,
      human,
      camera,
      draw,
    } = k;
    const flat = group(scene),
      metal = 0x405164,
      ivory = 0xfff0d1,
      glass = 0x006e84,
      red = 0xe96930;
    const random = rng(177),
      sky = industrial ? 0x95857a : 0xc4e7ed;
    scene.fog = new T.FogExp2(sky, industrial ? 0.032 : 0.014);
    sun.position.set(-7, 12, 4);
    sun.intensity = industrial ? 1.76 : 3.3;
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, far: 45 });
    sun.shadow.camera.updateProjectionMatrix();
    shade.intensity = industrial ? 0.77 : 1.34;
    // Layered hills and a common riverbed.
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 30; i++) {
        const x = (i - 15) * 3.5,
          h = (4 + Math.abs(x) * 0.33 + random() * 10) * (1 + j * 0.47);
        const g = cyl(
          flat,
          industrial ? [0x4c4549, 0x343744, 0x464246][j] : [0x457b64, 0x475e6a, 0x7999aa][j],
          x,
          -1,
          -28 - j * 9,
          9,
          h * 2,
          0.03,
          8,
        );
        g.rotation.y = i;
        g.rotation.z = 0.12 * sin(i);
      }
    block(flat, industrial ? 0x6c6054 : 0x53915b, 0, -0.45, -35, 198, 1.6, 66);
    block(flat, industrial ? 0x574e42 : 0x9d815b, 0, -0.63, 25, 164, 0.26, 54);
    block(flat, industrial ? 0x706358 : 0xdec59c, 0, 0.18, -2.55, 46, 0.38, 1.12);
    const ripples = new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, dead: { value: industrial ? 1 : 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 pos;uniform float time;void main(){
       vec3 p=position;p.z+=.022*sin(p.x*4.+time*1.5+p.y*3.)+.014*cos(p.y*6.+time*2.6);
       pos=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader: `uniform float time,dead;varying vec3 pos;
       float hash(vec2 p){return fract(sin(dot(p,vec2(12.71,37.18)))*43758.54);}
       void main(){vec2 uv=pos.xz;
        float wave=sin(uv.x*5.+sin(uv.y*4.+time)*3.+time*1.43)+cos(uv.y*23.+sin(uv.x*5.)-time*2.);
        float glint=smoothstep(1.84,2.,wave)*(.3+.7*hash(floor(uv*26.)));
        vec3 v=normalize(cameraPosition-pos);float f=pow(1.-abs(v.y),2.);
        vec3 w=mix(vec3(.008,.32,.34),vec3(.23,.6,.69),f+.054*wave);
        w=mix(w,vec3(.136,.099,.039)+.033*sin(uv.x*3.+uv.y*9.+.5*time)*vec3(.3,.9,.9),dead);
        w+=vec3(1.6,1.5,1.3)*glint*(1.-.87*dead);
        gl_FragColor=vec4(w,.43+f*.44+dead*.33);}`,
    });
    const water = mesh(
      scene,
      new T.PlaneGeometry(136, 44, 240, 108),
      ripples,
      0,
      industrial ? -0.32 : 0.04,
      20,
    );
    water.rotation.x = -PI / 2;
    water.castShadow = false;
    const town = rng(934),
      towers = group(flat);
    for (let j = 0; j < 4; j++)
      for (let i = -10; i <= 10; i++) {
        const x = i * 2.18 + town() - 0.5,
          z = -9 - j * 3.5 + town(),
          h = (1 + town() * 4 + j * 0.75) * (1 + 0.35 * cos(0.6 * x));
        const q = group(towers, x, 0.33, z);
        const tall = industrial ? metal : [ivory, 0xf2bb85, 0xe8ede3][(i + 12) % 3];
        block(q, tall, 0, h * 0.5, 0, 1.72, h, 1.64);
        for (let l = 0.3; l < h - 0.12; l += 0.48) {
          block(q, industrial ? 0x282b34 : glass, 0, l, 0.829, 1.55, 0.257, 0.02);
          if (!industrial) block(q, ivory, 0, l + 0.143, 0.88, 1.82, 0.06, 0.3);
        }
        if (industrial) {
          block(q, 0x322f34, 0, h + 0.15, 0, 1.4, 0.3, 1.59);
          for (let side of [-1, 1]) block(q, 0x6f6056, side * 0.69, h * 0.5, 0.93, 0.105, h, 0.14);
        } else {
          block(q, 0x40865d, 0, h + 0.031, 0, 1.52, 0.07, 1.44);
          block(q, 0x245972, 0, h + 0.22, 0, 1.25, 0.086, 0.91).rotation.x = 0.3;
          if (j === 0) leafTree(flat, x + 0.76, 0.31, z + 1.34, 0.85 + 0.35 * town());
        }
      }
    // Mara's footbridge survives on the same line in both futures.
    const bridge = group(flat, 0, 0.33, -4.7);
    block(bridge, industrial ? 0x54515a : ivory, 0, 0.64, 0, 38, 0.22, 1.01);
    for (let j = -3; j <= 3; j++) {
      block(bridge, industrial ? metal : ivory, j * 4.9, 0, 0, 0.23, 1.31, 0.88);
      for (let a of [-1, 1]) {
        let points = [];
        for (let n = 0; n <= 16; n++) {
          const u = (n - 8) / 8,
            h = 0.72 + (1 - u * u) * 1.25,
            x = (j + 0.5) * 4.9 + u * 2.45;
          points.push([x, h, a * 0.5]);
          if (n % 2 === 1)
            rod(bridge, industrial ? metal : 0xe4f2dc, [x, 0.74, 0.5 * a], [x, h, 0.5 * a], 0.016);
        }
        cable(bridge, industrial ? 0x393334 : red, points, 0.045);
      }
    }
    for (let j = -6; j <= 6; j++) {
      const p = group(flat, j * 2.5, 0.36, -6.34);
      block(p, industrial ? 0x63524a : 0xe5bb8d, 0, 0.46, 0, 1.67, 0.92, 1.8);
      cyl(p, industrial ? 0x433a39 : 0xab553d, 0, 1.18, 0, 1.42, 0.57, 0.01, 4).rotation.y = PI / 4;
      block(p, industrial ? 0x2a2730 : 0x18625b, -0.38, 0.32, 0.91, 0.34, 0.65, 0.022);
      block(p, industrial ? 0x151921 : glass, 0.38, 0.54, 0.91, 0.48, 0.36, 0.022);
      if (industrial)
        for (let n of [-1, 1])
          block(p, 0x564134, 0.38, 0.54, 0.932, 0.65, 0.052, 0.045).rotation.z = n * 0.5;
    }
    for (let side of [-1, 1])
      for (let j = 0; j < 70; j++) {
        const x = side * (19 + random() * 30),
          z = -3 - random() * 18;
        if (!industrial) leafTree(flat, x, 0.35, z, 1 + random() * 2);
        else block(flat, metal, x, 1, z, 2.4, 2 + random() * 6, 2.8);
      }
    const train = group(scene, 0, 1.13, -4.7);
    for (let i = -1; i <= 1; i++) {
      block(train, industrial ? metal : ivory, i * 1.05, 0.212, 0, 0.99, 0.407, 0.52);
      block(train, industrial ? 0xd86e28 : glass, i * 1.05, 0.25, 0.265, 0.917, 0.176, 0.012);
      for (let side of [-1, 1]) oval(train, glow(0xffce81, 2), i * 1.05 + 0.49, 0.16, side * 0.172, 0.033);
    }
    const readers = [],
      birds = [],
      smokestacks = [],
      turbines = [];
    const cranes = [];
    const gantry = group(flat, 4.2, 0.35, -2.7);
    for (let a of [-1, 1])
      for (let b of [-1, 1]) {
        rod(gantry, industrial ? 0x733f24 : 0x239898, [a * 0.66, 0, b * 0.36], [a * 0.66, 1.47, 0], 0.035);
      }
    block(gantry, industrial ? 0x733f24 : 0xeeb74d, 0, 1.48, 0, 1.5, 0.082, 0.085);
    const swing = group(scene, 4.2, 1.81, -2.7);
    for (let x of [-0.2, 0.2]) rod(swing, 0x523934, [x, 0, 0], [x, -0.99, 0], 0.009);
    block(swing, industrial ? 0x422f2c : 0xf07134, 0, -1, 0, 0.48, 0.04, 0.24);
    if (!industrial) {
      for (let j = 0; j < 45; j++)
        leafTree(
          flat,
          (j % 2 ? 1 : -1) * (2.4 + random() * 19),
          0.34,
          -2.94 - random() * 1.02,
          0.53 + random() * 0.74,
          j % 6 === 0,
        );
      for (let j = 0; j < 7; j++) {
        let walker = human(
          scene,
          j - 3,
          0.36,
          -2.36 + (j % 2) * 0.23,
          0.46 + (j % 3) * 0.04,
          [red, 0x93acdf, 0xf4bc44, 0x4c7c67][j % 4],
          j % 3 === 0 ? 0x754637 : 0xc6835e,
          j % 2,
        );
        readers.push(walker);
      }
      for (let j = 0; j < 9; j++) {
        const bird = group(scene),
          wings = [];
        oval(bird, ivory, 0, 0, 0, 0.15, 0.05, 0.047, 9);
        for (let side of [-1, 1]) {
          const w = group(bird);
          oval(w, ivory, 0, 0, 0.18 * side, 0.087, 0.024, 0.2, 9);
          wings.push(w);
        }
        birds.push({ bird, wings });
      }
      for (let i = 0; i < 7; i++) {
        let x = i * 5 - 14;
        const g = group(scene, x, 8 + (i % 3), -16);
        turbines.push(g);
        rod(flat, ivory, [x, 0, -16], [x, 8 + (i % 3), -16], 0.143, 0.4);
        for (let n = 0; n < 3; n++) {
          const a = (TAU * n) / 3;
          rod(g, ivory, [0, 0, 0], [2 * cos(a), 2 * sin(a), 0], 0.132, 0.08);
        }
      }
    } else {
      const exhaust = new T.MeshBasicMaterial({
        color: 0x2a2830,
        transparent: true,
        opacity: 0.23,
        depthWrite: false,
      });
      for (let i = 0; i < 8; i++) {
        let x = i * 4 - 14,
          height = 5 + (i % 4) * 1.46;
        cyl(flat, 0x5b4b41, x, height / 2, -7.73, 0.42, height, 0.63);
        for (let y = 0; y < 3; y++) cyl(flat, 0xa33624, x, height - 0.3 - y * 0.8, -7.73, 0.32, 0.25);
        oval(flat, glow(0xff4a12, 3), x, height, -7.4, 0.064);
        for (let n = 0; n < 7; n++) {
          const puff = oval(scene, exhaust, x, height, -7.75, 0.4, 0.4, 0.39, 8);
          puff.castShadow = false;
          smokestacks.push({ puff, x, height, n });
        }
      }
      for (let j = -2; j <= 2; j++) {
        const x = 6 * j - 1.94;
        rod(flat, 0x736456, [x, 0.12, -3.8], [x, 3.7, -3.8], 0.128);
        const boom = group(scene, x, 3.6, -3.8);
        block(boom, 0xe69137, 0.69, 0, 0, 3.9, 0.138, 0.16);
        rod(boom, 0x885b35, [-1.2, 0, 0], [0, 0.7, 0], 0.035);
        rod(boom, 0x885b35, [2.5, 0, 0], [0, 0.7, 0], 0.035);
        const hook = group(boom, 2.38, 0, 0);
        rod(hook, 0x372e29, [0, 0, 0], [0, -1.1, 0], 0.021);
        block(hook, 0x823c22, 0, -1.22, 0, 0.49, 0.3, 0.55);
        cranes.push({ boom, hook });
      }
      for (let i = -7; i <= 7; i++) {
        block(flat, 0x392d2a, i * 2.1, 0.93, -2.07, 0.038, 1.2, 0.05);
        oval(flat, glow(0xff8833, 4), i * 2.1, 1.61, -2.07, 0.056);
        if (i % 3 === 0)
          cable(
            flat,
            0x483a32,
            [
              [i * 2, -3, -1.8],
              [i * 2, 1.75, -2.5],
              [i * 2 - 0.2, 2, -2.8],
              [i * 2 + 0.4, 2.5, -2.4],
            ],
            0.054,
          );
      }
    }
    // Clay corals and river stones sit below the transparent ripples.
    for (let i = 0; i < 200; i++) {
      const x = random() * 19 - 9.5,
        z = random() * 7 - 2,
        r = 0.04 + random() * 0.28;
      oval(flat, industrial ? 0x564a37 : 0xb6ae84, x, -0.44, z, r, 0.51 * r, 0.74 * r, 7);
      if (!industrial && i % 2 === 1) {
        const color = [0xe57049, 0xffbc3d, 0xbf4262, 0x6b887c][(i % 7) % 4];
        for (let n = 0; n < 5; n++) {
          const dx = 0.095 * cos(n * 2.4),
            dz = 0.085 * sin(n * 2.4);
          rod(flat, color, [x, -0.4, z], [x + dx, -0.08 - random() * 0.16, z + dz], 0.029, 0.48, 5);
        }
      }
    }
    const landing = group(flat, -2.5, 0, -0.9);
    for (let j = 0; j < 14; j++)
      block(landing, industrial ? 0x4d4036 : 0xa77c4c, 0, 0.27, j * 0.187 - 1.14, 1.5, 0.088, 0.174);
    for (let x of [-0.64, 0.64])
      for (let z of [-0.85, 1.12]) cyl(landing, 0x6d5040, x, 0.11, z, 0.08, 1.01);
    if (industrial) {
      // A dry, cracked bank at the same position as the floating boat.
      oval(flat, 0x786347, 0.63, -0.38, 1.11, 2.48, 0.39, 1.15);
      for (let j = 0; j < 15; j++)
        block(
          flat,
          0x453a35,
          random() * 2 - 0.5,
          -0.01,
          1.24 + random() * 0.45,
          0.25,
          0.01,
          0.023,
        ).rotation.y = j;
    }
    // The pair share the same marks on the dock in both shots. The split can run through either face.
    const family = group(scene, -2.5, 0.32, -0.25);
    if (industrial) {
      const fill = new T.PointLight(0xffcfaf, 4.5, 3.8, 1.7);
      fill.position.set(0, 1.91, 1.32);
      family.add(fill);
    }
    const mother = human(
      family,
      -0.315,
      0,
      -0.06,
      0.65,
      industrial ? 0x983e31 : 0xd4522c,
      0xb86c47,
      true,
      0x796a69,
    );
    const son = human(family, 0.307, 0, -0.12, 0.707, industrial ? 0x374657 : 0xe9b32b, 0xc8835d);
    for (const [j, person] of [mother, son].entries()) {
      const { head, torso } = person;
      for (const side of [-1, 1]) {
        if (j === 0) {
          oval(head, 0xbdb1a2, side * 0.158, 0.054, 0.061, 0.028, 0.066, 0.045);
          ring(head, 0x462c32, side * 0.072, 0.009, 0.19, 0.054, 0.006);
          rod(head, 0x462c32, [side * 0.12, 0.014, 0.19], [side * 0.182, 0.026, 0.02], 0.005);
        } else {
          oval(head, 0x2d2123, side * 0.071, 0.059, 0.15, 0.047, 0.009, 0.012);
          oval(head, 0x452d24, side * 0.046, -0.058, 0.157, 0.055, 0.011, 0.012);
        }
      }
      if (!j) rod(head, 0x462c32, [-0.021, 0.012, 0.193], [0.021, 0.012, 0.193], 0.005);
      if (industrial) {
        const mask = oval(head, 0x444e58, 0, -0.076, 0.138, 0.166, 0.111, 0.11);
        for (const side of [-1, 1]) {
          cyl(mask, 0xe9b32b, 0.64 * side, -0.13, 0.79, 0.33, 0.38).rotation.x = PI * 0.5;
          rod(head, 0x343238, [side * 0.1, -0.064, 0.166], [side * 0.169, -0.01, 0], 0.01);
        }
        if (j) {
          oval(head, 0xe9b32b, 0, 0.153, 0, 0.223, 0.159, 0.241);
          oval(head, 0xfaac21, 0, 0.095, 0.04, 0.24, 0.03, 0.28);
          for (const side of [-1, 1]) block(torso, 0xf1b12b, 0.145 * side, 0.35, 0.133, 0.055, 0.41, 0.035);
          block(torso, 0xffdd82, 0, 0.22, 0.157, 0.398, 0.067, 0.03);
        }
      } else {
        const scarf = cyl(torso, j ? 0x134d56 : 0xeeb748, 0, 0.62, 0, 0.144, 0.078, 1.15);
        scarf.scale.z *= 0.87;
        const badge = oval(torso, j ? 0xd4522c : 0xffe385, 0.122, 0.481, 0.148, 0.033, 0.033, 0.011);
      }
    }
    const handoff = industrial ? null : L.handoff(k, family, mother, son);
    const heirloom = boat(family, -0.075, 0.665, 0.135, 0.097);
    const rail = group(family, 0, 0, -0.6);
    if (industrial) {
      for (let j = -4; j <= 4; j++) rod(rail, 0x4c4940, [j * 0.33, 0, 0], [j * 0.33, 1.53, 0], 0.011);
      for (let j = 0; j < 11; j++) rod(rail, 0x645e52, [-1.42, 0.13 * j, 0], [1.42, 0.13 * j, 0], 0.006);
      block(rail, 0xa83a25, -0.2, 1.29, -0.04, 2.41, 0.046, 0.048);
      sign(rail, 'PIER  04', '#171f28', '#e5a12b', -1.06, 1.04, 0.021, 0.61, 0.28);
    } else {
      for (let j of [-1, 1]) block(rail, 0x784829, j * 0.67, 0.26, 0, 0.06, 0.51, 0.08);
      block(rail, 0xa66a37, 0, 0.5, 0, 1.46, 0.061, 0.071);
      for (let i = 0; i < 32; i++) {
        const x = sin(i) * 0.68,
          h = 0.12 + 0.22 * cos(i * 23) ** 2;
        rod(rail, 0x36673e, [x, 0.05, 0], [x, h, 0.062], 0.009);
        oval(rail, [0xffcc57, 0xf47053, 0xf8e4d3][i % 3], x, h, 0.062, 0.039);
      }
    }
    const paper = boat(scene, 0, 0, 1.29, 0.48);
    const cloud = group(scene);
    for (let i = 0; i < 22; i++)
      oval(
        cloud,
        industrial ? 0x53484d : 0xfff7df,
        random() * 70 - 35,
        12 + random() * 3,
        -22 - random() * 7,
        4 + random() * 3,
        1.4,
        2,
        8,
      );
    bake(cloud);
    bake(flat);
    bake(train);
    return (out, s, t, fly, clock = 100) => {
      const p = ease(t / 14),
        u = sin(0.4 * t),
        dt = s.t;
      paper.position.set(
        industrial ? -0.21 : -0.7 + 1.55 * p,
        industrial ? 0.016 : 0.058 + 0.03 * sin(t * 2.2),
        1.24 + 0.23 * (industrial ? 0 : u),
      );
      paper.rotation.set(
        industrial ? 0.17 : 0.06 * sin(t * 2.3),
        industrial ? -0.47 : 0.19 * sin(t * 1.4),
        industrial ? -0.16 : 0.074 * sin(t * 2.8),
      );
      const meet = ease((t - 15.8) / 8.45),
        talk = ease((t - 24) / 4),
        share = ease((t - 28) / 4);
      family.visible = !fly;
      mother.body.rotation.y = 0.21 + 0.34 * talk;
      son.body.rotation.y = -0.21 - 0.23 * talk;
      mother.head.rotation.y = 0.16 * sin(0.72 * t) + talk * 0.36;
      son.head.rotation.y = -0.14 * cos(0.64 * t) - talk * 0.27;
      mother.head.rotation.x = industrial ? 0.27 : 0.13 - 0.28 * share;
      son.head.rotation.x = industrial ? 0.35 : 0.19 + 0.11 * sin(t);
      mother.arms[1][0].rotation.x = industrial ? -0.25 : -0.85;
      mother.arms[1][1].rotation.x = industrial ? -0.36 : -0.82;
      son.arms[0][0].rotation.x = -0.13 - 0.82 * share;
      son.arms[0][1].rotation.x = -0.18 - 0.36 * share;
      const transfer = clock < 16 && !industrial && !fly;
      const closeUp = handoff?.(clock, transfer);
      heirloom.visible = !industrial && !transfer;
      if (transfer) {
        mother.head.rotation.x = 0.21;
        mother.arms[1][0].rotation.x = -0.22;
        mother.arms[1][1].rotation.x = -0.19;
        son.head.rotation.x = 0.25;
        son.head.rotation.y = -0.24;
      }
      heirloom.position.set(-0.14 + 0.26 * share, 0.876 + 0.031 * sin(share * PI), 0.26);
      heirloom.rotation.y = -0.33 + 0.54 * share;
      family.position.y = 0.32 + sin(t * 2.2) * 0.003;
      cloud.position.x = t * 0.25;
      ripples.uniforms.time.value = dt;
      swing.rotation.x = industrial ? 0.035 * sin(t * 1.47) : 0.48 * sin(t * 2.53);
      train.position.x = ((t * 1.64 + 6) % 27) - 13;
      readers.forEach((person, i) => {
        const dir = i % 2 ? 1 : -1;
        person.body.position.x = dir * (((t * 0.49 + i * 2.7) % 17) - 8.5);
        person.body.rotation.y = (dir * PI) / 2;
        person.walk(t + i * 0.39, 0.97 + i * 0.034);
      });
      birds.forEach(({ bird, wings }, i) => {
        bird.position.set(
          ((t * 2.1 + i * 0.91) % 26) - 14,
          4.3 + sin(i * 5 + t * 0.7) + i * 0.29,
          -3 - i * 0.92,
        );
        wings.forEach((w, j) => (w.rotation.x = (j ? 1 : -1) * sin(i + t * (5 + i * 0.31)) * 0.64));
      });
      smokestacks.forEach(({ puff, x, height, n }) => {
        const a = (t * 0.19 + n / 7 + x) % 1,
          b = a < 0 ? 1 + a : a;
        puff.position.set(x + b * b * 4, height + 0.26 + 5 * b, -7.75 + b * 0.3);
        puff.scale.setScalar(0.23 + b * 1.4);
      });
      cranes.forEach(({ boom, hook }, i) => {
        boom.rotation.y = sin(t * 0.28 + i) * 1.2;
        hook.scale.y = 1 + 0.45 * sin(t * 0.9 + i);
      });
      turbines.forEach((g, i) => (g.rotation.z = t * 0.56 + i * 0.7));
      if (fly) {
        let v = ease(t / 10);
        camera(5 + 3 * v, 1.7 + 9 * v, 10 + 5 * v, 1, 1.5, -2 - 6 * v, 49 + v * 6);
      } else {
        const blend = (a, b) => a + (b - a) * meet;
        camera(
          blend(-2.08 + 3 * p, -2.47 + 0.23 * sin(t * 0.44)),
          blend(3.25 - 2.58 * p, 1.312) + 0.43 * sin(meet * PI),
          blend(10.9 - 7.19 * p, 1.44 - 0.35 * talk + 0.22 * share),
          blend(0.15, -2.5),
          blend(2.24 - 1.88 * p, 1.219 + 0.045 * talk),
          blend(-4.8 + 5.4 * p, -0.21),
          blend(45 + 3 * u, 38.2 - 1.95 * talk),
        );
      }
      if (!fly && clock < 15.4) {
        const z = ease((clock - 10.5) / 4.9);
        const pose = closeUp || [-2.29, 1.361, 1.474, -2.5, 1.203, -0.205, 38];
        const wide = [
          -2.08 + 3 * p,
          3.25 - 2.58 * p,
          10.9 - 7.19 * p,
          0.15,
          2.24 - 1.88 * p,
          -4.8 + 5.4 * p,
          45 + 3 * u,
        ];
        camera(...pose.map((v, i) => v + (wide[i] - v) * z));
      }
      if (!industrial && !fly && clock >= 8 && clock <= 11) {
        k.cam.updateMatrixWorld();
        L.familyScreen = [mother, son].map((person) => {
          const p = person.head.getWorldPosition(k.V()).project(k.cam);
          return [(p.x + 1) / 2, (1 - p.y) / 2];
        });
      }
      draw(out, dt, {
        exposure: industrial ? 0.87 : 1.13,
        bloom: industrial ? 0.32 : 0.14,
        saturation: industrial ? 0.69 : 1.13,
      });
    };
  }
  let good, bad;
  L.dockMemory = (ctx, out, s, time) => {
    good ??= coast(ctx, false);
    good(out, s, 0, false, time);
  };
  L.estuary = (ctx, name) => {
    good ??= coast(ctx, false);
    if (name === 'valley') return { draw: (out, s, t) => good(out, s, t, true) };
    bad ??= coast(ctx, true);
    const g = ctx.gfx;
    const a = g.target({}),
      b = g.target({});
    const join = g.pass(
      `uniform sampler2D tLeft,tRight;uniform float split;
      void main(){
        float d=(vUv.x-split)*uRes.x;
        vec3 c=mix(texture(tLeft,vUv).rgb,texture(tRight,vUv).rgb,smoothstep(-1.,1.,d));
        float r=length(vec2(d,(vUv.y-.5)*uRes.y));
        c=mix(c,vec3(.22,.47,1.),1.-smoothstep(2.,3.,abs(d)));
        c=mix(c,vec3(1.),1.-smoothstep(10.,11.,r));
        o=vec4(c,1.);
      }`,
      { tLeft: a.texture, tRight: b.texture, split: 0.5 },
    );
    return {
      draw(out, s, t) {
        if (t >= 50) {
          (ctx.worksRoad ??= L.twilight(ctx, true))(a, t - 50);
          (ctx.sunsetRoad ??= L.twilight(ctx, false))(b, t - 50);
          join.u.split.value = L.split;
          join.render(out);
          return;
        }
        t = t < 10.1 ? t : t < 15.1 ? 10.1 : t - 5;
        if (t < 10.35) return good(out, s, 0, false, t);
        const shore = Math.max(0, t - 11);
        bad(a, s, shore, false, t);
        good(b, s, shore, false, t);
        join.u.split.value = -0.04 + (0.04 + L.split) * ease((t - 10.35) / 1.09);
        join.render(out);
      },
    };
  };
})(window.LBS);
