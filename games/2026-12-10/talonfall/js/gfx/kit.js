// Talonfall 2026 graphics: small modelling kit shared by the unit and landmark builders.
// A Kit collects primitives and merges everything that shares a material into one mesh, so a detailed model
// still costs only a handful of draw calls. Finished models are cached as templates and cloned per instance.
import * as THREE from '../../vendor/three.module.min.js?v=21';
import { glowPatch, glowKey } from './glow.js?v=21';

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const std = (color, roughness, metalness, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const lamp = (hex, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), fog: false });

export const MAT = {
  // enemy machines: graphite hulls, ochre panels, amber and red lamps (magenta is reserved for enemy shots)
  graphite: std(0x2b2f35, 0.42, 0.78), plate: std(0x4c545c, 0.5, 0.62), ochre: std(0xc98a2b, 0.45, 0.35), olive: std(0x59634a, 0.62, 0.3),
  rustRed: std(0x9a3a26, 0.55, 0.35), brass: std(0xc99c46, 0.3, 0.85), copper: std(0xa85b36, 0.38, 0.8), chrome: std(0xdce6ed, 0.12, 0.95),
  bone: std(0xe6e1d2, 0.4, 0.25), dark: std(0x17191c, 0.6, 0.6), tread: std(0x1c1b1a, 0.9, 0.2),
  glassRed: lamp(0xff3020, 2.6), amber: lamp(0xffa62a, 3.0), white: lamp(0xfff4dc, 2.4), cyan: lamp(0x38d8ff, 2.8), green: lamp(0x5cff8a, 2.4),
  jet: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff8a2a).multiplyScalar(3), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  // buildings and scenery
  stone: std(0x8d8472, 0.88, 0.03), stoneDark: std(0x5f5a50, 0.9, 0.03), concrete: std(0x9b978c, 0.9, 0.02), timber: std(0x6e472b, 0.82, 0.03),
  timberDark: std(0x3f2a1a, 0.85, 0.03), roofRed: std(0xb8442c, 0.6, 0.05), roofBlue: std(0x2e6f8e, 0.55, 0.1), ivory: std(0xece7da, 0.45, 0.1),
  rust: std(0x8a3d24, 0.75, 0.4), steel: std(0x60686f, 0.45, 0.75), steelDark: std(0x2a2e33, 0.5, 0.75), yellow: std(0xd9a520, 0.5, 0.3),
  hazard: std(0xe0b020, 0.5, 0.2), fuelRed: std(0xc43827, 0.4, 0.3), ice: std(0xaad8ea, 0.15, 0.1), gold: std(0xedb847, 0.22, 0.95, { emissive: 0x5c3605, emissiveIntensity: 0.7 }),
  canvas: std(0xd8cfb8, 0.9, 0), glass: std(0x16323f, 0.08, 0.9, { emissive: 0x1a5a78, emissiveIntensity: 0.8 }), water: std(0x3aa6b8, 0.08, 0.2, { emissive: 0x0a3a48, emissiveIntensity: 0.5 }),
  obsidian: std(0x14121a, 0.25, 0.6), lava: lamp(0xff5a14, 2.6), coral: std(0xff8a70, 0.7, 0), sand: std(0xe2d09a, 0.9, 0), green: std(0x3d7a3a, 0.8, 0),
  solar: std(0x1a2a4a, 0.15, 0.9, { emissive: 0x0a1a3a, emissiveIntensity: 0.6 }), snow: std(0xf0f6fb, 0.6, 0),
  field: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.9, 1.2), transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }),
  fieldRim: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.9, 2.4), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
};
MAT.navGreen = lamp(0x5cff8a, 2.4);

// Surface detail for hull materials (v3.6): panel seams, a slightly different shade for each panel, rivets and
// grime, worked out in the shader from the model's own coordinates. Every machine gets it without extra geometry,
// and it fades out by itself when a panel would be smaller than a pixel or two.
function detailed(mat, scale = 2.3, strength = 1) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vOP; varying vec3 vON; float dRough = 0.0;
        float dHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 an = abs(normalize(vON));
          vec2 uv = an.y > an.x && an.y > an.z ? vOP.xz : (an.x > an.z ? vOP.zy : vOP.xy);
          vec2 q = uv * ${scale.toFixed(2)} + 0.37;
          vec2 id = floor(q), f = fract(q);
          float fw = max(fwidth(q.x), fwidth(q.y));
          float fade = (1.0 - smoothstep(0.16, 0.45, fw)) * ${strength.toFixed(2)};
          float ed = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
          float seam = 1.0 - smoothstep(fw * 0.5, fw * 1.5 + 0.025, ed);
          float tone = dHash(vec3(id, 3.0));
          vec2 c = min(f, 1.0 - f) - 0.13;
          float rivet = (1.0 - smoothstep(0.025, 0.05 + fw, length(c))) * step(0.35, tone);
          float hatch = step(0.86, tone) * step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.7);
          float grime = dHash(vec3(floor(uv * 11.0), 7.0)) * 0.6 + dHash(vec3(floor(uv * 29.0), 9.0)) * 0.4;
          diffuseColor.rgb *= mix(1.0, 0.84 + 0.3 * tone, fade) * (1.0 - 0.6 * seam * fade) * (1.0 - 0.14 * grime * fade) * (1.0 - 0.35 * hatch * fade);
          diffuseColor.rgb += rivet * 0.07 * fade;
          dRough = ((tone - 0.5) * 0.26 + seam * 0.25 + hatch * 0.2) * fade;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + dRough, 0.05, 1.0);');
    glowPatch(sh);
  };
  mat.customProgramCacheKey = () => `tf-detail-${scale}-${strength}-${glowKey()}`;
  return mat;
}
for (const n of ['graphite', 'plate', 'ochre', 'olive', 'rustRed', 'copper', 'bone', 'steel', 'steelDark', 'fuelRed', 'hazard']) detailed(MAT[n]);
for (const n of ['concrete', 'stone', 'stoneDark', 'ivory', 'rust', 'yellow']) detailed(MAT[n], 1.5, 0.8);
export { lamp, std, detailed };

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, seg = 12, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
export const cone = (r, h, seg = 10) => new THREE.ConeGeometry(r, h, seg);
export const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
export const dome = (r, a = 16, b = 8, frac = 0.5) => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, Math.PI * frac);
export const torus = (r, t, seg = 24, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, seg, arc);
export const octa = (r) => new THREE.OctahedronGeometry(r, 0);
// flat plan outline (x, z) extruded upward by `h`; mirrored across x when `sym` is set
export function slab(points, h, bevel = 0.04, sym = false) {
  const pts = sym ? points.concat(points.slice().reverse().map(([x, z]) => [-x, z])) : points;
  const sh = new THREE.Shape();
  pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, steps: 1 });
  g.rotateX(-Math.PI / 2);
  return g;
}
// side profile (z, y) extruded across x by `w`, centred: good for wedges, roofs and ramps
export function profile(points, w, bevel = 0.03) {
  const sh = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, steps: 1 });
  g.translate(0, 0, -w / 2);
  g.rotateY(-Math.PI / 2);          // shape x becomes world z, extrusion runs along x
  return g;
}

export class Kit {
  constructor() { this.by = new Map(); }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    M4.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz));
    g.applyMatrix4(M4);
    if (!this.by.has(mat)) this.by.set(mat, []);
    this.by.get(mat).push(g);
    return this;
  }
  // mirrored pair across x
  pair(geo, mat, x, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    this.add(geo, mat, x, y, z, rx, ry, rz, sx, sy, sz);
    return this.add(geo, mat, -x, y, z, rx, -ry, -rz, sx, sy, sz);
  }
  build(parent = new THREE.Group(), name) {
    for (const [mat, list] of this.by) {
      let n = 0;
      for (const g of list) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
      let o = 0;
      for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      parent.add(new THREE.Mesh(out, mat));
    }
    if (name) parent.name = name;
    return parent;
  }
}

// Template cache. `make()` returns { root, anim: [{ name, spinX?, spinY?, spinZ? }], refs: { key: objectName } }.
const templates = new Map();
export function instance(key, make) {
  let t = templates.get(key);
  if (!t) { t = make(); templates.set(key, t); }
  const g = t.root.clone(true);
  g.userData.animParts = (t.anim || []).map((a) => ({ ...a, mesh: g.getObjectByName(a.name) })).filter((a) => a.mesh);
  for (const [k, n] of Object.entries(t.refs || {})) {
    if (Array.isArray(n)) g.userData[k] = n.map((nm) => g.getObjectByName(nm)).filter(Boolean);
    else g.userData[k] = g.getObjectByName(n);
  }
  return g;
}
