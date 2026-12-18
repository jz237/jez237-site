// Feet on the real ground, and breathing.
//
// The baked clips walk on a flat floor: the root's own ground plane. On the terrarium's slopes and
// banks that leaves the uphill feet sunk into the ground and the downhill ones hanging in the air.
// After the mixer and the flex layer have posed the skeleton, this measures, under each foot, how far
// the real terrain is from the clip's floor and moves that ankle (or, for walking forelimbs, wrist)
// by the difference with a two-bone IK (thigh/shin, upperarm/forearm), keeping the knee in its own
// plane and fitting the weight-bearing pad to the local grade. If a downhill foot
// cannot reach, the hips drop a little to let it.
//
// Breathing: the chest swells and settles: a small sideways and up-down scale of the last trunk bone,
// cancelled on the bones that carry on from it so the neck and head stay their own size. Big animals
// breathe slowly; any animal that has just run pants faster and deeper for a while.
import { Vector3, Quaternion } from 'three';
import { chooseStep, measurePad, seatPad, skirtLedge, swingFloor } from './pads.js';

const _a = new Vector3(),
  _b = new Vector3(),
  _c = new Vector3(),
  _t = new Vector3();
const _p = new Vector3(),
  _n = new Vector3(),
  _dir = new Vector3(),
  _perp = new Vector3();
const _q = new Quaternion(),
  _q2 = new Quaternion(),
  _qm = new Quaternion(),
  _qp = new Quaternion();
const _v1 = new Vector3(),
  _v2 = new Vector3();

function rotateBoneWorld(bone, q) {
  // apply a world-space rotation q to bone (about its own head)
  bone.getWorldQuaternion(_q2);
  _q2.normalize().premultiply(q);
  bone.parent.getWorldQuaternion(_qp).normalize().invert();
  bone.quaternion.copy(_qp.multiply(_q2));
  bone.updateMatrixWorld(true);
}

// Bound twist as well as flexion. Rotating an almost straight leg can
// change its local bearing sharply without much movement at the sole.
function followJoints(L, arc) {
  const a = L.a.quaternion,
    b = L.b.quaternion,
    c = L.c.quaternion;
  const angle = Math.min(Math.abs(L.hip.dot(a)), Math.abs(L.hinge.dot(b)), Math.abs(L.ankle.dot(c)));
  const limit = arc && angle < Math.cos(0.5 * arc);
  if (limit) {
    // Use a single time fraction. Letting one bone run ahead while a
    // neighbour is still catching up makes the toes dart off the ground.
    const t = arc / (2 * Math.acos(angle));
    a.slerp(L.hip, 1 - t);
    b.slerp(L.hinge, 1 - t);
    c.slerp(L.ankle, 1 - t);
  }
  L.hip.copy(a);
  L.hinge.copy(b);
  L.ankle.copy(c);
  (limit ? L.a : L.c).updateMatrixWorld(true);
}

// Phase landmarks of the supplied walk and run cycles. At the end
// of swing, the flat of the sole starts to take the load before the
// leg locks. Without a lead-in a curled toe can lose nearly its entire
// lift on the one frame that changes from swing to stance.
function rollIn(leg, phase, running, biped, columnar) {
  const fore = leg.knee < 0;
  const start = fore ? (running ? 0.247 : columnar ? 0.438 : 0.376) : running ? 0.538 : 0.674;
  const end = fore ? 0.783 : biped ? 1.018 : 1.055;
  const t = (phase + (leg.side < 0 ? 0.5 : 0)) % 1;
  const u = Math.max(0, Math.min(1, ((t < start - 0.21 ? t + 1 : t) - start) / (end - start)));
  const reach = Math.min(1, Math.max(0, (u - 0.56) / 0.42));
  const height = biped ? 0.074 : columnar ? 0.081 : fore ? 0.089 : 0.105;
  leg.landingTilt = reach * reach * (3 - 2 * reach);
  return height * (running ? 1.46 : 1) * Math.sin(Math.PI * u) ** 1.35;
}

export class Feet {
  constructor(model, root, terrain, { skin } = {}) {
    this.root = root;
    this.T = terrain;
    const bones = new Map();
    model.traverse((o) => o.isBone && bones.set(o.name, o));
    root.updateMatrixWorld(true);
    const pelvis = bones.get('pelvis');
    const hipH = pelvis ? root.worldToLocal(pelvis.getWorldPosition(new Vector3())).y : 1;
    this.legs = [];
    for (const s of ['L', 'R']) {
      const thigh = bones.get(`thigh${s}`),
        shin = bones.get(`shin${s}`),
        meta = bones.get(`meta${s}`);
      const toe = bones.get(`toe${s}`);
      // knee: hind knees bend forwards, elbows backwards (in the body's frame)
      if (thigh && shin && meta)
        this.legs.push({ a: thigh, b: shin, c: meta, contact: toe || meta, off: 0, liftMul: 2.3, knee: 1 });
      const up = bones.get(`upperarm${s}`),
        fore = bones.get(`forearm${s}`),
        hand = bones.get(`hand${s}`);
      if (up && fore && hand) {
        // only forelimbs that walk: the wrist hangs near the ground in the rest pose
        const wy = root.worldToLocal(hand.getWorldPosition(new Vector3())).y;
        if (wy < hipH * 0.4) this.legs.push({ a: up, b: fore, c: hand, contact: hand, off: 0, liftMul: 1.4, knee: -1 });
      }
    }
    this.bindH = hipH;
    this.birthScale = model.scale.x;
    this.model = model;
    this.loadSide = 0;
    this.roll = 0;
    this.pitch = 0;
    this.transfer = 0;
    this.pivot = 0;
    this.shiftX = this.shiftZ = 0;
    this.sidestepping = false;
    for (const L of this.legs) {
      const p = root.worldToLocal(L.contact.getWorldPosition(new Vector3()));
      L.neutral = p.clone();
      L.a.getWorldPosition(_a);
      L.b.getWorldPosition(_b);
      L.c.getWorldPosition(_c);
      L.hip = new Quaternion();
      L.hinge = new Quaternion();
      L.ankle = new Quaternion();
      L.chain = _a.distanceTo(_b) + _b.distanceTo(_c);
      L.pad = measurePad(L, skin, this.birthScale);
      L.side = Math.sign(p.x);
      L.down = true;
      L.freeTime = 0;
      L.since = 1;
    }
    this.frontZ = Math.max(...this.legs.map((l) => l.neutral.z), 0);
    this.reach = hipH * 0.5; // the most a foot is moved up or down
    this.hipH = hipH;
    this.hipDrop = 0;
    this.dip = 0;
    this.dipV = 0;
    this.liftMul = 2.3; // swing lift relative to the clip's
    this.weight = 1; // landing dip scale (set by the runtime from the animal's size)
    for (const L of this.legs) ((L.lockW = 0), (L.cx = 0), (L.cz = 0), (L.lift = 0));
    // breathing
    const spine = [];
    for (let i = 1; i < 20 && bones.get(`spine${i}`); i++) spine.push(bones.get(`spine${i}`));
    this.chest = spine[spine.length - 1] || null;
    this.chestKids = this.chest ? this.chest.children.filter((c) => c.isBone) : [];
    this.breathT = Math.random() * 10;
    this.puff = 0; // 0..1, how out of breath
    this.rate = 1 / Math.max(0.6, Math.sqrt(hipH) * 2.2); // breaths per second: slower for big animals
  }

  // Fit the torso to all four supports. A low shoulder needs to rise
  // while the forefeet are still approaching a ledge, and a rock under
  // the belly shouldn't lift all four feet off the ground.
  slope(x, z, fx, fz, dt, columnar = true) {
    this.columnar = columnar;
    const ratio = this.model.scale.x / this.birthScale;
    const H = this.bindH * ratio;
    let fore = 0,
      hind = 0,
      frontZ = 0,
      backZ = 0,
      roll = 0,
      span = 0;
    for (const leg of this.legs) {
      const p = _v1.copy(leg.neutral).multiplyScalar(ratio);
      let px = x + p.x * fz + p.z * fx,
        pz = z + p.z * fz - p.x * fx;
      if (leg.lock) {
        // Follow only the travelling weight on a planted foot. Do not pull
        // the torso off balance to reach a step that is behind the body.
        const dx = leg.lock.x - px,
          dz = leg.lock.z - pz;
        const w = leg.lockW * Math.max(0, 1 - 4 * (dx * dx + dz * dz));
        px += dx * w;
        pz += dz * w;
      }
      let h = this.T.height(px, pz);
      if (leg.knee < 0 && !columnar) {
        const toe = H * 0.144;
        h = Math.max(h, this.T.height(px + fx * toe, pz + fz * toe) - H * 0.054);
      }
      if (leg.knee < 0) {
        fore += h;
        frontZ += p.z;
      } else {
        hind += h;
        backZ += p.z;
      }
      roll += leg.side * h;
      span += Math.abs(p.x);
    }
    const drop = (hind - fore) / Math.max(0.2, frontZ - backZ);
    const angle = Math.max(columnar ? -0.28 : -0.454, Math.min(columnar ? 0.28 : 0.365, Math.atan(drop)));
    const bank = columnar ? 0.126 : 0.227;
    const tilt = Math.max(-bank, Math.min(bank, Math.atan(roll / Math.max(0.1, span))));
    const amount = dt > 0 ? 1 - Math.exp(-9 * dt) : 1;
    this.crossSlope = (this.crossSlope ?? tilt) + (tilt - (this.crossSlope ?? tilt)) * amount;
    this.grade = angle;
    this.level = 0.5 * (hind + Math.sin(angle) * backZ);
  }

  // One cycle is a pair of steps. Allow longer strides for a biped
  // with no short forelimbs, and slightly shorter ones on pillars.
  walkStride() {
    return this.hipH * (this.legs.length === 2 ? 0.97 : this.columnar ? 0.78 : 0.794);
  }

  // Planted feet and weight. Each frame, for every leg:
  //  - stance: the clip has the foot down (its height above the clip's floor is near the lowest it gets).
  //    At touch-down the foot's spot on the ground is locked, and the IK holds it there while the body
  //    walks over it, so a planted foot never skates. If holding it would over-stretch the leg (a turn on
  //    the spot, a sudden stop), the lock lets go and the foot takes a fresh step.
  //  - swing: the clip's foot lift is exaggerated, so steps are lifted, not shuffled.
  //  - every leg: the ground under the foot replaces the clip's flat floor (slopes, banks).
  //  - touch-down: a small dip of the body that springs back (heavier animals dip more), and onPlant for
  //    sound, dust and shake.
  // plant: hold standing feet where they are even though it isn't walking (a shake, a rub: the body moves)
  update(
    dt,
    {
      initial = false,
      running = false,
      gesture,
      enabled = true,
      moving = false,
      plant = false,
      turning = 0,
      phase,
      speed = 0,
      backward = false,
    } = {},
  ) {
    // The very first paused frame also needs a solved stance. Settle to the
    // terrain without running the step clock, breathing or impact sounds.
    if (dt <= 0 && !initial) return;
    if (!initial) this.breathe(dt, running);
    if (!enabled || !this.legs.length) {
      this.prevX = this.prevZ = null;
      this.shiftX = this.shiftZ = 0;
      this.sidestepping = false;
      for (const L of this.legs) {
        L.lock = L.rel = L.swingFrom = L.landing = L.adjust = L.action = null;
        L.strain = L.brace = 0;
        L.pxW = L.pzW = L.prevY = null;
        L.air = L.blocked = 0;
        L.bend = null;
        L.lockW = 0;
      }
      return;
    }
    const root = this.root,
      T = this.T;
    const ratio = this.model.scale.x / this.birthScale;
    const H = (this.hipH = this.bindH * ratio);
    const reach = (this.reach = H * 0.48);
    const ease = (k) => (initial ? 1 : 1 - Math.exp(-dt * k));
    // A bank, a switchback or another animal can push the hips sideways
    // even when the walk cycle has stopped. Carry that movement into
    // the next footfall, without counting our own transfer of weight.
    const h = root.rotation.y;
    const forward = backward ? -speed : speed;
    const vx = this.prevX != null && dt > 0 ? (root.position.x - this.prevX) / dt : Math.sin(h) * forward;
    const vz = this.prevZ != null && dt > 0 ? (root.position.z - this.prevZ) / dt : Math.cos(h) * forward;
    this.prevX = root.position.x;
    this.prevZ = root.position.z;
    const sx = vx - Math.sin(h) * forward;
    const sz = vz - Math.cos(h) * forward;
    const drift = Math.hypot(sx, sz);
    const gain = Math.min(1, (H * 2.3) / Math.max(drift, 1e-5));
    const response = ease(21);
    this.shiftX += (sx * gain - this.shiftX) * response;
    this.shiftZ += (sz * gain - this.shiftZ) * response;
    const shift = Math.hypot(this.shiftX, this.shiftZ);
    const drifting = shift > H * (this.sidestepping ? 0.49 : 0.73);
    this.sidestepping = drifting;
    const effort = Math.abs(turning) * Math.max(this.frontZ * ratio, H * 0.36);
    // A weaving animal can reverse its steering within a stride. Complete the
    // turn through brief gaps in steering rather than swapping foot clocks.
    const demand = effort / Math.max(speed, H * 0.15);
    this.turnLoad = Math.max(demand, (this.turnLoad || 0) * Math.exp(-dt * 8));
    const wasTurning = this.steppingTurn;
    this.steppingTurn = drifting || this.turnLoad > (this.steppingTurn ? 0.44 : 0.73);
    this.steer = (this.steer || 0) + (turning - (this.steer || 0)) * ease(17);
    const inPlace = this.steppingTurn;
    const strideStep = moving && !backward && !running && phase != null && speed > 0 && !gesture;
    const walking = !inPlace && strideStep;
    // Support transfers toward the weight-bearing side before the free foot swings.
    const load = (this.support || 0) * (this.legs.length === 2 ? 0.055 : 0.035);
    this.transfer += (H * load - this.transfer) * ease(7.5);
    const bank = Math.max(-0.055, Math.min(0.055, -turning * speed * 0.22));
    this.roll += ((-this.transfer / H) * 0.54 + bank - this.roll) * ease(6);
    root.position.x += Math.cos(h) * this.transfer;
    root.position.z -= Math.sin(h) * this.transfer;
    root.rotation.z += this.roll;
    // During a pivot the front and rear feet sweep different arcs. Advance the
    // foot clock by the outer step's travel rather than the forward clip time.
    const stride = this.legs.length === 2 ? 0.86 : 0.665;
    const pace = Math.hypot(effort, drifting ? Math.hypot(vx, vz) : speed) / (H * stride);
    const quick = drifting && this.legs.length > 2 && pace > 2.8;
    const cadence = walking ? Math.max(0.21, speed / this.walkStride()) : quick ? Math.min(3.27, pace * 0.84) : Math.max(0.63, Math.min(2.34, pace));
    if (inPlace && !wasTurning && (!strideStep || this.lastPhase == null)) {
      // Put the most extended support first in the new stepping order.
      let best = 0.09;
      for (const L of this.legs) {
        if (!L.lock || L.strain <= best || !Number.isFinite(L.strain)) continue;
        best = L.strain;
        this.pivot = (1.53 - (L.side > 0 ? 0.5 : 0) - (L.knee < 0 ? 0.24 : 0)) % 1;
      }
    }
    if (inPlace && !wasTurning && strideStep && this.lastPhase != null) this.pivot = (this.pivot + 0.47) % 1;
    if (walking && wasTurning) this.pivot = (this.pivot + 0.53) % 1;
    if (inPlace) this.pivot = (this.pivot + dt * cadence) % 1;
    else if (walking && this.lastPhase != null) {
      // Wind out any difference between the turning and walking
      // clocks gradually. Never exchange a planted and a free foot.
      const delta = (phase - this.lastPhase + 1.5) % 1 - 0.5;
      const drift = (this.lastPhase - this.pivot + 1.5) % 1 - 0.5;
      const travel = speed * dt / this.walkStride();
      const step = Math.max(travel * 0.92, Math.min(travel * 1.11, delta));
      this.pivot = (this.pivot + step + Math.min(step * 0.12, Math.max(-step * 0.12, drift))) % 1;
    } else if (phase != null) this.pivot = phase;
    this.lastPhase = moving ? phase : null;
    root.updateMatrixWorld(true);
    // When a resting animal yields space, shift one foot at a time. Do
    // not move an anchored foot merely because an idle clip is swaying.
    const quiet = !inPlace && speed < H * 0.125;
    let balance = null;
    this.waitStep = (this.waitStep || 0) - dt;
    if (quiet && this.waitStep <= 0 && !initial) {
      let far = H * 0.238;
      for (const L of this.legs) {
        if (!L.lock || L.since < 0.31 || L.adjust) continue;
        const nx = L.neutral.x * ratio,
          nz = L.neutral.z * ratio;
        const gap = Math.hypot(
          root.position.x + Math.cos(h) * nx + Math.sin(h) * nz - L.lock.x,
          root.position.z - Math.sin(h) * nx + Math.cos(h) * nz - L.lock.z,
        );
        if (gap > far) {
          balance = L;
          far = gap;
        }
      }
    }
    const tol = H * 0.034;
    let lowest = 0,
      weight = 0,
      sum = 0,
      reachDrop = 0;
    for (const L of this.legs) {
      L.since += dt;
      L.contact.getWorldPosition(_p);
      const local = root.worldToLocal(_c.copy(_p));
      const pad = L.neutral.y * ratio;
      L.minY = L.minY === undefined ? Math.min(pad, local.y) : Math.min(local.y, L.minY + dt * H * 0.05, pad);
      const lift = Math.max(0, local.y - L.minY);
      const vz = initial || L.pz === undefined ? 0 : (local.z - L.pz) / dt;
      L.pz = local.z;
      L.vz = (L.vz || 0) + (vz - (L.vz || 0)) * ease(27);
      // Separate touchdown and lift-off thresholds keep noisy clip samples from
      // making a stationary foot lift and strike the ground on alternate frames.
      const low = lift < tol * (L.down ? 2.1 : 1.3);
      let down = low && (!moving || (backward ? -L.vz : L.vz) < (L.down ? 0.11 : 0.025) * H);
      let pivotLift = 0,
        stepTarget = null;
      let recovery = 0;
      if (inPlace || walking) {
        const cycle = (this.pivot + (walking ? 0.47 : 0) + (L.side > 0 ? 0.5 : 0) + (L.knee < 0 ? 0.24 : 0)) % 1;
        const stance = walking ? (this.columnar ? 0.63 : L.knee < 0 ? 0.571 : 0.608)
          : this.legs.length === 2 ? 0.54 : drifting ? 0.532 : 0.56;
        down = cycle < stance;
        // A fast sideways step can finish between two frames.
        // Carry the landing all the way to the end of its arc.
        const landing = down && (strideStep || drifting) && L.swingFrom && L.landing && !L.adjust;
        if (!down || landing) {
          const swing = landing ? 1 : Math.max(0, (cycle - stance) / (1 - stance));
          recovery = swing;
          const ahead = (stance * 0.5 + (1 - swing) * (1 - stance)) / cadence;
          const angle = walking ? Math.max(-0.46, Math.min(0.46, this.steer * ahead)) : this.steer * ahead;
          const width = this.legs.length === 2 ? 0.66 : L.knee < 0 ? 0.93 : 0.91;
          const nx = L.neutral.x * ratio * (walking ? width : 1),
            nz = L.neutral.z * ratio;
          const lead = forward * ahead + (walking && L.knee < 0 ? H * 0.025 : 0);
          const x =
            (walking ? this.prevX : root.position.x) +
            Math.cos(h + angle) * nx +
            Math.sin(h + angle) * nz +
            Math.sin(h) * lead +
            (drifting ? this.shiftX * ahead : 0);
          const z =
            (walking ? this.prevZ : root.position.z) -
            Math.sin(h + angle) * nx +
            Math.cos(h + angle) * nz +
            Math.cos(h) * lead +
            (drifting ? this.shiftZ * ahead : 0);
          if (!L.swingFrom) L.swingFrom = { x: L.lock?.x ?? L.pxW ?? _p.x, z: L.lock?.z ?? L.pzW ?? _p.z };
          // Keep the middle of the recovery swing at nearly constant
          // speed so a sideways step doesn't whip the ankle forwards.
          const ramp = 0.174;
          const edge = Math.min(swing, 1 - swing);
          const dist = (edge < ramp ? (edge * edge) / (2 * ramp) : edge - 0.5 * ramp) / (1 - ramp);
          const f = walking ? swing * swing * (3 - 2 * swing) : swing < 0.5 ? dist : 1 - dist;
          const toeHeight = this.legs.length === 2 ? 0.089 : this.columnar ? 0.061 : L.knee < 0 ? 0.061 : 0.078;
          pivotLift = H * (walking ? toeHeight * Math.sin(Math.PI * swing) ** 1.68 : 0.12 * Math.sin(swing * Math.PI));
          stepTarget = { x: L.swingFrom.x + (x - L.swingFrom.x) * f, z: L.swingFrom.z + (z - L.swingFrom.z) * f };
          if (walking) {
            // Swing out just enough to clear the supporting leg. A
            // broad-footed biped needs more toe room than a columnar
            // forelimb, especially in the first half of recovery.
            const bow = this.legs.length === 2 ? 0.043 : this.columnar ? 0.017 : L.knee < 0 ? 0.031 : 0.023;
            const out = H * L.side * bow * Math.sin(Math.PI * swing) ** 2;
            stepTarget.x += Math.cos(h) * out;
            stepTarget.z -= Math.sin(h) * out;
          }
          // In a tight sidestep the outer forefoot can be asked to
          // land past the reach of the shorter arm. Limit the lead
          // relative to the shoulder, before the sole takes weight.
          const nxW = root.position.x + Math.cos(h) * nx + Math.sin(h) * nz;
          const nzW = root.position.z - Math.sin(h) * nx + Math.cos(h) * nz;
          const aheadX = stepTarget.x - nxW,
            aheadZ = stepTarget.z - nzW;
          const span = Math.hypot(aheadX, aheadZ);
          const room = H * (L.knee < 0 ? 0.324 : this.legs.length === 2 ? 0.51 : 0.43);
          if (span > room) {
            const fit = Math.min(1, 1.65 * f) * (room / span - 1);
            stepTarget.x += aheadX * fit;
            stepTarget.z += aheadZ * fit;
          }
          if (L.pad && swing > 0.55) chooseStep(stepTarget, L.pad, T, h, ratio, H, Math.min(1, (swing - 0.55) * 3));
          L.landing = stepTarget;
          if (landing) L.swingFrom = null;
        } else L.swingFrom = null;
      } else {
        if (!down) L.landing = null;
        L.swingFrom = null;
      }
      // A slow pivot can happen during an idle clip. Its raised foot
      // must be free until it comes around and takes the weight again.
      if (!moving && plant && !inPlace) down = lift < tol * (L.down ? 2.3 : 1.65);
      // A turn, stop or a change from a trot to a walk can leave a foot
      // behind the body for longer than a whole stance. Take a short
      // recovery step before the elbow or knee reaches full extension.
      // A slow biped can hesitate halfway through a swing while
      // the planted leg runs out of reach. Set down the free foot a
      // little earlier so the other side can take its recovery step.
      if (this.legs.length === 2 && !inPlace && !running && moving && speed < 0.75 * H) {
        const other = this.legs[0] === L ? this.legs[1] : this.legs[0];
        if (!down && !L.lock && !L.adjust && L.freeTime > 0.17 && other.lock && other.strain > 0.158) {
          L.brace = 0.22;
          L.landing = { x: L.pxW ?? _p.x, z: L.pzW ?? _p.z };
        }
        if (L.brace > 0) down = true;
      }
      L.brace = Math.max(0, (L.brace || 0) - dt);
      const stretched = L.lock && Math.hypot(L.lock.x - _p.x, L.lock.z - _p.z) > H * (inPlace ? 0.593 : 0.463);
      const strained = L.strain > (running ? 0.16 : 0.225) && (!quiet || Math.hypot(L.cx, L.cz) > H * 0.19);
      if (
        !L.adjust &&
        down &&
        L.lock &&
        (balance === L || stretched || (strained && (!quiet || this.waitStep <= 0))) &&
        L.since > 0.12
      ) {
        const other = this.legs.some((p) => p !== L && p.lock && p.lockW > 0.55);
        if (other) {
          this.waitStep = quiet ? 0.285 : 0.118;
          L.adjust = {
            x: L.lock.x,
            z: L.lock.z,
            t: 0,
            duration: Math.max(0.2, 0.31 - 0.09 * Math.min(1, (speed + effort) / H)),
          };
        }
      }
      if (L.adjust) {
        const a = L.adjust;
        a.t = Math.min(1, a.t + dt / a.duration);
        const t = a.t * a.t * (3 - 2 * a.t);
        const lead = Math.min(0.17 * H, speed * (0.14 + 0.2 * (1 - a.t))) * (backward ? -1 : 1);
        const nx = L.neutral.x * ratio,
          nz = L.neutral.z * ratio + lead;
        const px = root.position.x + Math.cos(h) * nx + Math.sin(h) * nz;
        const pz = root.position.z - Math.sin(h) * nx + Math.cos(h) * nz;
        if (a.t < 1 || down) {
          stepTarget = { x: a.x + (px - a.x) * t, z: a.z + (pz - a.z) * t };
          pivotLift = 0.108 * H * Math.sin(a.t * Math.PI);
          L.landing = stepTarget;
          down = a.t === 1;
        }
        if (a.t === 1) L.adjust = null;
      }
      // An intentional stamp or scratch releases one support. Keep the
      // other feet bearing weight throughout, even on a sloping bank.
      const active = gesture && L.a.name === gesture.bone && gesture.lift > 0.0001;
      if (active) {
        if (!L.action) L.action = L.lock || { x: L.pxW ?? _p.x, z: L.pzW ?? _p.z };
        const across = gesture.out * H * L.side;
        const ahead = gesture.forward * H;
        stepTarget = {
          x: L.action.x + Math.cos(h) * across + Math.sin(h) * ahead,
          z: L.action.z - Math.sin(h) * across + Math.cos(h) * ahead,
        };
        pivotLift = gesture.lift * H;
        L.landing = L.action;
        L.swingFrom = L.adjust = null;
        down = false;
      } else if (L.action) {
        L.landing = L.action;
        if (gesture?.stamp && gesture.bone === L.a.name) L.landing.impact = 'stamp';
        L.action = null;
        down = true;
      }
      L.down = down;
      if (down && (moving || plant)) {
        if (!L.lock) {
          L.lock = L.landing || { x: _p.x, z: _p.z };
          if (L.pad && !L.landing && moving && L.freeTime > 0.05) chooseStep(L.lock, L.pad, T, h, ratio, H);
          L.landing = null;
          const stamp = L.lock.impact === 'stamp';
          if (stamp || ((moving || drifting) && L.freeTime > 0.085 && L.since > 0.19)) {
            if (!stamp) L.lock.impact = running ? 'run' : 'walk';
            this.dipV -= H * (stamp ? 0.65 : running ? 0.5 : strideStep ? 0.072 : 0.3) * this.weight;
          }
          L.since = 0;
        }
        L.freeTime = 0;
      } else {
        L.freeTime += dt;
        if (L.lock) {
          L.rel = L.lock;
          L.lock = null;
        }
      }
      L.lockW += ((L.lock ? 1 : 0) - L.lockW) * ease(L.lock ? 46 : 16);
      const anchor = L.lock || (L.lockW > 0.006 && L.rel);
      let cx = anchor ? (anchor.x - _p.x) * L.lockW : 0,
        cz = anchor ? (anchor.z - _p.z) * L.lockW : 0;
      if (stepTarget || ((inPlace || walking) && L.lock)) {
        const point = stepTarget || L.lock;
        cx = point.x - _p.x;
        cz = point.z - _p.z;
      }
      if (!initial && L.pad && (!L.lock || !L.since)) {
        const base = L.c.matrixWorld.elements[13] - _p.y + pad;
        const ceiling = L.a.matrixWorld.elements[13] + this.hipDrop * 0.85 - base - L.chain * ratio * 0.41;
        skirtLedge(L, T, _p.x + cx, _p.z + cz, h, ratio, H, ceiling, ease(19));
        cx += L.avoidX;
        cz += L.avoidZ;
        if (L.lock) {
          L.lock.x += L.avoidX;
          L.lock.z += L.avoidZ;
        }
      } else L.avoidX = L.avoidZ = 0;
      const length = Math.hypot(cx, cz),
        limit = H * (L.lock ? (inPlace ? 0.78 : 0.68) : inPlace ? 0.64 : 0.505);
      if (length > limit) {
        cx *= limit / length;
        cz *= limit / length;
        if (L.lock) {
          L.lock.x = _p.x + cx;
          L.lock.z = _p.z + cz;
        }
      }
      // A change of gait must not teleport a free foot to the other side
      // of the body. Limit its travel in world space until it catches up.
      if (!initial && L.pxW != null) {
        const dx = _p.x + cx - L.pxW,
          dz = _p.z + cz - L.pzW;
        const motion = Math.hypot(dx, dz);
        const cap = dt * H * (quick ? Math.min(7.32, 2.4 * pace * stride) : inPlace && !drifting ? 6.08 : 4.6);
        if (motion > cap && motion < H * 1.5) {
          cx += dx * (cap / motion - 1);
          cz += dz * (cap / motion - 1);
          if (L.lock && L.since === 0) {
            L.lock.x = _p.x + cx;
            L.lock.z = _p.z + cz;
          }
        }
      }
      L.pxW = _p.x + cx;
      L.pzW = _p.z + cz;
      L.cx = cx;
      L.cz = cz;
      L.lift = stepTarget
        ? pivotLift
        : down || !moving
          ? 0
          : Math.min(H * 0.14, lift * (L.liftMul - 1) * Math.min(1, lift / (tol * 2)));
      // A switch from one clock to the other can start in mid-swing.
      // Lift from the previous foothold instead of jumping to the apex.
      L.lift = Math.min(L.lift, H * L.freeTime * 1.65);
      const strideSwing = walking && !down && !L.adjust && recovery > 0;
      const rolling = L.pad && !down && moving && !backward && (strideSwing || !stepTarget) && !inPlace && phase != null;
      L.landingTilt = strideStep ? 1 - (this.legs.length === 2 ? 0.77 : 0.31) * Math.sin(Math.PI * recovery) ** 2 : 0;
      const arc = strideSwing ? pivotLift : rolling ? H * rollIn(L, phase, running, this.legs.length === 2, this.columnar) : 0;
      const footing = T.height(_p.x + cx, _p.z + cz);
      let surface = footing + pad;
      if (L.pad) {
        const t = Math.min(1, L.lockW / 0.92);
        const offset = seatPad(L, T, _p, footing, ratio, H, Math.max(L.landingTilt, t * t * (3 - 2 * t)));
        cx += offset.x;
        cz += offset.z;
        L.cx = cx;
        L.cz = cz;
        surface += offset.y;
      }
      L.bare = surface - _p.y;
      const clipOffset = local.y - pad;
      const target = surface + (walking || inPlace || stepTarget ? 0 : Math.max(0, clipOffset) * (1 - L.lockW));
      L.want = Math.max(-reach, Math.min(reach, target - _p.y));
      if (L.pad && (!down || L.lockW < 0.99)) {
        const free = swingFloor(L, T, ratio);
        const margin = strideStep && down ? -0.005 * H : Math.min(H * 0.05, L.lift * 0.8 + H * 0.01 * (1 - L.lockW));
        if (rolling) {
          // Work from the lowest toe or heel in its current orientation,
          // including the bend of the toes. A rock can still raise the
          // entire foot. Stay within reach of the shoulder on high steps.
          const lift = Math.min(arc, H * L.freeTime * 1.65);
          const clearance = Math.min(free + lift, L.want + L.lift + H * 0.21);
          L.minShift = Math.min(clearance, free + margin);
          L.want = Math.max(-reach, clearance);
          L.lift = 0;
        } else L.minShift = Math.min(free + margin, L.want + L.lift + H * 0.21);
      } else L.minShift = -Infinity;
      if (down) {
        const w = L.lockW * (L.knee > 0 ? 1 : 0.74);
        sum += L.side * w;
        weight += w;
        lowest = Math.min(lowest, L.want);
      }
      if (down || strideStep) {
        // The stance leg must reach before the ankle is solved. Lower the pelvis
        // slightly when its projected horizontal span would otherwise overextend.
        L.a.getWorldPosition(_a);
        L.b.getWorldPosition(_b);
        L.c.getWorldPosition(_c);
        const max = (_a.distanceTo(_b) + _b.distanceTo(_c)) * (walking ? 0.98 : 0.988);
        const horiz = (_c.x + cx - _a.x) ** 2 + (_c.z + cz - _a.z) ** 2;
        const dy = Math.sqrt(Math.max(0, max * max - horiz)) - (_a.y - _c.y) + L.want;
        if (down) L.strain = -dy / H;
        // Prepare to take the approaching leg's weight before the sole
        // touches down. Near full extension the last few millimetres
        // would otherwise jerk the knee straight for a single frame.
        const give = walking && L.knee < 0 ? 0.022 * H : 0;
        const support = strideStep ? dy + Math.max(0, L.lift) + give : dy * L.lockW;
        reachDrop = Math.min(reachDrop, support);
      }
    }
    this.support = moving && weight > 0.08 ? sum / weight : 0;
    // Keep a little extra flexion in reserve for a downhill reach. Pay
    // it back more slowly so the shoulders do not pop up at push-off.
    const settle = Math.min(lowest * (walking ? 0.12 : 0.52), reachDrop);
    const drop = Math.max(-H * (this.legs.length === 2 ? 0.35 : running ? 0.27 : 0.308), settle);
    this.hipDrop += (drop - this.hipDrop) * ease(drop < this.hipDrop ? 29 : walking ? 4.5 : 7);
    this.dipV += (-90 * this.dip - 13 * this.dipV) * dt;
    this.dip += this.dipV * dt;
    const y = this.hipDrop + this.dip;
    root.position.y += y;
    root.updateMatrixWorld(true);
    for (const L of this.legs) {
      const dy = L.want - y + L.lift;
      const chase = ease(strideStep ? 55 : L.lock ? 44 : 17 + 18 * L.landingTilt);
      L.off += (dy - L.off) * (chase + (1 - chase) * L.lockW * L.lockW);
      L.off = Math.max(L.off, L.minShift - y);
      const cy = L.c.matrixWorld.elements[13];
      if (!initial && L.prevY != null && L.air > 0.024 && L.lockW < 0.908 && Math.abs(L.prevY - cy) < H * 1.2) {
        L.off = Math.max(L.off, L.prevY - cy - dt * H * 4.23);
      }
      // The forearm is much shorter than the hind leg. On a high bank
      // the stride, toe clearance and hip drop can together ask a wrist
      // to pass straight through the shoulder. Reserve room for the joint
      // to flex, including the lateral reach of a turning foot.
      const length = L.chain * ratio;
      const a = L.a.matrixWorld.elements,
        c = L.c.matrixWorld.elements;
      const lateral = (c[12] + L.cx - a[12]) ** 2 + (c[14] + L.cz - a[14]) ** 2;
      const min = Math.sqrt(Math.max((0.24 * length) ** 2, (0.364 * length) ** 2 - lateral));
      L.off = Math.min(L.off, a[13] - cy - min);
      // Let an unloaded foot gain height gradually over a steep lip.
      if (L.prevY != null && !initial && Math.abs(cy - L.prevY) < H * 1.2) {
        const up = length * dt * (5.45 + 1.75 * L.lockW);
        const down = length * dt * (4.45 + 2.2 * L.lockW);
        L.off = Math.min(a[13] - cy - min, L.prevY - cy + up, Math.max(L.prevY - cy - down, L.off));
      }
      let dx = L.cx, dyToFoot = L.off, dz = L.cz;
      // A loaded shoulder can translate along the rib cage. Share
      // the reach across that joint and the elbow, including through
      // the hand's recovery, without moving its chosen contact.
      if (L.knee < 0 && (walking || Math.abs(L.glide || 0) + Math.abs(L.rise || 0) > 0.00001)) {
        const fore = (c[12] + L.cx - a[12]) * Math.sin(h) + (c[14] + L.cz - a[14]) * Math.cos(h);
        const glide = walking ? Math.max(-0.034 * H, Math.min(0.034 * H, fore * 0.136)) : 0;
        const span = length * (this.columnar ? 0.967 : 0.921);
        const horizontal = lateral - (2 * fore - glide) * glide;
        const room = Math.sqrt(Math.max(0, span * span - horizontal)) - (a[13] - cy - L.off);
        const rise = walking ? Math.max(-0.029 * H, Math.min(0.049 * H, room * 0.67)) : 0;
        L.glide = glide + ((L.glide || 0) - glide) * Math.exp(-dt * 11);
        L.rise = rise + ((L.rise || 0) - rise) * Math.exp(-dt * 11);
        const x = Math.sin(h) * L.glide;
        const z = Math.cos(h) * L.glide;
        _p.set(a[12] + x, a[13] + L.rise, a[14] + z);
        L.a.position.copy(L.a.parent.worldToLocal(_p));
        L.a.updateMatrixWorld(true);
        dx -= x;
        dz -= z;
        dyToFoot -= L.rise;
      }
      L.prevY = cy + L.off;
      L.air = (L.off + y - L.bare) / H;
      L.blocked = L.bare - y - (a[13] - cy - min);
      if (L.pad?.tilt.w < 0.99999999 || Math.abs(dyToFoot) >= 1e-5 || Math.abs(dx) + Math.abs(dz) >= 1e-5) {
        L.interval = initial || L.bend == null ? 0 : dt;
        this.solve(L, dx, dyToFoot, dz);
      }
      if (L.lock?.impact && L.lockW >= 0.9) this.plant(L, ratio);
    }
  }

  // When the terrain rises through a fully folded limb the body has
  // to yield too. Read the actual contact from the previous frame, never
  // the free foot's extra lift. The caller limits the combined correction
  // together with its trunk and muzzle clearance.
  clearSteps(out, yaw) {
    const H = this.hipH;
    const T = this.T;
    for (const l of this.legs) {
      if (!(l.blocked > H * 0.164) || l.action) continue;
      const fx = Math.sin(yaw),
        fz = Math.cos(yaw);
      const scale = this.model.scale.x / this.birthScale;
      const x = l.pxW + (l.pad ? (l.pad.x * fz + l.pad.z * fx) * scale : 0);
      const z = l.pzW + (l.pad ? (l.pad.z * fz - l.pad.x * fx) * scale : 0);
      const r = H * 0.163;
      const dx = T.height(x - r, z) - T.height(x + r, z);
      const dz = T.height(x, z - r) - T.height(x, z + r);
      const length = Math.hypot(dx, dz);
      if (length < H * 0.063) continue;
      const step = Math.min(0.071 * H, (l.blocked - H * 0.164) * 0.38);
      out.x += (dx * step) / length;
      out.z += (dz * step) / length;
    }
  }

  // Place the impression and the splash at the loaded sole. On a turn
  // both the final step length and the toe's bearing can differ from
  // the original request by a substantial fraction of a footprint.
  plant(L, ratio) {
    const running = L.lock.impact === 'run';
    const stamp = L.lock.impact === 'stamp';
    L.lock.impact = null;
    if (!this.onPlant) return;
    let heading = this.root.rotation.y;
    L.contact.getWorldPosition(_t);
    if (L.pad) {
      L.contact.getWorldQuaternion(_q).multiply(L.pad.inverse);
      _v1.set(0, 0, 1).applyQuaternion(_q);
      heading = Math.atan2(_v1.x, _v1.z);
      _v2.set(L.pad.x, -L.neutral.y, L.pad.z).applyQuaternion(_q);
      _t.addScaledVector(_v2, ratio);
    }
    _t.y = this.T.height(_t.x, _t.z);
    this.onPlant(_t, running, L, heading, stamp);
  }

  // move the end of a two-bone chain by (dx, dy, dz) (world), knee kept in its plane, foot rolled about its contact
  solve(L, dx, dy, dz) {
    const { a: A, b: B, c: C } = L;
    A.getWorldPosition(_a);
    B.getWorldPosition(_b);
    C.getWorldPosition(_c);
    C.getWorldQuaternion(_qm).normalize();
    _t.set(_c.x + dx, _c.y + dy, _c.z + dz);
    const la = _a.distanceTo(_b),
      lb = _b.distanceTo(_c);
    _dir.subVectors(_t, _a);
    let d = Math.min(Math.max(_dir.length(), Math.abs(la - lb) + 1e-4), (la + lb) * 0.998);
    // Close to full extension a millimetre of ankle travel can correspond
    // to a large knee rotation. Work in hinge angle through that interval.
    const bend = Math.acos(Math.max(-1, Math.min(1, (d * d - la * la - lb * lb) / (2 * la * lb))));
    const arc = (bend > L.bend ? 21.25 : 12.75 + 4.6 * L.lockW) * L.interval;
    if (arc && L.bend != null && Math.abs(bend - L.bend) > arc) {
      L.bend += Math.sign(bend - L.bend) * arc;
      const length = Math.sqrt(la * la + lb * lb + 2 * la * lb * Math.cos(L.bend));
      // Give priority to clearing the ground during push-off.
      d = Math.min(length, d + this.hipH * (0.012 + Math.max(0, L.air) * 0.66));
      if (length > d) L.bend = Math.acos(Math.min(1, (d * d - la * la - lb * lb) / (2 * la * lb)));
    } else L.bend = bend;
    _dir.normalize();
    _t.copy(_a).addScaledVector(_dir, d);
    // which way the joint bends: the clip's own knee offset when it is clearly bent the right way,
    // otherwise straight forwards (knees) or backwards (elbows) in the body's frame. Sauropod legs are
    // near-straight pillars, and a plane taken from an almost straight leg flips at the slightest change:
    // knees bending backwards.
    _v2.subVectors(_b, _a);
    _v1.subVectors(_c, _a);
    const t = _v2.dot(_v1) / Math.max(1e-8, _v1.lengthSq());
    const off = _v2.addScaledVector(_v1, -t); // the knee's offset from the hip-ankle line
    _n.set(0, 0, L.knee || 1).applyQuaternion(this.root.getWorldQuaternion(_qp)); // the way it should bend
    const k = Math.max(0, Math.min(1, (off.dot(_n) / la - 0.03) / 0.22));
    _perp.copy(_n).lerp(off.normalize(), k * k * (3 - 2 * k));
    // Swing the horizontal bend direction into the leg's plane. Projecting
    // the pole directly onto this plane becomes singular when a long step
    // is parallel to it and can send the elbow to the opposite side.
    _perp.y = 0;
    _perp.normalize();
    _q.setFromUnitVectors(_v1.set(0, -1, 0), _dir);
    _perp.applyQuaternion(_q);
    const cosA = Math.max(-1, Math.min(1, (la * la + d * d - lb * lb) / (2 * la * d)));
    const sinA = Math.sqrt(1 - cosA * cosA);
    const knee = _p
      .copy(_a)
      .addScaledVector(_dir, la * cosA)
      .addScaledVector(_perp, la * sinA);
    // upper bone: swing so the knee lands on the new knee
    _q.setFromUnitVectors(_v1.subVectors(_b, _a).normalize(), _v2.subVectors(knee, _a).normalize());
    rotateBoneWorld(A, _q);
    // lower bone: swing so the ankle lands on the target
    B.getWorldPosition(_b);
    C.getWorldPosition(_c);
    _q.setFromUnitVectors(_v1.subVectors(_c, _b).normalize(), _v2.subVectors(_t, _b).normalize());
    rotateBoneWorld(B, _q);
    // Preserve the clip orientation and apply the measured stance tilt.
    if (L.pad) _qm.premultiply(L.pad.tilt);
    C.parent.getWorldQuaternion(_qp).normalize().invert();
    C.quaternion.copy(_qp.multiply(_qm));
    followJoints(L, (20.2 + 4 * L.lockW) * L.interval);
  }

  breathe(dt, running) {
    if (!this.chest) return;
    this.puff += ((running ? 1 : 0) - this.puff) * Math.min(1, dt * (running ? 0.8 : 0.08));
    this.breathT += dt * this.rate * (1 + this.puff * 1.6) * Math.PI * 2;
    // a quicker in-breath and a slower settle
    const s = Math.sin(this.breathT),
      w = s > 0 ? s : s * 0.7;
    const amp = 0.022 + this.puff * 0.03;
    const k = 1 + w * amp;
    this.chest.scale.set(k, 1, k);
    for (const c of this.chestKids) c.scale.set(1 / k, 1, 1 / k);
  }
}
