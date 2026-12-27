// The comet, as an old atlas would have cut it: a burning stone in a crown of points, and a long tail of combed hair,
// gold at the root and vermilion at the tips, shedding sparks and torn paper. It is worked out afresh from the state each
// frame, so a scrubbed or replayed bar shows it exactly where it was.
//
//   const comet = createComet(stage, fx); scene.add(comet.object3d);
//   comet.sync(state, alpha, dt);  comet.clear();
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, fbm, gridLine, seeded } from './noise.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, vec4, float, uniform, attribute, mix, smoothstep, clamp, max, dot, cross, length, normalize, sin, cos, exp, fract, pow, positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, color, varying } = TSL;
const TAU = Math.PI * 2, HEIGHT = 4.2, V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Stone, sixteen gilt points (long and short by turns) and two graduated hoops. tag: 0 stone, 1 gilt, 2 hoop. */
function headGeometry(d) {
  const G = [], rnd = seeded('a hairy star'), up = V(0, 1, 0), mark = (g, k) => {
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    g.deleteAttribute('uv');
    g.setAttribute('tag', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1));
    return g;
  };
  const rock = new THREE.IcosahedronGeometry(1, Math.round(5 * d) + 1), p = rock.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .09 * Math.sin(x * 5.1 + 1) * Math.sin(y * 4.3) + .07 * Math.sin(z * 6.7 + x * 3);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  rock.computeVertexNormals(); G.push(mark(rock, 0));
  for (let i = 0; i < 18; i++) {
    const y = 1 - (i + .5) / 9, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, dir = V(Math.cos(a) * r, y, Math.sin(a) * r), L = i % 2 ? 1.0 : 1.75 + rnd() * .5, g = new THREE.ConeGeometry(i % 2 ? .16 : .2, L, 4, 1).toNonIndexed();
    g.computeVertexNormals(); g.translate(0, L / 2 + .86, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir)); G.push(mark(g, 1));
  }
  for (const [R, rx, rz] of [[1.62, 1.2, .3], [1.86, .5, 1.1]]) {
    const g = new THREE.TorusGeometry(R, .05, 5, Math.round(60 * d) + 12); g.rotateX(rx); g.rotateZ(rz); G.push(mark(g, 2));
  }
  return THREE.mergeGeometries(G, false);
}

export function createComet(stage, fx) {
  const group = new THREE.Group(), low = stage.quality === 'low', time = stage.env.timeUniform;
  group.name = 'comet'; group.visible = false;
  // rush: 0 while it waits, 1 while it is crossing.
  const U = { at: uniform(V(0, 0, 0)), dir: uniform(new THREE.Vector2(1, 0)), size: uniform(1), on: uniform(0), tail: uniform(50), rush: uniform(0) };

  // ---- the head ----
  const hm = new THREE.NodeMaterial(); hm.name = 'comet'; hm.side = THREE.DoubleSide;
  const vN = varying(vec3(0), 'vCometN'), vP = varying(vec3(0), 'vCometP'), vW = varying(vec3(0), 'vCometW'), vT = varying(float(0), 'vCometT');
  hm.vertexNode = Fn(() => { // it rolls along its road, and the hoops turn against it
    const k = attribute('tag', 'float'), spin = time.mul(k.greaterThan(1.5).select(float(-.9), float(1.5))), c = cos(spin), s = sin(spin), d = U.dir, turn = v => {
      const y = v.y.mul(c).sub(v.z.mul(s)), z = v.y.mul(s).add(v.z.mul(c));
      return vec3(d.x.mul(v.x).sub(d.y.mul(z)), y, d.y.mul(v.x).add(d.x.mul(z)));
    };
    const w = turn(positionGeometry).mul(U.size).add(U.at); vN.assign(turn(attribute('normal', 'vec3'))); vP.assign(positionGeometry); vW.assign(w); vT.assign(k); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(w, 1))); })();
  hm.fragmentNode = Fn(() => {
    const E = normalize(cameraPosition.sub(vW)), N = normalize(vN).toVar(), p = vP;
    N.assign(N.mul(dot(N, E).sign()));
    const n = noise4(p.mul(2.3)).toVar(), nl = max(dot(N, normalize(vec3(-.7, .62, .34))), 0), rim = pow(max(dot(N, E), 0).oneMinus(), 2.5);
    const seam = smoothstep(.11, .0, n.r.add(fbm(p.mul(5), 3).mul(.25)).abs()), stone = mix(color('#17131c'), color('#5a4038'), nl.mul(.9).add(n.g.mul(.3))).mul(gridLine(p.x.add(p.y).add(n.g.mul(.4)).mul(8), 1).mul(.55).oneMinus()).add(mix(color('#ff5a1e'), color('#ffd98a'), seam).mul(seam).mul(1.6)).add(color('#ff8a3c').mul(rim).mul(.9));
    const gilt = mix(color('#a4591c'), color('#ffd27a'), nl.mul(.9).add(.15)).mul(gridLine(length(p).mul(9), 1).mul(.4).oneMinus()).add(color('#ffcf73').mul(smoothstep(1.2, .8, length(p)).mul(1.2).add(rim.mul(.4)))), tick = gridLine(p.x.mul(5).add(p.z.mul(5)), 1).mul(.5).oneMinus();
    return vec4(mix(stone, gilt.mul(vT.greaterThan(1.5).select(tick, float(1))), smoothstep(.4, .6, vT)).mul(U.on.mul(.9).add(.1)), 1); })();
  const head = new THREE.Mesh(headGeometry(low ? .5 : 1), hm); head.frustumCulled = false;
  head.name = 'comet head'; group.add(head);

  // ---- the tail: strands that leave the crown, spread, and wave. Each is one strip that always turns its flat to you ----
  const SEG = low ? 26 : 56, MANY = { low: 16, medium: 26, high: 38, ultra: 52 }[stage.quality] || 38, rnd = seeded('combed'), g = new THREE.InstancedBufferGeometry(), pos = [], idx = [], S = new Float32Array(MANY * 4), D = new Float32Array(MANY * 2);
  for (let i = 0; i <= SEG; i++) {
    pos.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i < SEG) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  for (let i = 0; i < MANY; i++) {
    const broad = i < 5; S[i * 4] = i / MANY * TAU * 3.4 + rnd() * .5;
    S[i * 4 + 1] = broad ? .35 + .2 * i : .25 + rnd() * .85;
    S[i * 4 + 2] = broad ? .95 : .45 + rnd() * .6; S[i * 4 + 3] = broad ? 1.7 : .16 + rnd() * .3;
    D[i * 2] = rnd(); D[i * 2 + 1] = broad ? 1 : 0;
  }
  // strand: angle round the axis, how far it stands off, length, half width. lot: chance, broad
  g.setAttribute('strand', new THREE.InstancedBufferAttribute(S, 4));
  g.setAttribute('lot', new THREE.InstancedBufferAttribute(D, 2)); g.instanceCount = MANY;
  const tm = new THREE.NodeMaterial(); tm.name = 'comet hair'; tm.transparent = true;
  tm.depthWrite = false; tm.side = THREE.DoubleSide; tm.blending = THREE.AdditiveBlending;
  const vH = varying(vec4(0), 'vHair');
  tm.vertexNode = Fn(() => {
    const a = attribute('strand', 'vec4'), l = attribute('lot', 'vec2'), u = positionGeometry.x, back = vec3(U.dir.x.negate(), 0, U.dir.y.negate()), across = vec3(U.dir.y.negate(), 0, U.dir.x);
    const at = u => {
      const far = u.mul(a.z), spread = U.size.mul(.55).add(pow(far, .8).mul(a.y).mul(8.5)), wave = sin(far.mul(9).sub(time.mul(3.4)).add(l.x.mul(20))).mul(far).mul(2.1).add(sin(far.mul(21).sub(time.mul(6)).add(l.x.mul(9))).mul(far).mul(.7)), an = a.x.add(far.mul(.5));
      return U.at.add(back.mul(far.mul(U.tail).add(U.size.mul(.5)))).add(across.mul(cos(an).mul(spread).add(wave))).add(vec3(0, 1, 0).mul(sin(an).mul(spread).mul(.42).add(wave.mul(.25))));
    };
    const c = at(u).toVar(), t = normalize(at(u.add(.02)).sub(c)), side = normalize(cross(t, normalize(cameraPosition.sub(c)))), w = a.w.mul(u.mul(l.y.mul(2.2).add(.8)).add(.35)).mul(u.mul(u).oneMinus());
    vH.assign(vec4(u, positionGeometry.y, l.x, l.y));
    return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(c.add(side.mul(positionGeometry.y).mul(w)), 1))); })();
  tm.fragmentNode = Fn(() => {
    const u = vH.x, v = vH.y, broad = vH.w, cut = exp(v.mul(v).mul(-3)), run = u.mul(U.tail), n = noise4(vec3(run.mul(.16).add(time.mul(2.6)), v.mul(1.2), vH.z.mul(30))).toVar();
    // thin strands are single strokes of the graver; the broad ones are only hatched
    const dash = smoothstep(.2, .3, fract(run.mul(.22).add(time.mul(1.7)).add(vH.z.mul(7)))).mul(smoothstep(1, .9, fract(run.mul(.22).add(time.mul(1.7)).add(vH.z.mul(7))))), hatch = gridLine(v.mul(3.2).add(n.r.mul(.5)), 1).mul(.7).add(.12);
    const col = mix(mix(color('#ffe9b4'), color('#ffab3d'), smoothstep(0, .22, u)), mix(color('#e2482a'), color('#8c7fb4'), smoothstep(.6, 1, u)), smoothstep(.2, .8, u));
    return vec4(col.mul(mix(cut.mul(dash.mul(.75).add(.25)).mul(1.15), hatch.mul(cut).mul(.42), broad)).mul(u.oneMinus().pow(1.15)).mul(n.g.mul(.5).add(.9)).mul(smoothstep(0, .02, u)).mul(U.on), 1); })();
  const hair = new THREE.Mesh(g, tm); hair.frustumCulled = false; hair.renderOrder = 8.6;
  hair.name = 'comet hair'; group.add(hair);

  // A soft light round the head, so that it is seen before it is recognised.
  const lg = new THREE.PlaneGeometry(2, 2), lm = new THREE.NodeMaterial(); lm.name = 'comet light';
  lm.transparent = true; lm.depthWrite = false; lm.blending = THREE.AdditiveBlending;
  const vL = varying(vec2(0), 'vCometL');
  lm.vertexNode = Fn(() => {
    const c = cameraViewMatrix.mul(vec4(U.at, 1)); vL.assign(positionGeometry.xy);
    return cameraProjectionMatrix.mul(vec4(c.xy.add(positionGeometry.xy.mul(U.size).mul(5.4)), c.z.add(U.size.mul(.5)), 1));
  })();
  lm.fragmentNode = Fn(() => {
    const r = length(vL), an = TSL.atan(vL.y, vL.x), ray = pow(cos(an.mul(8).add(time.mul(.4))).abs(), 24).mul(.5).add(pow(cos(an.mul(4).add(.3)).abs(), 40));
    return vec4(mix(color('#ff7a2a'), color('#ffe6b0'), exp(r.mul(-6))).mul(exp(r.mul(-4.6)).mul(.75).add(ray.mul(exp(r.mul(-4))).mul(.5))).mul(smoothstep(1, .6, r)).mul(U.on), 1);
  })();
  const light = new THREE.Mesh(lg, lm); light.frustumCulled = false; light.renderOrder = 8.7;
  light.name = 'comet light'; group.add(light);

  let seen = 0, owe = 0, shed = 0, stir = 0, was = -1;
  const comet = {
    object3d: group,
    /** Where it is now: 0 out of sight, else how near and bright. Read x, z after sync. */
    x: 0, z: 0, get presence() { return seen; },
    sync(s, a, dt, { playing = false, live = true, calm = 1 } = {}) {
      const c = s.comet; let want = 0, f = 0, rush = 0;
      if (c) {
        const ahead = c.bar - s.bar, t = s.barTick + (playing ? a : 0);
        if (c.bar !== was) { was = c.bar; seen = Math.min(seen, .15); }
        // Two bars off it is only a rumour; one bar off it hangs beyond the rim; in its own bar it stands at the edge, waiting for its beat.
        if (ahead === 1) { f = -.2; want = .45; } else if (ahead === 0) {
          f = (t - c.bt0) / (c.bt1 - c.bt0);
          if (!playing && s.phase === 'plan') f = Math.min(f, -.02);
          f = Math.max(f, -.02 - .04 * Math.min(1, Math.max(0, -f)));
          want = f > 1 ? Math.max(0, 1 - (f - 1) / .15) : 1; rush = f > 0 && f < 1.1 ? 1 : 0;
        }
        const dx = c.x1 - c.x0, dz = c.z1 - c.z0, L = Math.hypot(dx, dz) || 1;
        comet.x = c.x0 + dx * f; comet.z = c.z0 + dz * f; U.dir.value.set(dx / L, dz / L);
      }
      seen += (want - seen) * (1 - Math.exp(-dt * (want < seen ? 9 : 3))); if (!live) seen = want;
      group.visible = seen > .01; if (!group.visible) return;
      const k = .55 + .45 * seen; U.on.value = seen; U.size.value = (c?.r || 4.5) * .62 * k;
      U.rush.value += (rush - U.rush.value) * (1 - Math.exp(-dt * 6));
      U.tail.value = (34 + 36 * U.rush.value) * k;
      U.at.value.set(comet.x, HEIGHT + Math.sin(s.tick * .02) * .4 * calm, comet.z);
      if (!rush || !live || !(dt > 0)) return;
      // What it sheds: sparks that hang, paper torn from the page, and a shiver in the dust all along the road.
      const vx = U.dir.value.x, vz = U.dir.value.y, R = Math.random;
      owe = Math.min(24, owe + dt * 150 * (low ? .5 : 1) * calm);
      while (owe >= 1) {
        owe--; const q = (R() - .5) * 5, b = R() * 5;
        fx.spark(comet.x - vx * b - vz * q, HEIGHT + (R() - .5) * 4, comet.z - vz * b + vx * q, vx * (4 + R() * 16) - vz * q * 2, (R() - .4) * 5, vz * (4 + R() * 16) + vx * q * 2, .8 + R() * 1.5, .2 + R() * .24, HOT[R() < .28 ? 1 : 0]);
      }
      shed += dt * 16 * calm;
      while (shed >= 1) {
        shed--;
        fx.scrap(comet.x - vx * 3, HEIGHT + R() * 2, comet.z - vz * 3, vx * 12 + (R() - .5) * 12, 1 + R() * 5, vz * 12 + (R() - .5) * 12, 1.1 + R(), .26 + R() * .3);
      }
      // Small and seldom: these share the ink with real rings, and must never look like one or crowd one out.
      if ((stir -= dt) <= 0) { stir = .28; stage.env.shock(comet.x, comet.z, STIR); }
    },
    clear() { seen = 0; was = -1; group.visible = false; U.rush.value = 0; },
    dispose() { head.geometry.dispose(); g.dispose(); lg.dispose(); hm.dispose(); tm.dispose(); lm.dispose(); },
  };
  return comet;
}
const HOT = [{ fall: -1.2, drag: 1.3, hue: 0 }, { fall: -1.2, drag: 1.3, hue: 1 }], STIR = { power: .26, speed: 26, maxR: 8, team: 'bell', trail: .4 };
