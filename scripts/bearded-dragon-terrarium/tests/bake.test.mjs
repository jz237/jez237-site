// Integrity of the baked lizard and peaks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import {gunzip, unpackMesh} from '../lib/MeshFile.ts';

const root = path.resolve(import.meta.dirname, '..', 'public');
const load = (dir, name) => {
  const json = JSON.parse(readFileSync(path.join(root, dir, `${name}.json`), 'utf8'));
  const packed = readFileSync(path.join(root, dir, json.file));
  return {json, packed, buf: unpackMesh(json, gunzipSync(packed))};
};

test('the packed mesh unpacks to the baked file, byte for byte', async () => {
  const {json, packed, buf} = load('lizard', 'lizard');
  // The file is named after the hash of what was baked.
  assert.equal(`lizard-${createHash('sha256').update(new Uint8Array(buf)).digest('hex').slice(0, 12)}.packed.bin`, json.file);
  assert.ok(packed.length < 1.5e6, `${packed.length} bytes to download`);
  assert.throws(() => unpackMesh(json, gunzipSync(packed).subarray(1)), 'a cut file is noticed');
});

test('the mesh file is gunzipped by the browser, by a script where it cannot, or not at all if the server did', async () => {
  const {packed} = load('lizard', 'lizard'), plain = new Uint8Array(gunzipSync(packed)), data = new Uint8Array(packed);
  const same = async file => assert.ok(Buffer.from(await gunzip(file)).equals(Buffer.from(plain)));
  await same(data); await same(plain);
  const native = globalThis.DecompressionStream;
  try {delete globalThis.DecompressionStream; await same(data);} finally {globalThis.DecompressionStream = native;}
});

test('the page fetches ahead only files that exist and are used', () => {
  const html = readFileSync(path.join(root, '..', 'index.html'), 'utf8'), ahead = [...html.matchAll(/rel="preload"[^>]* href="\.\/([^"]+)"/g)].map(m => m[1]);
  assert.ok(ahead.length >= 10);
  for (const file of ahead) assert.ok(existsSync(path.join(root, file.split('?')[0])), file);
  // An address that differs from the one the script asks for would be fetched twice.
  const asked = readFileSync(path.join(root, '..', 'lib', 'LizardModel.ts'), 'utf8').match(/lizard\.json[^`]*/)[0];
  assert.ok(ahead.includes(`lizard/${asked}`), asked);
  assert.ok(ahead.includes(`lizard/${load('lizard', 'lizard').json.file}`));
});

test('lizard mesh is finite, indexed in range and fully skinned', () => {
  const {json, buf} = load('lizard', 'lizard');
  const V = json.vertexCount;
  const pos = new Float32Array(buf, json.offsets.position, V * 3);
  const ji = new Uint8Array(buf, json.offsets.skinIndex, V * 4);
  const jw = new Uint8Array(buf, json.offsets.skinWeight, V * 4);
  const idx = new Uint32Array(buf, json.offsets.index, json.indexCount);
  assert.ok(V > 30000 && json.indexCount / 3 > 60000, 'detailed mesh');
  for (const v of pos) assert.ok(Number.isFinite(v));
  for (const i of idx) assert.ok(i < V);
  const used = new Set();
  for (let v = 0; v < V; v++) {
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      sum += jw[v * 4 + k];
      assert.ok(ji[v * 4 + k] < json.bones.length);
      if (jw[v * 4 + k] > 20) used.add(ji[v * 4 + k]);
    }
    assert.equal(sum, 255, `weights of vertex ${v} sum to one`);
  }
  // every bone moves some skin (the gular, jaw, every digit, every tail joint)
  json.bones.forEach((b, i) => assert.ok(used.has(i), `bone ${b.name} has influence`));
});

test('lizard sculpt retains its proportions before the adult scene scale is applied', () => {
  const {json, buf} = load('lizard', 'lizard');
  const pos = new Float32Array(buf, json.offsets.position, json.vertexCount * 3);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxZ = 0;
  for (let i = 0; i < pos.length; i += 3) {
    minX = Math.min(minX, pos[i]); maxX = Math.max(maxX, pos[i]);
    minY = Math.min(minY, pos[i + 1]); maxZ = Math.max(maxZ, Math.abs(pos[i + 2]));
  }
  const length = maxX - minX;
  assert.ok(length > 27 && length < 31, `length ${length.toFixed(1)} sculpt units`);
  assert.ok(minY > -0.05 && minY < 0.12, 'feet reach the ground plane in the bind pose');
  assert.ok(maxZ > 5 && maxZ < 7.5, 'sprawled limb span');
  // limbs: four with five digits each, bones in range
  assert.equal(json.limbs.length, 4);
  for (const l of json.limbs) {
    assert.equal(l.digits.length, 5);
    assert.ok(l.upperLength > 1.5 && l.lowerLength > 1);
  }
});
