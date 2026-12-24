import * as THREE from 'three';
import { U, v3, LANE } from './common.js';
import { Engine, TIERS } from './engine.js';
import { Sky, noise3, threads } from './sky.js';
import { loadAll } from './assets.js';
import { build, W } from './world.js';
import { buildCar, fit, C } from './car.js';
import { buildSigns } from './signs.js';
import { Film, END } from './film.js';
import { when } from './warp.js';
import { Reveal } from './reveal.js';
import { Garage } from './garage.js';
import { Eras } from './eras.js';
import { Town } from './town.js';
import { Roads } from './roads.js';
import { Space } from './space.js';
import { Street } from './street.js';

export async function start({ canvas, base = './assets/', onProgress, tier }) {
  const e = new Engine(canvas), r = e.r; U.uNoise3.value = noise3(r); const { tex, glb } = await loadAll(base, r, onProgress);
  glb.car = fit(glb.car, { size: 4.95, yaw: Math.PI / 2 }); glb.car0 = glb.car.clone(true); glb.handaxe2 = glb.handaxe.clone(true);
  const world = build(tex), car = buildCar(tex, glb), signs = buildSigns(tex), sky = new Sky(); sky.u.uThread.value = threads(r, U.uNoise3.value);
  e.near.add(world.group, signs.group, car.exterior); e.cabin.add(car.cabin);
  const film = new Film({ e, world, car, signs, sky, tex, glb });
  film.reveal = new Reveal({ e, tex, glb }); film.garage = new Garage({ e, tex, glb }); const app = { e, tex, glb, film, world, signs, kit: new Street(tex.streetData) }; film.eras = new Eras(app); film.town = new Town(app); film.roads = new Roads(app); film.space = new Space(app);
  const resize = (w = innerWidth, h = innerHeight, d = devicePixelRatio) => { if (e.size(w, h, d, tier || e.tierName, film.drs || 1)) { W.uRefl.value = e.refl.texture; C.uMir.value = e.mirror.texture; } };
  resize(); addEventListener('resize', () => resize());
  return { THREE, e, film, world, car, signs, sky, resize, U, W, C, setTier(t) { tier = t; resize(); }, end: END, when };
}
