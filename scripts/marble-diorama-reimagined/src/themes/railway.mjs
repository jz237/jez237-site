// Snowbound Junction: a model railway on one clear winter night. Lamps, snow, and the last train home.
import { THREE, U, quality } from '../view/kit.mjs';
import { normalize, normalWorldGeometry } from 'three/tsl';
import { MOON, Lamps, night, tracks, fresh, S } from './railway/shared.mjs';
import { shape, landMesh, riverMesh, board } from './railway/land.mjs';
import { materials } from './railway/surfaces.mjs';
import * as B from './railway/buildings.mjs';
import { L, look, at, lathe, cyl, box, pillow, H } from './railway/make.mjs';
import { track, viaduct, trestle, mouth, telegraph, signals, readClock } from './railway/line.mjs';
import { sounds } from './railway/sounds.mjs'; import { signs } from './railway/signs.mjs';
import { woods } from './railway/nature.mjs';
import { runningGear, chimneys, folk, desk } from './railway/life.mjs';
import { mover, prop, actor } from './railway/pieces.mjs';
import { SHAPE } from '../view/fx/particles.mjs';
const RAD = Math.PI / 180;

/** Which builder answers to which mark on the course's plan. */
const SITES = { church: B.church, station: B.station, halt: B.halt, roundhouse: B.roundhouse, signalBox: B.signalBox, terminus: B.terminus, skateHut: B.skateHut, coalStage: B.coalStage, coalHeap: B.coalHeap, luggage: B.luggage, lanterns: B.lanterns, signpost: B.signpost, bufferStop: B.buffers, bridge: B.bridge, house: B.house };

function decor(course, kit) {
  const G = new THREE.Group(), land = (kit.railwayLand = shape(course)), lamps = new Lamps(), m = new B.Town(34, lamps), marks = (k) => course.decor.filter((d) => d.kind === k), one = (k) => marks(k)[0];
  for (const d of course.decor) {
    const [x, y, z] = d.pos, ry = (d.yaw || 0) * RAD;
    if (d.kind === 'lamp') { m.lamp(x, y, z); continue; } if (d.kind === 'bench') { m.bench(x, y, z, ry); continue; }
    if (d.kind === 'waterTower') { m.in(at(x, 0, z)); B.waterTower(m, { top: d.top, ground: land.height(x, z) }); m.out(); continue; }
    if (d.kind === 'house' || d.kind === 'church') { m.in(at(x, land.height(x, z) + 0.12, z, { ry })); SITES[d.kind](m, d); m.out(); continue; }
    if (d.kind === 'drift') { if (d.scale > 1) continue; /* two of them would hang in the air */ m.add(pillow(2.2 * d.scale, 1.3 * d.scale, 0.75 * d.scale, x), L.snow, at(x, y, z, { ry: 0.6 })); continue; }
    if (d.kind === 'tunnelMouth') { m.in(at(x, y, z, { ry })); mouth(m); m.out(); continue; }
    if (SITES[d.kind]) { m.in(at(x, y, z, { ry })); SITES[d.kind](m, d); m.out(); }
  }
  m.in(at(22, land.height(22, 53) + 0.05, 53)); B.green(m); m.out(); const roof = (x, z) => land.height(x, z) + 4.2; for (const [a, b, c, d] of [[18.5, 43, 22, 51.6], [18, 60.5, 22, 54.4], [33.5, 45, 23.6, 52], [14.5, 51, 20.6, 53]]) m.string([a, roof(a, b), b], [c, land.height(22, 53) + 5, d], { sag: 1.1, colors: [0xffb050, 0xff5a3c, 0xffd070, 0x6fc0ff, 0x7dffa0], gap: 0.75, power: 0.7 });
  gallery(m, one('gallery')); pit(m, one('pit')); yard(m, one('shedYard'), land); track(m, course); viaduct(m, one('viaduct'), land.height); trestle(m, one('trestle'), land.height); telegraph(m, course, land.height);
  const names = signs(kit, m, course), sig = signals(kit, m, course), gear = runningGear(kit, course), people = folk(kit, land, B.Town), panel = desk(kit, course), trees = woods(kit, course, land); G.add(landMesh(kit, land), riverMesh(kit, land), board(kit, land)); const built = m.mesh(kit); G.add(built, names.object, sig.object, gear.object, people.object, panel.object, trees.object, chimneys(kit, m.smokes), lamps.bake(kit));
  G.add(kit.motes({ count: 1500, box: [[-24, 2, -20], [86, 48, 104]], size: 0.17, colors: [0xffffff, 0xcfe0ff], drift: [0.35, -0.9, 0.15], sway: 0.9, opacity: 0.55, glow: 0.8, additive: false }), kit.motes({ count: 420, box: [[-17, -9, -17], [17, 13, 17]], size: 0.075, colors: [0xffffff, 0xdbe8ff], drift: [0.4, -1, 0.2], sway: 0.6, opacity: 0.8, glow: 0.9, additive: false, follow: true }));
  const locos = [0, 1, 2, 3].map((k) => course.movers.findIndex((q) => q.id === 'loco' + k)), hear = sounds(locos, course.movers.flatMap((q, i) => (/^flat/.test(q.id) ? [i] : []))), T = tracks(); let clock = 0, last = -1;
  return { object: G, land, trees: trees.trees, update(dt, { info, stage }) {
    clock = readClock(stage, locos, clock); sig.update(dt, clock); gear.update(dt, stage); people.update(U.time.value); panel.update(dt, stage, locos, gear.speed, sig.ring); hear(dt, clock, stage, info); names.update(stage);
    for (let j = 0; j < 2; j++) { const c = course.crossings[j].pos, r = sig.ring[j]; S.glowAt.array[4 + j].set(c[0], c[1] + 2.4, c[2] - 3.6, 8); S.glowOf.array[4 + j].set(1, 0.09, 0.04).multiplyScalar(r * (2.2 + Math.sin(U.time.value * 16.8) * 0.8)); }
    for (const q of info) if (q.alive && q.grounded) T.press(q.pos[0], q.pos[2], 0.34, 1);
  } };
}
/** The long gallery: timber portals over the gutter, open toward the viewer, a lantern in every other one. */
function gallery(m, d) {
  const c = new THREE.CatmullRomCurve3(d.pts.map((p) => new THREE.Vector3(...p))), n = 15, w = d.w / 2 + 0.25, wood = look(0x7a5230, 0.75, { k: 2, s: 0.5 }); for (let k = 0; k <= n; k++) { const u = d.from + ((d.to - d.from) * k) / n, p = c.getPointAt(u), t = c.getTangentAt(u), ry = Math.atan2(-t.z, t.x); m.in(at(p.x, p.y, p.z, { ry })); m.add(box(0.24, 4.3, 0.24, 0.03), wood, at(0, 1, -w)); if (k > 1) { /* the first two would come between the viewer and a marble dropping in */ m.add(box(0.22, 0.24, w * 1.25, 0.03), wood, at(0, 3.05, -w * 0.42, { rx: -0.12 })); m.add(box(0.14, 0.14, 1.5, 0.02), wood, at(0, 2.45, -w + 0.5, { rx: -0.85 })); m.add(pillow(0.4, w * 1.25, 0.16, k), L.snow, at(0, 3.17, -w * 0.42, { rx: -0.12 })); } if (k > 1 && k % 2) m.lantern(0, 2.55, -w * 0.05, 1.25, 2.3); m.out(); if (k < n) { const b = c.getPointAt(d.from + ((d.to - d.from) * (k + 1)) / n), l = Math.hypot(b.x - p.x, b.z - p.z), e = Math.atan2(b.y - p.y, l); m.in(at((p.x + b.x) / 2, (p.y + b.y) / 2, (p.z + b.z) / 2, { ry: Math.atan2(-(b.z - p.z), b.x - p.x) })); for (let q = 0; q < 3; q++) m.add(box(l + 0.1, 0.26, 0.1, 0.02), wood, at(0, 1.5 + q * 0.5, -w - 0.14, { rz: e })); m.add(pillow(l + 0.1, 0.24, 0.14, k), L.snow, at(0, 2.62, -w - 0.14, { rz: e })); m.out(); } }
}
/** The well under the turntable: brick lining, a ring rail, swept snow. */
function pit(m, d) { m.in(at(...d.pos)); m.add(new THREE.CylinderGeometry(d.r + 0.02, d.r + 0.02, d.depth, 40, 1, true).scale(-1, 1, 1), { ...L.brick, uv: [33, 3] }, at(0, -d.depth / 2 - 0.05, 0)); m.add(new THREE.CircleGeometry(d.r + 0.1, 40).rotateX(-H), look(0x5d6479, 0.9, { k: 7, s: 0.45 }), at(0, -d.depth + 0.1, 0)); m.add(new THREE.TorusGeometry(d.r - 0.55, 0.07, 6, 48).rotateX(H), L.steel, at(0, -d.depth + 0.85, 0)); m.add(new THREE.CylinderGeometry(d.r - 0.2, d.r, 0.7, 40, 1, false), L.stone, at(0, -d.depth + 0.42, 0)); for (let k = 0; k < 4; k++) m.lantern(Math.cos(0.8 + k * H) * (d.r - 0.3), -1.1, Math.sin(0.8 + k * H) * (d.r - 0.3), 1.2, 2.2); m.out(); }
/** Three short tracks for the wagons in the yard. */
function yard(m, d, land) { for (const z of d.tracks) { const y = d.pos[1] - 1.37; for (const s of [-0.76, 0.76]) m.add(box(d.to - d.from + 2, 0.16, 0.12, 0.02), { ...L.steel, s: 0 }, at((d.from + d.to) / 2 + 0.6, y - 0.05, z + s)); for (let x = d.from - 0.2; x < d.to + 1.6; x += 0.7) m.add(box(0.3, 0.16, 2.3, 0.02), look(0x4a2f1c, 0.8, { s: 0.6 }), at(x, y - 0.2, z)); for (const [x, s] of [[d.from - 0.6, 1], [d.to + 1.8, -1]]) { m.add(box(0.3, 0.9, 2, 0.04), L.dark, at(x, y + 0.45, z)); m.add(pillow(0.4, 2, 0.16, z), L.snow, at(x, y + 0.9, z)); m.add(cyl(0.12, 0.2, 8).rotateZ(H), L.red, at(x + s * 0.2, y + 0.55, z + 0.6)); } } }

export default {
  id: 'railway',
  setup(kit) {
    for (const k of ['mesh', 'scatter']) { const f = kit[k]; kit[k] = (g, ...a) => { kit.disposables.push(g); return f.call(kit, g, ...a); }; } // everything modelled here is freed with the kit
    fresh(kit); return {
      env: kit.studio({ top: 0x1b3568, horizon: 0x3a5a94, ground: 0x182440, power: 0.9, lights: [{ dir: MOON, size: 7, power: 26, color: 0xdfeaff, round: true }, { dir: [0.8, 0.5, -0.6], size: 22, sizeY: 7, power: 1.6, color: 0x4dffc0 }, { dir: [0.5, 0.18, 1], size: 26, sizeY: 4, power: 2.4, color: 0xffa860 }] }),
      background: night(normalize(normalWorldGeometry)),
      sun: { dir: MOON, color: 0xc2d5ff, power: 2, soft: 1.5 }, hemi: { sky: 0x7598e0, ground: 0x343f66, power: 0.5 }, envPower: 0.55, exposure: 1.05,
      grade: { saturation: 1.12, contrast: 1.14, lift: [-0.002, 0, 0.008], vignette: 0.32, bloom: 0.45, bloomThreshold: 1.05, gi: 3, dof: 1 },
    };
  },
  materials: (kit) => materials(kit), decor, pieces: { mover, prop, actor },
  ball: { rim: 0.25, lift: 3.6, stain: 1, second: 0xff1c58, floor: 0.4 }, // by moonlight: a light of its own, striped like a candy cane
  crystalColor: 0x74f0ff, fx: { dust: 0xf2f6ff, chip: [0xffffff, 0xcfe0ff, 0xa9c4f4], paper: [0xffffff, 0xb3202e, 0xffc24a, 0x1f6a52, 0xd6e6ff, 0x3f78c8], shapes: [SHAPE.star, SHAPE.star, SHAPE.disc], fly: 0xffc878, column: 0xffd9a0 },
};
