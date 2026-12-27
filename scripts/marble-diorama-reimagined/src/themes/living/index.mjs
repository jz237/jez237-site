// Something alive in every world, and an end of its own for every finish.
// Importing this file once wraps each theme's decor(): the scenery stays exactly as it was and gains a small group named
// 'living'. A living thing is made by make(course, kit, S) -> { object, update(dt, env, t), finish?(env) }; S is the survey
// of the course (what stands where, where the marble goes), so the same creatures also find their places in a dream.
// t counts the seconds since a marble came home and is -1 before that. Nothing here is solid: the race never notices.
import workbench from '../workbench.mjs'; import clockwork from '../clockwork.mjs'; import porcelain from '../porcelain.mjs'; import papersky from '../papersky.mjs'; import sweetshop from '../sweetshop.mjs'; import starglass from '../starglass.mjs'; import railway from '../railway.mjs'; import classic from '../classic.mjs';
import { THREE, U } from '../../view/kit.mjs'; import { MODE } from '../../sim/sim.mjs'; import { survey } from '../../dream/scenes.mjs'; import { smooth, clamp } from '../../sim/math.mjs';
import { mice } from './mice.mjs'; import { birds } from './birds.mjs'; import { whale } from './whale.mjs'; import { dragon } from './dragon.mjs'; import { balloons } from './balloons.mjs'; import { rays } from './rays.mjs'; import { fox } from './fox.mjs'; import { museum } from './museum.mjs';
const MAKE = new Map([[workbench, mice], [clockwork, birds], [porcelain, whale], [papersky, dragon], [sweetshop, balloons], [starglass, rays], [railway, fox], [classic, museum]]);
export function alive(scene, make, course, kit) {
  let life; try { life = make(course, kit, survey(course)); } catch (e) { console.error('Nothing alive here', e); return scene; }
  const G = new THREE.Group(), before = scene.update; G.name = 'living'; G.add(life.object); scene.object.add(G); scene.life = life; let t = -1; life.grown = 0;
  scene.update = function (dt, env) { before?.call(scene, dt, env); const g = (life.grown = smooth(clamp((U.build.value - 0.95) / 0.22, 0, 1))); G.visible = g > 0; if (!g) { t = -1; return; } let home = false; for (const m of env.info) if (m.mode === MODE.finished) home = true; if (!home) t = -1; else if (t < 0) { t = 0; try { life.finish?.(env); } catch (e) { console.error('No celebration', e); } } else t += dt; life.t = t; if (life.lost) return; try { life.update(dt, env, t, g); } catch (e) { life.lost = true; life.object.visible = false; console.error('Something alive here stopped', e); /* never the race */ } };
  return scene;
}
for (const [theme, make] of MAKE) { if (theme.living || !theme.decor) continue; theme.living = true; const decor = theme.decor; theme.decor = function (course, kit, mats) { const d = decor.call(this, course, kit, mats); return d?.object ? alive(d, make, course, kit) : d; }; }
