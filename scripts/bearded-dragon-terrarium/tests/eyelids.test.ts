import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {model} from './locomotion-fixture';
import {LizardRig} from '../lib/LizardRig';
import {makeLids} from '../lib/Eyelids';

const lizard = model();
/** The lids' shaders as three would hand them to the graphics card. */
function shader(material: THREE.Material) {
  const {vertexShader, fragmentShader} = THREE.ShaderLib.physical, s = {uniforms: {} as Record<string, {value: any}>, vertexShader, fragmentShader};
  material.onBeforeCompile(s as any, null as any); return s;
}

test('every piece of the lids finds its place in the shader', () => {
  const own = lizard.eyes.map(e => shader(e.lid.material as THREE.Material));
  for (const s of own) {
    // (A piece whose place is gone from a newer three.js would be left out without a word.)
    for (const word of ['tooth', 'objectNormal = normalize(q', 'vec3 transformed = q * uR * radius', 'vPlace = (uRest']) assert.ok(s.vertexShader.includes(word), word);
    for (const word of ['mix(plain, col', 'float roughnessFactor = mix(0.62', 'material.sheenColor *=', 'vec2 g = slope', 'reflectedLight.directSpecular *= ao']) assert.ok(s.fragmentShader.includes(word), word);
    assert.equal(s.uniforms.uPal, lizard.skin.uPal, 'the lids take the colours of the skin'); assert.equal(s.uniforms.uWetMap, lizard.skin.uWetMap); assert.equal(s.uniforms.uDust, lizard.skin.uDust);
  }
  assert.notEqual(own[0].uniforms.uOpen, own[1].uniforms.uOpen, 'each eye closes by itself');
  const face = shader(lizard.mesh.material as THREE.Material); for (const word of ['float hole =', 'nosV', 'uLamp;']) assert.ok(face.fragmentShader.includes(word), word);
});

test('the socket is found round both eyes', () => {
  for (const e of lizard.eyes) {
    const rim = shader(e.lid.material as THREE.Material).uniforms.uRim.value as number[];
    assert.equal(rim.length, 16); assert.ok(rim.every(a => a > .35 && a < 1.25), rim.map(a => a.toFixed(2)).join(' '));
    // The brow hangs lower over the eye than the cheek stands up to it.
    assert.ok(rim[4] < rim[12], 'more of the lower lid is seen than of the upper');
    // Nowhere may it leap: the shade in the crease would show a step.
    rim.forEach((a, i) => assert.ok(Math.abs(a - rim[(i + 1) % 16]) < .35, `step at ${i}`));
  }
});

test('the net of the lids is closed, faces outwards and is shared', () => {
  const g = lizard.eyes[0].lid.geometry, index = g.index!.array, at = g.attributes.position; assert.equal(at, lizard.eyes[1].lid.geometry.attributes.position);
  const edges = new Map<string, number>(); let least = Infinity;
  for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) {const a = index[t + k], b = index[t + (k + 1) % 3], key = a < b ? `${a},${b}` : `${b},${a}`; edges.set(key, (edges.get(key) ?? 0) + 1); assert.ok(a < at.count);}
  const rows = [...new Set(Array.from({length: at.count}, (_, i) => at.getY(i)))].sort((a, b) => a - b); rows.slice(1).forEach((r, i) => {least = Math.min(least, r - rows[i]);});
  assert.ok(least > .01); for (const [key, n] of edges) if (n === 1) {const y = at.getY(Number(key.split(',')[0])); assert.ok(y === rows[0] || y === rows.at(-1), 'open only at its two rims');}
  assert.ok(index.length / 3 < 12000);
});

test('making the lids is quick and leaves the baked body alone', () => {
  const {data} = lizard, dir = new URL('../public/lizard/', import.meta.url);
  assert.equal(createHash('sha256').update(readFileSync(new URL(data.file, dir))).digest('hex').slice(0, 12), '182f9f8d5112');
  const e = lizard.eyes[0], before = lizard.mesh.geometry.attributes.position.array.slice(); let best = Infinity;
  for (let i = 0; i < 6; i++) {const t = performance.now(); shader(makeLids(lizard.mesh.geometry, lizard.skin, e.rest, data.eye.radius).lid.material); best = Math.min(best, performance.now() - t);}
  assert.ok(best < 5, `${best.toFixed(2)} ms`); assert.deepEqual(lizard.mesh.geometry.attributes.position.array, before);
});

test('a blink shuts the eye and opens it again; asleep it stays shut', () => {
  const rig = new LizardRig(lizard, {heightAt: () => 0, normalAt: (_x: number, _z: number, out: THREE.Vector3) => out.set(0, 1, 0)} as any), eye = lizard.eyes[0];
  rig.inputs.lid = 1; rig['blinkT'] = 100; for (let i = 0; i < 30; i++) rig.update(1 / 60); assert.equal(eye.open.value, 1);
  rig['blink'] = 1; rig['blinkSide'] = 0; const seen: number[] = []; for (let i = 0; i < 30; i++) {rig.update(1 / 60); seen.push(eye.open.value);}
  assert.ok(Math.min(...seen) < .05, 'shut'); assert.equal(seen.at(-1), 1); seen.slice(1).forEach((o, i) => assert.ok(Math.abs(o - seen[i]) < .3, 'no leap'));
  rig.inputs.lid = 0; for (let i = 0; i < 60; i++) {rig.update(1 / 60); assert.equal(eye.open.value, 0);}
});

test('sheen is only spoken of where a material has any: without it the shader would not compile', () => {
  // (The loose skin is made of the skin's shader, but does not shine.)
  for (const material of [lizard.mesh.material, ...lizard.eyes.map(e => e.lid.material)] as THREE.Material[]) {
    let on = 0, seen = 0;
    for (const line of shader(material).fragmentShader.split('\n')) {
      if (/^\s*#if/.test(line)) on = on || /USE_SHEEN/.test(line) ? on + 1 : 0; else if (/^\s*#endif/.test(line)) on = Math.max(0, on - 1);
      if (/material\.sheen/.test(line)) {seen++; assert.ok(on, line);}
    }
    assert.ok(seen > 0);
  }
});
