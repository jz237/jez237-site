// Refine the outer shell in bind metres, once per model tier. The eye
// opening, tongue and tooth rows retain the original rig clearances.
// +z points forward. Distances are symmetric about the sagittal plane.
import { BufferAttribute, Vector3, MathUtils, Quaternion } from 'three';
import { splitLips } from './palate.js';
const { smoothstep: ramp } = MathUtils;

function patch(u, v) {
  const q = Math.max(0, 1 - u * u - v * v);
  return q * q;
}
function rex(p, d) {
  const { x, y, z } = p;
  const w = Math.abs(x),
    side = Math.sign(x);
  d.set(0, 0, 0);
  if (z < 3.71 || y < 2.93) return d;

  // A deeper, squarer muzzle. The widened outer lip turns into the
  // rounded tip in profile. Leave the palate and teeth where they are.
  const nose = ramp(z, 4.48, 5.22);
  const solid = ramp(y, 3.425, 3.59);
  const tip = ramp(z, 5.19, 5.414);
  const fall = 4.14 - 0.229 * (z - 4.56);
  const top = ramp(y - fall, -0.22, -0.04);
  d.x = x * nose * (0.167 + 0.226 * tip) * solid;
  d.y = top * (0.028 + 0.026 * nose) * ramp(z, 4.28, 4.98);
  d.z = -0.094 * ramp(z, 5.2, 5.46) + 0.047 * ramp(z, 5.166, 5.385) * ramp(y, 3.56, 3.851);

  // Set the outer nostril into a shallow cup with a rolled leading edge.
  const u = (z - 5.156) / 0.096,
    v = (y - 3.797 + 0.1 * (z - 5.16)) / 0.067;
  const radius = Math.sqrt(u * u + v * v);
  d.x += side * ramp(w, 0.102, 0.163) * (0.012 * patch((radius - 1.114) / 0.66, 0) - 0.037 * patch(u * 0.92, v * 0.92));

  // The bosses above the sockets and the low ridge between them. Keep
  // a clear margin around the moving lids even at full closure.
  const outer = ramp(w, 0.105, 0.314);
  const brow = patch((z - 4.2) / 0.29, (y - 4.148 - 0.13 * (4.2 - z)) / 0.168) * outer * ramp(y, 4.046, 4.171);
  const browTop = ramp(y, 4.05, 4.217) * patch((z - 4.166) / 0.347, (w - 0.301) / 0.249);
  const ridge = patch((z - 4.438) / 0.217, (y - 4.097 + 0.19 * (z - 4.4)) / 0.134) * ramp(z, 4.394, 4.568) * outer;
  d.y += 0.032 * browTop + 0.014 * brow + 0.014 * ridge;
  d.x += side * (0.033 * brow + 0.017 * browTop + 0.009 * ridge);
  d.z -= 0.005 * browTop;
  const nasal = patch((z - 4.778) / 0.4, w / 0.203);
  d.y += top * nasal * (0.021 + 0.004 * Math.sin(z * 46));
  const cheek = patch((z - 4.648) / 0.314, (y - 3.836 - 0.171 * (z - 4.61)) / 0.193);
  const jaw = patch((z - 4.25) / 0.319, (y - 3.648 + 0.15 * (z - 4.25)) / 0.141);
  d.x += side * ramp(w, 0.13, 0.245) * (-0.048 * cheek + 0.011 * jaw);
  const chin = patch((z - 4.986) / 0.421, (y - 3.224) / 0.198);
  d.x += x * 0.233 * chin;
  // Curved underside of the mandible and a fuller adductor behind
  // the hinge. Keep the lip seal and the dental arcade clear.
  const angle = patch((z - 4.018) / 0.219, (y - 3.54) / 0.303);
  const under = patch((z - 4.564) / 0.421, (y - 3.126) / 0.155);
  d.x += side * ramp(w, 0.17, 0.32) * angle * 0.028;
  d.y += 0.036 * under - 0.033 * chin - 0.019 * angle;
  return d;
}

const swing = new Quaternion();
export function gape(jaw, reference, id = 'trex') {
  // Measure from the closed idle pose. Both rigs were bound with
  // their mouths slightly open at different angles.
  swing.copy(reference).invert().multiply(jaw.quaternion);
  const shut = id === 'brachiosaurus' ? (3.5 * Math.PI) / 180 + 0.02 : (4 * Math.PI) / 180 + 0.035;
  return shut - 2 * Math.asin(Math.max(-1, Math.min(1, swing.x * Math.sign(swing.w))));
}

// The upper lip drapes over the outside of the dental arcade while
// the lower one lifts to meet it. Continue the seal round the nose
// and taper both at the corners, outside the cheek and tongue.
function lip(p, d) {
  const { x, y, z } = p;
  d.set(0, 0, 0);
  if (z < 4.17 || z > 5.39 || y < 3.17 || y > 3.76) return d;
  const edge = 3.502 - 0.067 * (z - 4.54);
  const back = 1 - ramp(z, 4.32, 4.7);
  const front = ramp(z, 4.78, 5.24);
  const side = ramp(Math.abs(x), 0.107 + 0.025 * back - 0.081 * front, 0.164 + 0.023 * back - 0.062 * front);
  const edgeWeight = ramp(z, 4.213, 4.384) * (1 - ramp(z, 5.211, 5.388));
  const outer = 1 - ramp(Math.abs(x), 0.281, 0.324);
  const k = (side + (1 - side) * ramp(z, 5.045, 5.208)) * edgeWeight * outer;
  const split = ramp(y, edge - 0.067 + 0.021 * back - 0.029 * front, edge - 0.012 + 0.016 * back - 0.005 * front);
  const top = k * split * (1 - ramp(y, edge + 0.039, edge + 0.185));
  const bottom = k * (1 - split) * ramp(y, edge - 0.254, edge - 0.105);
  d.y = -top * (0.036 + 0.012 * back + 0.005 * front) + bottom * (0.012 + 0.009 * back + 0.016 * front);
  d.x = Math.sign(x) * ramp(Math.abs(x), 0, 0.126) * (top * 0.014 + bottom * 0.012);
  return d;
}

// The sauropod skull inclines thirty degrees from the neck joint.
// Work along its palate so the nostrils, eyes and jaw hinge stay put.
const cos = Math.sqrt(0.75);
function sauropod(p, d) {
  d.set(0, 0, 0);
  if (p.z < 9.96 || p.y < 10.3) return d;
  const x = p.x,
    w = Math.abs(x);
  const u = (p.z - 10.05) * cos - (p.y - 10.98) * 0.5;
  const v = (p.z - 10.05) * 0.5 + (p.y - 10.98) * cos;
  if (u < 0.017) return d;
  const cheek = patch((u - 0.33) / 0.128, (v - 0.094) / 0.098);
  const bone = patch((u - 0.237) / 0.161, (v - 0.261) / 0.077);
  const brow = patch((u - 0.122) / 0.135, (v - 0.258) / 0.048);
  const eye = ramp(Math.hypot(u - 0.17, v - 0.17), 0.059, 0.098);
  const tip = patch((u - 0.594) / 0.241, (v - 0.018) / 0.166);
  const chin = patch((u - 0.546) / 0.2, (v + 0.143) / 0.078);
  const side = ramp(w, 0.04, 0.133);
  const arch = patch((u - 0.277) / 0.183, (v - 0.318) / 0.091);
  const corner = patch((u - 0.349) / 0.081, (v + 0.031) / 0.109);
  const h = -0.366 * corner * (v + 0.031) + (0.009 * arch + 0.004 * bone - 0.009 * chin) * eye;
  d.x = Math.sign(x) * side * eye * (-0.008 * cheek + 0.004 * bone + 0.005 * brow + 0.012 * tip + 0.006 * chin);
  d.y = h * cos;
  d.z = h * 0.5;
  return d;
}

function browseLip(p, d) {
  d.set(0, 0, 0);
  if (p.z < 10.22 || p.y < 10.3) return d;
  const u = (p.z - 10.05) * cos - (p.y - 10.98) * 0.5;
  const v = (p.z - 10.05) * 0.5 + (p.y - 10.98) * cos;
  const w = Math.abs(p.x);
  const back = 1 - ramp(u, 0.35, 0.48),
    front = ramp(u, 0.585, 0.663);
  const split = ramp(v, -0.044 + 0.007 * back - 0.008 * front, -0.022 + 0.006 * back - 0.006 * front);
  const side = ramp(w, 0.042, 0.09);
  const edge = ramp(u, 0.345, 0.475) * (side + (1 - side) * ramp(u, 0.578, 0.647));
  const top = edge * split * (1 - ramp(v, 0.004, 0.049));
  const low = edge * (1 - split) * ramp(v, -0.155, -0.068);
  const h = -top * (0.024 + 0.005 * front) + low * (0.016 + 0.005 * front);
  d.x = Math.sign(p.x) * side * (0.006 * top + 0.005 * low);
  d.y = h * cos;
  d.z = h * 0.5;
  return d;
}

// The upper and lower edges follow the same shallow rise towards
// the point. Keep the very tip and hinge fixed for fishing.
export function billArc(z) {
  return -0.0111 * patch((z - 1.685) / 0.384, 0);
}

// The exported envelopes overlap well beyond the hinge. Let the
// commissure stretch, then make each blade rigid before the grip.
// Both levels of detail share these four influence slots.
const billMid = (z) => 0.5765 + 0.014365 * (z - 1.16) - 0.011345 * (z - 1.1);
function hinge(mesh) {
  const { aBind, skinIndex, skinWeight } = mesh.geometry.attributes;
  const bones = mesh.skeleton.bones;
  const head = bones.findIndex((b) => b.name === 'head');
  const jaw = bones.findIndex((b) => b.name === 'jaw');
  if (head < 0 || jaw < 0) return;
  for (let i = 0; i < aBind.count; i++) {
    const z = aBind.getZ(i);
    if (z < 1.28) continue;
    const mid = billMid(z);
    const h = 0.00055 + 0.015 * (1 - ramp(z, 1.34, 1.493));
    const w = ramp(mid - aBind.getY(i), -h, h);
    let old = 0;
    for (let k = 0; k < 4; k++) {
      if (skinIndex.getComponent(i, k) === jaw) old += skinWeight.getComponent(i, k);
    }
    const mix = old + (w - old) * ramp(z, 1.28, 1.443);
    skinIndex.setXYZW(i, head, jaw, 0, 0);
    skinWeight.setXYZW(i, 1 - mix, mix, 0, 0);
  }
}

function flyer(p, d) {
  d.set(0, 0, 0);
  const { x, y, z } = p;
  const w = Math.abs(x);
  if (y < 0.43 || w > 0.13 || z < 0.39) return d;
  // Fluted sides and a high, swept leading edge on the display crest.
  const trim = 1 - ramp(w, 0.062, 0.13);
  const blade = ramp(y, 0.691, 0.745) * trim;
  const dorsal = y + 0.316 * (z - 1.36) - 0.704;
  if (blade) {
    const ridge = patch(dorsal / 0.031, (z - 0.938) / 0.456);
    d.y += blade * (0.031 * ridge + 0.012 * patch(dorsal / 0.107, (z - 1.07) / 0.297));
    d.x += x * blade * (0.34 * ridge + 0.21 * Math.sin(dorsal * 160 + 0.32 * Math.sin(z * 14)));
  }
  if (z < 1.08) return d;
  const brow = patch((z - 1.179) / 0.098, (y - 0.684) / 0.014);
  const cere = patch((z - 1.415) / 0.16, (y - 0.692) / 0.051);
  d.x += Math.sign(x) * trim * ramp(w, 0.004, 0.027) * (brow * 0.0039 + 0.0035 * cere);
  // Relieve the two inner ridges symmetrically so the closed lower
  // blade meets the roof without poking through. Keep the point fixed.
  if (z > 1.38) {
    const height = y - billMid(z);
    const edge = (2 * ramp(height, -0.00074, 0.00074) - 1) * (1 - ramp(w, 0.013, 0.026));
    const inner = (1 - ramp(Math.abs(height), 0.009, 0.028)) * (1 - ramp(z, 2.01, 2.047));
    const taper = ramp(z, 1.38, 1.58) * (1 - 0.821 * ramp(z, 1.588, 2.023));
    d.y += edge * inner * (0.0036 * patch((z - 1.501) / 0.094, 0) + 0.00105 * taper);
  }
  d.y += trim * (billArc(z) + 0.009 * cere * (1 - ramp(w, 0, 0.024)));
  return d;
}

// Some very thin triangles left by simplification on the two sides
// of the crest wind against the averaged smooth normal. A double-sided
// material lights those slivers from the inside. Correct just the
// conflicting faces in both index buffers, once at load time.
function orientBill(g, sparse) {
  const { aBind, position, normal } = g.attributes;
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3();
  for (const index of [g.index.array, sparse]) {
    if (!index) continue;
    for (let k = 0; k < index.length; k += 3) {
      const i = index[k],
        j = index[k + 1],
        l = index[k + 2];
      if (aBind.getY(i) < 0.43 || aBind.getZ(i) < 0.38 || Math.abs(aBind.getX(i)) > 0.15) continue;
      a.fromBufferAttribute(position, i);
      b.fromBufferAttribute(position, j).sub(a);
      c.fromBufferAttribute(position, l).sub(a);
      b.cross(c).normalize();
      a.fromBufferAttribute(normal, i);
      a.add(c.fromBufferAttribute(normal, j)).add(c.fromBufferAttribute(normal, l));
      if (b.dot(a.normalize()) > -0.32) continue;
      index[k + 1] = l;
      index[k + 2] = j;
    }
  }
}

// Keep the eye openings, nostrils and cutting edges in the original
// position. These two profiles describe the tissue around them.
function horned({ x, y, z }, d) {
  d.set(0, 0, 0);
  if (z < 3.53 || y < 0.72 || z > 4.85) return d;
  const w = Math.abs(x);
  const eye = ramp(Math.hypot(z - 4.193, y - 1.485), 0.101, 0.174);
  const outer = Math.sign(x) * ramp(w, 0.117, 0.295) * eye;
  const boss = patch((z - 4.135) / 0.183, (y - 1.65) / 0.129);
  const brow = patch((z - 4.215) / 0.198, (y - 1.57 + (z - 4.215) * 0.29) / 0.064);
  // Use the skull's inclined axis for the shallow trough above the
  // muscular cheek and the rounded base of the jugal projection.
  const s = 0.914 * (z - 3.6) - 0.406 * (y - 1.53);
  const h = 0.406 * (z - 3.6) + 0.914 * (y - 1.53);
  const cheek = patch((s - 0.71) / 0.397, (h + 0.221) / 0.141);
  const hollow = patch((s - 0.87) / 0.285, (h + 0.016) / 0.146);
  const flare = patch((s - 0.313) / 0.212, (h + 0.224) / 0.2);
  d.x = outer * (0.026 * boss + 0.015 * brow + 0.029 * cheek - 0.026 * hollow + 0.025 * flare);
  d.y = Math.abs(outer) * (0.017 * boss - 0.016 * flare);
  return d;
}

function plated({ x, y, z }, d) {
  d.set(0, 0, 0);
  if (z < 2.59 || y < 0.56 || z > 3.09) return d;
  const w = Math.abs(x);
  const side = ramp(w, 0.022, 0.069);
  const eye = ramp(Math.hypot(z - 2.901, y - 0.825), 0.03, 0.049);
  const h = y - 0.865 + (z - 2.73) * 0.4;
  const brow = patch((z - 2.897) / 0.083, (h - 0.069) / 0.038);
  const jaw = patch((z - 2.801) / 0.091, (h + 0.016) / 0.084);
  const cheek = patch((z - 2.924) / 0.101, (h + 0.031) / 0.036);
  const temple = patch((z - 2.974) / 0.071, (h - 0.021) / 0.045);
  const throat = patch((z - 2.76) / 0.136, (h + 0.122) / 0.071);
  d.x = Math.sign(x) * side * eye * (0.012 * brow + 0.013 * jaw + 0.011 * cheek - 0.008 * temple);
  d.y = eye * (0.009 * brow * side - 0.007 * throat);
  return d;
}

const profiles = { trex: rex, brachiosaurus: sauropod, triceratops: horned, stegosaurus: plated, pteranodon: flyer };

export function sculpt(mesh, id, sparse) {
  const g = mesh.geometry;
  const willow = id === 'brachiosaurus';
  const crest = id === 'pteranodon';
  const shape = profiles[id];
  const seal = willow ? browseLip : id === 'trex' ? lip : null;
  if (!shape || g.userData.jtSculpted) return;
  if (willow) splitLips(g);
  if (crest) hinge(mesh);
  const { position, normal, aBind } = g.attributes;
  const inv = 1 / g.userData.jtSkin.perUnit;
  const origin = new Vector3(),
    delta = new Vector3(),
    n = new Vector3();
  const tangent = new Vector3(),
    other = new Vector3();
  const sample = new Vector3(),
    q = new Vector3(),
    lips = new Vector3(),
    extra = new Vector3();
  const count = position.count;
  const pos = new Float32Array(count * 3);
  const cover = seal && new Float32Array(count * 3),
    slope = seal && new Float32Array(count * 3);
  // Transport smooth normals across UV seams with the same continuous
  // field as the surface. Only the soft lip needs an animated shape.
  function turn(t, closed) {
    const eps = 0.0005;
    q.copy(origin).addScaledVector(t, eps);
    shape(q, sample);
    if (closed) sample.add(seal(q, extra)).sub(lips);
    t.multiplyScalar(eps).add(sample).sub(delta).normalize();
  }
  function surface(closed) {
    if (Math.abs(n.y) < 0.91) tangent.set(0, 1, 0);
    else tangent.set(0, 0, 1);
    tangent.cross(n).normalize();
    other.crossVectors(n, tangent);
    turn(tangent, closed);
    turn(other, closed);
    return tangent.cross(other).normalize();
  }
  for (let i = 0; i < count; i++) {
    q.fromBufferAttribute(position, i).toArray(pos, i * 3);
    origin.fromBufferAttribute(aBind, i);
    shape(origin, delta);
    if (seal) seal(origin, lips);
    if (delta.lengthSq() < 1e-13 && lips.lengthSq() < 1e-13) continue;
    q.addScaledVector(delta, inv).toArray(pos, i * 3);
    n.fromBufferAttribute(normal, i).normalize();
    const a = surface(false);
    normal.setXYZ(i, a.x, a.y, a.z);
    if (lips.lengthSq() > 1e-13) {
      const b = surface(true);
      b.sub(q.fromBufferAttribute(normal, i)).toArray(slope, i * 3);
      lips.multiplyScalar(inv).toArray(cover, i * 3);
    }
  }
  g.setAttribute('position', new BufferAttribute(pos, 3));
  if (seal) {
    g.morphTargetsRelative = true;
    g.morphAttributes.position = [new BufferAttribute(cover, 3)];
    g.morphAttributes.normal = [new BufferAttribute(slope, 3)];
    mesh.updateMorphTargets();
  }
  if (crest) orientBill(g, sparse);
  g.userData.jtSculpted = true;
}
