// A live layer of suppleness over the baked clips.
//
// The Blender clips are cyclic and play on a straight line; real animals bend. After the mixer has
// posed the skeleton each frame, this adds:
//   - path curvature: turning, the trunk and neck curve into the turn and the tail sweeps after them,
//     so the whole body follows the arc instead of rotating like a plank;
//   - attention: the neck and head turn (and tip) towards whatever the animal is watching,
//     spread over every neck vertebra so the neck curves rather than kinks;
//   - follow-through: each tail segment is a damped spring that lags behind the body's turning and
//     overshoots a little, softer towards the tip;
//   - gaze shifts: the head flicks to a new point and holds there while the neck catches up behind it
//     (the head counter-rotating as the neck arrives), rather than drifting smoothly like a camera;
//   - gait wave: a small sideways wave through the trunk and down the tail, locked to the stride, so a
//     walking animal swings its body over each planted foot;
//   - fidgets: idle glances to held points, and a slow tail sway, so a standing animal is never quite still.
// Bends are applied about each bone's own copy of the animal's vertical and lateral axes, captured
// once in the bind pose, so they read the same whatever the clip is doing.
import { Quaternion, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);
const SIDE = new Vector3(1, 0, 0);
const qa = new Quaternion();
const qb = new Quaternion();
const sight = new Vector3();

function chain(bones, prefix) {
  const out = [];
  for (let i = 1; i < 20; i++) {
    const b = bones.get(`${prefix}${i}`);
    if (!b) break;
    out.push(b);
  }
  return out;
}

// A critically damped turn with bounded travel. Limit how far ahead the
// aim point can pull, rather than clipping the rotation after the fact.
// That leaves time to brake before reaching a new focus.
function track(position, velocity, target, rate, speed, dt) {
  const reach = (2 * speed) / rate;
  const error = Math.max(-reach, Math.min(reach, position - target));
  const impulse = (velocity + rate * error) * dt;
  const e = Math.exp(-rate * dt);
  return [position + error * (e - 1) + impulse * e, (velocity - impulse * rate) * e];
}

export class Flex {
  constructor(model, opts = {}) {
    this.opts = opts;
    const bones = new Map();
    model.traverse((o) => o.isBone && bones.set(o.name, o));
    this.spine = chain(bones, 'spine');
    this.neck = chain(bones, 'neck');
    this.tail = chain(bones, 'tail');
    this.head = bones.get('head') || null;
    this.jaw = bones.get('jaw') || null;
    this.jawClosed = this.jaw?.quaternion.clone();
    this.effort = this.brace = this.breath = this.tailDrop = 0;
    // per-bone vertical (yaw) and lateral (pitch) axes in the bone's own frame, from the bind pose
    model.updateMatrixWorld(true);
    const inv = new Quaternion();
    model.getWorldQuaternion(inv).invert();
    const axes = (b) => {
      const q = b.getWorldQuaternion(new Quaternion()).premultiply(inv).invert(); // model -> bone
      return { up: UP.clone().applyQuaternion(q).normalize(), side: SIDE.clone().applyQuaternion(q).normalize() };
    };
    for (const b of [...this.spine, ...this.neck, ...this.tail, ...[this.head, this.jaw].filter(Boolean)]) b.userData.flex = axes(b);
    this.curv = 0; // smoothed path curvature (1/unit)
    this.gazeYaw = 0; // where the eyes are aimed (held, then re-aimed in a flick)
    this.gazePitch = 0;
    this.headYaw = 0; // fast: the head gets there first
    this.headPitch = 0;
    this.yawVelocity = this.pitchVelocity = 0;
    this.neckYaw = 0; // slow: the neck follows
    this.neckPitch = 0;
    this.idleAt = { yaw: 0, pitch: 0, t: 0 };
    this.tailX = new Float32Array(this.tail.length);
    this.tailV = new Float32Array(this.tail.length);
    this.t = Math.random() * 100;
  }

  // Measure the posed skull relative to the shoulders. This includes
  // grazing and drinking clips as well as turns and the live gaze.
  compression(out, dt) {
    const base = this.spine.at(-1);
    if (!base || !this.head) return;
    const skull = this.head.userData.flex, trunk = base.userData.flex;
    sight.crossVectors(skull.side, skull.up)
      .applyQuaternion(this.head.getWorldQuaternion(qa))
      .applyQuaternion(base.getWorldQuaternion(qb).invert());
    const k = 1 - Math.exp(-dt * 11);
    out.x += (sight.dot(trunk.side) - out.x) * k;
    out.y += (sight.dot(trunk.up) - out.y) * k;
  }

  bend(b, yaw, pitch = 0) {
    const ax = b.userData.flex;
    if (!ax) return;
    if (yaw) b.quaternion.multiply(qa.setFromAxisAngle(ax.up, yaw));
    if (pitch) b.quaternion.multiply(qb.setFromAxisAngle(ax.side, pitch));
  }

  // turnRate: rad/s of the body's heading; speed: units/s; segLen: length per vertebra (units);
  // look: {yaw, pitch} wanted for the head relative to the body (radians) or null
  // gait: {phase 0..1 through the stride cycle, amp radians per joint, weight during a transition} while walking, or null
  update(
    dt,
    {
      turnRate = 0,
      speed = 0,
      segLen = 0.1,
      look = null,
      calm = 1,
      gait = null,
      grade = 0,
      drive = 0,
      effort = 0,
      relaxed = false,
      searching = false,
      chewing = false,
    } = {},
  ) {
    if (dt <= 0) return;
    this.t += dt;
    const flex = this.opts.flex ?? 1;
    // curvature of the path; turning on the spot still bends the body
    const k = turnRate / Math.hypot(0.22, speed);
    // a body can only curve so far: about 110 degrees end to end for a supple animal, enough for it to
    // lie along the arc it walks rather than swing round it like a plank
    const nS = this.spine.length,
      nN = this.neck.length,
      nT = this.tail.length;
    const joints = Math.max(4, nS + nN + nT);
    const kMax = (1.9 * flex) / (segLen * joints);
    const kWant = Math.max(-kMax, Math.min(kMax, k));
    this.curv += (kWant - this.curv) * (1 - Math.exp(-dt * 3.1));
    const arc = this.curv * segLen * flex; // rotation per joint for the body to lie on the arc
    // the trunk is stiffer than the neck and tail
    // attention. The wanted direction only re-aims the gaze once it has moved far enough away (a saccade);
    // the head snaps towards the gaze quickly, the neck follows slowly, and the head's share is what is
    // left over, so it counter-rotates as the neck arrives.
    let want = look;
    if (!want) {
      const I = this.idleAt;
      I.t -= dt;
      if (I.t <= 0) {
        I.t = 1.2 + Math.random() * 2.8;
        I.yaw = calm * (Math.random() - 0.5) * 0.7;
        I.pitch = calm * (Math.random() - 0.6) * 0.18;
      }
      want = I;
    }
    // Heavy frills and a long neck shouldn't whip around at the same pace as a hunter.
    const { heavy, horned, predator, young, plated } = this.opts;
    const reach = horned ? 0.74 : heavy ? 0.92 : 1.08;
    const wantYaw = Math.max(-reach, Math.min(reach, want.yaw));
    const mp = want.maxPitch ?? 0.5;
    const wantPitch = Math.max(-0.5, Math.min(mp, want.pitch));
    // Track a moving target continuously. A held idle glance stays
    // still until the next saccade. The eyes get there first.
    if (look || Math.abs(wantYaw - this.gazeYaw) > 0.14 || Math.abs(wantPitch - this.gazePitch) > 0.1) {
      this.gazeYaw = wantYaw;
      this.gazePitch = wantPitch;
    }
    const response = heavy ? 0.59 : young ? 1.24 : horned ? 0.76 : plated ? 0.85 : 1;
    const rate = (look ? 13 : 8.7) * response;
    const speedLimit = (look ? 3.05 : 1.62) * response;
    this.eyeX = (this.gazeYaw - this.headYaw) * 0.47;
    this.eyeY = (this.headPitch - this.gazePitch) * 0.33;
    [this.headYaw, this.yawVelocity] = track(this.headYaw, this.yawVelocity, this.gazeYaw, rate, speedLimit, dt);
    [this.headPitch, this.pitchVelocity] = track(this.headPitch, this.pitchVelocity, this.gazePitch, rate, speedLimit * 0.71, dt);
    const follow = 1 - Math.exp(-dt * (look ? 5.6 : 3.45) * response);
    this.neckYaw += (this.headYaw - this.neckYaw) * follow;
    this.neckPitch += (this.headPitch - this.neckPitch) * follow;
    const neckShare = nN ? (heavy ? 0.82 : 0.65) : 0;
    const nYaw = this.neckYaw * neckShare,
      nPitch = this.neckPitch * neckShare;
    // Each side plants once per clip. The pelvis shifts once, whereas
    // the head has two vertical rebounds. The shoulders counter the hip
    // motion instead of adding a second lateral oscillation.
    const gp = gait ? gait.phase * Math.PI * 2 : 0;
    const ga = gait ? gait.amp * flex : 0;
    const carry = ga * (heavy ? 0.5 : predator ? 0.37 : horned ? 0.19 : 0.131);
    const balance = Math.cos(gp - (predator ? 0.21 : 0.49));
    const rebound = Math.cos(gp * 2 - 1.08);
    const steady = (gait?.walk ?? 0) * (heavy ? 0.006 : predator ? 0.049 : horned ? 0.034 : 0.032);
    // Head stabilization on slopes. The neck absorbs the load when braking,
    // then the skull and tail settle back at different rates.
    this.brace += (Math.max(-1, Math.min(1, drive * 2.3)) - this.brace) * (1 - Math.exp(-dt * 5.1));
    this.effort += (effort - this.effort) * (1 - Math.exp(-dt * (effort > this.effort ? 3 : 0.47)));
    this.breath += dt * (heavy ? 1.6 : young ? 3.8 : 2.1) * (1 + this.effort * 0.88);
    const breath = Math.sin(this.breath);
    const sniff = searching ? Math.sin(2.8 * this.breath) * 0.028 : 0;
    const chin = sniff - steady * rebound + this.brace * 0.047 - grade * (heavy ? 0.67 : 0.46);
    this.tailDrop += (this.brace * 0.083 - grade * 0.45 - this.tailDrop) * (1 - Math.exp(-dt * 3));
    if (this.jaw) {
      const opening = 0.005 + (predator ? 0.135 : 0.065) * this.effort + Math.abs(sniff) * 1.4;
      const target = relaxed && !chewing ? opening * (0.64 + 0.36 * breath) : 0;
      // Wind down panting as a bite takes over. Keep the authored
      // chewing action in charge once the jaws grip the food.
      this.pant = target + ((this.pant ?? target) - target) * Math.exp(-(chewing ? 28 : 13) * dt);
      if (this.pant > 0.00001) this.bend(this.jaw, 0, this.pant);
    }
    for (let i = 0; i < nS; i++) this.bend(this.spine[i], arc * 0.75 + carry * Math.cos(gp - (predator ? 0.21 : 0.49) - (i - 1) * 0.28));
    // A tall neck corrects a longer lever at its base before the skull nods.
    if (heavy && nN && gait?.walk) this.bend(this.neck[0], 0, -0.049 * gait.walk * Math.cos(2 * gp - 0.42));
    for (let i = 0; i < nN; i++) {
      const w = (i + 1) / ((nN * (nN + 1)) / 2); // more bend towards the head
      // the neck damps the trunk's swing so the head stays steady
      this.bend(this.neck[i], arc * (heavy ? 0.48 : 0.8) + nYaw * w * flex - carry * balance * 1.17 * w, (nPitch + chin * 0.61) * w);
    }
    if (this.head) this.bend(this.head, (this.headYaw - nYaw) * flex, this.headPitch - nPitch + chin * 0.39 + breath * 0.007 * calm);
    // tail: damped springs chasing the arc (which lies the other way behind the hips), softer to the tip
    const sway = calm * (plated ? 0.03 : 0.044) * Math.sin(this.t * (heavy ? 0.64 : 0.83));
    const swish = Math.pow(Math.max(0, Math.sin(this.t * 0.47)), 12) * Math.sin(this.t * 3.5) * calm * 0.053;
    for (let i = 0; i < nT; i++) {
      const f = (i + 1) / nT;
      const wave = ga * Math.sin(gp - i * 0.52 - 0.62) * (0.27 + 0.52 * f);
      const target = -arc * (0.7 + 0.4 * f) + sway * f + swish * f * f + wave;
      const kS = (plated ? 54 : heavy ? 32 : 40) * (1.2 - 0.7 * f),
        c = 2 * Math.sqrt(kS) * 0.55; // under-damped: a little overshoot
      // drive each segment by its parent's lag so the motion travels down the tail
      const drive = i > 0 ? (this.tailX[i - 1] - target) * 0.35 : 0;
      this.tailV[i] += (kS * (target + drive - this.tailX[i]) - c * this.tailV[i]) * dt;
      this.tailX[i] += this.tailV[i] * dt;
      const lift = this.tailDrop + 0.025 * Math.sin(this.breath - 2 * f) + (gait ? 0.025 * gait.weight * Math.sin(2 * gp - f * 3) : 0);
      this.bend(this.tail[i], this.tailX[i] * flex, (lift * (0.6 + 0.8 * f)) / nT);
    }
  }
}
