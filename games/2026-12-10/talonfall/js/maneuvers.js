// Timers run on the simulation clock so replay, touch and pad use the same rules.
export function resetFlight(p) {
  Object.assign(p, { fuel:1, thrust:0, hot:false, rolling:0, rollAngle:0, rollCd:0, rollDir:1, lastRoll:false });
}
export function maneuver(p, input, dt, flying = true, boostAllowed = true) {
  const stick = Math.abs(input.mx) > 0.58 ? Math.sign(input.mx) : 0;
  p.rollCd = Math.max(0, p.rollCd - dt);
  const request = input.roll && !p.lastRoll;
  p.lastRoll = !!input.roll;
  if (request && flying && !p.rollCd) {
    p.rollDir = stick || (p.x > 0 ? -1 : 1);
    p.rolling = 0.55;
    p.rollCd = 1.65;
  }
  p.rolling = Math.max(0, p.rolling - dt);
  const u = 1 - p.rolling / 0.55;
  p.rollAngle = p.rolling ? -p.rollDir * 2 * Math.PI * u * u * (3 - 2 * u) : 0;
  const boosting = flying && boostAllowed && input.boost && !p.hot;
  p.fuel = Math.min(1, Math.max(0, p.fuel + dt * (boosting ? -0.31 : 0.135)));
  if (!p.fuel) p.hot = true;
  if (p.fuel >= 0.34) p.hot = false;
  p.thrust += ((boosting ? 1 : 0) - p.thrust) * Math.min(1, dt * 8);
  if (p.thrust < 0.001) p.thrust = 0;
  // Lateral displacement and the protective interval both end before recovery.
  return p.rolling ? p.rollDir * 13.5 * Math.sin(u * Math.PI) : 0;
}
