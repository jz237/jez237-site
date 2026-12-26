// Light for generated courses. A dream borrows one of the six worlds; this adds the hour of day its word asked for.
// Importing this file once wraps each world's setup(); courses without a `mood` are untouched.
import workbench from './workbench.mjs'; import clockwork from './clockwork.mjs'; import porcelain from './porcelain.mjs'; import papersky from './papersky.mjs'; import sweetshop from './sweetshop.mjs'; import starglass from './starglass.mjs';
import { THREE } from '../view/kit.mjs'; import { HOURS } from '../dream/words.mjs'; import { dressed, pads } from '../dream/dress.mjs'; import { SCENES, weather } from '../dream/scenes.mjs';
const rgb = (c) => (Array.isArray(c) ? c : [(c >> 16) & 255, (c >> 8) & 255, c & 255]), hex = ([r, g, b]) => (Math.round(Math.min(255, Math.max(0, r))) << 16) | (Math.round(Math.min(255, Math.max(0, g))) << 8) | Math.round(Math.min(255, Math.max(0, b)));
export function mooded(look, mood) {
  const h = mood && HOURS[mood.hour]; if (!h) return look; const a = (h.turn * Math.PI) / 180, [x, y, z] = look.sun.dir, G = look.grade || {}, g = G.gain || [1, 1, 1];
  return { ...look, sun: { ...look.sun, dir: [x * Math.cos(a) - z * Math.sin(a), y * h.low, x * Math.sin(a) + z * Math.cos(a)], color: typeof look.sun.color === 'number' ? hex(rgb(look.sun.color).map((v, i) => v * h.sun[i])) : look.sun.color, power: look.sun.power * h.power }, exposure: (look.exposure ?? 1) * h.exposure, grade: { ...G, gain: g.map((v, i) => v * h.gain[i]), saturation: (G.saturation ?? 1.06) * (h.saturation ?? 1) } };
}
const plain = (course, kit) => { const G = new THREE.Group(); if (course.baseY !== null) G.add(kit.plinth(course)); return { object: G }; };
for (const t of [workbench, clockwork, porcelain, papersky, sweetshop, starglass]) {
  if (t.dreamy || !t.setup) continue; const setup = t.setup, decor = t.decor; t.dreamy = true; t.setup = function (kit, course) { kit.dream = course?.dream || null; const look = mooded(setup.call(this, kit, course), course?.mood); if (course?.dream) { delete look.post; if (t.id === 'clockwork') { look.envPower = (look.envPower ?? 1) * 1.45; look.hemi = { ...look.hemi, power: (look.hemi?.power ?? 0.3) * 1.82 }; } } return look; };
  const own = t.pieces || {}, mover = own.mover; t.pieces = { ...own, mover: (d, kit, mats) => mover?.(d, kit, mats) || (kit.dream ? dressed(d, kit, t.id) : null) };
  t.decor = function (course, kit, mats) { if (!course.dream) return decor?.call(this, course, kit, mats) || null; const own = SCENES[t.id]; let d; try { d = (own || decor || plain).call(this, course, kit, mats) || plain(course, kit); } catch (e) { console.error('Dream scenery failed, using a plain stand', e); d = plain(course, kit); } const w = weather(course, kit); if (w) d.object.add(w); const a = pads(course, kit); if (a) d.object.add(a); return d; };
}
export default mooded;
