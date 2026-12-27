import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as THREE from 'three';
import type {Arrangement} from '../lib/Places';

/** Just enough of a page for the habitat to be built in: its stones are worked
 * out, its pictures stay blank. */
function blankPage() {
  const pen: any = new Proxy({}, {get: () => () => ({data: new Uint8ClampedArray(4), addColorStop() {}}), set: () => true});
  const paper = () => ({width: 1, height: 1, style: {}, getContext: () => pen, addEventListener() {}, removeEventListener() {}});
  (globalThis as any).document ??= {createElement: paper, createElementNS: paper};
}

/**
 * The habitat's own solids with the furniture anywhere: everything is built as
 * in the page, only the driftwood (carved from a picture that node cannot read)
 * is taken from the recorded meshes and stood at its place. To be called before
 * anything else imports lib/Layout.
 */
export async function arranged(arrangement: Arrangement | null) {
  if (arrangement) (globalThis as any).arrangement = arrangement;
  blankPage();
  const {Habitat} = await import('../lib/Habitat'), {Dish} = await import('../lib/Dish'), {FOOD_DISH} = await import('../lib/FoodTray'), {groundHeight} = await import('../lib/Ground'), {LOG} = await import('../lib/Layout');
  const scene = new Habitat(); scene.ready.catch(() => {});
  const dish = new Dish({heightAt: groundHeight}, FOOD_DISH.x, FOOD_DISH.z);
  const recorded = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/habitat-collision.json.gz', import.meta.url))).toString());
  const both = new THREE.MeshBasicMaterial({side: THREE.DoubleSide});
  const wood = recorded.hard.filter((h: any) => h.kind === 2).map((h: any) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(h.positions, 3)); g.setIndex(h.indices); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, both); mesh.name = h.name; mesh.position.set(LOG.x, 0, LOG.z); return {mesh, kind: 2};
  });
  const stone = [...scene.hard, {mesh: dish.bowl, kind: 1}].filter(h => h.kind !== 2);
  // Solid from both sides, as the recorded ones are.
  const hard = [...stone.slice(0, -1), ...wood, ...stone.slice(-1)].map(({mesh, kind}) => {
    mesh.updateMatrixWorld(true); const own = new THREE.Mesh(mesh.geometry, both); own.name = mesh.name; own.applyMatrix4(mesh.matrixWorld); own.updateMatrixWorld(true); return {mesh: own, kind};
  });
  return {hard, obstacles: scene.obstacles, scene, dish, recorded};
}

/**
 * A dragon that lives in the case so arranged for a while, by the same rules as
 * everywhere: it is sent to everything it needs in a different order for every
 * seed (lamp, hide, water, greens, a walk, crickets, a night), and then left to
 * itself. Says what went wrong; `limits` are those of the other tests.
 */
export async function lives(arrangement: Arrangement | null, seed: number, alone = 2, tasks = ['bask', 'hide', 'water', 'greens', 'walk', 'hunt', 'glass', 'bask', 'hunt', 'hide', 'walk', 'greens', 'water', 'night']) {
  const {hard, obstacles, dish} = await arranged(arrangement);
  const {habitat, Audit, SkinAudit} = await import('./locomotion-fixture'), {Cricket} = await import('../lib/Insects'), {BASK} = await import('../lib/Ground'), {HIDE, FRONT} = await import('../lib/Layout');
  const random = Math.random; let state = seed * 7919 >>> 0, other = seed * 104729 >>> 0;
  Math.random = () => {state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296;};
  const dice = () => {other = (Math.imul(other, 1664525) + 1013904223) >>> 0; return other / 4294967296;};
  try {
    const a = habitat({hard, obstacles}), b = a.brain as any, r = a.rig as any, I = r.inputs, audit = new Audit(), skin = new SkinAudit(a.lizard, true);
    const faults: string[] = [], times: Record<string, number[]> = {}; let crickets: any[] = [], t = 0, caught = 0, still = 0, vain = 0, walked = 0, longest = 0;
    const fault = (what: string) => {if (!faults.some(f => f.split(' ')[0] === what.split(' ')[0])) faults.push(`${what} | ${t.toFixed(0)} s, ${doing}, ${b.mode}/${b.status} at ${I.x.toFixed(3)},${I.z.toFixed(3)} h${I.heading.toFixed(2)}`);};
    let doing = 'start'; const ref = {x: I.x, z: I.z, h: I.heading}, ref2 = {...ref}, swing = [0, 0, 0, 0];
    b.insects.available = () => crickets.filter(c => !c.eaten && !c.caught && (!c.airborne || c.pos.y < .4));
    b.insects.nearest = (p: THREE.Vector3) => b.insects.available().sort((c: any, d: any) => c.pos.distanceToSquared(p) - d.pos.distanceToSquared(p))[0] ?? null;
    b.dish = dish; b.cameraPos.set(.015, .64, 3.2); b.bodyTemp = b.envTemp = .55; b.heat = 1;
    const turn = (h: number, g: number) => Math.abs(Math.atan2(Math.sin(h - g), Math.cos(h - g)));
    const step = () => {
      const dt = 1 / 60; t += dt; a.brain.night ||= false;
      const shade = a.surface.roofed(I.x, I.z), lamp = (1 - THREE.MathUtils.smoothstep(Math.hypot(I.x - BASK.x, I.z - BASK.z), .05, .29)) * (shade ? .04 : 1) * (b.night ? 0 : 1);
      b.heat = b.night ? 0 : 1; b.lampOnIt = lamp; b.envTemp = THREE.MathUtils.clamp(.19 + (b.night ? 0 : .2) + .43 * lamp - (shade ? .04 : 0), 0, 1);
      for (const c of crickets) c.update(dt, a.surface, a.nav);
      const {x, z} = I; b.update(dt); a.surface.sand.relax(dt, {x: I.x, z: I.z, r: .18}); audit.sample(r, a.surface); walked += Math.hypot(I.x - x, I.z - z);
      if (crickets.some(c => c.caught && !c.counted && (c.counted = true))) caught++;
      crickets = crickets.filter(c => !c.eaten);
      const moving = b.mode === 'travel' || b.mode === 'hunt' && (b.huntPhase === 'approach' || b.huntDeparture), on = (q: typeof ref) => Math.hypot(I.x - q.x, I.z - q.z) > .003 || turn(I.heading, q.h) > .06;
      if (on(ref) || !moving) {still = 0; Object.assign(ref, {x: I.x, z: I.z, h: I.heading});} else still += dt;
      if (on(ref2)) {vain = 0; Object.assign(ref2, {x: I.x, z: I.z, h: I.heading});} else if (moving) vain += dt;
      longest = Math.max(longest, still);
      (globalThis as any).trace?.(t, doing, a, dt);
      if (still > 8) fault(`stands ${still.toFixed(0)} s`); if (vain > 15) fault('gets-nowhere');
      r.legs.forEach((l: any, k: number) => {swing[k] = l.swing ? swing[k] + dt : 0; if (swing[k] > (r.digging && l === r.dig.leg ? 6 : 2.5)) fault('foot-in-the-air');});
      if (r.legs.filter((l: any) => !l.swing).length < 2) fault('no-stance');
      if (audit.maxFloat > .0005 || audit.maxPenetration > .0005) fault(`soles ${audit.maxFloat} ${audit.maxPenetration}`);
      if (audit.maxSlide > .0001) fault(`slide ${audit.maxSlide}`); if (audit.maxJump > .01) fault(`jump ${audit.maxJump}`); if (audit.maxLimbError > .00015) fault('limb');
      if (Math.round(t * 60) % 12 === 0) {skin.sample(r, a.surface, Math.round(t * 60)); if (skin.maxPenetration > .003) fault(`skin ${JSON.stringify(skin.worst)} ${skin.maxPenetration.toFixed(4)}`);}
    };
    const {livable} = await import('../lib/Arrange'), way = livable(b);
    for (let i = 0; i < 30; i++) step();
    const order = tasks.map(name => ({name, at: name === 'night' ? 2 : dice()})).sort((p, q) => p.at - q.at);
    for (const {name} of order) {
      doing = name; b.boredom = 1e6; b.night = false; b.needs.fatigue = 0; b.needs.satiety = .3; b.needs.thirst = 0; b.meal = null;
      // It ends what it is about first.
      for (let i = 0; i < 25 * 60 && (['drink', 'graze', 'dig', 'startle'].includes(b.mode) || b.mode === 'hunt' || r.motion.transferring); i++) step();
      const from = t; let done = () => false, limit = 100, idle = 0, again = () => {};
      const near = (x: number, z: number, by = .05) => Math.hypot(I.x - x, I.z - z) < by && b.mode !== 'travel';
      const go = (p: readonly number[], then: string, facing?: number) => {again = () => go(p, then, facing); if (!b.goTo(p[0], p[1], then)) fault(`no-way ${name} ${p}`); const goal = [...(b.goal ?? p)]; done = () => near(goal[0], goal[1]) || then !== 'idle' && b.mode === then; if (facing !== undefined) b.faceHeading = facing;};
      if (name === 'bask') {go(b.baskSpot, 'bask', b.baskSpot[2]); limit = 150;}
      if (name === 'hide') go(b.sleepSpot, 'idle');
      if (name === 'glass') go([(dice() - .5), FRONT - .155], 'idle');
      if (name === 'walk') {const p = a.nav.randomPoint(dice)!; go(p, 'idle');}
      if (name === 'water') {const p = b.drinkSpot(); if (!p) fault('no-way water'); else {let was = false; go(p, 'drink', p[2]); const first = again; again = () => {first(); done = drunk;}; const drunk = done = () => {was ||= b.mode === 'drink'; return was && b.mode !== 'drink';}; limit = 130;}}
      if (name === 'greens') {dish.refill(); b.bodyTemp = Math.max(b.bodyTemp, .5); const full = dish.remaining; b.serveGreens(); again = () => b.serveGreens(); done = () => {if (dish.remaining < full - 2) b.needs.greens = 0; return dish.remaining < full - 2 && b.mode !== 'graze';}; limit = 160;}
      if (name === 'hunt') {
        b.needs.satiety = .2; const p = a.nav.randomPoint(dice)!; const c: any = new Cricket(new THREE.Vector3(p[0], .4, p[1])); crickets.push(c); b.boredom = 0;
        done = () => c.caught && c.eaten || t - from > 45 && b.mode !== 'hunt'; limit = 90;
      }
      if (name === 'night') {b.night = true; b.restInHide(); done = () => b.mode === 'sleep'; limit = 150;}
      let i = 0; for (; i < limit * 60 && !done(); i++) {
        // (A cricket on the way comes first; then it goes on with what it was sent to do.)
        step(); idle = b.mode === 'idle' && !b.path.length ? idle + 1 : 0; if (idle > 150) {idle = 0; again();}
      }
      if (!done()) fault(`unfinished-${name}`);
      (times[name] ??= []).push(+(t - from).toFixed(0));
      if (name === 'hunt' && crickets.length > 3) crickets.shift();
      if (name === 'night') {for (let k = 0; k < 5 * 60; k++) step(); b.night = false;}
    }
    doing = 'alone'; b.boredom = 0; b.needs.greens = .8; b.needs.thirst = .6;
    for (let i = 0; i < alone * 3600; i++) step();
    return {faults, livable: way, times, caught, walked: +walked.toFixed(1), seconds: Math.round(t), longest: +longest.toFixed(1), skin: +(skin.maxPenetration * 1000).toFixed(2), slide: audit.maxSlide, jump: +(audit.maxJump * 1000).toFixed(2), hide: HIDE.x};
  } finally {Math.random = random;}
}
