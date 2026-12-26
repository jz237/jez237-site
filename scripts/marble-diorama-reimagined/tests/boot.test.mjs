// What the start of the game takes for granted so that it can be quick.
import test from 'node:test'; import assert from 'node:assert/strict';
const { COURSES, NAMES } = await import('../src/courses/index.mjs'), { undertone, rhythm } = await import('../src/ui/quality.mjs'), { Tree } = await import('../src/view/sight.mjs');
test('every course is called what the title says before it is built', () => { assert.deepEqual(Object.keys(NAMES), Object.keys(COURSES)); for (const [id, make] of Object.entries(COURSES)) assert.equal(make().name, NAMES[id], id); });
test('the rhythm of a display shows through a busy page', () => {
  const busy = (ms) => Array.from({ length: 60 }, (_, k) => ms * [1, 1, 3, 1, 2, 7, 1, 4][k % 8]); assert.equal(undertone(busy(20)), 20); assert.equal(undertone(busy(1000 / 30)), 1000 / 30);
  for (const g of [busy(1000 / 60), busy(1000 / 144), busy(100), [], Array(12).fill(20), [...busy(20), ...Array(6).fill(1000 / 60)], Array.from({ length: 60 }, (_, k) => 20 + k * 2)]) assert.ok(Math.abs(undertone(g) - 1000 / 60) < 1e-9, 'only a display that was never quicker is slow'); assert.equal(rhythm(Array(14).fill(20)), 20);
});
test('a ray index made in pieces answers like a plain search', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = 3000, T = []; for (let i = 0; i < n; i++) { const c = [rnd() * 60, rnd() * 20, rnd() * 60]; for (let k = 0; k < 9; k++) T.push(Math.fround(c[k % 3] + (rnd() - 0.5) * 4)); }
  let parts = 0; const g = Tree.grow(T); while (!g.next().done) parts++; assert.ok(parts > 5, 'it never paused'); const tree = new Tree(T), one = Array.from({ length: n }, (_, i) => new Tree(T.slice(i * 9, i * 9 + 9))); let hits = 0;
  for (let k = 0; k < 200; k++) { const o = [rnd() * 60, rnd() * 20, rnd() * 60], a = rnd() * 6.28, y = rnd() - 0.5, s = Math.sqrt(1 - y * y), d = [Math.cos(a) * s, y, Math.sin(a) * s], far = 1 + rnd() * 9, want = one.some((t) => t.hit(...o, ...d, far)); hits += want; assert.equal(tree.hit(...o, ...d, far), want); } assert.ok(hits > 20 && hits < 180); assert.equal(new Tree([]).hit(0, 0, 0, 1, 0, 0, 5), false);
});
