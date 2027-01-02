import * as THREE from 'three';
import type {LizardModel} from './LizardModel';
import {LIPS, PEBBLES, WIDTH, alongLine as along} from './Tongue';

/** Whether a point of the closed sculpt lies on the folded skin between the lips, which the lining replaces. */
export const inMouth = (line: number[][], x: number, y: number, z: number, more = .05, thick = .05) => Math.abs(z) < along(WIDTH, x) + more && Math.abs(y - along(line, x)) < thick;

/** Whether a flat triangle at the very front, where the fold ends in a few long points, spans that skin too. */
export const spansMouth = (line: number[][], p: number[][]) => p.every(([x, y]) => x > 12.2 && Math.abs(y - along(line, x)) < .03) && p.some(([x, , z]) => Math.abs(z) < along(WIDTH, x) - .06);

/**
 * What an open mouth shows: pale gums along the jaws with a row of small,
 * close-set teeth on them, a wet pink floor, a paler palate with folds along it
 * and the slit in its middle through which the nose opens, a dark throat, and
 * skin stretched between the jaws at the corners. It hangs on the bones of the
 * head and the jaw.
 */
export function mouthLining({data, mesh}: LizardModel, head: number, jaw: number) {
  const at: number[] = [], colour: number[] = [], joint: number[] = [], share: number[] = [], uv: number[] = [], index: number[] = [];
  const line = [...data.mouth].reverse(), C = 46, R = 58, from = 9.7, to = 12.545, {smoothstep, lerp} = THREE.MathUtils;
  const hill = (d: number, wide: number) => Math.exp(-((d / wide) ** 2)), mix = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
  const grain = (x: number, z: number) => .5 + .25 * Math.sin(x * 9 + 3 * Math.sin(z * 7 + x * 2)) + .25 * Math.sin(z * 17 + 4 * Math.sin(x * 5));
  /** `down`: how much of it goes with the jaw. */
  const add = (x: number, y: number, z: number, down: number, c: readonly number[]) => {at.push(x, y, z); colour.push(...c); uv.push(x * .55, z * .55); joint.push(head, jaw, 0, 0); share.push(1 - down, down, 0, 0); return at.length / 3 - 1;};
  const FLOOR = [.47, .175, .15], PALATE = [.60, .33, .245], GUM = [.66, .355, .285], THROAT = [.055, .010, .009];
  /** Height above the closed lips toward the other jaw (negative: hollow), and colour, at a place across the mouth (-1..1). */
  const flesh = (x: number, v: number, lower: number) => {
    const wide = along(WIDTH, x), z = wide * v, side = Math.abs(z), edge = Math.min(wide - side, (to - x) * .9), along01 = smoothstep(x, 10.25, 10.8);
    const gum = hill(edge - .085, .05) * along01, valley = hill(edge - .20, .06) * along01, hollow = .20 * (1 - v * v) * smoothstep(to - x, .02, .5);
    let up = -hollow + .055 * gum - .030 * valley, c = mix(lower ? FLOOR : PALATE, GUM, Math.min(1, gum * 1.1 + smoothstep(.06, .0, edge)));
    c = c.map(v => v * (1 - .28 * valley) * (.90 + .2 * grain(x, z)));
    if (lower) {
      // Folds beside the root of the tongue.
      const fold = hill(side - .42 * wide, .10) + .7 * hill(side - .64 * wide, .07); up += .028 * fold * along01; c = c.map(v => v * (.86 + .22 * fold));
    } else {
      const slit = hill(z, .035 + .045 * smoothstep(x, 11.7, 10.8)) * smoothstep(x, 10.35, 10.7) * smoothstep(12.0, 11.75, x), ridge = hill(side - .17, .07) * smoothstep(x, 10.3, 10.8) * smoothstep(12.15, 11.8, x), rugae = Math.max(0, Math.sin((x + side * .5) * 34)) * smoothstep(side, .2, .4) * along01 * (1 - gum);
      up += .035 * ridge - .10 * slit + .006 * rugae; c = mix(c.map(v => v * (1 + .12 * ridge) * (.95 + .06 * rugae)), [.10, .022, .020], .92 * slit);
    }
    const deep = smoothstep(x, 9.95, 11.1); c = mix(THROAT, c, deep * (.72 + .28 * smoothstep(x, 10.6, 11.7)));
    return {up, c};
  };
  // (The outermost row on every side goes out over the lip and down behind its scales.)
  const sheets = [0, 1].map(lower => Array.from({length: C + 2}, (_, i) => Array.from({length: R + 3}, (_, k) => {
    const out = i > C || k < 1 || k > R + 1, x = i > C ? 12.588 : from + (to - from) * (1 - (1 - i / C) ** 1.25), v = THREE.MathUtils.clamp((k - 1) / R * 2 - 1, -1, 1), back = smoothstep(x, 9.7, 10.2), {up, c} = flesh(Math.min(x, to), v, lower);
    return add(x, along(line, x) + (out ? (lower ? -.05 : .055) : lower ? -.004 + up : .012 - up) * back, along(out ? LIPS : WIDTH, x) * v, .5 + (lower ? .5 : -.5) * back, out ? c.map(v => v * .7) : c);
  })));
  for (const [n, sheet] of sheets.entries()) for (let i = 0; i <= C; i++) for (let k = 0; k < R + 2; k++) {
    const a = sheet[i][k], b = sheet[i + 1][k], c = sheet[i][k + 1], d = sheet[i + 1][k + 1];
    if (n) index.push(a, c, b, b, c, d); else index.push(a, b, c, c, b, d);
  }
  // The corners of the mouth: a fold of skin between the jaws, sunk in between them, darker the farther back; its free edge is a hollow curve from one jaw to the other.
  for (const side of [-1, 1]) {
    const L = 14, T = 8, rows = Array.from({length: L + 1}, (_, i) => Array.from({length: T + 1}, (_, k) => {
      const u = i / L, t = k / T, bow = Math.sin(t * Math.PI), x = from + (10.98 - from) * u - .52 * bow ** .7 * u ** 2, back = smoothstep(x, 9.7, 10.2), edge = smoothstep(u, .75, 1);
      const c = mix(THROAT, [.30, .10, .085], smoothstep(x, 9.9, 10.9)).map(v => v * (1 + .25 * edge * bow));
      return add(x, along(line, x) + lerp(.03, -.02, t) * back, side * along(WIDTH, x) * (1 + .006 * (1 - bow) - .07 * bow), .5 + (t - .5) * back, c);
    }));
    for (let i = 0; i < L; i++) for (let k = 0; k < T; k++) {const a = rows[i][k], b = rows[i + 1][k], c = rows[i][k + 1], d = rows[i + 1][k + 1]; index.push(a, c, b, b, c, d);}
  }
  // Teeth: low triangles that touch at their feet, bigger towards the back, fused to the ridge of each jaw; before them a few small pegs.
  const root = [.60, .42, .31], ivory = [.70, .63, .48];
  const tooth = (x: number, z: number, lower: number, tall: number, w: number, dx: number, dz: number) => {
    const {up} = flesh(x, z / along(WIDTH, x), lower), sign = lower ? 1 : -1, foot = along(line, x) + (lower ? -.004 + up : .012 - up) - sign * .012, inward = -Math.sign(z || 1);
    const ring = [[-1, 0], [0, -.55], [1, 0], [0, .55]].map(([a, b]) => add(x + dx * w * a - dz * w * b * inward, foot, z + dz * w * a + dx * w * b * inward, lower, root));
    const tip = add(x - dx * w * .15, foot + sign * (tall + .012), z - dz * w * .15 + inward * dx * w * .15, lower, ivory);
    for (let i = 0; i < 4; i++) index.push(ring[i], ring[(i + 1) % 4], tip);
  };
  for (const lower of [0, 1]) {
    for (const side of [-1, 1]) for (let i = 0; i < 19; i++) {
      const x = 10.72 + i * .083, z = side * (along(WIDTH, x) - .085), slope = (along(WIDTH, x + .04) - along(WIDTH, x - .04)) / .08 * side, l = Math.hypot(1, slope);
      tooth(x, z, lower, (.062 - .0016 * i) * (.86 + .28 * ((i * 7 + lower * 3) % 5) / 4), .046, 1 / l, slope / l);
    }
    for (let i = 0; i < 4; i++) tooth(to - .10 - .02 * Math.abs(i - 1.5), (i - 1.5) * .15 + lower * .05, lower, .045, .026, 0, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joint, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(share, 4));
  // While the jaws have hardly parted all that lies near the lips is sunk behind them, and only a dark line is seen.
  const sunk = new Float32Array(at.length);
  for (let i = 0; i < at.length; i += 3) {
    const x = at[i], z = at[i + 2], wide = along(WIDTH, x), edge = Math.min(wide - Math.abs(z), to - x), down = share[i / 3 * 4 + 1] * 2 - 1, near = smoothstep(-edge, -.24, -.04) * Math.abs(down);
    sunk[i] = -near * Math.max(0, x - (to - .10)); sunk[i + 1] = near * (down > 0 ? -.075 : .065); sunk[i + 2] = -Math.sign(z) * near * Math.max(0, Math.abs(z) - (wide - .05));
  }
  g.morphAttributes.position = [new THREE.BufferAttribute(sunk, 3)]; g.morphTargetsRelative = true;
  g.setIndex(index); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
  const m = new THREE.SkinnedMesh(g, new THREE.MeshPhysicalMaterial({vertexColors: true, side: THREE.DoubleSide, bumpMap: PEBBLES, bumpScale: .22, roughness: .30, clearcoat: .35, clearcoatRoughness: .18, envMapIntensity: .4}));
  // What lies deep in, where it is dark, has the mouth about it and mirrors that, not the bright room: seen along, its wet skin gleamed pale there.
  const {material} = m; material.onBeforeCompile = s => {s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nfloat outside = smoothstep(.08, .52, vColor.r); outside *= outside; radiance *= outside; clearcoatRadiance *= outside;');}; material.customProgramCacheKey = () => 'mouth';
  m.name = 'mouth'; m.frustumCulled = false; m.receiveShadow = true; m.visible = false; m.updateMorphTargets(); m.morphTargetInfluences![0] = 1;
  m.bind(mesh.skeleton, new THREE.Matrix4()); m.bindMode = THREE.DetachedBindMode;
  return m;
}
