import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Cricket} from '../lib/Insects';
import {Ball} from '../lib/Round';
import {Dish} from '../lib/Dish';
import {FOOD_DISH} from '../lib/FoodTray';
import {groundHeight} from '../lib/Ground';
import {StormCourse, type Strike} from '../lib/StormCourse';
import {mulberry32} from '../lib/Textures';
import {Weather} from '../lib/Weather';
import {START} from './stage-fixture';
import {stormy} from './storm-fixture';

const OPEN: [number, number, number] = [.02, .30, 0], LEDGE: [number, number, number] = [-.76, -.27, 2.9];
type S = ReturnType<typeof stormy>;
const hides = (s: S) => s.first(e => e.stage === 'hide');
/** Through the storm, inside on the way, and nothing wrong with how it moved. */
async function weathered(s: S, name: string, limit = 170) {
  await s.begin(); assert.ok(await s.through(limit), `${name}: it ends ${JSON.stringify(s.log.slice(-4))}`); s.sound(name);
  assert.ok(hides(s) < Infinity, `${name}: it hid ${JSON.stringify(s.log.slice(-6))}`);
}

test('never more than two flashes in a second, in any storm; the sky and its lamps are as before afterwards', () => {
  for (let seed = 1; seed < 400; seed++) {
    const w = new Weather(), c = new StormCourse(w, mulberry32(seed), false, () => [-.8, .8]), strikes: Strike[] = [], rolls: [number, number][] = []; let t = 0, was = 0, up = false; const peaks: number[] = [];
    c.onFlash = s => strikes.push(s); c.onThunder = s => rolls.push([t, s.late]);
    const inside = 18 + seed % 9;
    for (; t < 200 && !c.over; t += 1 / 60) {
      c.step(1 / 60, {busy: false, atDoor: t > 14 && t < 15, sheltered: t > inside}); if (seed % 7 === 0 && t > 5 + seed % 25) c.calm();
      for (const v of [w.cloud, w.rain, w.wind, w.glow, w.bolt]) assert.ok(v >= 0 && v <= 1, `${v}`); assert.ok(w.flash >= 0 && w.flash <= 1);
      if (w.flash > was + .02 && !up) {up = true; peaks.push(t);} else if (w.flash < was) up = false; was = w.flash;
    }
    assert.ok(c.over && w.calm, `seed ${seed} ends`); assert.ok(seed % 7 === 0 || t > 50 && t < 85, `${t}`);
    for (let i = 2; i < peaks.length; i++) assert.ok(peaks[i] - peaks[i - 2] > 1, `seed ${seed}: three within ${peaks[i] - peaks[i - 2]} s`);
    for (const s of strikes) {assert.ok(Math.abs(s.x) < .99); assert.ok(s.near > .9 ? s.late >= .4 && s.late <= 1 : s.near < .3 ? s.late >= 2 && s.late <= 4 : true);}
    assert.equal(rolls.length, strikes.length); if (seed % 7) assert.ok(strikes.filter(s => s.fork).length === 5);
  }
});

test('with less motion asked for the clouds only glow, slowly', () => {
  const w = new Weather(), c = new StormCourse(w, mulberry32(4), true); let was = 0;
  for (let t = 0; t < 120 && !c.over; t += 1 / 60) {c.step(1 / 60, {busy: false, atDoor: false, sheltered: t > 20}); assert.equal(w.bolt, 0); assert.ok(w.flash < .4 && Math.abs(w.flash - was) < .03, `${w.flash} ${was}`); was = w.flash;}
  assert.ok(c.over);
});

test('the whole story from the ledge, and everything is put back', {timeout: 120000}, async () => {
  const s = stormy(1, LEDGE), plain = s.sheet.material, {warm, daylight} = s.lamps, was = [daylight.position.clone(), daylight.color.getHex(), daylight.angle, warm.color.getHex(), s.app.fill.color.getHex()];
  s.b.holdFor = 5; await s.run(1); let dark = 9, lit = 0; s.app.features.push({after() {dark = Math.min(dark, warm.intensity); if (s.app.weather.bolt > .9) lit = Math.max(lit, daylight.intensity);}});
  await weathered(s, 'ledge'); assert.ok(dark < .4, `the lamp goes down ${dark}`); assert.ok(lit > 2, `lightning lights the case ${lit}`);
  assert.equal(s.sheet.material, plain); assert.deepEqual([daylight.position.clone(), daylight.color.getHex(), daylight.angle, warm.color.getHex(), s.app.fill.color.getHex()], was);
  assert.ok(s.app.weather.calm && s.b.dread === null && s.app.stage.hold === null && s.app.view.skyward === 0); assert.ok(s.thunder.length >= 8); assert.deepEqual(s.sky.at(-1), [0, 0]);
  await s.run(25); s.sound('afterwards'); assert.ok(['travel', 'bask', 'idle'].includes(s.b.mode), s.b.mode);
});

test('the next storm soon after is taken more calmly', {timeout: 150000}, async () => {
  const s = stormy(2, OPEN); s.b.holdFor = 3; await s.run(1); await weathered(s, 'first'); const first = s.storm.used; assert.equal(first, 1);
  await s.begin(); await s.run(3); const again = s.storm.fear.mind; assert.ok(again < .6, `${again}`); assert.ok(await s.through()); s.sound('second');
});

test('called off early it calms within seconds, and it can be asked for again', {timeout: 120000}, async () => {
  for (const at of [3, 12.6, 20]) {
    const s = stormy(5, OPEN); s.b.holdFor = 3; await s.run(1); await s.begin(); await s.run(at, () => {s.note(); return false;}); s.storm.toggle(); assert.equal(s.storm.course.leaving, true); const n = s.thunder.length;
    await s.run(7.5); assert.equal(s.app.weather.cloud, 0, `cloud ${at}`); assert.equal(s.thunder.length, n, 'no more lightning'); s.storm.toggle(); assert.match(s.said.at(-1)!, /still moving off/);
    assert.ok(await s.through(60)); s.sound(`called off at ${at}`); assert.ok(!['shelter'].includes(s.b.mode));
  }
});

test('asleep at night it is woken by the near thunder, lies low and sleeps on', {timeout: 120000}, async () => {
  for (const at of ['hide', 'ledge'] as const) {
    const s = stormy(6, at === 'hide' ? [.3, .2, 0] : LEDGE), {b} = s; b.night = true; if (at === 'hide') {b.restInHide(); assert.ok(await s.run(60, () => b.mode === 'sleep' && b.modeT > 8));} else {b.setMode('sleep', 'Asleep'); await s.run(8);}
    const from = s.rig.inputs.x; await s.begin(); assert.ok(await s.through(), 'ends'); s.sound('night ' + at);
    assert.ok(s.log.some(e => e.status === 'Woken by the thunder' || e.status === 'Running for its hide'), JSON.stringify(s.log)); assert.ok(await s.run(90, () => b.mode === 'sleep'), `${b.mode}/${b.status}`); s.sound('night again ' + at); if (at === 'hide') assert.ok(Math.abs(s.rig.inputs.x - from) < .05);
  }
});

test('awake in its hide it stays in there until it is over', {timeout: 120000}, async () => {
  for (const seed of [1, 2]) {
    const s = stormy(seed, [.3, .2, 0]), {b} = s; b.night = true; b.restInHide(); assert.ok(await s.run(70, () => b.mode === 'sleep' && b.modeT > 4)); b.night = false; await s.run(4);
    await s.begin(); let out = false; assert.ok(await s.run(160, () => {s.note(); if (s.storm.course?.phase === 'near') out ||= !b.inDen; return !s.storm.wanted && !s.storm.course;})); assert.ok(hides(s) < 25 && !out, JSON.stringify(s.log)); s.sound('in the hide');
  }
});

test('the lamp keeps its own colour when dusk comes in the evening glow; no flash stays while time stands still', async () => {
  const s = stormy(3, OPEN), {warm} = s.lamps, own = warm.color.getHex(), {weather} = s.app; await s.begin(); await s.run(1);
  weather.glow = 1; s.storm.climate(1); assert.notEqual(warm.color.getHex(), own); s.storm.climate(.01); assert.equal(warm.color.getHex(), own);
  let set = 0; s.app.applyClimate = () => {set++; s.storm.climate(1);}; weather.flash = weather.bolt = .8; s.storm.climate(1); s.storm.draw(); assert.equal(weather.flash, .8);
  s.app.standstill = true; s.storm.draw(); s.storm.draw(); assert.deepEqual([weather.flash, weather.bolt, set], [0, 0, 1]);
});

test('a cricket in its jaws is swallowed first; hunting is left off', {timeout: 120000}, async () => {
  for (const caught of [true, false]) {
    const s = stormy(7, OPEN), {b, rig} = s, I = rig.inputs; await s.run(1); b.holdFor = 60; await s.begin(); await s.run(caught ? 11 : 10.9, () => s.storm.course?.t > 10.8);
    const far = caught ? .09 : .5, x = I.x + Math.cos(I.heading) * far, z = Math.min(.5, I.z - Math.sin(I.heading) * far), c = new Cricket(new THREE.Vector3(x, s.surface.heightAt(x, z), z)); c.airborne = false; c.startle = () => {}; s.insects.crickets.push(c);
    b.startHunt(c); let had = false; assert.ok(await s.run(170, () => {s.note(); had ||= c.caught; return !s.storm.course;})); s.sound('hunting'); assert.ok(hides(s) < 60, JSON.stringify(s.log)); if (caught) assert.ok(had);
  }
});

test('in the middle of digging, at its greens and beside a ball it leaves off and goes', {timeout: 150000}, async () => {
  {const s = stormy(8, [.14, .28, 0]), {b} = s; await s.run(1); assert.ok(b.goDigging()); assert.ok(await s.run(60, () => b.mode === 'dig' && s.rig.digging), b.mode); await weathered(s, 'digging');}
  {const s = stormy(9, [-.70, .27, 3.1]), {b} = s, dish = new Dish({heightAt: groundHeight}, FOOD_DISH.x, FOOD_DISH.z); for (const p of (dish as any).pieces) p.mesh.visible = true; b.dish = dish; await s.run(1); b.serveGreens(); assert.ok(await s.run(50, () => b.mode === 'graze' && b.modeT > 4), b.mode); await weathered(s, 'greens');}
  {const s = stormy(10, OPEN), {b} = s, ball = new Ball(new THREE.Vector3(.35, s.surface.heightAt(.35, .14), .14)); s.insects.others.push(ball as any); s.app.features.push({after() {ball.roll(1 / 60, s.surface, []);}}); b.holdFor = 2; await s.run(1); await weathered(s, 'ball');}
});

for (const [name, moment] of [['bath', 'lie'], ['hand', 'climb'], ['hand', 'held'], ['mirror', 'bob']] as const)
  test(`a storm with the ${name} in the case (${moment}): that goes first, then it runs`, {timeout: 200000}, async () => {
    const s = stormy(11, START[name], .95), there = () => s.reached[moment](); s.pick(name);
    const got = await s.run(90, there); assert.ok(got, `${name} ${moment} ${s.b.mode}`);
    await s.begin(); let both = 0; assert.ok(await s.run(220, () => {s.note(); if (s.storm.fear?.stage === 'hide' && s.app.stage.owner) both++; return !s.storm.course;}), `it ends ${JSON.stringify(s.log.slice(-5))}`); s.sound(`${name} ${moment}`);
    assert.ok(hides(s) < Infinity, JSON.stringify(s.log.slice(-8))); assert.equal(s.app.stage.owner, null);
    assert.ok(s.log.some(e => e.stage === 'flee'));
  });

test('nothing big comes in while it lasts, and it may again afterwards', {timeout: 120000}, async () => {
  const s = stormy(12, OPEN, .95); await s.run(1); await s.begin(); await s.run(4); s.pick('bath'); assert.equal(s.app.stage.next, null); assert.match(s.said.at(-1)!, /^.* stays out until the storm is over\.$/); assert.ok(await s.through()); s.pick('bath'); assert.ok(s.app.stage.next || s.app.stage.owner);
});
