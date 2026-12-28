import * as THREE from 'three';
import type {LizardModel} from './LizardModel';

/** Half the width of the mouth inside the lips along the head (sculpt cm). */
const WIDTH = [[9.7, 1.20], [10.3, 1.38], [10.7, 1.34], [11, 1.22], [11.4, 1.03], [11.8, .83], [12.2, .66], [12.45, .54], [12.55, .41]];
const along = (table: number[][], x: number) => {
  let i = 1; while (i < table.length - 1 && x > table[i][0]) i++;
  const [a, b] = [table[i - 1], table[i]], t = THREE.MathUtils.clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
  return a[1] + (b[1] - a[1]) * t;
};

/** Whether a point of the closed sculpt lies on the folded skin between the lips, which the lining replaces. */
export const inMouth = (line: number[][], x: number, y: number, z: number) => Math.abs(z) < along(WIDTH, x) + .05 && Math.abs(y - along(line, x)) < .05;

/** Whether a flat triangle at the very front, where the fold ends in a few long points, spans that skin too. */
export const spansMouth = (line: number[][], p: number[][]) => p.every(([x, y]) => x > 12.2 && Math.abs(y - along(line, x)) < .03) && p.some(([x, , z]) => Math.abs(z) < along(WIDTH, x) - .06);

/**
 * What an open mouth shows: a pale pink palate and floor, darker towards the
 * throat, skin stretched between the jaws at the corners, and the small teeth
 * of an agamid along their edges. It hangs on the bones of the head and the jaw.
 */
export function mouthLining({data, mesh}: LizardModel, head: number, jaw: number) {
  const at: number[] = [], colour: number[] = [], joint: number[] = [], share: number[] = [], index: number[] = [];
  const line = [...data.mouth].reverse(), C = 14, R = 10, from = 9.7, to = 12.545;
  /** `down`: how much of it goes with the jaw. */
  const add = (x: number, y: number, z: number, down: number, c: readonly number[]) => {at.push(x, y, z); colour.push(...c); joint.push(head, jaw, 0, 0); share.push(1 - down, down, 0, 0); return at.length / 3 - 1;};
  const flesh = (x: number, edge: number) => {const deep = THREE.MathUtils.smoothstep(x, 9.8, 11.3), k = .10 + .90 * deep, pale = .16 * edge * deep; return [(.40 + pale) * k, (.135 + pale * .9) * k * (.7 + .3 * deep), (.120 + pale * .8) * k * (.7 + .3 * deep)];};
  const sheets = [0, 1].map(lower => Array.from({length: C + 1}, (_, i) => Array.from({length: R + 1}, (_, k) => {
    const x = from + (to - from) * i / C, v = k / R * 2 - 1, z = along(WIDTH, x) * v, arch = 1 - v * v, back = THREE.MathUtils.smoothstep(x, 9.7, 10.2);
    const y = along(line, x) + (lower ? -.01 - .20 * arch : .02 + .20 * arch) * back;
    return add(x, y, z, .5 + (lower ? .5 : -.5) * back, flesh(x, v * v));
  })));
  for (const [n, sheet] of sheets.entries()) for (let i = 0; i < C; i++) for (let k = 0; k < R; k++) {
    const a = sheet[i][k], b = sheet[i + 1][k], c = sheet[i][k + 1], d = sheet[i + 1][k + 1];
    if (n) index.push(a, c, b, b, c, d); else index.push(a, b, c, c, b, d);
  }
  // The corners of the mouth.
  for (const k of [0, R]) for (let i = 0; i < 6; i++) {
    const a = sheets[0][i][k], b = sheets[0][i + 1][k], c = sheets[1][i][k], d = sheets[1][i + 1][k];
    if (i < 5) index.push(a, c, b, b, c, d); else index.push(a, c, b);
  }
  // Teeth: low points, bigger towards the back, fused to the edge of each jaw.
  for (const lower of [0, 1]) for (const side of [-1, 1]) for (let i = 0; i < 17; i++) {
    const x = 10.85 + i * .094, size = (.040 - .0009 * i) * (.85 + .3 * ((i * 7 + lower * 3) % 5) / 4), z = side * (along(WIDTH, x) - .045), y = along(line, x) + (lower ? -.02 : .03), up = lower ? 1 : -1, ivory = [.50, .43, .30];
    const w = size * .62, foot = [add(x - w, y, z, lower, ivory), add(x + w, y, z, lower, ivory), add(x, y, z - side * w * 1.3, lower, ivory)], tip = add(x - w * .2, y + up * size * 1.5, z - side * w * .4, lower, ivory);
    index.push(foot[0], foot[1], tip, foot[1], foot[2], tip, foot[2], foot[0], tip);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joint, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(share, 4));
  g.setIndex(index); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
  const m = new THREE.SkinnedMesh(g, new THREE.MeshPhysicalMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: .42, clearcoat: .12, clearcoatRoughness: .4, envMapIntensity: .22}));
  m.name = 'mouth'; m.frustumCulled = false; m.receiveShadow = true; m.visible = false;
  m.bind(mesh.skeleton, new THREE.Matrix4()); m.bindMode = THREE.DetachedBindMode;
  return m;
}
