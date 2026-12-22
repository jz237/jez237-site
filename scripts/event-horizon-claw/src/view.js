// Look angles -> the matrix that takes view space (right, up, back) to the local frame (inward, up, spinward).
// yaw 0 looks inward; +yaw turns spinward; pitch is up.
export function lookMatrix(yaw, pitch, roll = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), f = [cp * cy, sp, cp * sy]; let r = [-sy, 0, cy], u = [-sp * cy, cp, -sp * sy];
  const c = Math.cos(roll), s = Math.sin(roll), R = r.map((q, i) => c * q + s * u[i]), U = u.map((q, i) => c * q - s * r[i]);
  return [...R, ...U, ...f.map((q) => -q)];
}
export const dirOf = (yaw, pitch) => [Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw)];
export const anglesOf = (n) => [Math.atan2(n[2], n[0]), Math.asin(Math.max(-1, Math.min(1, n[1])))];
