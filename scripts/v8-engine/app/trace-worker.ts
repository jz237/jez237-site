import { BufferGeometry, BufferAttribute } from 'three';
import { MeshBVH, CENTER } from 'three-mesh-bvh';

export type Piece = {
  points: Float32Array;
  triangles: Uint32Array | Uint16Array | Uint8Array | null;
  matrix: number[];
  clip: number[] | null;
  color: number[];
};

// All transforms are frozen together on the rendering thread. Keep the
// WebGL attribute buffers there, and do packing and acceleration here.
self.onmessage = (e: MessageEvent<{ parts: Piece[]; windows: boolean }>) => {
  const { parts, windows } = e.data;
  let vertexCount = 0,
    indexCount = 0;
  for (const item of parts) {
    vertexCount += item.points.length / 3;
    indexCount += item.triangles?.length ?? item.points.length / 3;
  }
  const positions = new Float32Array(vertexCount * 3);
  const indices = new Uint32Array(indexCount);
  const size = Math.ceil(Math.sqrt(vertexCount));
  const paint = new Uint8Array(size * size * 4);
  let offset = 0,
    used = 0;
  for (const { points, triangles, matrix: m, color, clip } of parts) {
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i],
        y = points[i + 1],
        z = points[i + 2],
        k = offset * 3 + i;
      positions[k] = m[0] * x + m[4] * y + m[8] * z + m[12];
      positions[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      positions[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      paint.set(color, 4 * (offset + i / 3));
    }
    const end = triangles?.length ?? points.length / 3;
    for (let i = 0; i < end; i += 3) {
      const a = offset + (triangles ? triangles[i] : i),
        b = offset + (triangles ? triangles[i + 1] : i + 1),
        c = offset + (triangles ? triangles[i + 2] : i + 2);
      // The raster pass retains exact section caps. Reject hidden faces
      // from the bounce scene, respecting the two optional bank windows.
      if (clip) {
        const z = (positions[a * 3 + 2] + positions[b * 3 + 2] + positions[c * 3 + 2]) / 3;
        if (!windows || Math.abs(z - 2.09) < 0.57 || Math.abs(z - 0.79) < 0.57) {
          const x = (positions[a * 3] + positions[b * 3] + positions[c * 3]) / 3;
          const y = (positions[a * 3 + 1] + positions[b * 3 + 1] + positions[c * 3 + 1]) / 3;
          if (clip[0] * x + clip[1] * y + clip[2] * z + clip[3] < 0) continue;
        }
      }
      indices[used++] = a;
      indices[used++] = b;
      indices[used++] = c;
    }
    offset += points.length / 3;
  }
  if (!used) throw Error('No visible metalwork');
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(indices.subarray(0, used), 1));
  const bvh = new MeshBVH(geometry, { strategy: CENTER, maxDepth: 38, targetLeafSize: 8 });
  const tree = MeshBVH.serialize(bvh, { cloneBuffers: false });
  self.postMessage(
    { positions, paint, size, tree, count: used / 3 },
    { transfer: [positions.buffer, indices.buffer, paint.buffer, ...tree.roots] },
  );
};
