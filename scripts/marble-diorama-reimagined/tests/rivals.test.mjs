import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { getCourse } from '../src/courses/index.mjs'; import { ALL, medalFor } from '../src/meta/store.mjs'; import { decodeRun } from '../src/meta/challenge.mjs'; import { Rivals, TOYS, nameOf, nextRival } from '../src/ui/rivals.mjs';
const text = readFileSync(new URL('../assets/rivals.json', import.meta.url), 'utf8'), file = JSON.parse(text);

test('there are four rivals on every course and nothing else, in a small file', () => { assert.deepEqual(Object.keys(file).sort(), [...ALL].sort()); for (const id of ALL) assert.deepEqual(Object.keys(file[id]), TOYS, id); assert.ok(text.length < 80000, `${text.length} letters`); });
test('every rival comes home on its own course, inside its medal and in order', async () => {
  for (const id of ALL) {
    const par = getCourse(id).par, t = {}; for (const toy of TOYS) { const r = await decodeRun(file[id][toy], getCourse); assert.equal(r.error, undefined, `${id} ${toy}: run node tools/rivals.mjs ${id}`); assert.deepEqual([r.world, r.marble, r.mirror, r.soft], [id, 'glass', false, false], `${id} ${toy}`); t[toy] = r.time; }
    TOYS.slice(0, 3).forEach((toy, k) => { assert.equal(medalFor(par, t[toy]), k + 1, `${id}: ${t[toy].toFixed(2)} is no ${toy}`); assert.ok(t[toy] > par[toy] * 0.94, `${id}: ${toy} is far too fast`); }); assert.ok(t.silver < t.bronze && t.gold < t.silver && t.master < t.gold, id);
  }
});
test('the next medal runs ahead, then one\'s own best, then the toymaker', () => {
  const yes = () => true, no = () => false; assert.deepEqual([0, 1, 2].map((m) => nextRival('auto', m, yes)), ['bronze', 'silver', 'gold']); assert.equal(nextRival('auto', 3, yes), 'best'); assert.equal(nextRival('auto', 3, no), 'master');
  for (const m of [0, 3]) { assert.equal(nextRival('best', m, no), 'best'); assert.equal(nextRival('none', m, yes), 'none'); } assert.equal(nameOf('silver'), "the toymaker's silver"); assert.equal(nameOf('master'), 'the toymaker himself');
});
// The line on a course's card: a pick holds for the visit, a press always leads somewhere
const cards = (race, medal, best) => { const w = { medal }, R = Object.assign(Object.create(Rivals.prototype), { picks: new Map(), g: { store: { settings: { race }, world: () => w } }, mine: () => (best ? { time: best } : null) }), time = (who) => (who === 'best' ? best : 50); return { w, R, who: () => R.choice('x', null), press: () => (R.step('x', null, time), R.choice('x', null)) }; };
test('whom one picked on the card stays until that medal is won', () => {
  let c = cards('auto', 0); assert.equal(c.press(), 'silver'); c.w.medal = 1; assert.equal(c.who(), 'silver'); c.w.medal = 2; assert.equal(c.who(), 'gold');
  c = cards('auto', 0); for (let k = 0; k < 4; k++) c.press(); assert.equal(c.who(), 'none'); c.w.medal = 1; assert.equal(c.who(), 'none', 'nobody was asked for, and somebody came with the first medal');
  c = cards('auto', 0); for (let k = 0; k < 3; k++) c.press(); c.w.medal = 3; assert.equal(c.who(), 'master');
});
test('a press is never lost, also when my best is asked for and there is none', () => { const c = cards('best', 0); assert.equal(c.press(), 'bronze'); });
