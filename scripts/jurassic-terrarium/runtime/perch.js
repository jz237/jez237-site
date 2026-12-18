// The supporting arm and hind foot have to reach the same plane. In
// heading coordinates +z points towards the beak, +y is up and +x is L.
// The first vector is a direction, the second controls the roll of
// the membrane. Lengths come exclusively from the GLB skeleton.
import { MathUtils, Quaternion, Vector3, Matrix4 } from 'three';

import { relativeShape } from './shape.js';

const { smoothstep } = MathUtils;

// Use the span and chord of the original membrane (see membrane.js).
// As the spar folds, gather the free edge, curve the cloth inwards at
// the elbow and preserve the long lines of the fingers. Both shapes
// share a single index buffer, skin and shadow caster.
function pleat(p, delta) {
  const span = Math.abs(p.x);
  const spar =
    0.517 +
    0.044 * (1 - smoothstep(span, 0.755, 0.898)) -
    0.018 * Math.max(0, span - 0.878) -
    0.075 * Math.max(0, span - 1.5) -
    0.174 * Math.max(0, span - 2.143) -
    0.314 * Math.max(0, span - 2.57) -
    0.47 * Math.max(0, span - 2.78);
  const x = 2.884 - span;
  const aft = 0.098 - (0.115 + 0.032 * x) * x - 0.04 * (1 - smoothstep(span, 0.27, 0.67));
  const chord = Math.max(0.05, spar - aft);
  const t = MathUtils.clamp((spar - p.z) / chord, 0, 1);
  const near = smoothstep(span, 0.298, 0.75) * (1 - smoothstep(span, 2.73, 2.881));
  const hinge = Math.exp(-(((span - 1.53) / 0.434) ** 2));
  const fold = near * (0.756 + 0.144 * hinge + 0.091 * smoothstep(span, 1.75, 2.73)) * Math.max(0, spar - p.z - 0.005);
  const rib = near * smoothstep(t, 0, 0.48) * (0.005 + 0.012 * (1 - hinge)) * (1 - smoothstep(span, 2.22, 2.84));
  const draw = smoothstep(t, 0.25, 1) * smoothstep(span, 0.301, 0.753) * (1 - smoothstep(span, 0.769, 1.022));
  return delta.set(
    -Math.sign(p.x) * (0.081 * draw + 0.002 * hinge * smoothstep(t, 0, 1)),
    rib * Math.sin(14 * t + 1.6 * span) - 0.102 * draw - 0.068 * hinge * smoothstep(t, 0.02, 0.87),
    fold + 0.01 * draw,
  );
}

export function prepareFold(mesh) {
  relativeShape(mesh, (a, i) => Math.abs(a.getX(i)) < 0.297, pleat);
}

const fore = [
  ['upperarm', [0.196, 0.112, -0.166], [-1, 0.39, 0]],
  ['forearm', [0.014, -0.194, 0.395], [1, -0.29, 0]],
  ['hand', [0.025, -0.682, 0.152], [0.613, 0, -0.79]],
  ['wingfinger1', [0.089, 0.555, -0.302], [0.196, 0, 0.98]],
  ['wingfinger2', [0.022, 0.344, -0.286], [0.81, 0.16, 0.555]],
  ['wingfinger3', [-0.025, 0.27, -0.28], [0.93, 0.18, 0.28], [0.298, -0.08, -0.242]],
];
const flare = [
  [
    [0.245, 0.085, -0.11],
    [-0.12, 0.96, 0.18],
  ],
  [
    [0.38, 0.1, 0.2],
    [0.23, 0.98, 0.04],
  ],
  [
    [0.446, -0.413, 0.227],
    [0.64, 0.66, -0.15],
  ],
  [
    [0.406, 0.257, -0.37],
    [0.06, 0.87, 0.42],
  ],
  [
    [0.239, 0.236, -0.287],
    [0.04, 0.88, 0.57],
  ],
  [
    [0.141, 0.208, -0.29],
    [0.04, 0.83, 0.61],
  ],
];
const hind = [
  ['thigh', [0.078, -0.138, 0.122], [0, 0, -1]],
  ['shin', [0.032, -0.297, -0.14], [0, 0, -1]],
  ['meta', [0.01, -0.05, 0.061], [0, 0, -1]],
  ['toe', [0.003, -0.008, 0.075], [0, -1, 0], [0.008, -0.032, -0.067]],
];

function basis(direction, normal) {
  const x = direction.normalize();
  const z = x.clone().cross(normal).normalize();
  const y = z.clone().cross(x);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
}

// Cache the rotations in heading space from the rest pose. Aiming against an already
// bent wing every frame makes the wrist flip when its axis crosses 180°.
export function perchRig(f) {
  const list = [];
  const b = f.bill;
  const inv = f.model.getWorldQuaternion(new Quaternion()).invert();
  const rest = (bone) => bone.getWorldQuaternion(new Quaternion()).premultiply(inv);
  for (const side of ['L', 'R']) {
    const v = ([x, y, z]) => new Vector3(side === 'L' ? x : -x, y, z);
    for (const chain of [fore, hind]) {
      let parent = null;
      chain.forEach(([name, dir, normal, tip], i) => {
        const bone = b[name + side];
        const q = rest(bone);
        const child = tip ? v(tip) : b[chain[i + 1][0] + side].position.clone().applyQuaternion(q);
        const from = basis(child, new Vector3(0, 1, 0));
        const bind = from.invert().multiply(q);
        const target = basis(v(dir), v(normal)).multiply(bind);
        const [a, n] = flare[i];
        const high = chain === fore ? basis(v(a), v(n)).multiply(bind) : null;
        const joint = { bone, parent, brace: name === 'forearm', high, target, pose: new Quaternion() };
        list.push(joint);
        parent = joint;
      });
    }
  }
  f._pb = {
    b,
    list,
    neck: [
      [b.neck1, -0.11],
      [b.neck2, -0.08],
      [b.neck3, 0.19],
      [b.head, 0.74],
    ],
  };
}

const axis = new Vector3(),
  yaw = new Quaternion(),
  temp = new Quaternion();
export function foldWings(f, w) {
  if (f.skinMesh?.morphTargetInfluences) f.skinMesh.morphTargetInfluences[0] = smoothstep(w, 0.008, 0.67);
  if (w <= 0.001) return;
  yaw.setFromAxisAngle(axis.set(0, 1, 0), f.heading);
  // Keep the elbows raised until the first downstroke clears the shelf.
  const up = smoothstep(w, 0, f.state === 'takeoff' ? 0.382 : 0.53),
    gather = smoothstep(w, 0.24, 1),
    step = smoothstep(w, 0, 0.605);
  const { list, b, neck } = f._pb;
  // Solve in heading space first. Blending an elbow in the already
  // rotating shoulder frame swept the tip through the rock.
  for (const j of list) {
    const { bone, pose, high, target } = j;
    bone.getWorldQuaternion(pose);
    if (high) pose.slerp(temp.multiplyQuaternions(yaw, high), up);
    const fold = j.brace ? gather - 0.189 * gather * (1 - gather) : gather;
    pose.slerp(temp.multiplyQuaternions(yaw, target), high ? fold : step);
  }
  for (const { bone, pose, parent } of list) {
    if (parent) temp.copy(parent.pose);
    else bone.parent.getWorldQuaternion(temp);
    bone.quaternion.copy(temp.invert().multiply(pose));
  }
  const toe = b.toeL.getWorldPosition(axis).y;
  const lift = f.root.position.y + 0.0092 * f.model.scale.x - toe;
  f.root.position.y += Math.max(0, lift) * smoothstep(w, 0.035, 0.235);
  for (const [bone, tilt] of neck) {
    axis.set(Math.cos(f.heading), 0, -Math.sin(f.heading)).applyQuaternion(bone.getWorldQuaternion(temp).invert());
    bone.rotateOnAxis(axis, tilt * w);
  }
}

// Move from a braking stroke into support over the last half second.
// Scale the approach by remaining time along the curve. Basing the fold
// directly on u made the wings slam shut on a short landing.
export function landingPose(f, dt) {
  const p = f.perch;
  if (!p) return;
  if (f.state === 'toPerch') {
    const remaining = (1 - p.u) * p.len;
    p.fold = 0.63 * (1 - smoothstep(remaining, 0, 0.55));
  } else if (f.state === 'perch') {
    p.settled = (p.settled || 0) + dt;
    p.fold = 0.63 + 0.37 * smoothstep(p.settled, 0, 0.67);
  } else if (f.state === 'takeoff') {
    const t = p.spring || 0;
    p.fold = t < 0.54 ? MathUtils.lerp(p.from, 0.56, smoothstep(t, 0, 0.54)) : 0.56 * (1 - smoothstep(t, 0.54, 1.51));
  }
  const brace = smoothstep(p.fold, 0.04, 0.61);
  if (brace > 0) f.root.rotation.set(MathUtils.lerp(f.pitch, -0.5, brace), f.heading, f.roll * (1 - brace), 'YXZ');
}

// Fit the plane under the palms and feet. A ray through the middle alone
// can put both hands past a ledge or one foot on the next rock up.
const upAxis = new Vector3(0, 1, 0);

// Sample the contact patches of the folded skin, including the outer
// claw and the tips of the rear toes. Measured in the GLB's metres.
const palmSamples = [
  [0.435, 0.001, 0.571],
  [0.373, 0.012, 0.531],
  [0.258, 0.01, 0.496],
  [0.269, 0.029, 0.455],
];
const footSamples = [
  [0.175, 0, -0.169],
  [0.167, 0.001, -0.101],
  [0.189, 0.002, -0.101],
  [0.168, 0.035, -0.221],
];
export function support(f, spot, dir) {
  const { x, z, y, kind } = spot;
  let left, right, a, b;
  const scale = f.model.scale.x;
  const width = scale * 0.367,
    hips = scale * 0.175,
    reach = scale * 0.535,
    back = scale * 0.166;
  if (kind === 'roof') {
    const rise = f.mod.ctx.modules.life.props.ridgeY + 0.027;
    // The inside edges of the palms bear weight on the pitched surface.
    left = right = rise - scale * 0.286 * Math.tan((40 * Math.PI) / 180);
    a = b = rise - scale * 0.154 * Math.tan((40 * Math.PI) / 180);
  } else {
    const height = (u, v) => f.mod.ledgeHeight(x + u * dir.z + v * dir.x, z + v * dir.z - u * dir.x);
    left = height(width, reach);
    right = height(-width, reach);
    a = height(hips, -back);
    b = height(-hips, -back);
    if (![left, right, a, b].every((v) => Math.abs(v - y) < 0.047)) return null;
    for (const sign of [-1, 1]) {
      // The three claws span the lip. Both ends need a ledge.
      const palm = sign > 0 ? left : right;
      if (
        !(
          Math.abs(height(sign * (width + 0.017), reach + 0.009) - palm) < 0.007 &&
          Math.abs(height(sign * (width - 0.016), reach - 0.006) - palm) < 0.007
        )
      )
        return null;
      // Sweep the wing from the low hand through the upswept tip.
      if (
        height(sign * 0.148, 0.084) > palm + 0.027 ||
        height(sign * 0.235, -0.1) > y + 0.12 ||
        height(sign * 0.317, -0.16) > y + 0.145 ||
        height(sign * 0.394, -0.074) > y + 0.191
      )
        return null;
    }
  }
  if (![left, right, a, b].every((v) => Math.abs(v - y) < 0.053)) return null;
  const rotation = new Quaternion();
  let across = 0,
    along = 0,
    offset = 0;
  const contact = (samples, sign) => {
    let top = -Infinity;
    for (const [u, v, w] of samples) {
      axis
        .set(sign * u * dir.z + w * dir.x, v, w * dir.z - sign * u * dir.x)
        .multiplyScalar(scale)
        .applyQuaternion(rotation);
      top = Math.max(top, f.mod.ledgeHeight(x + axis.x, z + axis.z) - axis.y);
    }
    return top;
  };
  // Fit a plane through the four centres, then remove the remaining
  // error at the first point to touch on each contact patch.
  for (let i = 0; i < (kind === 'roof' ? 1 : 2); i++) {
    if (i) {
      left = contact(palmSamples, 1);
      right = contact(palmSamples, -1);
      a = contact(footSamples, 1);
      b = contact(footSamples, -1);
      if (![left, right, a, b].every((v) => Math.abs(v - y) < 0.044)) return null;
    }
    const front = (left + right) * 0.5,
      rear = (a + b) * 0.5;
    const dx = ((left - right) * width + (a - b) * hips) / (2 * (width * width + hips * hips));
    const dz = (front - rear) / (reach + back);
    across += dx;
    along += dz;
    if (Math.hypot(across, along) > 0.32 || Math.abs(a - rear - dx * hips) > (i ? 0.0033 : 0.0048)) return null;
    const n = axis.set(-across * dir.z - along * dir.x, 1, across * dir.x - along * dir.z).normalize();
    rotation.setFromUnitVectors(upAxis, n);
    offset = rear + back * dz - y;
  }
  return { rotation, offset };
}

// Rotate about the support surface rather than the hip. During the last
// part of touchdown the feet are already planted but the wings still move.
export function seat(f) {
  const { base, fold } = f.perch;
  if (!base || fold <= 0.24) return;
  const w = smoothstep(fold, 0.24, 0.617);
  temp.identity().slerp(base.rotation, w);
  f.root.quaternion.premultiply(temp);
  const p = f.root.position;
  axis.set(0, p.y - f.pos.y, 0).applyQuaternion(temp);
  p.copy(f.pos).add(axis);
  p.y += base.offset * w;
}
