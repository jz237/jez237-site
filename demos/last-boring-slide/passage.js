// The trace on the title page, the drowned predictions and the bridge steel.
((L) => {
  const { sin, cos, PI, TAU, rng, ease, clamp } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, q) => a + q * (b - a);
  // Keep the break in the rim and two small satellite drops in the same place on every copy.
  L.coffee = (g, strength = 0.3, ink = '#934114', x = 0.202, y = 0.404, r = 0.085) => {
    const rnd = rng(474);
    g.save();
    g.translate(g.canvas.width * x, g.canvas.height * y);
    g.scale((r * g.canvas.width) / 100, (r * g.canvas.width) / 100);
    g.fillStyle = g.strokeStyle = ink;
    g.lineCap = 'round';
    g.globalAlpha = strength * 0.115;
    g.beginPath();
    g.arc(0, 0, 99, 0, TAU);
    g.fill();
    for (let i = 0; i < 210; i++) {
      const a = rnd() * TAU;
      if (a > 0.32 && a < 1.01) continue;
      let radius = 98 + 1.65 * sin(3 * a) + rnd() * 3;
      g.globalAlpha = strength * (0.062 + rnd() * 0.23);
      g.lineWidth = 0.85 + 4.8 * rnd() * (0.74 + 0.46 * sin(a * 2));
      g.beginPath();
      g.arc(0, 0, radius, a, a + 0.016 + 0.24 * rnd());
      g.stroke();
    }
    for (let [u, v, d] of [
      [-81, 64, 5],
      [77, -82, 8.5],
      [96, -92, 3.7],
      [-102, 13, 4],
      [57, 84, 3.5],
    ]) {
      g.globalAlpha = strength * 0.75;
      g.beginPath();
      g.ellipse(u, v, d, d * 1.17, 0.52, 0, TAU);
      g.fill();
    }
    g.restore();
  };
  L.typePage = (g, w, h, stain = 0.34) => {
    g.save();
    g.fillStyle = '#fffcf3';
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = '#182236';
    g.font = w * 0.05 + 'px Arial';
    g.fillText('The Future of AI', w * 0.5, (h * 450) / 1080);
    g.font = w * 0.024 + 'px Arial';
    g.fillStyle = '#647184';
    g.fillText('An Overview', w * 0.5, (h * 590) / 1080);
    g.fillStyle = '#3f6fb5';
    g.fillRect(0, h * 0.979, w, h * 0.021);
    g.textAlign = 'right';
    g.fillStyle = '#606974';
    g.font = w * 0.014 + 'px Arial';
    g.fillText('1', w * 0.973, h * 0.946);
    if (stain) L.coffee(g, stain);
    g.restore();
  };
  // Move a cylinder between two measured joint locations, keeping its radii intact.
  L.span = (k, part, a, b) => {
    const v = k.V(...b).sub(k.V(...a));
    part.position.set(...a).addScaledVector(v, 0.5);
    part.scale.y = Math.max(0.00001, v.length());
    part.quaternion.setFromUnitVectors(k.V(0, 1, 0), v.normalize());
  };
  L.breakfast = (k, p, mother, teal, rust) => {
    const { group, screen, oval, cyl, ring, rod, glow } = k;
    const stage = group(p),
      paper = screen(
        stage,
        -0.845,
        0.875,
        0.324,
        0.89,
        0.500625,
        (g, w, h) => L.typePage(g, w, h, 0.79),
        1024,
      );
    paper.rotation.x = -PI / 2;
    const cup = group(stage),
      base = [-1.11, 0.88, 0.276];
    cyl(cup, teal, 0, 0.091, 0, 0.078, 0.18, 1.14, 44);
    cyl(cup, 0x452417, 0, 0.182, 0, 0.086, 0.004, 1, 48);
    ring(cup, 0xf6ddae, 0, 0.185, 0, 0.087, 0.004).rotation.x = PI / 2;
    ring(cup, teal, -0.095, 0.102, 0, 0.052, 0.013);
    ring(cup, 0xe9bb73, 0, 0.033, 0, 0.081, 0.0024).rotation.x = PI / 2;
    const skin = 0xb86c47,
      reach = group(stage);
    const upper = cyl(reach, rust, 0, 0, 0, 0.086, 1, 1.12),
      elbow = oval(reach, rust, 0, 0, 0, 0.088);
    const lower = cyl(reach, skin, 0, 0, 0, 0.069, 1, 0.73);
    const hand = group(reach);
    oval(hand, skin, 0, 0, 0, 0.056, 0.068, 0.064);
    for (let i = 0; i < 4; i++) {
      const y = 0.047 - i * 0.029;
      rod(hand, skin, [0.008, y, 0.046], [0.072, y, 0.027], 0.0165, 0.88);
      oval(hand, skin, 0.073, y, 0.027, 0.0142);
    }
    rod(hand, skin, [0.004, 0.031, -0.039], [0.082, 0.063, -0.012], 0.023, 0.7);
    const vapor = [];
    for (let j = 0; j < 4; j++) {
      const mat = new k.T.MeshBasicMaterial({ color: 0xfff4cd, transparent: true, depthWrite: false });
      vapor.push(oval(cup, mat, 0, 0, 0, 0.006, 0.019, 0.007));
    }
    return (b, t) => {
      const active = b === 0,
        f = active ? ramp(3.1, 5.17, t) * (1 - ramp(10.85, 13.46, t)) : 0;
      const lift = ramp(5.88, 7.84, t) * (1 - ramp(10.02, 11.83, t));
      const grip = ramp(3.62, 5.52, t) * (1 - ramp(11.88, 13.67, t));
      mother.arms[0][0].visible = !active;
      cup.position.set(base[0] - 0.07 * lift, base[1] + 0.284 * lift, base[2] - 0.495 * lift);
      cup.rotation.x = -0.14 * lift;
      const start = [-0.82, 1.506, -0.875],
        joint = [-1.072 - grip * 0.16, 1.099 + lift * 0.156, -0.567 + 0.195 * grip];
      const tip = [
        mix(-1.063, cup.position.x - 0.151, grip),
        mix(0.9, cup.position.y + 0.114, grip),
        mix(-0.325, cup.position.z - 0.018, grip),
      ];
      elbow.position.set(...joint);
      L.span(k, upper, start, joint);
      L.span(k, lower, joint, tip);
      hand.position.set(...tip);
      for (let [j, drop] of vapor.entries()) {
        const a = (t * 0.85 + j * 0.25) % 1;
        drop.position.set(0.024 * sin(j + t * 4), 0.194 + 0.15 * a, 0.022 * cos(j * 4 + t));
        drop.material.opacity = 0.105 * sin(PI * a);
      }
      return f;
    };
  };
})(window.LBS);

// A single moving camera, with time-stamped control points for the subject and lens.
((L) => {
  const { TAU, PI, sin, cos, rng, ease, clamp } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, q) => a + q * (b - a);
  L.path = (keys, t) => {
    let i = 0;
    while (i + 2 < keys.length && t > keys[i + 1][0]) i++;
    const a = keys[Math.max(0, i - 1)],
      b = keys[i],
      c = keys[i + 1],
      d = keys[Math.min(keys.length - 1, i + 2)];
    const len = c[0] - b[0],
      v = clamp((t - b[0]) / len),
      q = v * v;
    return b.slice(1).map((x, j) => {
      const h = j + 1,
        u = ((c[h] - a[h]) * len) / (c[0] - a[0]),
        w = ((d[h] - x) * len) / (d[0] - b[0]);
      return x + (c[h] - x) * q * (3 - 2 * v) + u * v * (1 - v) ** 2 + w * q * (v - 1);
    });
  };
  // These deliberately fanciful headlines belong to fictional paper boats.
  L.seabed = (ctx) => {
    const k = L.kit(ctx, 0x021220, 0x84fff5, 0x659dbb),
      {
        T,
        scene,
        cam,
        sun,
        shade,
        block,
        cyl,
        oval,
        ring,
        group,
        mesh,
        rod,
        glow,
        cable,
        camera,
        draw,
        V,
      } = k;
    const random = rng(9417),
      iron = 0x294451;
    scene.fog = new T.FogExp2(0x032135, 0.043);
    sun.castShadow = false;
    sun.position.set(-8, 15, 3);
    sun.intensity = 2.3;
    shade.groundColor.set(0x00263d);
    shade.intensity = 1.65;
    const bottom = mesh(
      scene,
      new T.PlaneGeometry(410, 410),
      new T.ShaderMaterial({
        uniforms: { time: { value: 0 } },
        vertexShader: `varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 u;uniform float time;
      void main(){vec2 v=u+vec2(sin(u.y*1.48+time*.56),cos(u.x*1.52-time*.3))*.18;
      float f=abs(sin(v.x*4.+v.y*.86+time*.64)+cos(v.y*5.+v.x+time*.42));
      float d=length(u-vec2(-2.,0.));
      vec3 c=mix(vec3(.0025,.015,.03),vec3(.012,.087,.12)*(.58+.33*exp(-f*10.)+.08*sin(v.x*19.+v.y*71.)),exp(-d*.044));
      gl_FragColor=vec4(c,1.);}`,
      }),
      0,
      -0.06,
      0,
    );
    bottom.rotation.x = -PI / 2;
    const geom = new T.BufferGeometry(),
      pos = [],
      uv = [],
      colors = [];
    const tri = (a, b, c, shade, ink = false) => {
      for (const [x, y, z] of [a, b, c]) {
        pos.push(x, y, z);
        uv.push(...(ink ? [0.5 + x * 0.377, 0.13 + y * 1.18] : [0.035, 0.92]));
        colors.push(shade, shade, shade);
      }
    };
    for (const side of [-1, 1]) {
      const l = [-1.28, 0.73, 0],
        r = [1.28, 0.73, 0],
        j = [0, 0.59, side * 0.42],
        f = [-0.72, 0.01, side * 0.12],
        b = [0.72, 0.01, side * 0.12],
        o = [0, 0.03, side * 0.135],
        top = [0, 1.16, 0],
        edge = [0, 0.32, side * 0.23];
      tri(l, f, j, 0.89, true);
      tri(f, o, j, 0.96, true);
      tri(o, b, j, 1, true);
      tri(b, r, j, 0.86, true);
      tri(l, j, edge, 0.47);
      tri(j, r, edge, 0.56);
      tri(top, edge, [-0.72, 0.37, 0], 0.8);
      tri(top, [0.72, 0.37, 0], edge, 0.96);
      tri(top, [0.031, 0.31, side * 0.228], edge, 0.55);
    }
    for (const [name, a, n] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['color', colors, 3],
    ])
      geom.setAttribute(name, new T.Float32BufferAttribute(a, n));
    geom.computeVertexNormals();
    const headlines = [
      'Flying cars by 1980',
      'No paper by 1990',
      'Moon hotels by 2000',
      'Cities at sea by 1975',
      'No traffic by 2005',
      'Jetpacks by 1985',
      'Meals in pills by 1995',
      'Mars schools by 2010',
    ];
    const batch = headlines.map(() => []),
      pin = new T.Object3D();
    // A sparse first row leaves room to lower the camera all the way to the sand.
    for (let row = 0; row < 56; row++)
      for (let j = -32; j <= 32; j++) {
        if (row === 1 && Math.abs(j) < 2) continue;
        const near = !row && Math.abs(j) < 2;
        const x = j * 3.28 + (near ? 0 : (row % 2) * 1.42 + 0.36 * (random() - 0.5));
        const z = -row * 2.37 + (near ? 0 : random() * 0.48 - 0.24);
        pin.position.set(x, 0.006 + random() * 0.026, z);
        pin.scale.setScalar(near ? 1.05 : 0.66 + random() * 0.47);
        pin.rotation.set(
          0.046 * (random() - 0.5),
          near ? -0.12 * j : random() * 0.88 - 0.44,
          (near ? 0.03 : 0.145) * (random() - 0.5),
        );
        pin.updateMatrix();
        batch[near ? j + 1 : Math.floor(random() * headlines.length)].push(pin.matrix.clone());
      }
    batch.forEach((poses, i) => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = ['#bec5ad', '#e6d8ad', '#ccdcd0', '#b9c4b0'][i % 4];
      g.fillRect(0, 0, 1024, 512);
      for (let j = 0; j < 6200; j++) {
        g.fillStyle = random() > 0.38 ? '#77603c1b' : '#ffffef50';
        g.fillRect(random() * 1024, random() * 512, random() * 10, random() * 4);
      }
      g.fillStyle = '#0e1e28';
      g.textAlign = 'center';
      g.font = 'bold 61px Georgia';
      g.fillText(headlines[i], 512, 263, 624);
      g.fillStyle = '#314846';
      g.fillRect(198, 287, 628, 3);
      g.font = '19px Georgia';
      g.fillText('T H E    D A I L Y    F O R E C A S T', 512, 328);
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      const pile = new T.InstancedMesh(
        geom,
        new T.MeshStandardMaterial({ map, side: T.DoubleSide, vertexColors: true, roughness: 0.87 }),
        poses.length,
      );
      poses.forEach((m, j) => pile.setMatrixAt(j, m));
      scene.add(pile);
    });
    const anchor = group(scene, 0, -0.04, -2.38);
    anchor.rotation.z = -0.21;
    anchor.rotation.y = -0.36;
    cyl(anchor, iron, 0, 1.55, 0, 0.1, 2.75, 0.8);
    rod(anchor, iron, [-0.79, 2.25, 0], [0.79, 2.25, 0], 0.09);
    ring(anchor, iron, 0, 3.11, 0, 0.261, 0.068);
    for (let d of [-1, 1]) {
      cable(
        anchor,
        iron,
        [
          [0, 0.21, 0],
          [d * 0.6, 0.36, 0],
          [d * 0.96, 0.71, 0],
          [d * 1.14, 1.17, 0],
        ],
        0.106,
      );
      cyl(anchor, iron, d * 1.13, 1.19, 0, 0.232, 0.54, 0.018, 5).rotation.z = d * 0.32;
      oval(anchor, iron, d * 0.79, 2.25, 0, 0.103);
    }
    const link = new T.InstancedMesh(new T.TorusGeometry(0.173, 0.041, 7, 22), k.mat(iron), 46);
    for (let j = 0; j < 46; j++) {
      pin.rotation.set(0, (j * PI) / 2 + 0.18, 0.06);
      pin.scale.set(0.756, 1.3, 1);
      pin.position.set(0.65 + 0.042 * j, 3.36 + j * 0.33, -2.38 + j * 0.067);
      pin.updateMatrix();
      link.setMatrixAt(j, pin.matrix);
    }
    scene.add(link);
    const silt = new T.InstancedMesh(new T.IcosahedronGeometry(1), k.mat(0xffffff), 1500);
    for (let i = 0; i < 1500; i++) {
      const size = 0.018 + random() ** 4 * 0.16;
      pin.position.set((random() - 0.5) * 30, -0.025, -random() * 20 + 3);
      pin.rotation.set(0, random() * 6, random() * 0.32);
      pin.scale.set(size * 1.78, size * 0.6, size);
      pin.updateMatrix();
      silt.setMatrixAt(i, pin.matrix);
      silt.setColorAt(i, new T.Color().setHSL(0.52 + random() * 0.06, 0.32, 0.09 + random() * 0.1));
    }
    scene.add(silt);
    const dots = new T.BufferGeometry(),
      points = [];
    for (let j = 0; j < 3500; j++) points.push(random() * 44 - 22, random() * 21 - 1, 4 - random() * 43);
    dots.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    const dust = new T.Points(
      dots,
      new T.PointsMaterial({
        color: 0x9ee4e5,
        size: 0.021,
        transparent: true,
        opacity: 0.54,
        depthWrite: false,
      }),
    );
    scene.add(dust);
    const shafts = group(scene);
    for (let i = 0; i < 42; i++) {
      const light = new T.ShaderMaterial({
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 p;void main(){float a=sin(3.14159*p.x);gl_FragColor=vec4(.066,.58,.61,a*a*p.y*.095);}`,
      });
      const ray = mesh(
        shafts,
        new T.PlaneGeometry(0.21 + random() ** 3 * 4, 37),
        light,
        random() * 48 - 27,
        9,
        -random() * 33 + 1.5,
      );
      ray.rotation.z = 0.4 + random() * 0.12;
    }
    const sunbeam = new T.PointLight(0xd7fffa, 17, 7);
    scene.add(sunbeam);
    return {
      draw(out, s, t) {
        const path = L.path(
          [
            [0, -0.62, 7.47, 3.4, 0.67, 2.69, -2.28, 52],
            [2, -2.8, 2.27, 4.32, -2.28, 0.98, -0.4, 45],
            [4, -3.52, 0.87, 2.97, -3.28, 0.54, 0, 36],
            [6, -2.77, 0.83, 2.83, -2.56, 0.5, 0, 37],
            [8, -0.08, 0.91, 3.17, 0, 0.52, 0, 37],
            [10, 3.18, 1.02, 3.33, 3.16, 0.58, 0, 39],
            [11, 3.72, 1.56, 3.89, 3.21, 0.61, 0, 41],
            [13, 2.15, 4, 5.09, 0.56, 1.46, -3.24, 56],
            [15.4, -0.5, 9.13, 5.43, 0.65, 0.1, -9.76, 63],
            [17, -3.1, 12.9, 5, 0.6, -0.4, -12.8, 66],
          ],
          t,
        );
        camera(...path);
        sunbeam.position.set(path[3] - 0.61, path[4] + 0.85, path[5] + 2.38);
        dust.position.set(sin(0.37 * t) * 0.5, t * 0.068, 0);
        shafts.position.x = 0.6 * sin(t * 0.46);
        bottom.material.uniforms.time.value = t;
        draw(out, t, { exposure: 1.17, bloom: 0.22, contrast: 1.07, vignette: 0.41, grain: 0.032 });
      },
    };
  };
})(window.LBS);

// Leave space beside the path. A red bracket and three brass bolts identify the bay in both scales.
((L) => {
  const { PI, TAU, cos, sin, ease, clamp, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, q) => a + q * (b - a);
  const red = 0xd73317,
    ink = 0x172b3a,
    copper = 0xffb84e,
    teal = 0x17606a;
  L.bayPiece = (k, parent, x, y, z, scale = 1) => {
    const { group, block, cyl, rod, oval } = k;
    const bay = group(parent, x, y, z);
    bay.scale.setScalar(scale);
    for (let n = 0; n < 9; n++)
      block(bay, n % 2 ? 0xba743d : 0xd89552, 0, 0.002, n * 0.165 + 0.086, 3.14, 0.118, 0.161);
    for (let i of [-1, 1]) {
      rod(bay, red, [i * 1.27, -0.82, 0], [i * 1.27, -0.126, 1.43], 0.068);
      block(bay, red, i * 1.27, -0.11, 0.72, 0.14, 0.122, 1.56);
      cyl(bay, teal, 1.49 * i, 0.501, 1.427, 0.042, 0.98);
      block(bay, teal, i * 1.49, 0.95, 0.72, 0.06, 0.072, 1.49);
    }
    block(bay, red, 0, -0.076, 1.5, 3.22, 0.21, 0.093);
    for (let j = -1; j <= 1; j++) oval(bay, copper, j * 0.147, -0.06, 1.558, 0.044, 0.044, 0.023, 12);
    return bay;
  };
  L.modifyModel = (k, desk, adult) => {
    const { group, rod, oval, cyl, block } = k;
    const piece = L.bayPiece(k, desk, 0.19, 1.022, 0.189, 0.094);
    const skin = 0xb86c47,
      reach = group(desk),
      hand = group(reach);
    const sleeve = cyl(reach, 0xd4522c, 0, 0, 0, 0.088, 1, 0.96),
      fore = cyl(reach, skin, 0, 0, 0, 0.068, 1, 0.75);
    const elbow = oval(reach, 0xd4522c, 0, 0, 0, 0.092);
    oval(hand, skin, 0, 0, 0, 0.067, 0.036, 0.063);
    for (let i = 0; i < 4; i++) {
      const z = (i - 1.5) * 0.026;
      const joint = [-0.061, 0.005, z],
        p = [-0.084 + i * 0.004, -0.038, z];
      rod(hand, skin, [0.004, -0.003, z], joint, 0.015, 0.88);
      rod(hand, skin, joint, p, 0.013, 0.8);
      oval(hand, skin, ...p, 0.012);
    }
    rod(hand, skin, [0.02, 0, 0.043], [-0.037, -0.045, 0.067], 0.019, 0.79);
    return (b, t) => {
      const q = ramp(5.45, 8.84, t),
        lift = sin(PI * q),
        withdraw = ramp(8.92, 10.62, t);
      const show = b === 4;
      adult.body.position.x = show ? 0.01 - 0.31 * q : -0.6;
      adult.body.position.z = show ? -0.744 : -0.94;
      adult.torso.rotation.x = show ? 0.286 - 0.117 * withdraw : 0;
      adult.arms[1][0].visible = !show;
      piece.position.set(
        0.672 - 0.482 * q,
        0.975 + 0.047 * q + 0.26 * lift,
        0.346 - 0.157 * q + 0.057 * lift,
      );
      piece.rotation.y = -0.24 * (1 - q);
      piece.rotation.z = -0.16 * lift;
      const a = [adult.body.position.x + 0.24, 1.49, -0.638],
        h = [
          piece.position.x + 0.16 - 0.22 * withdraw,
          piece.position.y + 0.094 + 0.236 * withdraw,
          piece.position.z + 0.083 - 0.405 * withdraw,
        ];
      const j = [h[0] * 0.87 + 0.078, h[1] + 0.157, -0.194];
      L.span(k, sleeve, a, j);
      L.span(k, fore, j, h);
      elbow.position.set(...j);
      hand.position.set(...h);
      return show ? ramp(4.2, 6.3, t) * (1 - ramp(9.95, 11, t)) : 0;
    };
  };
  // One red I-section moves through all four spaces. All transforms are functions of film time.
  L.foundry = (ctx) => {
    const k = L.kit(ctx, 0xd3e5df, 0xffe3ba, 0xcce4ff),
      {
        T,
        scene,
        sun,
        shade,
        cam,
        V,
        mesh,
        block,
        cyl,
        oval,
        group,
        sign,
        screen,
        cable,
        ring,
        rod,
        glow,
        bake,
        camera,
        draw,
      } = k;
    const random = rng(237),
      metal = 0x384f5a,
      alloy = 0x9badb2,
      yellow = 0xe49624;
    sun.castShadow = false;
    sun.position.set(-4, 8, 6);
    scene.fog = new T.FogExp2(0xd7e2d7, 0.02);
    const shop = group(scene),
      town = group(scene),
      pier = group(scene, 44, 0, -5.67);
    const light = glow(0xb4faff, 4),
      hot = glow(0xffbb3e, 3.7);
    const monitor = group(scene, 0, 2.4, 7);
    block(monitor, ink, 0, 0, -0.13, 7.42, 4.71, 0.24);
    block(monitor, metal, 0, -2.44, -0.08, 0.44, 0.83, 0.26);
    block(monitor, ink, 0, -2.77, -0.08, 2.63, 0.09, 1.1);
    block(monitor, 0x79432c, 0, -2.95, -0.14, 13, 0.33, 3);
    const glass = screen(
      monitor,
      0,
      0,
      0.005,
      7.19,
      4.48,
      (g, w, h) => {
        g.scale(w / 800, h / 500);
        g.fillStyle = '#fff9e9';
        g.fillRect(0, 0, 800, 500);
        g.fillStyle = '#856245';
        g.font = 'bold 29px monospace';
        g.fillText('AGENT   003', 46, 58);
        g.fillStyle = '#142333';
        g.font = 'bold 49px Arial';
        g.fillText('The ferry landing', 46, 123);
        g.lineWidth = 2;
        g.strokeStyle = '#e4d9c6';
        for (let i = 0; i < 13; i++) {
          g.beginPath();
          g.moveTo(48, 153 + i * 19);
          g.lineTo(756, 153 + i * 19);
          g.stroke();
        }
        g.strokeStyle = '#166c69';
        g.lineWidth = 4;
        g.beginPath();
        for (let j = 0; j < 15; j++) {
          let x = 55 + 46 * j,
            h = 282 + Math.sin((j * PI) / 15) * 26;
          g.moveTo(x, h);
          g.lineTo(x + 23, h - 112);
          g.lineTo(x + 46, h);
          g.lineTo(x, h);
          if (j < 14) {
            g.moveTo(x + 23, h - 112);
            g.lineTo(x + 69, 282 + 26 * sin(((j + 1) * PI) / 15) - 112);
          }
        }
        g.stroke();
        g.fillStyle = '#142333';
        g.font = 'bold 31px monospace';
        g.fillText('Span 8 braced', 46, 456);
        g.fillStyle = '#c8371f';
        g.textAlign = 'right';
        g.fillText('08', 744, 456);
      },
      1280,
    );
    // The screen only dissolves inside the moving lens, past the bezel.
    glass.material.transparent = true;
    const brace = group(scene);
    block(brace, red, 0, 0, 0, 0.14, 3.92, 0.195);
    for (const side of [-1, 1]) {
      block(brace, red, side * 0.134, 0, 0, 0.084, 3.92, 0.426);
      block(brace, red, 0, side * 1.94, 0, 0.45, 0.12, 0.54);
      for (const edge of [-1, 1]) {
        const z = edge * 0.235;
        block(brace, 0xb92410, 0, side * 1.731, z, 0.348, 0.303, 0.052);
        for (let n of [-1, 1])
          oval(brace, copper, n * 0.086, side * 1.731, z * 1.13, 0.039, 0.041, 0.021, 12);
      }
    }
    const tag = sign(brace, '08', '#fff1ce', '#ac2c15', 0, 0, 0.229, 0.63, 0.32);
    tag.rotation.z = PI / 2;
    block(brace, 0xaf2716, 0, 0, 0.201, 0.32, 0.65, 0.04);
    bake(brace);
    // Shed with skylights, cable trays, twin welding stations and an overhead gantry.
    block(shop, metal, 1, -0.136, 0, 24, 0.23, 21);
    block(shop, ink, 1, 4.5, -5.48, 23, 10, 0.28);
    block(shop, metal, 1, 8.16, 0, 22, 0.3, 14);
    block(shop, ink, -6, 3.87, 0, 0.27, 8, 13);
    for (let i = -5; i < 11; i += 2) {
      block(shop, 0x267083, i, 4.92, -5.26, 1.75, 3.85, 0.11);
      for (let j = 0; j < 3; j++) block(shop, ink, i, 3.78 + j * 1.18, -5.16, 1.87, 0.094, 0.12);
      block(shop, metal, i - 0.945, 4, -5.11, 0.152, 8, 0.18);
      for (let j of [-3, 2]) {
        block(shop, metal, i, 7.66, j, 0.29, 0.6, 6);
        block(shop, light, i, 7.32, j, 0.146, 0.072, 3.45);
      }
    }
    for (let a of [-1, 1]) {
      block(shop, ink, 10.27, 4, a * 4.3, 0.46, 8, 0.38);
      block(shop, yellow, 10.23, 2, a * 4.31, 0.5, 4.16, 0.44);
      block(shop, yellow, 0, 6.8, a * 1.66, 21, 0.3, 0.23);
      for (let n = 0; n < 4; n++) block(shop, ink, 10.23, 0.55 + n * 0.96, a * 4.31, 0.53, 0.39, 0.47);
    }
    for (let j = 0; j < 14; j++) {
      const x = -5.93 + j * 0.655;
      cyl(shop, alloy, x, 1, 0, 0.13, 1.96, 1, 14).rotation.x = PI / 2;
      block(shop, ink, x, 0.49, 0, 0.24, 0.92, 1.54);
    }
    for (const a of [-1, 1]) {
      block(shop, metal, -1.43, 0.922, a * 0.99, 10, 0.39, 0.087);
      block(shop, yellow, -1.43, 0.942, a * 1.04, 10, 0.058, 0.035);
    }
    const arms = [];
    for (let a of [-1, 1]) {
      const x = a * 2.37;
      cyl(shop, ink, x, 0.36, -2.28, 0.48, 0.73, 0.86, 28);
      cyl(shop, yellow, x, 0.85, -2.28, 0.41, 0.38, 1, 28);
      const arm = group(scene),
        links = [0.23, 0.174, 0.089].map((r, i) => cyl(arm, i === 2 ? metal : yellow, 0, 0, 0, r, 1, 0.77));
      const joints = [0.33, 0.26, 0.13].map((r, i) => {
        const j = group(arm);
        cyl(j, ink, 0, 0, 0, r, r * 2.21, 1, 24).rotation.x = PI / 2;
        cyl(j, alloy, 0, 0, r * 1.19, r * 0.53, 0.067, 1, 24).rotation.x = PI / 2;
        return j;
      });
      const flare = oval(arm, glow(0xd9fcff, 8), 0, 0, 0, 0.073);
      const torch = new T.PointLight(0x71dbff, 3, 3.6);
      arm.add(torch);
      const sparks = new T.InstancedMesh(new T.BoxGeometry(), hot, 89);
      arm.add(sparks);
      arms.push({ a, links, joints, flare, torch, sparks });
    }
    const lorry = group(scene),
      cab = group(lorry, 3.35, 0, 0),
      wheels = [];
    block(lorry, ink, 0.4, 0.86, 0, 7.53, 0.32, 1.96);
    block(lorry, alloy, -0.16, 1.15, 0, 5.92, 0.18, 2.29);
    block(lorry, ink, -0.16, 1.28, 0, 5.92, 0.082, 2.31);
    for (let side of [-1, 1]) {
      for (let n = 0; n < 8; n++)
        block(lorry, n % 2 ? 0xe9341a : 0xffecd1, n * 0.701 - 2.66, 1.15, side * 1.157, 0.49, 0.071, 0.035);
      block(cab, ink, 0, 1.7, side * 1.051, 1.04, 0.046, 0.082);
      block(cab, 0x1d4d58, -0.09, 2.259, side * 1.04, 1.37, 0.897, 0.028);
      block(cab, ink, -0.11, 2.32, side * 1.057, 0.059, 0.838, 0.032);
      block(cab, yellow, 0, 2.92, 0, 1.94, 0.215, 2.19);
      block(cab, light, 1.09, 1.24, side * 0.736, 0.17, 0.15, 0.51);
      block(cab, metal, 0.71, 2.09, side * 1.22, 0.064, 0.56, 0.299);
      block(cab, ink, 0.69, 2.29, side * 1.41, 0.16, 0.34, 0.117);
      block(lorry, 0xaf2212, -3.139, 1.089, side * 0.881, 0.116, 0.22, 0.45);
      for (let x of [-2.21, -0.924, 3.53]) {
        const w = group(lorry, x, 0.56, side * 1.045);
        cyl(w, 0x151c27, 0, 0, 0, 0.552, 0.384, 1, 32).rotation.x = PI / 2;
        cyl(w, alloy, 0, 0, side * 0.199, 0.332, 0.081, 1, 26).rotation.x = PI / 2;
        cyl(w, ink, 0, 0, side * 0.247, 0.174, 0.051, 1, 22).rotation.x = PI / 2;
        for (let n = 0; n < 6; n++)
          oval(
            w,
            metal,
            0.234 * cos((n * PI) / 3),
            0.234 * sin((n * PI) / 3),
            side * 0.246,
            0.04,
            0.04,
            0.029,
            8,
          );
        wheels.push(w);
      }
    }
    block(cab, yellow, 0, 1.88, 0, 1.91, 1.94, 2.051);
    block(cab, 0x17394f, 0.963, 2.244, 0, 0.045, 0.915, 1.837);
    block(cab, ink, 1.047, 1.387, 0, 0.154, 0.57, 0.96);
    for (let n = 0; n < 4; n++) block(cab, alloy, 1.13, 1.185 + n * 0.127, 0, 0.04, 0.025, 0.871);
    for (const x of [-1.57, 1.57]) block(lorry, 0xbd7c46, x, 1.399, 0, 0.29, 0.154, 1.65);
    const rig = () => {
      const mount = group(scene),
        hooks = [];
      block(mount, yellow, 0, 0, 0, 1.68, 0.41, 1.79);
      for (let a of [-1, 1]) {
        const cord = cyl(scene, ink, 0, 0, 0, 0.024, 1, 1, 8),
          shoe = group(scene);
        block(shoe, ink, 0, 0.086, 0, 0.391, 0.148, 0.519);
        block(shoe, yellow, 0, 0.196, 0, 0.282, 0.085, 0.4);
        hooks.push({ a, cord, shoe });
      }
      return (x, y, z, limit, swivel = 0) => {
        mount.position.set(x, limit, z);
        for (let { a, cord, shoe } of hooks) {
          const pt = [x + 1.35 * a * cos(swivel), y + 1.35 * a * sin(swivel), z];
          shoe.position.set(...pt);
          shoe.rotation.z = swivel;
          L.span(k, cord, [x + 0.564 * a, limit, z], pt);
        }
      };
    };
    const overhead = rig(),
      hoist = rig();
    block(town, 0x46545c, 31, -0.101, 0, 57, 0.19, 6.1);
    for (let i = 0; i < 22; i++) block(town, 0xffeed3, 10 + i * 2.31, 0.001, 2, 1.008, 0.012, 0.078);
    block(town, 0xa98b67, 36, -0.273, 0.2, 53, 0.48, 6.54);
    block(town, 0x2590a6, 38, -0.7, -19, 74, 0.51, 32);
    const water = new T.InstancedMesh(new T.BoxGeometry(), glow(0xfde1aa, 1.4), 420);
    const dummy = new T.Object3D();
    for (let i = 0; i < 420; i++) {
      dummy.position.set(random() * 61 + 10, -0.437, -3.2 - random() * 31);
      dummy.scale.set(0.18 + random() * 0.92, 0.009, 0.032 + random() * 0.04);
      dummy.updateMatrix();
      water.setMatrixAt(i, dummy.matrix);
    }
    scene.add(water);
    for (let i = 0; i < 68; i++) {
      const x = random() * 72 + 2,
        h = 2 + random() ** 2 * 11,
        z = -24 - random() * 15;
      block(town, [0x9eb8bf, 0xf0dbab, 0x6f969c, 0xd28a60][i % 4], x, h / 2 - 0.7, z, 1.86, h, 2.9);
      for (let y = 1; y < h - 0.83; y += 0.927) block(town, 0x39617a, x, y, z + 1.485, 1.46, 0.379, 0.062);
    }
    for (let j = 0; j < 12; j++) {
      const x = 12 + 1.78 * j;
      const tree = group(town, x, -0.15, -3.97);
      cyl(tree, 0x574a3b, 0, 1, 0, 0.11, 2);
      for (let i = 0; i < 3; i++)
        oval(
          tree,
          [0x2f7154, 0x899132, 0x638e37][i],
          0.36 * cos(i * 2),
          2.76 + random(),
          0.38 * sin(i * 2),
          0.986,
          1.426,
          1.06,
          8,
        );
    }
    // Final opening is exactly the height of the original moving part.
    block(pier, 0xbe8046, 0, 1.818, 0, 23.6, 0.221, 3.39);
    for (let a of [-1, 1]) {
      const pts = [];
      for (let i = -30; i <= 30; i++) {
        const x = i / 3,
          h = 1.98 + 3.97 * (1 - (x / 10) ** 2);
        pts.push([x, h, a * 1.64]);
        if (i % 3 === 0 && (i !== 0 || a < 0)) cyl(pier, teal, x, (1.9 + h) / 2, a * 1.64, 0.066, h - 1.9);
      }
      cable(pier, 0xc75022, pts, 0.17);
      block(pier, metal, a * 9.76, 0.658, 0, 0.84, 2.36, 3.21);
    }
    L.bayPiece(k, pier, 2.48, 1.879, 1.68);
    for (let a of [-1, 1]) {
      block(town, metal, 44 + a * 4.2, 5.1, -9.5, 0.39, 10.24, 0.56);
      block(town, yellow, 44 + a * 4.2, 10.48, -4.2, 0.39, 0.48, 11.7);
    }
    block(town, yellow, 44, 10.46, -2.82, 9.46, 0.45, 0.59);
    bake(town);
    bake(shop);
    bake(pier);
    const lamp = new T.PointLight(0x95c9ff, 15, 9);
    lamp.position.set(0.41, 5, 3.4);
    scene.add(lamp);

    return (out, t) => {
      const zoom = ramp(1.65, 3.71, t),
        ride = ramp(9.62, 14.78, t),
        step = ramp(6.76, 8.69, t);
      const load = ramp(6.18, 7.32, t) * (1 - ramp(8.02, 9.15, t)),
        dock = ramp(14.94, 17.74, t),
        up = ramp(14.76, 16.72, t);
      const set = ramp(17.53, 18.69, t),
        turn = ramp(15.58, 17.7, t) * PI * 0.5;
      const truckX = 6.2 + 37.8 * ride,
        x = 6.2 * step + 37.8 * ride;
      const z = 7.072 * (1 - ramp(2.03, 3.71, t)) - 4.03 * dock;
      const y = mix(2.4, 1.32, zoom) + 0.335 * step + 2.23 * load + 5.27 * up - 2.985 * set;
      const length = 0.259 + 0.741 * zoom;
      brace.position.set(x, y, z);
      brace.rotation.z = -PI * 0.5 * ramp(1.89, 3.69, t) + turn;
      brace.scale.setScalar(length);
      const reveal = ramp(1.65, 2.31, t);
      monitor.visible = t < 3;
      monitor.children.forEach((item) => {
        if (item !== glass) item.visible = t < 2.04;
      });
      glass.material.opacity = 1 - reveal;
      const outside = ramp(10.41, 11.33, t);
      scene.fog.color.set(0x122534).lerp(new T.Color(0xffedd0), outside);
      scene.background.copy(scene.fog.color);
      scene.fog.density = 0.027 - 0.01 * outside;
      sun.intensity = 1.91 + 1.22 * outside;
      shade.intensity = 1.06 + outside * 0.66;
      lorry.position.x = truckX;
      lorry.position.y = 0.011 * sin(truckX * 3) * sin(PI * ride);
      for (const w of wheels) w.rotation.z = -truckX / 0.55;
      water.position.x = sin(t * 0.86) * 0.34;
      for (const { a, links, joints, flare, torch, sparks } of arms) {
        const meet = ramp(3.24, 4.24, t) * (1 - ramp(5.76, 6.52, t));
        const weld = ramp(4.21, 4.32, t) * (1 - ramp(5.69, 5.82, t));
        const seed = a * 3.1;
        const point = [
          a * (2.45 - 0.84 * meet),
          3.03 - 1.51 * meet,
          -0.54 + meet * 0.65 + 0.09 * sin(6 * t + seed),
        ];
        const shoulder = [2.37 * a, 1.12, -2.28],
          joint = [a * (3.59 - 0.57 * meet), 3.83 - 0.55 * meet, -1.85];
        const wrist = [a * (2.67 - 0.81 * meet), 3.45 - 1.43 * meet, -0.87 + 0.77 * meet];
        const poses = [shoulder, joint, wrist, point];
        for (let j = 0; j < 3; j++) {
          L.span(k, links[j], poses[j], poses[j + 1]);
          joints[j].position.set(...poses[j]);
        }
        flare.position.set(...point);
        flare.scale.setScalar(weld * (0.09 + 0.039 * cos(67 * t)));
        torch.intensity = weld * (3.65 + 1.47 * sin(t * 48));
        torch.position.set(point[0], point[1] + 0.09, 0.23);
        sparks.visible = weld > 0;
        if (sparks.visible) {
          for (let j = 0; j < sparks.count; j++) {
            const age = (t * 2.42 + j * 0.743) % 1,
              ang = j * 3.49 + seed;
            const u = 1.84 * age * sin(j * 31),
              v = age * (2.76 + sin(ang * 5)) - 3.06 * age * age;
            dummy.position.set(point[0] + u * cos(ang), point[1] + v, point[2] + u * sin(ang));
            dummy.scale.set(0.014, 0.013 + 0.113 * (1 - age), 0.012).multiplyScalar(weld * (1 - age));
            dummy.rotation.set(sin(ang) * (age * 3), 0, cos(ang) * age * 3);
            dummy.updateMatrix();
            sparks.setMatrixAt(j, dummy.matrix);
          }
          sparks.instanceMatrix.needsUpdate = true;
          sparks.frustumCulled = false;
        }
      }
      const attach = ramp(5.5, 6.24, t),
        depart = ramp(9.15, 9.96, t);
      overhead(6.2 * step, mix(5.93, 1.5 + 0.335 * step + 2.23 * load, attach * (1 - depart)), 0, 6.716);
      const engaged = ramp(13.79, 14.77, t) * (1 - ramp(18.62, 19.71, t));
      hoist(44, mix(9.52, y + 0.18, engaged), -4.03 * dock, 10.31, turn);
      const [dx, cy, cz, tx, ty, tz, fov] = L.path(
        [
          [0, 0.81, 2.97, 15.97, 0, 2.37, 7, 36],
          [1.17, 0.095, 2.47, 12.1, 0, 2.4, 7, 32],
          [1.86, 0.02, 2.4, 9.41, 0, 2.4, 7, 36],
          [2.32, -0.03, 2.457, 8.33, 0, 2.24, 6.23, 42],
          [3.11, -0.76, 2.965, 5.32, 0, 1.8, 1.66, 48],
          [4.27, -1.57, 2.89, 4.33, -0.42, 1.763, 0.04, 43],
          [5.82, 1.461, 2.14, 3.85, 0.42, 1.725, 0.02, 44],
          [7.32, 2.27, 4.3, 5.41, 0.12, 3.36, 0, 41],
          [8.62, 3.41, 4.36, 7.89, 0.27, 2.75, 0, 40],
          [9.68, 4.37, 2.62, 8.74, 0.64, 1.734, 0, 35],
          [11.19, 2.37, 1.52, 8.648, 0.62, 1.57, 0, 35],
          [12.83, -1.62, 1.04, 8.29, 0.49, 1.58, 0, 34],
          [14.46, -4.59, 2.31, 7.09, 0.18, 1.91, -0.17, 38],
          [15.81, -4.48, 4.34, 6.56, 0.11, 4.17, -0.67, 42],
          [16.95, -3.34, 7.54, 3.96, 0, 6.61, -2.89, 41],
          [18.09, -1.12, 6.31, 2.89, 0, 4.975, -4.06, 42],
          [18.74, 1.137, 4.78, 4.04, 0.33, 3.89, -4.07, 41],
          [20.24, 7.49, 6.49, 14.9, 0.06, 2.84, -5.02, 39],
        ],
        t,
      );
      camera(x + dx, cy, cz, x + tx, ty, tz, fov);
      draw(out, t, {
        fade: 1 - ramp(0, 0.28, t),
        exposure: 1.22 - 0.12 * outside,
        bloom: 0.26 + 0.64 * sin(PI * reveal),
        vignette: 0.32,
      });
    };
  };
})(window.LBS);
