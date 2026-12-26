import test from 'node:test'; import assert from 'node:assert/strict';
const mem = new Map(); globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { Store, behind, merge, sanitize, KEY, WORLDS } = await import('../src/meta/store.mjs'), { gameFor } = await import('../src/meta/scores.mjs');
test('the looking glass keeps its own records and unlocks nothing', () => {
  mem.clear(); const s = new Store(), id = behind('practice'); assert.equal(gameFor(id), 'marble-diorama-practice-mirror'); assert.deepEqual(s.finish(id, { time: 20, score: 9000, medal: 3, clean: true }), { best: true, previous: null, medalUp: true }); for (const w of WORLDS) for (let k = 0; k < 3; k++) assert.equal(s.crystal(behind(w), k), true); s.saveGhost(id, { sig: 'a', d: 'b' });
  assert.deepEqual(s.unlocks(), []); assert.equal(s.golds, 0); assert.equal(s.crystalTotal, 0); assert.equal(s.world('practice').best, null); assert.equal(s.ghost('practice'), null); s.set('glass', true); s.flush();
  const t = new Store(); assert.equal(t.world(id).best, 20); assert.equal(t.world(id).crystals, 7); assert.equal(t.settings.glass, true); t.finish('practice', { time: 40, score: 1, medal: 1 }); assert.equal(t.world(id).best, 20); assert.deepEqual(t.unlocks(), ['steel']);
  const a = sanitize({ v: 3, worlds: { [id]: { best: 30, medal: 1, wins: 1 } } }), b = sanitize({ v: 3, worlds: { [id]: { best: 25, medal: 0, wins: 2 } } }), m = merge(a, b).worlds[id]; assert.equal(m.best, 25); assert.equal(m.medal, 1); t.reset(); assert.equal(t.world(id).best, null); assert.equal(t.ghost(id), null);
});
test('a key goes the same way on the screen on both sides of the glass, along the tiles too', async () => {
  const { Rig } = await import('../src/view/camera.mjs').then((m) => ({ Rig: Object.values(m).find((C) => C.prototype?.steer) })), r = new Rig(1.6); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0.6, -0.8]]) for (const tiles of [0, 1]) { const on = (w) => [w.x * Math.SQRT1_2 - w.z * Math.SQRT1_2, -(w.x + w.z) * Math.SQRT1_2] /* yaw 45: right and up on the screen */, a = on(r.steer(x, y, tiles)), b = on(r.steer(-x, y, -tiles)); assert.ok(Math.abs(a[0] + b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9, `${x} ${y} ${tiles}`); }
});
