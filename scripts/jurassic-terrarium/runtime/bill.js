// Beak and catch share a frame attached to the skull. All distances
// here are metres on the source skeleton, before the terrarium scale.
import { Vector3, Quaternion, MathUtils } from 'three';
import { billArc } from './sculpt.js';

const { smoothstep } = MathUtils;
const bindGap = (1.3 * Math.PI) / 180;
const resting = 0.0006;
const station = 1.821;
const upper = new Vector3(),
  lower = new Vector3();
const frame = new Quaternion();

export function measureBill(f) {
  const { head, jaw } = f.bill;
  const edge = (bone, y) => bone.worldToLocal(f.model.localToWorld(new Vector3(0, y + billArc(station), station)));
  const orientation = head.getWorldQuaternion(new Quaternion()).invert();
  f.beak = {
    base: jaw.quaternion.clone(),
    orientation: orientation.multiply(f.model.getWorldQuaternion(frame)),
    roof: edge(head, 0.5859),
    chin: edge(jaw, 0.5691),
    // Most forward point of the lower blade, shared by both meshes.
    brush: jaw.worldToLocal(f.model.localToWorld(new Vector3(0, 0.5653, 2.05081))),
  };
}

// Set an absolute aperture. On the frame of the catch the strike and
// the carry can both run, but the jaw must only open once.
export function openBill(f, angle) {
  const { jaw } = f.bill;
  jaw.quaternion.copy(f.beak.base);
  jaw.rotateX(bindGap - angle);
}

export function billCentre(f, out) {
  f.bill.head.localToWorld(upper.copy(f.beak.roof));
  f.bill.jaw.localToWorld(lower.copy(f.beak.chin));
  return out.lerpVectors(upper, lower, 0.5);
}

export function call(f) {
  if (f.fishHold || f.dive || f.perch?.act?.kind === 'preen') return;
  f.croakT = 0.61;
  f.mod.voice.play('croak', f.root.position);
}

export function settleBill(f, dt) {
  const left = (f.croakT = Math.max(0, (f.croakT || 0) - dt));
  const sound = smoothstep(left, 0, 0.22) * (1 - smoothstep(left, 0.46, 0.61));
  const act = f.perch?.act;
  let angle = resting;
  if (act?.kind === 'preen') {
    const nip = Math.sin(act.t * (act.rate ?? 14));
    angle += (act.weight ?? 1) * (0.049 + 0.047 * nip) * Math.sin(Math.PI * Math.min(1, act.t / act.len));
  }
  if (f.skinU) f.skinU.uCall.value = 0.005 * sound;
  openBill(f, angle + sound * (0.173 + 0.036 * Math.sin(left * 27)));
}

// The fish is held across the bill, then turned head-first as the
// beak rises. Guide it between the two moving edges as they close.
export function holdCatch(f, left, display, gulp) {
  const fish = f.fish;
  const size = f.catchSize ?? 0.83;
  const reach = (station - 1.1) * f.model.scale.x;
  const turn = 1 - smoothstep(left, 0.415, 0.735);
  const span = Math.asin(Math.min(0.35, (0.0292 * size) / reach));
  const gape = resting + span * smoothstep(left, 0.04, 0.28) + (0.028 + 0.025 * display) * gulp;
  openBill(f, gape);
  billCentre(f, fish.position);
  f.bill.jaw.getWorldPosition(lower);
  fish.position.lerp(lower, 1 - display);
  f.root.worldToLocal(fish.position);
  const local = f.root.getWorldQuaternion(frame).invert();
  f.bill.head.getWorldQuaternion(fish.quaternion).multiply(f.beak.orientation).premultiply(local);
  fish.rotateX(0.5 * gape);
  fish.rotateZ(0.14 * Math.sin(left * 7.6) * display);
  const cross = 0.85 + 0.114 * Math.sin(3.8 * left);
  fish.rotateY(-(cross + (Math.PI - cross) * turn));
  fish.scale.setScalar(Math.max(0.00001, display * size));
}
