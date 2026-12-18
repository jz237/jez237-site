// The voxel shell of the Brachiosaurus has two short webs fusing
// the front of the mandible to the palate. When the jaw opens these
// form long spikes. Remove the webs and close all four rims in the
// plane of the palate, keeping the skin weights of the original lips.
// Rebuild from the actual buffer, including the sparse distance mesh.
import { BufferAttribute, ShapeUtils, Vector2 } from 'three';

// The sparse distance mesh collapses the inner cheek rim. On that
// mesh the flexible lining alone closes the corners of the mouth.
export function splitLips(g, cheek = true) {
  const p = g.attributes.aBind,
    index = g.index.array;
  const web = new Uint8Array(p.count),
    edges = new Map();
  const cos = Math.sqrt(0.75);
  const along = (i) => cos * (p.getZ(i) - 10.05) - 0.5 * (p.getY(i) - 10.98);
  const above = (i) => 0.5 * (p.getZ(i) - 10.05) + cos * (p.getY(i) - 10.98);
  for (let i = 0; i < p.count; i++) {
    if (p.getZ(i) < 10.22 || p.getY(i) < 10.46) continue;
    const u = along(i),
      v = above(i);
    // A second narrow tunnel crosses each corner of the mouth.
    // Its inside and outside faces close in the plane of the cheek.
    const w = Math.abs(p.getX(i));
    if (cheek && w > 0.062 && w < 0.09 && u > 0.32 && u < 0.374 && v > -0.055 && v < -0.01) web[i] = 1;
    if (u > 0.56 && u < 0.64 && v > -0.048 && v < -0.022) web[i] = 1;
  }
  // Vertices on either side of a UV seam can have different indices.
  const key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 10000)).join(',');
  function edge(a, b) {
    const x = key(a),
      y = key(b);
    if (!edges.delete(y + '/' + x)) edges.set(x + '/' + y, { x, y, a, b });
  }
  const out = new index.constructor(index.length);
  let n = 0;
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2];
    if (web[a] || web[b] || web[c]) {
      edge(a, b);
      edge(b, c);
      edge(c, a);
    } else {
      out[n++] = a;
      out[n++] = b;
      out[n++] = c;
    }
  }
  if (!edges.size) return;
  const next = new Map();
  for (const e of edges.values()) next.set(e.x, e);
  if (next.size !== edges.size) return;
  function cap(rim) {
    const plane =
      along(rim[0]) < 0.48 ? rim.map((i) => new Vector2(along(i), above(i))) : rim.map((i) => new Vector2(p.getX(i), along(i)));
    const sign = Math.sign(ShapeUtils.area(plane));
    const faces = ShapeUtils.triangulateShape(plane, []);
    if (!sign || faces.length !== rim.length - 2) return false;
    for (let [i, j, l] of faces) {
      const a = plane[i],
        b = plane[j],
        c = plane[l];
      if (((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) * sign < 0) [j, l] = [l, j];
      out[n++] = rim[i];
      out[n++] = rim[j];
      out[n++] = rim[l];
    }
    return true;
  }
  let rings = 0;
  while (next.size) {
    const start = next.keys().next().value,
      rim = [];
    let k = start;
    do {
      const e = next.get(k);
      if (!e) return;
      next.delete(k);
      rim.push(e);
      k = e.y;
    } while (k !== start);
    // Follow the existing UV cut through each new surface. A single
    // triangle spanning both texture islands would sample the rest
    // of the atlas, leaving a bright sliver on the cheek.
    const starts = [];
    for (let i = 0; i < rim.length; i++) if (rim.at(i - 1).b !== rim[i].a) starts.push(i);
    if (!starts.length) {
      if (!cap(rim.map((e) => e.a))) return;
    } else {
      if (starts.length !== 2) return;
      const [a, b] = starts;
      for (const span of [rim.slice(a, b), rim.slice(b).concat(rim.slice(0, a))]) {
        if (span.length < 2 || !cap([...span.map((e) => e.a), span.at(-1).b])) return;
      }
    }
    rings++;
  }
  // Leave a future, differently authored mesh intact.
  if (rings === (cheek ? 8 : 4) && n <= index.length) g.setIndex(new BufferAttribute(out.subarray(0, n), 1));
}
