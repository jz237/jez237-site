import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {START, stage, type Name} from './stage-fixture';
import {Ball} from '../lib/Round';
import {SurfaceKind} from '../lib/Surface';
import {offRim} from '../lib/Tub';

/** What may come between while one thing waits for another. */
const between: Record<string, (w: ReturnType<typeof stage>) => void> = {
  night: w => {w.b.night = true; w.b.heat = 0; w.b.restInHide();},
  sleep: w => {w.b.night = true; w.b.heat = 0; w.b.setMode('sleep', 'Asleep');},
  fright: w => w.b.startle(w.rig.snout.clone().add(new THREE.Vector3(.1, 0, 0))),
};
test('night, sleep or a fright while something waits: it comes in all the same, or is told off, and nothing is left', async () => {
  for (const [name, first, phase, second] of [['night', 'bath', 'lie', 'hand'], ['night', 'hand', 'held', 'bath'], ['sleep', 'hand', 'climb', 'mirror'], ['sleep', 'bath', 'lie', 'mirror'], ['fright', 'bath', 'taste', 'hand'], ['fright', 'hand', 'climb', 'bath'], ['fright', 'mirror', 'bob', 'bath']] as [string, Name, string, Name][]) {
    const w = stage(6, START[first] as never), what = `${name} in ${phase}, then ${second}`; w.pick(first);
    assert.ok(await w.run(110, () => {if (w.b.rival) w.b.rival.answer = 'threat'; return w.reached[phase]();}), what); w.pick(second); await w.run(.7); between[name](w);
    assert.ok(await w.run(95, () => !w.app.stage.next), what + ': it does not wait for ever'); assert.ok(!w.all[first].inside, what + ': the first is gone');
    if (w.lit(second)) w.pick(second);
    assert.ok(await w.run(60, () => !w.app.stage.owner), what); w.clean(what); w.sound(what);
  }
});

test('neither dish nor hands come down on a ball: it is rolled aside', async () => {
  for (const name of ['bath', 'hand'] as const) {
    const w = stage(9, [-.62, .05, 2]); w.pick(name); const big = w.all[name], at = name === 'bath' ? big.at : {x: big.place.x, z: big.place.z - .06};
    const ball = new Ball(new THREE.Vector3(at.x + .02, w.surface.heightAt(at.x + .02, at.z), at.z)); w.insects.others.push(ball);
    const over = () => name === 'bath' ? offRim(ball.body.at.x - big.at.x, ball.body.at.z - big.at.z) < .02 : big.covers(big.place.x, big.place.z, ball.body.at.x, ball.body.at.z, .02);
    let under = false; const down = await w.run(25, () => {ball.roll(1 / 60, w.surface, []); const y = name === 'bath' ? big.tub?.mesh.parent ? big.tub.mesh.position.y : 1 : big.state === 'lowering' ? big.group.position.y : 1; under ||= over() && y < ball.body.at.y - .02; return !w.lit(name) || big.state === 'in' || big.state === 'down';});
    assert.ok(down && w.lit(name), `${name}: it comes down ${w.said.at(-1)}`); assert.ok(!under && !over(), name + ': beside the ball');
    w.pick(name); assert.ok(await w.run(30, () => !w.app.stage.owner)); w.clean(name);
  }
});

test('a hand on its back in the bath: it shuts its eyes and stays where it is', async () => {
  const w = stage(2, START.bath); w.pick('bath'); assert.ok(await w.run(90, () => w.reached.lie()));
  assert.equal(w.b.pet(), 'calm'); await w.run(1.5); assert.ok(w.rig.inputs.lid < .15, 'eyes shut'); await w.run(4); assert.equal(w.b.act, 'water'); assert.equal(w.bath.bathing?.phase, 'lie'); assert.ok(!w.said.some(s => /Out again/.test(s))); w.sound('stroked');
});

test('ground and ways do not remember in which order things came and went', () => {
  const w = stage(1, [-.6, .1, 2]), {surface, nav} = w, box = (x: number, z: number, h: number, turn: number) => {const m = new THREE.Mesh(new THREE.BoxGeometry(.2, h, .16)); m.position.set(x, .08, z); m.rotation.set(.1, turn, 0); return m;};
  const things = [box(.05, .28, .05, .3), box(.12, .30, .09, 1), box(.02, .24, .07, -.5)], maps = () => [surface.height, surface.top, surface.baseHeight, surface.kind, surface.normal, surface.baseNormal, nav.cost].map(a => a.slice());
  const put = (m: THREE.Mesh, i: number) => {surface.place(m, SurfaceKind.Rock); nav.reserve(m, {x0: m.position.x - .15, x1: m.position.x + .15, z0: m.position.z - .15, z1: m.position.z + .15}, (_x, _z, was) => i ? was + i * 3 : Infinity);}, take = (m: THREE.Mesh) => {surface.remove(m); nav.release(m);};
  const bare = maps(); things.forEach(put); const full = maps(); things.forEach(take); assert.deepEqual(maps(), bare);
  for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    for (const i of order) put(things[i], i); assert.deepEqual(maps(), full, 'put in as ' + order);
    take(things[order[0]]); const two = maps(); take(things[order[1]]); take(things[order[2]]); assert.deepEqual(maps(), bare, 'taken out as ' + order);
    put(things[order[2]], order[2]); put(things[order[1]], order[1]); assert.deepEqual(maps(), two); take(things[order[1]]); take(things[order[2]]);
  }
});
