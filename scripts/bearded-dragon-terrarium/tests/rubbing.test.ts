import assert from 'node:assert/strict';
import test from 'node:test';
import {hide, ledge} from './places';
import {shedding} from './shed-fixture';

/** Lets the itch come at once, and waits for what becomes of it. */
async function itch(seed: number, at: [number, number, number], before?: (w: Awaited<ReturnType<typeof shedding>>) => void, seconds = 110) {
  const w = await shedding(seed, .4, at); assert.ok(await w.ready()); const s = w.shed as any; for (let k = 0; k < 3000 && !s.posts; k++) s.rub(0); assert.ok(s.posts.length > 40, `${s.posts?.length} places`);
  before?.(w); s.itch = .5; let strokes = 0, touched = 0, longest = 0, t = 0, moved = 0, last = w.rig.snout.clone();
  w.run(seconds, () => {
    const r = w.shed.rubbing; if (r?.phase) {strokes = Math.max(strokes, r.strokes); touched = Math.max(touched, r.touched); if (w.b.mode === 'rub') {t += 1 / 60; longest = Math.max(longest, t);}} else t = 0;
    if (r?.phase === 'rub') moved = Math.max(moved, w.rig.snout.distanceTo(last)); last.copy(w.rig.snout);
    return !!r && !r.phase && (strokes > 0 || w.app.time > seconds - 5);
  });
  return {...w, strokes, touched, longest, moved, said: w.said};
}

for (const [seed, at] of [[1, [.15, .25, 0]], [2, [-.3, .3, 2]], [6, [0, .1, -1]]] as [number, [number, number, number]][])
  test(`it rubs its cheek on a stone with planted feet (seed ${seed})`, async () => {
    const w = await itch(seed, at); assert.ok(w.strokes > 0, 'it did not rub'); assert.ok(w.touched > .8, `touched it for ${w.touched} s`); assert.ok(w.longest < 45, `${w.longest} s`);
    assert.ok(w.moved < .003, `the head twitches ${w.moved}`); assert.deepEqual(w.sound(), []); assert.ok(w.moments.includes('rubbing')); assert.equal(w.rig.gentle, false);
  });

for (const [name, at, before] of [
  ['on the ledge', [...ledge(0, 0), 0], undefined],
  ['in the hide', [...hide(.01, .03), Math.PI / 2], w => w.b.setMode('shelter', 'Sheltering in the cave')],
  ['at the greens', [-.8, .3, 2.6], undefined],
] as [string, [number, number, number], ((w: any) => void) | undefined][])
  test(`the itch finds it ${name}: whatever it does then is sound and ends`, async () => {const w = await itch(4, at, before, 60); assert.deepEqual(w.sound(), []); assert.ok(w.longest < 45, `${w.longest} s`);});

test('asleep, by night or called away it does not rub', async () => {
  const w = await itch(5, [.15, .25, 0], w => {w.b.setMode('sleep', 'Asleep'); w.b.night = true;}, 20); assert.ok(!w.seen.has('rub')); assert.deepEqual(w.sound(), []);
  const v = await shedding(1, .4); await v.ready(); const s = v.shed as any; for (let k = 0; k < 3000 && !s.posts; k++) s.rub(0); s.itch = 0;
  assert.ok(v.run(60, () => v.shed.rubbing?.phase === 'rub')); v.b.prey = {pos: v.rig.snout.clone(), caught: false}; assert.ok(v.run(6, () => !v.shed.rubbing!.phase), 'it goes on rubbing with a cricket about'); v.b.prey = null; assert.equal(v.rig.gentle, false);
});
