import * as THREE from 'three';
import {groundHeight} from './Ground';
import {BACK, LAYOUT, MOVED} from './Layout';
import {AT_FIRST, outcropAt} from './Places';
import type {Stand} from './SandSite';
import {mulberry32, tileNoise} from './Textures';

const AT = outcropAt(LAYOUT);
/**
 * Low sandstone breaking out of the back wall beside the driftwood: seen,
 * never touched. It keeps within `OUTCROP.depth` of the wall, where the
 * animal has no room to stand, so nothing needs to know its shape.
 */
export const OUTCROP = {x0: AT + .30, x1: AT + .79, depth: .082};
const smooth = THREE.MathUtils.smoothstep;
/** The same rock wherever it breaks out: its unevenness goes along with it. */
const same = (x: number) => MOVED ? x - AT + AT_FIRST.log.x : x;
/** Slow unevenness along a line, -1..1. */
const wander = (x: number, seed: number) => tileNoise(x + 20, 7.5, 256, seed) * 2 - 1;
/** Old cracks run through all beds, a little aslant: where they meet the sand (m from the left end) and how they lean. */
const CRACKS = [[.105, .25], [.255, -.18], [.405, .30]];

/** Height of the rock above the sand: a mass on the right with a low shoulder to its left. */
export function outcropTop(x: number) {
  const main = .190 * Math.exp(-(Math.abs((x - AT - .640) / .150) ** 3)), low = .082 * Math.exp(-(Math.abs((x - AT - .435) / .135) ** 4));
  const rough = .016 * wander(same(x) * 22, 301) + .006 * wander(same(x) * 70, 302);
  return Math.max(0, (main ** 3 + low ** 3) ** (1 / 3) + rough) * smooth(Math.min(x - OUTCROP.x0, OUTCROP.x1 - x), 0, .035);
}

function face(x: number, h: number, top: number) {
  if (top < 1e-4) return 0;
  const u = same(x);
  // Beds of uneven thickness, dipping to the left; each juts out or lies back in its own way along the wall.
  const rise = h + (x - OUTCROP.x0) * .11 + .004 * wander(u * 18, 305), level = rise / .030 + .30 * Math.sin(rise * 88) + .14 * Math.sin(rise * 171 + 2) + 40;
  const bed = Math.floor(level), part = level - bed;
  const out = wander(u * 9 + bed * 5.3, 310) * .011 + wander(u * 31 + bed * 3.1, 311) * .004;
  // Hard above, crumbling beneath: every bed overhangs the seam under it.
  const seam = (.011 * (1 - smooth(part, 0, .30)) + .003 * smooth(part, .80, 1)) * (.30 + .70 * smooth(wander(u * 7 + bed * 9.7, 312), -.5, .4));
  const crack = CRACKS.reduce((q, [at, lean]) => q + Math.exp(-(((x - OUTCROP.x0 - at - lean * h - .005 * wander(h * 60, 320)) / .0035) ** 2)), 0) * .012;
  const lean = .062 - .15 * h, shoulder = Math.sqrt(Math.max(0, 1 - Math.min(1, h / top) ** 5));
  const grain = .0016 * wander(u * 110 + h * 190, 330) + .0012 * wander(u * 60 - h * 330, 331);
  return THREE.MathUtils.clamp((lean + out - seam - crack + grain) * shoulder * smooth(top, 0, .035), 0, OUTCROP.depth - .002);
}

/** The visible face and its ledges, open toward the wall, with the rubble along its foot. */
export function outcropGeometry() {
  const NX = 230, FACE = 74, position: number[] = [], index: number[] = [], rows = FACE + 2;
  for (let i = 0; i <= NX; i++) {
    const x = OUTCROP.x0 + (OUTCROP.x1 - OUTCROP.x0) * i / NX, top = outcropTop(x), foot = groundHeight(x, BACK + .06) - .006;
    for (let j = 0; j < rows; j++) {
      // Up the face, over the edge, then back along the top to the wall.
      const h = Math.min(1, j / FACE) * (top + .006), out = j <= FACE ? face(x, Math.max(0, h - .006), top) : 0;
      position.push(x, foot + h, BACK + out + (j > FACE ? -.002 : .002));
    }
    if (i < NX) for (let j = 0; j < rows - 1; j++) {const a = i * rows + j, b = a + rows; index.push(a, b, a + 1, a + 1, b, b + 1);}
  }
  const random = mulberry32(57);
  for (let i = 0; i < 40; i++) {
    const x = OUTCROP.x0 + .03 + random() * (OUTCROP.x1 - OUTCROP.x0 - .05), z = BACK + .055 + random() * .022, r = Math.min(.0035 + random() ** 2 * .011, OUTCROP.depth + BACK - z);
    const turn = random() * 6.3, y = groundHeight(x, z) + r * .25, chip = new THREE.IcosahedronGeometry(1, 1).attributes.position, base = position.length / 3, p = new THREE.Vector3();
    for (let k = 0; k < chip.count; k++) {
      p.fromBufferAttribute(chip, k).multiplyScalar(.80 + .20 * Math.sin(p.x * 2.7 + i) * Math.sin(p.y * 3.1 + p.z * 2.3 + i * 2));
      const px = p.x * Math.cos(turn) - p.z * .75 * Math.sin(turn), pz = p.x * Math.sin(turn) + p.z * .75 * Math.cos(turn);
      position.push(x + px * r, y + p.y * r * .62, z + pz * r); index.push(base + k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}

/** Its foot, for the sand to gather against. */
export function outcropStands(): Stand[] {
  return Array.from({length: 14}, (_, i) => {
    const x = OUTCROP.x0 + (OUTCROP.x1 - OUTCROP.x0) * (i + .5) / 14;
    return {x, z: BACK, rx: .024, rz: Math.max(.006, face(x, .01, outcropTop(x)))};
  });
}
