// The flywheel and pinion share one module and pressure angle. All lengths
// are in model units. Half a tooth of phase places the pinion in a gap.
export const ringTeeth = 60;
export const pinionTeeth = 12;
export const gearRatio = ringTeeth / pinionTeeth;
const moduleSize = 1.58 / ringTeeth;
const pressure = (25 * Math.PI) / 180;
export const pitchRadius = (teeth: number) => (teeth * moduleSize) / 2;
export const rootRadius = (teeth: number) => pitchRadius(teeth) - 1.25 * moduleSize;
export const centerDistance = pitchRadius(ringTeeth) + pitchRadius(pinionTeeth);
export function toothProfile(teeth: number) {
  const pitch = pitchRadius(teeth),
    base = pitch * Math.cos(pressure),
    root = rootRadius(teeth);
  const inv = (a: number) => Math.tan(a) - a;
  const angle = (r: number) =>
    Math.PI / (2 * teeth) - 0.0015 / pitch + inv(pressure) - inv(Math.acos(Math.min(1, base / r)));
  const start = Math.max(root, base),
    tip = pitch + moduleSize;
  const flank = [
    root - 0.004,
    root,
    ...Array.from({ length: 8 }, (_, i) => start + ((tip - start) * (i + 1)) / 8),
  ];
  const points: [number, number][] = [];
  for (const side of [-1, 1]) {
    for (const radius of side < 0 ? flank : [...flank].reverse()) {
      const a = side * angle(radius);
      points.push([radius * Math.sin(a), radius * Math.cos(a)]);
    }
  }
  return points;
}
