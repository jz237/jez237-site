// The way home as a ride (spec.home === 'ride'): no clock, no tide, the wind at your back, twenty-four rings of leaves. STUB: only the wind.
// G.ride.on is true from the warden's end to the way out. It is a module of its own (main.js): load, update, reset are called like any other's.
export function createRide(G) {
  const R = { on: false, level: null };
  G.events.on('fall-start', () => { R.on = R.level?.spec.home === 'ride'; });
  R.load = level => { R.level = level; R.on = false; };
  R.update = dt => { if (R.on && G.director.phase !== 'fall') R.on = false; };
  R.reset = () => { R.on = false; R.level = null; };
  return R;
}
