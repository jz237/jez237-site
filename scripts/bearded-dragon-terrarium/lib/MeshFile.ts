/**
 * The dragon's mesh as it is sent: every byte of the baked buffer comes back, in
 * the same place, so rig, tests and recorded runs see the very same animal. The
 * numbers are only put in an order gzip can shorten (5.4 MB to 1.4 MB):
 * differences instead of values, small ones first, and like bytes together.
 * Written by tools/encode-assets.py.
 */
export interface MeshLayout {vertexCount: number; indexCount: number; offsets: Record<string, number>}

/** A signed difference stored as 0, -1, 1, -2, 2 … */
const signed = (n: number) => n >>> 1 ^ -(n & 1);

export function unpackMesh({vertexCount: V, indexCount: I, offsets}: MeshLayout, packed: Uint8Array): ArrayBuffer {
  const whole = V * 28 + I * 4, words = new Uint32Array(whole / 4), bytes = new Uint8Array(words.buffer);
  if (packed.length !== V * 28 + I * 3) throw new Error(`The mesh file holds ${packed.length} bytes, not ${V * 28 + I * 3}`);
  let at = 0;
  // Positions, one axis after the other: each float's bits, ordered so that near numbers have near bits.
  for (let axis = 0, to = offsets.position / 4; axis < 3; axis++, at += V * 4) {
    let last = 0;
    for (let v = 0, k = at; v < V; v++, k++) {
      last = last + signed(packed[k] | packed[k + V] << 8 | packed[k + V * 2] << 16 | packed[k + V * 3] << 24) | 0;
      words[to + v * 3 + axis] = last ^ last >> 31 & 0x7fffffff;
    }
  }
  // Normals and the baked skin values change little from one vertex to the next.
  for (const name of ['normal', 'aux']) for (let c = 0; c < 4; c++) {
    let last = 0;
    for (let v = 0, to = offsets[name] + c; v < V; v++, to += 4) bytes[to] = last = last + packed[at++] & 255;
  }
  for (const name of ['skinIndex', 'skinWeight']) {bytes.set(packed.subarray(at, at + V * 4), offsets[name]); at += V * 4;}
  // Triangles mostly use the newest vertices: counted back from the first one not used yet.
  let next = 0;
  for (let i = 0, to = offsets.index / 4; i < I; i++, at++) {
    const vertex = next - signed(packed[at] | packed[at + I] << 8 | packed[at + I * 2] << 16);
    words[to + i] = vertex;
    if (vertex >= next) next = vertex + 1;
  }
  return words.buffer;
}

/** Gunzips in the browser itself where it can; the script for the few that cannot is only loaded there. */
export async function gunzip(data: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  // (A server that marks the file as encoded has the browser unpack it before we see it.)
  if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
  if (typeof DecompressionStream === 'undefined') return (await import('three/examples/jsm/libs/fflate.module.js')).gunzipSync(data);
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
