// Cut fronds are edible all the way down to the rachis. Keep individual
// sprays in the offering's group until it is disposed. Their true midribs
// provide contact points for both the reach and the first chew.
import { DoubleSide, MathUtils, Mesh, MeshStandardMaterial, Quaternion, Color, Vector3 } from 'three';
import { PlantBuilder } from './floragen.js';
import { worldPoint } from './landmarks.js';

const { smoothstep } = MathUtils;
const p = new Vector3(),
  q = new Vector3(),
  forward = new Vector3(),
  local = new Quaternion(),
  spin = new Quaternion();
const across = new Vector3(1, 0, 0);
const up = new Vector3(0, 1, 0);

// Small cut leaves are seen at jaw's length. Give each leaflet a
// raised vein, two folded faces and a taper. A stem is solid, even in a
// side view and even after the animal has turned it over in its mouth.
function cutFrond(b, root, yaw, rise, length, pairs, i) {
  const Y = new Vector3(Math.sin(yaw), 0, Math.cos(yaw)),
    X = new Vector3(Y.z, 0, -Y.x);
  const stem = [root],
    radius = [0.00215];
  for (let j = 1; j <= 10; j++) {
    const u = j / 10,
      a = rise * (1 - 1.95 * u * u);
    stem.push(
      stem[j - 1]
        .clone()
        .addScaledVector(Y, Math.cos(a) * length * 0.1)
        .addScaledVector(up, Math.sin(a) * length * 0.1),
    );
    radius.push(0.00215 - 0.00168 * u);
  }
  const green = new Color(i % 2 ? 0x46771e : 0x599224);
  const gold = new Color(i % 3 ? 0xa9c94b : 0x96bc46);
  b.tube(stem, radius, { sides: 5, color: (t) => new Color(0x6e7725).lerp(gold, t) });
  for (let j = 0; j < pairs; j++) {
    for (const sign of [-1, 1]) {
      const u = 0.117 + (0.853 * (j + (sign > 0 ? 0.31 : 0.12))) / pairs,
        k = Math.floor(u * 10);
      const base = stem[k].clone().lerp(stem[k + 1], u * 10 - k);
      const tangent = stem[k + 1].clone().sub(stem[k]).normalize();
      const dir = X.clone()
        .multiplyScalar(sign)
        .addScaledVector(tangent, 0.52 + 0.54 * u)
        .addScaledVector(up, 0.19 + 0.29 * Math.sin(i + j * 0.47) * sign)
        .normalize();
      const side = new Vector3().crossVectors(up, dir).normalize();
      const norm = new Vector3().crossVectors(dir, side);
      const size = length * (0.219 + 0.069 * Math.sin(i * 0.9)) * Math.pow(Math.sin(Math.PI * (0.05 + 0.932 * u)), 0.65);
      const back = green.clone().lerp(gold, u * 0.47);
      const vein = back.clone().lerp(gold, 0.72);
      const vtx = (u, w, h, c) =>
        b.vert(
          base
            .clone()
            .addScaledVector(dir, size * u)
            .addScaledVector(side, size * w)
            .addScaledVector(norm, size * h),
          norm,
          0,
          0,
          c,
          0,
          0,
        );
      const a = vtx(0, 0, 0, green),
        m = vtx(0.49, 0, 0.106, vein),
        tip = vtx(1, 0, 0.083, vein);
      const l = vtx(0.4, 0.144, 0.041, back),
        r = vtx(0.47, -0.143, 0.046, back);
      const outer = vtx(0.77, 0.088, 0.074, back),
        inner = vtx(0.8, -0.067, 0.079, back);
      b.idx.push(a, m, l, a, r, m, l, m, outer, m, tip, outer, m, r, inner, m, inner, tip);
    }
  }
  return stem;
}

// Red cycad seeds nestled against the cut leaves.
function seed(b, p, i) {
  const axis = new Vector3(i % 2 ? 1 : -1, 0.65, 0.48).normalize();
  const lip = p.clone().addScaledVector(axis, 0.016);
  const points = [0, 0.11, 0.31, 0.61, 0.83, 0.97, 1].map((t) => p.clone().lerp(lip, t));
  const dark = new Color(0x78161a),
    bright = new Color(i % 2 ? 0xf55719 : 0xe53d10);
  b.tube(points, [0.001, 0.0042, 0.0067, 0.0076, 0.0062, 0.003, 0.00025], {
    sides: 8,
    color: (t, a) => dark.clone().lerp(bright, 0.76 * Math.sin(2.38 * t) + Math.cos(a * Math.PI * 2) * 0.12),
  });
}

function cutMesh(b, leaf) {
  const geo = b.build();
  // Remove the atlas, wind and trunk attributes this cut plant won't use.
  for (const name of ['uv', 'aT', 'aPh', 'aTrunk']) geo.deleteAttribute(name);
  geo.computeVertexNormals();
  return new Mesh(geo, leaf);
}

function cutMaterial() {
  return new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
    side: DoubleSide,
    envMapIntensity: 0.74,
    emissive: 0x060903,
  });
}

export function fernPile(g, count = 6) {
  const leaf = cutMaterial();
  for (let i = 0; i < count; i++) {
    const b = new PlantBuilder();
    const a = i * 2.39996 + Math.random() * 0.21;
    const rise = 0.43 + 0.094 * (i % 3) + Math.random() * 0.18;
    const root = new Vector3(0, 0.009 + 0.001 * i, -0.029);
    const tips = [];
    const stem = cutFrond(b, root, 0, rise, 0.17 + Math.random() * 0.044, 13, i);
    const half = new PlantBuilder();
    const outer = cutFrond(half, root, 0.43 + Math.random() * 0.54, rise * 0.74, 0.121 + 0.024 * Math.random(), 9, i + 2);
    if (i !== 3) seed(b, stem[2 + (i % 3)], i);
    // A calf can reach a small leaflet on the outside of the pile.
    // Use the actual raised veins on the lower, outer leaf as well.
    for (let k = 0; k < half.p.length; k += 6) {
      if (half.p[k + 1] < 0.057 && half.p[k + 2] > -0.005) tips.push(new Vector3().fromArray(half.p, k));
    }
    const sprig = cutMesh(b, leaf);
    sprig.add(cutMesh(half, leaf));
    sprig.rotation.y = a;
    sprig.userData.nodes = stem.slice(2, 9);
    sprig.userData.tips = outer.slice(1, 10).concat(tips);
    sprig.userData.origin = sprig.position.clone();
    g.add(sprig);
  }
}

// Add a ring of lighter sapwood and a recessed pith to a cut end. The
// outside edge is sampled from the uneven ring made by PlantBuilder.
function crossCut(b, root, end, idx, n) {
  const normal = new Vector3().subVectors(end, root).normalize();
  const heart = new Color(0x926647),
    light = new Color(0xd5ae76),
    dark = new Color(0x68412c);
  let prev;
  const sign = idx === 0 ? -1 : 1;
  for (const [r, col] of [
    [1, dark],
    [0.84, light],
    [0.65, heart],
    [0.58, light],
    [0.03, heart],
  ]) {
    const ring = [];
    for (let i = 0; i < n; i++) {
      const p = new Vector3().fromArray(b.p, 3 * (idx + i)).lerp(end, 1 - r);
      p.addScaledVector(normal, 0.00056 * Math.sin(r * 3.14));
      ring.push(b.vert(p, normal, 0, 0, col, 0, 0));
    }
    if (prev)
      for (let i = 0; i < n; i++) {
        const j = (i + n + sign) % n;
        b.idx.push(prev[i], prev[j], ring[i], ring[i], prev[j], ring[j]);
      }
    prev = ring;
  }
  for (let i = 1; i < n - 1; i++) b.idx.push(prev[0], prev[i], prev[i + 1]);
}
// Keep the bare wood at full length while individual sprays are stripped.
// The knot at the origin is also the lower endpoint of the suspension line.
export function leafyBranch(g, count) {
  const mat = cutMaterial(),
    bark = new PlantBuilder(),
    limbs = [];
  const wood = new Color(0x573520),
    lighter = new Color(0xab7445);
  const skin = (t, a) => wood.clone().lerp(lighter, 0.26 + 0.09 * Math.sin(31 * t + 6 * a) + 0.17 * Math.cos(9 * a - t));
  for (let j = -5; j <= 5; j++)
    limbs.push(new Vector3(j * 0.053, Math.sin(j * 1.18) * 0.008 - j * j * 0.0007 - 0.008, Math.sin(j * 0.74) * 0.011));
  bark.tube(
    limbs,
    limbs.map((_, j) => 0.014 - j * 0.0008),
    { sides: 9, color: skin },
  );
  crossCut(bark, limbs.at(-2), limbs.at(-1), bark.p.length / 3 - 10, 9);
  crossCut(bark, limbs[1], limbs[0], 0, 9);
  for (const x of [-0.008, 0, 0.008]) {
    const coil = Array.from({ length: 13 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return new Vector3(x + 0.003 * Math.cos(a), 0.0122 * Math.cos(a) - 0.008, 0.0122 * Math.sin(a));
    });
    bark.tube(
      coil,
      coil.map(() => 0.00266),
      { sides: 6, color: () => new Color(0xb18e59) },
    );
  }
  for (let i = 0; i < count; i++) {
    const b = new PlantBuilder(),
      sign = i % 2 ? 1 : -1;
    const u = 1 + (8 * (i + 0.36)) / count,
      k = Math.floor(u);
    const limb = limbs[k].clone().lerp(limbs[k + 1], u - k);
    const end = limb.clone().add(new Vector3((i < 4 ? -1 : 1) * 0.018, -0.028 - 0.004 * Math.sin(i * 3.42), -0.017 + sign * 0.021));
    bark.tube([limb, limb.clone().lerp(end, 0.5).addScaledVector(up, -0.004), end], [0.0056, 0.004, 0.0025], {
      sides: 6,
      color: skin,
    });
    const length = 0.219 + Math.random() * 0.029 + 0.017 * Math.sin(i * 2.473);
    const rise = 0.34 + 0.22 * Math.random();
    const base = new Vector3();
    const stem = cutFrond(b, base, 0, rise, length, 13, i);
    const side = cutFrond(b, base, sign * (0.41 + 0.16 * Math.random()), rise * 1.14, length * 0.87, 10, i + 2);
    const side2 = cutFrond(b, base, -sign * 0.51, rise * 1.87, length * 0.83, 11, i + 3);
    if (i % 3 !== 1) {
      seed(b, stem[2], i);
      seed(b, stem[3], i + 1);
    }
    const leaf = cutMesh(b, mat);
    leaf.position.copy(end);
    leaf.rotation.set(2.17 + sign * 0.207 + Math.random() * 0.11, Math.cos(i * 2.4) * 0.18, (i - 3.5) * 0.077, 'ZXY');
    leaf.userData.nodes = stem.slice(3).concat(side.slice(3), side2.slice(3));
    leaf.userData.origin = end;
    leaf.userData.rest = leaf.quaternion.clone();
    leaf.userData.push = leaf.userData.side = 0;
    g.add(leaf);
  }
  g.add(cutMesh(bark, mat));
}

// Cache the leading edge of the moving mandible by geometry, as it
// changes when the compact model is replaced by its detailed version.
function lowerEdge(d) {
  const mesh = d.skinMesh,
    g = mesh.geometry,
    skin = g.userData.jtSkin;
  if (skin.lowerEdge != null) return skin.lowerEdge;
  const { aBind: pos, skinWeight: w, skinIndex: k } = g.attributes;
  const jaw = mesh.skeleton.bones.indexOf(d.flex.jaw);
  let best = -Infinity,
    idx = skin.snoutIdx;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getZ(i) <= best) continue;
    for (let j = 0; j < 4; j++)
      if (k.getComponent(i, j) === jaw && w.getComponent(i, j) > 0.5) {
        best = pos.getZ(i);
        idx = i;
        break;
      }
  }
  return (skin.lowerEdge = idx);
}

export function leafGrip(d, out) {
  const m = d.skinMesh;
  worldPoint(m, m.geometry.userData.jtSkin.snoutIdx, out);
  return out.lerp(worldPoint(m, lowerEdge(d), q), d.sp.id === 'triceratops' ? 0.61 : 0.49);
}

// Move the same piece from the heap into the mouth. Pivot at the
// point of contact, keep the loose tip out of the ground and draw it
// between the lips in two chews. No extra geometry is created per bite.
export function pickLeaf(d, leaf, node, grip) {
  const g = leaf.parent;
  if (d.parent) {
    // The smaller spray stays in the offering's disposal group. Change
    // its parent in place so the remaining stem stays where it fell.
    const small = leaf.children[0];
    g.attach(small);
    leaf.userData.origin.copy(leaf.position);
    leaf.userData.tips = [];
    leaf = small;
  }
  const offset = leaf.localToWorld(p.copy(node)).sub(grip).clone();
  leaf.userData.taken = true;
  const start = leaf.getWorldQuaternion(new Quaternion());
  const base = d.heading;
  forward.set(0, 0, 1).applyQuaternion(start);
  const sign = Math.cos(base) * forward.x - Math.sin(base) * forward.z >= 0 ? 1 : -1;
  const yaw = sign * (0.95 + Math.random() * 0.53);
  d._sprig = { g, leaf, node, start, yaw, t: 0, offset, amount: leaf.scale.x * g.scale.x };
}

export function chewLeaf(d, dt) {
  const { g, leaf, node, start, offset, amount, yaw } = d._sprig;
  const t = (d._sprig.t += dt);
  if (t >= 0.95 || !g.parent || !d.root.visible) {
    leaf.visible = false;
    d._sprig = null;
    return;
  }
  const mouth = leafGrip(d, p);
  const take = smoothstep(t, 0.02, 0.27);
  mouth.addScaledVector(offset, 1 - take);
  d.headBone.getWorldPosition(forward);
  forward.subVectors(mouth, forward).normalize();
  const chew = 0.42 * smoothstep(t, 0.21, 0.48) + 0.58 * smoothstep(t, 0.56, 0.92);
  mouth.addScaledVector(forward, -chew * 0.052 * d.grow);
  g.worldToLocal(mouth);
  spin.setFromAxisAngle(up, d.heading + yaw);
  spin.multiply(local.setFromAxisAngle(across, -0.18 + 0.15 * Math.sin(t * 13)));
  leaf.quaternion.slerpQuaternions(start, spin, take);
  leaf.quaternion.premultiply(g.getWorldQuaternion(local).invert());
  const size = (amount * (1 - 0.93 * chew) * (1 - smoothstep(t, 0.8, 0.95))) / Math.max(0.00001, g.scale.x);
  leaf.scale.set(size, size * (1 - 0.42 * take), size);
  q.copy(node).multiply(leaf.scale).applyQuaternion(leaf.quaternion);
  leaf.position.subVectors(mouth, q);
}
