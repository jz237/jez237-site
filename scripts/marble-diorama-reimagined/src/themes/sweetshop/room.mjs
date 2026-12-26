// Everything beyond the model. The shop is the right way up; the cake stand, the marble and the camera are not:
// they stand on the ceiling. So "below" the course there is pressed plaster, lamps rise on their flexes like balloons,
// and the jars on the shelves hang by their feet.
import { THREE, U, noise, bump, cells, fresnel } from '../../view/kit.mjs';
import { paint, merge, sphere, box, cyl, lathe, torus, tube, painted } from './parts.mjs';
import { inner, pick, rand2, rand } from './palette.mjs';
import { positionWorld, positionGeometry, normalWorldGeometry, instanceIndex, color, mix, float, vec2, vec3, smoothstep, step, abs, fract, sin, cos, floor, max, min, length, atan, sqrt, clamp, fwidth, hash } from 'three/tsl';

export const CEILING = -4.2;
export function room(kit, course) {
  const G = new THREE.Group(), { min: lo, max: hi } = course.bounds, cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2, H = 165, movers = [];
  const add = (o) => { G.add(o); return o; };
  // --- pressed plaster ceiling ---
  const S = 13, plaster = (p) => { const f = fract(p).sub(0.5), m = max(abs(f.x), abs(f.y)), r = length(f), a = atan(f.y, f.x);
  const ridge = (x, w) => smoothstep(w, 0, abs(x)), petal = r.sub(cos(a.mul(8)).mul(0.045).add(0.2)), inner8 = r.sub(cos(a.mul(8).add(3.14159)).mul(0.02).add(0.1)), corner = length(abs(f).sub(0.5));
  const h = smoothstep(0.5, 0.455, m).mul(0.5).add(ridge(m.sub(0.42), 0.018).mul(0.35)).add(ridge(m.sub(0.385), 0.008).mul(0.2)).add(smoothstep(0.012, -0.03, petal).mul(0.4)).add(ridge(petal.sub(0.03), 0.01).mul(0.2)).add(smoothstep(0.01, -0.02, inner8).mul(0.35)).add(smoothstep(0.05, 0.02, r).mul(0.3)).sub(smoothstep(0.17, 0.15, corner).mul(0.3)).add(ridge(corner.sub(0.13), 0.012).mul(0.3)); return clamp(h, 0, 1.5); };
  // the plaster is lit by comparing its height with a spot a little nearer the sun: smooth at any distance, where a bump map turns to dots
  const at = positionWorld.xz.sub(vec2(cx, cz)).div(S), relief = plaster(at), lit = clamp(relief.sub(plaster(at.add(vec2(-0.0095, 0.0115)))).mul(1.7), -0.42, 0.2), ground = kit.mat({ color: mix(color(0x2f9c86), color(0xa8e6cf), smoothstep(0.15, 0.95, relief)).mul(lit.add(0.96)), rough: 0.42, xray: false });
  const floor0 = add(kit.mesh(new THREE.PlaneGeometry(H * 2, H * 2).rotateX(-Math.PI / 2), ground, { cast: false })); floor0.position.set(cx, CEILING, cz);
  // --- walls: candy-striped paper, deep cornice at the "bottom" ---
  const wallM = (() => { const w = positionWorld, along = mix(w.x, w.z, step(0.5, abs(normalWorldGeometry.x))), st = abs(fract(along.div(11)).sub(0.5)), stripe = smoothstep(0.24, 0.25, st), pin = smoothstep(0.02, 0.012, abs(st.sub(0.2))); return kit.mat({ color: mix(mix(color(0xff8fb2), color(0xffd9e2), stripe), color(0xe8638f), pin), rough: 0.8, xray: false }); })();
  const white = kit.mat({ color: 0xfff4ea, rough: 0.45, xray: false }), cornice = new THREE.Shape(); cornice.moveTo(0, 0); cornice.lineTo(9, 0); cornice.lineTo(9, 1.2); cornice.quadraticCurveTo(8.4, 3.2, 6, 3.6); cornice.lineTo(6, 4.6); cornice.quadraticCurveTo(2.4, 5, 1.8, 9); cornice.lineTo(1.2, 9); cornice.lineTo(1.2, 10.4); cornice.lineTo(0, 10.4);
  const cg = new THREE.ExtrudeGeometry(cornice, { depth: H * 2, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -H); kit.disposables.push(cg);
  const wg = new THREE.PlaneGeometry(H * 2, 190); kit.disposables.push(wg);
  const sides = []; for (let k = 0; k < 4; k++) { const g = new THREE.Group(); sides.push(g); g.position.set(cx, CEILING, cz); g.rotation.y = (k * Math.PI) / 2; const w = kit.mesh(wg, wallM, { cast: false, receive: false }); w.position.set(0, 95, -H); const c = kit.mesh(cg, white, { cast: false }); c.rotation.y = -Math.PI / 2; c.position.set(0, 0, -H); g.add(w, c); add(g); }
  // --- shelves of jars, upside down ---
  const R = kit.rng, rows = [0, 1, 2, 3].map(() => { const jars = [], boards = []; for (const y of [52, 92]) { boards.push({ pos: [0, y, -H + 9] }); for (let j = 0; j < 13; j++) { const x = -126 + j * 21 + (R() - 0.5) * 3, t = 0.86 + R() * 0.24; jars.push({ pos: [x, y - 1, -H + 10], yaw: R() * 6, scale: [t, 0.8 + R() * 0.35, t], tilt: [Math.PI, 0] }); } } return { jars, boards }; });
  const jar = lathe([[0, 0], [6.6, 0], [7.4, 0.9], [7.4, 19], [6.2, 22], [5.6, 23], [5.6, 24]], 28), q = positionGeometry, id = hash(instanceIndex), ang = atan(q.x, q.z).mul(7.4), sweets = cells(vec2(ang.add(id.mul(90)), q.y), 0.42), sweetsC = pick(id, [0xff3d6e, 0xffb31f, 0x4fcf6a, 0x9a5cff, 0x35bdf0, 0xff7ab0, 0xffe14d]), second = pick(fract(id.mul(7.7)), [0xffffff, 0xff5d5d, 0xffe14d, 0x7fe0ff, 0xffffff]), which = step(0.5, rand2(floor(vec2(ang, q.y).mul(0.42).add(id.mul(90))))), filled = step(q.y, 18.5);
  const jc = mix(color(0xe9f7fb), mix(sweetsC, second, which.mul(0.7)).mul(smoothstep(0.62, 0.1, sweets).mul(0.75).add(0.35)), filled); const jarM = kit.mat({ color: jc, rough: 0.1, coat: 1, emissive: jc.mul(0.06), xray: false }), quiet = { cast: false, receive: false }; kit.disposables.push(jar);
  const lid = merge([paint(cyl(6.3, 6.3, 2.6, 28), 0xf4c04e, { at: [0, 25, 0] }), paint(sphere(1.8, 16, 12), 0xf4c04e, { at: [0, 27.6, 0] })]); const lidM = kit.mat({ color: 0xffc85c, metal: 1, rough: 0.3, xray: false }); kit.disposables.push(lid);
  const board = box(H * 1.86, 2.6, 19, 0.8, 2); const boardM = kit.mat({ color: 0xfff1e6, rough: 0.4, coat: 0.5, xray: false }); kit.disposables.push(board); rows.forEach((w, k) => sides[k].add(kit.scatter(jar, jarM, w.jars, quiet), kit.scatter(lid, lidM, w.jars, quiet), kit.scatter(board, boardM, w.boards, quiet)));
  // --- lamps rising from the plaster on their flexes ---
  const lamps = [[-76, -58, 34], [-92, 30, 26], [-30, -92, 28], [58, -88, 36], [92, -34, 24], [86, 52, 20], [-66, 88, 22], [28, 92, 18]].map(([x, z, h]) => ({ x: cx + x, z: cz + z, h }));
  const cord = merge([paint(cyl(0.22, 0.22, 1, 10).translate(0, 0.5, 0), 0xe6456f)]), rose = lathe([[0, 2.2], [1.2, 2.1], [1.8, 1.4], [4.4, 0.9], [5.2, 0.35], [5.4, 0], [0, 0]].reverse(), 36), shade = lathe([[1.1, 0], [1.6, 0.9], [1.7, 1.9], [4.2, 4.4], [6.6, 6.6], [7.3, 8.6], [7.05, 8.7], [6.2, 6.8], [3.9, 4.8], [1.2, 2.2]], 40), bulb = sphere(2.1, 24, 16); kit.disposables.push(cord, rose, shade, bulb);
  add(kit.scatter(cord, painted(kit, { xray: false }), lamps.map((l) => ({ pos: [l.x, CEILING, l.z], scale: [1, l.h, 1] })))); add(kit.scatter(rose, white, lamps.map((l) => ({ pos: [l.x, CEILING, l.z] }))));
  const shadeC = pick(hash(instanceIndex.add(3)), [0xff5f93, 0x38cfae, 0xffb42e, 0x8c6bff]); add(kit.scatter(shade, kit.mat({ color: shadeC, rough: 0.16, coat: 1, side: THREE.DoubleSide, emissive: shadeC.mul(shadeC).mul(0.5), xray: false }), lamps.map((l) => ({ pos: [l.x, CEILING + l.h, l.z] })))); add(kit.scatter(bulb, kit.mat({ color: 0xfff0c8, emissive: color(0xffd98a).mul(sin(U.time.mul(0.7).add(hash(instanceIndex).mul(6))).mul(0.2).add(2.3)), rough: 0.3, xray: false }), lamps.map((l) => ({ pos: [l.x, CEILING + l.h + 6.4, l.z] })), { cast: false }));
  // --- a ceiling fan, turning like a very slow helicopter ---
  const fan = new THREE.Group(); fan.position.set(cx - 122, CEILING, cz - 12); const hub = kit.mesh(lathe([[0, 12], [3.4, 11.4], [4, 9.6], [2.2, 8.2], [0.8, 7.6], [0.8, 1.2], [3.2, 0.8], [3.4, 0], [0, 0]].reverse(), 32), kit.mat({ color: 0xff7fa8, rough: 0.3, coat: 0.6, xray: false })), blades = new THREE.Group(), bl = box(24, 0.7, 6.4, 0.34, 3).translate(15, 0, 0), bm = kit.mat({ color: 0xd99a62, rough: 0.45, coat: 0.4, xray: false }); for (let k = 0; k < 5; k++) { const o = kit.mesh(bl, bm); o.rotation.order = 'YXZ'; o.rotation.set(0.2, (k / 5) * Math.PI * 2, 0); blades.add(o); } blades.position.y = 10; fan.add(hub, blades); add(fan);
  return { object: G, update(dt, { stage }) { blades.rotation.y += dt * 0.7; const c = stage.rig.cam.position; // a doll's house: whichever wall the camera stands behind is lifted away
    sides.forEach((g, k) => { const a = (k * Math.PI) / 2, d = -(c.x - cx) * Math.sin(a) - (c.z - cz) * Math.cos(a); g.visible = d < H - 4; }); } };
}
