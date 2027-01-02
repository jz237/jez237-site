import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';
import {HandVisit} from '../lib/HandVisit';
import {Mirror} from '../lib/Mirror';
import {Stage} from '../lib/Stage';
import {mulberry32} from '../lib/Textures';
import {Tools} from '../lib/Tools';
import {offRim} from '../lib/Tub';
import {waterFeatures} from '../lib/Water';

const quiet: any = new Proxy(function() {}, {get: (_t, k) => k === Symbol.toPrimitive ? () => 0 : quiet, apply: () => quiet, set: () => true});
Object.assign(globalThis, {location: {search: ''}, matchMedia: () => ({matches: false}), document: {createElement: () => ({width: 0, height: 0, getContext: () => quiet})}});

export type Name = 'bath' | 'hand' | 'mirror';
/** The real animal in the real case with everything big a visitor can bring in, and nothing drawn or heard. */
export function stage(seed: number, at: readonly [number, number, number], trust = .95, scene?: Parameters<typeof habitat>[0]) {
  Math.random = mulberry32(seed);
  const h = habitat(scene), {brain, rig, surface, nav, lizard} = h, said: string[] = [], b = brain as any;
  const insects = {crickets: [] as any[], others: [] as any[], available: () => [...insects.crickets, ...insects.others].filter((c: any) => !c.caught), scatter() {}, nearest: () => null};
  b.insects = insects;
  const app: any = {brain, rig, surface, nav, lizard, insects, tools: new Tools(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), damp: 0, time: 0, modest: false, raised: new THREE.Vector3(),
    sound: {spray() {}, splash() {}, drip() {}, lap() {}}, trust: {level: trust, feel() {}}, grains: quiet, treads: {footfalls: []}, renderer: {shadowMap: {}}, habitat: {plants: [], ground: {material: {}}, panes: {children: []}, sand: {}}, say: (t: string) => said.push(t)};
  app.camera.position.set(0, .35, 1.4);
  app.stage = new Stage(app); const mirror: any = new Mirror(app), hand: any = new HandVisit(app), water = waterFeatures(app), bath = water[1] as any; hand.prepare();
  app.features = [app.stage, mirror, hand, ...water];
  Object.assign(rig.inputs, {x: at[0], z: at[1], heading: at[2], clearance: .95, chestLift: .15}); rig.reset();
  b.bodyTemp = b.envTemp = .6; b.preyT = 1e9; b.needs.prey = 0; b.needs.greens = .1; b.setMode('idle', ''); b.boredom = 0; b.holdFor = 60; b.lastDig = 1e9;
  for (let k = 0; k < 60; k++) rig.update(1 / 60);
  const all = {bath, hand, mirror}, audit = new Audit(), skin = new SkinAudit(lizard, true); let n = 0;
  const maps = () => ({height: surface.height.slice(), top: surface.top.slice(), base: surface.baseHeight.slice(), kind: surface.kind.slice(), normal: surface.normal.slice(), cost: nav.cost.slice(), wet: Array.from(nav.wet as ArrayLike<number>)});
  const before = maps(), solids = (surface as any).meshes.length, tails = (surface.tailContacts as any).solids.length;
  /** Every way in which more than one thing was in the case, or something was left of an earlier one. */
  const faults = new Set<string>();
  const step = () => {
    app.time += 1 / 60; brain.envTemp = .55; brain.trust = trust; b.lastDig = 1e9; b.cameraPos.copy(app.camera.position);
    for (const f of app.features) f.before?.(1 / 60);
    brain.update(1 / 60); lizard.root.updateMatrixWorld(true);
    for (const f of app.features) f.after?.(1 / 60);
    const inn = Object.entries(all).filter(([, f]) => f.inside).map(([k]) => k);
    if (inn.length > 1) faults.add('together: ' + inn);
    if ((surface as any).meshes.length > solids + 1) faults.add('two solids');
    if ((rig.inputs.paddle ?? 0) < .01) audit.sample(rig, surface); else {(audit as any).previous.clear(); (audit as any).head = (audit as any).body = null;}
    if (n++ % 6 === 0) skin.sample(rig, surface, n);
  };
  const run = async (seconds: number, until?: () => unknown) => {
    for (let k = 0; k < seconds * 60; k++) {step(); if (k % 15 === 0) await new Promise(go => setImmediate(go)); if (until?.()) return true;}
    return !until;
  };
  /** Nothing is left of anything: the ground, the ways and the solids are to the last bit what they were. */
  const clean = (what: string) => {
    assert.equal(app.stage.owner, null, what + ': the stage is free'); assert.equal(app.scene.children.length, 0, what + ': nothing is to be seen'); assert.equal((surface as any).meshes.length, solids); assert.equal((surface.tailContacts as any).solids.length, tails); assert.equal((surface as any).bare.size, 0); assert.equal((nav as any).bare.size, 0);
    for (let k = 0; k < 2; k++) surface.sand.relax(1e5, {x: 9, z: 9, r: 0});
    const now = maps(); for (const k of Object.keys(before) as (keyof typeof before)[]) assert.deepEqual(now[k], before[k], `${what}: ${k} is as it was`);
  };
  const sound = (what: string) => {
    const r = audit.report() as any, worst = JSON.stringify({j: r.worstJump.frame, h: r.worstHeadJump.frame, skin: skin.worst});
    assert.deepEqual([...faults], [], what);
    assert.ok(r.slide < 1e-4 && r.anchor < 1e-3, `${what}: a paw slides ${r.slide} ${r.anchor}`); assert.ok(r.jump < .012 && r.headJump < .02, `${what}: it leaps ${r.jump} ${r.headJump} ${worst}`); assert.ok(skin.maxPenetration < .006, `${what}: skin in something solid ${skin.maxPenetration} ${worst}`);
  };
  /** In the middle of what one does with it. */
  const reached: Record<string, () => unknown> = {
    taste: () => bath.bathing?.phase === 'taste', lie: () => bath.bathing?.soaked > 5, climb: () => hand.manners.phase === 'mount' && hand.manners.aboard, held: () => app.raised.y > .1, bob: () => b.rival?.phase === 'bob',
  };
  const clear = (name: Name) => {
    const over = name === 'bath' ? (p: any) => offRim(p.x - bath.at.x, p.z - bath.at.z) < -.01 : name === 'hand' ? (p: any) => hand.covers(hand.place.x, hand.place.z, p.x, p.z, -.01) : () => false;
    return ![rig.snout, ...rig.spinePoints(), ...rig.standing()].some(over);
  };
  return {...all, all, app, b, rig, surface, nav, insects, said, faults, step, run, clean, sound, reached, clear, pick: (n: Name) => app.tools.pick(n), lit: (n: Name) => !!app.tools.get(n).on()};
}
/** Where it starts from, so that it soon comes to a bath, the hands or a mirror. */
export const START = {bath: [-.40, .27, 0], hand: [.24, .30, 1], mirror: [.05, .29, -.3]} as const;
