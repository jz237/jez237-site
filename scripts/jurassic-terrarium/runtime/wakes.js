// Foam and wakes round legs in the water.
//
// Wherever a leg of a wading, soaking or swimming animal goes through the water surface:
//   - a collar of churned foam hugs the leg at the waterline, frothier while the leg moves;
//   - as the leg moves through the water it leaves foam behind it, patches of bubbles that spread out
//     and break up over a few seconds: the animal's wake, a V of foam behind a walking animal;
//   - and each stride rings the water (Weatherglass's own ripples) where the leg goes in.
// One instanced mesh of flat quads lying on the water, drawn after the water.
import {
  InstancedMesh,
  PlaneGeometry,
  ShaderMaterial,
  InstancedBufferAttribute,
  DynamicDrawUsage,
  Matrix4,
  Quaternion,
  Vector3,
} from 'three';
import { guardMaterial } from './safety.js';

const VS = `
attribute vec4 aFoam; // x: kind (0 collar, 1 wake), y: age 0..1 (patch) or 4 + current angle (river collar), z: seed, w: strength
varying vec2 vUv;
varying vec4 vFoam;
varying vec3 vGround;
void main() {
  vUv = uv * 2.0 - 1.0;
  vFoam = aFoam;
  vGround=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(vGround,1.);
}`;

const FS = `
uniform float uTime;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uLightDir;
uniform float uNight;
uniform sampler2D uTerrainTex;
uniform vec2 uFieldMin;
uniform vec2 uFieldSize;
varying vec3 vGround;
varying vec2 vUv;
varying vec4 vFoam;
float fH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(fH(i), fH(i + vec2(1, 0)), f.x), mix(fH(i + vec2(0, 1)), fH(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  float a = atan(vUv.y, vUv.x), s = vFoam.z * 37.0, age = vFoam.y;
  // bubbles: two scales of cells, drifting
  float n = fN(vUv * 5.0 + s + uTime * 0.35) * 0.6 + fN(vUv * 13.0 - s - uTime * 0.6) * 0.4;
  float f, shade=0.;
  float lace=fN(vUv*29.+s*.72+uTime*.65+n*1.4);
  r=clamp(r+.113*(n-.5)+.061*(lace-.5),0.,1.);
  if (vFoam.x < 0.5) {
    // Pile water up against the upstream side of the leg, then let
    // the crest trail away on either side. A lake has no fixed bow.
    float river = step(0.5, age);
    float downstream = cos(a - (age - 4.)) * river;
    float front = 1. - smoothstep(.0,.75,downstream);
    float churn=fN(vUv*4.8 - vec2(cos(age-4.),sin(age-4.))*uTime*.97 + s);
    float edge = r - .487 - .102*max(0.,downstream) - .073*(churn-.5);
    float sheen = 1. - smoothstep(.008,.076,abs(edge));
    float froth = (1.-smoothstep(.016,.20,abs(edge))) * smoothstep(.39,.71,.62*churn+.47*n);
    float breakUp = (.19+.78*front) * (.57+.66*churn) * (.41+.66*river);
    f = max(.86*sheen, .71*froth) * breakUp;
    shade = (1. - smoothstep(-.19,-.008,edge)) * smoothstep(.12,.31,r) * .41;
    float wave = abs(edge-.29-.088*sin(uTime*2.+s+n*4.));
    f += (1.-smoothstep(.0,.039,wave)) * smoothstep(.41,.68,n) * .39 * front;
    f *= 1.-smoothstep(.88,.995,r);
  } else {
    // a wake patch: bubbles breaking up as it spreads, thinning from the middle out, with a fading rim
    float body = (1.0 - smoothstep(0.25, 1.0, r)) * smoothstep(0.42 + 0.4 * age, 0.72 + 0.2 * age, n);
    float rim=(1.-smoothstep(.019,.133,abs(r-.76)))*smoothstep(.39,.68,n)*.55;
    f = max(body, rim) * pow(1.0 - age, 1.4);
  }
  float ground=texture2D(uTerrainTex,clamp((vGround.xz-uFieldMin)/uFieldSize,0.,1.)).x;
  float alpha = max(shade, f*(.37+.87*lace))*smoothstep(.004,.029,vGround.y-ground)*vFoam.w;
  if (alpha < 0.01) discard;
  // lit as a white, rough surface lying flat: the sun (Lambert) and the sky
  vec3 col = 0.68 * (uLightColor * max(uLightDir.y, 0.0) / 3.14159 + uSkyColor * 0.3) + vec3(0.01);
  col *= 1. - .88 * shade / (f+shade);
  gl_FragColor = vec4(col * (0.9 + 0.2 * n), clamp(alpha, 0.0, 0.92));
}`;

const _a = new Vector3(),
  _b = new Vector3(),
  _c = new Vector3(),
  _p = new Vector3(),
  _sole = new Vector3(),
  _paw = new Vector3(),
  _pose = new Quaternion(),
  _M = new Matrix4();

export class Wakes {
  constructor(mod) {
    this.mod = mod;
    this.current = {};
    this.ctx = mod.ctx;
    const tier = this.ctx.quality?.tier ?? 1;
    this.N = tier === 0 ? 48 : 160;
    this.wakeOn = true;
    const g = new PlaneGeometry(1, 1);
    g.rotateX(-Math.PI / 2);
    this.attr = new InstancedBufferAttribute(new Float32Array(this.N * 4), 4);
    this.attr.setUsage(DynamicDrawUsage);
    g.setAttribute('aFoam', this.attr);
    const U = this.ctx.uniforms;
    const m = new ShaderMaterial({
      uniforms: {
        uTerrainTex: U.uTerrainTex,
        uFieldMin: U.uFieldMin,
        uFieldSize: U.uFieldSize,
        uTime: U.uTime,
        uLightColor: U.uLightColor,
        uSkyColor: U.uSkyColor,
        uLightDir: U.uLightDir,
        uNight: U.uNight,
      },
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    guardMaterial(m);
    this.im = new InstancedMesh(g, m, this.N);
    this.im.name = 'water-foam';
    this.im.frustumCulled = false;
    this.im.renderOrder = 1.08; // after the water
    this.im.userData.noReflect = true;
    this.im.count = 0;
    this.ctx.scene.add(this.im);
    this.patches = []; // wake patches: {x, y, z, r0, age, life, seed, k}
    this.legState = new WeakMap(); // per leg: where it last went through, and when it last rang the water
  }

  // Trace from the pad through the ankle and up the leg. A sauropod's
  // wrist can be dry while most of its foot is already in the stream.
  crossing(L, ratio = 1) {
    const M = this.mod;
    L.contact.getWorldPosition(_sole);
    if (L.pad) {
      L.contact.getWorldQuaternion(_pose).multiply(L.pad.inverse);
      _paw
        .set(L.pad.x, L.pad.points[0].y - L.neutral.y, L.pad.z)
        .multiplyScalar(ratio)
        .applyQuaternion(_pose);
      _sole.add(_paw);
    }
    const sy = M.waterSurface(_sole.x, _sole.z);
    if (sy == null || _sole.y > sy) return null;
    L.c.getWorldPosition(_c);
    L.b.getWorldPosition(_b);
    L.a.getWorldPosition(_a);
    let lo = _sole;
    for (const hi of [_c, _b, _a]) {
      if (hi.y >= sy) {
        let level = sy;
        for (let i = 0; i < 2; i++) {
          const t = Math.max(0, Math.min(1, (level - lo.y) / Math.max(1e-6, hi.y - lo.y)));
          _p.lerpVectors(lo, hi, t);
          const h = M.waterSurface(_p.x, _p.z);
          if (h == null || Math.abs(h - level) > 0.084) return null;
          _p.y = level = h;
        }
        return _p;
      }
      lo = hi;
    }
    return null;
  }

  // Capture a short-lived piece of aerated water. On a stream it is
  // carried by the local tangent. On the lake it keeps only the momentum
  // the leg or beak imparted, which dissipates over a few body lengths.
  pulse(x, y, z, r, k, dx = 0, dz = 0) {
    if (this.patches.length >= this.N - 24 || y == null) return;
    const W = this.ctx.modules.water;
    if (!W) return;
    const stream = W.jtChannel?.(x, z, this.current);
    if (stream == null ? W.iceAt(x, z) > 0.5 : W.riverFreeze > 0.63) return;
    const speed = stream == null ? 0 : (0.079 + 0.11 * Math.min(1, this.current.grade)) * Math.min(2, W.flow);
    const vx = stream == null ? 0 : speed * this.current.x,
      vz = stream == null ? 0 : speed * this.current.z;
    this.patches.push({
      x,
      y,
      z,
      vx,
      vz,
      px: dx * 0.24,
      pz: dz * 0.24,
      r0: r,
      k,
      life: 1.38 + Math.random() * 0.98,
      seed: Math.random(),
      age: 0,
    });
  }

  update(dt) {
    if (dt <= 0) return;
    const W = this.ctx.modules.water,
      A = this.attr.array;
    let n = 0;
    const put = (x, y, z, r, kind, age, seed, k) => {
      if (n >= this.N) return;
      _M.makeScale(r * 2, 1, r * 2).setPosition(x, y + 0.0025, z);
      if (y > W.level + 0.005 && W.jtChannel?.(x, z, this.current) != null) {
        const { grade, x: dx, z: dz, edge } = this.current;
        // Foamy rings lie in the tangent plane. Whitewater takes over
        // at a steep crest instead of hanging a flat ring in mid-air.
        if (grade > 0.75) return;
        if (!kind) {
          // The plane's positive V axis points towards negative Z.
          age = 4 + Math.atan2(-dz, dx);
          k = Math.min(0.97, k + 0.37 * Math.min(1, W.flow));
        }
        _M.elements[1] = -2 * r * grade * dx;
        _M.elements[9] = -2 * r * grade * dz;
        k *= Math.min(1, (0.75 - grade) * 2.1) * Math.min(1, (1 - edge) * 3.1);
      }
      this.im.setMatrixAt(n, _M);
      A[n * 4] = kind;
      A[n * 4 + 1] = age;
      A[n * 4 + 2] = seed;
      A[n * 4 + 3] = k;
      n++;
    };
    // the wake patches spread and fade
    for (let i = this.patches.length - 1; i >= 0; i--) {
      const p = this.patches[i];
      p.age += dt / p.life;
      p.x += dt * (p.vx + p.px);
      p.z += dt * (p.vz + p.pz);
      p.px *= Math.exp(-dt * 2.42);
      p.pz *= Math.exp(-dt * 2.42);
      const sy = this.mod.waterSurface(p.x, p.z);
      if (p.age >= 1 || sy == null || Math.abs(sy - p.y) > 0.051) {
        this.patches.splice(i, 1);
        continue;
      }
      p.y = sy;
      if (sy > W.level + 0.005 && W.jtChannel?.(p.x, p.z, this.current) != null) {
        const speed = (0.079 + 0.11 * Math.min(1, this.current.grade)) * Math.min(2, W.flow);
        p.vx = speed * this.current.x;
        p.vz = speed * this.current.z;
      } else {
        p.vx *= Math.exp(-dt * 2.8);
        p.vz *= Math.exp(-dt * 2.8);
      }
    }
    for (const d of this.mod.walkers || []) {
      if (!d.feet?.legs?.length || !d.root.visible) continue;
      // A large animal's front foot can reach the bank while the body
      // is still over completely dry ground.
      const ratio = d.model.scale.x / d.feet.birthScale;
      for (const L of d.feet.legs) {
        const legR = Math.max(0.006, L.pad ? L.pad.width * ratio * 0.64 : d.height * 0.085);
        const p = this.crossing(L, ratio);
        let st = this.legState.get(L);
        if (!p || (p.y <= W.level + 0.005 ? W.iceAt(p.x, p.z) > 0.5 : W.riverFreeze > 0.63)) {
          if (st) {
            st.x = null;
            st.dist = 0;
          }
          continue;
        }
        if (!st) this.legState.set(L, (st = { x: null, z: 0, ring: Math.random() }));
        const moved = st.x == null ? 0 : Math.hypot(p.x - st.x, p.z - st.z);
        const speed = Math.min(1.42, moved / Math.max(dt, 1e-3));
        // the collar, frothier while the leg moves
        put(
          p.x,
          p.y,
          p.z,
          legR * (2.12 + Math.min(0.62, speed * 3.8)),
          0,
          0,
          (L.c.id % 97) / 97,
          Math.min(0.92, 0.345 + speed * 2.9),
        );
        // Split a few flecks off the sides of a stationary leg. The stream
        // carries them downstream even when the animal isn't walking.
        if (
          this.wakeOn &&
          p.y > W.level + 0.005 &&
          speed < 0.044 &&
          W.flow > 0.32 &&
          dt > 0 &&
          W.jtChannel?.(p.x, p.z, this.current) != null
        ) {
          const { grade, x, z, edge } = this.current;
          if (grade < 0.58 && edge < 0.79 && (st.fleck = (st.fleck ?? 0.31 + (L.c.id % 11) * 0.086) - dt) <= 0) {
            const phase = Math.sin(this.mod.clock * 2.7 + L.c.id);
            st.fleck = (1.26 + 0.48 * phase) / Math.min(1.4, W.flow);
            const side = Math.sign(phase) * legR * 0.94;
            const u = p.x + x * legR * 0.55 + z * side;
            const v = p.z + z * legR * 0.55 - x * side;
            this.pulse(u, this.mod.waterSurface(u, v), v, legR * 0.61, 0.41, 0.037 * x, 0.037 * z);
          }
        }
        // foam left behind as it moves
        if (this.wakeOn && st.x != null && (st.dist = (st.dist || 0) + moved) > legR * 0.9) {
          st.dist = 0;
          const inv = Math.min(1 / Math.max(dt, 0.001), 1.2 / Math.max(0.001, moved));
          if (moved < 0.19)
            this.pulse(
              st.x,
              p.y,
              st.z,
              legR * 1.37,
              Math.min(0.97, 0.43 + speed * 1.83),
              (p.x - st.x) * inv,
              (p.z - st.z) * inv,
            );
        }
        // the water rings where the leg goes in: with each stride, and now and then while it stands
        st.ring -= dt;
        if (st.ring <= 0 && W?.ripple) {
          st.ring = speed > 0.02 ? 0.45 + Math.random() * 0.3 : 1.8 + Math.random() * 2;
          W.ripple(p.x, p.z, Math.min(0.08, legR * 1.4), speed > 0.02 ? 0.5 : 0.2);
        }
        st.x = p.x;
        st.z = p.z;
      }
    }
    for (const p of this.patches) put(p.x, p.y, p.z, p.r0 * (1 + 1.97 * Math.sqrt(p.age)), 1, p.age, p.seed, p.k);
    this.im.count = n;
    if (n) {
      this.im.instanceMatrix.needsUpdate = true;
      this.attr.needsUpdate = true;
    }
  }
}
