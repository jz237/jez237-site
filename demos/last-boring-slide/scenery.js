// Geometry for the interludes. A single linear-light render target is reused across cuts.
((L) => {
  const PI = Math.PI,
    TAU = 2 * PI,
    sin = Math.sin,
    cos = Math.cos,
    clamp = (x) => Math.min(1, Math.max(0, x)),
    ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const rng =
    (n = 1) =>
    () =>
      (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  function kit(ctx, background, light = 0xffe3ba, ambient = 0xbcdafa) {
    const { THREE: T, gfx } = ctx,
      scene = new T.Scene(),
      cam = new T.PerspectiveCamera(39, 16 / 9, 0.035, 320);
    const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    const sun = new T.DirectionalLight(light, 2.45),
      shade = new T.HemisphereLight(ambient, 0xffcfb7, 1.52);
    sun.position.set(-4, 7, 4);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 32 });
    sun.shadow.normalBias = 0.012;
    sun.shadow.bias = -0.0002;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun, shade);
    scene.background = new T.Color(background);
    const pal = new Map(),
      geom = new Map(),
      random = rng(384);
    function mat(c) {
      if (c.isMaterial) return c;
      if (!pal.has(c))
        pal.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.73, metalness: 0.08 }));
      return pal.get(c);
    }
    function glow(c, intensity = 1) {
      let key = c + '@' + intensity;
      if (!pal.has(key))
        pal.set(key, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(intensity) }));
      return pal.get(key);
    }
    function make(parent, obj, x, y, z) {
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    }
    const group = (p, x = 0, y = 0, z = 0) => make(p, new T.Group(), x, y, z);
    function mesh(p, g, c, x = 0, y = 0, z = 0) {
      let ob = make(p, new T.Mesh(g, mat(c)), x, y, z);
      ob.castShadow = !ob.material.isMeshBasicMaterial;
      ob.receiveShadow = true;
      return ob;
    }
    function shape(type, fn) {
      if (!geom.has(type)) geom.set(type, fn());
      return geom.get(type);
    }
    function block(p, c, x, y, z, w, h, d) {
      const ob = mesh(
        p,
        shape('cube', () => new T.BoxGeometry()),
        c,
        x,
        y,
        z,
      );
      ob.scale.set(w, h, d);
      return ob;
    }
    function oval(p, c, x, y, z, w, h = w, d = w, steps = 16) {
      const ob = mesh(
        p,
        shape('sphere' + steps, () => new T.SphereGeometry(1, steps, Math.ceil(steps * 0.7))),
        c,
        x,
        y,
        z,
      );
      ob.scale.set(w, h, d);
      return ob;
    }
    function cyl(p, c, x, y, z, r, h, top = 1, steps = 16) {
      const ob = mesh(
        p,
        shape('c' + steps + '/' + top, () => new T.CylinderGeometry(top, 1, 1, steps)),
        c,
        x,
        y,
        z,
      );
      ob.scale.set(r, h, r);
      return ob;
    }
    function ring(p, c, x, y, z, r, width) {
      return mesh(p, new T.TorusGeometry(r, width, 8, 48), c, x, y, z);
    }
    function rod(p, c, a, b, r, top = 1, steps = 10) {
      const x = V(...a),
        y = V(...b);
      let mid = x.clone().lerp(y, 0.5);
      const obj = cyl(p, c, mid.x, mid.y, mid.z, r, x.distanceTo(y), top, steps);
      obj.quaternion.setFromUnitVectors(V(0, 1, 0), y.sub(x).normalize());
      return obj;
    }
    function cable(p, c, pts, r) {
      return mesh(
        p,
        new T.TubeGeometry(
          new T.CatmullRomCurve3(pts.map((a) => V(...a))),
          Math.max(10, pts.length * 4),
          r,
          7,
          false,
        ),
        c,
      );
    }
    function screen(p, x, y, z, w, h, paint, width = 640) {
      const paper = document.createElement('canvas');
      paper.width = width;
      paper.height = Math.round((width * h) / w);
      const pen = paper.getContext('2d'),
        tex = new T.CanvasTexture(paper);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      const obj = mesh(p, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }), x, y, z);
      obj.refresh = (t) => {
        paint(pen, paper.width, paper.height, t);
        tex.needsUpdate = true;
      };
      obj.refresh(0);
      return obj;
    }
    function sign(p, text, c, bg, x, y, z, w, h) {
      return screen(p, x, y, z, w, h, (g, W, H) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        g.fillStyle = c;
        g.font = 'bold ' + H * 0.55 + 'px Arial';
        g.textBaseline = 'middle';
        g.textAlign = 'center';
        g.fillText(text, W / 2, H * 0.53, W * 0.92);
      });
    }
    // Batch static structures by geometry. Animated limbs, water and lights remain independent.
    function bake(p) {
      const byGeometry = new Map();
      p.updateWorldMatrix(true, true);
      const inv = p.matrixWorld.clone().invert();
      p.traverse((o) => {
        if (!o.isMesh || !o.material.isMeshStandardMaterial || o.material.map) return;
        if (!byGeometry.has(o.geometry)) byGeometry.set(o.geometry, []);
        byGeometry.get(o.geometry).push(o);
      });
      for (const [g, objects] of byGeometry) {
        if (objects.length < 3) continue;
        const batch = new T.InstancedMesh(g, mat(0xffffff), objects.length);
        batch.castShadow = batch.receiveShadow = true;
        objects.forEach((o, i) => {
          batch.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
          batch.setColorAt(i, o.material.color);
          o.removeFromParent();
        });
        p.add(batch);
      }
    }
    function leafTree(p, x, y, z, s = 1, season = false) {
      const b = group(p, x, y, z);
      b.scale.setScalar(s);
      rod(b, 0x654c42, [0, 0, 0], [0.07, 1.4, 0], 0.095, 0.46);
      const leaves = season ? [0xd97931, 0xfdbe52, 0xb94424] : [0x1c7258, 0x57a567, 0xa1c667];
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          rr = 0.46 * (1 - j / 9);
        const ox = cos(a) * rr,
          oz = sin(a) * rr,
          oy = 1 + j * 0.16;
        rod(b, 0x664634, [0.02, oy * 0.55, 0], [ox, oy, oz], 0.042, 0.4, 6);
        const ob = mesh(
          b,
          shape('leaves', () => new T.IcosahedronGeometry(1, 1)),
          leaves[(j / 3) | 0],
          ox,
          oy,
          oz,
        );
        ob.scale.set(0.47, 0.5 + random() * 0.35, 0.45);
        ob.rotation.y = a;
      }
      return b;
    }
    function boat(p, x, y, z, s = 1) {
      const b = group(p, x, y, z);
      const colors = [0xfff4d6, 0xe7d9be, 0xfffff6, 0xd8c3aa];
      function face(i, ...pts) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3));
        g.computeVertexNormals();
        if (i < 2) {
          const facing = pts.find((v) => v[2] !== 0)?.[2] > 0 ? 1 : -1;
          g.setAttribute(
            'uv',
            new T.Float32BufferAttribute(
              pts.flatMap(([x, y]) => [0.5 + x * 0.5 * facing, y * 1.79 + 0.126]),
              2,
            ),
          );
        }
        const m = i < 2 ? L.printedStock(T) : mat(colors[i]);
        m.side = T.DoubleSide;
        mesh(b, g, m);
      }
      for (let k of [-1, 1]) {
        const bow = [-1, 0.527, 0],
          stern = [1, 0.527, 0],
          rim = [0, 0.411, 0.38 * k];
        const left = [-0.535, 0.009, 0.045 * k],
          right = [0.535, 0.009, 0.045 * k],
          keel = [0, 0, 0.164 * k];
        face(0, bow, left, rim);
        face(0, left, keel, rim);
        face(1, keel, right, rim);
        face(1, right, stern, rim);
        face(2, [0, 1, 0], [-0.621, 0.191, 0], [0, 0.17, 0.158 * k]);
        face(3, [0, 1, 0], [0.621, 0.191, 0], [0, 0.17, 0.158 * k]);
        face(3, bow, rim, [0, 0.36, 0.312 * k]);
        face(2, stern, [0, 0.36, 0.312 * k], rim);
      }
      b.scale.setScalar(s);
      return b;
    }
    function human(p, x, y, z, size = 1, coat = 0xb8452b, skin = 0xac6447, bun = false, hair = 0x302634) {
      const body = group(p, x, y, z);
      body.scale.setScalar(size);
      const pants = 0x2b4052,
        torso = group(body, 0, 0.86, 0);
      oval(torso, coat, 0, 0.3, 0, 0.246, 0.38, 0.163);
      cyl(torso, coat, 0, 0.22, 0, 0.225, 0.38, 1.08).scale.z *= 0.72;
      cyl(torso, skin, 0, 0.659, 0, 0.083, 0.18);
      const head = group(torso, 0, 0.814, 0.018);
      oval(head, skin, 0, 0, 0, 0.17, 0.214, 0.183);
      oval(head, hair, -0.015, 0.092, -0.021, 0.185, 0.158, 0.19);
      oval(head, hair, 0, 0.008, -0.083, 0.184, 0.195, 0.13);
      if (bun) oval(head, hair, 0.025, 0.152, -0.147, 0.125);
      oval(head, skin, 0, -0.02, 0.169, 0.029, 0.034, 0.037);
      cable(
        head,
        0x603532,
        [
          [-0.042, -0.084, 0.163],
          [0, -0.092, 0.167],
          [0.042, -0.084, 0.163],
        ],
        0.006,
      );
      cyl(torso, 0xe5caa4, 0, 0.605, 0, 0.115, 0.028);
      for (let j = 0; j < 3; j++) oval(torso, 0xe7c08d, 0, 0.46 - j * 0.097, 0.163, 0.015);
      for (let j = 0; j < 6; j++)
        oval(
          head,
          hair,
          -0.135 + j * 0.05,
          0.138 + 0.02 * sin(j),
          0.094 - 0.012 * Math.abs(j - 3),
          0.061,
          0.078,
          0.064,
        );
      const arms = [],
        legs = [];
      for (const k of [-1, 1]) {
        oval(head, skin, k * 0.16, -0.014, 0, 0.033, 0.045, 0.027);
        oval(head, 0x221e26, k * 0.071, 0.012, 0.164, 0.014, 0.018, 0.011);
        const arm = group(torso, k * 0.2, 0.49, 0),
          elbow = group(arm, 0, -0.31, 0);
        oval(arm, coat, 0, -0.135, 0, 0.089, 0.224, 0.096);
        arm.rotation.z = k * 0.13;
        rod(elbow, skin, [0, 0.012, 0], [0, -0.27, 0], 0.069, 0.68);
        oval(elbow, skin, 0, -0.294, 0, 0.059, 0.084, 0.059);
        const leg = group(body, k * 0.105, 0.88, 0),
          knee = group(leg, 0, -0.4, 0);
        cyl(leg, pants, 0, -0.18, 0, 0.087, 0.442, 1.15);
        cyl(knee, pants, 0, -0.18, 0, 0.067, 0.42, 1.3);
        oval(knee, 0x322b30, 0, -0.395, 0.053, 0.086, 0.069, 0.166);
        arms.push([arm, elbow]);
        legs.push([leg, knee]);
      }
      const walk = (t, speed = 1) => {
        const phase = t * speed * 5.2;
        torso.rotation.y = 0.1 * sin(phase);
        torso.position.y = 0.86 + 0.035 * Math.abs(cos(phase));
        legs.forEach(([a, b], j) => {
          const v = phase + j * PI;
          a.rotation.x = -0.42 * sin(v) - 0.11;
          b.rotation.x = 0.12 + 0.46 * Math.max(0, cos(v));
          arms[j][0].rotation.x = 0.31 * sin(v);
          arms[j][1].rotation.x = -0.22;
        });
      };
      return { body, arms, legs, head, torso, walk };
    }
    function camera(x, y, z, tx, ty, tz, fov = 39) {
      cam.aspect = gfx.aspect;
      cam.fov = (2 * Math.atan(Math.tan((fov * PI) / 360) * Math.max(1, 1.62 / cam.aspect)) * 180) / PI;
      cam.position.set(x, y, z);
      cam.lookAt(tx, ty, tz);
      cam.updateProjectionMatrix();
    }
    function draw(out, t, opts = {}) {
      const r = gfx.r;
      const old = gfx.owner;
      gfx.owner = null;
      ctx.studio ??= gfx.target({ depth: true, samples: 2 });
      gfx.owner = old;
      const shadows = r.shadowMap.enabled,
        type = r.shadowMap.type;
      r.shadowMap.enabled = !!sun.castShadow;
      r.shadowMap.type = T.PCFShadowMap;
      try {
        gfx.draw(scene, cam, ctx.studio);
      } finally {
        r.shadowMap.enabled = shadows;
        r.shadowMap.type = type;
      }
      gfx.post(ctx.studio, out, {
        tone: 'aces',
        exposure: 1.06,
        bloom: 0.19,
        threshold: 0.88,
        contrast: 1.03,
        saturation: 1.06,
        vignette: 0.26,
        grain: 0.024,
        time: t,
        ...opts,
      });
    }
    return {
      T,
      scene,
      cam,
      sun,
      shade,
      V,
      random,
      mesh,
      group,
      block,
      cyl,
      oval,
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
    };
  }
  L.kit = kit;
  L.math = { TAU, PI, sin, cos, clamp, ease, rng };
})(window.LBS);
