import * as T from 'three';
import { V, X, Y, Q, H, TAU, cos, sin, clamp, mix } from './math.js';
import { Craft, LIME, INK, ONYX, WHITE, BRASS, BRONZE, GOLD, GLASS, SLATE, CABOCHON, build } from './craft.js';
import { tiles, portalFrame, astral, both, column, ticks, inGate } from './ornament.js';
import { model, exhibit } from './polytope.js';
export const orrery = V(0, 4.92, 0);
export const plateHeight = (x, z) =>
  0.14 * clamp(Math.floor((6.42 - Math.max(Math.abs(x), Math.abs(z))) / 0.386) + 1, 0, 6);
function staircasePlan(c) {
  // Exactly 70% of the four-flight well, including the mitred landings.
  // d/(d-w) is 3/2 or 3/4. With s=2.24 the squares coincide to the millimetre.
  for (let i = 0; i < 6; i++) {
    const r = 6.42 - 0.386 * i,
      y = 0.14 * (1 + i);
    c.box(0, y - 0.094, 0, r * 2, 0.188, r * 2, i === 5 ? WHITE : i % 3 === 0 ? INK : LIME, 0.012, {
      bedded: true,
      covered: i < 5 ? r - 0.428 : 0,
    });
    for (let j = 0; j < 4; j++)
      c.local(0, y, 0, j * H, () => {
        c.box(0, 0, r - 0.063, r * 2 - 0.118, 0.006, 0.014, BRASS);
        if (i < 5) for (let m = -4; m <= 4; m++) c.box(m * 1.08, 0.001, r - 0.196, 0.006, 0.003, 0.35, BRONZE);
      });
  }
  for (let j = 0; j < 4; j++)
    c.local(0, 0.846, 0, j * H, () => {
      for (const d of [3.36, 1.68]) c.box(0, 0, d, 2 * d + 0.027, 0.009, 0.036, BRASS, 0.002);
      c.rod([1.68, 0, 1.68], [3.36, 0, 3.36], 0.018, BRASS, 8);
      for (let i = -6; i <= 6; i++) c.box(i * 0.28, 0.002, 2.52, 0.012, 0.003, 1.648, BRONZE);
      c.box(0, 0, 3.211, 3.287, 0.006, 0.008, BRONZE);
      c.box(0, 0, 1.829, 3.287, 0.006, 0.008, BRONZE);
      c.drum(3.36, 0, 3.36, 0.068, 0.008, BRONZE, 0.002, 24);
      c.drum(3.36, 0.008, 3.36, 0.037, 0.004, BRASS, 0.001, 24);
    });
  astral(c, 0, 0.858, 0, 1.192, BRONZE);
  c.ring(0, 0.853, 0, 4.225, 0.008, BRONZE, 128);
  c.ring(0, 0.853, 0, 4.463, 0.008, BRONZE, 128);
  ticks(c, 0, 0.853, 0, 4.39, 192, 0.029, BRONZE);
}
export function observatory(r, g) {
  build(r, 'Chart of four flights', (c) => {
    tiles(c, -13.25, 13.25, -13.25, 13.25, 0, 2.1, 2.1, INK);
    staircasePlan(c);
    for (const gate of [g.iris, g.plinth]) {
      portalFrame(c, gate, gate === g.plinth ? WHITE : ONYX);
      inGate(c, gate, () => c.box(0, gate.height * 0.5, -0.399, gate.width, gate.height, 0.027, INK));
    }
  });
  build(r, 'The twenty-four meridians', (c) => {
    // Open lantern above a dark exedra. No texture-mapped fake vault.
    for (let i = 0; i < 24; i++) {
      const a = ((i + 0.5) * TAU) / 24;
      c.local(0, 0, 0, a, () => {
        const skip = i === 0 || i === 23 || i === 11 || i === 12;
        c.box(0, 3.04, 12.519, 3.371, 6.08, 0.608, ONYX, 0.031);
        c.box(0, 1.532, 12.101, 3.297, 3.064, 0.421, INK, 0.019);
        c.box(0, 3.11, 12.101, 3.312, 0.076, 0.45, BRONZE, 0.009);
        c.box(0, 5.98, 12.101, 3.312, 0.363, 0.45, WHITE, 0.014);
        if (!skip) {
          column(c, 0, 0, 10.163, 0.311, 8.2, i % 3 ? LIME : INK, 24);
          r.solids.push({ x: 10.16 * sin(a), z: 10.16 * cos(a), r: 0.36, h: 8 });
          c.rod([0, 3.178, 11.85], [0, 5.79, 11.85], 0.023, BRASS);
          c.orient([0, 4.568, 11.87], Q(X, -H), () => {
            c.ring(0, 0, 0, 0.659, 0.016, BRASS, 28);
            c.ring(0, 0.006, 0, 0.587, 0.009, BRASS, 28);
            c.rod([-0.639, 0, 0], [0.639, 0, 0], 0.011, BRASS);
          });
        }
        c.box(0, 8.495, 10.183, 2.749, 0.656, 0.995, LIME, 0.038);
        c.box(0, 8.858, 10.183, 2.786, 0.083, 1.21, BRASS, 0.008);
        c.box(0, 10.682, 10.183, 0.46, 3.648, 0.71, WHITE, 0.037);
        c.box(0, 12.634, 10.183, 2.749, 0.363, 1.086, ONYX, 0.023);
        c.rod([0, 6.1, 12.365], [0, 12.78, 12.365], 0.091, BRONZE);
        for (let j = 0; j < 9; j++) {
          const t = j / 9,
            u = (j + 1) / 9;
          const p = (k, s) => {
            const b = k * 1.27,
              z = 3.07 + 7.14 * cos(b);
            return [s * z * 0.1321, 12.79 + 6.232 * sin(b), z];
          };
          c.quad(p(t, -1), p(u, -1), p(u, 1), p(t, 1), i % 3 ? LIME : SLATE);
          const a = p(t, -1),
            b = p(u, -1);
          c.rod(a, b, 0.096, BRONZE, 7);
          if (j % 2 === 0) c.rod(a, p(t, 1), 0.054, BRASS, 7);
        }
      });
    }
    c.ring(0, 18.703, 0, 5.21, 0.189, BRASS, 96);
    for (const [h, d, r0] of [
      [6.91, 8.81, 0.036],
      [7.39, 9.04, 0.067],
      [7.584, 9.34, 0.028],
    ]) {
      c.ring(0, h, 0, d, r0, BRASS, 120);
    }
    for (let j = 0; j < 24; j++)
      c.local(0, 0, 0, (j * TAU) / 24, () => {
        c.rod([0, 7, 8.81], [0, 8.21, 10.051], 0.019, BRASS);
        c.rod([0, 7, 8.81], [0, 11.78, 9.36], 0.005, BRONZE, 5);
      });
  });
}
function instances(room, geo, count) {
  const m = new T.InstancedMesh(geo, room.mat, count);
  m.frustumCulled = false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.userData.cast = false;
  room.scene.add(m);
  return m;
}
function cage(r, accent) {
  const e = new Craft(),
    p = new Craft();
  // Bearings, recessed isolators and metal collets at the vertices.
  // Edges retain their real endpoints and therefore cast the same plan.
  const body = accent ? GLASS : BRASS;
  e.lathe(
    0,
    0,
    0,
    [
      [0.89, 0],
      [0.89, 0.059],
      [1.22, 0.061, BRONZE],
      [1.22, 0.073, GOLD],
      [1.29, 0.079, BRASS],
      [1.29, 0.106, BRONZE],
      [1.17, 0.109, ONYX],
      [1.17, 0.117, GOLD],
      [1.21, 0.12, BRASS],
      [1.21, 0.13, BRASS],
      [0.87, 0.134, body],
      [0.87, 0.866, BRASS],
      [1.21, 0.87, BRASS],
      [1.21, 0.88, GOLD],
      [1.17, 0.883, ONYX],
      [1.17, 0.891, BRONZE],
      [1.29, 0.894, BRASS],
      [1.29, 0.921, GOLD],
      [1.22, 0.927, BRONZE],
      [1.22, 0.939],
      [0.89, 0.941],
      [0.89, 1],
    ],
    body,
    14
  );
  p.ball(0, 0, 0, 1, 1, 1, accent ? BRASS : ONYX, 24, 16);
  p.ring(0, 0, 0, 0.986, 0.062, accent ? ONYX : BRASS, 28, 6);
  for (const s of both) {
    p.ring(0, s * 0.693, 0, 0.71, 0.046, GOLD, 24, 6);
    p.ball(0, s * 0.944, 0, 0.315, 0.122, 0.315, accent ? CABOCHON : GOLD, 14, 8);
  }
  const rods = instances(r, e.geometry(), 120),
    beads = instances(r, p.geometry(), 66);
  // A double-sided glass cell shell sharing the exact same intersection points.
  const g = new T.BufferGeometry(),
    array = new Float32Array(360 * 9);
  const attr = new T.BufferAttribute(array, 3);
  attr.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', attr);
  const shader = new T.ShaderMaterial({
    uniforms: {
      uClip: r.u.uCut,
      uClip2: r.u.uCut2,
      uEnv: r.u.uEnv,
      uLive: r.u.uLive,
      uProbe: r.u.uProbe,
      uReady: r.u.uHasEnv,
      uSun: r.u.uSun,
      opacity: { value: 1 },
      uGlass: { value: +accent },
    },
    vertexShader: `varying vec3 vP;
   void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `
   uniform vec4 uClip,uClip2;uniform float opacity,uGlass,uReady;
   uniform vec3 uSun;uniform samplerCube uEnv,uLive;uniform vec4 uProbe;
   varying vec3 vP;
   float sat(float x){return clamp(x,0.,1.);}
   void main(){
    if(dot(uClip,vec4(vP,1.))<0.||dot(uClip2,vec4(vP,1.))<0.)discard;
    vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));
    vec3 I=normalize(vP-cameraPosition);
    if(dot(N,I)>0.)N=-N;
    vec3 R=reflect(I,N),ray=refract(I,N,.703);
    float rim=pow(1.-sat(dot(-I,N)),3.72);
    vec3 env=vec3(.75,.789,.87),back=vec3(.43,.5,.53);
    if(uReady>.5){
     env=textureLod(uEnv,R,.41).rgb;
     back=textureLod(uEnv,ray,1.14).rgb;
     if(uProbe.w>.01) {
       env=mix(env,textureLod(uLive,R,.63).rgb,uProbe.w);
       back=mix(back,textureLod(uLive,ray,1.29).rgb,uProbe.w);
     }
    }
    float pole=.5+.5*dot(N,normalize(vec3(.681,.71,.326)));
    vec3 deep=mix(vec3(.028,.164,.224),vec3(.041,.213,.202),uGlass);
    vec3 light=mix(vec3(.254,.672,.722),vec3(.443,.812,.716),uGlass);
    vec3 tint=mix(deep,light,pole*pole*.857);
    tint*=.77+.491*back;
    float band=(smoothstep(.05,.19,R.y)-smoothstep(.422,.61,R.y));
    float flutes=smoothstep(.046,.184,abs(fract(atan(R.x,R.z)*3.81971863)-.5));
    vec3 col=mix(tint,env*vec3(.91,1.015,1.115),.093+.635*rim);
    float gleam=pow(sat(dot(R,uSun)),112.);
    col+=vec3(1.,.899,.766)*(.59*band*flutes+gleam*1.28);
    col+=vec3(.077,.227,.245)*rim;
    float a=mix(.096,.359,uGlass)+.415*rim+.121*band*flutes+.45*gleam;
    gl_FragColor=vec4(col,opacity*min(.943,a));}`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  });
  const faces = new T.Mesh(g, shader);
  faces.renderOrder = 71;
  faces.frustumCulled = false;
  faces.userData.cast = false;
  faces.userData.crystal = true;
  r.scene.add(faces);
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    d = V(),
    s = V();
  function set(poly, center, scale, weight) {
    const on = weight > 0.004 && scale > 0.002;
    rods.visible = beads.visible = faces.visible = on;
    if (!on) return;
    const ps = poly.p.map((v) => v.multiplyScalar(scale).add(center));
    beads.count = ps.length;
    rods.count = poly.e.length;
    const radius = (accent ? 0.034 : 0.024) * weight;
    ps.forEach((p, i) => {
      m.makeScale(radius * 2.95, radius * 2.95, radius * 2.95).setPosition(p);
      beads.setMatrixAt(i, m);
    });
    poly.e.forEach(([i, j], k) => {
      d.subVectors(ps[j], ps[i]);
      const len = d.length();
      q.setFromUnitVectors(Y, d.normalize());
      rods.setMatrixAt(k, m.compose(ps[i], q, s.set(radius, len, radius)));
    });
    let off = 0;
    for (const f of poly.faces)
      for (let i = 2; i < f.length; i++) {
        for (const j of [f[0], f[i - 1], f[i]]) {
          ps[j].toArray(array, off);
          off += 3;
        }
      }
    shader.uniforms.opacity.value = weight * (poly.faces.length > 32 ? 0.45 : 1);
    g.setDrawRange(0, off / 3);
    attr.needsUpdate = rods.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true;
  }
  return { set, rods, beads, faces };
}
export class Orrery {
  constructor(room) {
    this.r = room;
    this.whole = cage(room, false);
    this.cut = cage(room, true);
    this.last = '';
    this.body = [this.whole.rods, this.whole.beads, this.cut.rods, this.cut.beads];
    for (const obj of this.body) obj.layers.enable(7);
    room.activeGlass = [...this.body, this.whole.faces, this.cut.faces];
    this.lamp = new T.OrthographicCamera(-7, 7, 7, -7, 0.01, 25);
    this.lamp.layers.set(7);
    this.lamp.position.set(0, 19, 0);
    this.lamp.up.set(0, 0, -1);
    this.lamp.lookAt(0, 0, 0);
    this.lamp.updateMatrixWorld();
    const d = new T.DepthTexture(1280, 1280, T.UnsignedIntType);
    d.compareFunction = T.LessEqualCompare;
    d.minFilter = d.magFilter = T.LinearFilter;
    this.target = new T.WebGLRenderTarget(1280, 1280, { depthTexture: d, format: T.RedFormat });
    room.u.uGnomon.value = d;
    room.u.uGnomonVP.value.multiplyMatrices(this.lamp.projectionMatrix, this.lamp.matrixWorldInverse);
  }
  update(gl, t, manual = null) {
    const state = manual || exhibit(t),
      stamp = JSON.stringify(state);
    if (this.last === stamp) return;
    this.last = stamp;
    const b = model(state);
    // The camera remains OUTSIDE the polytope. Lift it above the lens
    // while the downward collimated light registers the nested squares.
    const center = orrery.clone().addScaledVector(Y, (state.plan || 0) * 8.72);
    const u = state.section ?? +(state.mode === 'section');
    this.whole.set(b.projected, center, state.scale, 1 - u);
    this.cut.set(b.sliced, center, state.scale * 1.19, u);
    this.info = {
      name: b.poly.name,
      mode: state.mode,
      angle: state.angle.slice(),
      slice: state.slice,
      height: b.height,
      vertices: b.poly.points.length,
      edges: b.poly.edges.length,
      section: [b.sliced.p.length, b.sliced.e.length, b.sliced.faces.length],
      alignment: state.plan || 0,
    };
    const r = this.r;
    r.scene.overrideMaterial = gl.shadowMat;
    gl.gl.setRenderTarget(this.target);
    gl.gl.render(r.scene, this.lamp);
    gl.gl.setRenderTarget(null);
    r.scene.overrideMaterial = null;
  }
}
