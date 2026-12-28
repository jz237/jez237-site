import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';
import {mulberry32} from '../lib/Textures';
import {Stage} from '../lib/Stage';
import {Tools, type Touch} from '../lib/Tools';
import {TUB, offRim, tubHeight} from '../lib/Tub';
import {waterFeatures} from '../lib/Water';

const DT = 1 / 60;
/** The app as far as water can tell: the real animal in the real case, everything that is only seen or heard left out. */
function world(seed: number, at: [number, number, number], trust = .7) {
  const dice = mulberry32(seed); Math.random = dice;
  const h = habitat(), {brain, rig, surface, nav, lizard} = h, said: string[] = [], felt: string[] = [], b = brain as any;
  const insects = {crickets: [] as any[], scattered: 0, scatter() {this.scattered++;}};
  const quiet = new Proxy({}, {get: () => () => {}, set: () => true}) as any;
  const shoot = {axis: new THREE.Vector3(1, 0, 0), samples: [new THREE.Vector3(0, 0, 0), new THREE.Vector3(.03, .045, 0)], sampleWeights: [0, .2], maxBend: .5}, group = new THREE.Group(); group.position.set(-.45, .073, .3);
  const app: any = {brain, rig, surface, nav, lizard, insects, tools: new Tools(), sound: {spray() {}, splash() {}, drip() {}, lap() {}}, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), damp: 0, time: 0, modest: false,
    trust: {level: trust, feel: (w: string) => felt.push(w)}, grains: quiet, treads: {footfalls: []}, habitat: {plants: [{group, shoots: [shoot], bends: [0]}], ground: {material: {}}}, say: (t: string) => said.push(t)};
  app.camera.position.set(0, .3, 1.5);
  app.stage = new Stage(app); app.features = [...waterFeatures(app), app.stage];
  Object.assign(rig.inputs, {x: at[0], z: at[1], heading: at[2], clearance: .95, chestLift: .15}); rig.reset();
  b.bodyTemp = b.envTemp = .6; b.preyT = 1e9; b.setMode('idle', ''); b.boredom = 1e6;
  for (let k = 0; k < 60; k++) rig.update(DT);
  const ground = [surface.kind.slice(), nav.cost.slice()], stands = (surface as any).meshes.length;
  const audit = new Audit(), skin = new SkinAudit(lizard, true); let n = 0;
  const step = () => {
    app.time += DT; brain.envTemp = .55; brain.leavesWet = 0; brain.trust = trust;
    for (const f of app.features) f.before?.(DT);
    brain.update(DT); lizard.root.updateMatrixWorld(true);
    for (const f of app.features) f.after?.(DT);
    // (A paw that paddles in the water stands on nothing.)
    if ((rig.inputs.paddle ?? 0) < .01) audit.sample(rig, surface); else {(audit as any).previous.clear(); (audit as any).head = (audit as any).body = null;}
    if (n++ % 5 === 0) skin.sample(rig, surface, n);
  };
  const run = (seconds: number, until?: () => boolean) => {for (let k = 0; k < seconds * 60; k++) {step(); if (until?.()) return true;} return !until;};
  const sound = () => {
    const r = audit.report() as any, where = JSON.stringify({at, seed, jump: r.jump, head: r.headJump, skin: skin.worst});
    assert.ok(r.slide < 1e-6, 'feet slide ' + r.slide + where); assert.ok(r.anchor < 5e-4, 'soles leave their hold ' + r.anchor + where);
    assert.ok(r.jump < .012, 'the body jumps ' + where); assert.ok(r.headJump < .02, 'the head jumps ' + where); assert.ok(skin.maxPenetration < .004, 'skin goes into something solid ' + where);
  };
  const [mist, bath] = app.features;
  return {ground, stands, app, b, rig, nav, surface, said, felt, insects, step, run, sound, mist, bath, audit};
}
type World = ReturnType<typeof world>;
/** The whole visit of a bath: until it is out of the case again. (Waiting and soaking are cut short: every second of them is like the last.) */
const wholeBath = (w: World, seconds = 150, each?: () => void) => w.run(seconds, () => {
  each?.(); const {bath} = w;
  if (bath.bathing?.soaked > 13 && bath.bathing.act === 'rest') bath.bathing.stay = 13;
  if (bath.over > 3) bath.over = 3;
  if (bath.state === 'in' && !bath.bathing && bath.t > 40 && bath.t < 195) bath.t = 195;
  return bath.state === 'away';
});
function tidy(w: World) {
  assert.ok(w.app.stage.owner === null, "the stage is free"); assert.ok(w.b.water === null); assert.ok(w.bath.overlay === null);
  assert.ok(!w.nav.wet.some((v: number) => v), 'crickets may walk everywhere again'); assert.equal(w.app.scene.children.length, 0);
  assert.equal((w.surface as any).meshes.length, w.stands); assert.equal((w.surface.tailContacts as any).solids.length, w.stands);
  assert.deepEqual([w.surface.kind, w.nav.cost], w.ground, 'neither ground nor ways remember the dish');
}

test('the bath dish is low and gentle enough to be walked over', () => {
  assert.ok(TUB.rim - .073 < .025, 'the rim is no higher than an easy step');
  for (let s = -.05; s < .045; s += .001) assert.ok(Math.abs(tubHeight(s + .001) - tubHeight(s)) / .001 < 1.3, 'no steeper than a paw can stand on');
  assert.ok(TUB.level - TUB.floor > .012 && TUB.level - TUB.floor < .02, 'the water reaches its elbows, not its chin');
  assert.ok(offRim(0, 0) < -.12 && offRim(.3, 0) > .08);
});

test('a dragon at ease walks to the bath, lies in it and climbs out again', () => {
  let bathed = 0;
  for (const [seed, at] of [[3, [-.40, .27, 0]], [11, [.42, .22, 3]]] as [number, [number, number, number]][]) {
    const w = world(seed, at, .95); w.app.tools.pick('bath');
    assert.ok(w.app.stage.owner, 'it is the one big thing in the case');
    let deepest = 0, soaked = false;
    const over = wholeBath(w, 150, () => {if (w.bath.bathing?.phase === 'lie') {soaked = true; deepest = Math.min(deepest, w.rig.mouth.y - TUB.level);}});
    assert.ok(over, 'the dish goes out again by itself: ' + w.said.join(' | ')); tidy(w); w.sound();
    if (soaked) {bathed++; assert.ok(w.felt.includes('bath')); assert.ok(deepest > -.008, 'its mouth stays at the water, not under it: ' + deepest); assert.ok(w.app.features[2].skin.share > .1, 'it comes out wet');
      const {spots} = w.app.features[2].skin as {spots: {under: boolean; leg: boolean; p: THREE.Vector3; wet: number}[]}, wet = (a: typeof spots) => a.reduce((n, s) => n + s.wet, 0) / a.length;
      const legs = wet(spots.filter(s => s.leg)), back = wet(spots.filter(s => !s.under && !s.leg)); assert.ok(legs > .5 && legs > back + .15, `legs ${legs}, back ${back}`);}
  }
  assert.ok(bathed >= 1, 'most go in: ' + bathed);
});

test('asleep, at night, hunting or wary it is told plainly, and the dish does not stay for ever', () => {
  const asleep = world(4, [.35, .1, 2]); asleep.b.night = true; asleep.b.setMode('sleep', 'Asleep'); asleep.app.tools.pick('bath');
  assert.ok(wholeBath(asleep)); assert.match(asleep.said.join(' '), /asleep/); assert.ok(!asleep.felt.includes('bath')); tidy(asleep);
  let kept = 0;
  for (const seed of [2]) {const w = world(seed, [-.42, .2, 0], .05); w.app.tools.pick('bath'); assert.ok(wholeBath(w), w.said.join(' | ')); tidy(w); w.sound(); if (!w.felt.includes('bath')) kept++;}
  assert.ok(kept >= 1, 'a wary one mostly keeps away');
});

test('the bath is not set down on the dragon, and is taken out only when it has left it', () => {
  const w = world(6, [.02, .28, 0]), clear = () => [...w.rig.spinePoints(), ...w.rig.standing(), w.rig.snout, w.rig.tailPoint(9)].every((p: any) => offRim(p.x - w.bath.at.x, p.z - w.bath.at.z) > .02);
  w.app.tools.pick('bath'); assert.equal(w.bath.state, 'away', 'it stands where the dish would be'); assert.match(w.said.join(' '), /in the way/); assert.ok(w.app.tools.get('bath')!.on!(), 'chosen all the same');
  assert.ok(w.run(25, () => w.bath.state === 'in'), 'it makes room'); assert.ok(clear(), 'and nothing of it is under the dish'); w.sound();
  const v = world(3, [-.40, .27, 0], .95); v.app.tools.pick('bath');
  assert.ok(v.run(90, () => v.bath.bathing?.phase === 'lie'), 'it lies in the bath');
  v.run(3); v.app.tools.pick('bath');
  assert.ok(v.run(60, () => {if (v.bath.state === 'going' && v.bath.t < .4) assert.ok(v.rig.standing().every((p: any) => offRim(p.x - v.bath.at.x, p.z - v.bath.at.z) > .03)); return v.bath.state === 'away';}), 'and comes out when asked'); v.sound(); tidy(v);
});

test('a fright or a cricket in the bath leaves nothing behind', () => {
  const w = world(3, [-.40, .27, 0], .95); w.app.tools.pick('bath'); assert.ok(w.run(90, () => w.bath.bathing?.phase === 'wade'));
  w.run(1.2); w.b.setMode('idle', 'Watching'); w.run(2); assert.ok(wholeBath(w)); tidy(w); w.sound();
});

test('the dish is held up while something is under it, and taken away again if that stays', () => {
  const w = world(5, [-.45, .3, 3.1]); w.app.tools.pick('bath'); w.insects.crickets.push({eaten: false, pos: new THREE.Vector3(w.bath.at.x, .08, w.bath.at.z)});
  let low = 1; assert.ok(w.run(15, () => {if (w.app.time > .1 && w.bath.state !== 'away') low = Math.min(low, w.bath.tub.mesh.position.y); return w.bath.state === 'away';}));
  assert.ok(low > .08, 'never down on it: ' + low); assert.match(w.said.join(' '), /no room/); tidy(w);
});

const spray = (w: World, p: THREE.Vector3): Touch => {const ray = new THREE.Raycaster(); ray.set(w.app.camera.position.clone(), p.clone().sub(w.app.camera.position).normalize()); return {event: {} as PointerEvent, ray, point: p.clone()};};

test('in fine spray it shuts its eyes, lifts its head, licks its snout and dries again', () => {
  const w = world(8, [.05, .25, .2], .8); w.app.tools.pick('mist');
  const rest = w.rig.snout.y, tool = w.app.tools.active!; assert.equal(tool.press!(spray(w, w.rig.snout)), true); let high = 0; w.run(2.6, () => {high = Math.max(high, w.rig.snout.y); return false;}); tool.release!(null);
  assert.equal(w.b.act, 'water'); assert.ok(w.rig.inputs.lid < .2, 'eyes shut'); assert.ok(w.app.damp > 4); assert.ok(w.insects.scattered > 3);
  const thirst = w.b.needs.thirst; let tongue = 0; w.run(9, () => {tongue = Math.max(tongue, w.rig.inputs.tongue); return w.b.act !== 'water';});
  assert.ok(high > rest + .004, `it lifts its head: ${rest} ${high}`); assert.ok(tongue > .4, 'it licks'); assert.ok(w.b.needs.thirst < thirst, 'and that is a drink'); assert.ok(w.app.tools.active === tool);
  const {skin, sand} = w.app.features[2]; assert.ok(skin.share > .05 && sand.any); w.sound(); w.app.tools.pick(null);
  w.b.setMode('sleep', 'Asleep'); for (let k = 0; k < 260 * 60; k++) {w.app.time += DT; w.mist.before(DT); w.app.features[2].after(DT);}
  assert.equal(skin.most, 0); assert.ok(!sand.any && !w.mist.any, 'everything has dried'); assert.ok(w.app.damp < 1.5); assert.equal(w.b.leafTips.length, 0);
});

test('too much spray and it walks out; asleep it sleeps on; a wet leaf draws it', () => {
  const w = world(12, [.05, .25, .2], .1); w.app.tools.pick('mist'); const tool = w.app.tools.active!; let left = false;
  tool.press!(spray(w, w.rig.snout)); const start = {x: w.rig.inputs.x, z: w.rig.inputs.z}; w.run(25, () => left = w.felt.includes('pestered')); tool.release!(null);
  assert.ok(left, 'it has had enough'); w.run(8); assert.ok(Math.hypot(w.rig.inputs.x - start.x, w.rig.inputs.z - start.z) > .12, 'it goes somewhere else'); w.sound();
  const s = world(13, [.3, .1, 2]); s.b.night = true; s.b.setMode('sleep', 'Asleep'); s.app.tools.pick('mist'); s.app.tools.active!.press!(spray(s, s.rig.snout)); s.run(4); s.app.tools.pick(null);
  assert.equal(s.b.act, 'sleep'); assert.equal(s.mist.held, false); s.sound();
  let drank = 0;
  for (const seed of [1, 2]) {
    const v = world(seed, [-.1, .3, 3.1], .9); v.app.tools.pick('mist'); v.b.needs.thirst = .3; v.app.tools.active!.press!(spray(v, new THREE.Vector3(-.42, .118, .3))); v.run(3); v.app.tools.pick(null);
    assert.ok(v.b.leafTips.length > 0, 'a drop hangs from the leaf'); if (v.run(20, () => v.b.act === 'sip')) {drank++; v.run(7);} v.sound();
  }
  assert.ok(drank >= 1, 'it drinks from a leaf now and then');
});

test('laps from the bowl make rings and drops, and the chin drips on for a while and no longer', async () => {
  const {BowlWater, SECTION, bowlGeometry, OVAL} = await import('../lib/WaterBowl'), {Drinking} = await import('../lib/Drinking'), {POOL, WATER_LEVEL} = await import('../lib/Ground');
  const bowl = new BowlWater(), scene = new THREE.Scene(), added: any[] = []; let drips = 0, seed = 1, laps = 0; const random = () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
  const app: any = {brain: {act: 'drink', onLap: () => laps++}, habitat: {water: bowl}, scene, time: 100, lizard: {tongueShown: new THREE.Vector3(POOL.cx, WATER_LEVEL, POOL.cz), chinShown: (o: THREE.Vector3) => o.set(POOL.cx, WATER_LEVEL + .03, POOL.cz)}, rig: {headForward: new THREE.Vector3(1, 0, 0)}, surface: {heightAt: () => .08}, sound: {drip: () => drips++}};
  const d = new Drinking(app, {random, breathe() {}, air: {add: (p: THREE.Vector3, v: THREE.Vector3, ...r: number[]) => added.push([p.clone(), v.clone(), ...r])}} as any), run = (s: number) => {for (let i = 0; i < s * 60; i++) {app.time += 1 / 60; d.after(1 / 60); d.draw();}};
  run(1); assert.equal(scene.children.length, 0, 'nothing of it before the first lap');
  app.brain.onLap(new THREE.Vector3()); assert.equal(laps, 1, 'what was there before is still called'); assert.ok(added.length >= 5); for (const [p, v] of added) assert.ok(v.y > .1 && v.y < .9 && Math.abs(p.y - WATER_LEVEL) < .002);
  for (let i = 0; i < 12; i++) {app.brain.onLap(new THREE.Vector3()); run(.5);} app.brain.act = 'idle'; drips = 0; run(8); assert.ok(drips >= 2 && drips < 14, `${drips} drips`); run(30); const n = drips; run(20); assert.equal(drips, n); assert.equal(scene.children[0].visible, false);
  // The bowl that is seen lies where the feet feel the other one.
  const p = bowlGeometry().attributes.position, line = SECTION; for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i)), y = p.getY(i); if (r < .066) continue; let near = Infinity;
    for (let k = 1; k < line.length; k++) {const [a, b] = [line[k - 1], line[k]], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((r - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l)); near = Math.min(near, Math.hypot(r - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1])));}
    assert.ok(near < .0016, `${near} m apart`);
  }
  assert.ok(bowl.holds(POOL.cx + .06, POOL.cz) && !bowl.holds(POOL.cx, POOL.cz + .06) && OVAL < 1);
});
