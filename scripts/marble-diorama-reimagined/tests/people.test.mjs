// The worlds are for people, not for the autopilot: simulated players (tools/people.mjs) must get home within the clock.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { fileURLToPath } from 'node:url'; import { getCourse, ORDER, CLASSIC_ORDER } from '../src/courses/index.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), run = promisify(execFile);
test('marks are in order and inside the clock, and the spare seconds are fewer than the clock', () => { for (const id of [...ORDER, ...CLASSIC_ORDER]) { const c = getCourse(id), p = c.par; assert.ok(p.gold < p.silver && p.silver < p.bronze && p.bronze < c.time, id); assert.ok((c.grace || 0) >= 0 && c.time - (c.grace || 0) > p.gold, id); } });
test('a decent player gets home in time in every world, a careful one in the first', { timeout: 240000 }, async () => {
  const { stdout } = await run(process.execPath, ['tools/people.mjs', 'all', '--who', 'careful,decent', '--n', '10', '--spots', '1', '--workers', '8'], { cwd: root, maxBuffer: 1e7 }); let id = ''; const got = {};
  for (const l of stdout.split('\n')) { const c = /\((\w+)\)\s+clock/.exec(l), r = /^\s+(careful|decent)\s+in time\s+(\d+)%/.exec(l); if (c) id = c[1]; if (r) got[id + ' ' + r[1]] = +r[2]; }
  for (const c of ORDER) assert.ok(got[c + ' decent'] >= 75, `${c}: decent players in time ${got[c + ' decent']}%`);
  assert.ok(got['practice careful'] >= 75, `careful players in First Light ${got['practice careful']}%`); assert.ok(got['ultimate careful'] < got['practice careful'], 'the last world is harder than the first');
});
