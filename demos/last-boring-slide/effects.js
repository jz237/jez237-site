// The opening sheet is cut on radial fault lines. Each piece keeps its UVs from the live slide.
((L) => {
  const { PI, TAU, sin, cos, ease, clamp, rng } = L.math;
  const range = (a, b, x) => ease((x - a) / (b - a)),
    mix = (a, b, u) => a + (b - a) * u;
  function paper(ctx) {
    const T = ctx.THREE,
      g = ctx.gfx,
      rand = rng(979);
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(54, 16 / 9, 0.02, 18);
    const uv = [],
      center = [],
      edges = [],
      flight = [],
      pos = [];
    const hub = [0.664, 0.54];
    const count = 19,
      angles = Array.from({ length: count }, (_, i) => ((i + 0.67 * rand()) * TAU) / count);
    const rings = [0, 0.056, 0.125, 0.245, 0.409, 0.68, 1.65].map((r, k) =>
      angles.map((a) => {
        const q = a + 0.09 * (rand() - 0.5),
          s = r * (1 + (0.5 - rand()) * 0.49);
        return [hub[0] + cos(q) * s, hub[1] + sin(q) * s * 1.42];
      }),
    );
    function triangle(a, b, c) {
      const x = (a[0] + b[0] + c[0]) / 3,
        y = (a[1] + b[1] + c[1]) / 3;
      const spin = (rand() - 0.5) * 9,
        tilt = rand() * TAU,
        delay = rand() * 0.11,
        drift = rand();
      [a, b, c].forEach(([u, v], j) => {
        pos.push(u, v, 0);
        uv.push(u, v);
        center.push(x, y);
        edges.push(+(j === 0), +(j === 1), +(j === 2));
        flight.push(spin, tilt, delay, drift);
      });
    }
    for (let i = 0; i < count; i++)
      for (let j = 0; j < rings.length - 1; j++) {
        let k = (i + 1) % count,
          a = rings[j][i],
          b = rings[j][k],
          c = rings[j + 1][i],
          d = rings[j + 1][k];
        triangle(a, c, d);
        if (j) triangle(a, d, b);
      }
    const geo = new T.BufferGeometry();
    for (const [name, arr, n] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['origin', center, 2],
      ['edge', edges, 3],
      ['flight', flight, 4],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(arr, n));
    const u = { sheet: { value: null }, time: { value: 0 }, ratio: { value: 1 } };
    const mat = new T.ShaderMaterial({
      uniforms: u,
      side: T.DoubleSide,
      vertexShader: `
        attribute vec2 origin;attribute vec3 edge;attribute vec4 flight;
        uniform float time,ratio;varying vec2 U;varying vec3 E;varying float lit,crack;
        mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
        void main(){
          U=uv;E=edge;
          vec2 size=vec2(ratio,1.)*2.;vec2 cp=(origin-.5)*size;
          vec2 dir=(origin-vec2(.664,.54))*size;float r=length(dir);
          float d=length((uv-vec2(.664,.54))*size);
          float a=smoothstep(.15,.98,time-flight.z-r*.048);
          float wr=smoothstep(.01,.24,time)*(1.-smoothstep(.28,.52,time));
          float q=sin(min(8.,d*6.-time*9.))*exp(-1.2*d)*wr;
          vec3 pp=vec3((uv-origin)*size,0);
          vec3 N=vec3(0,0,1);
          mat2 R=rot(flight.x*a*(.27+a)),Q=rot(sin(flight.y)*a*3.8);
          pp.xz=R*pp.xz;pp.yz=Q*pp.yz;N.xz=R*N.xz;N.yz=Q*N.yz;
          vec2 vel=normalize(dir+vec2(.0001))*(.4+flight.w*1.9)+vec2(sin(flight.y),cos(flight.y))*.36;
          vec3 p=vec3(cp+vel*a*(.57+1.6*a),.114*q+a*(.21+flight.w*1.31))+pp;
          p.xy-=vec2(.164,.04)*size*smoothstep(.17,.86,time)*.83;
          lit=mix(1.,.35+.68*abs(dot(N,normalize(vec3(-.5,.72,1.)))),smoothstep(.08,.36,time))+.12*q;
          crack=smoothstep(.045,.14,time-.06*d-flight.z*.3);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `
        uniform sampler2D sheet;uniform float time;
        varying vec2 U;varying vec3 E;varying float lit,crack;
        void main(){
          if(min(min(U.x,U.y),min(1.-U.x,1.-U.y))<0.)discard;
          vec3 v=texture2D(sheet,U).rgb;
          float dist=length((U-vec2(.664,.54))*vec2(1.64,1.));
          float x=(U.x-.505)/.159;float h=.129+.411*pow(clamp(x,0.,1.),3.);
          float line=(1.-smoothstep(.002,.006,abs(U.y-h)))*step(.0,x)*step(x,1.)*smoothstep(x-.1,x+.05,time*6.);
          v=mix(v,vec3(.89,.17,.078),line);
          v=gl_FrontFacing?v*lit:mix(vec3(.14,.29,.51),v.bgr,.41)*lit;
          vec3 grid=smoothstep(vec3(0.),fwidth(E)*1.24,E);
          float edge=(1.-min(grid.x,min(grid.y,grid.z)))*crack;
          v=mix(v,mix(vec3(.08,.16,.27),vec3(.87,.93,1.),smoothstep(.18,.38,time)),edge);
          gl_FragColor=vec4(v,1.);
        }`,
    });
    const shards = new T.Mesh(geo, mat);
    shards.frustumCulled = false;
    scene.add(shards);
    const target = g.target({ depth: true, samples: 2 });
    const sky = g.pass(
      `uniform sampler2D vista; uniform float t;
      void main(){
        vec2 uv=vUv-.5;
        float z=smoothstep(.08,.78,t);
        vec2 q=uv*(.64+.36*z)+.5;
        vec3 color=texture(vista,q).rgb;
        vec3 dawn=mix(vec3(.99,.67,.48),vec3(.11,.31,.59),smoothstep(-.18,.58,uv.y));
        float a=atan(uv.y,uv.x);float streak=.5+.5*sin(148.*a+3.*sin(a*67.));
        dawn+=vec3(.22,.31,.45)*pow(streak,8.)*length(uv)*smoothstep(.09,.52,length(uv));
        o=vec4(mix(dawn,color,smoothstep(.19,.62,t)),1.);
      }`,
      { vista: null, t: 0 },
    );
    return (A, B, out, t) => {
      if (t >= 0.982) return g.copy(B, out);
      g.r.setRenderTarget(target);
      g.r.clear(true, true, false);
      sky.u.vista.value = B.texture;
      sky.u.t.value = t;
      sky.render(target);
      u.sheet.value = A.texture;
      u.time.value = t;
      u.ratio.value = g.aspect;
      cam.aspect = g.aspect;
      cam.position.z = 1 / Math.tan((27 * PI) / 180) - range(0.19, 0.98, t) * 2.4;
      cam.updateProjectionMatrix();
      g.draw(scene, cam, target, { clear: false });
      g.copy(target, out);
    };
  }
  L.fracture = (ctx, A, B, out, t) => {
    ctx.broken ??= paper(ctx);
    ctx.broken(A, B, out, t);
    L.sheet(ctx, out, t * 3.2);
  };
})(window.LBS);

// A long lens looks up a street as the thirtieth domino falls. World distances are
// compressed beyond the buildings. The point of impact remains beyond the intersection.
((L) => {
  const { sin, cos, PI, TAU, ease, clamp, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, u) => a + (b - a) * u;
  L.street = (ctx) => {
    const k = L.kit(ctx, 0x91c7e5, 0xffe2bc, 0xbedaff);
    const {
      T,
      V,
      scene,
      cam,
      group,
      mesh,
      block,
      cyl,
      oval,
      rod,
      ring,
      screen,
      glow,
      sign,
      leafTree,
      human,
      bake,
      sun,
      shade,
      camera,
      draw,
    } = k;
    const rand = rng(1509),
      fixed = group(scene),
      frames = group(scene),
      windows = group(scene);
    scene.fog = new T.FogExp2(0xf3ddbf, 0.0064);
    sun.position.set(-7, 12, 8);
    sun.shadow.camera.far = 58;
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 });
    sun.shadow.camera.updateProjectionMatrix();
    const night = new T.Color(0x5b6679),
      warm = new T.Color(0xffddab),
      sky = new T.Color(0x91c7e5);
    const road = 0x424b54,
      line = 0xffcb59,
      iron = 0x29323b;
    block(fixed, road, 0, -0.1, -58, 60, 0.19, 160);
    for (let z = -110; z < 25; z += 5) {
      if (z < -3 || z > 2) block(fixed, 0xf3ebd8, 0, 0, z, 0.11, 0.013, 2.6);
      for (let a of [-1, 1]) block(fixed, line, a * 6, 0, z, 0.13, 0.014, 5);
    }
    for (let j = -7; j <= 7; j++) block(fixed, 0xe3e1d1, 0.86 * j, 0.005, -1, 0.5, 0.02, 3.2);
    for (let a of [-1, 1]) {
      block(fixed, 0xb9ad99, 8.71 * a, 0.08, -54, 4.3, 0.2, 151);
      for (let j = 0; j < 13; j++) {
        const z = 6 - 9 * j,
          h = 8 + rand() * 23 + (j === 0 ? 7 : 0),
          facade = [0xd6b999, 0x808fa0, 0xb07354, 0xcdcab6, 0x7d847f][j % 5];
        block(fixed, facade, 16 * a, h / 2, z, 11, h, 8.77);
        block(fixed, iron, 16 * a, h, z, 11.25, 0.31, 9);
        block(fixed, 0x847662, 16 * a, h + 0.6, z, 6, 1.2, 4.5);
        if (j % 3 === 1) rod(fixed, iron, [13 * a, h, z], [13 * a, h + 6, z], 0.06);
        for (let y = 5; y < h - 0.63; y += 2.65) {
          block(fixed, facade, 10.43 * a, y - 1.13, z, 0.46, 0.22, 8.9);
          for (let n = -2; n <= 2; n++) {
            const x = 10.42 * a,
              p = z + 1.67 * n;
            block(
              windows,
              rand() < 0.11 ? 0xffcd81 : [0x30526a, 0x47687c, 0x243443][j % 3],
              x,
              y,
              p,
              0.12,
              1.83,
              1.44,
            );
            block(frames, iron, 10.32 * a, y, p, 0.08, 0.071, 1.53);
            block(frames, iron, 10.32 * a, y, p, 0.08, 1.86, 0.063);
            block(fixed, iron, 10.22 * a, y - 0.96, p, 0.48, 0.076, 1.59);
          }
        }
        block(fixed, 0x22323e, 10.38 * a, 1.68, z, 0.36, 3.14, 7.8);
        for (let d = -3; d <= 3; d++) block(frames, 0x847f73, 10.12 * a, 1.61, z + d, 0.06, 3.11, 0.072);
        const awning = block(
          fixed,
          [0xab4532, 0xe39f31, 0x1a685e][j % 3],
          9.76 * a,
          3.11,
          z,
          1.56,
          0.12,
          8.22,
        );
        awning.rotation.z = a * 0.28;
        block(fixed, 0x363942, 9.2 * a, 3.39, z + 3, 2.6, 0.086, 0.12);
        if (j % 2 === 1)
          sign(
            fixed,
            a < 0 ? 'CAFE' : 'METRO',
            '#fff5de',
            a < 0 ? '#ae3d2a' : '#13586d',
            8.95 * a,
            3.01,
            z + 3.05,
            1.88,
            0.65,
          );
        if (j < 7) {
          leafTree(fixed, 7.16 * a, 0.16, z - 3, 1.51 + rand() * 0.44, j % 3 === 0);
          cyl(fixed, iron, 6.75 * a, 2.68, z - 1, 0.1, 5.26, 0.68);
          rod(fixed, iron, [6.75 * a, 5.3, z - 1], [5.2 * a, 5.5, z - 1], 0.065);
          block(fixed, iron, 5.29 * a, 5.45, z - 1, 0.8, 0.17, 0.4);
          block(fixed, glow(0xffebc8, 2.4), 5.29 * a, 5.35, z - 1, 0.61, 0.048, 0.28);
        }
      }
      for (let j = 0; j < 32; j++) block(fixed, 0x635b50, 8.6 * a, 0.187, 12 - j * 2, 4.06, 0.007, 0.018);
    }
    const signals = [];
    for (let d of [-1, 1]) {
      cyl(fixed, iron, d * 6.86, 3.05, -3.8, 0.15, 6.1, 0.79);
      block(fixed, iron, d * 5.3, 5.94, -3.8, 3.37, 0.12, 0.17);
      const box = group(scene, d * 3.76, 5.96, -3.8);
      block(box, 0x282924, 0, -0.81, 0, 0.67, 1.84, 0.32);
      for (let j = 0; j < 3; j++) {
        const unit = cyl(box, 0x080e13, 0, -0.23 - 0.56 * j, 0.187, 0.235, 0.12);
        unit.rotation.x = PI / 2;
        const lamp = oval(
          box,
          glow([0xff2511, 0xffbe43, 0x37ff96][j], 4),
          0,
          -0.23 - 0.56 * j,
          0.264,
          0.17,
          0.17,
          0.033,
        );
        signals.push({ lamp, j, box });
      }
    }
    const cars = [];
    for (let j = 0; j < 8; j++) {
      const g = group(scene, j % 2 ? 3 : -3, 0, 0),
        paint = [0xe9b33c, 0x144455, 0xd9e3e4, 0xa9392c][j % 4];
      block(g, paint, 0, 0.63, 0, 1.85, 0.64, 4.55);
      block(g, 0x294455, 0, 1.14, -0.1, 1.71, 0.71, 2.7);
      block(g, paint, 0, 1.51, -0.1, 1.76, 0.11, 2.68);
      for (let d of [-1, 1]) {
        for (let b of [-1, 1]) cyl(g, 0x191e24, 0.89 * d, 0.36, 1.51 * b, 0.36, 0.24).rotation.z = PI / 2;
        block(g, glow(0xff482a, 2), 0.62 * d, 0.65, 2.29, 0.49, 0.15, 0.06);
      }
      cars.push(g);
    }
    const people = [];
    for (let i = 0; i < 17; i++) {
      const a = i % 2 ? 1 : -1;
      const person = human(
        scene,
        a * (i < 2 ? 3.09 : 7.47 + rand() * 1.25),
        i < 2 ? 0.03 : 0.18,
        i < 2 ? 2.18 - i * 1.91 : 2 - i * 1.9,
        0.84 + rand() * 0.19,
        [0xd35623, 0x287978, 0xe3ba4a, 0x7891ac, 0x604969][i % 5],
        i % 3 === 0 ? 0x985e41 : 0xd19668,
        i % 4 === 0,
      );
      people.push({ person, rest: person.body.position.clone(), a, halt: 1.84 + rand() * 2.42 });
    }
    const flock = [];
    for (let i = 0; i < 41; i++) {
      const bird = group(scene),
        wings = [],
        u = rand(),
        v = rand();
      oval(bird, 0x262936, 0, 0, 0, 0.16, 0.115, 0.34, 7);
      for (let a of [-1, 1]) {
        let wing = group(bird);
        oval(wing, 0x282936, 0.32 * a, 0, 0, 0.43, 0.038, 0.16, 7);
        wings.push(wing);
      }
      const base = V((rand() - 0.5) * 11, 0.13, -3 - 24 * rand());
      bird.rotation.y = u * 5;
      flock.push({ bird, wings, u, v, base });
    }
    const titan = group(scene, 0, 0, -118);
    block(titan, 0xfff4df, 0, 0.5, -0.066, 0.343, 1, 0.132);
    const number = screen(titan, 0, 0.76, 0.00061, 0.32, 0.24, (pen, w, h) => {
      pen.fillStyle = '#fff4df';
      pen.fillRect(0, 0, w, h);
      pen.fillStyle = '#332c29';
      pen.font = '500 ' + h * 0.84 + 'px Arial';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText('30', w / 2, h * 0.56, w * 0.91);
    });
    number.material = new T.MeshStandardMaterial({ map: number.material.map, roughness: 0.88 });
    const sweep = mesh(
      scene,
      new T.PlaneGeometry(220, 1),
      new T.MeshBasicMaterial({ color: 0x070f20, transparent: true, opacity: 0.57, depthWrite: false }),
      0,
      0.24,
      -118,
    );
    sweep.castShadow = false;
    sweep.rotation.x = -PI / 2;
    // A moving edge extinguishes direct light floor by floor on both sides of the street.
    bake(fixed);
    bake(windows);
    bake(frames);
    const shadow = { value: -160 };
    for (const parent of [fixed, windows, frames]) {
      const shaded = new Map();
      parent.traverse((o) => {
        if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
        if (!shaded.has(o.material)) {
          const m = o.material.clone();
          m.onBeforeCompile = (shader) => {
            shader.uniforms.lineOfShade = shadow;
            shader.vertexShader =
              'varying vec3 streetPos;\n' +
              shader.vertexShader.replace(
                '#include <project_vertex>',
                `
           vec4 wp=vec4(transformed,1.);
           #ifdef USE_INSTANCING
             wp=instanceMatrix*wp;
           #endif
           streetPos=(modelMatrix*wp).xyz;
           #include <project_vertex>`,
              );
            shader.fragmentShader =
              'uniform float lineOfShade;varying vec3 streetPos;\n' +
              shader.fragmentShader.replace(
                '#include <opaque_fragment>',
                `
           float sunlit=smoothstep(-2.,2.,streetPos.z+streetPos.y*.57-lineOfShade);
           outgoingLight*=mix(vec3(.19,.28,.45),vec3(1.),sunlit);
           #include <opaque_fragment>`,
              );
          };
          shaded.set(o.material, m);
        }
        o.material = shaded.get(o.material);
      });
    }
    const dust = [];
    const mist = new T.MeshBasicMaterial({
      color: 0xc4b195,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
    });
    for (let i = 0; i < 99; i++) {
      const m = oval(scene, mist, 0, 0, 0, 1, 1, 1, 8);
      dust.push({ m, a: rand(), b: rand(), c: rand() });
    }
    return {
      draw(out, s, t) {
        const step = t + 0.38;
        const fall = clamp((step - 0.6) / 11.65),
          angle = PI * 0.5 * (0.033 * fall + 0.967 * fall ** 2.5),
          hit = step - 12.25;
        const h = 108 + Math.min(28, Math.log10(Math.max(1, (0.01 * L.ratio ** 29) / 100)) * 12);
        titan.scale.setScalar(h);
        titan.position.z = -h - 13;
        titan.rotation.x = angle;
        const front = mix(-124, 29, ramp(3.6, 10.35, step));
        shadow.value = front;
        sweep.scale.y = front + 130;
        sweep.position.z = front - sweep.scale.y / 2;
        sweep.material.opacity = 0.18 * ramp(4, 8, step);
        const dim = ramp(7.1, 10.6, step),
          quake = ramp(5.2, 10, step),
          shock = hit < 0 ? 0 : Math.exp(-hit * 2.3);
        const vibration = (0.003 + 0.026 * quake + 0.12 * shock) * sin(t * 37) * sin(t * 24);
        windows.position.x = vibration;
        windows.position.z = vibration * 0.92;
        frames.position.x = -vibration * 0.38;
        sun.intensity = 3.9 - dim * 2.62;
        shade.intensity = 1.52 - dim * 0.42;
        scene.background.copy(sky).lerp(night, 0.54 * dim);
        scene.fog.color.copy(warm).lerp(night, 0.69 * dim);
        scene.fog.density = 0.0053 + 0.002 * dim + 0.024 * ramp(0, 2, hit);
        signals.forEach(({ lamp, j, box }) => {
          box.rotation.z = sin(3.4 * step) * 0.021 * quake + 0.077 * shock * sin(14 * hit);
          lamp.visible = j === (step < 2.36 ? 2 : step < 3.46 ? 1 : 0);
        });
        cars.forEach((g, i) => (g.position.z = -4.6 - i * 8.3 - Math.min(3.41, step) * 2.62));
        people.forEach(({ person, rest, a, halt }, i) => {
          const stride = Math.min(halt, step),
            pause = ramp(halt - 0.59, halt + 0.14, step),
            look = ramp(1.35, 5, step);
          person.body.position.copy(rest);
          person.body.rotation.y = mix(-a * PI * 0.5, PI + a * 0.16, pause);
          if (i < 2) person.body.position.x -= a * stride * 0.63;
          else person.body.position.z += Math.min(1.23, stride * 0.64);
          person.walk(stride + i, 0.9);
          person.head.rotation.x = -0.69 * look + 0.33 * ramp(10, 12, step);
          person.arms[0][0].rotation.x = -0.12 - 1.9 * look * (i % 3 === 0 ? 1 : 0.05);
          person.arms[0][1].rotation.x = -0.42 - 0.54 * look;
          person.torso.rotation.x = 0.4 * ramp(-0.15, 0.26, hit);
        });
        flock.forEach(({ bird, wings, u, v, base }, i) => {
          const tt = Math.max(0, step - 2.25 - v * 1.94),
            d = u < 0.5 ? -1 : 1;
          bird.position.set(
            base.x + d * (tt * (0.77 + u * 1.26) + 0.44 * sin(tt * 2)),
            base.y + tt * (2.28 + v * 2.14) + 0.38 * sin(3 * tt),
            base.z + tt * (2.16 + u * 2.7),
          );
          bird.rotation.set(-0.65 * ramp(0, 1.5, tt), d * 0.61, 0.213 * sin(tt * 1.7));
          wings.forEach(
            (w, j) => (w.rotation.z = (j ? 1 : -1) * (tt ? 0.81 * sin(tt * (12 + v * 4)) : -0.18)),
          );
        });
        dust.forEach(({ m, a, b, c }) => {
          const x = hit - c * 0.77;
          m.visible = x > 0;
          if (m.visible) {
            m.position.set((a - 0.5) * 22, 1 + b * x * 3.3, -14 + x * (3 + a * 5) + c * 3);
            m.scale.setScalar((0.1 + Math.sqrt(x) * 3.5) * (0.52 + c * 0.97));
          }
        });
        const lift = ramp(0, 4.2, step),
          drop = ramp(7.6, 12.35, step);
        const shake = shock * (0.051 * sin(hit * 60) + 0.021 * sin(hit * 89));
        const pitch = 0.115 + 0.196 * lift - 0.284 * drop + shake;
        const cx = 1.82 - step * 0.114,
          cy = 1.5 - 0.47 * lift + (0.08 * step) / 12 + shake * 2,
          cz = 12.55 - 0.155 * step;
        camera(cx, cy, cz, 0, cy + Math.tan(pitch) * 33, cz - 33, 66 - 6 * lift + drop * 6);
        cam.rotateZ(0.009 * sin(t * 0.7) + shake * 0.16);
        draw(out, s.t, {
          bloom: 0.16 + 0.13 * dim,
          exposure: 1.02,
          contrast: 1.07,
          grain: 0.026,
          vignette: 0.31,
        });
      },
    };
  };
})(window.LBS);

// The on-screen arrow is painted, never dispatched. All real controls remain the viewer's.
((L) => {
  const arrow = new Path2D('M0 0L1 40L12 30L21 49L29 45L20 26L35 26Z');
  const ease = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  const ramp = (a, b, t) => ease((t - a) / (b - a));
  const lerp = (a, b, q) => a + (b - a) * q;
  L.pointer = (g, x, y, k = 1, click = -1) => {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    if (click >= 0 && click < 0.42) {
      g.strokeStyle = 'rgba(71,135,255,' + (1 - click / 0.42) + ')';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, 7 + click * 115, 0, 7);
      g.stroke();
    }
    g.shadowColor = '#0008';
    g.shadowBlur = 5;
    g.shadowOffsetY = 3;
    g.fillStyle = '#17191f';
    g.strokeStyle = 'white';
    g.lineWidth = 4;
    g.lineJoin = 'round';
    g.stroke(arrow);
    g.fill(arrow);
    g.restore();
  };
  function along(path, time) {
    const a = L.lastMatching(path, (p) => p[0] <= time) || path[0],
      b = path[path.indexOf(a) + 1];
    if (!b) return a.slice(1);
    const f = ramp(a[0], b[0], time);
    return [lerp(a[1], b[1], f), lerp(a[2], b[2], f) + Math.sin(f * Math.PI) * (b[3] || 0)];
  }
  function box(g, w, h, rect, t, drawn) {
    const [l, u, r, b] = rect;
    const x = l * w,
      y = u * h,
      x2 = r * w,
      y2 = b * h;
    const p = ramp(drawn - 1.45, drawn, t);
    g.save();
    g.lineWidth = 3;
    g.strokeStyle = '#4e8aff';
    g.shadowColor = '#09172c';
    g.shadowBlur = 3;
    if (t < drawn) {
      g.fillStyle = '#397bff1a';
      g.setLineDash([9, 6]);
      g.fillRect(x, y, (x2 - x) * p, (y2 - y) * p);
      g.strokeRect(x, y, (x2 - x) * p, (y2 - y) * p);
    } else {
      g.strokeRect(x, y, x2 - x, y2 - y);
      const mid = (x + x2) * 0.5;
      g.beginPath();
      g.moveTo(mid, y);
      g.lineTo(mid, y - 32);
      g.stroke();
      g.fillStyle = 'white';
      const dot = (x, y) => {
        g.beginPath();
        g.arc(x, y, 10, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      };
      dot(mid, y - 33);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) dot(lerp(x, x2, i * 0.5), lerp(y, y2, j * 0.5));
    }
    g.restore();
    return [lerp(x, x2, p), lerp(y, y2, p)];
  }
  let dp,
    rect,
    k,
    w,
    h,
    shown = false;
  function openLayer() {
    const layer = document.querySelector('#actor');
    dp = layer.getContext('2d');
    rect = layer.getBoundingClientRect();
    k = 1080 / Math.max(1, rect.height);
    w = rect.width * k;
    h = 1080;
    const res = Math.min(1.35, Math.max(0.65, (devicePixelRatio || 1) / k));
    const wid = Math.max(1, Math.round(w * res)),
      hei = Math.round(h * res);
    if (layer.width !== wid || layer.height !== hei) {
      layer.width = wid;
      layer.height = hei;
    }
    dp.setTransform(res, 0, 0, res, 0, 0);
    dp.clearRect(0, 0, w, h);
    shown = true;
    return dp;
  }
  L.clearActor = () => {
    if (!shown) return;
    dp.resetTransform();
    dp.clearRect(0, 0, dp.canvas.width, dp.canvas.height);
    shown = false;
  };
  function target(selector, fx = 0.62, fy = 0.56) {
    const b = document.querySelector(selector)?.getBoundingClientRect();
    return b?.width
      ? [(b.left + b.width * fx - rect.left) * k, (b.top + b.height * fy - rect.top) * k]
      : [w * 0.86, 70];
  }
  function approach(name, t, end, origin) {
    const [x, y] = target('[data-act="' + name + '"]', 0.68, 0.58);
    if (y < 0 || y >= h) return;
    const at = t - end;
    const [px, py] = along(
      [
        [-3, ...origin],
        [-1.84, x - 87, y + 82, -50],
        [-1, x, y],
        [-0.36, x - 6, y + 2],
        [0, x, y],
      ],
      at,
    );
    L.pointer(dp, px, py, 1, at + 0.27);
  }
  L.perform = (c, time, still) => {
    const id = c.id,
      i = c.i;
    const t =
      id !== 'selectall'
        ? time
        : still
          ? [6.4, 12.4, 9, 31.72][i]
          : i === 2
            ? time > 24
              ? time - 14
              : Math.min(10, time)
            : i === 3
              ? Math.max(0, time - 6)
              : time;
    const learn = id === 'dominoes' && i === 0 && t > 1.9 && t <= c.length;
    const first = (id === 'boat' && i === 1) || (id === 'aim' && i === 0);
    const select =
      id === 'selectall' &&
      ((i === 1 && t >= 9.4 && t < 16.46) || (i === 2 && t >= 11.9) || (i === 3 && t > 20.3));
    const wait = id === 'questions' && i === 2 && t > 3.4 && t < 9.5;
    if (!(select || (!still && (learn || wait || (first && t > c.length - 3 && t <= c.length))))) {
      L.clearActor();
      return;
    }
    const g = openLayer();
    g.save();
    if (learn) {
      const x = w * 0.059,
        y = h * 0.398;
      const unit = Math.min(1, (w * 0.318) / 482);
      g.save();
      g.translate(x, y);
      g.scale(unit, unit);
      g.globalAlpha = ramp(1.9, 2.6, t) * (1 - ramp(7.6, 8.4, t));
      g.fillStyle = '#fffdf4f5';
      g.beginPath();
      if (g.roundRect) g.roundRect(0, 0, 480, 162, 6);
      else g.rect(0, 0, 480, 162);
      g.fill();
      g.fillStyle = '#233041';
      g.font = '500 57px "Segoe UI",sans-serif';
      const s = '1 cm × ' + L.ratio.toFixed(2);
      g.fillText(s, 25, 83);
      const n = 28 + g.measureText(s).width;
      const fixed = t >= 5.84;
      if (t >= 4.63 && !fixed) {
        g.fillStyle = '#2862fc';
        g.fillRect(n - 3, 12, 50, 47);
        g.fillStyle = 'white';
      }
      g.font = '600 37px "Segoe UI",sans-serif';
      g.fillText(fixed ? '29' : '30', n, 48);
      g.fillStyle = fixed ? '#1d5a3b' : '#696961';
      g.font = '500 32px "Segoe UI",sans-serif';
      g.fillText(fixed ? '30 pieces, 29 steps' : '30 pieces', 25, 136);
      g.restore();
      if (t > 3.1 && t < 8) {
        const a = x + (n + 13) * unit,
          b = y + 31 * unit;
        const pt = along(
          [
            [3.1, -54, h * 0.75],
            [4.54, a, b, -55],
            [5.83, a + 2, b],
            [6.3, a + 68, b + 29],
            [7.44, a + 71, b + 27],
            [8, w * 0.49, h * 0.47],
          ],
          t,
        );
        L.pointer(g, ...pt, 1, t - 4.63);
      }
      if (t >= 8) approach('fall', t, 11, [w * 0.49, h * 0.47]);
    }
    if (first) approach(id === 'boat' ? 'release' : 'fire', t, c.length, [w + 80, h * 0.69]);
    if (wait) {
      const pt = along(
        [
          [3.4, w + 38, h * 0.85],
          [4.2, w * 0.73, h * 0.63],
          [5.3, w * 0.655, h * 0.56, 43],
          [7.1, w * 0.649, h * 0.559],
          [8.21, w * 0.655, h * 0.61],
          [9.49, w * 0.567, h * 0.675],
        ],
        t,
      );
      g.globalAlpha = 1 - ramp(8.6, 9.5, t);
      L.pointer(g, ...pt);
    }
    if (select && i < 3) {
      const planet = i === 1,
        done = planet ? 12 : 14.5;
      const pad = Math.min(0.438, (0.344 * 1920) / w);
      const bounds = planet
        ? L.earthBounds || [0.16, 0.13, 0.61, 0.81]
        : [0.5 - pad, 0.207, 0.5 + pad, 0.826];
      g.globalAlpha = 1 - ramp(planet ? 15.1 : 17.33, planet ? 16.46 : 18, t);
      const p = box(g, w, h, bounds, t, done);
      const key = along(
        [
          [done - 2.6, w + 65, h * 0.32],
          [done - 1.45, bounds[0] * w, bounds[1] * h, -85],
        ],
        t,
      );
      const tail = along(
        [
          [done + 0.23, ...p],
          [done + 1.2, p[0] + 63, p[1] - 54],
          [done + 2.7, w + 46, h * 0.66, -66],
        ],
        t,
      );
      const pos = t < done - 1.45 ? key : t > done ? tail : p;
      if (!still) L.pointer(g, ...pos, 1, t - done);
    }
    if (select && i === 3) {
      g.globalAlpha = ramp(20.3, 22.5, t) * (1 - ramp(25.18, 26, t));
      g.font = '500 ' + Math.min(85, w * 0.044) + 'px Geist, "Segoe UI", sans-serif';
      g.fillStyle = '#eff6ff';
      g.fillText('One mind.', w * 0.092, h * 0.51);
    }
    g.restore();
  };
  L.selectReality = (e, reduced) => {
    const g = openLayer(),
      t = reduced ? 7.5 : e.time;
    const b = [0.074, 0.106, 0.926, 0.894];
    g.save();
    const p = box(g, w, h, b, t, 3.14);
    if (!reduced && !e.choice) {
      const [x, y] = target('#apply', 0.67, 0.62);
      const start = along(
        [
          [0, w * 0.57, h * 0.677],
          [0.52, w * 0.57, h * 0.677],
          [1.69, b[0] * w, b[1] * h, -105],
        ],
        t,
      );
      const after = along(
        [
          [3.14, ...p],
          [3.84, p[0] - 41, p[1] - 60],
          [4.72, x, y, 53],
          [5.21, x - 7, y + 3],
          [5.53, x - 3, y],
          [5.88, x - 13, y + 7],
          [6.27, x - 5, y + 5],
          [6.96, x + 45, y + 67],
          [7.74, w * 0.739, h * 0.746, 19],
          [9.19, w * 0.739, h * 0.746],
        ],
        t,
      );
      const a = t < 1.69 ? start : t < 3.14 ? p : after;
      g.globalAlpha = 1 - ramp(8.19, 9.24, t);
      L.pointer(g, ...a, 1, t - 3.14);
    }
    g.restore();
  };
})(window.LBS);
