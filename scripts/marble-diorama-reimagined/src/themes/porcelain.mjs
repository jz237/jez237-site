// Porcelain Tide: blue-and-white islands standing in a sea that is held by one enormous painted dish.
import { THREE, U, quality } from '../view/kit.mjs';
import { uv, vec2, vec3, float, color, mix, smoothstep, abs, sin, fract, length, positionWorld, step, max, fog, rangeFogFactor, texture, mx_noise_float } from 'three/tsl';
import { materials, glazed, paints, pigment } from './porcelain/glaze.mjs';
import { makeSea, swell, KOI } from './porcelain/sea.mjs';
import * as M from './porcelain/models.mjs';
const TAU = Math.PI * 2, C = [40, 0, 47.5], RADIUS = 60;

function decor(course, kit) {
  const G = new THREE.Group(), y = course.seaY, P = M.palette(kit), add = (o, x, py, z, yaw = 0, s = 1) => { o.position.set(x, py, z); o.rotation.y = yaw; o.scale.setScalar(s); G.add(o); return o; };
  const addLate = (o, ...a) => { o.userData.late = 1; return add(o, ...a); };
  const stacks = M.buildStacks(kit, course, y); G.add(stacks.object);
  // ---- the great dish and the table it stands on
  const X = RADIUS, lip = [[X - 1.2, -0.6], [X + 0.2, 0.5], [X + 1.4, 1.8], [X + 2.8, 2.5], [X + 6, 3.2], [X + 9, 4.1], [X + 9.7, 4.35], [X + 9.9, 4.1], [X + 9.2, 3.6], [X + 5, 1.9], [X + 1.5, -0.4], [X - 6, -4], [X - 14, -5.4], [X - 14, -6.4]], dishG = M.lathe(lip, 220), dv = uv().y;
  const under = step(0.42, dv), t0 = dv.sub(0.16).div(0.2), band = step(0.02, t0).mul(step(t0, 0.98)), rows = pigment(paints().strips, vec2(uv().x.mul(9), t0.clamp(0.02, 0.98).mul(0.25).add(0.25))), petals = max(rows.mul(band), step(abs(dv.sub(0.115)), 0.006).mul(0.9)), outer = pigment(paints().wraps[0], vec2(uv().x.mul(9), float(1).sub(dv.sub(0.42).div(0.58))));
  const dish = kit.mesh(dishG, glazed(kit, { d: mix(petals, outer, under), g: uv().mul(vec2(400, 46)), gold: smoothstep(0.012, 0.008, abs(dv.sub(0.385))), side: THREE.DoubleSide, xray: false })); dish.position.set(C[0], y, C[2]); G.add(dish);
  const w = positionWorld.xz, slub = mx_noise_float(vec3(w.x.mul(0.9), w.y.mul(0.05), 1)).add(mx_noise_float(vec3(w.x.mul(0.05), w.y.mul(0.9), 7))).mul(0.5), stripe = max(smoothstep(4.2, 3.8, abs(w.x.add(w.y).add(128))), max(smoothstep(1.1, 0.8, abs(w.x.add(w.y).add(137))), smoothstep(1.1, 0.8, abs(w.x.add(w.y).add(119)))));
  const cloth = kit.mat({ color: mix(mix(color(0xb4a182), color(0xd3c4a6), slub.mul(0.9).add(0.5)), color(0x34589c), stripe.mul(slub.mul(0.5).add(0.72))), rough: 0.95, xray: false }), table = kit.mesh(new THREE.CircleGeometry(700, 64).rotateX(-Math.PI / 2), cloth, { cast: false }); table.position.set(C[0], y - 6.4, C[2]); G.add(table);
  const still = M.stillLife(kit); still.position.set(C[0], y - 6.4, C[2]); G.add(still);

  // ---- landmarks
  const light = M.lighthouse(kit), rock = { x: 48.5, z: 55 }; add(light.object, rock.x, y - 0.3, rock.z, 0, 1.15); stacks.solids.push({ x: rock.x, z: rock.z, r: 2.5, body: 1.5, top: 14 });
  const sea = makeSea(kit, course, { centre: C, radius: RADIUS, y, solids: stacks.solids }); G.add(sea.mesh);
  addLate(M.teapot(kit, 4.9, 9.2), 23.5, 13.9, 8.6, -0.15);
  addLate(M.willow(kit, 3), 64.2, 17.4, 20.2, 0.4, 1.02); addLate(M.willow(kit, 8), 45.6, 4.45, 80.9, 2, 0.8);
  for (const l of [M.lanternString(kit, [62.4, 22.2, 28.6], [72.6, 22.2, 19], 7), M.lanternString(kit, [30.4, 18.6, 37.4], [41.6, 18.6, 37.4], 7), M.lanternString(kit, [9.3, 7.2, 60.4], [9.3, 7.2, 69.6], 6)]) { l.userData.late = 1; G.add(l); }
  addLate(M.inkwell(kit), 54.4, 15, 40.6, -0.7);
  const sp = add(new THREE.Group(), 46.4, 3.85, 65.5); sp.add(M.spoon(kit)); add(M.model(kit, { blue: [new THREE.CylinderGeometry(0.2, 0.3, 4.6, 14).translate(0, -1.9, -1.1), new THREE.CylinderGeometry(0.2, 0.3, 4.6, 14).translate(0, -1.9, 1.1)], gold: [new THREE.CylinderGeometry(0.13, 0.13, 2.8, 12).rotateX(Math.PI / 2), new THREE.SphereGeometry(0.3, 16, 12).translate(0, 0.45, -1.1), new THREE.SphereGeometry(0.3, 16, 12).translate(0, 0.45, 1.1)] }), 46.4, 3.85, 65.5);
  // the great bowl under the landing dish
  const great = M.greatBowl(kit, y); add(great, 72, 0, 62);

  // ---- things afloat
  const boats = [[M.junk(kit), 57, 63, 9.5, 0.05, 0, 1.5], [M.junk(kit), 24, 28, 9, -0.045, 1.5, 1.35], [M.junk(kit), 2, 42, 8, 0.05, 3, 1.25], [M.junk(kit), 84, 42, 8, 0.045, 2, 1.4], [M.sampan(kit), 27, 78, 7, 0.07, 1, 1.3], [M.sampan(kit), 52, 12, 8, -0.06, 4, 1.3], [M.sampan(kit), 66, 92, 5, 0.06, 2.4, 1.35], [M.sampan(kit), -3, 52, 6, 0.07, 0.6, 1.3]]; for (const b of boats) { b[0].scale.setScalar(b[6]); G.add(b[0]); }
  const r = kit.rng, pads = []; for (const [cx, cz, n, s] of [[28, 72, 9, 4], [49, 92.5, 10, 4.5], [40, 56, 6, 3.5], [8, 24, 8, 5], [82, 78, 8, 5], [48, 33, 7, 4]]) for (let k = 0; k < n; k++) pads.push({ pos: [cx + (r() - 0.5) * s * 2, y + 0.1, cz + (r() - 0.5) * s * 2], yaw: r() * TAU, scale: 0.8 + r() * 0.9 }); const lily = M.lily(kit, pads); G.add(lily.object);
  const leaper = M.leapingKoi(kit); leaper.scale.setScalar(1.5); G.add(leaper); const LEAPS = [[45, 60], [28, 60], [60, 90], [33, 80], [50, 70]]; let leap = { t: -1, wait: 1.5, k: 0 };

  // ---- pistons that drive the wave and the bridge
  const slats = course.movers.map((m, i) => [m, i]).filter(([m]) => m.look === 'slat' || m.look === 'moon'), rodG = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, -0.5, 0), rods = kit.scatter(rodG, P.white, slats.flatMap(() => [{ pos: [0, 0, 0] }, { pos: [0, 0, 0] }])), sleeve = kit.scatter(M.lathe([[0.62, 0], [0.62, 0.2], [0.42, 0.6], [0.4, 3.6], [0.55, 4], [0.5, 4.2], [0.22, 4.25]], 20), P.blue, slats.flatMap(([m]) => [-1, 1].map((s) => ({ pos: [m.pos[0], y - 0.6, m.pos[2] + s * m.shape.size[2] * 0.3], scale: [0.72, 1.1, 0.72] })))); G.add(rods, sleeve);

  // ---- splash: a crown of droplets thrown up when a marble goes in
  const drops = Array.from({ length: 70 }, () => ({ a: r() * TAU, v: 1.2 + r() * 3.4, u: 4 + r() * 8, s: 0.025 + r() * 0.07 })), spray = kit.scatter(new THREE.SphereGeometry(1, 8, 6), kit.mat({ color: 0xe8f6fb, rough: 0.05, coat: 1, xray: false }), drops.map(() => ({ pos: [0, -50, 0] }))); G.add(spray); let splash = { t: 9, x: 0, z: 0 }; spray.visible = false;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), q2 = new THREE.Quaternion(), was = [true, true], loaded = [false, false], h = [0, 0, 0], fishes = Array.from({ length: KOI }, (_, k) => ({ x: [30, 47, 26, 50, 60, 36, 14, 70, 46][k], z: [66, 72, 80, 57, 92, 58, 78, 80, 36][k], r: 3.5 + (k % 3) * 1.6, s: (k & 1 ? -1 : 1) * (0.2 + (k % 4) * 0.05), o: k * 2.1 })); let spoonA = 0, spoonV = 0, bobT = 0;
  const lay = (o, x, z, t, yaw, sink, k = 1) => { swell(x, z, t, h); nrm.set(-h[1] * k, 1, -h[2] * k).normalize(); q2.setFromUnitVectors(up, nrm); o.position.set(x, y + h[0] + sink, z); o.quaternion.setFromAxisAngle(up, yaw).premultiply(q2); };

  // ---- cranes wheeling over the open water in front, well clear of every line of sight to the marble
  const cranes = M.cranes(kit, 6); G.add(cranes);
  // during assembly the pots rise out of the sea and everything that stands on a floor is set down last
  const late = G.children.filter((o) => o.userData.late).map((o) => [o, o.position.y]);

  return { object: G, update(dt, { time: t, info, stage }) {
    sea.update(); { const B = U.build.value, e = (x) => { x = Math.min(1, Math.max(0, x)); return 1 - (1 - x) ** 3; }, a = e(B / 0.8), l = e((B - 0.8) / 0.38); stacks.object.position.y = great.position.y = -30 * (1 - a); for (const [o, y0] of late) { o.visible = l > 0.001; o.position.y = y0 + 26 * (1 - l); } }
    for (let k = 0; k < 6; k++) { const a = t * 0.2 + (k > 2 ? 2.6 : 0) + (k % 3) * 0.17, R = 8 + (k % 3) * 1.6 + (k > 2 ? 5 : 0); m4.compose(v.set(5 + Math.cos(a) * R, 9 + (k % 3) * 0.8 + Math.sin(t * 0.7 + k) * 0.5, 84 + Math.sin(a) * R * 0.75), q.setFromAxisAngle(up, Math.atan2(-Math.sin(a), Math.cos(a) * 0.75)), s3.setScalar(1)); cranes.setMatrixAt(k, m4); } cranes.instanceMatrix.needsUpdate = true;
    light.beam.rotation.y = t * 0.55;
    for (const b of boats) { const a = t * b[4] + b[5], sg = Math.sign(b[4]); lay(b[0], b[1] + Math.cos(a) * b[3], b[2] + Math.sin(a) * b[3] * 0.8, t, Math.atan2(-Math.cos(a) * sg * 0.8, -Math.sin(a) * sg), 0.06, 2); }
    pads.forEach((p, k) => { swell(p.pos[0], p.pos[2], t, h); nrm.set(-h[1], 1, -h[2]).normalize(); q2.setFromUnitVectors(up, nrm).multiply(q.setFromAxisAngle(up, p.yaw)); m4.compose(v.set(p.pos[0], y + h[0] + 0.07, p.pos[2]), q2, s3.setScalar(p.scale)); lily.pads.setMatrixAt(k, m4); if (k % 3 === 0) lily.flowers.setMatrixAt(k / 3, m4); }); lily.pads.instanceMatrix.needsUpdate = lily.flowers.instanceMatrix.needsUpdate = true;
    fishes.forEach((f, k) => { const a = t * f.s + f.o, w = Math.sin(t * 0.6 + k) * 0.5; sea.koi[k].set(f.x + Math.cos(a) * f.r, f.z + Math.sin(a) * f.r * 0.7, Math.atan2(Math.cos(a) * 0.7 * Math.sign(f.s), -Math.sin(a) * Math.sign(f.s)) + w * 0.15, k); });
    // a carp clears the water now and then
    if (leap.t < 0) { leaper.visible = false; if ((leap.wait -= dt) < 0) { leap.k = (leap.k + 1) % LEAPS.length; leap.t = 0; sea.ripple(LEAPS[leap.k][0] - 1.6, LEAPS[leap.k][1], 0.6); } } else { leap.t += dt; const u = leap.t / 1.15, [x, z] = LEAPS[leap.k]; leaper.visible = true; leaper.position.set(x - 1.6 + u * 3.2, y - 0.5 + 4 * u * (1 - u) * 2.7, z); leaper.rotation.set(0, 0, (0.5 - u) * 2.1); if (u >= 1) { leap.t = -1; leap.wait = 3.5 + (leap.k * 1.7) % 3; sea.ripple(x + 1.6, z, 0.8); } }
    // marbles: ripples and a splash where they go in, wavelets under floating cups
    info.forEach((m, i) => { if (was[i] && !m.alive && m.pos[1] < y + 1.4) { sea.ripple(m.pos[0], m.pos[2], 2.2); splash = { t: 0, x: m.pos[0], z: m.pos[2] }; } was[i] = m.alive; });
    if (splash.t < 2) { splash.t += dt; spray.visible = true; drops.forEach((d, k) => { const T = splash.t, py = y + d.u * T - 11 * T * T; m4.compose(v.set(splash.x + Math.cos(d.a) * (0.3 + d.v * T), py, splash.z + Math.sin(d.a) * (0.3 + d.v * T)), q.identity(), s3.setScalar(py < y - 0.2 ? 0.0001 : d.s)); spray.setMatrixAt(k, m4); }); spray.instanceMatrix.needsUpdate = true; } else spray.visible = false;
    if ((bobT += dt) > 1.7) { bobT = 0; const cup = stage.pieces?.movers[course.movers.findIndex((m) => m.id === 'cup2')]?.object; if (cup) sea.ripple(cup.position.x, cup.position.z, 0.35); }
    // spoon: lies flat until a marble is flung from it, then follows through and settles
    info.forEach((m, i) => { const on = m.alive && m.pos[0] > 40.4 && m.pos[0] < 47 && Math.abs(m.pos[2] - 65.5) < 3.2, low = on && m.pos[1] < 3.3; if (on && !low && loaded[i]) spoonV = -15; loaded[i] = low || (loaded[i] && on); }); spoonA += spoonV * dt; if (spoonA < -1.9) { spoonA = -1.9; spoonV = 1.1; } if (spoonA > 0) { spoonA = 0; spoonV = 0; } sp.rotation.z = spoonA;
    const build = Math.min(1, Math.max(0, U.build.value * 2 - 1.2)); rods.visible = sleeve.visible = build > 0.02; let n = 0; for (const [m, i] of slats) { const o = stage.pieces.movers[i].object, dz = m.shape.size[2] * 0.3; for (const s of [-1, 1]) { const top = o.position.y - 0.2; m4.compose(v.set(o.position.x, top, o.position.z + s * dz), q.identity(), s3.set(0.11, Math.max(0.1, (top - y - 2) * build), 0.11)); rods.setMatrixAt(n++, m4); } } rods.instanceMatrix.needsUpdate = true;
  } };
}

export default {
  id: 'porcelain',
  setup(kit) { const own = (k) => { const f = kit[k]; kit[k] = (g, ...a) => { kit.disposables.push(g); return f.call(kit, g, ...a); }; }; own('mesh'); own('scatter'); return { // everything modelled here is freed with the kit
    env: kit.studio({ top: 0x5f9fe0, horizon: 0xf6f1e6, ground: 0x8fb0bd, power: 0.95, lights: [{ dir: [-0.7, 0.75, 0.25], size: 16, power: 13, color: 0xfff1da }, { dir: [0.9, 0.5, -0.5], size: 14, power: 3.5, color: 0xcfe4ff }, { dir: [0.3, 0.35, 1], size: 18, sizeY: 6, power: 3, color: 0xffffff }] }),
    background: kit.sky({ top: 0x6fa9dc, horizon: 0xe8ebe6, bottom: 0xc9bda8 }), fogNode: fog(color(0xdfe2dc), rangeFogFactor(430, 900)),
    sun: { dir: [-0.42, 0.95, 0.38], color: 0xfff0d6, power: 3.9, soft: 1.8 }, hemi: { sky: 0xd4e6fb, ground: 0x7f9aa6, power: 0.35 }, envPower: 0.55, exposure: 1.04,
    grade: { saturation: 1.14, contrast: 1.18, lift: [-0.004, 0, 0.008], vignette: 0.24, bloom: 0.2, bloomThreshold: 1.8, gi: 4, dof: 1 },
  }; },
  materials, decor,
  pieces: { mover: (d, kit) => ({ slat: M.slat, moon: M.moonSlat, teacup: M.teacup, susan: M.susan }[d.look]?.(d, kit) || null), prop: (d, kit) => (d.look === 'cup' ? M.cupProp(d, kit) : null), actor: (d, kit) => (d.kind === 'ink' ? M.inkBlob(d, kit) : null), crystal: M.pearl, goal: M.moonGate },
};
