// A city in the curved surface of a falling drop, seen through the kitchen window.
((L) => {
  const { PI, sin, cos, rng, ease } = L.math;
  const fade = (a, b, t) => ease((t - a) / (b - a));
  function metropolis(ctx) {
    const { gfx } = ctx;
    const owner = gfx.owner;
    gfx.owner = null;
    const k = L.kit(ctx, 0x102840, 0xffdaa2, 0x8ccfff);
    const { T, scene, sun, group, block, rod, glow, oval, camera, draw } = k;
    const rand = rng(528);
    scene.fog = new T.FogExp2(0x123853, 0.044);
    sun.position.set(-3, 6, -5);
    sun.intensity = 3.8;
    const road = group(scene),
      outline = group(scene),
      blocks = [];
    const cyan = glow(0x3cdbff, 2.2),
      gold = glow(0xffb33b, 2.72);
    const river = block(scene, 0x078fb8, 0, -0.065, 0, 18, 0.108, 17);
    for (const side of [-1, 1]) {
      block(road, 0x122f45, 4.87 * side, -0.032, 0, 8.18, 0.064, 17);
      block(road, 0xd69564, 0.788 * side, 0.025, 0, 0.036, 0.056, 17);
      for (let j = 0; j < 6; j++) {
        const x = side * (0.88 + 1.3 * j);
        block(outline, 0x4ee2ff, x, 0.018, 0, 0.039, 0.018, 16);
        for (let i = -6; i <= 6; i++) {
          const z = i * 1.3;
          block(outline, 0x4ee2ff, x + 0.65 * side, 0.018, z - 0.65, 1.3, 0.025, 0.044);
          const X = x + side * 0.61,
            d = Math.hypot(X, z);
          const h =
            0.52 + (0.77 + 3.45 * Math.exp(-0.112 * d * d)) * rand() + (i === -1 && j === 0 ? 1.55 : 0);
          const tint = [0xc2d5c9, 0x4c8198, 0x38718b, 0x295374, 0x587c94][Math.floor(rand() * 5)];
          const w = 0.61 + 0.37 * rand(),
            b = group(scene, X, 0, z);
          block(b, tint, 0, h / 2, 0, w, h, 0.83);
          const floors = Math.floor(h / 0.18);
          for (let k = 1; k <= floors; k++) {
            block(
              b,
              k % 4 === 0 ? 0xffbe57 : rand() < 0.5 ? 0xcdf5ed : 0x1d475b,
              0,
              k * 0.172,
              0,
              w + 0.017,
              0.062,
              0.85,
            );
          }
          for (const m of [-1, 1])
            for (const n of [-1, 1])
              block(b, 0x275571, w * 0.47 * m, h * 0.5, 0.398 * n, 0.045, h + 0.05, 0.06);
          const cap = block(b, tint, 0, h + 0.09, 0, w * 0.63, 0.19, 0.62);
          if (i % 3 === 1) block(b, 0xffc25c, 0, h + 0.35, 0, 0.026, 0.76, 0.026);
          k.bake(b);
          blocks.push({ b, h, z, j, d, s: rand() });
        }
      }
    }
    k.bake(road);
    k.bake(outline);
    const bridge = group(scene);
    for (let z of [-3.8, 0, 3.9]) {
      block(bridge, 0xeab68a, 0, 0.29, z, 2.02, 0.116, 0.42);
      for (let zeta of [-0.17, 0.17]) {
        let a;
        for (let j = 0; j <= 16; j++) {
          const p = [-0.87 + (1.74 * j) / 16, 0.32 + 0.63 * sin((j * PI) / 16), z + zeta];
          if (j > 0) rod(bridge, 0xff5323, a, p, 0.045);
          if (j % 3 === 1) rod(bridge, 0xff662a, [p[0], 0.31, p[2]], p, 0.017);
          a = p;
        }
      }
    }
    k.bake(bridge);
    const cranes = [];
    for (const [x, z, h] of [
      [-2.18, 1.2, 3.9],
      [2.11, -0.75, 4.5],
      [-0.99, -2.2, 4.13],
    ]) {
      const arm = group(scene, x, 0, z);
      block(arm, 0xffb21c, 0, h / 2, 0, 0.084, h, 0.084);
      block(arm, 0xfabd1e, 0, h, 1, 0.095, 0.13, 3.24);
      block(arm, 0xdf5416, 0, h - 0.09, -0.4, 0.28, 0.26, 0.42);
      rod(arm, 0xffc332, [0, h, 0], [0, h + 0.53, 0], 0.038);
      rod(arm, 0xffb127, [0, h + 0.53, 0], [0, h, 2.56], 0.022);
      k.bake(arm);
      const cable = group(arm, 0, h, 1.88);
      block(cable, 0x25384a, 0, -0.5, 0, 0.023, 1, 0.023);
      block(cable, gold, 0, -1, 0, 0.31, 0.14, 0.52);
      cranes.push({ arm, cable });
    }
    const test = k.ring(scene, glow(0xff3f0b, 4), 0, 0.1, 0, 1, 0.027);
    test.rotation.x = PI / 2;
    const cars = Array.from({ length: 78 }, (_, i) => {
      const z = rand() * 16 - 8;
      return {
        c: block(
          scene,
          i % 2 ? gold : cyan,
          (i % 2 ? 1 : -1) * (0.882 + (i % 3) * 1.3),
          0.079,
          z,
          0.063,
          0.053,
          0.18,
        ),
        z,
      };
    });
    const source = gfx.target({}),
      city = gfx.target({});
    const glass = gfx.pass(
      `
   uniform sampler2D pane,city;
   uniform float t;
   float sq(float x){return x*x;}
   void main(){
     vec2 scale=vec2(uRes.x/uRes.y,1.);
     float zoom=smoothstep(.84,2.19,t)*(1.-smoothstep(6.67,7.58,t));
     float y=.62-.52*(1.-sq(1.-smoothstep(.22,1.41,t)));
     float fall=sq(smoothstep(7.36,7.94,t));
     float hit=smoothstep(7.91,8.48,t);
     vec2 pos=vec2(.064-.049*zoom,y-.092*zoom-.332*fall);
     vec2 p=(vUv-.5)*scale-pos;
     float rad=.043+.376*zoom+.053*hit;
     vec2 m=p/rad;
     m.y*=1.04-.16*fall+.25*hit;
     m.x*=1.+.116*m.y*(1.-hit);
     float r=length(m);
     vec3 wall=texture(pane,vUv).rgb;
     vec3 sky=wall;
     float shadow=exp(-3.9*sq(r-.88));
     sky*=1.-.36*zoom-.18*shadow;
     float h=sqrt(max(0.,1.-r*r));
     vec2 normal=m/scale;
     vec2 walk=.5+normal*(.397+.12*(1.-h));
     vec3 scene=texture(city,walk).rgb;
     scene.r=texture(city,walk+normal*.006).r;
     scene.b=texture(city,walk-normal*.008).b;
     vec3 base=texture(pane,.5+pos/scale-normal*(.038+.19*h)).rgb;
     float memory=zoom*smoothstep(1.16,1.83,t);
     vec3 lens=mix(base*.72+vec3(.01,.064,.123),scene,memory);
     float fresnel=pow(1.-h,2.2);
     lens=mix(lens,vec3(.031,.13,.19),.72*fresnel);
     lens+=vec3(.98,.99,1.)*exp(-sq((r-.975)*80.))*.79;
     lens+=vec3(.27,.68,.98)*exp(-sq((r-.9)*33.))*(.15+max(0.,-m.y)*.67);
     float arc=exp(-sq((r-.83)*15.))*smoothstep(.96,1.36,m.y-m.x);
     lens+=vec3(.93,.99,1.)*(arc*.88+1.35*exp(-sq((m.x+.42)*14.)-sq((m.y-.65)*21.)));
     lens+=vec3(.82,.91,1.)*exp(-sq((m.x+.57)*9.)-sq((m.y-.47)*11.))*.42;
     lens+=.16*smoothstep(.3,.98,r)*base;
     sky=mix(sky,lens,1.-smoothstep(.984,1.,r));
     if(t>=7.91){
       float spread=1.-sq(1.-smoothstep(7.91,8.82,t));
       float ring=length(p)-.054-.3*spread;
       sky+=vec3(.47,.82,1.)*exp(-sq(ring*162.))*(1.-spread);
       for(int i=0;i<16;i++){
          float f=float(i);
          vec2 d=p-vec2(cos(f*2.4),sin(f*2.4))*(.05+(.156+.09*sin(f*53.))*spread);
          d.y+=sq(spread)*.126;
          float bead=length(d)/(.003+.006*sq(cos(f*26.)));
          sky+=vec3(.4,.58,.72)*(1.-smoothstep(.48,1.,bead))*(1.-.8*spread);
       }
     }
     o=vec4(mix(wall,sky,1.-smoothstep(8.23,8.95,t)),1.);
   }`,
      { pane: source.texture, city: city.texture, t: 0 },
    );
    gfx.owner = owner;
    return (out, t) => {
      const f = fade(1.49, 2.73, t);
      const redesign = fade(4.01, 4.79, t);
      const sweep = fade(3.4, 4.75, t);
      test.scale.setScalar(0.03 + sweep * 9);
      test.visible = sweep > 0 && sweep < 1;
      river.position.y = -0.065 + sin(sweep * PI) * 0.38;
      bridge.scale.y = 0.01 + 0.99 * f + 0.55 * redesign;
      for (const { b, h, z, j, d, s } of blocks) {
        const rise = fade(1.6 + d * 0.094 + s * 0.1, 2.67 + d * 0.11, t);
        const discard = fade(3.6 + d * 0.094, 4.02 + d * 0.11, t);
        const raise = fade(4.2 + d * 0.086, 5.37 + d * 0.109, t);
        b.scale.y =
          0.008 + rise * (1 - discard) + raise * (0.3 + 1.41 * s + (j === 0 && z < -0.3 ? 0.59 : 0));
        b.visible = b.scale.y > 0.02;
        b.rotation.y = 0.7 * discard * (1 - raise);
      }
      cranes.forEach(({ arm, cable }, i) => {
        arm.rotation.y = 1.4 + i + 1.73 * t;
        arm.scale.y = 0.005 + fade(1.45, 2.24, t) * (1 - fade(5.15, 6.46, t));
        cable.scale.y = 0.15 + (1 + sin(6 * t + i)) * 0.75;
      });
      cars.forEach(({ c, z }, i) => {
        c.visible = t >= 2.74;
        c.position.z = ((z + 8 + 4 * t * (i % 2 ? 1 : -1) + 48) % 16) - 8;
      });
      const orbit = 0.66 * cos((t - 1.5) * 0.74);
      camera(
        9.95 * sin(orbit),
        7.9 - f * 2.96 + 1.23 * redesign,
        10.8 * cos(orbit),
        0,
        1.05 + f * 0.76,
        0,
        42 - 4 * f,
      );
      gfx.copy(out, source);
      draw(city, t, { bloom: 0.36, exposure: 1.37, grain: 0.008, vignette: 0.04 });
      glass.u.t.value = t;
      glass.render(out);
    };
  }
  L.timeDrop = (ctx, out, t) => {
    if (t < 0.2 || t > 8.96) return;
    ctx.cityInRain ??= metropolis(ctx);
    ctx.cityInRain(out, t);
  };
})(window.LBS);

// These transient coordinates come only from pointer movement over the stage.
((L) => {
  const { ease } = L.math;
  let u = 0,
    v = 0,
    x = 0,
    y = 0,
    last = 0,
    previous = 0,
    animating = false;
  function schedule() {
    animating = false;
    if (performance.now() - last < 1250 && L.tracking) {
      L.redraw?.();
      animating = true;
      requestAnimationFrame(schedule);
    }
  }
  L.watchPointer = (stage) => {
    const look = (e) => {
      if (!L.tracking) return;
      const b = stage.getBoundingClientRect();
      u = Math.min(1, Math.max(-1, ((e.clientX - b.left) * 2) / b.width - 1));
      v = Math.min(1, Math.max(-1, 1 - ((e.clientY - b.top) * 2) / b.height));
      last = performance.now();
      if (!animating) schedule();
    };
    stage.addEventListener('pointermove', look, { passive: true });
    stage.addEventListener('pointerdown', look, { passive: true });
    stage.addEventListener('pointerleave', () => {
      last = Math.min(last, performance.now() - 290);
    });
  };
  L.gaze = () => {
    const now = performance.now();
    if (!L.tracking || L.renderingClip) {
      u = v = x = y = 0;
      last = 0;
      return [0, 0];
    }
    const follow = 1 - ease((now - last - 290) / 480);
    const gain = 1 - Math.exp(-Math.max(0, now - previous) / 58);
    previous = now;
    x += (u * follow - x) * gain;
    y += (v * follow - y) * gain;
    return [x, y];
  };
})(window.LBS);
