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

export function fernPile(g, count = 6) {
  const leaf = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
    side: DoubleSide,
    envMapIntensity: 0.74,
    emissive: 0x060903,
  });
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
