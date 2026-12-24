// One continuous shot. The panel is the floating origin inside the hangar. As the
// camera pulls away, the same origin becomes a point in a fleet, a galaxy and a circuit.
((L) => {
  const { PI, TAU, sin, cos, ease, clamp, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, u) => a + (b - a) * u;
  const noise = `
   float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float ns(vec3 p){
     vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);
   }
   float fb(vec3 p){float k=0.,s=.54;for(int i=0;i<6;i++){k+=ns(p)*s;p=p.zxy*2.032+12.83;s*=.48;}return k;}
 `;
  const globeVertex = `
   varying vec3 v,n,dir;
   void main(){
     vec4 eye=modelViewMatrix*vec4(position,1.);
     v=position;n=normalMatrix*normal;dir=-eye.xyz;
     gl_Position=projectionMatrix*eye;
   }`;
  function shader(k, vert, frag, params = {}, opts = {}) {
    const uniforms = {};
    for (const [name, v] of Object.entries(params)) uniforms[name] = { value: v };
    return new k.T.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, ...opts });
  }
  function pointCloud(k, parent, data, vs, fs, uniforms = {}, opts = {}) {
    const g = new k.T.BufferGeometry();
    for (const [name, [arr, width]] of Object.entries(data))
      g.setAttribute(name, new k.T.Float32BufferAttribute(arr, width));
    const mat = shader(k, vs, fs, uniforms, {
      depthWrite: false,
      transparent: true,
      blending: k.T.AdditiveBlending,
      ...opts,
    });
    const p = new k.T.Points(g, mat);
    p.frustumCulled = false;
    parent.add(p);
    return p;
  }
  function atmosphere(k) {
    const { T, scene, mesh } = k;
    const mat = shader(
      k,
      globeVertex,
      `
     uniform float night,time,haze;
     varying vec3 v,n,dir;
     ${noise}
     void main(){
       vec3 d=normalize(v);
       float h=clamp(.38+d.y*.63+.17*night,0.,1.);
       vec3 st=normalize(vec3(-.81,.39,-.68));
       float solar=max(0.,dot(d,st));
       vec3 blue=mix(vec3(1.3,.8,.52),mix(vec3(.044,.18,.68),vec3(.004,.022,.15),h),smoothstep(.035,.76,h));
       blue+=vec3(1.3,1.1,.7)*pow(solar,13.)+vec3(8.,6.,3.)*pow(solar,640.);
       vec3 bg=vec3(.0015,.0028,.008);
       vec3 dir2=d*3.+vec3(-.04,.13,.12);
       float wisps=fb(dir2);
       float gal=fb(dir2*1.43+wisps*3.1+time*.003);
       float fog=pow(clamp(.76+gal*.25-abs(d.y-.28*d.x-.21+.4*(wisps-.46))*.9,0.,1.),6.);
       bg+=mix(vec3(.026,.048,.102),vec3(.175,.061,.026),smoothstep(.27,.79,gal))*fog*(gal*gal+.1)*haze;
       gl_FragColor=vec4(mix(blue,bg,night),1.);
     }`,
      { night: 0, time: 0, haze: 1 },
      { side: T.BackSide, depthWrite: false },
    );
    const sky = mesh(scene, new T.SphereGeometry(198, 42, 25), mat);
    sky.castShadow = sky.receiveShadow = false;
    sky.renderOrder = -20;
    const rand = rng(59),
      coords = [],
      props = [];
    for (let i = 0; i < 6800; i++) {
      const a = TAU * rand(),
        z = 2 * rand() - 1,
        rr = Math.sqrt(1 - z * z);
      coords.push(157 * rr * cos(a), 157 * z, 157 * rr * sin(a));
      props.push(rand(), rand() ** 6);
    }
    const stars = pointCloud(
      k,
      scene,
      { position: [coords, 3], prop: [props, 2] },
      `
     attribute vec2 prop;uniform float alpha,px;varying vec3 tint;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
       gl_PointSize=max(1.,px*(1.+prop.y*2.1));
       tint=mix(vec3(.26,.53,1.),vec3(1.,.73,.48),prop.x)*(.26+1.81*prop.y)*alpha;
     }`,
      `varying vec3 tint;void main(){vec2 f=2.*gl_PointCoord-1.;float a=max(0.,1.-dot(f,f));gl_FragColor=vec4(tint*a*a,1.);}`,
      { alpha: 0, px: 1 },
    );
    return (t, px) => {
      const fade = ramp(15.5, 25, t);
      mat.uniforms.night.value = fade;
      mat.uniforms.time.value = t;
      mat.uniforms.haze.value = 1 - ramp(61, 73, t);
      stars.material.uniforms.px.value = px;
      stars.material.uniforms.alpha.value = fade * (1 - 0.97 * ramp(57, 69, t));
      stars.rotation.y = t * 0.003;
    };
  }

  function hangar(k) {
    const { T, V, scene, group, mesh, block, cyl, rod, oval, ring, glow, sign, screen, bake } = k;
    const hall = group(scene),
      base = group(hall),
      doors = [],
      carrier = group(scene),
      rand = rng(121),
      effects = [];
    const steel = 0x314458,
      rail = 0xbcc4c6,
      armGold = 0xe8842c,
      black = 0x17202d;
    const lum = glow(0xaceeff, 3.5),
      sodium = glow(0xff9a43, 3.1);
    block(base, 0x263444, 0, -1.45, 0, 20, 0.3, 30);
    for (let x of [-1, 1]) {
      block(base, 0x233446, 9 * x, 2.1, 0, 0.17, 8.82, 30);
      for (let i = -5; i <= 5; i++) {
        const z = 2.5 * i;
        block(base, steel, x * 6.8, 2.15, z, 0.4, 7.52, 0.31);
        block(base, 0x627185, x * 7.32, 3.2, z, 3.08, 0.12, 0.086);
        for (let n = 0; n < 4; n++)
          block(
            base,
            [0x4595ae, 0x263e50, 0x7896ae][(i + n + 6) % 3],
            x * 8.89,
            n + 1.4,
            z,
            0.08,
            0.76,
            2.22,
          );
        rod(base, rail, [x * 6.76, 3.62, z], [x * 3.75, 5.56, z], 0.105);
        block(base, lum, x * 5.31, 5.1, z, 0.102, 0.15, 2.27);
        block(base, sodium, x * 6.68, 0.21, z, 0.09, 0.07, 2.14);
        for (let r = 0; r < 2; r++) block(base, steel, x * 5.81, -0.94, z + 0.7 * r, 1.44, 0.7, 0.48);
      }
      const shutter = group(hall);
      block(shutter, 0x576777, 4.45 * x, 5.85, 0, 8.92, 0.2, 29.1);
      for (let j = -12; j <= 12; j++) {
        block(shutter, steel, 4.45 * x, 5.72, j, 8.92, 0.101, 0.12);
        block(shutter, 0xd1a065, 4.45 * x, 5.973, j, 8.92, 0.031, 0.059);
      }
      block(shutter, lum, x * 0.11, 5.69, 0, 0.07, 0.1, 29);
      bake(shutter);
      doors.push({ shutter, x });
      for (let x0 of [1.37, 2.96, 3.21, 6.26])
        block(base, x0 < 3 ? 0xc88328 : 0x435467, x * x0, -1.27, 0, 0.062, 0.03, 27);
      block(base, 0x141f2b, x * 0.94, -0.74, 0, 0.13, 0.44, 15);
      block(base, 0xb09364, x * 0.94, -0.51, 0, 0.08, 0.04, 15);
      for (let j = 0; j < 32; j++) block(base, 0xdda74f, x * 1.164, -0.61, j * 0.42 - 8, 0.21, 0.13, 0.14);
    }
    for (let i = -28; i <= 24; i++)
      cyl(base, i % 4 ? steel : 0x8895a3, 0, -0.69, 0.292 * i, 0.119, 1.8).rotation.z = PI * 0.5;
    for (let x = -8; x < 9; x++) {
      block(base, 0x395469, x, 1.94, -12.5, 0.97, 6.9, 0.5);
      for (let y = 0; y <= 4; y++)
        block(base, y === 0 || y === 4 ? lum : 0x56839b, x, 1.71 + 0.69 * y, -12.2, 0.85, 0.55, 0.085);
    }
    // The launch complex stays in perspective through the first bank of cloud.
    const yard = group(hall, 0, -4.2, 0);
    const mist = new T.FogExp2(0xffdcc4, 0);
    block(yard, 0x57616b, 0, -0.29, 0, 253, 0.48, 224);
    for (let i = -6; i <= 6; i++) {
      const x = i * 17;
      block(yard, 0x293742, x + 8.5, 0, 0, 3.6, 0.095, 209);
      block(yard, 0x445161, 0, -0.02, x + 8.5, 226, 0.102, 3.03);
      for (let j = -6; j <= 4; j++) {
        if (Math.abs(i) < 2 && Math.abs(j) < 2) continue;
        const z = j * 17;
        const h = 3.5 + rand() ** 2 * 14;
        const shed = group(yard, x, 0, z);
        block(shed, 0x8895a4, 0, h * 0.5, 0, 11.8, h, 12.4);
        block(shed, 0xf4ede0, 0, h, 0, 12.3, 0.29, 12.9);
        for (let a = 0; a < 5; a++) {
          block(shed, 0x2c5979, 0, h + 0.21, -4.3 + a * 2.1, 10.9, 0.15, 1.72);
          block(shed, 0xf1b752, 8.5, 0.06, -8 + a * 3.36, 0.084, 0.06, 1.28);
        }
        for (let a = 1; a < h; a += 1.74) {
          block(shed, 0x294359, 0, a, 6.22, 11.6, 0.62, 0.12);
          block(shed, 0x436a84, -5.91, a, 0, 0.14, 0.74, 12);
          block(shed, 0xfed997, -1.3 + rand() * 5, a, 6.32, 2.9, 0.29, 0.085);
        }
        if ((i + j) % 4 === 0) {
          const tall = 10 + rand() * 9;
          cyl(shed, steel, -4.1, h + tall * 0.5, -3.6, 0.51, tall, 1.8);
          for (let a = 0; a < 4; a++)
            cyl(shed, a % 2 ? 0xeb7421 : 0xfff5e6, -4.1, h + tall - 0.6 * a, -3.6, 0.66, 0.6);
        }
      }
    }
    for (let side of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = side * 16,
          z = -12 + 4.4 * j;
        cyl(yard, rail, x, 5, z, 1.99, 10.04);
        cyl(yard, 0xd66f1e, x, 9.36, z, 2, 0.78);
        cyl(yard, steel, x, 10.17, z, 1.44, 0.38);
        cyl(yard, rail, x, 10.58, z, 0.68, 0.45);
      }
      block(yard, armGold, side * 19.2, 1.29, 0, 0.3, 0.3, 37);
      for (let n = 0; n < 7; n++) block(yard, black, side * 19.2, 0.66, -17 + n * 5.5, 0.33, 1.32, 0.64);
    }
    for (let j = -2; j <= 2; j++)
      for (let i = 0; i < 3; i++) {
        const x = j * 5,
          z = -18 - 4 * i;
        block(yard, 0x244b66, x, 0.19, z, 4.84, 0.23, 3.82);
        for (let s = -2; s <= 2; s++) block(yard, 0x71868e, x + s, 0.34, z, 0.04, 0.04, 3.82);
      }
    bake(yard);
    yard.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    const backs = [];
    for (let j = 0; j < 3; j++) {
      const tray = group(base, 0, 0, -3.5 - j * 3.1);
      block(tray, rail, 0, -0.24, 0, 1.91, 0.5, 1.19);
      block(tray, 0x244685, 0, 0.046, 0, 1.8, 0.12, 1.1);
      for (let x of [-1, 1]) {
        const post = group(hall, x * 2.19, -0.31, -j * 3.15 - 3.55);
        cyl(post, steel, 0, -0.47, 0, 0.36, 1.06);
        const p = group(post);
        block(p, armGold, 0, 0.84, 0, 0.42, 1.83, 0.46);
        const q = group(p, 0, 1.62, 0);
        block(q, armGold, 0.75 * x, 0, 0, 1.7, 0.32, 0.38);
        block(q, steel, x * 1.44, -0.24, 0, 0.21, 0.61, 0.32);
        cyl(q, black, 0, 0, 0, 0.36, 0.53).rotation.x = PI / 2;
        backs.push({ p, q, x, j });
      }
    }
    bake(base);
    // Independent joints at the shoulder and elbow maintain contact with the vacuum head.
    const shoulder = V(-2.38, 0.19, 0);
    cyl(hall, steel, -2.38, -0.62, 0, 0.49, 1.37, 0.88);
    cyl(hall, armGold, -2.38, -0.154, 0, 0.501, 0.29);
    const links = [2.08, 1.92].map((length, i) => {
      const g = group(hall);
      block(g, armGold, length * 0.5, 0, 0, length, 0.36, 0.4);
      block(g, black, length * 0.5, -0.187, 0, length * 0.72, 0.049, 0.28);
      rod(g, rail, [0.12, 0.254, -0.045], [length - 0.21, 0.254, -0.045], 0.07);
      for (let a of [-1, 1]) {
        cyl(g, steel, 0, 0, a * 0.16, 0.343, 0.245).rotation.x = PI / 2;
        cyl(g, black, 0, 0, a * 0.31, 0.251, 0.088).rotation.x = PI / 2;
        ring(g, lum, 0, 0, a * 0.36, 0.17, 0.015);
        for (let j = 0; j < 6; j++)
          oval(g, rail, cos((j * PI) / 3) * 0.222, sin((j * PI) / 3) * 0.222, a * 0.362, 0.022);
      }
      return { g, length };
    });
    const press = group(hall);
    cyl(press, steel, 0, -0.16, 0, 0.189, 0.48);
    block(press, armGold, 0, -0.39, 0, 1.06, 0.11, 0.52);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        cyl(press, black, a * 0.38, -0.485, b * 0.187, 0.08, 0.093);
        cyl(press, rail, a * 0.38, -0.536, b * 0.187, 0.095, 0.033);
      }
    const chassis = group(carrier);
    block(chassis, 0xd8e3ec, 0, -0.233, 0, 1.766, 0.26, 1.07);
    block(chassis, 0x425577, 0, -0.379, 0, 1.31, 0.27, 0.86);
    for (let x of [-1, 1]) {
      block(chassis, 0xca7325, x * 0.898, -0.196, 0, 0.09, 0.25, 1.21);
      for (let z of [-1, 1]) {
        cyl(chassis, steel, 0.79 * x, -0.3, 0.44 * z, 0.151, 0.28, 0.79);
        cyl(chassis, lum, 0.79 * x, -0.452, 0.44 * z, 0.108, 0.044);
        const jet = mesh(
          carrier,
          new T.ConeGeometry(0.098, 1.06, 18),
          new T.MeshBasicMaterial({
            color: new T.Color(0x54bdff).multiplyScalar(3.2),
            transparent: true,
            depthWrite: false,
            opacity: 0.7,
          }),
          0.79 * x,
          -0.49,
          z * 0.44,
        );
        jet.rotation.x = PI;
        effects.push(jet);
      }
    }
    sign(chassis, 'S  0  1', '#ebf4ff', '#263d5e', 0, -0.232, 0.542, 0.64, 0.168);
    for (let x of [-0.73, -0.58, 0.55, 0.73]) block(chassis, lum, x, -0.23, 0.545, 0.084, 0.049, 0.03);
    const cells = group(carrier);
    block(cells, rail, 0, 0, 0, 1.91, 0.11, 1.13);
    const photovoltaic = shader(
      k,
      globeVertex,
      `
      varying vec3 v,n,dir;
      void main(){
        vec2 g=(v.xy/vec2(1.84,1.04)+.5)*vec2(12.,7.);
        vec2 tile=fract(g)-.5;
        float mask=max(abs(tile.x),abs(tile.y));
        float edge=smoothstep(.461,.494,max(mask,(abs(tile.x)+abs(tile.y))*.575));
        float glare=pow(max(0.,dot(normalize(dir),normalize(vec3(.25,.72,.69)))),38.);
        float grid=1.-smoothstep(.0,.043,abs(fract(g.x*5.)-.5));
        float val=fract(sin(dot(floor(g),vec2(21.243,9.268)))*392.23);
        vec3 c=vec3(.011,.048,.193)+val*vec3(.021,.048,.12);
        c+=vec3(.11,.15,.23)*grid;
        c=mix(c,vec3(.36,.59,.72),edge);
        gl_FragColor=vec4(c+vec3(.18,.41,.86)*glare,1.);
      }`,
    );
    mesh(cells, new T.PlaneGeometry(1.84, 1.04), photovoltaic, 0, 0.0556, 0).rotation.x = -PI / 2;
    for (const a of [-1, 1]) block(cells, 0xe4ae50, a * 0.936, 0.034, 0, 0.038, 0.06, 1.19);
    bake(chassis);
    const spark = new T.PointLight(0x6fc8ff, 0, 3, 0.9);
    spark.position.set(0.47, 0.27, 0.44);
    carrier.add(spark);
    return (t, lift) => {
      hall.visible = t < 18.85;
      carrier.visible = t < 38.2;
      yard.visible = t >= 7 && t < 18.85;
      mist.density = ramp(6, 12, t) * 0.0175 + 0.017 * ramp(14.6, 17.6, t);
      scene.fog = hall.visible ? mist : null;
      if (!carrier.visible) return;
      const pressDown = ramp(1, 4.3, t),
        release = ramp(5.8, 8.88, t);
      const x = -1.44 * (1 - ramp(0.45, 3.3, t)),
        y = 1.27 * (1 - pressDown) - 0.055;
      hall.position.y = -lift;
      cells.position.set(x, y, 0);
      press.position.set(x - 2.1 * release, y + 0.61 + 1.41 * release, 0);
      const dx = press.position.x - shoulder.x,
        dy = press.position.y - shoulder.y;
      const elbow = -Math.acos(
        Math.max(-1, Math.min(1, (dx * dx + dy * dy - 2.08 ** 2 - 1.92 ** 2) / (2 * 2.08 * 1.92))),
      );
      const angle = Math.atan2(dy, dx) - Math.atan2(1.92 * sin(elbow), 2.08 + 1.92 * cos(elbow));
      links[0].g.position.copy(shoulder);
      links[0].g.rotation.z = angle;
      links[1].g.position.set(shoulder.x + 2.08 * cos(angle), shoulder.y + 2.08 * sin(angle), 0);
      links[1].g.rotation.z = angle + elbow;
      backs.forEach(({ p, q, x, j }) => {
        p.rotation.z = x * (0.39 + 0.35 * sin(t + j));
        q.rotation.z = -x * 2.73 - p.rotation.z * 0.31;
      });
      doors.forEach(({ shutter, x }) => (shutter.position.x = x * 7.32 * ramp(5.5, 10, t)));
      const ignition = ramp(8.2, 9.56, t) * (1 - ramp(24, 31, t));
      effects.forEach((jet, j) => {
        jet.scale.y = 0.001 + ignition * (0.46 + sin(t * 16 + j) * 0.065);
        jet.position.y = -0.47 - jet.scale.y * 0.531;
        jet.material.opacity = 0.77 * ignition;
      });
      spark.intensity = 2.62 * ramp(4, 4.38, t) * (1 - ramp(4.55, 5.06, t));
      const fly = ramp(12, 25, t);
      carrier.rotation.set(
        0.09 * fly + 0.41 * ramp(25, 32, t),
        0.014 * t * fly + 0.81 * ramp(20, 38, t),
        -0.155 * fly,
      );
      const away = ramp(27, 38, t);
      carrier.position.set(-3.26 * away, 0.94 * away, -1.74 * away);
      carrier.scale.setScalar(1 - 0.999 * away);
    };
  }

  // Cloud banks are made of shaped, translucent shells at different depths.
  function ascent(k) {
    const { T, group, scene, mesh, rand, cam } = k;
    const rnd = rng(2008);
    const bank = group(scene),
      wisps = [];
    const cloudMat = shader(
      k,
      `
      varying vec2 p;varying float seed;
      void main(){
        p=uv;seed=fract(modelMatrix[3].x*10.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      `
      ${noise}
      varying vec2 p;varying float seed;
      uniform float density;
      void main(){
       vec2 r=2.*p-1.;
       float k=1.-dot(r,r);
       if(k<.065)discard;
       float f=fb(vec3(p.x*6.,p.y*4.,seed*27.2));
       float a=smoothstep(.13,.52,k*.84+f-.73);
       vec3 c=mix(vec3(.3,.46,.79),vec3(1.87,1.55,1.38),smoothstep(.0,1.,f+.5*r.y));
       c+=.39*(1.-smoothstep(.18,.38,k))*f;
       gl_FragColor=vec4(c,a*density*.82);
      }`,
      { density: 1 },
      { depthWrite: false, transparent: true, side: T.DoubleSide },
    );
    const geo = new T.PlaneGeometry(1, 1);
    for (let i = 0; i < 69; i++) {
      const depth = i < 11 ? -1 - rnd() * 21 : -5 - rnd() * 53;
      const puff = mesh(bank, geo, cloudMat, (rnd() - 0.5) * 68, 0, depth);
      puff.castShadow = false;
      const size = 9 + rnd() * 28;
      puff.scale.set(size, size * (0.24 + rnd() * 0.38), 1);
      wisps.push({ puff, alt: 4 + rnd() * 27, phase: 6 * rnd() });
    }
    const load = (name) =>
      new T.TextureLoader().load(L.asset('../../experiments/blueforest-globe/textures/' + name), () =>
        L.redraw?.(),
      );
    const globe = group(scene);
    const globeM = shader(
      k,
      globeVertex
        .replace('varying vec3', 'varying vec2 tex;varying vec3')
        .replace('v=position;', 'tex=uv;v=position;'),
      `
      varying vec2 tex;varying vec3 v,n,dir;uniform sampler2D day,night;uniform float time;
      ${noise}
      void main(){
        vec3 V=normalize(dir),N=normalize(n),P=normalize(v);
        vec3 S=normalize(vec3(-.87,.26,.3));
        float light=dot(N,S),lit=smoothstep(-.11,.175,light);
        float cloud=fb(P*9.7+fb(P*4.1)*1.14+vec3(.036*time,0.,-.02*time));
        vec3 earth=texture2D(day,tex).rgb;
        float sea=smoothstep(.04,.23,earth.b-earth.r);
        earth=pow(earth,vec3(2.04))*vec3(.92,1.04,1.11);
        earth=mix(earth,vec3(.014,.081,.238),.55*sea);
        earth=mix(earth,vec3(.95,1.,1.),smoothstep(.481,.77,cloud));
        vec3 lights=texture2D(night,tex).rgb;
        vec3 color=earth*(.013+lit*(.21+1.67*max(light,0.)))+pow(lights,vec3(1.8))*vec3(2.1,1.46,.68)*(1.-lit);
        float rim=pow(1.-max(0.,dot(V,N)),3.);
        color+=vec3(.14,.51,1.56)*rim*(lit*.9+.22);
        color+=vec3(1.,.86,.62)*pow(max(dot(V,reflect(-S,N)),0.),49.)*.49*sea;
        gl_FragColor=vec4(color,1.);
      }`,
      { time: 0, day: load('earth-blue-marble.jpg'), night: load('earth-night.jpg') },
    );
    const globeGeo = new T.SphereGeometry(1, 124, 84);
    const earth = mesh(globe, globeGeo, globeM);
    earth.castShadow = false;
    const atm = mesh(
      globe,
      globeGeo,
      shader(
        k,
        globeVertex,
        `
     varying vec3 v,n,dir;void main(){
       float a=pow(max(0.,-dot(normalize(n),normalize(dir))),2.);
       gl_FragColor=vec4(vec3(.16,.56,1.4),min(1.,a*8.)*(.35+.62*smoothstep(-.85,.24,-normalize(n).x)));
     }`,
        {},
        { side: T.BackSide, blending: T.AdditiveBlending, transparent: true, depthWrite: false },
      ),
    );
    atm.scale.setScalar(1.024);
    atm.castShadow = false;
    const fleet = group(scene);
    const fleetM = shader(
      k,
      `
     varying vec2 p;varying float dl;uniform float time;
     void main(){
      p=uv;vec4 local=instanceMatrix*vec4(position,1.);
      local.y+=.7*sin(local.z+time*.72);
      vec4 eye=modelViewMatrix*local;
      dl=instanceMatrix[3].x*.43+.24*time;
      gl_Position=projectionMatrix*eye;
     }`,
      `
     varying vec2 p;varying float dl;uniform float amount;
     void main(){
       vec2 grid=abs(fract(p*vec2(9.,5.))-.5);
       float line=smoothstep(.404,.47,max(grid.x,grid.y));
       float blink=pow(.5+.5*sin(dl),11.);
       vec3 tint=mix(vec3(.007,.039,.14),vec3(.89,.59,.29),line)+vec3(1.,.81,.48)*blink;
       gl_FragColor=vec4(tint*amount,amount);
     }`,
      { time: 0, amount: 0 },
      { transparent: true, side: T.DoubleSide },
    );
    const tiles = new T.InstancedMesh(new T.PlaneGeometry(1, 0.56), fleetM, 3500);
    const o = new T.Object3D();
    for (let i = 0; i < tiles.count; i++) {
      let a = ((i % 80) / 80) * TAU,
        r = 9 + Math.floor(i / 80) * 1.27;
      o.position.set(cos(a) * r, sin(a) * r * 0.41 - 1.9 + (i % 5) * 0.16, -10 - r * 0.69 + sin(a) * 5);
      o.rotation.set(rnd() * 0.5 + 0.1, a * 0.78, -0.34 + sin(a) * 0.41);
      o.scale.setScalar(0.48 + rnd() * 0.47);
      o.updateMatrix();
      tiles.setMatrixAt(i, o.matrix);
    }
    fleet.add(tiles);
    return (t, altitude) => {
      bank.visible = t > 8 && t < 26.2;
      globe.visible = t >= 14.5 && t < 47;
      fleet.visible = t > 16.3 && t < 43.9;
      if (bank.visible) {
        cloudMat.uniforms.density.value = ramp(8, 13, t) * (1 - ramp(19, 26, t));
        for (const { puff, alt, phase } of wisps) {
          puff.position.y = alt - 41 * ramp(10.05, 24.55, t);
          puff.quaternion.copy(cam.quaternion);
          puff.rotateZ(0.14 * sin(phase + t * 0.24));
        }
      }
      if (globe.visible) {
        const shrink = ramp(18.6, 32.7, t),
          glide = ramp(22, 34, t),
          beyond = ramp(29, 43, t);
        const R = 61 * Math.exp(-2.49 * shrink) * (1 - 0.982 * beyond);
        const angle = glide * 1.454;
        const r = R + 19 - 14.4 * ramp(21, 30, t) + beyond * 3.6 + 34 * (1 - ramp(16, 19.65, t));
        globe.position.set(-0.7 - 2.77 * beyond, -cos(angle) * r, -sin(angle) * r);
        globe.scale.setScalar(R);
        // Project the sphere's tangent points so selection handles follow the curved edge,
        // including when the camera is off-axis or a viewer rotates a phone.
        if (t > 28 && t < 37) {
          const p = globe.position.clone().applyMatrix4(cam.matrixWorldInverse);
          const depth = -p.z,
            q = depth * depth - R * R;
          const edge = (x, dir, scale) =>
            0.5 + (0.5 * scale * (x * depth + dir * R * Math.sqrt(q + x * x))) / q;
          const m = cam.projectionMatrix.elements;
          L.earthBounds = [
            edge(p.x, -1, m[0]),
            edge(-p.y, -1, m[5]),
            edge(p.x, 1, m[0]),
            edge(-p.y, 1, m[5]),
          ];
        }
        earth.rotation.set(0.47 + 0.094 * sin(t * 0.22), -1.09 + t * 0.026, -0.26);
        globeM.uniforms.time.value = t;
      }
      if (fleet.visible) {
        const fly = ramp(17, 36, t);
        fleetM.uniforms.time.value = t;
        fleetM.uniforms.amount.value = ramp(16.3, 22, t) * (1 - ramp(37, 43.9, t));
        fleet.rotation.set(0.3 - 0.46 * fly, 0.21 * sin(t * 0.21), 0.52 - 0.74 * fly);
        fleet.position.set(-0.12 - fly * 1.2, -2.1 + fly * 1.1, -4.5 * fly);
        fleet.scale.setScalar(0.72 + 0.48 * fly);
      }
    };
  }

  L.flightTime = (s) => [0, 20, 38, 70][s.beat] + Math.min(s.since(s.beat), L.data.selectall[s.beat][0]);
  L.voyage = (ctx) => ({
    update() {},
    render(out, s) {
      L.spaceFrame(ctx, out, L.flightTime(s));
    },
  });
  L.spaceFrame = (ctx, out, t, ending = null) => {
    if (!ctx.voyage) ctx.voyage = director(ctx);
    if (ending) return ctx.voyage(out, t, ending);
    return L.flight(ctx, out, t);
  };
  function director(ctx) {
    const k = L.kit(ctx, 0x030817, 0xffdbb1, 0x95bcff);
    const { T, scene, sun, shade, cam, camera, draw } = k;
    const sky = atmosphere(k);
    let hall, atmo, system, stars;
    const fill = new T.DirectionalLight(0x7dd1ff, 1.21);
    fill.position.set(4, 2, -4);
    scene.add(fill);
    const warm = new T.Color(0xffddb2),
      blue = new T.Color(0xc6e1ff);
    return (out, t, end) => {
      const px = Math.max(0.28, ctx.gfx.H / 750);
      // Hold a single lens and target, with small continuous changes in perspective.
      const push = ramp(0, 5.5, t),
        rise = ramp(4.8, 11.5, t),
        skyward = ramp(11, 18.8, t),
        curve = ramp(19, 31, t),
        gal = ramp(31, 48, t);
      const lift = t < 8.8 ? 0 : 0.353 * (t - 8.8) ** 2 + 0.066 * Math.max(0, t - 10.5) ** 3;
      const yaw = 0.65 - push * 0.36 - rise * 0.78 + skyward * 0.74 - curve * 0.44 + gal * 0.19;
      const pitch = 0.48 + push * 0.24 - rise * 0.59 + skyward * 0.82 - curve * 0.68 - gal * 0.27;
      const dist = 3.42 - 1.12 * push + 2.16 * rise + 2.84 * skyward + 2.7 * curve;
      const tx = -0.74 * (1 - ramp(0.4, 3.3, t)),
        ty = 0.83 * (1 - ramp(0, 4.75, t)) - 0.19 * ramp(11, 17, t) + 0.19 * gal;
      camera(
        tx + sin(yaw) * cos(pitch) * dist,
        ty + sin(pitch) * dist,
        cos(yaw) * cos(pitch) * dist,
        tx,
        ty,
        0,
        38 + rise * 12 - 8 * curve,
      );
      cam.rotateZ(0.035 * sin(t * 0.53) * ramp(5, 9, t) * (1 - ramp(22, 34, t)));
      cam.updateMatrixWorld();
      sun.color.copy(warm).lerp(blue, skyward);
      sun.intensity = 2.81 + 0.87 * skyward;
      sun.castShadow = t < 14;
      shade.intensity = 1.04 - 0.81 * ramp(18, 26, t);
      sky(t, px);
      if (t < 38.2) hall ??= hangar(k);
      hall?.(t, lift);
      if (t < 47) atmo ??= ascent(k);
      atmo?.(t, lift);
      if (t >= 28 && t < 65) system ??= L.sunSystem?.(k);
      if (t >= 51) stars ??= L.universe?.(k);
      system?.(t, px);
      stars?.(t, px, end);
      L.eyeCamera(k);
      draw(out, t, {
        bloom: 0.23 + 0.21 * ramp(18, 35, t) + 0.12 * ramp(45.91, 46.33, t) * (1 - ramp(48, 50, t)),
        fade: ramp(43.62, 44.85, t) * (1 - ramp(45.99, 46.41, t)),
        threshold: 0.78,
        contrast: 1.034,
        exposure: 1.07,
        saturation: 1.08,
        grain: 0.016,
        vignette: 0.27,
      });
    };
  }

  // A tracked collector crosses the luminous bands. Small collectors in the distance
  // share one instanced draw call, while the near side actually eclipses the photosphere.
  L.sunSystem = (k) => {
    const { scene, T, V, group, mesh, cam, ring, block, glow } = k;
    const system = group(scene),
      sun = group(system),
      rand = rng(417);
    const sphere = new T.SphereGeometry(1, 90, 56);
    const surf = shader(
      k,
      globeVertex,
      `
     varying vec3 n,v,dir;uniform float time;
     ${noise}
     void main(){
       vec3 p=normalize(v)*4.8;
       float field=fb(p*1.24+time*.032);
       float gas=fb(p*5.+field*4.+vec3(.06*time,0.,0.));
       float cells=fb(p*20.+gas*1.98+vec3(0.,time*.13,.0));
       float mask=smoothstep(.18,.83,.5*field+.5*gas+cells*.4-.165);
       float corona=pow(1.-max(0.,dot(normalize(n),normalize(dir))),3.);
       vec3 c=mix(vec3(1.27,.041,.001),vec3(5.3,1.28,.042),mask);
       c+=vec3(3.2,2.44,.55)*smoothstep(.58,.91,cells*gas+.24*field);
       c+=vec3(4.28,2.19,.59)*corona;
       gl_FragColor=vec4(c,1.);
     }`,
      { time: 0 },
    );
    const star = mesh(sun, sphere, surf);
    const flareMat = shader(
      k,
      `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      `
     varying vec2 p;uniform float t;
     ${noise}
     void main(){
       float d=length(p),a=atan(p.y,p.x);vec2 q=normalize(p+.000001);
       float fire=fb(vec3(q*12.,t*.23-d*1.2));
       float jets=smoothstep(.34,.77,fire);
       float halo=exp(-max(0.,d-1.)*(2.7-jets*1.42));
       float rim=smoothstep(.99,1.03,d)*exp(-max(0.,d-1.02)*16.);
       float s=pow(.5+.5*sin(a*154.+sin(a*67.)*9.),6.);
       vec3 col=vec3(1.39,.41,.045)*halo*(.28+s*.14+jets*.68)+vec3(1.8,.91,.1)*rim*1.42;
       col+=vec3(1.,.26,.028)*.054*exp(-.5*d);
       float eclipse=smoothstep(40.3,44.16,t)*(1.-smoothstep(47.5,50.,t));
       gl_FragColor=vec4(col*(1.-smoothstep(3.35,4.,d))*(1.-eclipse),1.);
     }`,
      { t: 0 },
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    );
    const flare = mesh(sun, new T.PlaneGeometry(8, 8), flareMat);
    flare.renderOrder = 1;
    flare.castShadow = false;
    // A tiled geodesic shell builds from the two poles. Larger bays close in
    // sequence while the nested cells are filtered at distance to avoid shimmer.
    const veilMat = shader(
      k,
      globeVertex,
      `
      uniform float time;
      varying vec3 v,n,dir;
      float randomBay(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1327,.1859,.1221));h+=dot(h,h.yxz+34.31);return fract((h.x+h.y)*h.z);}
      void main(){
        vec3 N=normalize(v);
        float latitude=asin(clamp(N.y,-1.,1.));
        float longitude=atan(N.x,N.z);
        vec2 tile=vec2(longitude,latitude)*36./3.14159265;
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 id=floor(tile),uv=fract(tile);
        float salt=randomBay(id);
        float edge=1.-max(abs(uv.x-.5),abs(uv.y-.5))*2.;
        float center=1.-abs(id.y+.5)/18.;
        float lock=40.34+3.73*center+.25*sin(id.x*.63)+.32*salt;
        float seat=smoothstep(lock-.34,lock+.03,time);
        float open=smoothstep(47.62+.83*salt,49.68+.28*salt,time);
        if(2.*abs(uv.y-.5)>(seat*(1.-open)))discard;
        float seams=1.-smoothstep(.002,.085,edge);
        vec2 fine=uv*vec2(24.,36.);
        vec2 dots=abs(fract(fine)-.5);
        float cells=(1.-smoothstep(.38,.49,max(dots.x,dots.y)))*(1.-smoothstep(.16,.65,length(fwidth(fine))));
        vec3 eye=normalize(dir),normal=normalize(n);
        float rim=1.-max(0.,dot(eye,normal));
        vec3 panel=vec3(.007,.012,.026)*(.19+salt*1.84+cells*.28);
        panel+=vec3(.052,.069,.093)*seams;
        panel+=vec3(1.52,.48,.063)*pow(rim,3.)*(1.-smoothstep(43.3,44.8,time));
        panel+=vec3(2.28,.67,.037)*exp(-abs(time-lock)*4.)*(.19+.81*seams);
        // The new wave ignites on the front of the closed sphere, propagating
        // along the curved surface and out to the independent orbital ribbons.
        float arc=acos(clamp(normal.z,-1.,1.));
        float dt=time-46.02-arc*.99-salt*.054;
        float ring=exp(-abs(dt)*8.5);
        float afterglow=smoothstep(-.12,.01,dt)*exp(-max(0.,dt)*.67);
        panel+=vec3(4.84,2.18,.14)*ring*(.43+1.13*salt+2.*seams);
        panel+=vec3(1.44,.49,.031)*afterglow*(.38+.53*salt+1.7*seams);
        gl_FragColor=vec4(panel,1.);
      }`,
      { time: 0 },
    );
    const eclipse = mesh(sun, new T.SphereGeometry(1, 134, 94), veilMat);
    eclipse.scale.setScalar(1.088);
    eclipse.rotation.z = 0.46;
    eclipse.castShadow = false;
    const collectors = group(system);
    const mat = shader(
      k,
      `
      attribute vec4 ringParams;attribute vec3 metal;
      uniform float t,spread; varying vec2 p;varying vec3 color;varying float factor;
      void main(){
        p=uv;
        float phase=ringParams.x+t*ringParams.z;
        float r=ringParams.y;
        float a=ringParams.w;
        vec3 radial=vec3(sin(phase),cos(phase)*sin(a),cos(phase)*cos(a));
        vec3 sideways=vec3(cos(phase),-sin(phase)*sin(a),-sin(phase)*cos(a));
        vec3 up=cross(radial,sideways);
        float born=smoothstep(metal.y,metal.y+.13,spread);
        float size=metal.z*born;
        vec3 pos=radial*r+(position.x*sideways+position.y*up)*size;
        vec4 eye=modelViewMatrix*vec4(pos,1.);
        vec3 N=normalize(normalMatrix*radial);
        float front=dot(normalize(-eye.xyz),N);
        float shine=pow(max(0.,1.-abs(front+.19)),8.);
        color=mix(vec3(.003,.007,.013),vec3(.92,.33,.026)*metal.x,(1.-smoothstep(-.38,-.04,front)));
        color+=vec3(1.28,.49,.07)*shine;
        float delay=47.04+(r-1.45)*2.3+(1.-front)*.53;
        float strike=t-delay;
        float surge=exp(-abs(strike)*5.4)+.36*smoothstep(-.12,.04,strike)*exp(-max(0.,strike)*.78);
        float night=smoothstep(40.8,44.37,t)*(1.-smoothstep(47.51,51.2,t));
        color*=1.-.971*night;
        color+=vec3(4.73,1.96,.092)*surge*metal.x;
        factor=metal.x*(1.-.89*night+surge*3.4);
        gl_Position=projectionMatrix*eye;
      }`,
      `
        varying vec2 p;varying vec3 color;varying float factor;
        void main(){
          float edge=1.-smoothstep(.005,.086,min(min(p.x,1.-p.x),min(p.y,1.-p.y)));
          gl_FragColor=vec4(color+vec3(.98,.52,.12)*edge*factor*.26,1.);
        }`,
      { t: 0, spread: 0 },
      { side: T.DoubleSide },
    );
    const pv = new T.PlaneGeometry(0.94, 0.62);
    const rp = [],
      metal = [];
    const belt = [-0.72, -0.14, 0.51, 0.84, 0.23, -0.92, 1.59, 0.08, -0.31];
    for (let j = 0; j < belt.length; j++)
      for (let row = 0; row < 9; row++) {
        let n = 154 + j * 10;
        const radius = 1.45 + j * 0.156 + 0.017 * row,
          tilt = belt[j] + 0.026 * row;
        for (let m = 0; m < n; m++) {
          const phase = ((m + row * 0.031) / n) * TAU;
          rp.push(phase, radius, ((j % 3 === 0 ? 1 : -1) * 0.65) / radius ** 1.5, tilt);
          metal.push(
            0.25 + 0.87 * rand(),
            0.051 * j + 0.22 * (m / n) + 0.17 * rand(),
            ((TAU * radius) / n) * 0.934,
          );
        }
      }
    pv.setAttribute('ringParams', new T.InstancedBufferAttribute(new Float32Array(rp), 4));
    pv.setAttribute('metal', new T.InstancedBufferAttribute(new Float32Array(metal), 3));
    const panels = new T.InstancedMesh(pv, mat, metal.length / 3);
    panels.frustumCulled = false;
    collectors.add(panels);
    const planets = group(system),
      worlds = [];
    const orbitMat = new T.MeshBasicMaterial({
      color: 0x86a9d7,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const colors = [0x968585, 0xd59556, 0x368cdf, 0xcf6643, 0xdaac7c, 0xf2d27f, 0x75c8db, 0x4e84d7];
    const sizes = [0.103, 0.144, 0.157, 0.125, 0.385, 0.317, 0.239, 0.221];
    const start = [1.1, 3.7, 2.6, -1, 5.99, 3.71, 5.57, 0.74];
    for (let j = 0; j < 8; j++) {
      const r = 3.26 + [0.08, 0.65, 1.26, 1.97, 3.1, 4.57, 5.92, 7.04][j];
      const orbit = ring(planets, orbitMat, 0, 0, 0, r, 0.0088);
      orbit.rotation.x = PI / 2;
      const globe = group(planets);
      const planet = mesh(
        globe,
        sphere,
        shader(
          k,
          globeVertex,
          `
       uniform vec3 color;uniform float band;
       varying vec3 v,n,dir;
       void main(){
         float lit=max(0.,dot(normalize(n),normalize(vec3(-.85,.39,.38))));
         float grain=1.-band*.29*(.74*sin(v.y*37.)+.19*sin(v.y*74.+1.)+.49*cos(v.y*14.));
         float rim=1.-max(0.,dot(normalize(n),normalize(dir)));
         gl_FragColor=vec4(color*(.23+lit*1.68)*grain+.19*pow(rim,3.),1.);
       }`,
          { color: new T.Color(colors[j]), band: j === 4 ? 1 : 0.11 },
        ),
      );
      planet.scale.setScalar(sizes[j]);
      if (j === 5)
        for (let i = 0; i < 6; i++)
          ring(
            globe,
            glow(i % 2 ? 0xb09164 : 0xe1c799, 0.89),
            0,
            0,
            0,
            0.43 + 0.036 * i,
            0.013,
          ).rotation.set(1.21, 0.26, 0);
      worlds.push({ r, globe, j });
    }
    return (t, px) => {
      system.visible = t > 28 && t < 65;
      if (!system.visible) return;
      const approach = ramp(29, 42, t),
        back = ramp(43, 52, t),
        depart = ramp(55.05, 64, t);
      const size = (0.001 + 2.39 * approach) * Math.exp(-back * 1.716 - depart * 6.3);
      system.position.set(
        5.45 * (1 - approach) + 1.68 * depart,
        0.79 * (1 - approach) + back * 0.32 - 0.24 * depart,
        -16 * (1 - approach) - 1.03 * approach,
      );
      system.scale.setScalar(size);
      star.rotation.y = -t * 0.058;
      surf.uniforms.time.value = t;
      flareMat.uniforms.t.value = t;
      flare.quaternion.copy(cam.quaternion);
      eclipse.visible = t > 39.62 && t < 50.01;
      eclipse.rotation.y = t * 0.175;
      veilMat.uniforms.time.value = t;
      collectors.rotation.set(0.33 * sin(t * 0.19), 0.34 * t, 0.38 * sin(t * 0.13));
      mat.uniforms.t.value = t;
      mat.uniforms.spread.value = ramp(36.6, 45.1, t);
      planets.visible = t > 38.5;
      planets.rotation.set(0.38 + 0.13 * back, 0.06, 0.135);
      orbitMat.opacity = 0.46 * ramp(38, 46, t) * (1 - 0.95 * ramp(41.5, 44, t) * (1 - ramp(49, 51, t)));
      const glint = ramp(49, 50.3, t) * (1 - ramp(50.3, 52.2, t));
      orbitMat.color.setRGB(0.24 + 0.97 * glint, 0.47 + 0.189 * glint, 0.92 - 0.81 * glint);
      for (const { globe, r, j } of worlds) {
        const a = start[j] + ((t - 51) * 0.66) / r ** 1.07;
        globe.position.set(cos(a) * r, 0, sin(a) * r);
        globe.scale.setScalar(ramp(38.5, 45, t));
      }
    };
  };

  function milkyWay(k) {
    const { scene, group } = k,
      cloud = group(scene),
      rand = rng(87954);
    const gaussian = () => Math.sqrt(-2 * Math.log(Math.max(0.00001, rand()))) * cos(rand() * TAU);
    const positions = [],
      hues = [];
    for (let i = 0; i < 117000; i++) {
      const dust = i >= 89500,
        core = i < 20800,
        clusters = i > 35000 && i < 64000;
      const jitter = core ? 0.09 : clusters ? 0.065 : 0.158;
      const r = core ? Math.abs(gaussian()) * 0.67 : rand() ** 0.81 * 5.7;
      const seed = r * 0.96 + 0.46 * Math.log(0.24 + r);
      const a = core
        ? rand() * TAU
        : ((i % 4) * PI) / 2 + seed + gaussian() * jitter + 0.169 * sin(3.25 * r + (i % 4));
      const width = core ? 0.29 : 0.13 + (0.14 * r) / 5;
      const x = r * cos(a) + width * gaussian(),
        y = r * sin(a) + width * gaussian(),
        z = (core ? 0.35 : 0.079 + 0.045 * rand()) * gaussian();
      positions.push(x, y, z);
      hues.push(rand(), rand() ** 8, r, dust ? 1 : 0);
    }
    const field = pointCloud(
      k,
      cloud,
      { position: [positions, 3], hue: [hues, 4] },
      `
     attribute vec4 hue;
     uniform float fade,px,travel,time;
     varying vec3 tint;varying float cloud;
     void main(){
       vec4 eye=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*eye;
       float d=max(1.,-eye.z);
       float a=fade*smoothstep(.2,2.,d)*(1.-smoothstep(4.68,5.94,hue.z));
       float radius=mix(.65+hue.y*1.47,9.+hue.x*23.,hue.w);
       gl_PointSize=clamp(radius*px*pow(travel*10./d,.81),.73,58.);
       vec3 gold=vec3(.93,.44,.11);
       vec3 icy=mix(vec3(.14,.31,.91),vec3(.58,.83,1.),hue.x);
       vec3 color=mix(gold,icy,smoothstep(.08,2.65,hue.z));
       if(hue.x>.94)color=vec3(1.,.24,.28);
       float sparkle=.8+.2*sin(hue.x*250.+time);
       tint=color*mix(.19+2.44*hue.y,.016+hue.y*.028,hue.w)*a*sparkle;
       cloud=hue.w;
     }`,
      `varying vec3 tint;varying float cloud;
     void main(){
       float r=length(2.*gl_PointCoord-1.);
       float v=mix(1.-smoothstep(.05,1.,r),exp(-4.5*r*r),cloud);
       gl_FragColor=vec4(tint*v,1.);
     }`,
      { fade: 0, px: 1, travel: 1, time: 0 },
    );
    const u = field.material.uniforms;
    return (t, px) => {
      cloud.visible = t > 53 && t < 72.5;
      if (!cloud.visible) return;
      const launch = ramp(53, 63.9, t),
        away = ramp(63.1, 72.5, t);
      const scale = Math.exp(3.09 * (1 - launch) - away * 4.05);
      cloud.rotation.set(0.99 - 0.21 * launch + 0.53 * away, 0.13, 0.21 + (t - 59) * 0.117);
      cloud.position.set(
        -2.06 * (scale - 1) - 1.34 * away,
        0.34 - 0.05 * (scale - 1) + 0.21 * away,
        -away * 5,
      );
      cloud.scale.setScalar(scale);
      u.px.value = px;
      u.time.value = t;
      u.travel.value = scale;
      u.fade.value = ramp(53.3, 60, t) * (1 - ramp(67, 72.43, t));
    };
  }

  // A spatial network grows outward from the small region containing the camera.
  // Each filament has a diffuse halo, individual luminous nodes and a travelling signal.
  function filaments(k, root) {
    const { V, T, group } = k,
      rand = rng(87982),
      web = group(root);
    const gauss = () => Math.sqrt(-2 * Math.log(Math.max(0.0001, rand()))) * sin(TAU * rand());
    const points = [],
      dust = [],
      links = [],
      flow = [],
      nodes = [];
    const scatter = (p, spread) =>
      V(p.x + gauss() * spread, p.y + gauss() * spread, p.z + gauss() * spread);
    const push = (v, k, u, w) => {
      points.push(v.x, v.y, v.z);
      dust.push(k, u, w, rand());
    };
    for (let i = 0; i < 185; i++) {
      const z = rand() * 2 - 1,
        rad = Math.cbrt(rand()),
        r = Math.sqrt(1 - z * z),
        a = rand() * TAU;
      const pt = V(-0.24 + 1.71 * r * cos(a) * rad, 1.01 + 1.53 * r * sin(a) * rad, 1.41 * z * rad);
      const birth = pt.distanceTo(V(-0.12, 0.8, 0.19)) * 0.51;
      nodes.push({ pt, birth });
      push(pt, 3, birth, 1);
      for (let j = 0; j < 99; j++)
        push(scatter(pt, 0.017 + rand() ** 2 * 0.089), j < 3 ? 2 : 1, birth, rand() ** 3);
    }
    const existing = new Set();
    for (let i = 0; i < nodes.length; i++) {
      const { pt, birth } = nodes[i];
      const ranked = nodes.map(({ pt: p }, j) => [j, pt.distanceToSquared(p)]).sort((a, b) => a[1] - b[1]);
      for (let l = 1; l <= 5; l++) {
        const j = ranked[l][0],
          code = Math.min(i, j) * nodes.length + Math.max(i, j);
        if (existing.has(code)) continue;
        existing.add(code);
        const end = nodes[j],
          d = pt.distanceTo(end.pt),
          mid = scatter(pt.clone().lerp(end.pt, 0.5), d * 0.113);
        const path = new T.QuadraticBezierCurve3(pt, mid, end.pt);
        const count = 18,
          offset = rand();
        for (let ii = 0; ii < count; ii++)
          for (let b = 0; b <= 1; b++) {
            const u = (ii + b) / count,
              v = path.getPoint(u);
            links.push(v.x, v.y, v.z);
            flow.push(u, mix(birth, end.birth, u), offset);
          }
        for (let n = 0; n < 152; n++) {
          const a = rand(),
            s = rand() ** 2;
          push(
            scatter(path.getPoint(a), 0.002 + 0.049 * s),
            n % 9 === 1 ? 2 : 0,
            mix(birth, end.birth, a),
            1 - s,
          );
        }
      }
    }
    // Every point in the web has an address in the perfectly regular structure.
    const lattice = new Float32Array(points.length);
    const divs = 10,
      slots = divs ** 3,
      edge = 2.74 / (divs - 1);
    for (let i = 0; i < points.length / 3; i++) {
      const axis = i % 3,
        n = Math.floor(i / 3),
        u = Math.floor(n / slots) / Math.ceil(points.length / (9 * slots));
      const coord = [n % divs, Math.floor(n / divs) % divs, Math.floor(n / (divs * divs)) % divs];
      if (coord[axis] < divs - 1) coord[axis] += u;
      for (let j = 0; j < 3; j++)
        lattice[i * 3 + j] = (coord[j] - (divs - 1) * 0.5) * edge + [-0.24, 1.01, 0][j];
    }
    const params = { age: 0, fade: 0, zoom: 0, px: 1, ignite: 0, action: 0, release: 0 };
    const sparks = pointCloud(
      k,
      web,
      { position: [points, 3], info: [dust, 4], settled: [lattice, 3] },
      `
      attribute vec4 info;attribute vec3 settled;
      uniform float age,fade,zoom,px,ignite,action,release;
      varying vec3 col;varying float shape;
      void main(){
        float agreement=smoothstep(.24*info.w,.7+.3*info.w,action);
        vec3 p=mix(position,settled,agreement);
        p+=sin(position.yzx*3.+info.w+age*.07)*sin(agreement*3.141593)*.18;
        p+=(p-vec3(-.24,1.01,0.))*release*(1.42+info.w*1.93);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        float alpha=fade*smoothstep(.15,2.,-eye.z);
        float scale=pow(zoom*10./max(-eye.z,.25),.68);
        float lit=smoothstep(info.y-.08,info.y+.13,ignite);
        float burst=pow(.5+.5*sin(info.y*12.-age*3.8),8.)*lit;
        float halo=step(1.5,info.x)-step(2.5,info.x);
        float star=step(2.5,info.x);
        vec3 cold=mix(vec3(.14,.31,.86),vec3(.22,.73,1.),info.w);
        vec3 hot=mix(vec3(.95,.29,.055),vec3(1.,.84,.36),info.w);
        vec3 color=mix(cold,hot,lit*(.41+.59*step(.56,info.w)));
        color=mix(color,vec3(.93,.44,.13),action);
        col=color*(.094+.49*info.z+1.75*star+.48*burst)*alpha;
        col*=mix(1.,.065,halo);
        shape=(halo+star*2.)*(1.-agreement);
        float r=.53+.97*info.w+halo*(6.+info.z*9.)+star*(7.+5.*burst);
        float axis=length(sin(3.141593*((settled-vec3(-.24,1.01,0.))/.304444+.5)));
        float node=1.-smoothstep(.001,.096,axis);
        col=mix(col,vec3(1.,.556,.112)*(.25+.53*node)*alpha,agreement);
        r=mix(r,.86+node*1.21,agreement);
        gl_PointSize=clamp(r*scale*px,.92,47.);
      }`,
      `
        varying vec3 col;varying float shape;
        void main(){
          vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
          float f=exp(-4.6*r);
          if(shape>1.5)f=2.6*exp(-45.*r)+.38*f+.12*exp(-47.*min(abs(q.x),abs(q.y)))*(1.-smoothstep(.12,.93,r));
          else if(shape<.5)f=1.-smoothstep(.05,.88,r);
          gl_FragColor=vec4(col*f,1.);
        }`,
      params,
    );
    const graph = new T.BufferGeometry();
    graph.setAttribute('position', new T.Float32BufferAttribute(links, 3));
    graph.setAttribute('flow', new T.Float32BufferAttribute(flow, 3));
    const plasma = shader(
      k,
      `
      attribute vec3 flow;varying vec3 trace;
      void main(){trace=flow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
      `
      varying vec3 trace;uniform float age,fade,ignite,action;
      void main(){
        float lit=smoothstep(trace.y-.05,trace.y+.08,ignite);
        float pulse=pow(max(0.,1.-abs(fract(trace.x*.6-age*(.22+.34*trace.z)+trace.z)-.5)*7.),3.);
        vec3 c=mix(vec3(.047,.11,.23),vec3(.51,.25,.04),action);
        c+=vec3(1.34,.45,.089)*pulse*lit*1.27;
        gl_FragColor=vec4(c*fade,1.);
      }
    `,
      params,
      { depthWrite: false, blending: T.AdditiveBlending, transparent: true },
    );
    const wiring = new T.LineSegments(graph, plasma);
    web.add(wiring);
    return (t, px, end) => {
      const out = ramp(66.5, 77, t);
      const zoom = end ? mix(3.65, 1.69, ramp(0, 3.5, end.time)) : Math.exp(2.16 * (1 - out));
      const f = end ? 1 : ramp(63.4, 69, t);
      web.visible = f > 0;
      web.scale.setScalar(zoom);
      web.position.set(0.24 * (zoom - 1), -(zoom - 1) * 1.01 - (end ? 1.01 : 0), 0);
      const ignite = end ? 1.1 : 1.11 * ramp(67.5, 76.9, t);
      const action = end?.choice === 'apply' ? ramp(0.15, 2.37, end.elapsed) : 0;
      const release = end?.choice === 'cancel' ? ramp(0.2, 3.4, end.elapsed) : 0;
      for (const mat of [sparks.material, plasma]) {
        const u = mat.uniforms;
        u.age.value = t;
        const res = px * Math.min(1, k.cam.aspect / 1.35);
        u.fade.value =
          f * mix(0.28, 1, ramp(0.16, 0.62, res)) * (end ? 1 : 1 - 0.74 * ramp(81.55, 85.44, t));
        u.px.value = res;
        u.zoom.value = zoom;
        u.ignite.value = ignite;
        u.action.value = action;
        u.release.value = release;
        if (mat === plasma) u.fade.value *= 1 - ramp(0.1, 0.75, Math.max(action, release));
      }
    };
  }

  // Sections through the skull. Each row gives height, rear and front of skull, half-width and
  // the displacement down the midline of the face. Curvature defines the brow, bridge, lips and chin.
  function mind(k, root) {
    const { T, group, mesh, ring, oval, V, cable } = k;
    const shell = group(root);
    const profile = [
      [-3.49, -2.14, 0.86, 1.92, 0],
      [-3.12, -1.53, 0.54, 1.43, 0],
      [-2.75, -1.29, 0.45, 1.15, 0],
      [-2.28, -1.16, 0.48, 1.02, 0],
      [-1.87, -1.12, 0.53, 1.03, 0.01],
      [-1.77, -1.1, 0.92, 1.04, 0],
      [-1.67, -1.13, 1.33, 1.07, 0.19],
      [-1.52, -1.19, 1.42, 1.12, 0.24],
      [-1.39, -1.23, 1.44, 1.15, 0.22],
      [-1.24, -1.3, 1.42, 1.17, 0.15],
      [-1.14, -1.37, 1.46, 1.23, 0.21],
      [-1.048, -1.47, 1.49, 1.25, 0.253],
      [-0.99, -1.56, 1.46, 1.27, 0.17],
      [-0.93, -1.66, 1.49, 1.29, 0.305],
      [-0.84, -1.75, 1.51, 1.31, 0.213],
      [-0.71, -1.83, 1.53, 1.34, 0.14],
      [-0.64, -1.9, 1.51, 1.36, 0.196],
      [-0.58, -1.97, 1.51, 1.4, 0.493],
      [-0.49, -2.04, 1.5, 1.44, 0.61],
      [-0.41, -2.09, 1.48, 1.46, 0.578],
      [-0.2, -2.17, 1.47, 1.51, 0.411],
      [0, -2.21, 1.45, 1.55, 0.31],
      [0.2, -2.225, 1.39, 1.58, 0.243],
      [0.35, -2.22, 1.37, 1.6, 0.185],
      [0.49, -2.2, 1.48, 1.61, 0.15],
      [0.61, -2.17, 1.57, 1.63, 0.112],
      [0.78, -2.14, 1.65, 1.68, 0.052],
      [1.12, -2.11, 1.67, 1.69, 0.04],
      [1.51, -2.02, 1.63, 1.64, 0.038],
      [1.91, -1.87, 1.52, 1.54, 0.03],
      [2.3, -1.62, 1.27, 1.35, 0.028],
      [2.59, -1.27, 1.01, 1.11, 0],
      [2.79, -0.88, 0.61, 0.8, 0],
      [2.91, -0.52, 0.27, 0.42, 0],
      [2.946, -0.184, -0.092, 0.063, 0],
      [2.95, -0.134, -0.134, 0.001, 0],
    ];
    const contour = [];
    for (let j = 0; j < profile.length - 1; j++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map(
        (z) => profile[Math.max(0, Math.min(j + z, profile.length - 1))],
      );
      for (let t = 0; t < 1; t += 0.25)
        contour.push(
          b.map(
            (x, i) =>
              0.5 *
              (2 * x +
                (-a[i] + c[i]) * t +
                (2 * a[i] - 5 * x + 4 * c[i] - d[i]) * t * t +
                (-a[i] + 3 * x - 3 * c[i] + d[i]) * t ** 3),
          ),
        );
    }
    contour.push(profile[profile.length - 1]);
    const coords = [],
      tex = [],
      indices = [],
      sides = 108;
    for (let r = 0; r < contour.length; r++)
      for (let j = 0; j <= sides; j++) {
        const [y, rear, front, w, feature] = contour[r],
          a = (TAU * j) / sides;
        const z = w * sin(a),
          forward = Math.max(0, cos(a));
        let x = mix(rear, front, 0.5 + 0.5 * cos(a));
        x += feature * forward ** 43;
        x -=
          0.158 *
          Math.exp(-(((Math.abs(z) - 0.61) / 0.35) ** 2 + ((y - 0.229) / 0.16) ** 2)) *
          forward ** 2;
        x +=
          0.097 * Math.exp(-(((Math.abs(z) - 0.81) / 0.37) ** 2 + ((y + 0.31) / 0.32) ** 2)) * forward ** 2;
        coords.push(x, y, z);
        tex.push(j / sides, (y + 3.49) / 6.44);
        if (r && j) {
          const id = r * (sides + 1) + j;
          indices.push(id - sides - 2, id - 1, id, id - sides - 2, id, id - sides - 1);
        }
      }
    const head = new T.BufferGeometry();
    head.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
    head.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
    head.setIndex(indices);
    head.computeVertexNormals();
    const mat = shader(
      k,
      `varying vec3 n,p,dir;varying vec2 st;
      void main(){vec4 eye=modelViewMatrix*vec4(position,1.);
        dir=-eye.xyz;n=normalMatrix*normal;p=position;st=uv;gl_Position=projectionMatrix*eye;}`,
      `
     varying vec3 n,p,dir;varying vec2 st;uniform float fade,time;
     ${noise}
     float line(float a,float w){return 1.-smoothstep(w,w+fwidth(a),abs(a));}
     void main(){
       vec3 N=normalize(n),E=normalize(dir);
       float rim=pow(1.-abs(dot(N,E)),3.);
       float key=max(0.,dot(N,normalize(vec3(.28,.75,.35))));
       float metallic=pow(max(0.,dot(normalize(vec3(.8,.55,.21)),reflect(-E,N))),12.);
       float mask=smoothstep(-.84,.41,p.y+.06*p.x)*(1.-smoothstep(1.02,1.64,p.x));
       float thin=line(fract(st.x*78.)-.5,.013)*.22+line(fract(p.y*17.)-.5,.019)*.16;
       float plates=line(fract(st.x*17.+.22*sin(5.*p.y))-.5,.006);
       float scan=pow(max(0.,cos(2.2*p.y-time*1.4)),29.);
       vec3 c=vec3(.012,.038,.083)+key*vec3(.07,.19,.37)+metallic*vec3(.24,.51,.7);
       c+=vec3(.14,.43,.98)*(thin+plates*.35)*(.5+.5*scan);
       c+=vec3(.24,.75,1.49)*rim;
       c+=vec3(.97,.36,.075)*rim*smoothstep(-.18,1.66,p.x);
       float awareness=smoothstep(81.1,85.7,time);
       mask=mix(mask,smoothstep(.52,1.55,p.y)*.71,awareness);
       float lip=exp(-pow(abs(p.y+1.137)*32.,2.))*exp(-pow(abs(p.z)*2.63,6.))*step(1.32,p.x);
       c*=1.-.93*lip;
       float alpha=clamp(.91-.79*mask+rim*.89+.084*awareness,0.,1.);
       gl_FragColor=vec4(c,fade*alpha*smoothstep(-3.49,-2.45,p.y));
     }`,
      { fade: 0, time: 0 },
      { transparent: true, depthWrite: false, side: T.FrontSide },
    );
    const face = mesh(shell, head, mat);
    face.renderOrder = 4;
    const parts = [];
    function surface(color, gain = 1) {
      const m = new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(gain),
        transparent: true,
        depthWrite: false,
      });
      parts.push(m);
      return m;
    }
    const metal = surface(0x315783, 0.78),
      edge = surface(0x79d8ff, 1.7),
      amber = surface(0xffba5c, 3.5);
    const lenses = [];
    const obsidian = surface(0x030915),
      white = surface(0xfffae8, 2.6);
    for (const side of [1, -1]) {
      const eye = group(shell, 1.219, 0.213, 0.615 * side);
      eye.rotation.y = side < 0 ? 2.04 : 1.1;
      const eyelid = group(eye);
      oval(eyelid, obsidian, 0, 0, 0, 0.337, 0.153, 0.113, 34);
      const rim = ring(eyelid, edge, 0, 0, 0.051, 0.268, 0.009);
      rim.scale.set(1.148, 0.431, 0.93);
      const lens = group(eyelid, 0, 0, 0.129);
      const plate = oval(lens, amber, 0, 0, 0, 0.115, 0.115, 0.022, 28);
      ring(lens, white, 0, 0, 0.011, 0.1, 0.006);
      const pupil = oval(lens, obsidian, 0, 0, 0.022, 0.062, 0.062, 0.009, 26);
      ring(lens, edge, 0, 0, 0.029, 0.053, 0.004);
      const glint = oval(lens, white, -0.026, 0.035, 0.038, 0.014);
      if (side > 0) L.eyeGlass(k, lens);
      lenses.push({ side, eye, eyelid, lens, pupil });
      const sidePanel = group(shell);
      lenses[lenses.length - 1].sidePanel = sidePanel;
      cable(
        sidePanel,
        edge,
        [
          [1.49, 0.491, 0.259 * side],
          [1.373, 0.534, 0.616 * side],
          [1.217, 0.491, 0.9 * side],
          [0.98, 0.395, 1.128 * side],
        ],
        0.012,
      );
      const ear = group(sidePanel, -0.34, -0.115, 1.56 * side);
      lenses[lenses.length - 1].ear = ear;
      ear.rotation.y = side < 0 ? PI : 0;
      for (const a of [0.34, 0.42, 0.49]) ring(ear, a === 0.42 ? edge : metal, 0, 0, 0, a, 0.012);
      ring(ear, amber, 0, 0, 0, 0.141, 0.011);
      for (let n = 0; n < 26; n++) {
        const a = (TAU * n) / 26;
        oval(
          ear,
          n % 4 === 0 ? amber : edge,
          cos(a) * 0.369,
          sin(a) * 0.369,
          0.034,
          0.015,
          0.015,
          0.015,
          6,
        );
      }
      for (let j = 0; j < 8; j++) {
        const x = -0.84 + j * 0.119;
        cable(
          sidePanel,
          j % 3 === 1 ? edge : metal,
          [
            [x - 0.12, -2.88, side * (1.03 + j * 0.014)],
            [x, -2.26, side * (0.918 + j * 0.009)],
            [x + 0.076, -1.46, side * (1.068 + j * 0.009)],
            [x + 0.044, -0.98, side * 1.27],
            [x - 0.13, -0.5, side * 1.42],
          ],
          0.007,
        );
      }
    }
    const lips = group(shell);
    cable(
      lips,
      obsidian,
      [
        [1.39, -1.15, -0.44],
        [1.556, -1.157, -0.25],
        [1.66, -1.146, -0.061],
        [1.665, -1.155, 0],
        [1.66, -1.146, 0.061],
        [1.556, -1.157, 0.25],
        [1.39, -1.15, 0.44],
      ],
      0.014,
    );
    for (const side of [-1, 1]) {
      oval(lips, obsidian, 1.717, -0.668, 0.139 * side, 0.026, 0.024, 0.046);
      cable(
        lips,
        metal,
        [
          [1.27, -0.42, 0.96 * side],
          [1.164, -0.548, 1.12 * side],
          [0.874, -0.873, 1.19 * side],
          [0.84, -1.14, 1.14 * side],
        ],
        0.01,
      );
    }
    shell.traverse((o) => {
      if (o.isMesh && o !== face) o.renderOrder = 5;
    });
    return (t, end) => {
      const f = end ? 0 : ramp(75.5, 78.62, t);
      shell.visible = f > 0.002;
      mat.uniforms.fade.value = f;
      mat.uniforms.time.value = t;
      parts.forEach((m) => (m.opacity = f));
      const focus = ramp(79.13, 83.37, t);
      const [gazeX, gazeY] = L.gaze();
      lips.visible = focus > 0.33;
      for (const { side, eye, eyelid, lens, pupil, sidePanel, ear } of lenses) {
        ear.scale.setScalar(side > 0 ? 1 : ramp(0.906, 0.995, focus));
        const near = side > 0 ? 1 : ramp(79.62, 82.23, t);
        eye.visible = near > 0.01;
        sidePanel.visible = side > 0 || focus > 0.877;
        eye.scale.setScalar(near);
        sidePanel.scale.setScalar(side > 0 ? 1 : 0.958 + 0.042 * ramp(0.87, 0.97, focus));
        eye.rotation.y = PI / 2 - side * (0.47 - 0.328 * focus);
        const open = 0.44 + 0.56 * focus;
        const closure = L.eyeShot ? Math.exp(-((L.eyeShot.time - 28.63) ** 2) / 0.047) : 0;
        eyelid.scale.y =
          (open + (1 - open) * (L.eyeShot ? 1 - ramp(26.48, 31.48, L.eyeShot.time) : 0)) *
          (1 - 0.992 * closure);
        lens.position.x =
          side * (0.085 - 0.067 * focus) + 0.014 * sin(t * 3) * (1 - focus) + 0.153 * gazeX * focus;
        lens.position.y = 0.052 * gazeY * focus;
        const aperture = 0.84 + 0.32 * ramp(84.55, 85.94, t) - 0.43 * ramp(86, 86.33, t);
        pupil.scale.set(0.062 * aperture, 0.062 * aperture, 0.009);
      }
    };
  }
  L.universe = (k) => {
    const { group, scene } = k,
      root = group(scene);
    const galaxy = milkyWay(k),
      signals = filaments(k, root),
      person = mind(k, root);
    return (t, px, end) => {
      galaxy(t, px);
      root.visible = t > 63.4;
      const reveal = ramp(69, 78, t);
      const order = end?.choice === 'apply' ? ramp(0.25, 3.01, end.elapsed) : 0;
      const spin = end ? mix(end.time * 0.026, 0.5236, order) : (t - 71) * 0.033;
      const portrait = end ? ramp(1.12, 0.58, k.cam.aspect) : 0;
      const turn = end ? 0 : ramp(79.26, 83.57, t);
      root.scale.setScalar(1 + portrait * 0.4 + 0.156 * turn);
      root.position.set(
        end ? 0 : 1.21 * reveal * (1 - turn),
        end ? 0.03 + portrait * 2.85 : 0.06 * reveal - 0.28 * turn,
        0,
      );
      root.rotation.set(
        0.078 * (1 - reveal) + order * 0.326,
        end ? spin : mix(0.26 * sin((Math.min(t, 79.35) - 71) * 0.32) - 0.54 * reveal, -PI / 2, turn),
        end ? 0.086 * (1 - order) : 0,
      );
      signals(t, px, end);
      person(t, end);
    };
  };
})(window.LBS);
