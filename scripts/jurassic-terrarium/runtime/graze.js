// A visit can include several bites. Follow actual jaw and leaf motion
// through each one. The animation clock only sets the rhythm of a reach.
import { MathUtils, Quaternion, Vector3 } from 'three';
import { leafGrip, pickLeaf } from './fodder.js';
import { solveReach } from './jaw-reach.js';
import { tugBranch } from './bough.js';
import { endVisit } from './fern-site.js';

const { clamp, smoothstep } = MathUtils;
const temp = new Vector3(),
  lip = new Vector3(),
  goal = new Vector3(),
  pivot = new Vector3();
function chain(d) {
  const tall = !!d.sp.tooBig;
  const joints = [...d.flex.neck, d.headBone].map((b) => ({
    b,
    q: new Quaternion(),
    weight: b === d.headBone ? 0.57 : 1,
    min: tall ? -0.15 : -0.56,
    max: tall ? 0.16 : 0.52,
    side: tall ? 0.149 : 0.32,
    bank: tall && b !== d.headBone ? 0.46 : 0,
    roll: 0,
    pitch: 0,
    yaw: 0,
  }));
  return { joints, open: 0 };
}

function lower(d, R) {
  R.held = R.f.held;
  R.t = 0;
  R.press = 0;
  R.branch = R.f.kind === 'branch';
  R.raised = !R.branch && (R.held || !!d.parent);
  R.next = R.branch ? 1.77 : R.raised ? 0.98 : 1.47;
  R.since = 0;
  R.leaf = null;
  R.ready = false;
  d._eating = R.f.kind;
  R.wait = !R.f.held && !R.f.landed;
  if (R.raised || R.wait) {
    d.rest(0.34);
    d.timer = 8;
  } else {
    d._forage = null;
    if (R.branch) {
      d.cropT = undefined;
      d.browseDip = 0;
    }
    d.oneShot(R.branch ? 'browse' : 'graze', 0.41);
  }
}

// Span from the first cervical joint to the midpoint of the two lips
// in the grazing clip. The frill limits how far the short neck curls.
function span(d) {
  if (d.sp.tooBig) return 1.493 * d.k * d.grow;
  return (d.sp.id === 'triceratops' ? (d._greens.raised ? 0.419 : 0.406) : 0.211) * d.k * d.grow;
}

export function graze(d, f) {
  if (f.gone || d.leaving || d._emerging > 0 || d.state === 'flee') return endVisit(d, f);
  if (d._greens?.f === f) return;
  if (d._greens) endVisit(d, d._greens.f);
  const R = (d._greens = { f, anchor: f.p.clone(), bites: 0, round: 0, rest: 0 });
  lower(d, R);
}

function leave(d, R, missed = false) {
  const f = R.f;
  const busy = d.leaving || (d.state !== 'idle' && !(d.state === 'oneshot' && d.currentName === (R.branch ? 'browse' : 'graze')));
  endVisit(d, f);
  if (busy) return;
  d.rest(0.54);
  if (!f.gone && missed && !d.parent) {
    f.visits ||= new Map();
    const prev = f.visits.get(d);
    const attempts = R.bites ? 1 : (prev?.attempts || 0) + 1;
    f.visits.set(d, { x: d.pos.x, z: d.pos.z, attempts });
    if (attempts < 4) {
      d.timer = 2;
      d.mod.later(0.57, () => {
        if (!f.gone && d.state === 'idle' && !d._greens && !d._eating && !f.eaters.includes(d)) d.mod.feeding.invite(d, f);
      });
    }
  }
  if (d.parent) {
    d._stealT = 12;
    d.mod.later(0.64, () => {
      if (!d.leaving && d.state === 'idle' && !d._greens) d.follow();
    });
  }
}

export function advanceGraze(d, dt) {
  const R = d._greens,
    f = R.f;
  if (!dt) return;
  if (
    f.gone ||
    d.leaving ||
    d.swimming ||
    (!R.rest &&
      (R.raised || R.wait ? d.state !== 'idle' : d.state !== 'oneshot' || d.currentName !== (R.branch ? 'browse' : 'graze'))) ||
    (R.rest && d.state !== 'idle') ||
    d._eating !== f.kind
  )
    return leave(d, R);
  const moved = Math.hypot(f.p.x - R.anchor.x, f.p.z - R.anchor.z);
  if (moved > 0.148 * d.grow * d.k) return leave(d, R, true);
  if (!f.held && !f.landed) {
    if (R.leaf) R.leaf.position.copy(R.leaf.userData.origin);
    R.ready = false;
    R.press = 0;
    R.leaf = null;
    return;
  }
  if (R.wait) {
    lower(d, R);
    return;
  }
  if (R.rest > 0) {
    R.rest = Math.max(0, R.rest - dt);
    if (!R.rest) lower(d, R);
    return;
  }
  if (R.branch && f.held !== R.held) {
    R.held = f.held;
    R.press = 0;
  }
  if (f.held !== R.held || (R.raised ? R.t >= 6.65 : d.timer < dt + (R.branch ? 0.82 : 0.09))) {
    if (R.held === f.held && !R.round) return leave(d, R, true);
    R.rest = 0.72;
    R.round = 0;
    if (R.leaf) R.leaf.position.copy(R.leaf.userData.origin);
    R.leaf = null;
    R.ready = false;
    d.rest(0.47);
    return;
  }
  R.t += dt;
  R.since += dt;
  if (d.parent && R.bites && R.since > 0.51) return leave(d, R);
  if (R.t > R.next + 1.08) return leave(d, R, true);
  R.ready = R.t >= R.next - (R.branch ? 0.94 : 0.61);
  if (R.leaf?.userData.taken) {
    R.leaf = null;
    R.press = 0;
  }
}

// During the pinch a loose sprig gives a little. Solve against the
// original stem, never against the point that the jaw itself moved.
function stemAt(R, out) {
  const leaf = R.leaf;
  out.copy(R.node).multiply(leaf.scale).applyQuaternion(leaf.quaternion).add(leaf.userData.origin);
  return leaf.parent.localToWorld(out);
}

// Anticipate the supporting legs settling into the slope. This is the
// last measured height change applied by the same solver later this frame.
function neckBase(d, R) {
  d.flex.neck[0].getWorldPosition(pivot);
  if (R.branch) pivot.y += d.feet.hipDrop + d.feet.dip;
}
function choose(d, R) {
  const f = R.f;
  const size = d.k * d.grow;
  let best = Infinity;
  leafGrip(d, lip);
  const fx = Math.sin(d.heading),
    fz = Math.cos(d.heading);
  const reach = span(d);
  neckBase(d, R);
  f.g.updateWorldMatrix(true, true);
  for (const leaf of f.g.children) {
    if (!leaf.userData.nodes || leaf.userData.taken || f.eaters.some((o) => o !== d && o._greens?.leaf === leaf)) continue;
    for (const node of d.parent ? leaf.userData.tips : leaf.userData.nodes) {
      if (R.branch) temp.copy(node).applyQuaternion(leaf.userData.rest).add(leaf.userData.origin).applyMatrix4(f.g.matrixWorld);
      else temp.copy(node).applyMatrix4(leaf.matrixWorld);
      const x = temp.x - d.pos.x,
        z = temp.z - d.pos.z;
      const side = x * fz - z * fx;
      const over = temp.y - d.root.position.y;
      const error = temp.distanceTo(pivot) - reach;
      // Prefer reachable stems, not the centre of the remaining bundle.
      let score =
        side * side * (R.branch ? 0.024 : 0.17) + error * error * (R.branch ? 8 : 3.7) + temp.distanceToSquared(lip) * 0.06;
      if (R.branch) score += (temp.y - f.g.position.y + 0.159) ** 2 * 0.29;
      if (!R.held && over < 0.017 * size) score += (0.017 * size - over) ** 2;
      if (score < best) {
        best = score;
        R.leaf = leaf;
        R.node = node;
      }
    }
  }
}

// A little forward weight transfer before the feet are solved.
export function leanForLeaf(d, dt) {
  const R = d._greens,
    s = d.k * d.grow;
  let reach = 0,
    dip = 0;
  if (R?.ready && !R.f.gone && (R.held ? R.f.held : R.f.landed)) {
    if (!R.leaf) choose(d, R);
    if (R.leaf) {
      stemAt(R, goal);
      neckBase(d, R);
      const rise = goal.y - pivot.y;
      dip = R.branch ? clamp(span(d) - goal.distanceTo(pivot), 0, 0.036 * s) : clamp(-rise - span(d) * 0.61, 0, d.feet.hipH * 0.14);
      const dx = goal.x - pivot.x,
        dz = goal.z - pivot.z;
      const side = R.branch ? dx * Math.cos(d.heading) - dz * Math.sin(d.heading) : 0;
      const distance = R.branch ? dx * Math.sin(d.heading) + dz * Math.cos(d.heading) : Math.hypot(dx, dz);
      const forward = Math.sqrt(Math.max(0, span(d) ** 2 - (rise + dip) ** 2 - side * side));
      reach = clamp(
        distance - forward,
        (R.branch ? -0.098 : -0.064) * s,
        (R.branch ? 0.119 : d.sp.id === 'triceratops' ? 0.081 : 0.056) * s,
      );
    }
  }
  d._fernLean = (d._fernLean || 0) + clamp(reach - (d._fernLean || 0), -dt * 0.16 * s, dt * 0.16 * s);
  d._fernDip = (d._fernDip || 0) + clamp(dip - (d._fernDip || 0), -dt * 0.14 * s, dt * 0.14 * s);
  d.root.position.y -= d._fernDip;
  d.root.position.x += Math.sin(d.heading) * d._fernLean;
  d.root.position.z += Math.cos(d.heading) * d._fernLean;
}

export function grazePose(d, dt) {
  const R = d._greens;
  const P = (d._leafPose ||= chain(d));
  const s = d.k * d.grow;
  const active = R?.ready && !R.f.gone && (R.held ? R.f.held : R.f.landed);
  if (active && !R.leaf) choose(d, R);
  const eating = active && R.leaf;
  let open = 0;
  if (eating) {
    const t = R.t - R.next;
    open =
      (R.branch ? 0.178 : d.sp.id === 'triceratops' ? 0.165 : 0.22) *
      smoothstep(t, -0.35, -0.07) *
      (1 - smoothstep(R.press, 0, 0.098));
  }
  P.open += clamp(open - P.open, -dt * 2.85, dt * 2.34);
  // Some clips already have a chew baked in. Fade it out under the
  // taking motion, so a closed pinch is independent of playback phase.
  const pinch = eating ? smoothstep(R.t - R.next, -0.38, -0.081) : 0;
  P.pinch = (P.pinch || 0) + clamp(pinch - (P.pinch || 0), -dt * 6.7, dt * 5.5);
  if (P.pinch > 0) d.flex.jaw.quaternion.slerp(d.flex.jawClosed, P.pinch);
  d.turnBone(d.flex.jaw, 'x', P.open);
  // Follow through from the contact pose. A hand-fed animal keeps its
  // head level through the first chews, instead of dipping through the food.
  const age = P.after ?? 2;
  const lift = age < 1.33 ? Math.sin((Math.PI * age) / 1.33) ** 2 : 0;
  const tall = !!d.sp.tooBig;
  const keep = 1 - smoothstep(age, 0.31, tall ? 1.53 : R?.held ? 1.59 : 1.18);
  const turn = P.side || 0;
  P.after = age + dt;
  if (eating) {
    stemAt(R, goal);
    for (const a of P.joints) {
      a.q.copy(a.b.quaternion);
      a.x = 0;
      a.y = 0;
      a.z = 0;
    }
    solveReach(d, P.joints, goal, leafGrip, (tall ? 0.019 : d.sp.id === 'triceratops' ? 0.008 : 0.0027) * s * s);
  }
  let amount = P.open + P.pinch;
  for (const a of P.joints) {
    const rise = eating ? smoothstep(R.t - R.next, tall ? -0.94 : -0.61, -0.09) : 0;
    const follow = tall ? ((a.catchPitch || 0) * keep - 0.0073 * lift) * (1 - rise) : 0;
    const swing = tall ? ((a.catchYaw || 0) * keep + turn * lift) * (1 - rise) : 0;
    const pitch = tall
      ? follow + (eating ? a.x * rise : 0)
      : eating
        ? a.x * rise
        : (a.catchPitch || 0) * keep - (R?.held ? 0.046 : 0.078) * lift;
    const yaw = tall ? swing + (eating ? a.y * rise : 0) : eating ? a.y * rise : (a.catchYaw || 0) * keep + turn * lift;
    const rate = dt * (tall ? 0.273 : eating ? 1.17 : 0.68);
    a.pitch += clamp(pitch - a.pitch, -rate, rate);
    a.yaw += clamp(yaw - a.yaw, -rate, rate);
    d.turnBone(a.b, 'x', a.pitch);
    d.turnBone(a.b, 'y', a.yaw);
    if (a.bank) {
      const roll = (eating ? a.z * rise : 0) + (a.catchRoll || 0) * keep * (1 - rise);
      a.roll += clamp(roll - a.roll, -rate, rate);
      d.turnBone(a.b, 'z', a.roll);
      amount += Math.abs(a.roll);
    }
    amount += Math.abs(a.yaw) + Math.abs(a.pitch);
  }
  if (!R && amount < 1e-6) d._leafPose = null;
}

export function cropLeaf(d, dt) {
  const R = d._greens;
  if (!R?.leaf || !R.ready || R.f.gone || d._sprig || R.t < R.next || R.leaf.userData.taken) return;
  const f = R.f;
  if (R.held !== f.held || (!f.held && !f.landed) || d._eating !== f.kind || d.state !== (R.raised ? 'idle' : 'oneshot')) return;
  stemAt(R, goal);
  leafGrip(d, lip);
  const gap = lip.distanceTo(goal);
  const size = d.k * d.grow;
  R.dist = gap;
  const leaf = R.leaf;
  const radius = (R.branch ? 0.026 : d.sp.id === 'triceratops' ? 0.022 : 0.017) * size + 0.004;
  if (gap > radius) {
    R.press = 0;
    // Choose another stem when the current one is out of range.
    leaf.position.copy(leaf.userData.origin);
    R.leaf = null;
    return;
  }
  R.press += dt;
  // Clamp the actual midrib between the closing jaws. A bite needs both
  // contact and jaw closure, including on a frame where the food moved.
  const frac = smoothstep(R.press, 0, 0.124);
  const flex = temp.subVectors(f.g.worldToLocal(pivot.copy(lip)), f.g.worldToLocal(goal));
  leaf.position.copy(leaf.userData.origin).addScaledVector(flex, frac);
  if (
    R.press < 0.097 ||
    d._leafPose.open > 0.032 ||
    d.flex.jaw.quaternion.angleTo(d.flex.jawClosed) > 0.036 ||
    leaf.localToWorld(goal.copy(R.node)).distanceTo(lip) > 0.003
  )
    return;
  if (R.branch) tugBranch(f, d, lip);
  const portion = R.branch ? 1 : d.parent || !R.leaf.children.length ? 0.5 : 1;
  pickLeaf(d, R.leaf, R.node, lip);
  const P = d._leafPose;
  P.after = 0;
  P.side = (R.bites % 2 ? -0.037 : 0.037) * (R.branch ? 0.27 : R.held ? 1.7 : 1);
  for (const a of P.joints) {
    a.catchPitch = a.pitch;
    a.catchYaw = a.yaw;
    a.catchRoll = a.roll;
  }
  R.bites++;
  R.round++;
  R.since = R.press = 0;
  R.next = R.t + (R.branch ? 1.495 + Math.random() * 0.15 : 1.86 + Math.random() * 0.31);
  R.leaf = null;
  R.ready = false;
  f.visits?.delete(d);
  d.mod.feeding.bite(d, f, lip.clone(), 0x4f7a2c, d.parent ? 2 : 4, d.parent ? 'peep' : 'crop', portion);
  d.mod.effects.leafBurst(lip.clone(), 2, 0.024 * size);
}
