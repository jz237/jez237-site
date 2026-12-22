export const ORDER = [1, 8, 4, 3, 6, 5, 7, 2];
export const R = 0.46;
export const L = 1.62;
export const PHASES = [45, 135, 315, 225];
export const RAD = Math.PI / 180;
export const mod = (n: number, m = 720) => ((n % m) + m) % m;
export const STROKES = ['Power', 'Exhaust', 'Intake', 'Compression'];
export const COLORS = ['#ff794b', '#b59afb', '#58c6f3', '#efd17b'];
export const CAM_Y = 0.95;
export const CAM_BASE = 0.16;
export const rockerArm = 0.36;
export const rollerCenter = 0.046;
export const rollerRadius = 0.043;
export const stemHeight = 3.23 + rollerCenter - rollerRadius;
const pivotRadius = Math.hypot(rockerArm, rollerCenter);
const rollerOffset = Math.atan2(rollerCenter, rockerArm);
const camLocal = CAM_Y / Math.sqrt(2);
const followerTop = camLocal + CAM_BASE + 0.14;
const pushrodLength = Math.hypot(0.72 - camLocal, 3.23 - followerTop);
export function valvetrainState(
  id: number,
  angle: number,
  type: 'intake' | 'exhaust',
  overlap = true,
) {
  const s = cylinderState(id, angle, overlap),
    lift = s[type];
  // Include the vertical offset of the roller axle. The lower tangent
  // stays on the valve stem while the opposite cup drives the pushrod.
  const rockerAngle = s.bank * (Math.asin((rollerCenter - lift) / pivotRadius) - rollerOffset);
  const upperX = -s.bank * rockerArm * (1 + Math.cos(rockerAngle));
  const upperY = 3.23 - s.bank * rockerArm * Math.sin(rockerAngle),
    lowerX = -s.bank * camLocal;
  const lowerY = upperY - Math.sqrt(pushrodLength ** 2 - (upperX - lowerX) ** 2);
  return {
    lift,
    rockerAngle,
    upperX,
    upperY,
    lowerX,
    lowerY,
    followerLift: lowerY - followerTop,
    pushrodLength,
  };
}
export function camRadius(
  id: number,
  localAngle: number,
  type: 'intake' | 'exhaust',
  overlap = true,
) {
  const beta = (id % 2 ? 1 : -1) * 45;
  return CAM_BASE + valvetrainState(id, 2 * (beta - localAngle / RAD), type, overlap).followerLift;
}
export const sparkAngle = (id: number, advance: number) => mod(ORDER.indexOf(id) * 90 - advance);

// Illustrative seat-to-seat events. The piston still reaches TDC at 0°/360°.
// The second profile is retained for explaining the four ideal strokes.
export const camEvents = {
  street: { intake: [348, 584], exhaust: [136, 372] },
  ideal: { intake: [360, 540], exhaust: [180, 360] },
} as const;

export function cylinderState(id: number, angle: number, overlap = true, advance = 0) {
  const bank = id % 2 === 1 ? 1 : -1;
  const beta = (bank * Math.PI) / 4;
  const pair = Math.floor((id - 1) / 2);
  const theta = (angle + PHASES[pair]) * RAD;
  const relative = theta - beta;
  const pinX = R * Math.sin(theta),
    pinY = R * Math.cos(theta);
  const distance = R * Math.cos(relative) + Math.sqrt(L * L - (R * Math.sin(relative)) ** 2);
  const x = Math.sin(beta) * distance,
    y = Math.cos(beta) * distance;
  const cycle = mod(angle - ORDER.indexOf(id) * 90);
  const stroke = Math.floor(cycle / 180);
  const events = overlap ? camEvents.street : camEvents.ideal;
  const lift = ([start, end]: readonly [number, number]) =>
    cycle > start && cycle < end
      ? 0.16 * Math.sin((Math.PI * (cycle - start)) / (end - start)) ** 2
      : 0;
  return {
    id,
    bank,
    beta,
    pair,
    theta,
    pinX,
    pinY,
    distance,
    x,
    y,
    z: 1.95 - pair * 1.3 + bank * 0.14,
    cycle,
    stroke,
    sparkPhase: mod(cycle + advance),
    intake: lift(events.intake),
    exhaust: lift(events.exhaust),
  };
}
