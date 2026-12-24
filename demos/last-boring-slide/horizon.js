// Flight through the collector vault. Each row rotates on its own bearings and
// catches the moving wave of light. Static instance attributes keep one draw per bank.
((L) => {
  const { TAU, PI, rng, clamp, ease, sin, cos } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, u) => a + u * (b - a);
  function cathedral(ctx) {
    const k = L.kit(ctx, 0x020511, 0xffe6be, 0x7c94cc),
      { T, scene, sun, cam, shade, glow, group, mesh, oval, ring, draw, camera } = k;
    sun.castShadow = false;
    cam.far = 940;
    const random = rng(714);
    const clock = { value: 0 },
      flame = { value: 0 };
    const rows = 92,
      bays = 24,
      layout = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < bays; i++) layout.push(j, (i * TAU) / bays, random(), random());
    const core = group(scene);
    const panelShader = `
    uniform float time;
    attribute vec4 params;
    varying vec2 point; varying float power,fade,flash,glint; varying vec3 pigment;
    void main(){
      point=uv;
      float row=params.x, seed=params.z;
      float phi=params.y+row*.008+.016*time;
      vec3 axis=vec3(cos(phi),sin(phi),0.);
      vec3 tangent=vec3(-axis.y,axis.x,0.);
      float start=2.71+row*.101+params.w*.23;
      float turn=smoothstep(start-.63,start+.68,time);
      float theta=-1.041+1.75*turn+.174*sin(time*.75+phi*4.+row);
      vec3 support=vec3(13.6*axis.x,18.6*axis.y,4.-row*4.2);
      vec3 across=tangent*3.62*(1.+.31*abs(axis.x));
      vec3 through=(vec3(0.,0.,cos(theta))+axis*sin(theta))*3.985;
      vec3 p=support+across*position.x+through*position.y;
      float progress=time-start;
      power=smoothstep(-.18,.86,progress);
      flash=exp(-abs(progress-.41)*3.24);
      glint=pow(max(0.,cos(theta+phi*.04-.52)),9.)*(.72+.28*seed);
      float d=distance(cameraPosition,p);
      fade=exp(-.0066*d);
      pigment=mix(vec3(.025,.072,.173),vec3(.013,.024,.055),seed);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`;
    const panel = new T.ShaderMaterial({
      uniforms: { time: clock },
      side: T.DoubleSide,
      vertexShader: panelShader,
      fragmentShader: `
      varying vec2 point; varying float power,fade,flash,glint;varying vec3 pigment;
      float bar(float x,float w){return 1.-smoothstep(w,w+max(fwidth(x),.0005),abs(x));}
      void main(){
        vec2 uv=point;
        vec2 d=min(uv,1.-uv);
        float rim=bar(min(d.x,d.y),.012);
        float rail=bar(d.x-.028,.003)+bar(d.y-.027,.003);
        float centre=bar(uv.x-.5,.005);
        vec2 cells=abs(fract(uv*vec2(10.,16.)+.5)-.5);
        float wire=max(bar(cells.x,.017),bar(cells.y,.016));
        vec3 energy=mix(vec3(.07,.4,.78),vec3(1.52,.51,.052),power);
        float flicker=.81+.16*cos(uv.y*104.)+.04*cos(uv.x*63.);
        vec3 tint=pigment*(1.+.34*wire)+energy*power*(.027+.245*glint)*flicker;
        tint+=energy*(wire*.118+.064*glint+rail*.26);
        tint=mix(tint,energy*(.38+1.17*power),max(rim,centre));
        tint+=vec3(2.29,1.24,.49)*flash*(.5+.87*wire+1.56*rim);
        tint+=vec3(1.64,.82,.38)*glint*bar(uv.y-.3*uv.x-.18-.51*glint,.023)*.48;
        gl_FragColor=vec4(mix(vec3(.074,.021,.004)*(.28+.89*power),tint,fade),1.);
      }`,
    });
    const foil = new T.PlaneGeometry(1, 1);
    foil.setAttribute('params', new T.InstancedBufferAttribute(new Float32Array(layout), 4));
    const panels = new T.InstancedMesh(foil, panel, rows * bays);
    panels.frustumCulled = panels.castShadow = false;
    core.add(panels);
    // Deep trusses and ribs are seen through the gaps as each wing swings open.
    const support = new T.InstancedMesh(new T.TorusGeometry(1, 0.008, 5, 64), k.mat(0xb7884b), rows);
    const frame = new T.Object3D();
    for (let j = 0; j < rows; j++) {
      frame.position.z = 4 - j * 4.2;
      frame.scale.set(13.69, 18.62, 11.1);
      frame.updateMatrix();
      support.setMatrixAt(j, frame.matrix);
    }
    core.add(support);
    const spokes = new T.InstancedMesh(new T.BoxGeometry(), glow(0x3d6891, 0.57), bays * 2);
    for (let i = 0; i < bays * 2; i++) {
      const a = (TAU * i) / bays;
      frame.position.set(
        (14.76 + (i >= bays ? 1.35 : 0)) * cos(a),
        (19.61 + (i >= bays ? 1.23 : 0)) * sin(a),
        -180,
      );
      frame.scale.set(0.14, 0.12, 394);
      frame.updateMatrix();
      spokes.setMatrixAt(i, frame.matrix);
    }
    core.add(spokes);
    const corona = mesh(
      scene,
      new T.PlaneGeometry(828, 828),
      new T.ShaderMaterial({
        uniforms: { time: clock, lit: flame },
        vertexShader: `varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float lit,time;
      void main(){
        vec2 p=v*34.;float r=length(p),a=atan(p.y,p.x);
        float ray=sin(a*84.+r*.53+time)*.22+.4*sin(a*15.+sin(time*.59));
        float disc=1.-smoothstep(.91,1.04,r+sin(a*32.-time)*.013);
        vec3 fire=vec3(1.81,.55,.06)*(.58+.32*ray)*exp(-r*.68)+vec3(3.8,1.91,.54)*disc;
        fire+=vec3(.98,.31,.029)*exp(-abs(p.y)*31.)*.42;
        gl_FragColor=vec4(vec3(.003,.009,.019)+fire*(.41+1.2*lit),1.);
      }`,
      }),
      0,
      0,
      -482,
    );
    const specks = [],
      stars = new T.BufferGeometry();
    for (let i = 0; i < 9200; i++) {
      const a = random() * TAU,
        r = 3 + random() ** 0.71 * 61;
      specks.push(cos(a) * r, sin(a) * r, 8 - random() * 408);
    }
    stars.setAttribute('position', new T.Float32BufferAttribute(specks, 3));
    scene.add(
      new T.Points(
        stars,
        new T.PointsMaterial({
          color: 0xffdf81,
          size: 0.086,
          transparent: true,
          opacity: 0.87,
          depthWrite: false,
        }),
      ),
    );
    return (out, t) => {
      const rush = ramp(0.2, 14.6, t),
        ignition = ramp(2, 10.6, t);
      const z = 12 - 351 * ((0.71 * t) / 14.6 + 0.29 * rush);
      const x = -10.4 * cos(t * 0.672) * (1 - ramp(6.15, 12.9, t)),
        y = 7.64 * sin(t * 0.62) * (1 - ramp(6.5, 12.8, t));
      const target = mix(-11.11, 0, ramp(0.35, 4.3, t));
      camera(
        x,
        y,
        z,
        target,
        y * 0.55 + 1.1 * sin(t * 0.95),
        z - 21,
        54 + 18 * sin(PI * rush) - 8 * ramp(10.9, 14.7, t),
      );
      cam.rotateZ(-0.49 * cos(t * 0.65) * (1 - ramp(8.5, 14, t)) + 0.26 * sin(t * 0.7));
      clock.value = t;
      flame.value = ignition;
      draw(out, t, {
        bloom: 0.35 + 0.22 * ignition,
        exposure: 0.97 + 0.19 * ignition,
        contrast: 1.07,
        threshold: 0.59,
        vignette: 0.34,
        grain: 0.012,
      });
    };
  }
  // The reflected picture comes from the real solar-system pass, rendered from
  // a second point on the timeline. The lens travels out from that tiny texture.
  L.eyeGlass = (k, lens) => {
    const { T } = k;
    const pane = k.mesh(
      lens,
      new T.PlaneGeometry(0.226, 0.226),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          light: { value: null },
          weight: { value: 0 },
          aspect: { value: 16 / 9 },
          time: { value: 0 },
        },
        vertexShader: `varying vec2 p;void main(){p=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `
      varying vec2 p;uniform sampler2D light;uniform float weight,aspect,time;
      float notch(float n,float r,float w){return 1.-smoothstep(w,w+max(fwidth(n),.001),abs(n-r));}
      void main(){
        float r=length(p),a=atan(p.y,p.x);
        if(r>1.)discard;
        vec2 sampleAt=.5+vec2(p.x/aspect,p.y)*(.696+.17*r*r);
        vec3 c=texture2D(light,clamp(sampleAt,.001,.999)).rgb;
        float pipes=.46+.18*sin(207.*a+7.*r)+.31*sin(95.*a-r*9.)+.11*sin(382.*a);
        vec3 soul=vec3(.79,.29,.031)*(.24+pipes)+vec3(.45,.13,.018)*sin(15.*r);
        soul*=.52+.48*cos(r*34.);
        soul+=.27*vec3(1.,.59,.07);
        vec3 lit=mix(c*1.16,soul,smoothstep(.46,.58,r));
        lit+=vec3(.24,.8,1.9)*(notch(r,.555,.009)+.58*notch(r,.594,.003));
        lit+=vec3(2.2,1.61,.81)*(notch(r,.888,.016)+.6*notch(r,.97,.005));
        lit+=vec3(1.,.72,.15)*notch(fract(a*9.5493),.5,.026)*step(.727,r)*step(r,.81);
        lit+=vec3(.97,.98,1.)*(1.-smoothstep(.015,.072,length(p-vec2(-.248,.351))));
        lit+=vec3(.57,.78,1.)*.26*exp(-8.*length(p-vec2(.213,-.33)));
        gl_FragColor=vec4(lit,weight*(1.-smoothstep(.98,1.,r)));
      }`,
      }),
      0,
      0,
      0.046,
    );
    pane.visible = false;
    pane.renderOrder = 19;
    k.reflection = { lens, pane };
  };
  L.eyeCamera = (k) => {
    if (!k.reflection) return;
    const { lens, pane } = k.reflection,
      { cam } = k;
    const reveal = L.eyeShot;
    pane.visible = !!reveal;
    cam.near = reveal?.near ?? 0.035;
    cam.updateProjectionMatrix();
    if (!reveal) return;
    const { time, light } = reveal,
      u = pane.material.uniforms;
    u.light.value = light;
    u.time.value = time;
    u.weight.value = 1 - ramp(28.87, 30.83, time);
    u.aspect.value = cam.aspect;
    const focus = pane.localToWorld(k.V()),
      axis = pane
        .localToWorld(k.V(0, 0, 1))
        .sub(focus)
        .normalize();
    const f = ramp(22.61, 31.37, time);
    const distance = 0.104 * Math.exp(4.21 * ramp(20.51, 31.31, time));
    const tx = focus.clone().lerp(k.V(0, 0.19, 0), f);
    cam.position.lerp(focus.clone().addScaledVector(axis, distance), 1 - f);
    cam.lookAt(tx);
    cam.updateMatrixWorld();
  };
  L.flight = (ctx, out, raw) => {
    const { gfx } = ctx;
    const { left, right, blend } = (ctx.orbitalBlend ??= (function () {
      const owner = gfx.owner;
      gfx.owner = null;
      const pair = {
        left: gfx.target({}),
        right: gfx.target({}),
        blend: gfx.pass(
          'uniform sampler2D startFrame,endFrame;uniform float amount;void main(){o=mix(texture(startFrame,vUv),texture(endFrame,vUv),amount);}',
          { startFrame: null, endFrame: null, amount: 0 },
        ),
      };
      gfx.owner = owner;
      return pair;
    })());
    const dissolve = (a, b, q) => {
      blend.u.startFrame.value = a.texture;
      blend.u.endFrame.value = b.texture;
      blend.u.amount.value = q;
      blend.render(out);
    };
    if (raw < 48) {
      ctx.voyage(out, raw, null);
      return L.viewFromEarth(ctx, out, raw);
    }
    if (raw < 63.18) {
      const t = raw - 48;
      const weight = ramp(0, 1.09, t) * (1 - ramp(13.89, 15.18, t));
      (ctx.cathedral ??= cathedral(ctx))(weight < 1 ? right : out, t);
      if (weight < 1) {
        ctx.voyage(left, raw < 51 ? raw : raw - 14, null);
        dissolve(left, right, weight);
      }
      return;
    }
    if (raw < 88 || raw >= 101.48) return ctx.voyage(out, raw < 88 ? raw - 14 : raw - 20, null);
    const time = raw - 70;
    ctx.voyage(left, 49.04 + 1.15 * ramp(18, 31, time), null);
    if (time < 21) {
      ctx.voyage(right, 74 + (time - 18) * 0.63, null);
      return dissolve(right, left, ramp(18, 20.36, time));
    }
    L.eyeShot = { time, light: left.texture, near: 0.003 };
    try {
      const start = ramp(21, 21.86, time);
      const local = 79.54 + 1.41 * ramp(21, 28.67, time) + 0.53 * ramp(28.67, 31.48, time);
      ctx.voyage(start < 1 ? right : out, local, null);
      if (start < 1) dissolve(left, right, start);
    } finally {
      L.eyeShot = null;
    }
  };
})(window.LBS);

// The 2050 reverse angle. Keep the road, wheel axles, rider, lens and every
// time sample in register, including in the two silent fallback films.
((L) => {
  const { sin, cos, PI, TAU, clamp, ease, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, q) => a + q * (b - a);
  const teal = 0x135664,
    gold = 0xe6b858,
    ink = 0x162331,
    iron = 0x38454f;
  L.wristwatch = (k, p) => {
    const { group, rod, cyl, ring, oval } = k;
    const watch = group(p);
    cyl(watch, 0xe2b879, 0, 0.054, 0, 0.033, 0.015, 1, 36);
    cyl(watch, 0x102232, 0, 0.064, 0, 0.027, 0.007, 1, 36);
    ring(watch, 0xf2c66e, 0, 0.067, 0, 0.029, 0.002).rotation.x = PI / 2;
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12;
      const r = j % 3 ? 0.0215 : 0.0194;
      rod(
        watch,
        0xf7d897,
        [r * cos(a), 0.068, r * sin(a)],
        [0.024 * cos(a), 0.068, 0.024 * sin(a)],
        j % 3 ? 0.00072 : 0.0011,
      );
    }
    rod(watch, 0xf4d78e, [0, 0.069, 0], [-0.012, 0.069, 0.013], 0.00175);
    rod(watch, 0xf4d78e, [0, 0.069, 0], [0.012, 0.069, 0.001], 0.0014);
    oval(watch, 0xe78636, 0, 0.07, 0, 0.0027);
    return watch;
  };
  function courier(k, industrial) {
    const { T, scene, group, cyl, rod, block, oval, ring, cable, sign, glow, human, bake } = k;
    const car = group(scene, 0, 0, 1.06),
      wheels = [];
    const yellow = 0xeb9d25,
      black = 0x141b21,
      bright = glow(0xffaf37, 2.6);
    const skin = 0xa76043,
      coat = industrial ? 0xdb6f19 : 0x0ba195;
    const bike = group(car);
    const shadow = oval(
      car,
      new T.MeshBasicMaterial({ color: 0x241426, transparent: true, opacity: 0.28, depthWrite: false }),
      0,
      0.017,
      0,
      industrial ? 1.71 : 1.23,
      0.009,
      industrial ? 0.49 : 0.177,
    );
    for (const side of [-1, 1]) {
      const w = group(car, side * 0.663, 0.378, 0);
      if (!industrial) {
        ring(w, black, 0, 0, 0, 0.34, 0.032);
        ring(w, 0xf9c870, 0, 0, 0, 0.301, 0.011);
        for (let j = 0; j < 16; j++) {
          const a = (TAU / 16) * j;
          rod(w, 0xb8b8a6, [0, 0, 0], [0.303 * cos(a), 0.303 * sin(a), 0], 0.0045);
        }
        cyl(w, black, 0, 0, 0, 0.052, 0.145, 1, 16).rotation.x = PI / 2;
        oval(w, 0xff4c17, 0.242, 0, 0, 0.033, 0.017, 0.022);
      } else {
        for (let a of [-1, 1]) {
          cyl(w, black, 0, 0, a * 0.431, 0.371, 0.164, 1, 26).rotation.x = PI / 2;
          cyl(w, 0x75818a, 0, 0, a * 0.52, 0.234, 0.037, 1, 24).rotation.x = PI / 2;
          cyl(w, 0x172131, 0, 0, a * 0.55, 0.128, 0.038, 1, 18).rotation.x = PI / 2;
          for (let j = 0; j < 6; j++)
            oval(w, 0x212220, 0.185 * cos((j * PI) / 3), 0.185 * sin((j * PI) / 3), 0.555 * a, 0.029);
        }
      }
      bake(w);
      wheels.push(w);
    }
    if (!industrial) {
      for (const [a, b, c] of [
        [[-0.66, 0.38, 0], [-0.49, 0.99, 0], ink],
        [[-0.51, 0.84, 0], [-0.04, 0.39, 0], 0xf9a72e],
        [[-0.51, 0.84, 0], [0.148, 0.86, 0], 0xeb972c],
        [[0.173, 0.993, 0], [-0.04, 0.39, 0], ink],
        [[0.14, 0.856, 0], [0.663, 0.378, 0], yellow],
        [[0.663, 0.378, 0], [-0.04, 0.39, 0], yellow],
        [[-0.496, 0.982, 0], [-0.56, 1.045, 0], ink],
        [[-0.56, 1.045, -0.22], [-0.56, 1.045, 0.22], ink],
      ])
        rod(bike, c, a, b, 0.022);
      for (let dz of [-0.049, 0.049]) {
        rod(bike, ink, [-0.04, 0.297, dz], [0.667, 0.343, dz], 0.006);
        rod(bike, ink, [-0.04, 0.482, dz], [0.667, 0.413, dz], 0.006);
      }
      oval(bike, 0x5c3126, 0.191, 0.987, 0, 0.166, 0.038, 0.089);
      ring(bike, iron, -0.04, 0.39, 0.074, 0.097, 0.014);
      block(bike, ink, 0.679, 0.797, 0, 0.57, 0.044, 0.37);
      for (let j = 0; j < 4; j++) block(bike, 0xc78443, 0.687, 0.827 + j * 0.064, 0, 0.49, 0.059, 0.35);
      block(bike, 0xf8d77d, 0.687, 0.928, 0.185, 0.091, 0.251, 0.014);
      for (let i = 0; i < 8; i++) {
        const x = 0.56 + 0.042 * i;
        rod(bike, teal, [x, 1, 0], [x + 0.076 * sin(i), 1.22 + 0.046 * cos(i), 0.05 * sin(i)], 0.01);
        oval(
          bike,
          i % 2 ? 0xe95439 : 0xffc84a,
          x + 0.076 * sin(i),
          1.22 + 0.046 * cos(i),
          0.05 * sin(i),
          0.054,
        );
      }
      oval(bike, glow(0xfff5a3, 2), -0.619, 0.877, 0, 0.042, 0.054, 0.06);
    } else {
      block(bike, 0x344352, 0.035, 0.632, 0, 2.46, 0.317, 0.931);
      block(bike, 0xe17512, -0.906, 0.934, 0, 0.681, 0.398, 0.957);
      block(bike, 0xdd7925, -0.32, 0.821, 0, 1.19, 0.323, 0.971);
      block(bike, 0x273b47, 0.709, 1.366, 0, 1.114, 1.32, 1.062);
      block(bike, 0x687681, 0.708, 1.379, 0.54, 0.97, 1.12, 0.064);
      for (let j = 0; j < 7; j++) block(bike, iron, 0.704, 1.027 + j * 0.113, 0.575, 0.91, 0.023, 0.025);
      block(bike, 0xe7ad38, 0.711, 1.391, 0.598, 0.78, 0.261, 0.019);
      sign(bike, 'EXPRESS', '#182435', '#e7ad38', 0.711, 1.379, 0.615, 0.77, 0.21);
      block(bike, yellow, -0.428, 2.001, 0, 1.412, 0.103, 1.068);
      for (let a of [-1, 1]) {
        rod(bike, 0x2d3842, [-1.14, 0.742, a * 0.454], [-0.92, 1.965, a * 0.454], 0.049);
        rod(bike, 0x2d3842, [0.12, 0.742, a * 0.465], [0.11, 1.963, a * 0.465], 0.041);
        block(bike, ink, -0.438, 1.011, a * 0.468, 1.274, 0.043, 0.084);
        block(bike, bright, -1.252, 0.878, a * 0.366, 0.047, 0.127, 0.16);
        block(bike, 0xe9392d, 1.27, 0.89, a * 0.436, 0.04, 0.27, 0.156);
      }
      block(bike, ink, -0.548, 0.933, 0, 0.624, 0.12, 0.071);
      block(bike, iron, -0.645, 1.149, 0, 0.087, 0.363, 0.048).rotation.z = 0.52;
      ring(bike, ink, -0.582, 1.241, 0, 0.166, 0.022).rotation.y = PI * 0.5;
      block(bike, ink, -0.55, 2.1, 0, 0.373, 0.084, 0.27);
      oval(bike, bright, -0.55, 2.16, 0, 0.115, 0.072, 0.121);
    }
    bake(bike);
    const rider = human(car, 0.17, 0, 0, 1, coat, skin, false, 0x372330);
    rider.body.rotation.y = -PI / 2;
    rider.arms.forEach((a) => (a[0].visible = false));
    rider.legs.forEach((a) => (a[0].visible = false));
    oval(rider.head, industrial ? 0xf1ab20 : 0xfae7b8, 0, 0.118, 0, 0.198, 0.125, 0.209);
    oval(rider.head, ink, 0, 0.084, 0.093, 0.198, 0.032, 0.193);
    for (let x of [-0.087, 0, 0.087])
      oval(rider.head, industrial ? iron : teal, x, 0.218, 0, 0.019, 0.024, 0.088);
    if (industrial) {
      oval(rider.head, ink, 0, -0.052, 0.152, 0.165, 0.092, 0.082);
      cyl(rider.head, 0x8699a0, 0.13, -0.052, 0.163, 0.04, 0.07).rotation.z = PI / 2;
      for (let y of [0.26, 0.38]) cyl(rider.torso, 0xffef89, 0, y, 0, 0.246, 0.054, 1, 16).scale.z *= 0.75;
    }
    const legs = [];
    for (let side of [-1, 1]) {
      const arm = cyl(car, coat, 0, 0, 0, 0.076, 1, 0.83),
        fore = cyl(car, industrial ? iron : skin, 0, 0, 0, 0.056, 1, 0.72);
      const fist = oval(car, industrial ? ink : skin, 0, 0, 0, 0.061);
      const thigh = cyl(car, ink, 0, 0, 0, 0.089, 1, 0.84),
        shin = cyl(car, ink, 0, 0, 0, 0.072, 1, 0.8),
        kneeCap = oval(car, ink, 0, 0, 0, 0.074);
      const foot = oval(car, industrial ? black : 0xecdebb, 0, 0, 0, 0.124, 0.052, 0.0657),
        crank = cyl(car, iron, 0, 0, 0, 0.024, 1);
      legs.push({ side, arm, fore, fist, thigh, shin, kneeCap, foot, crank });
    }
    return (t) => {
      car.visible = t < 11.3;
      if (!car.visible) return;
      const x = 6.71 - 1.327 * t,
        spin = (6.71 - x) / 0.37,
        phase = spin * 0.81;
      car.position.x = x;
      for (const w of wheels) w.rotation.z = spin;
      const hip = industrial ? [-0.14, 0.917] : [0.164, 1.048 + 0.021 * sin(phase * 2)];
      const lean = industrial ? 0.06 : 0.324 + 0.023 * sin(phase);
      rider.body.position.set(hip[0], hip[1] - 0.86, 0);
      rider.torso.rotation.x = lean;
      rider.head.rotation.x = -lean + 0.13 + 0.076 * sin(t * 2);
      for (let { side, arm, fore, fist, thigh, shin, kneeCap, foot, crank } of legs) {
        const a = phase + (side < 0 ? PI : 0),
          z = side * 0.133;
        const pedal = industrial ? [-0.687, 0.503, z] : [-0.04 + 0.182 * cos(a), 0.4 + 0.182 * sin(a), z];
        const dx = pedal[0] - hip[0],
          dy = pedal[1] - hip[1],
          len = Math.hypot(dx, dy);
        const offset = Math.sqrt(Math.max(0.004, 0.481 ** 2 - len * len * 0.25)) / len;
        const knee = [hip[0] + dx * 0.5 + offset * dy, hip[1] + dy * 0.5 - offset * dx, z];
        L.span(k, thigh, [hip[0], hip[1], z], knee);
        L.span(k, shin, knee, pedal);
        kneeCap.position.set(...knee);
        L.span(k, crank, [-0.04, 0.39, z], pedal);
        crank.visible = !industrial;
        foot.position.set(pedal[0] - 0.043, pedal[1] + 0.017, z);
        const start = [hip[0] - 0.492 * sin(lean), hip[1] + 0.49 * cos(lean), z * 1.42];
        const end = [-0.56, industrial ? 1.28 : 1.05, z * 1.38];
        const elbow = [(start[0] + end[0]) * 0.5 + 0.062, (start[1] + end[1]) * 0.5 - 0.059, z * 1.6];
        L.span(k, arm, start, elbow);
        L.span(k, fore, elbow, end);
        fist.position.set(...end);
      }
    };
  }

  // Both views are built from the same bridge. In the industrial plan a straight
  // guardrail runs across the place where the extra bay would have been.
  L.twilight = (ctx, industrial) => {
    const k = L.kit(
      ctx,
      industrial ? 0x644f4c : 0xf57e52,
      industrial ? 0xc9b8ad : 0xffdfad,
      industrial ? 0x9bb5cf : 0xe4e1ff,
    );
    const {
      T,
      V,
      scene,
      cam,
      sun,
      shade,
      group,
      block,
      mesh,
      sign,
      glow,
      rod,
      ring,
      cyl,
      oval,
      bake,
      cable,
      boat,
      human,
      camera,
      draw,
    } = k;
    sun.position.set(4, 5, -6);
    sun.intensity = industrial ? 1.5 : 3.6;
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    shade.intensity = industrial ? 1 : 1.7;
    shade.groundColor.set(industrial ? 0x7b7777 : 0xffa68c);
    const fill = new T.DirectionalLight(industrial ? 0x94afcc : 0xffca9a, 0.96);
    fill.intensity = industrial ? 1.696 : 0.96;
    fill.position.set(-2, 4, 3);
    scene.add(fill);
    const fixed = group(scene),
      random = rng(449);
    const shift = 6.48;
    const x = shift + 1.587,
      y = 0.007,
      z = -1.42,
      oxide = industrial ? 0x824035 : 0xd14b24;
    const time = { value: 0 },
      dirty = { value: industrial ? 1 : 0 };
    const sky = mesh(
      scene,
      new T.PlaneGeometry(250, 124),
      new T.ShaderMaterial({
        uniforms: { time, dirty },
        vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 p;uniform float time,dirty;
      void main(){
        float h=max(0.,p.y);
        vec2 v=p-vec2(22.,11.-.211*time);
        float d=length(v);
        vec3 sky=mix(vec3(.96,.27,.094),vec3(.18,.075,.185),smoothstep(1.,29.,h));
        sky+=vec3(.43,.21,.085)*exp(-.01*h*h);
        float cloud=abs(sin(.124*p.x+sin(h*.56)+time*.021)+sin(h*1.11)*.84+sin(.28*p.x+h)*.62);
        sky+=vec3(.254,.062,.015)*exp(-cloud*cloud*6.)*smoothstep(3.,17.,h);
        sky=mix(sky,vec3(.135,.095,.089)+vec3(.23,.141,.079)*exp(-.083*h)+.026*cloud,dirty);
        sky+=vec3(1.,.44,.118)*(1.-dirty*.86)*exp(-d*.101);
        sky+=vec3(4.9,3.6,1.48)*(1.-smoothstep(3.62,3.89,d))*(1.-dirty*.94);
        gl_FragColor=vec4(sky,1.);
      }`,
      }),
      0,
      0,
      -81,
    );
    const river = mesh(
      scene,
      new T.PlaneGeometry(216, 110),
      new T.ShaderMaterial({
        uniforms: { time, dirty },
        vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 p;uniform float time,dirty;
      void main(){
        float row=sin(p.y*6.+.73*sin(p.x*2.94+time*.198)-time*1.334)+.48*sin(p.y*13.+p.x+time);
        float sparkle=sin(p.x*7.+p.y*11.+time)*.3+.54*row;
        float d=abs(p.x-.2*(p.y+48.)+sparkle);
        vec3 water=mix(vec3(.12,.096,.141)+vec3(.17,.059,.06)*row,vec3(.079,.052,.044)+.022*row,dirty);
        water+=(1.-.947*dirty)*vec3(1.9,.67,.074)*exp(-d*.95)*(.26+.89*smoothstep(.04,.68,sparkle));
        gl_FragColor=vec4(water,1.);
      }`,
      }),
      0,
      -1.16,
      -45,
    );
    river.rotation.x = -PI / 2;
    for (let n = 0; n < 54; n++) {
      const a = (n - 27) * 1.765;
      if (industrial) {
        const h = 3.14 + random() ** 2 * 11;
        block(fixed, 0x3f3437, a, h / 2 - 1.07, -29 + random() * 4, 2.7, h, 3.8);
        cyl(fixed, 0x544445, a, h - 1.1, -26, 0.453, 2.95, 0.68);
        oval(fixed, glow(0xff5639, 2.8), a, h + 0.43, -26, 0.091);
      } else {
        const h = 1.36 + 1.52 * sin(a * 0.32) + random() * 1.12;
        oval(fixed, 0x764552, a, -1.2, -37 + random() * 6, 4.5, h + 0.26, 2.6, 9);
        const house = 1 + random() * 1.47;
        block(fixed, 0x493442, a, house / 2 - 1.1, -26 + random() * 3, 1.146, house, 2.2);
        if (random() > 0.28) block(fixed, glow(0xfbb45d, 1.55), a, house - 0.92, -21.8, 0.16, 0.073, 0.072);
      }
    }
    const smoke = [],
      birds = [];
    if (industrial) {
      for (let j = 0; j < 7; j++) {
        const xx = j * 4.1 - 12,
          h = 5.38 + random() * 3;
        cyl(fixed, 0x473a3c, xx, h * 0.5 - 1, -12, 0.45, h, 0.574);
        for (let i = 0; i < 3; i++)
          cyl(fixed, 0x854133, xx, h - 1.22 - i * 0.576, -12, 0.296 + i * 0.013, 0.257);
        for (let i = 0; i < 10; i++)
          smoke.push({ p: oval(scene, 0x594c4d, 0, 0, 0, 1, 1, 1, 9), xx, h, i });
      }
    } else {
      for (let j = 0; j < 9; j++) {
        const flock = group(scene);
        const wings = [-1, 1].map((a) => {
          const b = group(flock);
          oval(b, 0x361e2a, a * 0.161, 0, 0, 0.187, 0.024, 0.064, 9);
          return b;
        });
        birds.push({ flock, wings });
      }
    }
    // Sight lines open toward the river through the span. The roadway remains
    // level and the lenses identical, so the cut through the rider follows the user's hand.
    block(fixed, industrial ? 0x44424a : 0x956248, 0, -0.149, 1.32, 44, 0.29, 4.18);
    for (let a = -64; a <= 78; a++)
      block(
        fixed,
        industrial ? 0x47454a : a % 2 ? 0xbc7a46 : 0xb17749,
        a * 0.267,
        -0.027,
        1.32,
        0.263,
        0.049,
        4.19,
      );
    const span = [];
    for (let j = 0; j <= 48; j++) {
      const u = j / 24 - 1;
      span.push([shift + u * 10.15, 4.71 * (1 - u * u), -1.06]);
      if (j % 4 === 0 && Math.abs(u) > 0.326)
        cyl(
          fixed,
          industrial ? iron : teal,
          shift + u * 10.15,
          2.34 * (1 - u * u),
          -1.06,
          0.04,
          4.7 * (1 - u * u),
        );
    }
    cable(fixed, oxide, span, 0.143);
    const safety = industrial ? iron : teal;
    if (industrial) {
      block(fixed, 0x706669, 0, 0.34, -0.681, 36, 0.68, 0.27);
      for (let n = -14; n < 25; n++) {
        block(fixed, 0xc58725, n * 0.66, 0.368, -0.532, 0.29, 0.526, 0.016).rotation.z = -0.459;
        cyl(fixed, iron, n * 0.668, 0.994, -0.76, 0.029, 0.88);
      }
      rod(fixed, iron, [-16, 1.48, -0.73], [16, 1.48, -0.73], 0.116);
      rod(fixed, 0x624343, [-16, 1.895, -0.735], [16, 1.895, -0.735], 0.184);
      for (let j = -4; j < 5; j++)
        ring(fixed, 0x332e36, j * 2.81, 1.895, -0.73, 0.208, 0.039).rotation.y = PI / 2;
      sign(fixed, 'KEEP MOVING', '#17191c', '#d79a31', -1.24, 1.024, -0.555, 1.43, 0.326);
      sign(fixed, 'NO STOPPING', '#17191c', '#d79a31', x, 1.024, -0.555, 1.43, 0.326);
    } else {
      const tile = L.bayPiece(k, fixed, x, -0.047, -0.733);
      tile.rotation.y = PI;
      for (const a of [-1, 1]) {
        const inner = x + a * 1.56;
        const outside = inner + a * 12;
        for (let j = 0; j < 14; j++) cyl(fixed, safety, inner + a * 0.97 * j, 0.455, -0.731, 0.023, 0.934);
        rod(fixed, teal, [inner, 0.91, -0.733], [outside, 0.91, -0.733], 0.041);
        rod(fixed, teal, [inner, 0.431, -0.733], [outside, 0.431, -0.733], 0.013);
      }
    }
    const camPost = group(scene, shift - 2.45, 2.047, -0.572);
    if (industrial) {
      cyl(fixed, ink, shift - 2.45, 1.067, -0.572, 0.046, 2.16);
      sign(fixed, 'KEEP MOVING', '#17191c', '#d79a31', shift - 1.24, 1.024, -0.555, 1.43, 0.326);
      block(camPost, iron, 0, 0.123, 0, 0.251, 0.204, 0.421);
      block(camPost, 0x92908b, 0, 0.236, 0, 0.292, 0.058, 0.547);
      cyl(camPost, 0x141823, 0, 0.13, 0.218, 0.083, 0.094).rotation.x = PI / 2;
      oval(camPost, glow(0xff0905, 2.4), 0, 0.124, 0.273, 0.028);
    }
    bake(fixed);
    let mother, son, mini;
    const bench = group(scene, x, y, z);
    if (!industrial) {
      for (const a of [-1, 1]) {
        for (const side of [-1, 1]) cyl(bench, teal, a * 1.003, 0.239, 0.212 * side, 0.049, 0.468);
        rod(bench, teal, [a * 1.003, 0.342, 0.237], [a * 1.003, 1.046, 0.304], 0.043);
        rod(bench, teal, [a * 1.003, 0.786, 0.272], [a * 1.003, 0.788, -0.289], 0.042);
        rod(bench, teal, [a * 1.003, 0.779, -0.245], [a * 1.003, 0.41, -0.213], 0.036);
      }
      for (let j = 0; j < 5; j++) block(bench, 0xb16435, 0, 0.476, -0.24 + 0.116 * j, 2.239, 0.086, 0.112);
      for (let j = 0; j < 3; j++)
        block(
          bench,
          j === 0 ? 0xb33b1e : 0x964322,
          0,
          0.67 + 0.144 * j,
          0.274 + j * 0.012,
          2.29,
          0.132,
          0.071,
        );
      for (const a of [-1, 1])
        for (let j = 0; j < 3; j++)
          oval(bench, gold, a * 0.952, 0.669 + 0.145 * j, 0.334 + j * 0.012, 0.023);
      rod(bench, 0xb33b1e, [-1.09, 0.564, 0.294], [1.09, 0.564, 0.294], 0.06);
      for (let j = -1; j <= 1; j++) oval(bench, gold, j * 0.126, 0.572, 0.342, 0.032, 0.032, 0.022);
      bake(bench);
      mother = human(bench, -0.306, 0.034, 0, 0.96, 0xcf351d, 0xb86c47, true, 0x806655);
      son = human(bench, 0.317, 0.038, 0, 1.094, 0xf6b420, 0xc8835d, false, 0x33232c);
      for (let [i, person] of [mother, son].entries()) {
        const { body, legs, arms, torso } = person;
        body.rotation.y = PI;
        body.position.y = 0.598 - 0.88 * body.scale.y;
        for (let [hip, knee] of legs) {
          hip.rotation.x = -1.485;
          knee.rotation.x = 1.42;
        }
        for (let [upper, lower] of arms) {
          upper.rotation.x = -0.42;
          lower.rotation.x = -1.08;
        }
        cyl(torso, i ? teal : gold, 0, 0.625, 0, 0.159, 0.077, 1.13);
        oval(torso, i ? 0xf6ae2d : 0xda4c25, 0, 0.512, -0.14, 0.187, 0.127, 0.068);
      }
      const fore = son.arms[1][1];
      cyl(fore, teal, 0, -0.211, 0, 0.062, 0.069);
      const w = L.wristwatch(k, fore);
      w.position.y = -0.217;
      w.rotation.x = -PI / 2;
      mini = boat(bench, 0.803, 0.535, 0.03, 0.12);
      mini.rotation.y = -0.17;
    }
    const ride = courier(k, industrial);
    return (out, t) => {
      const reveal = ramp(8.41, 15.74, t),
        settle = ramp(14.9, 20.21, t);
      time.value = t;
      ride(t);
      smoke.forEach(({ p, xx, h, i }) => {
        const f = (i * 0.1 + t * 0.124 + 0.12 * xx + 7) % 1;
        p.position.set(xx + 3 * f * f, h - 1 + 3 * f, -12);
        p.scale.setScalar(0.29 + f * 0.84);
      });
      birds.forEach(({ flock, wings }, j) => {
        flock.position.set(
          -16 + 1.64 * t - j * 0.94,
          3.84 + 0.31 * sin(j * 3 + t * 0.57) + Math.abs(j - 4) * 0.3,
          -21 - 2 * sin(j * 3),
        );
        wings.forEach(
          (wing, i) => (wing.rotation.z = (i ? 1 : -1) * (0.16 + 0.63 * sin(t * 4.37 + j * 7.4))),
        );
      });
      if (!industrial) {
        bench.visible = true;
        // The platform is behind the cyclist. Settle the camera on the two
        // silhouettes as they lean together to watch the last light.
        mother.head.rotation.y = -0.33 * sin(t * 0.8) * (1 - settle) - 0.11;
        son.head.rotation.y = 0.31 * cos(t * 0.84) * (1 - settle) + 0.139;
        mother.torso.rotation.z = 0.06 + 0.224 * settle;
        son.torso.rotation.z = -0.043 - 0.071 * settle;
        mother.head.rotation.z = 0.169 * settle;
        son.head.rotation.z = -0.036 * settle;
        son.arms[1][0].rotation.z = 0.37 + 1.06 * settle;
        son.arms[1][0].rotation.x = -0.55 - 0.35 * settle;
        mini.rotation.z = 0.018 * sin(t * 5);
      } else camPost.rotation.y = 0.618 + 0.53 * sin(t * 0.827);

      const cx = 0.11 * cos(t * 0.28) + reveal * 0.59;
      camera(
        cx + shift * reveal,
        1.18 + 0.74 * reveal - 0.301 * settle,
        6.09 - 0.821 * reveal - 0.43 * settle,
        shift * reveal,
        1 + 0.22 * reveal,
        -0.8,
        36.6 - 3.34 * reveal - 1.38 * settle,
      );
      draw(out, t, {
        fade: 1 - ramp(0, 0.48, t),
        bloom: industrial ? 0.125 : 0.294,
        exposure: industrial ? 1.19 : 1.12,
        vignette: 0.32,
        saturation: industrial ? 0.66 : 1.18,
      });
    };
  };
})(window.LBS);
