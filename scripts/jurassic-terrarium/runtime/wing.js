// The wing finger flexes under the angular acceleration of the arm and
// the drag of the membrane. Each row is frequency, damping ratio,
// inertia, drag and comfortable range (in radians), from elbow to tip.
import { MathUtils, Quaternion, Vector3 } from 'three';

const segments = [
  [24, 0.72, 0.115, 1.93, 0.079],
  [22, 0.7, 0.133, 2.78, 0.107],
  [20, 0.65, 0.167, 3.92, 0.155],
  [18, 0.61, 0.193, 4.26, 0.179],
  [16, 0.58, 0.224, 4.53, 0.203],
];
const speedRate = 29;
function wingSpring(b, i) {
  const [rate, damping, inertia, drag, limit] = segments[i];
  const k = rate * rate,
    decay = damping * rate;
  return {
    b,
    k,
    decay,
    limit,
    drag,
    omega: Math.sqrt(k - decay * decay),
    forcing: (inertia * speedRate - drag) / (k + speedRate * speedRate - 2 * decay * speedRate),
    x: 0,
    v: 0,
    a: 0,
  };
}

// Treat the clip angle as a straight segment between samples. Integrate
// the velocity filter and the damped spring exactly over that interval.
// Taking the difference from a smoothed speed and dividing by dt made
// the old inertia term grow with display refresh rate.
export function advanceWing(side, elevation, dt) {
  if (dt <= 0) return;
  const speed = MathUtils.clamp((elevation - (side.prev ?? elevation)) / dt, -12, 12);
  const residual = (side.w || 0) - speed;
  const filter = Math.exp(-speedRate * dt);
  side.prev = elevation;
  side.w = speed + residual * filter;
  let total = 0;
  for (const j of side.joints) {
    const load = (-speed * j.drag) / j.k;
    const transient = residual * j.forcing;
    const x = j.x - load - transient;
    const v = j.v + speedRate * transient;
    const decay = Math.exp(-j.decay * dt);
    const cs = decay * Math.cos(j.omega * dt);
    const sn = (decay * Math.sin(j.omega * dt)) / j.omega;
    j.x = load + transient * filter + x * cs + (v + j.decay * x) * sn;
    j.v = -speedRate * transient * filter + v * cs - (j.k * x + j.decay * v) * sn;
    j.a = j.limit * Math.tanh(j.x / j.limit);
    total += j.a;
  }
  side.bend = total;
}

export function prepareWings(f) {
  const bones = {};
  f.model.traverse((o) => o.isBone && (bones[o.name] = o));
  const sides = [];
  for (const L of ['L', 'R']) {
    const chain = ['forearm', 'hand', 'wingfinger1', 'wingfinger2', 'wingfinger3'].map((n) => bones[n + L]);
    const shoulder = bones['upperarm' + L];
    if (!shoulder || chain.some((b) => !b)) return null;
    // which side of the body it lies on (in the body's frame)
    f.root.updateMatrixWorld(true);
    const p = chain[4].getWorldPosition(new Vector3()),
      o = f.root.getWorldPosition(new Vector3());
    const side = Math.sign(p.sub(o).applyQuaternion(f.root.getWorldQuaternion(new Quaternion()).invert()).x) || 1;
    // stiffer near the body, softer and more lagging out towards the tip
    sides.push({
      shoulder,
      tip: chain[4],
      sign: side,
      joints: chain.map(wingSpring),
    });
  }
  return { sides };
}

const body = new Quaternion(),
  inverse = new Quaternion(),
  parent = new Quaternion();
const shoulder = new Vector3(),
  tip = new Vector3(),
  axis = new Vector3();

export function flexWings(f, dt) {
  if (dt <= 0) return;
  const wings = f._wf || (f._wf = f.initWings());
  if (!wings) return;
  const live = 1 - (f.perch?.fold || 0);
  if (f.skinU) f.skinU.uFlight.value = live;
  inverse.copy(f.root.getWorldQuaternion(body)).invert();
  for (const sd of wings.sides) {
    sd.shoulder.getWorldPosition(shoulder);
    sd.tip.getWorldPosition(tip).sub(shoulder).applyQuaternion(inverse);
    const elevation = Math.atan2(tip.y, Math.hypot(tip.x, tip.z));
    advanceWing(sd, elevation, dt);
    for (const j of sd.joints) {
      axis.set(0, 0, 1).applyQuaternion(body).applyQuaternion(j.b.getWorldQuaternion(parent).invert());
      j.b.rotateOnAxis(axis.normalize(), j.a * sd.sign * live);
    }
    // GLB upperarmL is at positive bind x, which is the second slot
    // in the membrane shader. Preserve the correct side through banks.
    if (f.skinU) f.skinU.uFlapW.value.setComponent(sd.sign > 0 ? 1 : 0, sd.w * live);
  }
}
