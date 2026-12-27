// The classics: six boards of glazed mosaic and enamelled brick on black lacquer, in a dark museum under warm lamps.
// course.palette picks the mood: practice, beginner, intermediate, aerial, silly or ultimate (src/themes/classic/palettes.mjs).
import { THREE } from '../view/kit.mjs'; import { fog, rangeFogFactor, color } from 'three/tsl';
import { materials, palette } from './classic/tiles.mjs'; import { room } from './classic/room.mjs'; import * as M from './classic/models.mjs';
const MODELS = { mallet: M.mallet, hood: M.hood, peg: M.peg, paddle: M.paddle };
export default {
  id: 'classic', crystalColor: 0xffe07a,
  setup(kit, course) {
    const C = palette(course), R = Math.hypot(course.bounds.max[0] - course.bounds.min[0], course.bounds.max[2] - course.bounds.min[2]) / 2; this.crystalColor = C.gem;
    return {
      env: kit.lamps = kit.studio({ top: C.room, horizon: C.fill, ground: 0x0a0809, power: 0.55, lights: [{ dir: [-0.6, 0.8, 0.35], size: 18, power: 9, color: C.spot }, { dir: [0.95, 0.42, -0.25], size: 8, sizeY: 18, power: 6, color: 0xdfe8ff }, { dir: [0.15, 0.3, 1], size: 18, sizeY: 3, power: 5, color: C.spot }, { dir: [-1, 0.2, -0.6], size: 12, sizeY: 4, power: 2.5, color: C.glow }] }),
      background: kit.sky({ top: 0x050406, horizon: C.room, bottom: 0x040304 }), fogNode: fog(color(C.room), rangeFogFactor(R * 4.5, R * 11)),
      sun: { dir: [-0.38, 0.95, 0.5], color: C.spot, power: 3.5, soft: 2.4 }, hemi: { sky: C.fill, ground: 0x1a1210, power: 1.15 }, envPower: 0.95, exposure: 1.12,
      grade: { saturation: 1.12, contrast: 1.14, lift: [0, 0, 0.004], vignette: 0.3, bloom: 0.16, bloomThreshold: 2.4, gi: 4.5, dof: 1 },
    };
  },
  materials,
  decor(course, kit, mats) {
    const { object, update } = room(course, kit), K = (course.decor || []).filter((d) => d.kind === 'knob'); if (K.length) { const g = new THREE.SphereGeometry(1, 28, 18); kit.disposables.push(g); object.add(kit.scatter(g, mats.movers.metal, K.map((d) => ({ pos: d.pos, scale: d.r })))); } // round ends on the rails
    return { object, update };
  },
  pieces: {
    mover: (d, kit, mats) => (MODELS[d.look] ? MODELS[d.look](d, kit) : M.plain(d, kit, mats)),
    actor: (d, kit) => (d.kind === 'steelie' ? M.steelie(kit, d) : d.look?.startsWith('mini') ? M.mini(kit, d) : d.look === 'slinky' || d.kind === 'hopper' ? M.slinky(kit, d) : d.look === 'acid' || d.kind === 'ink' ? M.acid(kit, d) : d.look === 'bird' || d.kind === 'glider' ? M.bird(kit, d) : null),
    goal: (d, kit) => M.flags(d, kit),
  },
};
