// The model-maker's kit: shared uniforms, TSL texture helpers and mesh helpers used by every world theme.
import * as THREE from 'three/webgpu';
import {
  Fn, If, attribute, uniform, float, vec2, vec3, vec4, color, positionLocal, positionWorld, positionView, normalLocal, normalWorld, normalView, normalWorldGeometry, cameraViewMatrix, cameraPosition,
  screenUV, screenCoordinate, viewportSize, mix, smoothstep, step, clamp, sin, cos, abs, fract, floor, max, min, length, dot, normalize, mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float, interleavedGradientNoise, transformNormalToView, faceDirection, select, instanceIndex, hash, time, uv, texture, dFdx, dFdy, fwidth,
} from 'three/tsl';
import { rng } from '../sim/math.mjs';

export { THREE };
// ---------- uniforms every material may read ----------
export const U = {
  time: uniform(0), // seconds, pauses with the game
  build: uniform(1.2), // 0 = course in pieces, >= 1.2 = fully assembled
  lead: uniform(new THREE.Vector4()), // the way the marble is heading (the window reaches along it), and how steep a road ahead may climb and stay whole
  xray: uniform(0), // 0..1, how strongly geometry in front of the marble is opened up
  marble: uniform(new THREE.Vector3()), marble2: uniform(new THREE.Vector3(0, -999, 0)), // world positions
  marbleV: uniform(new THREE.Vector3()), aspect: uniform(1.6), gather: uniform(0),
  beat: uniform(new THREE.Vector3()), // music level: bass, mid, high (0..1)
};
// ---------- per-vertex data on course geometry ----------
export const A = {
  local: attribute('aLocal', 'vec4'), // xy = position on the piece in units, zw = size of the piece
  build: attribute('aBuild', 'vec4'), // xyz = centre of the piece, w = 0..1 order of assembly
  face: attribute('aFace', 'float'), // 0 walkable top, 1 side, 2 underside
};
const quality = { level: 2 }; export { quality };

// ---------- TSL helpers (all take/return nodes) ----------
/** Antialiased grid line mask from a vec2 in units: 1 on the line. width in units. */
export const gridMask = Fn(([p, width]) => { const w = fwidth(p).mul(0.9).add(0.0005), d = abs(fract(p.sub(0.5)).sub(0.5)); const l = smoothstep(width.mul(0.5).add(w), width.mul(0.5).sub(w).max(0), d); const fade = clamp(float(1).sub(max(w.x, w.y).mul(3)), 0, 1); return max(l.x, l.y).mul(fade); });
/** 0/1 checker from a vec2 in units, softened at distance. */
export const checker = Fn(([p]) => { const c = floor(p); return fract(c.x.add(c.y).mul(0.5)).mul(2); });
/** Distance in units from the nearest edge of the piece this fragment belongs to (course geometry only). */
export const edgeDistance = Fn(() => { const l = A.local; return min(min(l.x, l.z.sub(l.x)), min(l.y, l.w.sub(l.y))).max(0); });
/** Wood: returns vec2(grain 0..1, ring darkness 0..1). p in units; grain runs along p.x. */
export const wood = Fn(([p, seed]) => { const q = vec3(p.x.mul(0.18), p.y, p.z).add(seed.mul(17.3)); const warp = mx_noise_float(q.mul(vec3(0.6, 0.9, 0.9))).mul(1.6); const r = length(q.yz.add(vec2(3.1, 1.7))).add(warp); const ring = fract(r.mul(2.4)); const rings = smoothstep(0, 0.75, ring).mul(smoothstep(1, 0.82, ring)); const fibre = mx_noise_float(vec3(p.x.mul(1.2), p.y.mul(26), p.z.mul(26)).add(seed.mul(5))).mul(0.5).add(0.5); return vec2(fibre, rings); });
/** Bend a view-space normal by the gradient of a height value (in units). Use as normalNode.
 *  A step thinner than a pixel would give a wild slope in every other pixel (dotted seams), so the height may change by
 *  at most BUMP_STEP units per pixel (a tilt of one in five is always allowed): full relief up close, calm from afar. */
const BUMP_STEP = 0.006;
export const bump = Fn(([h, strength]) => { const dpx = dFdx(positionView), dpy = dFdy(positionView), n = normalView, r1 = dpy.cross(n), r2 = n.cross(dpx), det = dpx.dot(r1), hx = dFdx(h).mul(strength), hy = dFdy(h).mul(strength), rise = max(abs(hx), abs(hy)), px = max(length(dpx), length(dpy)), most = max(float(BUMP_STEP), px.mul(0.2)), k = most.div(max(rise, most)); const g = r1.mul(hx).add(r2.mul(hy)).mul(det.sign()); return normalize(n.mul(abs(det)).sub(g.mul(k))); });
export const noise = (p, s = 1) => mx_noise_float(p.mul(s)); // about -1..1
export const fbm = (p, s = 1, oct = 3) => mx_fractal_noise_float(p.mul(s), oct); // about -1..1
export const cells = (p, s = 1) => mx_worley_noise_float(p.mul(s)); // 0 at cell centres
/** Rim light term 0..1 */
export const fresnel = (power = 3) => float(1).sub(clamp(dot(normalView, normalize(positionView.negate())), 0, 1)).pow(power);

// Discards a soft dithered window in anything standing between the camera and a hidden marble. What lies lower than the
// marble (the floor it rolls on, and the road climbing ahead of it) can never hide it and stays whole.
// Whatever moves by itself only thins (userData.fade, set in pieces.mjs): a player must see what is about to hit the marble.
const fade = uniform(0.96).onObjectUpdate(({ object }) => object.userData.fade ?? 0.96);
const xrayKeep = Fn(() => {
  const open = (m, to) => { const mv = cameraViewMatrix.mul(vec4(m, 1)).xyz, go = cameraViewMatrix.mul(vec4(to, 0)).xy, e = positionView.xy.div(positionView.z.negate()).sub(mv.xy.div(mv.z.negate())).mul(mv.z.negate()), d = e.sub(go.mul(clamp(dot(e, go).div(max(dot(go, go), 0.0001)), 0, 1))), climb = max(length(positionWorld.xz.sub(m.xz)).sub(0.8), 0).mul(U.lead.w); const near = smoothstep(0.5, 0.9, positionView.z.sub(mv.z)).mul(smoothstep(-0.5, -0.32, positionWorld.y.sub(m.y).sub(climb))); return smoothstep(2.9, 1.6, length(d)).mul(near); };
  const hole = max(open(U.marble, U.lead.xyz), open(U.marble2, vec3(0))).mul(U.xray); return interleavedGradientNoise(screenCoordinate.xy).greaterThan(hole.mul(fade));
});
// Pieces drop, spin and settle into place in order as U.build goes from 0 to 1.2.
export const assembled = Fn(() => {
  const c = A.build.xyz, t = clamp(U.build.sub(A.build.w.mul(0.85)).div(0.3), 0, 1), s = float(1).sub(t), e = float(1).sub(s.mul(s).mul(s)), back = sin(t.mul(3.14159)).mul(s).mul(1.2);
  const a = s.mul(s).mul(sin(A.build.w.mul(91.7)).mul(2.6)), o = positionLocal.sub(c).mul(e.mul(0.9).add(0.1).mul(smoothstep(0, 0.06, t))), r = vec3(o.x.mul(cos(a)).sub(o.z.mul(sin(a))), o.y, o.x.mul(sin(a)).add(o.z.mul(cos(a))));
  return c.add(r).add(vec3(sin(A.build.w.mul(37)).mul(5).mul(s), s.mul(s).mul(17).sub(back.mul(0.7)), cos(A.build.w.mul(53)).mul(5).mul(s)));
});

/** The same shape without the triangles whose corners all lie where hidden(x, y, z) says nobody can look, and without
 *  those that have no area. The corners stay, so shading and bounds do not change. */
export function without(g, hidden = () => false) {
  const P = g.attributes.position.array, I = g.index?.array, n = I ? I.length : P.length / 3, out = []; const at = (k) => (I ? I[k] : k) * 3;
  for (let k = 0; k < n; k += 3) { const a = at(k), b = at(k + 1), c = at(k + 2), same = (p, q) => P[p] === P[q] && P[p + 1] === P[q + 1] && P[p + 2] === P[q + 2]; if (same(a, b) || same(b, c) || same(c, a) || (hidden(P[a], P[a + 1], P[a + 2]) && hidden(P[b], P[b + 1], P[b + 2]) && hidden(P[c], P[c + 1], P[c + 2]))) continue; out.push(a / 3, b / 3, c / 3); }
  g.setIndex(out); return g;
}

/** The same corners and triangles in a geometry of its own, which may carry other per-item data. */
const alike = (g) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); return q; };

export class Kit {
  constructor(renderer) { this.renderer = renderer; this.disposables = []; this.rng = rng(1); }
  /** Finish a material. course:true for static course geometry (adds the assembly animation).
   *  Every opaque material that can stand in front of a marble should go through here. */
  finish(m, { course = false, xray = true } = {}) { if (course) m.positionNode = m.positionNode || assembled(); if (xray) { m.maskNode = xrayKeep(); m.maskShadowNode = float(1).greaterThan(0); m.userData.window = true; } return m; }
  /** Physical node material from plain settings; colour/roughness/etc may be numbers, hex, or TSL nodes. */
  mat({ color: c = 0xffffff, rough = 0.6, metal = 0, coat = 0, coatRough = 0.1, sheen = 0, sheenColor = 0xffffff, emissive = null, normal = null, bumpHeight = null, bumpStrength = 1, opacity = null, ior = null, transmission = 0, thickness = 0.5, iridescence = 0, side = THREE.FrontSide, flat = false, env = 1, ...finish } = {}) {
    const fancy = coat || sheen || transmission || iridescence || ior, m = fancy ? new THREE.MeshPhysicalNodeMaterial() : new THREE.MeshStandardNodeMaterial(), n = (v) => (v && v.isNode ? v : float(v)), col = (v) => (v && v.isNode ? v : color(v));
    m.colorNode = col(c); m.roughnessNode = n(rough); m.metalnessNode = n(metal); m.side = side; m.flatShading = flat; m.envMapIntensity = env;
    if (coat) { m.clearcoatNode = n(coat); m.clearcoatRoughnessNode = n(coatRough); } if (sheen) { m.sheenNode = col(sheenColor).mul(sheen); m.sheenRoughnessNode = float(0.5); }
    if (emissive) m.emissiveNode = col(emissive); if (iridescence) { m.iridescence = iridescence; m.iridescenceIOR = 1.6; } if (ior) m.ior = ior;
    if (transmission) { m.transmission = transmission; m.thickness = thickness; } if (bumpHeight) m.normalNode = bump(bumpHeight, float(bumpStrength)); if (normal) m.normalNode = normal;
    if (opacity !== null) { m.transparent = true; m.opacityNode = n(opacity); m.depthWrite = false; }
    this.disposables.push(m); return this.finish(m, finish);
  }
  geometry(d) { const g = new THREE.BufferGeometry(), S = (k, a, n) => a && g.setAttribute(k, new THREE.BufferAttribute(a, n)); S('position', d.positions, 3); S('normal', d.normals, 3); S('uv', d.uvs, 2); S('aLocal', d.locals, 4); S('aBuild', d.builds, 4); S('aFace', d.faces, 1); g.setIndex(new THREE.BufferAttribute(d.indices, 1)); this.disposables.push(g); return g; }
  mesh(g, m, { cast = true, receive = true, shade = null } = {}) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = receive; if (cast && shade) this.shadeWith(o, shade); return o; }
  /** Let a plainer shape cast the shadow of o: a shadow is soft and hides what the outline of a small thing is made of.
   *  It hangs under o, so it moves and hides with it, and only the lamp sees it (layer 1, see Stage.load). */
  shadeWith(o, g) {
    const own = Object.entries(o.geometry.attributes).filter(([, a]) => a.isInstancedBufferAttribute); if (own.length) { g = alike(g); for (const [k, a] of own) g.setAttribute(k, a); } const p = o.isInstancedMesh ? new THREE.InstancedMesh(g, o.material, 0) : new THREE.Mesh(g, o.material);
    if (o.isInstancedMesh) { p.instanceMatrix = o.instanceMatrix; p.instanceColor = o.instanceColor; p.count = o.count; } o.castShadow = false; p.castShadow = true; p.receiveShadow = o.receiveShadow; p.frustumCulled = o.frustumCulled; p.boundingSphere = o.boundingSphere; p.layers.set(1); p.userData.seeThrough = true; o.add(p); this.disposables.push(g, p); return p;
  }
  /** Instanced scenery. items: [{pos:[x,y,z], yaw, scale (number or [x,y,z]), tilt:[x,z], color}]
   *  shade: a plainer shape for the shadow. cells: sort a large crowd into squares of this size, so that those outside the
   *  picture (or the lamp's) cost nothing; returns a group. Not where a material reads a colour from instanceIndex. */
  scatter(g, m, items, { cast = true, receive = true, shade = null, cells = 0 } = {}) {
    if (cells) {
      const G = new THREE.Group(), B = new Map(), own = Object.entries(g.attributes).filter(([, a]) => a.isInstancedBufferAttribute); items.forEach((it, i) => { const k = Math.floor(it.pos[0] / cells) + ',' + Math.floor(it.pos[2] / cells); if (!B.has(k)) B.set(k, []); B.get(k).push(i); });
      for (const list of B.values()) { let q = g; if (own.length) { this.disposables.push((q = alike(g))); for (const [k, a] of own) { const n = a.itemSize, v = new Float32Array(list.length * n); list.forEach((i, j) => { for (let c = 0; c < n; c++) v[j * n + c] = a.array[i * n + c]; }); q.setAttribute(k, new THREE.InstancedBufferAttribute(v, n)); } } const o = this.scatter(q, m, list.map((i) => items[i]), { cast, receive, shade }); o.userData.seeThrough = true; for (const q of [o, ...o.children]) { q.computeBoundingSphere(); q.boundingSphere.radius += 1.5; /* for what the wind does */ q.frustumCulled = true; } G.add(o); } return G;
    }
    const o = new THREE.InstancedMesh(g, m, Math.max(1, items.length)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    items.forEach((it, i) => { e.set(it.tilt?.[0] || 0, it.yaw || 0, it.tilt?.[1] || 0, 'YXZ'); const k = it.scale ?? 1; Array.isArray(k) ? s.set(...k) : s.setScalar(k); o.setMatrixAt(i, M.compose(p.set(...it.pos), q.setFromEuler(e), s)); if (it.color !== undefined) o.setColorAt(i, c.set(it.color)); });
    o.count = items.length; o.castShadow = cast; o.receiveShadow = receive; o.frustumCulled = false; this.disposables.push(o); if (cast && shade && items.length) this.shadeWith(o, shade); return o;
  }
  /** Image-based lighting from a tiny built scene: gradient sky plus soft boxes.
   *  {top, horizon, ground, lights:[{dir:[x,y,z], size, color, power}]} -> texture for scene.environment */
  studio({ top = 0xbfd4ff, horizon = 0xfff1dc, ground = 0x6b5a48, power = 1, lights = [] }) {
    const s = new THREE.Scene(), dir = normalize(positionLocal), m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide }); m.colorNode = mix(mix(color(horizon), color(top), smoothstep(0, 0.75, dir.y)), color(ground), smoothstep(0.02, -0.25, dir.y)).mul(power);
    s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), m));
    for (const l of lights) { const b = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }); b.colorNode = color(l.color ?? 0xffffff).mul(l.power ?? 10); const q = new THREE.Mesh(l.round ? new THREE.CircleGeometry(l.size / 2 || 5, 32) : new THREE.PlaneGeometry(l.size || 10, l.sizeY || l.size || 10), b); q.position.set(...l.dir).normalize().multiplyScalar(30); q.lookAt(0, 0, 0); s.add(q); }
    return this.photograph(s, 0.02);
  }
  /** Photographs a small lighting scene for reflections. */
  photograph(scene, blur) { // one camera for every world, so that its own shaders are made once; the scene is not needed afterwards
    const p = (this.renderer.photographer ||= new THREE.PMREMGenerator(this.renderer)); p._setSize(256); /* the default */ const renderTarget = p._allocateTarget(); this.disposables.push(renderTarget); this.bake(() => { p.fromScene(scene, blur, 0.1, 100, { renderTarget }); scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }); return renderTarget.texture;
  }
  /** Paints something on the graphics card now or, when the page has just opened and the card is still on its way, as soon as
   *  it is there. While a world is loaded, `renderer.later` puts it off until every shader has been asked for. See Stage.paint. */
  bake(paint) { const r = this.renderer; if (r.hasInitialized() && !r.later) paint(); else (r.waiting ||= []).push(paint); }
  /** Engraved lettering as a texture: white text on transparent, for plates, books and signs. */
  label(text, { w = 1024, h = 192, font = '600 92px Georgia, serif', align = 'center', lines = null } = {}) {
    if (typeof document === 'undefined') return new THREE.Texture(); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = font; g.textAlign = align; g.textBaseline = 'middle'; const L = lines || [text]; for (let px = +(font.match(/(\d+)px/)?.[1] || 0); px > 20 && Math.max(...L.map((t) => g.measureText(t).width)) > w * 0.94; ) { px -= 4; g.font = font.replace(/\d+px/, px + 'px'); } L.forEach((t, i) => g.fillText(t, align === 'center' ? w / 2 : 24, (h * (i + 0.5)) / L.length + 4)); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; this.disposables.push(t); return t;
  }
  /** Display base under the whole model with a bevelled edge and an engraved brass plate facing the viewer.
   *  top: absolute y of its upper surface. Returns a Group. Give your own `material` to change the wood. */
  plinth(course, { top = (course.baseY ?? course.bounds.min[1]) , margin = 5, height = 3, material = null, title = course.name, plate = true } = {}) {
    const { min, max } = course.bounds, w = max[0] - min[0] + margin * 2, d = max[2] - min[2] + margin * 2, r = 2.2, bev = 0.5, s = new THREE.Shape(), x = w / 2 - bev, z = d / 2 - bev; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z);
    const g = new THREE.ExtrudeGeometry(s, { depth: height - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 10 }).rotateX(Math.PI / 2).translate(0, -bev, 0), G = new THREE.Group(); this.disposables.push(g);
    if (!material) { const p = positionWorld.mul(0.12), gr = wood(p, float(3)); material = this.mat({ color: mix(color(0x2c150b), color(0x6b3a1e), gr.x.mul(0.45).add(gr.y.mul(0.55))), rough: 0.38, coat: 0.6, coatRough: 0.18, xray: false }); }
    G.add(this.mesh(g, material)); G.position.set((min[0] + max[0]) / 2, top, (min[2] + max[2]) / 2);
    if (plate) { const t = this.label(title.toUpperCase(), { font: '600 84px Georgia, serif' }), pw = Math.min(w * 0.42, 22), m = this.mat({ color: mix(color(0xe6bd68), color(0x1a0e03), texture(t).a), metal: 0.55, rough: 0.34, xray: false }); for (const [x0, z0, y] of [[0, d / 2 + 0.03, 0], [w / 2 + 0.03, 0, Math.PI / 2]]) { const q = this.mesh(new THREE.BoxGeometry(pw, pw * 0.1875 * 0.8, 0.08), m); q.position.set(x0, -height / 2, z0); q.rotation.y = y; G.add(q); } }
    return G;
  }
  /** Ambient particles that live forever in a box and cost almost nothing: dust, petals, snow, sparks, stars.
   *  size in units; drift = velocity [x,y,z]; sway = sideways wander; follow:true keeps the box around the marble. */
  motes({ count = 600, box = [[0, 0, 0], [40, 30, 40]], size = 0.12, colors = [0xffffff], drift = [0, -0.4, 0], sway = 0.8, opacity = 0.8, glow = 1, follow = false, soft = true, additive = true }) {
    count = Math.round(count * [0.25, 0.5, 1, 1.4][quality.level]); const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }), h = (k) => hash(instanceIndex.add(k * 7919)), a = vec3(...box[0]), b = vec3(...box[1]).sub(a), t = U.time, seed = vec3(h(1), h(2), h(3));
    let p = seed.mul(b).add(vec3(...drift).mul(t).mul(h(4).mul(0.6).add(0.7))).add(vec3(sin(t.mul(h(5).add(0.3)).add(h(6).mul(6.28))), sin(t.mul(h(8).add(0.2)).add(h(9).mul(6.28))).mul(0.4), cos(t.mul(h(7).add(0.3)).add(h(6).mul(6.28)))).mul(sway)); const origin = follow ? U.marble.add(a) : a; p = fract(p.sub(origin).div(b).add(follow ? 0 : 0)).mul(b).add(origin); m.positionNode = p;
    m.scaleNode = h(10).mul(0.9).add(0.45).mul(size); let c = color(colors[0]); colors.slice(1).forEach((x, i) => { c = mix(c, color(x), step(float((i + 1) / colors.length), h(11))); }); const edge = p.sub(origin).div(b), fade = smoothstep(0, 0.12, min(min(edge.x, edge.y), edge.z)).mul(smoothstep(1, 0.88, max(max(edge.x, edge.y), edge.z))); m.colorNode = vec4(c.mul(glow), fade.mul(opacity).mul(soft ? smoothstep(0.5, 0.05, length(uv().sub(0.5))) : step(length(uv().sub(0.5)), 0.5)).mul(sin(t.mul(h(12).mul(2).add(0.5)).add(h(13).mul(9))).mul(0.3).add(0.7)));
    const o = new THREE.Sprite(m); o.count = count; o.frustumCulled = false; this.disposables.push(m); return o;
  }
  /** Background dome colour node: gradient by view direction, for scene.backgroundNode. */
  sky({ top, horizon, bottom, power = 1 }) { const d = normalize(positionLocal); return mix(mix(color(horizon), color(top), smoothstep(-0.1, 0.6, d.y)), color(bottom ?? horizon), smoothstep(-0.05, -0.7, d.y)).mul(power); }
  dispose() { for (const d of this.disposables) d.dispose?.(); this.disposables = []; }
}
