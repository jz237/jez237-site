// The train, in two sizes: the 11:40 (scale 1) and the toy that runs round the Shunted chime. STUB. Used by twists/rails.js, sites/shunt.js and warden-engine.js.
// createTrain(G, { scale, line }): line is anything with at(s, o), dir(s, o), wrap(s) and length, as railOf gives (world/rail.js).
export function createTrain(G, { scale = 1, line = null } = {}) { return { scale, line, s: 0, speed: 0, show(on) { }, update(dt) { }, dispose() { } }; }
