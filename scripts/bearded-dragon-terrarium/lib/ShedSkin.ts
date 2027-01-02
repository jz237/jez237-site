import * as THREE from 'three';
import {mulberry32} from './Textures';
import type {LizardModel} from './LizardModel';

/** Side of a cell of the map (sculpt cm), and the corner it starts from. */
const CELL = .25, LO = new THREE.Vector3(-17.5, -.75, -7.75), N = [124, 20, 62] as const;
/** The most pieces one skin comes off in; their number has to fit a byte, and one stands for none. */
const MOST = 250;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export type Part = 'head' | 'throat' | 'back' | 'belly' | 'arm' | 'leg' | 'foot' | 'tail';
/** One piece of the old skin, in the shape the body was modelled in (sculpt cm). */
export interface Piece {
  id: number; part: Part;
  at: THREE.Vector3; out: THREE.Vector3; r: number;
  /** From where it still holds to its free edge, and how much it curls up (rad per cm). */
  to: THREE.Vector3; curl: number;
  /** The nearest vertex of the skin, to follow it by. */
  vertex: number;
  /** Pieces next to it. */
  beside: Set<number>;
  /** 1 once it has come off; how far it has worked loose; how milky it is; how fresh the skin where it was. */
  gone: number; loose: number; milk: number; fresh: number;
}

/** The outline of a piece wanders: the same sum of waves here and in the shader. */
export function wander(p: THREE.Vector3, out: THREE.Vector3) {
  const {x, y, z} = p, s = Math.sin;
  return out.set(
    x + .13 * s(y * 2.9 + z * 1.7 + 1.3) + .07 * s(z * 6.7 - y * 3.1 + .4) + .035 * s(y * 15.1 + z * 12.3),
    y + .13 * s(z * 3.1 - x * 1.9 + 4.1) + .07 * s(x * 7.1 + z * 2.3 + 2.2) + .035 * s(z * 14.3 - x * 11.7),
    z + .13 * s(x * 2.7 + y * 2.1 + 2.6) + .07 * s(y * 6.1 + x * 4.3 + 5.1) + .035 * s(x * 13.7 + y * 16.1));
}

/**
 * The old skin in pieces: which piece every place on the body belongs to, and
 * how far each of them has come. The shader finds the pieces near a place in a
 * coarse map of the space round the body, and draws the line between two of
 * them itself, along the edges of the scales.
 */
export class ShedMap {
  readonly pieces: Piece[] = [];
  readonly near: THREE.Data3DTexture;
  readonly state: THREE.DataTexture;
  private data = new Float32Array(MOST * 3 * 4);
  private cells = new Uint8Array(N[0] * N[1] * N[2] * 4);
  private w = new THREE.Vector3();
  /** Which way the body itself faces at every vertex: a film over a knob or a thorn lifts with the skin around it, and does not swell. */
  readonly lay: THREE.BufferAttribute;
  /** Of every triangle of the skin: the two nearest pieces, and how far it lies from the line between them (cm). */
  private own!: Uint8Array; private next!: Uint8Array; private rim!: Float32Array;

  private constructor(readonly model: LizardModel) {
    this.near = new THREE.Data3DTexture(this.cells, N[0], N[1], N[2]); this.near.format = THREE.RGBAFormat; this.near.type = THREE.UnsignedByteType;
    this.near.minFilter = this.near.magFilter = THREE.NearestFilter; this.near.unpackAlignment = 1;
    this.state = new THREE.DataTexture(this.data, MOST, 3, THREE.RGBAFormat, THREE.FloatType);
    this.lay = new THREE.BufferAttribute(new Int8Array(model.mesh.geometry.attributes.position.count * 4), 4, true);
  }

  /** Cuts the skin up, a few milliseconds at a time; the map itself is there from the first step on, to be filled. The same `seed` gives the same pieces. */
  static *make(model: LizardModel, seed: number): Generator<ShedMap | void, ShedMap> {
    const map = new ShedMap(model), {pieces, w, cells} = map, rnd = mulberry32(seed);
    const g = model.mesh.geometry, {position: P, normal: Q, skinIndex, skinWeight, aux} = g.attributes, bones = model.data.bones;
    const partOf = (i: number): [Part, number] => {
      let best = 0; for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, best)) best = k;
      const name = bones[skinIndex.getComponent(i, best)].name, x = P.getX(i), low = Q.getY(i) < -.45;
      if (/_d\d/.test(name)) return ['foot', .42]; if (/hand/.test(name)) return ['foot', .55];
      if (/front/.test(name)) return ['arm', .72]; if (/hind/.test(name)) return ['leg', .82];
      if (/tail/.test(name)) return ['tail', x < -10 ? .95 : .85];
      if (/head/.test(name)) return [low ? 'throat' : 'head', .62]; if (/jaw|gular/.test(name)) return ['throat', .66];
      return low ? ['belly', 1.05] : ['back', /neck/.test(name) ? .70 : .88];
    };
    yield map;
    // Darts thrown at the skin: one that lands too near another is taken back.
    for (let tries = 0; tries < 9000 && pieces.length < MOST - 1; tries++) {
      if (tries % 250 === 249) yield;
      const i = Math.floor(rnd() * P.count); if (aux.getW(i) > .02 || aux.getZ(i) > .1 || aux.getY(i) > .3) continue;
      const [part, size] = partOf(i), r = size * (.78 + .5 * rnd()), at = new THREE.Vector3().fromBufferAttribute(P, i);
      if (pieces.some(p => p.at.distanceTo(at) < (p.r + r) * .68)) continue;
      const out = new THREE.Vector3().fromBufferAttribute(Q, i).normalize();
      pieces.push({id: pieces.length, part, at, out, r, to: new THREE.Vector3(), curl: .45 + .6 * rnd(), vertex: i, beside: new Set(), gone: 0, loose: 0, milk: 0, fresh: 0});
    }
    for (const p of pieces) map.lift(p, null, rnd);
    yield;
    yield* map.laid();
    // The map: only cells the skin passes through, and those next to them.
    const used = new Uint8Array(N[0] * N[1] * N[2]), at = (i: number, j: number, k: number) => i + N[0] * (j + N[1] * k);
    for (let v = 0; v < P.count; v++) {
      if (v % 8000 === 7999) yield;
      const i = Math.floor((P.getX(v) - LO.x) / CELL), j = Math.floor((P.getY(v) - LO.y) / CELL), k = Math.floor((P.getZ(v) - LO.z) / CELL);
      if (used[at(i, j, k)] === 2) continue; used[at(i, j, k)] = 2;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {const q = at(clamp(i + a, 0, N[0] - 1), clamp(j + b, 0, N[1] - 1), clamp(k + c, 0, N[2] - 1)); used[q] ||= 1;}
    }
    yield;
    const four = [0, 0, 0, 0], far = [0, 0, 0, 0]; let n = 0;
    for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
      const c = at(i, j, k); if (!used[c]) continue;
      if (++n % 900 === 0) yield;
      w.set(LO.x + (i + .5) * CELL, LO.y + (j + .5) * CELL, LO.z + (k + .5) * CELL); map.nearest(w, four, far);
      for (let q = 0; q < 4; q++) cells[c * 4 + q] = four[q];
    }
    map.near.needsUpdate = true;
    // Where every triangle lies among them.
    const index = g.index!, T = index.count / 3; map.own = new Uint8Array(T); map.next = new Uint8Array(T); map.rim = new Float32Array(T);
    for (let t = 0; t < T; t++) {
      if (t % 3500 === 3499) yield;
      const v = index.getX(t * 3); wander(w.fromBufferAttribute(P, v), w); map.within(w, four, far);
      map.own[t] = four[0]; map.next[t] = four[1]; map.rim[t] = (far[1] - far[0]) * pieces[four[0]].r * .5;
      if (map.rim[t] < .12) {pieces[four[0]].beside.add(four[1]); pieces[four[1]].beside.add(four[0]);}
    }
    map.write(); return map;
  }

  private *laid() {
    // The mean of the smooth skin's normals round about, gathered in boxes of .3 cm.
    const {position: P, normal: Q, aux} = this.model.mesh.geometry.attributes, S = .3, boxes = new Map<number, number[]>(), key = (i: number, j: number, k: number) => (i + 90) + 200 * ((j + 20) + 60 * (k + 40)), v = new THREE.Vector3(), n = new THREE.Vector3(), sum = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      if (i % 6000 === 5999) yield; if (aux.getW(i) > .005) continue;
      v.fromBufferAttribute(P, i); n.fromBufferAttribute(Q, i); const k = key(Math.floor(v.x / S), Math.floor(v.y / S), Math.floor(v.z / S)); let b = boxes.get(k); if (!b) boxes.set(k, b = [0, 0, 0, 0, 0, 0, 0]);
      b[0] += n.x; b[1] += n.y; b[2] += n.z; b[3] += v.x; b[4] += v.y; b[5] += v.z; b[6]++;
    }
    for (let i = 0; i < P.count; i++) {
      if (i % 1200 === 1199) yield;
      v.fromBufferAttribute(P, i); n.fromBufferAttribute(Q, i); const smoothSkin = aux.getW(i) <= .005; sum.set(0, 0, 0); if (smoothSkin) sum.copy(n).multiplyScalar(2);
      const x = Math.floor(v.x / S), y = Math.floor(v.y / S), z = Math.floor(v.z / S), wide = smoothSkin ? 1 : 2;
      for (let a = -wide; a <= wide; a++) for (let b = -wide; b <= wide; b++) for (let c = -wide; c <= wide; c++) {
        const q = boxes.get(key(x + a, y + b, z + c)); if (!q) continue;
        const d2 = (q[3] / q[6] - v.x) ** 2 + (q[4] / q[6] - v.y) ** 2 + (q[5] / q[6] - v.z) ** 2, w = q[6] * Math.exp(-d2 / .10) / Math.hypot(q[0], q[1], q[2], .01); if (smoothSkin && q[0] * n.x + q[1] * n.y + q[2] * n.z < 0) continue;
        sum.x += q[0] / q[6] * w; sum.y += q[1] / q[6] * w; sum.z += q[2] / q[6] * w;
      }
      if (sum.lengthSq() < 1e-12) sum.copy(n); sum.normalize(); this.lay.setXYZ(i, sum.x, sum.y, sum.z);
    }
  }

  /** The free edge of a piece points to `gap`, where there is no old skin any more, or else the way the scales point. */
  lift(p: Piece, gap: THREE.Vector3 | null, rnd: () => number) {
    if (gap) p.to.subVectors(gap, p.at); else p.to.set(p.part === 'arm' || p.part === 'leg' || p.part === 'foot' ? -.3 : -1, -.25, p.part === 'arm' || p.part === 'leg' || p.part === 'foot' ? Math.sign(p.at.z) : 0);
    p.to.x += (rnd() - .5) * .7; p.to.y += (rnd() - .5) * .5; p.to.z += (rnd() - .5) * .7;
    p.to.addScaledVector(p.out, -p.to.dot(p.out)); if (p.to.lengthSq() < 1e-4) p.to.set(-1, 0, 0); p.to.normalize();
  }

  /** The four nearest pieces to a place, by their size, and how far they are in their own radii. */
  private nearest(w: THREE.Vector3, four: number[], far: number[]) {
    far.fill(1e9); four.fill(0);
    for (const p of this.pieces) this.rank(p, w, four, far);
  }
  private rank(p: Piece, w: THREE.Vector3, four: number[], far: number[]) {
    const d = p.at.distanceTo(w) / p.r; if (d >= far[3]) return;
    let k = 3; while (k > 0 && d < far[k - 1]) {far[k] = far[k - 1]; four[k] = four[k - 1]; k--;} far[k] = d; four[k] = p.id;
  }
  /** The same by the map, as the shader does it; `w` has wandered already. */
  private within(w: THREE.Vector3, four: number[], far: number[]) {
    const c = (clamp(Math.floor((w.x - LO.x) / CELL), 0, N[0] - 1) + N[0] * (clamp(Math.floor((w.y - LO.y) / CELL), 0, N[1] - 1) + N[1] * clamp(Math.floor((w.z - LO.z) / CELL), 0, N[2] - 1))) * 4;
    far.fill(1e9); four.fill(0);
    const seen = [this.cells[c], this.cells[c + 1], this.cells[c + 2], this.cells[c + 3]];
    seen.forEach((id, k) => {if (seen.indexOf(id) === k) this.rank(this.pieces[id], w, four, far);});
  }

  /** How much a place on a loose piece stands off the skin (cm): along `out` and along the piece. */
  standing(p: Piece, rest: THREE.Vector3): [number, number] {
    const w = wander(rest, this.w), u = (w.x - p.at.x) * p.to.x + (w.y - p.at.y) * p.to.y + (w.z - p.at.z) * p.to.z;
    const l = Math.max(0, u - p.r * (1.05 - 2.25 * p.loose)), k = p.curl * (.4 + .6 * p.loose), a = Math.min(l * k, 1.9);
    return [(1 - Math.cos(a)) / k, Math.sin(a) / k - Math.min(l, 1.9 / k)];
  }

  /** The triangles that stand off the skin just now, for the loose skin's own mesh. */
  loosened(index: Uint32Array) {
    const {own, next, rim, pieces} = this, all = this.model.mesh.geometry.index!; let n = 0;
    for (let t = 0; t < own.length; t++) {
      const a = pieces[own[t]], b = pieces[next[t]], near = rim[t] < .5;
      if (!(!a.gone && (a.loose > 0 || near && b.gone) || near && !b.gone && (b.loose > 0 || a.gone && rim[t] < .2))) continue;
      index[n++] = all.getX(t * 3); index[n++] = all.getX(t * 3 + 1); index[n++] = all.getX(t * 3 + 2);
    }
    return n;
  }
  /** The triangles of one piece, with some to spare round its edge. */
  of(id: number) {const out: number[] = []; for (let t = 0; t < this.own.length; t++) if (this.own[t] === id || this.next[t] === id && this.rim[t] < .2) out.push(t); return out;}

  /** Tells the shader how far everything has come. */
  write() {
    const {data} = this, row = MOST * 4;
    for (const p of this.pieces) {
      const k = p.id * 4;
      data[k] = p.at.x; data[k + 1] = p.at.y; data[k + 2] = p.at.z; data[k + 3] = p.r;
      data[row + k] = p.to.x; data[row + k + 1] = p.to.y; data[row + k + 2] = p.to.z; data[row + k + 3] = p.curl;
      data[row * 2 + k] = p.gone; data[row * 2 + k + 1] = p.loose; data[row * 2 + k + 2] = p.milk; data[row * 2 + k + 3] = p.fresh;
    }
    this.state.needsUpdate = true;
  }
  dispose() {this.near.dispose(); this.state.dispose();}
}

/** Loose skin starts to stand off here (cm): below that the skin's own shader draws it. */
const OFF = '0.006';

const chunk = /* glsl */ `
uniform highp sampler3D uShedNear; uniform highp sampler2D uShedState;
vec3 shedWander(vec3 p){
  return p + 0.13 * sin(vec3(p.y * 2.9 + p.z * 1.7 + 1.3, p.z * 3.1 - p.x * 1.9 + 4.1, p.x * 2.7 + p.y * 2.1 + 2.6))
    + 0.07 * sin(vec3(p.z * 6.7 - p.y * 3.1 + 0.4, p.x * 7.1 + p.z * 2.3 + 2.2, p.y * 6.1 + p.x * 4.3 + 5.1))
    + 0.035 * sin(vec3(p.y * 15.1 + p.z * 12.3, p.z * 14.3 - p.x * 11.7, p.x * 13.7 + p.y * 16.1));
}
struct Shed { float id, gone, loose, milk, fresh; float up, along; float rim, gap; vec3 to; };
// What the old skin is like at a place: whose piece it is, how far that has come,
// how much it stands off, how far it is to the next piece and to bare skin.
Shed shedAt(vec3 p){
  vec3 w = shedWander(p);
  ivec4 n = ivec4(texelFetch(uShedNear, clamp(ivec3(floor((w - vec3(${LO.x.toFixed(2)}, ${LO.y.toFixed(2)}, ${LO.z.toFixed(2)})) / ${CELL})), ivec3(0), ivec3(${N[0] - 1}, ${N[1] - 1}, ${N[2] - 1})), 0) * 255.0 + 0.5);
  vec4 d = vec4(9.0), s[4]; int best = 0;
  for (int k = 0; k < 4; k++) { s[k] = texelFetch(uShedState, ivec2(n[k], 0), 0); d[k] = distance(w, s[k].xyz) / s[k].w; if (d[k] < d[best]) best = k; }
  vec4 at = s[best], to = texelFetch(uShedState, ivec2(n[best], 1), 0), how = texelFetch(uShedState, ivec2(n[best], 2), 0);
  Shed o; o.id = float(n[best]); o.gone = how.x; o.loose = how.y; o.milk = how.z; o.fresh = how.w; o.to = to.xyz; o.rim = 9.0; o.gap = 9.0;
  float held = 1.0;
  for (int k = 0; k < 4; k++) if (n[k] != n[best]) {
    float e = (d[k] - d[best]) * at.w * 0.5; vec4 other = texelFetch(uShedState, ivec2(n[k], 2), 0);
    o.rim = min(o.rim, e); if (other.x > 0.5) o.gap = min(o.gap, e);
    // Until it has torn off its neighbours they hold its sides down.
    else if (other.y < o.loose) held *= mix(smoothstep(0.0, 0.3, e), 1.0, smoothstep(0.12, 0.4, o.loose));
  }
  o.up = o.along = 0.0;
  if (o.gone < 0.5) {
    if (o.loose > 0.0) {
      float l = max(0.0, dot(w - at.xyz, to.xyz) - at.w * (1.05 - 2.25 * o.loose)), k = to.w * (0.4 + 0.6 * o.loose), a = min(l * k, 1.9);
      o.up = (1.0 - cos(a)) / k * held; o.along = (sin(a) / k - min(l, 1.9 / k)) * held;
    }
    // Next to bare skin the edge has lifted a little, here more, there less.
    o.up += (0.018 + 0.05 * smoothstep(-0.4, 0.9, sin(p.x * 5.3 + p.z * 3.7) + sin(p.y * 7.9 - p.x * 2.6) * 0.6)) * (1.0 - smoothstep(0.0, 0.34, o.gap)) * min(1.0, o.milk * 2.0);
  }
  return o;
}
`;

function put(source: string, from: string, to: string) {
  if (!source.includes(from)) throw new Error('The skin has changed: shedding does not find "' + from.slice(0, 50) + '"');
  return source.replace(from, () => to);
}

export type Layer = 'skin' | 'loose' | 'fallen';
type Shader = {uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string};

/** Adds the old skin to the shader of the skin: on the body itself, for what stands off it, or for a piece that has come off. */
export function addShed(shader: Shader, layer: Layer) {
  let v = shader.vertexShader, f = shader.fragmentShader;
  const film = layer !== 'skin';
  if (layer === 'loose') {
    v = put(v, 'void main() {', `attribute vec4 lay;\n${chunk}\nvarying float vOff;
vec3 shedPlace(vec3 p, vec3 n){ Shed s = shedAt(p); return p + n * s.up + s.to * s.along; }
void main() {`);
    v = put(v, '#include <morphtarget_vertex>', `#include <morphtarget_vertex>
{
  vec3 bn = normalize(lay.xyz), bt = normalize(abs(bn.x) < 0.8 ? cross(bn, vec3(1.0, 0.0, 0.0)) : cross(bn, vec3(0.0, 1.0, 0.0))), bb = cross(bn, bt);
  vec3 to = shedPlace(position, bn), by = to - position; vOff = length(by); transformed += by;
  if (vOff > ${OFF}) vPuffN += (aux.w > 0.005 ? 0.3 : 1.0) * ( normalize(cross(shedPlace(position + bt * 0.05, bn) - shedPlace(position - bt * 0.05, bn), shedPlace(position + bb * 0.05, bn) - shedPlace(position - bb * 0.05, bn))) - bn);
}`);
    f = put(f, '#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (vOff < ${OFF}) discard;`);
    f = put(f, 'varying vec3 vRest;', 'varying float vOff; varying vec3 vRest;');
  }
  if (layer === 'fallen') {
    v = put(v, 'attribute vec4 aux;', 'attribute vec4 aux; attribute vec3 rest; attribute vec3 restN; attribute vec4 way; varying float vPiece;');
    v = put(v, '#include <morphtarget_vertex>', `#include <morphtarget_vertex>
transformed = position; vRest = rest; vRestN = restN; vPuffN = objectNormal - restN; vScaleDir = way.xyz; vScaleK = fract(way.w); vPiece = floor(way.w);`);
    f = put(f, 'varying vec3 vRest;', 'varying float vPiece; varying vec3 vRest;');
  }
  f = put(f, 'vec4 lzProfile(float x)', `${chunk}\nvec4 lzProfile(float x)`);
  f = put(f, '// Drops standing on the scales', `
// --- the old skin (see ShedSkin) ---
// Which piece this scale belongs to, and the one across its nearest edge: a piece
// ends where scales end. (Far away, where scales are finer than a pixel, the place itself counts.)
vec3 sp = P * freq, vg1, vgb; sp += sdir * dot(sp, sdir) * (elong - 1.0);
vec3 vc = lzVoronoi(sp, mix(mix(0.55, 0.3, limb), 0.9, headK), vg1, vgb), rel = vg1 * vc.x; // (as in lzBodyScale)
vec3 toMid = rel + sdir * dot(rel, sdir) * (1.0 / elong - 1.0);
vec3 over = -vgb * 2.0 * (vc.y - dot(rel, vgb)) - rel; over += sdir * dot(over, sdir) * (1.0 / elong - 1.0);
// (Here and there it tears through a scale all the same.)
Shed old = shedAt(P - toMid / freq * detail * 0.72), beyond = shedAt(P + over / freq * detail);
float seam = (1.0 - smoothstep(0.0, 0.10, vc.y)) * detail;
float skinWet = wet, filmK = 0.0, filmLift = 0.0, filmEdge = 0.0;
${film ? `filmLift = ${layer === 'loose' ? 'vOff' : '0.2'}; if (${layer === 'loose' ? `old.gone > 0.5 || old.up < ${OFF} * 0.7` : 'abs(old.id - vPiece) > 0.5'}) discard;
filmK = 1.0; filmEdge = ${layer === 'loose' ? 'step(0.5, beyond.gone)' : 'step(0.5, abs(beyond.id - vPiece))'} * (1.0 - smoothstep(0.02, 0.22, vc.y)) * detail;`
  : `bool laid = old.gone > 0.5; bool under = !laid && old.up > ${OFF};
filmK = laid || under ? 0.0 : 1.0;`}
if (filmK > 0.0) {
  // Dry horn a few hundredths of a millimetre thick: grey and clouded while it still
  // lies close, whiter the more air there is beneath it; thickest in the middle of a
  // scale, thinnest in the folds between them. What dark there is in the pattern stays in it faintly.
  float air = ${layer === 'skin' ? 'smoothstep(0.45, 1.0, old.milk)' : '1.0'}, lum = dot(col, vec3(0.3, 0.55, 0.15));
  float thick = mix(1.0, mix(0.80, 1.0, smoothstep(0.02, 0.5, sH)) * (0.86 + 0.28 * fract(sCell.z * 5.3)), detail);
  float cloud = lzFbm(P * 2.3 + 9.0);
  vec3 horn = mix(vec3(0.42, 0.365, 0.285), vec3(0.56, 0.505, 0.41), air) * (0.82 + 0.36 * cloud) * (0.90 + 0.20 * fract(sCell.z * 9.1));
  horn *= mix(vec3(1.0), vec3(lum) / max(lum + 0.10, 0.02) * 1.35 + 0.05, 0.42);
  float cover = ${layer === 'skin' ? 'mix(0.70 * old.milk, 0.74, air)' : layer === 'fallen' ? '1.02' : '0.86'} * mix(0.72, 1.0, thick) * (0.88 + 0.24 * (cloud - 0.5));
  cover *= 1.0 - 0.55 * skinWet;
  ${layer === 'skin' ? `vec3 faded = mix(col, vec3(lum) * vec3(1.06, 1.0, 0.90), 0.42 * min(1.0, old.milk * 1.6));
  // Between two pieces that have worked loose the old skin has a crack.
  float split = seam * step(0.5, abs(old.id - beyond.id)) * (1.0 - step(0.5, beyond.gone)) * smoothstep(0.55, 1.0, min(old.milk, beyond.milk));
  col = mix(faded, horn, clamp(cover * (1.0 - 0.45 * split), 0.0, 1.0)); col *= 1.0 - 0.18 * split;`
  : `col = horn${layer === 'fallen' ? ' * 1.12' : ''}; diffuseColor.a = clamp(cover * mix(0.70, 1.0, thick), 0.0, 1.0);`}
  col = mix(col, col * 1.12 + 0.03, filmEdge);
}
${film ? '' : `else {
  // The new skin: clean, deep in colour, a little darker for a while where it has just been laid bare.
  float lum = dot(col, vec3(0.3, 0.55, 0.15)), young = under ? 1.0 : old.fresh;
  col = max(vec3(0.0), mix(vec3(lum), col, 1.0 + 0.30 * young)) * (1.0 - 0.07 * young);
  // What stands over it or beside it keeps the light off.
  vec3 light = normalize(uKeyDirView * vSkinN), n0 = nR; float high = max(dot(light, n0), 0.22); vec3 aside = (light - n0 * dot(light, n0)) / high;
  float dark = under ? 0.30 + 0.22 * exp(-old.up * 9.0) : 0.0;
  if (laid && min(old.rim, 1.0) < 0.75) {
    Shed a = shedAt(P + aside * 0.045 * min(1.0, 1.0 / max(length(aside), 0.01) * 2.2)); dark = max(dark, 0.38 * (1.0 - step(0.5, a.gone)) * smoothstep(0.004, 0.05, a.up));
    vec3 q = aside * 0.24; q *= min(1.0, 0.6 / max(length(q), 0.01)); Shed b = shedAt(P + q); dark = max(dark, 0.36 * (1.0 - step(0.5, b.gone)) * smoothstep(0.10, 0.26, b.up));
    // (and in the corner under the rim itself)
    dark = max(dark, 0.40 * seam * (1.0 - step(0.5, beyond.gone)));
  }
  col *= 1.0 - dark;
}`}
// Drops standing on the scales`);
  f = put(f, 'roughnessFactor = mix(roughnessFactor, 0.07, bead);', `roughnessFactor = mix(roughnessFactor, 0.07, bead);
if (filmK > 0.0) roughnessFactor = mix(roughnessFactor, mix(0.74, 0.50, smoothstep(0.004, 0.12, filmLift)), ${film ? '1.0' : 'old.milk'} * (1.0 - skinWet));
${film ? '' : 'else roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.70, under ? 0.0 : old.fresh * (1.0 - bead));'}`);
  f = put(f, 'vec3 nP = normalize(nRest - (g - dot(g, nRest) * nRest));', `if (filmK > 0.0) {
    // The old skin has kept the shape of the scales, worn softer, and creases where it is loose.
    float slack = ${film ? '1.0' : 'smoothstep(0.5, 1.0, old.milk) * 0.5'}; g *= mix(1.0, ${layer === 'fallen' ? '1.0' : film ? '0.62' : '0.60'}, slack);
    if (slack > 0.0) {
      vec3 cp = P * vec3(4.3, 5.1, 3.7) + 3.0; float c0 = abs(lzNoise(cp) - 0.5), e = 0.12;
      g += vec3(abs(lzNoise(cp + vec3(e, 0.0, 0.0)) - 0.5) - c0, abs(lzNoise(cp + vec3(0.0, e, 0.0)) - 0.5) - c0, abs(lzNoise(cp + vec3(0.0, 0.0, e)) - 0.5) - c0) / e * 0.42 * slack * smoothstep(2.5, 0.8, pix);
    }
  }
  vec3 nP = normalize(nRest - (g - dot(g, nRest) * nRest));`);
  f = put(f, 'reflectedLight.indirectDiffuse *= ao * micro;', 'micro = mix(micro, 1.0, filmK * 0.55); reflectedLight.indirectDiffuse *= ao * micro;');
  if (film) {
    f = put(f, 'normal = normalize(vSkinN * nP);', 'normal = normalize(vSkinN * nP); if (!gl_FrontFacing) normal = -normal;');
    // Held against the lamp it glows, as paper does.
    f = put(f, '// the lamp glowing through thin parts: spines', `{
    vec3 nF = normalize(normal); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.9, 0.74) * uKeyColor * (max(0.0, dot(-nF, uKeyDirView)) * 0.62 + pow(max(0.0, dot(-normalize(vViewPosition), uKeyDirView)), 4.0) * 0.25) * uLamp;
  }
  // the lamp glowing through thin parts: spines`);
  }
  shader.vertexShader = v; shader.fragmentShader = f;
}

/** The lids of a dragon about to shed are clouded too: the rings round the open eye and the scales of the closed one, but not the dark edge. */
export function addMilk(shader: Shader) {
  const film = (on: string, scale: string, one: string) => `${on} = mix(${on}, vec3(0.34, 0.32, 0.29) * (0.55 + 0.45 * ${scale}) * (0.88 + 0.24 * ${one}), min(1.0, uMilk * 1.7) * 0.80);\n`;
  const plain = 'plain = mix(plain, vec3(0.03, 0.022, 0.016),', scaly = '// Between the lids, and where they go in';
  let f = put(shader.fragmentShader, 'uniform float uOpen;', 'uniform float uOpen; uniform float uMilk;');
  f = put(f, plain, film('plain', 'bead', 'fract(ri * 0.37)') + plain);
  shader.fragmentShader = put(f, scaly, film('col', 'tall', 'id.z') + scaly);
}
