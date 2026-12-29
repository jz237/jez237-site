// Everything that stands, floats or flows in a hollow: crystals and creatures of the walls, the liquid, the chimes, gates, wells and the way out.
import { Batch } from './props-batch.js'; import { Scatter } from './props-scatter.js'; import { Liquid } from './props-liquid.js'; import { SetPieces } from './props-set.js';
export function createProps(G) {
  const scatter = new Scatter(G), liquid = new Liquid(G), sets = new SetPieces(G); let level = null;
  G.gfx.preRender.push(() => { if (!level) return; if (G.level !== level) { api.reset(); return; } const cam = G.gfx.camera; cam.updateMatrixWorld(); Batch.view(cam, G.world.sight, G.gfx.q.near); scatter.render(cam); sets.render(cam); });
  G.events.on('carve', e => { if (level) { scatter.carved(e); liquid.carved(e); } });
  const api = {
    scatter, liquid, sets,
    load(l) { level = l; scatter.load(l); sets.load(l); liquid.load(l); },
    update(dt) { if (!level) return; scatter.update(dt); sets.update(dt); liquid.update(dt); },
    reset() { level = null; scatter.reset(); sets.reset(); liquid.reset(); },
    setChime: (i, s) => sets.setChime(i, s), setGate: v => sets.setGate(0, v), setExitGate: v => sets.setGate(1, v), setExit: on => sets.setExit(on),
    // Turns chime i by an angle about an axis, round a point pivotY metres above its middle: body, light, what is hit and what is bumped into. Stays so until told otherwise, 0 puts it straight. moveChime(i, v) hangs it somewhere else, moveChime(i, null) back at home
    leanChime: (i, angle, axis, pivotY = 8) => sets.leanChime(i, angle, axis, pivotY), moveChime: (i, v) => sets.moveChime(i, v),
    // Touch the liquid at a place: power 0..1.5
    ripple: (pos, power) => liquid.ripple(pos, power),
    get chimeTargets() { return sets.targets; }
  };
  return api;
}
