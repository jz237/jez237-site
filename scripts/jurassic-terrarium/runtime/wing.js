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
  const neck = [[bones.neck1, 0.13], [bones.neck2, 0.22], [bones.neck3, 0.29], [bones.head, 0.36]];
  return { sides, neck, scan: 0, water: 0, side: 0, aim: 0, dip: 0, bank: 0 };
}

const body = new Quaternion(),
  inverse = new Quaternion(),
  parent = new Quaternion();
const shoulder = new Vector3(),
  tip = new Vector3(),
  axis = new Vector3();

// Work in body coordinates. Joint axes in the imported rig change
// from bone to bone, especially where the neck meets the skull.
function bend(b, x, y, z, angle) {
  if (Math.abs(angle) < 0.00001) return;
  axis.set(x, y, z).applyQuaternion(body).applyQuaternion(b.getWorldQuaternion(parent).invert());
  b.rotateOnAxis(axis.normalize(), angle);
}

function survey(f, w, dt) {
  const watch = f.state === 'fly' && !f.fishHold;
  // Compare the water on either side of the projected flight path.
  // Sample sparsely, then let the gaze linger as the shore passes.
  w.scan -= dt;
  if (watch && w.scan <= 0) {
    const t = f.mod.ctx.terrain, s = Math.sin(f.heading), c = Math.cos(f.heading);
    const water = (offset) => {
      const x = f.pos.x + 0.86 * s + offset * c;
      const z = f.pos.z + 0.86 * c - offset * s;
      return Math.max(t.lakeMask(x, z), t.riverMask(x, z));
    };
    const left = water(0.72), right = water(-0.72);
    w.side = left - right;
    w.water = Math.max(water(0), left, right);
    w.scan = 0.21;
  }
  // A short concerted turn through the cervical chain keeps the bill
  // steady during banks. Give the fishing and landing poses control
  // again before the animal reaches the surface.
  const follow = 1 - Math.exp(-(watch ? 3.8 : 12) * dt);
  w.bank += ((watch ? f.roll : 0) - w.bank) * (1 - Math.exp(-dt * 14));
  w.aim += ((watch ? 0.28 * w.side + 0.56 * (f.eyeX || 0) : 0) - w.aim) * follow;
  w.dip += ((watch ? 0.065 + 0.22 * w.water - 0.31 * f.pitch : 0) - w.dip) * follow;
  for (const [bone, weight] of w.neck) {
    bend(bone, 0, 0, 1, -0.8 * w.bank * weight);
    bend(bone, 0, 1, 0, w.aim * weight);
    bend(bone, 1, 0, 0, w.dip * weight);
  }
}

export function flexWings(f, dt) {
  if (dt <= 0) return;
  const wings = f._wf || (f._wf = f.initWings());
  if (!wings) return;
  const live = 1 - (f.perch?.fold || 0);
  if (f.skinU) f.skinU.uFlight.value = live;
  inverse.copy(f.root.getWorldQuaternion(body)).invert();
  survey(f, wings, dt);
  for (const sd of wings.sides) {
    sd.shoulder.getWorldPosition(shoulder);
    sd.tip.getWorldPosition(tip).sub(shoulder).applyQuaternion(inverse);
    const elevation = Math.atan2(tip.y, Math.hypot(tip.x, tip.z));
    advanceWing(sd, elevation, dt);
    // Draw back the inside wrist and let its outer finger trail.
    // Read clip elevation first so steering cannot feed the spring.
    const sweep = Math.max(0, -wings.bank * sd.sign) * sd.sign * live;
    bend(sd.joints[1].b, 0, 1, 0, sweep * 0.17);
    bend(sd.joints[2].b, 0, 1, 0, sweep * 0.088);
    for (const j of sd.joints) bend(j.b, 0, 0, 1, j.a * sd.sign * live);
    // GLB upperarmL is at positive bind x, which is the second slot
    // in the membrane shader. Preserve the correct side through banks.
    if (f.skinU) f.skinU.uFlapW.value.setComponent(sd.sign > 0 ? 1 : 0, sd.w * live);
  }
}
