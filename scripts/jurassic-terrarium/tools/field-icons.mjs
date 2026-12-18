// Generate small, inline field-guide silhouettes from the original rigged
// models. No extra downloads or canvas work on a visitor's phone.
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

const width = 320,
  height = 205;
const cross = (a, b, p) => (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]);

function outline(mesh, id) {
  const g = mesh.geometry;
  const air = id === 'pteranodon';
  const points = [];
  const v = new Vector3();
  for (let i = 0; i < g.attributes.position.count; i++) {
    mesh.getVertexPosition(i, v);
    points.push(air ? [v.x, -v.z * 1.34] : [v.z - 0.29 * v.x, -v.y + 0.1 * v.x]);
  }
  const extent = (k, f) => points.reduce((z, p) => f(z, p[k]), points[0][k]);
  const ox = extent(0, Math.min),
    oy = extent(1, Math.min);
  const w = extent(0, Math.max) - ox,
    h = extent(1, Math.max) - oy;
  const scale = Math.min((width - 6) / w, (height - 6) / h);
  for (const p of points) {
    p[0] = width * 0.5 + (p[0] - ox - w * 0.5) * scale;
    p[1] = height * 0.5 + (p[1] - oy - h * 0.5) * scale;
  }
  const mask = new Uint8Array(width * height);
  for (let k = 0; k < g.index.count; k += 3) {
    const tri = [0, 1, 2].map((n) => points[g.index.getX(k + n)]);
    const [a, b, c] = tri;
    const sign = Math.sign(cross(a, b, c));
    if (!sign) continue;
    const box = (k, f) => f(a[k], b[k], c[k]);
    const left = Math.ceil(box(0, Math.min)),
      top = Math.ceil(box(1, Math.min));
    const right = box(0, Math.max),
      bottom = box(1, Math.max);
    for (let y = top; y <= bottom; y++)
      for (let x = left; x <= right; x++) {
        const p = [x, y];
        if (cross(a, b, p) * sign >= 0 && cross(b, c, p) * sign >= 0 && cross(c, a, p) * sign >= 0) mask[y * width + x] = 1;
      }
  }
  const edges = new Map();
  function link(i, j) {
    if (!edges.has(i)) edges.set(i, []);
    edges.get(i).push(j);
  }
  mask.forEach((ink, i) => {
    if (!ink) return;
    if (!mask[i - width]) link(i, i + 1);
    if (!mask[i + 1]) link(i + 1, i + width + 1);
    if (!mask[i + width]) link(i + width + 1, i + width);
    if (!mask[i - 1]) link(i + width, i);
  });
  const paths = [];
  while (edges.size) {
    const line = [];
    const start = edges.keys().next().value;
    let i = start;
    do {
      line.push([i % width, Math.floor(i / width)]);
      const targets = edges.get(i);
      const next = targets.pop();
      if (!targets.length) edges.delete(i);
      i = next;
    } while (i !== start);
    if (line.length < 22) continue;
    const p = line,
      mid = Math.floor(p.length / 2);
    const flat = [...simplify(p.slice(0, mid + 1)), ...simplify([...p.slice(mid), p[0]])];
    paths.push('M' + flat.map((point) => point.join(' ')).join(' ') + 'Z');
  }
  return paths.join('');
}

function simplify(points) {
  const a = points[0],
    b = points.at(-1);
  const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
  let gap = 1.47 * len,
    index = -1;
  for (let i = 1; i < points.length - 1; i++) {
    const dist = Math.abs(cross(a, b, points[i]));
    if (dist > gap) {
      gap = dist;
      index = i;
    }
  }
  return index < 0 ? [a] : [...simplify(points.slice(0, index + 1)), ...simplify(points.slice(index))];
}

const profiles = {};
for (const id of ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus', 'pteranodon']) {
  const bytes = readFileSync(new URL('../../../demos/jurassic-terrarium/models/' + id + '.glb', import.meta.url));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (o.isSkinnedMesh && /_skin/.test(o.material.name)) profiles[id] = outline(o, id);
  });
  if (profiles[id]?.length < 120 || !profiles[id]) throw Error('Cannot trace ' + id);
}
writeFileSync(
  new URL('../runtime/profiles.js', import.meta.url),
  '// Generated from the resident models by tools/field-icons.mjs.\nexport const profiles = ' +
    JSON.stringify(profiles, null, 2) +
    ';\n',
);
