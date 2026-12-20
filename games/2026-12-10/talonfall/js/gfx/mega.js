// Distant megastructures (v5.5): giant silhouettes on the horizon, three to four hundred units out, hazed into the
// region's own fog colour, with lit windows and slow beacons. Each region shows two of five kinds: an orbital
// tether, arcology towers, a standing colossus, a gate arch and a row of stacks with plumes. They are seen in the
// side, chase and cockpit views and on each region's low establishing angle; overhead they stay out of frame.
import * as T from '../../vendor/three.module.min.js?v=21';
import { Kit, box, cyl, torus, sph } from './kit.js?v=21';

const KINDS = ['tether', 'arcology', 'colossus', 'arch', 'stacks'];
const hash = n => { const t = Math.sin(n * 91.7 + 13.1) * 43758.5; return t - Math.floor(t); };

export function createMega(scene, fxShared, tier) {
  const U = { uFogC: fxShared.uFogC, uHaze: { value: 0.72 }, uTime: fxShared.uTime, uShow: { value: 1 } };
  const vert = `varying vec3 vP; varying vec3 vW; varying vec3 vN;
    void main(){ vP = position; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * w; }`;
  const body = new T.ShaderMaterial({ uniforms: U, fog: false, vertexShader: vert, fragmentShader: `
    uniform vec3 uFogC; uniform float uHaze, uTime, uShow; varying vec3 vP; varying vec3 vW; varying vec3 vN;
    float h1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 15731.7); }
    void main(){
      vec3 base = mix(vec3(0.05, 0.06, 0.08), uFogC * 0.55, 0.35);
      float rim = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 2.0);
      vec3 c = base * (0.75 + 0.5 * max(vN.y, 0.0)) + uFogC * rim * 0.25;
      // window grid on the walls, a share of them lit
      vec2 g = vec2(vW.x + vW.z, vW.y) / vec2(5.0, 3.2); vec2 id = floor(g), f = fract(g);
      float pane = step(0.3, f.x) * step(f.x, 0.7) * step(0.35, f.y) * step(f.y, 0.65) * step(abs(vN.y), 0.5);
      float on = step(0.78, h1(id)) * pane;
      c += vec3(1.0, 0.72, 0.4) * on * (0.6 + 0.4 * sin(uTime * 0.3 + h1(id.yx) * 30.0)) * 0.9;
      // aerial perspective: higher parts haze more, the base sinks into the fog
      float haze = clamp(uHaze + 0.25 * (1.0 - smoothstep(-30.0, 60.0, vW.y)), 0.0, 0.97);
      gl_FragColor = vec4(mix(c, uFogC, haze), uShow);
    }` });
  const beacon = new T.ShaderMaterial({ uniforms: U, fog: false, vertexShader: vert, fragmentShader: `
    uniform vec3 uFogC; uniform float uHaze, uTime; varying vec3 vW;
    void main(){
      float blink = 0.35 + 0.65 * step(0.5, fract(uTime * 0.5 + vW.y * 0.013));
      gl_FragColor = vec4(mix(vec3(2.6, 0.5, 0.25) * blink, uFogC, uHaze * 0.45), 1.0);
    }` });
  const glowM = new T.ShaderMaterial({ uniforms: U, fog: false, vertexShader: vert, fragmentShader: `
    uniform vec3 uFogC; uniform float uHaze; varying vec3 vW;
    void main(){ gl_FragColor = vec4(mix(vec3(0.5, 1.6, 2.2), uFogC, uHaze * 0.5), 1.0); }` });

  const lo = tier !== 'high';
  const seg = lo ? 8 : 14;
  const build = {
    tether(k) {   // a cable climbing out of sight with a station halfway and a counterweight glow
      k.add(cyl(18, 34, 40, seg), body, 0, 0, 0).add(cyl(10, 16, 30, seg), body, 0, 35, 0);
      k.add(cyl(1.6, 1.6, 900, 6), body, 0, 480, 0);
      k.add(cyl(26, 26, 7, seg * 2), body, 0, 210, 0).add(torus(30, 2.2, seg * 2), glowM, 0, 210, 0, Math.PI / 2);
      for (let i = 0; i < 9; i++) k.add(sph(1.6, 6, 4), beacon, 0, 60 + i * 70, 0);
    },
    arcology(k) {   // a cluster of tapering towers with sky bridges
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 34 + hash(i) * 10, h = 140 + hash(i + 7) * 150, w = 16 + hash(i + 3) * 10;
        k.add(cyl(w * 0.55, w, h, 6), body, x, h / 2 - 30, hash(i + 9) * 30);
        k.add(cyl(1, 1, 30, 4), body, x, h - 15, hash(i + 9) * 30).add(sph(1.8, 6, 4), beacon, x, h + 1, hash(i + 9) * 30);
        if (i) k.add(box(34, 4, 5), body, x - 17, h * 0.5, hash(i + 9) * 15);
      }
    },
    colossus(k) {   // a standing machine giant, head lamp lit
      for (const m of [-1, 1]) {
        k.add(box(26, 120, 30), body, m * 30, 20, 0).add(box(34, 22, 40), body, m * 30, -40, 6);
        k.add(box(22, 100, 24), body, m * 70, 150, 0, 0, 0, m * 0.25);
      }
      k.add(box(110, 120, 60), body, 0, 140, 0).add(box(50, 40, 44), body, 0, 230, 4);
      k.add(box(40, 6, 2), glowM, 0, 232, 27).add(box(130, 10, 64), body, 0, 205, 0);
      for (const m of [-1, 1]) k.add(sph(2.2, 6, 4), beacon, m * 58, 212, 30);
    },
    arch(k) {   // a broken ring gate standing on the horizon
      k.add(torus(150, 14, seg * 3, Math.PI * 1.55), body, 0, 40, 0, 0, 0, -0.1);
      for (let i = 0; i < 12; i++) {
        const a = -0.1 + i * Math.PI * 1.55 / 11;
        k.add(box(6, 32, 34), body, Math.cos(a) * 150, 40 + Math.sin(a) * 150, 0, 0, 0, a);
        k.add(sph(1.8, 6, 4), beacon, Math.cos(a) * 166, 40 + Math.sin(a) * 166, 0);
      }
    },
    stacks(k) {   // cooling stacks; plumes are added as soft sprites below
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 52, h = 130 + hash(i + 2) * 70;
        k.add(cyl(14, 22, h, seg), body, x, h / 2 - 30, 0).add(torus(15, 1.4, seg), glowM, x, h - 40, 0, Math.PI / 2);
        k.add(sph(1.6, 6, 4), beacon, x, h - 28, 0);
      }
    },
  };
  const models = {};
  for (const kind of KINDS) { const k = new Kit(); build[kind](k); models[kind] = k.build(); }

  // plume sprites over the stacks
  const plumeMat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: `varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uFogC; uniform float uTime, uHaze; varying vec2 vU; varying vec3 vW;
      void main(){ vec2 p = vU * 2.0 - 1.0; float d = length(p * vec2(1.0, 0.7));
        float a = (1.0 - smoothstep(0.3, 1.0, d)) * 0.5;
        gl_FragColor = vec4(mix(vec3(0.85), uFogC, 0.5 + 0.3 * uHaze), a); }` });

  const root = new T.Group(); root.name = 'megastructures'; scene.add(root);
  const slots = [];
  // four bearings around the deck; each slot shows one model of the region's pair
  for (let i = 0; i < 4; i++) {
    const g = new T.Group(); root.add(g);
    const items = {};
    for (const kind of KINDS) {
      const o = models[kind].clone(); o.visible = false; g.add(o); items[kind] = o;
      if (kind === 'stacks') for (let p = 0; p < 4; p++) {
        const s = new T.Mesh(new T.PlaneGeometry(90, 70), plumeMat); s.position.set((p - 1.5) * 52, 230 + hash(p) * 40, 0);
        o.add(s); s.userData.plume = p;
      }
    }
    slots.push({ g, items, bearing: [-1.1, -0.3, 0.45, 1.2][i], dist: [360, 395, 375, 400][i] });
  }
  let shownRegion = -1;
  const _u = new T.Vector3(), _f = new T.Vector3(), _r = new T.Vector3(), _b = new T.Vector3(), _m = new T.Matrix4();
  function update(state, enc, haze, cam) {
    const show = enc < 0.9;
    root.visible = show;
    if (!show) return;
    U.uHaze.value = Math.min(0.95, haze + 0.12);
    if (state.region !== shownRegion) {
      shownRegion = state.region;
      const r = state.region | 0, a = KINDS[r % 5], b = KINDS[(r * 3 + 2) % 5];
      slots.forEach((slot, i) => {
        const kind = i % 2 ? b : a;
        for (const k of KINDS) slot.items[k].visible = k === kind;
        const s = (0.8 + 0.4 * hash(r * 7 + i)) * 0.42;
        slot.g.scale.setScalar(s);
        slot.g.rotation.y = hash(r * 3 + i) * 0.6 - 0.3;
      });
    }
    // Place them in the lens's own horizon frame: ahead of it and spread across the view, the base a little below
    // eye level. In side flight the course lies on its side and the lens looks down at it, so world up is not
    // screen up; the camera's up vector is.
    _u.copy(cam.up).normalize(); cam.getWorldDirection(_f);
    _f.addScaledVector(_u, -_f.dot(_u));
    if (_f.lengthSq() < 1e-4) _f.set(0, 0, -1); else _f.normalize();
    _r.crossVectors(_f, _u).normalize();
    _m.makeBasis(_r, _u, _b.copy(_f).negate());
    for (const slot of slots) {
      const ang = slot.bearing * 0.55, d = slot.dist;
      slot.g.position.copy(cam.position).addScaledVector(_f, Math.cos(ang) * d).addScaledVector(_r, Math.sin(ang) * d).addScaledVector(_u, -0.2 * d);
      slot.g.quaternion.setFromRotationMatrix(_m);
    }
  }
  return { update, root };
}
