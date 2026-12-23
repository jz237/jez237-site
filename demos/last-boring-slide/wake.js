// The two answers share a river, a light source and the original printed stock.
// A short optical dissolve carries the last points of the universe into the water.
((L) => {
  const { PI, sin, cos, ease, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, t) => a + (b - a) * t;
  L.endShot = (ctx, out, e) => {
    const t = e.still ? 9 : e.elapsed;
    if (!e.choice || t < 2.64) return L.spaceFrame(ctx, out, 90 + e.time, e);
    ctx.riverEnding ??= river(ctx);
    ctx.riverEnding(out, e, t);
  };
  const clouds = `
    varying vec3 dir;
    uniform float clock;
    float hash(vec2 q){vec3 a=fract(q.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(dir);
      float h=max(0.,d.y);
      vec3 col=mix(vec3(1.5,.58,.21),vec3(.098,.24,.49),smoothstep(.0,.46,h));
      vec2 p=d.xz/(.01+h)*vec2(.73,2.3)+vec2(clock*.04,0.);
      float n=.55*noise(p)+.29*noise(2.5*p)+.16*noise(5.7*p);
      col=mix(col,vec3(.62,.26,.21)+vec3(.92,.52,.36)*n,.68*smoothstep(.46,.73,n)*smoothstep(.04,.17,h));
      float r=distance(d,normalize(vec3(-.16,.113,-1.)));
      col+=vec3(1.,.68,.30)*(.06/(.02+r*r*3.1)+6.*(1.-smoothstep(.034,.036,r)));
      gl_FragColor=vec4(col,1.);
    }`;
  const surface = `
    uniform sampler2D mirror;
    uniform vec2 res;
    uniform vec3 hull;
    uniform float clock,order;
    varying vec3 at;
    void main(){
      vec3 v=normalize(cameraPosition-at);
      float dist=distance(cameraPosition,at);
      float closeup=1.-smoothstep(3.,22.,dist);
      vec2 p=at.xz;
      float curl=sin(2.3*p.x+3.1*p.y+.72*clock)*.69+sin(5.2*p.y-.53*clock+2.1*p.x)*.48;
      vec2 sw=vec2(
        sin(3.9*p.x+4.8*p.y+1.1*clock+curl)+.55*sin(16.1*p.x-14.4*p.y+clock+curl),
        cos(7.2*p.y+clock+1.5*curl)+.64*sin(21.3*p.y-6.3*p.x-1.25*clock+curl)
      );
      sw+=closeup*vec2(cos(37.1*p.x+16.7*p.y+clock+curl),sin(71.*p.y+5.2*p.x-1.76*clock+curl*1.9))*.38;
      sw*=1.-.63*order;
      vec3 n=normalize(vec3(sw.x*.031,1.,sw.y*.057));
      vec2 uv=gl_FragCoord.xy/res;
      vec2 shift=sw*vec2(.0039,.012)*(.6+closeup*.94)/max(1.,dist*.17);
      vec3 reflected=texture2D(mirror,clamp(uv+shift,.001,.999)).rgb;
      float low=pow(1.-max(0.,dot(v,n)),3.);
      vec3 deep=mix(vec3(.013,.083,.102),vec3(.042,.215,.26),.47+.26*sw.y);
      vec3 col=mix(deep,reflected,.23+low*.59);
      vec3 h=normalize(v+normalize(vec3(-.16,.113,-1.)));
      float spark=pow(max(0.,dot(h,n)),1100.);
      col+=vec3(1.,.57,.212)*(3.6*spark+.18*pow(max(0.,dot(h,n)),76.));
      vec2 off=p-hull.xz;
      if(order>.5){
        vec2 pitch=vec2(2.14,1.49);
        vec2 cell=clamp(floor(off/pitch+.5),vec2(-32.,-63.),vec2(31.,0.));
        off-=cell*pitch;
      }
      vec2 q=vec2(dot(off,vec2(cos(hull.y),-sin(hull.y))),dot(off,vec2(sin(hull.y),cos(hull.y))));
      float r=length(q*vec2(1.58,4.65));
      col*=.42+.58*smoothstep(.27,1.42,r);
      col+=vec3(.72,.66,.43)*(.034+.041*cos(r*24.-clock*3.+curl*2.))*smoothstep(.41,.88,r)*(1.-smoothstep(.76,2.58,r))*(1.-.69*order);
      gl_FragColor=vec4(mix(col,vec3(.64,.32,.2),smoothstep(52.,151.,dist)*.22),1.);
    }`;
  function river(ctx) {
    const { gfx } = ctx,
      owner = gfx.owner;
    gfx.owner = null;
    const mirrored = gfx.target({ scale: 0.67, depth: true }),
      skyFrame = gfx.target({}),
      waterFrame = gfx.target({});
    const lap = gfx.pass(
      `
      uniform sampler2D skyFrame,waterFrame;uniform float ratio;
      void main(){
        vec3 a=texture(skyFrame,vUv).rgb,b=texture(waterFrame,vUv).rgb;
        o=vec4(mix(a,b,ratio),1.);
      }`,
      { skyFrame: skyFrame.texture, waterFrame: waterFrame.texture, ratio: 0 },
    );
    gfx.owner = owner;
    const k = L.kit(ctx, 0xf0af85, 0xffd194, 0xe9f2ff);
    const { T, scene, cam, sun, shade, group, mesh, boat, V, draw } = k;
    sun.position.set(-5, 4, -4);
    sun.intensity = 2.8;
    sun.castShadow = false;
    shade.intensity = 1.63;
    scene.fog = new T.FogExp2(0xffba94, 0.024);
    const clock = { value: 0 },
      res = { value: new T.Vector2() },
      order = { value: 0 },
      hull = { value: V() };
    const sky = mesh(
      scene,
      new T.SphereGeometry(226, 52, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { clock },
        vertexShader: `
        varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: clouds,
      }),
    );
    sky.castShadow = false;
    sky.renderOrder = -2;
    const world = group(scene),
      shore = riverbank(k, group(world));
    const water = mesh(
      scene,
      new T.PlaneGeometry(320, 320, 214, 181),
      new T.ShaderMaterial({
        uniforms: { clock, order, res, mirror: { value: mirrored.texture }, hull },
        vertexShader: `
        uniform float clock,order;
        varying vec3 at;
        void main(){
          at=(modelMatrix*vec4(position,1.)).xyz;
          at.y+=(1.-.74*order)*.007*(sin(1.9*at.x+2.2*at.z-clock)+.69*cos(3.3*at.z+.93*clock));
          gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
        }`,
        fragmentShader: surface,
      }),
    );
    water.rotation.x = -PI / 2;
    water.castShadow = false;
    const single = boat(world, 0, 0, 0, 0.68);
    // Uneven folds on this particular copy. Deform coincident vertices together.
    single.children.forEach(({ geometry: g }) => {
      const a = g.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i),
          y = a.getY(i),
          z = a.getZ(i);
        a.setXYZ(
          i,
          x + 0.118 * y * y,
          y + 0.127 * x * x * x - 0.034 * z,
          z + 0.047 * sin(x * 5.3) * y - 0.099 * y * y,
        );
      }
      g.computeVertexNormals();
    });
    let fleet;
    function expose(out, e, t) {
      const apply = e.choice === 'apply',
        f = ramp(3.87, 12.67, t);
      order.value = apply ? 1 : 0;
      clock.value = t;
      res.value.set(gfx.W, gfx.H);
      single.visible = shore.visible = !apply;
      if (apply && !fleet) fleet = armada(k, world);
      if (fleet) fleet.visible = apply;
      scene.fog.density = apply ? 0.009 : 0.026;
      if (apply) {
        const d = 1.34 * (t - 4);
        fleet.position.set(0, -0.024, d);
        hull.value.set(0, -0.36, d);
        const rise = f * f,
          turn = ramp(7.37, 12.08, t);
        k.camera(
          -turn * 1.07,
          mix(1.34, 81, rise),
          d + mix(3.62, 5, f) - turn * 51.02,
          -turn * 1.07,
          0.2,
          d - mix(2.26, 46.93, f),
          mix(34, 68, f),
        );
      } else {
        const x = 0.245 * (t - 7.1) + 0.03 * sin(1.4 * t),
          z = -0.126 * (t - 5) + 0.086 * cos(1.4 * t);
        const yaw = 0.254 + 0.133 * sin(t * 0.83) + 0.17 * f;
        single.position.set(x, -0.017 + 0.015 * sin(t * 1.96), z);
        single.rotation.set(0.062 * sin(2.26 * t), yaw, 0.034 * cos(t * 1.82) - 0.031);
        hull.value.set(x, yaw, z);
        k.camera(
          0.86 * x + 0.31 * sin(0.41 * t),
          1.12 - 0.56 * f,
          z + 2.23 + 1.29 * f,
          0.31 * x + 0.14 - 0.46 * (1 - ramp(4.1, 7.05, t)),
          0.246 + 0.04 * f,
          z,
          mix(34, 30, f),
        );
      }
      if (cam.aspect < 1) {
        cam.fov = Math.min(cam.fov, apply ? 93 : 77);
        cam.updateProjectionMatrix();
      }
      sky.position.copy(cam.position);
      world.scale.y = sky.scale.y = -1;
      water.visible = false;
      try {
        gfx.draw(scene, cam, mirrored);
      } finally {
        world.scale.y = sky.scale.y = 1;
        water.visible = true;
      }
      draw(out, t, {
        bloom: 0.24,
        threshold: 0.91,
        grain: 0.014,
        vignette: 0.26,
        fade: ramp(12.03, 13.6, t),
      });
    }
    return (out, e, t) => {
      const f = ramp(2.64, 4.57, t);
      if (f >= 1) return expose(out, e, t);
      L.spaceFrame(ctx, skyFrame, 90 + e.time, e);
      expose(waterFrame, e, t);
      lap.u.ratio.value = f;
      lap.render(out);
    };
  }
  function armada(k, world) {
    const { T, boat, group } = k,
      g = group(world);
    const template = boat(new T.Group(), 0, 0, 0);
    const matrix = new T.Object3D(),
      edge = 64;
    matrix.rotation.y = -0.36;
    matrix.scale.setScalar(0.79);
    // Three instance batches share the exact same fold, registration and bearing.
    const faces = new Map();
    for (const panel of template.children) {
      if (!faces.has(panel.material)) faces.set(panel.material, { p: [], uv: [] });
      const { p, uv } = faces.get(panel.material),
        a = panel.geometry.attributes;
      p.push(...a.position.array);
      if (a.uv) uv.push(...a.uv.array);
    }
    for (const [mat, { p, uv }] of faces) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      if (uv.length) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      const hulls = new T.InstancedMesh(geo, mat, edge * edge);
      for (let y = 0; y < edge; y++)
        for (let x = 0; x < edge; x++) {
          matrix.position.set((x - edge / 2) * 2.14, 0, -y * 1.49);
          matrix.updateMatrix();
          hulls.setMatrixAt(y * edge + x, matrix.matrix);
        }
      g.add(hulls);
    }
    return g;
  }
  function riverbank(k, shore) {
    const { block, oval, cable, rod, cyl, bake, glow } = k,
      rand = rng(279);
    const rail = 0x692e31,
      lamp = glow(0xffb341, 4.2);
    for (let z of [-26, -24.8]) {
      block(shore, rail, 0, 1.91, z, 38, 0.24, 0.24);
      const points = [];
      for (let i = -14; i <= 14; i++) {
        const x = i * 0.87,
          h = 1.96 + 4.68 * (1 - (x * x) / 150);
        points.push([x, h, z]);
        if (i % 2 === 0) rod(shore, rail, [x, 2, z], [x, h, z], 0.036);
      }
      cable(shore, rail, points, 0.13);
    }
    block(shore, 0x502227, 0, 1.97, -25.4, 38, 0.11, 1.36);
    for (let i = -8; i <= 8; i++) {
      const x = i * 2;
      cyl(shore, rail, x, 2.46, -24.8, 0.023, 0.96);
      oval(shore, lamp, x, 2.94, -24.8, 0.076);
    }
    for (const side of [-1, 1]) {
      block(shore, 0x4f3332, side * 12, 0.94, -25.4, 1.7, 2.24, 2);
      for (let i = 0; i < 56; i++) {
        const z = -i * 0.88 - 1,
          x = side * (6.1 + i * 0.22 + 0.56 * rand()),
          h = 0.36 + rand() * 0.96;
        block(shore, 0x3e3836, x, 0.08, z, 2, 0.63, 1.2);
        cyl(shore, 0x472927, x, h * 0.72, z, 0.15, h * 1.52);
        for (let j = 0; j < 3; j++)
          oval(
            shore,
            j % 2 ? 0x352b32 : 0x583931,
            x + rand() - 0.5,
            h * 1.55 + rand(),
            z,
            0.8,
            rand() + 0.67,
            1,
            6,
          );
        if (i % 5 === 0) oval(shore, lamp, x - side * 0.99, 0.58, z, 0.052);
      }
    }
    for (let i = 0; i < 54; i++) {
      const x = (rand() - 0.5) * 72,
        z = -41 - rand() * 16,
        h = rand() * 7 + 2.4;
      block(shore, 0x5a4050, x, h / 2, z, 1.4 + rand() * 1.7, h, 2.1);
      if (i % 4 === 1) cyl(shore, 0x532d34, x, h + 0.62, z, 0.041, 1.48);
    }
    bake(shore);
    return shore;
  }
})(window.LBS);
