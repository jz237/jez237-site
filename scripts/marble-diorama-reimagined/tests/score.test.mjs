// The toymaker's lines and the in-key phrases: what can be checked without a sound card. node tools/audio-check.mjs does the listening.
import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { GROUPS } from '../src/audio/audio.mjs'; import { KEYS, phrase, bright, toward } from '../src/audio/score.mjs';
const at = (f) => new URL('../' + f, import.meta.url), man = JSON.parse(readFileSync(at('assets/audio.json'), 'utf8'));
test('every line has a file, a length and words, and every file is used', () => {
  for (const [k, v] of Object.entries(man.voice)) { assert.ok(existsSync(at('assets/' + v.file)), k); assert.ok(v.text && v.duration > 0.5 && v.duration < 5 && v.gain >= 0.5 && v.gain <= 1.7, k); assert.ok(!/favourite|colour/.test(v.text), k); }
  assert.deepEqual(readdirSync(at('assets/voice')).sort(), Object.values(man.voice).map((v) => v.file.slice(6)).sort());
  for (const [g, list] of Object.entries(GROUPS)) { assert.ok(list.length > 1, g); assert.equal(new Set(list).size, list.length); for (const k of list) assert.ok(man.voice[k], `${g}: ${k}`); }
  for (const g of ['ready', 'go', 'check', 'hurry', 'goal', 'record']) assert.ok(GROUPS[g].length >= 3, g);
});
test('whatever the game asks the toymaker to say, he can', () => {
  const src = readFileSync(at('src/main.mjs'), 'utf8'), asked = [...src.matchAll(/(?:audio|A)\.say\(\s*'([a-z0-9]+)'/g)].map((m) => m[1]); assert.ok(asked.length > 6);
  for (const k of asked) assert.ok(GROUPS[k] || man.voice[k], k); for (const t of Object.keys(KEYS)) if (t !== 'cabinet') assert.ok(man.voice['w_' + t], t);
});
test('three crystals climb and only the third comes home', () => {
  for (const minor of [false, true]) {
    const scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], p = [1, 2, 3].map((k) => phrase('crystal' + k, minor));
    for (let i = 1; i < 3; i++) { assert.ok(p[i][0] > p[i - 1][0]); assert.ok(Math.max(...p[i]) > Math.max(...p[i - 1])); assert.ok(p[i].at(-1) > p[i - 1].at(-1)); }
    assert.deepEqual(p.map((x) => x.at(-1) % 12 === 0), [false, false, true]);
    for (const n of ['crystal1', 'crystal2', 'crystal3', 'checkpoint', 'goal']) for (const s of phrase(n, minor)) assert.ok(scale.includes(s % 12), `${n} ${s}`);
  }
});
test('recordings are moved the short way into the key', () => { assert.equal(toward(0, 11), -1); assert.equal(toward(0, 5), 5); assert.equal(toward(4, 9), 5); assert.equal(bright([2, true]), 5); assert.equal(bright([9, false]), 9); for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) { const s = toward(a, b); assert.ok(Math.abs(s) <= 6 && (a + s + 12) % 12 === b); } });
