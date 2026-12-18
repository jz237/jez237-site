// Search the real landing surface and its flight lanes separately.
// A broad rock may have hands' worth of space in only a few directions.
// Remember those directions. The other flyer, weather and approach
// tangent can change, so recheck the flights themselves on every visit.
import { MathUtils, Vector3, CubicBezierCurve3 } from 'three';
import { support } from './perch.js';
import { clearDescent, launchLane, wingRoom } from './flight.js';

const v = new Vector3();
const point = new Vector3();
const previous = new Vector3();
const angles = 24;
const turn = (Math.PI * 2) / angles;

function footholds(f, s) {
  if (s.holds) return s.holds;
  const roof = s.kind === 'roof';
  const ridge = roof ? Math.PI * 0.5 + f.mod.ctx.terrain.shape.CABIN.rot : 0;
  const choices = [];
  for (let i = 0; i < (roof ? 2 : angles); i++) {
    const h = roof ? ridge + i * Math.PI : i * turn;
    v.set(Math.sin(h), 0, Math.cos(h));
    const base = support(f, s, v);
    if (base) choices.push({ h, base });
  }
  return (s.holds = choices);
}

function approach(f, spot, dist, h, base) {
  const { mod, box } = f;
  const target = new Vector3(spot.x, spot.y, spot.z);
  const behind = target.clone().sub(f.pos).setY(0).normalize();
  const app = new Vector3(Math.sin(h), 0, Math.cos(h));
  const dot = behind.dot(app);
  if (dot < -0.55) return;
  const lane = launchLane(f, target, h);
  if (!lane) return;
  const start = f.pos.clone();
  const forward = new Vector3(Math.sin(f.heading), 0, Math.cos(f.heading));
  const brake = 0.64 + 0.24 * Math.max(0, dot);
  const arc = [
    start,
    start
      .clone()
      .addScaledVector(forward, Math.min(1.94, dist * 0.41))
      .setY(Math.min(box.topY - 0.49, start.y + 0.21)),
    target
      .clone()
      .addScaledVector(app, -brake)
      .setY(Math.min(box.topY - 0.46, target.y + 0.91)),
    target,
  ];
  const curve = new CubicBezierCurve3(...arc);
  previous.copy(start);
  let prior = f.heading;
  const len = curve.getLengths(24).at(-1);
  for (let i = 1; i < 56; i++) {
    const u = i / 56;
    const p = curve.getPoint(u, point);
    if (Math.abs(p.x) > box.halfW - 0.51 || Math.abs(p.z) > box.halfD - 0.37 || p.y > box.topY - 0.3) return;
    const height = Math.max(mod.ctx.terrain.height(p.x, p.z), mod.ledgeHeight(p.x, p.z), 0);
    if (p.y < height + Math.min(0.27, 0.011 + p.distanceTo(target) * 0.38)) return;
    if (mod.dinos.some((o) => o !== f && o.sp.flyer && o.perch && p.distanceTo(o.perch.target) < 0.73)) return;
    const heading = Math.atan2(p.x - previous.x, p.z - previous.z);
    const time = len / (56 * 0.95 * (1 - 0.55 * u));
    prior += MathUtils.clamp(Math.atan2(Math.sin(heading - prior), Math.cos(heading - prior)), -2.25 * time, 2.25 * time);
    if (Math.cos(heading - prior) < 0.76) return;
    const left = (1 - u) * len;
    if (left < 0.49) {
      const air = MathUtils.smoothstep(left, 0, 0.47);
      if (!wingRoom(mod, p, prior, 0.247 + 0.262 * air, 0.1 - 0.082 * air, 0.152 - 0.166 * air)) return;
    }
    previous.copy(p);
  }
  if (Math.cos(prior - h) < 0.967 || !clearDescent(f, arc, true)) return;
  return { lane, base, spot, target, legs: arc, u: 0, len, face: h, fold: 0 };
}

export function landing(f, rand) {
  const { mod } = f;
  if (mod.dinos.some((o) => o !== f && ['toPerch', 'takeoff', 'rejoin', 'dive'].includes(o.state))) return;
  const options = [];
  for (const s of mod.perchSpots()) {
    const d = Math.hypot(s.x - f.pos.x, s.z - f.pos.z);
    if (d < 1.6 || d > 7 || s.y < mod.ctx.terrain.height(s.x, s.z) + 0.044) continue;
    if (mod.dinos.some((o) => o !== f && o.perch && Math.hypot(o.perch.spot.x - s.x, o.perch.spot.z - s.z) < 1.1))
      continue;
    if (mod.walkers?.some((d) => Math.hypot(d.pos.x - s.x, d.pos.z - s.z) < 0.91)) continue;
    if (f.lastPerch === s && !f.returnPerch) continue;
    const aim = Math.atan2(s.x - f.pos.x, s.z - f.pos.z);
    const cost = rand() + 0.06 * d + 0.38 * (1 - Math.cos(aim - f.heading)) + (f.lastPerch === s ? 0.8 : 0);
    options.push({ s, d, aim, cost });
  }
  options.sort((a, b) => a.cost - b.cost);
  let attempts = 0;
  for (const { s, d, aim } of options) {
    for (const { h, base } of footholds(f, s).sort((a, b) => Math.cos(b.h - aim) - Math.cos(a.h - aim))) {
      if (++attempts > 21) return;
      const plan = approach(f, s, d, h, base);
      if (plan) return plan;
    }
  }
}
