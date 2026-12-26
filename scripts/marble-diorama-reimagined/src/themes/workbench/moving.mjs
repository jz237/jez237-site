// Models for everything that moves or can be knocked over, the sun-catcher crystals and the bell at the end.
import { THREE, U } from '../../view/kit.mjs';
import { float, vec2, vec3, color, mix, smoothstep, step, abs, positionGeometry, normalGeometry, positionWorld, instanceIndex, length, max, fract, sin, normalView, normalize, cameraPosition, uv, floor } from 'three/tsl';
import { fresnel } from '../../view/kit.mjs';
import { Craft, at, box, cyl, ball, lathe, tube, WOOD, METAL, paint } from './craft.mjs';
import { blockMaterial, PAINT, grain, nse } from './surfaces.mjs';

export const live = { runner: null, props: [] }; // things the scenery listens to
// Loose blocks and dominoes are drawn as instances: the game moves empty placeholders and the pool copies their pose.
class Pool {
  constructor(kit, geo, mat, max) { this.max = max; this.items = []; this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.count = 0; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); kit.disposables.push(this.mesh, geo); }
  take() { const i = this.items.length, o = new THREE.Object3D(), self = this; this.items.push(o); this.mesh.count = this.items.length; return { object: o, update() { if (o.visible) o.updateMatrix(); else o.matrix.makeScale(0, 0, 0); self.mesh.setMatrixAt(i, o.matrix); self.mesh.instanceMatrix.needsUpdate = true; } }; }
}
const pools = (kit) => kit.wbPools || (kit.wbPools = {});
export const poolMeshes = (kit) => Object.values(pools(kit)).map((p) => p.mesh);
function pool(kit, key, make) { const P = pools(kit); return P[key] || (P[key] = make()); }

export function prop(d, kit) {
  if (d.look === 'domino') return pool(kit, 'domino', () => { // painted along the queue like a rainbow, ivory pips on both faces
    const n = float(instanceIndex).div(20), p = positionGeometry, hue = mix(mix(mix(color(0xc2392a), color(0xe2a336), smoothstep(0, 0.33, n)), color(0x5f9a6a), smoothstep(0.33, 0.62, n)), color(0x34648f), smoothstep(0.62, 1, n)), f = vec2(p.z, p.y), side = step(0.5, abs(normalGeometry.x)), hy = abs(f.y).sub(0.42);
    const pip = (x, y) => smoothstep(0.085, 0.065, length(vec2(abs(f.x).sub(x), hy.sub(y)))), k = fract(float(instanceIndex).mul(0.381).add(step(0, f.y).mul(0.37))), dots = max(pip(0.24, 0.22).mul(step(0.2, k)), max(pip(0.24, -0.22).mul(step(0.45, k)), smoothstep(0.085, 0.065, length(vec2(f.x, hy))).mul(step(k, 0.7)))), line = smoothstep(0.022, 0.01, abs(f.y)).mul(step(abs(f.x), 0.36)), ink = max(dots, line).mul(side), P3 = abs(p), near = vec3(0.15, 0.875, 0.475).sub(P3), second = near.x.add(near.y).add(near.z).sub(max(near.x, max(near.y, near.z))), wear = smoothstep(0.075, 0.02, second.add(nse(p.mul(6).add(float(instanceIndex))).mul(0.05)));
    return new Pool(kit, box(...d.shape.size, 0.07, 3), kit.mat({ color: mix(mix(hue, color(0xf7ecd2), ink), color(0xdcb884), wear.mul(0.8)), rough: 0.36, coat: 0.6, coatRough: 0.2 }), 40);
  }).take();
  if (['block', 'castle', 'plank'].includes(d.look)) return pool(kit, d.look + d.shape.size.join('x'), () => new Pool(kit, box(...d.shape.size, 0.1, 3), blockMaterial(kit, d.shape.size, { seed: d.look === 'castle' ? 17 : 5, natural: d.look === 'plank' ? 1 : 0.24, symbols: 0.62 }), 48)).take();
  if (d.look === 'runner') { const c = new Craft().add(ball(d.shape.r, 40), paint(0xc4301f, 0.16)).add(new THREE.TorusGeometry(d.shape.r * 0.985, 0.028, 10, 48), METAL.brass).add(ball(0.09, 12), METAL.brass, at(0, 0, d.shape.r * 0.93, { s: [1, 1, 0.5] })).add(ball(0.09, 12), METAL.brass, at(0, 0, -d.shape.r * 0.93, { s: [1, 1, 0.5] })), m = c.mesh(kit); live.runner = m; return m; }
  return null;
}

// planks laid across a frame, with brass screws
function deckOf(c, w, d, y, { along = 'z', n = 6, t = 0.26, tones = [WOOD.birch, WOOD.pine, WOOD.oak], gap = 0.05, screws = true } = {}) { for (let i = 0; i < n; i++) { const W = (along === 'z' ? w : d) / n, u = (i + 0.5) * W - (along === 'z' ? w : d) / 2, L = along === 'z' ? d : w; c.add(box(W - gap, t, L, 0.05), { ...tones[i % tones.length], r: 0.5 }, along === 'z' ? at(u, y - t / 2, 0) : at(0, y - t / 2, u, { ry: Math.PI / 2 })); if (screws) for (const s of [-1, 1]) c.add(cyl(0.07, 0.04, 12), METAL.brass, along === 'z' ? at(u, y + 0.005, s * (L / 2 - 0.32)) : at(s * (L / 2 - 0.32), y + 0.005, u)); } }
const wheel = (c, r, w, col, M) => { const g = new Craft(); const put = (geo, look, m2) => c.add(geo, look, M.clone().multiply(m2)); put(cyl(r, w, 36), paint(col, 0.3), at()); put(cyl(r * 1.12, w * 0.25, 36), paint(col, 0.3), at(0, -w * 0.42, 0)); put(cyl(r * 0.62, w * 1.06, 28), paint(0xf0e2c0, 0.4), at()); put(cyl(r * 0.2, w * 1.35, 16), METAL.brass, at()); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; put(cyl(r * 0.11, w * 1.12, 10), paint(col, 0.3), at(Math.cos(a) * r * 0.42, 0, Math.sin(a) * r * 0.42)); } };

export function mover(d, kit) {
  if (d.look === 'wagon') {
    const c = new Craft(); deckOf(c, 4.6, 4.8, 0.3, { along: 'z', n: 7 }); c.add(box(4.5, 0.34, 0.4, 0.08), paint(PAINT.red), at(0, -0.12, 2.2)).add(box(4.5, 0.34, 0.4, 0.08), paint(PAINT.red), at(0, -0.12, -2.2)); for (const x of [-2.1, 2.1]) c.add(box(0.36, 0.34, 4.5, 0.08), paint(PAINT.red), at(x, -0.12, 0));
    for (const x of [-1.35, 1.35]) { c.add(cyl(0.11, 4.7, 12), METAL.steel, at(x, -0.62, 0, { rx: Math.PI / 2 })); c.add(box(0.5, 0.5, 3.4, 0.08), WOOD.walnut, at(x, -0.42, 0)); }
    const body = c.mesh(kit), G = new THREE.Group(), wheels = []; G.add(body); const wc = new Craft(); for (const z of [-1.95, 1.95]) wheel(wc, 0.56, 0.36, PAINT.blue, at(0, 0, z, { rx: z > 0 ? Math.PI / 2 : -Math.PI / 2 })); const wg = wc.geometry(); kit.disposables.push(wg); for (const x of [-1.35, 1.35]) { const m = kit.mesh(wg, body.material); m.position.set(x, -0.66, 0); wheels.push(m); G.add(m); }
    return { object: G, update() { for (const w of wheels) w.rotation.z = -G.position.x / 0.56; } };
  }
  if (d.look === 'wagonrail') { const c = new Craft().add(tube([[-2.2, 0, 0], [2.2, 0, 0]], 0.13, 4, 12), WOOD.cherry); for (const x of [-2.15, -0.7, 0.7, 2.15]) c.add(cyl(0.09, 0.7, 12), METAL.brass, at(x, -0.3, 0)).add(ball(0.17, 16), METAL.brass, at(x, 0.02, 0)); return c.mesh(kit); }
  if (d.look?.startsWith('pencil')) { // lies along its own y axis, sharpened at one end
    const flip = d.look === 'pencil1' ? -1 : 1, r = d.shape.r, L = d.shape.h, c = new Craft(), hex = (R, h) => new THREE.CylinderGeometry(R, R, h, 6, 1).toNonIndexed(), g = hex(r, L - 2.9); g.computeVertexNormals(); const col = flip > 0 ? 0xe3a42a : 0x2f6d63;
    c.add(g, paint(col, 0.28), at(0, 0.35 * flip, 0)); const cone = new THREE.CylinderGeometry(0.13, r * 0.97, 1.35, 24); c.add(cone, { ...WOOD.birch, r: 0.7 }, at(0, flip * (L / 2 - 0.42 - 0.68), 0, { rx: flip > 0 ? 0 : Math.PI })); c.add(new THREE.CylinderGeometry(0.035, 0.135, 0.42, 16), { c: 0x2b2b30, r: 0.35, m: 0.4 }, at(0, flip * (L / 2 - 0.21), 0, { rx: flip > 0 ? 0 : Math.PI }));
    c.add(cyl(r * 0.96, 0.62, 28), METAL.brass, at(0, -flip * (L / 2 - 0.86), 0)); for (const y of [0.66, 0.86, 1.06]) c.add(new THREE.TorusGeometry(r * 0.96, 0.03, 8, 28).rotateX(Math.PI / 2), METAL.brass, at(0, -flip * (L / 2 - y), 0)); c.add(cyl(r * 0.9, 0.58, 28), { c: 0xd98a80, r: 0.85 }, at(0, -flip * (L / 2 - 0.3), 0)); c.add(hex(r * 1.004, 0.18), METAL.brass, at(0, -flip * (L / 2 - 1.6), 0)); return c.mesh(kit);
  }
  if (d.look === 'seesaw') { const c = new Craft(), [w, , l] = d.shape.size; deckOf(c, w, l, 0.21, { along: 'z', n: 6, t: 0.3, tones: [WOOD.birch, WOOD.pine] }); for (let k = 0; k < 9; k++) c.add(box(w - 0.1, 0.012, 0.07, 0.004, 1), paint(0x8a4a2a), at(0, 0.212, k - 4)); for (const z of [-3.9, 0, 3.9]) c.add(box(w + 0.02, 0.22, 0.6, 0.05), paint(z ? PAINT.ochre : PAINT.red), at(0, -0.17, z)); for (const x of [-2.4, 2.4]) c.add(cyl(0.3, 0.5, 20), METAL.brass, at(x, -0.36, 0, { rz: Math.PI / 2 })); for (const z of [-4.2, 4.2]) c.add(box(w, 0.012, 0.32, 0.004, 1), paint(PAINT.red), at(0, 0.213, z)); return c.mesh(kit); }
  if (d.look === 'seerail') { const c = new Craft().add(tube([[0, 0, -4.3], [0, 0, 4.3]], 0.14, 4, 12), WOOD.cherry); for (const z of [-4.25, -2.1, 0, 2.1, 4.25]) c.add(cyl(0.09, 0.6, 12), METAL.brass, at(0, -0.28, z)).add(ball(0.17, 16), METAL.brass, at(0, 0.02, z)); return c.mesh(kit); }
  return null;
}

/** Sun-catcher: a cut-glass drop on a brass cap, with a slow turning halo of light. */
export function crystal(p, kit) {
  const G = new THREE.Group(), prof = [[0.001, -0.62], [0.2, -0.38], [0.42, 0.02], [0.36, 0.24], [0.2, 0.36], [0.001, 0.38]], g = lathe(prof, 9).toNonIndexed(); g.computeVertexNormals(); kit.disposables.push(g); const fr = fresnel(1.6), n = normalGeometry, flash = smoothstep(0.86, 1, sin(n.x.mul(31).add(n.y.mul(23)).add(n.z.mul(37)).add(U.time.mul(2.2))));
  if (!kit.wbGem) kit.wbGem = kit.mat({ color: mix(color(0x0d4c78), color(0x7fd4f5), fr), rough: 0.03, coat: 1, coatRough: 0.01, emissive: mix(color(0x0a4f86), color(0x8fe2ff), fr).mul(0.75).add(color(0xe8fbff).mul(flash).mul(1.5)) });
  G.add(kit.mesh(g, kit.wbGem)); const c = new Craft().add(lathe([[0.001, 0.56], [0.1, 0.54], [0.13, 0.46], [0.22, 0.4], [0.24, 0.32], [0.2, 0.3]], 20), METAL.brass).add(new THREE.TorusGeometry(0.09, 0.025, 8, 20), METAL.brass, at(0, 0.63, 0)); G.add(c.mesh(kit)); return G;
}

/** Home: a target let into the tray, under a carved arch with bunting and a brass bell that knows when you arrive. */
export function goal(g, kit) {
  const G = new THREE.Group(), y0 = 0.1, c = new Craft(), W = 3.3; // the origin sits 0.3 above the box floor, 0.1 below the tray surface
  for (const [r, col] of [[2.2, WOOD.cherry], [1.75, WOOD.pine], [1.3, paint(PAINT.blue, 0.4)], [0.85, WOOD.pine], [0.42, paint(PAINT.red, 0.35)]]) c.add(cyl(r, 0.02, 64), col, at(0, y0 + 0.012 + (2.2 - r) * 0.006, 0)); c.add(new THREE.TorusGeometry(2.24, 0.05, 10, 80).rotateX(Math.PI / 2), METAL.brass, at(0, y0 + 0.02, 0));
  // the arch stands across the way in at the back-left corner so it never hides the marble
  const A = new THREE.Group(); A.position.set(-2.1, y0, -2.1); A.rotation.y = Math.PI / 4; const a = new Craft();
  for (const s of [-1, 1]) { a.add(lathe([[0.62, 0], [0.62, 0.3], [0.44, 0.42], [0.3, 0.7], [0.36, 1.1], [0.27, 1.9], [0.24, 3.2], [0.34, 3.5], [0.26, 3.7], [0.42, 3.95], [0.42, 4.2], [0.001, 4.2]], 28), WOOD.cherry, at(s * W, 0, 0)).add(ball(0.42, 24), METAL.brass, at(s * W, 4.5, 0)); }
  const arch = new THREE.Shape(); arch.absarc(0, 0, W + 0.35, 0, Math.PI, false); arch.absarc(0, 0, W - 0.38, Math.PI, 0, true); a.add(new THREE.ExtrudeGeometry(arch, { depth: 0.44, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 36 }).translate(0, 0, -0.22), paint(PAINT.blue, 0.4), at(0, 3.9, 0, { s: [1, 0.62, 1] }));
  for (let k = 0; k < 11; k++) { const t = (k + 0.5) / 11, an = Math.PI * t; a.add(ball(0.1, 12), METAL.brass, at(Math.cos(an) * W, 3.9 + Math.sin(an) * W * 0.62, 0.27)); }
  a.add(box(0.12, 0.9, 0.12, 0.03), METAL.brass, at(0, 5.6, 0)); A.add(a.mesh(kit));
  const bell = new THREE.Group(); bell.position.set(0, 5.2, 0); bell.add(bellCraft(1.15).mesh(kit)); A.add(bell); G.add(A, c.mesh(kit, { cast: false }));
  let swing = 0, vel = 0, rung = false, hue = 0; return { object: G, update(dt) { const m = U.marble.value, near = Math.hypot(m.x - G.position.x, m.z - G.position.z) < 3.4 && Math.abs(m.y - G.position.y) < 2.5; if (near && !rung) { rung = true; vel = 5; } else if (!near) rung = false; vel += (-22 * swing - 0.55 * vel) * Math.min(dt, 0.03); swing += vel * Math.min(dt, 0.03); bell.rotation.x = swing + Math.sin(U.time.value * 1.1) * 0.025; } };
}
export function bellCraft(s = 1) { return new Craft().add(lathe([[0.001, -0.16 * s], [0.4 * s, -0.4 * s], [0.52 * s, -0.98 * s], [0.7 * s, -1.24 * s], [0.8 * s, -1.26 * s], [0.8 * s, -1.2 * s], [0.62 * s, -1.05 * s], [0.5 * s, -0.8 * s], [0.44 * s, -0.36 * s], [0.34 * s, -0.12 * s], [0.16 * s, -0.02 * s], [0.001, 0]], 48), METAL.brass).add(ball(0.17 * s, 18), METAL.iron, at(0, -1.22 * s, 0)).add(cyl(0.035 * s, 0.9 * s, 8), METAL.iron, at(0, -0.75 * s, 0)).add(new THREE.TorusGeometry(0.13 * s, 0.045 * s, 10, 24), METAL.brass, at(0, 0.1 * s, 0)).add(new THREE.TorusGeometry(0.575 * s, 0.03 * s, 8, 48).rotateX(Math.PI / 2), METAL.brass, at(0, -0.96 * s, 0)); }
