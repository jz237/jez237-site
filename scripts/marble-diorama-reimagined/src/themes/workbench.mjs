// "First Light": the toymaker's own bench at dawn.
import { THREE, U } from '../view/kit.mjs';
import { SUN, SUN_COLOR, sunlight, shafts, shaftCamera } from './workbench/light.mjs';
import { materials } from './workbench/surfaces.mjs';
import { buildRoom } from './workbench/room.mjs';
import { mover, prop, crystal, goal } from './workbench/moving.mjs';
let air = null;
const SUN_POWER = 6.6;
export default {
  id: 'workbench',
  setup(kit) {
    const lights = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) lights.push({ dir: [-1 + (i - 1) * 0.22, 0.42 + j * 0.36, 0.66 + (i - 1) * 0.33], size: 6.4, sizeY: 8.6, power: 11, color: 0xffdfb4 });
    lights.push({ dir: [0.9, 0.7, -0.5], size: 26, power: 0.9, color: 0xbcd0ff }, { dir: [0.5, 0.35, 1], size: 18, power: 0.7, color: 0xffd9b0 });
    air = shaftCamera();
    return {
      env: kit.studio({ top: 0x6f7f9e, horizon: 0xb59a7d, ground: 0x4a3220, power: 0.75, lights }), background: kit.sky({ top: 0x2a2622, horizon: 0x3b2f27, bottom: 0x1c1410 }),
      sun: { dir: SUN.toArray(), color: SUN_COLOR, power: SUN_POWER, soft: 4 }, hemi: { sky: 0xb7c8ea, ground: 0x9a6f48, power: 0.62 }, envPower: 0.6, exposure: 1.16,
      grade: { saturation: 1.08, contrast: 1.27, lift: [0.004, 0.001, -0.004], gain: [1.01, 1, 0.985], vignette: 0.34, grain: 0.022, bloom: 0.2, bloomRadius: 0.55, bloomThreshold: 1.5, dof: 1.15, gi: 5, ao: 1.15 },
      post: (hdr, { viewZ, stage }) => (stage.level >= 1 ? shafts(hdr, viewZ, air) : hdr),
    };
  },
  materials,
  decor(course, kit, mats) {
    const room = buildRoom(course, kit, mats); let armed = false, note = -1; const bars = new THREE.Box3(), p = new THREE.Vector3(); for (const s of course.statics) if (s.mat === 'accent') for (let i = 0; i < s.positions.length; i += 3) bars.expandByPoint(p.fromArray(s.positions, i)); bars.min.y = bars.max.y - 3.6; bars.max.y += 1;
    return { object: room.object, update(dt, env) { if (!armed) { armed = true; env.stage.sun.colorNode = sunlight(SUN_POWER); } air.update(env.stage.rig); room.update(dt, env); const m = env.info[0], on = m.alive && bars.containsPoint(p.fromArray(m.pos)) ? Math.min(7, Math.floor((bars.max.x - m.pos[0]) / 1.25)) : -1; if (on >= 0 && on !== note) env.stage.onDecor?.('note', m.pos, on); note = on; } };
  },
  pieces: { mover, prop, crystal, goal },
  ball: { rim: 0.25, lift: 0.8, stain: 2, second: 0xe0103a, floor: 0.4 }, // on pale warm wood: a deep ruby, both ribbons red
};
