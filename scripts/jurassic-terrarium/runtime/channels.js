// Measured from the same lip and pool samples as the river spline in
// build-page.mjs. Keep terrain, foam, visitors and habitat in agreement.
export const chutes = [
  { lip: { x: -1.541, z: -1.697, y: 2.015 }, foot: { x: -1.365, z: -1.247, y: 0.995 }, width: 0.276, tail: 0.318 },
  { lip: { x: -1.12, z: -0.98, y: 0.95 }, foot: { x: -0.95, z: -0.78, y: 0.7 }, width: 0.232, tail: 0.425 },
  { lip: { x: -0.45, z: -0.2, y: 0.64 }, foot: { x: -0.28, z: 0, y: 0.42 }, width: 0.276, tail: 0.474 },
  { lip: { x: 0.45, z: 0.62, y: 0.36 }, foot: { x: 0.62, z: 0.78, y: 0.17 }, width: 0.289, tail: 0.45 },
];
// Keep the sheet of each fall free of channel stones. Otherwise a block
// embedded in the carved bank can read as a floating stone through the water.
export function underFall(x, z, r = 0) {
  for (const { lip, foot } of chutes) {
    const dx = foot.x - lip.x,
      dz = foot.z - lip.z;
    const t = Math.max(0, Math.min(1, ((x - lip.x) * dx + (z - lip.z) * dz) / (dx * dx + dz * dz)));
    if (Math.hypot(x - lip.x - dx * t, z - lip.z - dz * t) < 0.263 + r * 0.93) return true;
  }
  return false;
}
