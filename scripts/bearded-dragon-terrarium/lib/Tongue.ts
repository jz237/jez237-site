import * as THREE from 'three';

const {smoothstep, clamp, lerp} = THREE.MathUtils;
/** Rows from root to tip, and points round each. */
const ROWS = 40, ROUND = 28;
/** Where it is rooted, where its middle lies, and where the tip rests (sculpt cm along the head). */
const ROOT = 10.2, MIDDLE = 11.35, REST = 11.95, LIP = 12.5;
const RESTING = REST - ROOT;
const power = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;

/** The wet, pebbled skin: round papillae packed side by side, as heights. */
function papillae() {
  const N = 128, cells = 15, data = new Uint8Array(N * N * 4), rnd = (i: number) => {const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
  const at = (i: number, j: number) => {const n = ((j % cells + cells) % cells) * cells + (i % cells + cells) % cells; return [i + .5 + .62 * (rnd(n) - .5), j + .5 + .62 * (rnd(n + 999) - .5), .72 + .28 * rnd(n + 4321)];};
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N * cells, v = y / N * cells; let h = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {const [a, b, big] = at(Math.floor(u) + i, Math.floor(v) + j); h = Math.max(h, big * Math.sqrt(Math.max(0, 1 - ((u - a) ** 2 + (v - b) ** 2) / .46)));}
    const k = (y * N + x) * 4; data[k] = data[k + 1] = data[k + 2] = 255 * h; data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/** (Made with the page, not when a mouth first opens: that would cost a moment then.) */
export const PEBBLES = papillae();

/** Half the width of the mouth inside the lips along the head (sculpt cm). */
export const WIDTH = [[9.7, 1.20], [10.3, 1.38], [10.7, 1.34], [11, 1.22], [11.4, 1.03], [11.8, .83], [12.2, .66], [12.45, .54], [12.55, .41]];
/** The same as far as the outer edge of the lips, under which the gums end. */
export const LIPS = [[9.7, 1.30], [10.3, 1.45], [10.6, 1.425], [10.9, 1.305], [11.2, 1.185], [11.5, 1.03], [11.8, .875], [12.1, .735], [12.4, .62], [12.55, .50], [12.6, .39]];
export const alongLine = (table: number[][], x: number) => {
  let i = 1; while (i < table.length - 1 && x > table[i][0]) i++;
  const [a, b] = [table[i - 1], table[i]], t = THREE.MathUtils.clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
  return a[1] + (b[1] - a[1]) * t;
};

export interface TongueState {
  /** 0..1 put out over the lip, and 0..1 shot out toward something. */
  out: number; reach: number;
  /** Put out to one side (-1..1), and curled up over the upper lip (0..1). */
  side?: number; curl?: number;
  /** Where the tip is while it shoots out (jaw frame), and how far that is from where it starts. */
  tip: THREE.Vector3;
  /** How far the jaws are apart (radians). */
  gape: number;
  /** Nothing of it goes below this height of the scene. */
  floor: number;
  /** Height of the water it is put down to. */
  water: number;
}

/**
 * The tongue of a bearded dragon: broad, thick and fleshy, rooted far back on
 * the floor of the mouth, with a furrow down its middle, a blunt, slightly
 * notched, paler tip, and wet pebbled skin. It is one piece from root to tip:
 * put out, it slides over the lower lip and hangs down a little; shot out, it
 * stretches toward the prey and gets narrower. Everything is in the frame of the jaw.
 */
export class Tongue {
  readonly mesh: THREE.Mesh;
  private at = new Float32Array((ROWS + 1) * ROUND * 3);
  private tint = new Float32Array((ROWS + 1) * ROUND * 3);
  private uv = new Float32Array((ROWS + 1) * ROUND * 2);
  /** The middle of the tip, in the scene. */
  readonly end = new THREE.Vector3();
  private last = '';
  private knots = [0, 1, 2, 3].map(() => new THREE.Vector3());
  private path = Array.from({length: ROWS + 1}, () => new THREE.Vector3());
  private curve = new THREE.CatmullRomCurve3(this.knots, false, 'centripetal');

  /** `line`: height of the closed lips along the head. */
  constructor(private line: (x: number) => number) {
    const g = new THREE.BufferGeometry(), index: number[] = [];
    for (let i = 0; i < ROWS; i++) for (let k = 0; k < ROUND; k++) {
      const a = i * ROUND + k, b = i * ROUND + (k + 1) % ROUND, c = a + ROUND, d = b + ROUND;
      index.push(a, c, b, b, c, d);
    }
    g.setIndex(index);
    // (Its normals too, although they are worked out later: without them its shader would be made for a mesh that has none, and once more, while the picture waits, when it first comes out.)
    for (const [name, array, size] of [['position', this.at, 3], ['normal', new Float32Array(this.at.length), 3], ['color', this.tint, 3], ['uv', this.uv, 2]] as const) g.setAttribute(name, new THREE.BufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
    this.mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({vertexColors: true, bumpMap: PEBBLES, bumpScale: .75, roughness: .30, specularIntensity: 1, envMapIntensity: .6, clearcoat: .25, clearcoatRoughness: .25}));
    this.mesh.name = 'tongue'; this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.matrixAutoUpdate = false;
  }

  /** Height of what it lies on: the floor of the mouth, and the lip it has to pass over. */
  private bed(x: number, z = 0) {return this.line(Math.min(x, LIP)) - .2 + .22 * Math.max(smoothstep(x, 11.75, 12.3), this.atLip(x, z)) - 3 * Math.max(0, x - 12.72);}
  /** How near it is to going out over the side of the mouth. */
  private atLip(x: number, z: number) {return z ? smoothstep(Math.abs(z) / alongLine(WIDTH, x), .55, .85) : 0;}

  /** Height of the upper lip above the jaw's frame when the jaws are so far apart; before the snout it rises no steeper than the tongue bends. */
  private roof(x: number, gape: number) {return this.line(Math.min(x, LIP)) + Math.tan(gape) * (Math.min(x, 12.7) - 10) + .9 * Math.max(0, x - 12.72);}

  /** Whether it gets to a point (jaw frame) out of the open mouth: not through the snout to what is above it. */
  reaches(p: THREE.Vector3, gape: number) {return p.x > 11.6 && p.y < this.roof(p.x, gape) + .05;}

  /** Where the tip is when it is put out so far and nothing else moves it. */
  private licking(out: number, thick: number, to: THREE.Vector3) {
    const x = REST + 1.5 * out, past = Math.max(0, x - LIP - .1);
    return to.set(x - .35 * past * past, Math.max(this.bed(Math.min(x, LIP)), this.bed(REST)) + thick - .95 * past ** 1.25, 0);
  }

  /** `jaw`: the frame of the jaw in the scene, which is also where the mesh is put. */
  update(jaw: THREE.Matrix4, s: TongueState) {
    const {mesh} = this;
    mesh.visible = s.gape > .016 || s.out > .02 || s.reach > .01;
    if (!mesh.visible) return;
    mesh.matrix.copy(jaw);
    const e = jaw.elements, key = [s.out, s.reach, s.side ?? 0, s.curl ?? 0, s.gape, ...s.tip.toArray(), s.floor, s.water, ...s.floor > -9 || s.water > -9 ? [e[1], e[5], e[9], e[13]] : []].map(v => v.toFixed(5)).join();
    if (key === this.last) {this.end.copy(this.path[ROWS]).applyMatrix4(jaw); return;}
    this.last = key;

    // The way it takes. Between the lips it is no thicker than the room there is.
    const room = (x: number) => Math.tan(s.gape) * (x - 10), thick = Math.min(.15, .03 + .44 * room(LIP)), out = Math.max(0, s.out);
    const [root, middle, over, tip] = this.knots;
    this.licking(out, thick, tip);
    const aside = clamp(s.side ?? 0, -1, 1), curl = clamp(s.curl ?? 0, 0, 1) * smoothstep(out, .3, .8), k = Math.abs(aside) * smoothstep(out, .1, .6);
    if (k > 0 || curl > 0) {
      // Round the lips, whose front is a bow; and up against the snout.
      const x = lerp(tip.x, 12.0, k ** 1.5), edge = alongLine(LIPS, Math.min(x, 12.6));
      tip.x = lerp(x, Math.min(x, 13.0), curl); tip.z = Math.sign(aside) * (edge + .24) * Math.min(1, k / .55); tip.y = Math.max(this.bed(Math.min(tip.x, LIP), tip.z) + thick - .16 * k * (1 - curl), tip.y * (1 - k) + k * (this.line(tip.x) - .1));
      tip.y = lerp(tip.y, this.line(Math.min(tip.x, LIP)) + Math.tan(s.gape) * (Math.min(tip.x, 12.7) - 10) + .32, curl);
    }
    if (s.water > -9) {
      const over = clamp(e[1] * tip.x + e[5] * tip.y + e[9] * tip.z + e[13] - s.water, 0, .014) * smoothstep(out, .25, .65), k = over / (e[1] * e[1] + e[5] * e[5] + e[9] * e[9]);
      tip.x -= e[1] * k; tip.y -= e[5] * k; tip.z -= e[9] * k;
    }
    if (s.reach > 0) tip.lerp(s.tip, smoothstep(s.reach, 0, .3));
    const under = (p: THREE.Vector3) => Math.min(p.y, Math.max(this.roof(p.x, s.gape) - thick + curl * (3.2 * Math.max(0, p.x - 12.66) + 2.4 * Math.max(0, Math.abs(p.z) - alongLine(LIPS, p.x))), this.bed(p.x, p.z) + thick * .9));
    tip.y = under(tip);
    root.set(ROOT, this.bed(ROOT) + .1, 0); middle.set(MIDDLE, this.bed(MIDDLE) + .15, tip.z * .08);
    over.lerpVectors(middle, tip, .6); over.z = tip.z * (k ? .62 : .5); over.y = curl > 0 ? lerp(Math.max(over.y, this.bed(over.x, over.z) + thick), this.bed(over.x, over.z) + thick, curl) : Math.max(over.y, this.bed(over.x, over.z) + thick);
    const {path} = this;
    for (let i = 0; i <= ROWS; i++) {
      // (Closer together toward the tip, which is round.)
      const p = this.curve.getPoint(1 - (1 - i / ROWS) ** 1.5, path[i]);
      p.y = under(p); p.y = Math.max(p.y, this.bed(p.x, p.z) + thick * .9);
    }
    // It bends in a round, over the lip as elsewhere.
    for (let n = 0; n < 14; n++) for (let i = 1; i < ROWS; i++) path[i].y = .5 * path[i].y + .25 * (path[i - 1].y + path[i + 1].y);
    let length = 0;
    for (let i = 0; i <= ROWS; i++) {
      const p = path[i];
      if (s.floor > -9) {
        const up = s.floor + thick * .8 * Math.hypot(e[1], e[5], e[9]) - (e[1] * p.x + e[5] * p.y + e[9] * p.z + e[13]);
        if (up > 0) {const k = up / (e[1] * e[1] + e[5] * e[5] + e[9] * e[9]); p.x += e[1] * k; p.y += e[5] * k; p.z += e[9] * k;}
      }
      if (i) length += p.distanceTo(path[i - 1]);
    }
    this.end.copy(path[ROWS]).applyMatrix4(jaw);
    const stretched = Math.max(1, length / RESTING), narrow = stretched ** -.28, end = .34, {at, tint, uv} = this;
    const along = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    let gone = 0;
    for (let i = 0; i <= ROWS; i++) {
      const p = path[i]; if (i) gone += p.distanceTo(path[i - 1]);
      along.subVectors(path[Math.min(ROWS, i + 1)], path[Math.max(0, i - 1)]).normalize();
      side.crossVectors(along, Y).normalize(); up.crossVectors(side, along);
      const left = length - gone, share = gone / length, cap = clamp(1 - left / end, 0, 1), blunt = (1 - cap ** 2.5) ** (1 / 2.5), flat = Math.sqrt(1 - cap * cap);
      const lips = Math.max(smoothstep(p.x, 11.6, 12.3) * (1 - smoothstep(p.x, 12.7, 13)), this.atLip(p.x, p.z)), full = lerp(.18, .135, smoothstep(share, .35, 1)) * narrow ** .6;
      const wide = lerp(.47, .40, smoothstep(share, .3, 1)) * narrow * blunt, high = Math.min(full, lerp(1, thick, lips)) * (.12 + .88 * flat) * (i === ROWS ? 0 : 1);
      const tipward = smoothstep(share, 1 - 1.15 / length * .5, 1), deep = .22 + .78 * smoothstep(p.x, 10.6, 12.1);
      for (let k = 0; k < ROUND; k++) {
        const angle = k / ROUND * Math.PI * 2, c = Math.cos(angle), sn = Math.sin(angle), v = power(c, .82), z = wide * v, top = Math.max(0, sn);
        const furrow = Math.exp(-((z / .05) ** 2)) * smoothstep(share, .12, .4);
        let y = high * power(sn, .8) * (sn < 0 ? .8 : 1);
        y -= top * furrow * Math.min(.045, high * .4);
        // The notch: the middle of the tip stays behind.
        const back = -.05 * Math.exp(-((z / .06) ** 2)) * cap ** 2;
        const n = i * ROUND + k, q = n * 3;
        at[q] = p.x + side.x * z + up.x * y + along.x * back; at[q + 1] = p.y + side.y * z + up.y * y + along.y * back; at[q + 2] = p.z + side.z * z + up.z * y + along.z * back;
        uv[n * 2] = (z + (sn < 0 ? .37 : 0)) * 2.8; uv[n * 2 + 1] = (gone / stretched ** .5 + back) * 2.8;
        const pale = clamp(.75 * tipward + .28 * Math.abs(v) ** 6, 0, 1), dark = deep * (1 - .28 * top * furrow) * (sn < 0 ? .85 : 1);
        tint[q] = lerp(.45, .58, pale) * dark; tint[q + 1] = lerp(.098, .27, pale) * dark; tint[q + 2] = lerp(.092, .185, pale) * dark;
      }
    }
    const g = mesh.geometry; g.computeVertexNormals();
    for (const name of ['position', 'color', 'uv']) g.attributes[name].needsUpdate = true;
  }
}
