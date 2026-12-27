// The places you can go: what each eruption style does there, how it is filmed, and what its sky looks like.
import { clamp, mix, norm, smooth } from './gpu.js';

// up = jet speed, ash/heat = plume load, burst = gas expansion, f/b/e = fountain, bomb, ember rates, fb = how much of a burst comes out as liquid
// like: which of Port Ember's styles it behaves as. H, A: height in km and strength of a plume in a vacuum
const EMBER = {
  rest:     { name: 'Resting',      vei: '0', up: 0.55, ash: 0.10, heat: 0.45, burst: 0.0, r: 0.13, f: 0.00, fb: 0.0, b: 0.00, e: 0.0,   v: 0.35, lava: 0.005, bolt: 0.00, tremor: 0.10 },
  hawaii:   { name: 'Hawaiian',     vei: '1', up: 1.10, ash: 0.13, heat: 0.95, burst: 0.0, r: 0.15, f: 0.55, fb: 0.4, b: 0.00, e: 0.015, v: 0.92, lava: 0.050, bolt: 0.00, tremor: 0.42 },
  stromb:   { name: 'Strombolian',  vei: '2', up: 0.95, ash: 0.60, heat: 0.75, burst: 0.2, r: 0.15, f: 0.04, fb: 1.2, b: 0.00, e: 0.012, v: 0.75, lava: 0.022, bolt: 0.00, tremor: 0.35 },
  vulcan:   { name: 'Vulcanian',    vei: '3', up: 1.25, ash: 1.30, heat: 1.25, burst: 0.8, r: 0.20, f: 0.006, fb: 0.03, b: 0.00, e: 0.015, v: 1.05, lava: 0.016, bolt: 0.12, tremor: 0.50 },
  plinian:  { name: 'Plinian',      vei: '5', up: 2.50, ash: 1.95, heat: 2.35, burst: 3.8, r: 0.39, f: 0.04, fb: 0.04, b: 0.0012, e: 0.004, v: 1.25, lava: 0.028, bolt: 0.85, tremor: 0.80 },
  caldera:  { name: 'Caldera',      vei: '7', up: 3.10, ash: 2.00, heat: 2.60, burst: 5.0, r: 0.46, f: 0.03, fb: 0.04, b: 0.0010, e: 0.006, v: 1.55, lava: 0.060, bolt: 1.70, tremor: 1.00 },
  doom:     { name: 'Extinction',   vei: '9', up: 3.80, ash: 2.00, heat: 3.00, burst: 5.5, r: 0.52, f: 0.12, fb: 0.10, b: 0.0020, e: 0.010, v: 1.75, lava: 0.090, bolt: 2.40, tremor: 1.25 },
};
const NOTES = {
  rest: 'Gas and steam. The lake in the crater stays molten.', hawaii: 'Runny basalt. Fire fountains feed rivers that build new land.', stromb: 'Gas slugs burst every few seconds.',
  vulcan: 'A plugged vent fails in single cannon shots.', plinian: 'A column climbs until the air stops lifting it. Then it can fall.', caldera: 'The chamber empties and the summit drops into it.', doom: 'The mantle breaks through. Half the planet goes with it.',
};
const { rest, hawaii, stromb, vulcan, plinian } = EMBER;
export const JUP = [-0.5679, 0.1393, -0.8112]; // where Jupiter hangs, the same as in worlds.wgsl.js

export const WORLDS = {
  ember: { id: 0, name: 'Port Ember', about: 'The living island, its town, and seven ways to lose both.', hello: 'Back at Port Ember', shore: 4.5, g: 1, air: 1, wave: 2.7, vent: 2.0, low: 0.3, far: 34, styles: EMBER, notes: NOTES },
  birth: { id: 1, name: 'Birth of an island', about: 'Open sea. Something under it wakes, and three minutes later there is land.', hello: 'Open sea, somewhere off the charts', shore: 0.9, g: 1, air: 1, wave: 2.7, vent: 0, low: 0, far: 34,
    styles: { rest, hawaii, stromb, vulcan, plinian }, notes: { ...NOTES, rest: 'A quiet island, with its vent still warm.' },
    shots: { rest: { az: 0.9, el: 0.24, dist: 5.2, ty: 0.35 }, hawaii: { az: 1.1, el: 0.22, dist: 4.4, ty: 0.45 }, stromb: { az: 1.2, el: 0.16, dist: 5.0, ty: 0.7 }, vulcan: { az: 1.7, el: 0.08, dist: 9.0, ty: 1.4 }, plinian: { az: 1.3, el: 0.05, dist: 18, ty: 3.2 } } },
  io: { id: 2, name: 'Io', about: 'Jupiter’s moon. No air, little gravity, and plumes taller than any mountain.', hello: 'Io. Jupiter is the big one', g: 0.183, air: 0, wave: 0, vent: 0.15, low: 0.05, far: 95, fov: 0.80, rows: ['Plume', 'Molten lava', 'New rock', 'Gravity'],
    styles: {
      rest:    { ...rest, name: 'Lava lake', up: 0.55, f: 0, b: 0, e: 0, v: 0.4, lava: 0.030, tremor: 0.12, H: 5, A: 0.22 },
      curtain: { ...hawaii, name: 'Fire curtain', like: 'hawaii', up: 1.2, f: 0.60, e: 0, v: 1.05, lava: 0.075, tremor: 0.5, H: 9, A: 0.40 },
      plume:   { ...stromb, name: 'Tall plume', like: 'rest', up: 1.5, f: 0.10, fb: 0.6, e: 0, v: 0.9, lava: 0.045, tremor: 0.55, H: 14, A: 1.0 },
      giant:   { ...plinian, name: 'Giant plume', like: 'rest', up: 2.6, f: 0.30, fb: 0.6, b: 0.002, e: 0, v: 1.3, lava: 0.090, bolt: 0, tremor: 0.95, H: 27, A: 0.85 },
    },
    notes: { rest: 'A lake of lava under a crust. You hear it only through the ground.', curtain: 'A crack opens and throws lava kilometres high.', plume: 'With no air to stop it, gas arcs up and falls like a fountain.', giant: 'It climbs into space, snows sulphur, and paints a red ring.' },
    shots: { rest: { hour: 8.2, az: 0.80, el: 0.15, dist: 8.0, ty: 1.15 }, curtain: { hour: 19.3, az: 0.74, el: 0.13, dist: 7.8, ty: 1.6 }, plume: { hour: 9.4, az: 0.76, el: 0.06, dist: 40, ty: 7 }, giant: { hour: 17.0, az: 0.72, el: 0.05, dist: 78, ty: 13 } },
    cracks: { curtain: Array.from({ length: 6 }, (_, i) => [-1.05 + i * 0.42, 0.42 - i * 0.20 + 0.10 * Math.sin(i * 2.3), 0.034, 0.055, 0]), giant: [[0.55, -0.35, 0.03, 0.06, 0], [-0.6, 0.3, 0.03, 0.06, 0]] } },
  mars: { id: 3, name: 'Mars', about: 'The summit of a shield volcano 22 km high, under thin air and a blue sunset.', hello: 'Mars. The summit is 22 km up', g: 0.38, air: 0.06, wave: 1.9, vent: 1.25, low: 0.6, far: 70, base: 19.6, rows: ['Summit', 'Molten lava', 'New rock', 'Gravity'],
    styles: {
      rest:   { ...rest, up: 0.45, ash: 0.05, heat: 0.5 },
      hawaii: { ...hawaii, name: 'Fire fountains', f: 0.62, v: 1.10, up: 1.5, lava: 0.060 },
      column: { ...plinian, name: 'Ash column', like: 'plinian', up: 2.9, ash: 1.7, heat: 2.2, burst: 8.0, r: 0.48, b: 0.0012, e: 0.002, v: 1.4, bolt: 0.6 },
      flood:  { ...hawaii, name: 'Flood lava', like: 'hawaii', up: 1.3, ash: 0.10, f: 0.45, v: 0.9, lava: 0.090, tremor: 0.6 },
    },
    notes: { rest: 'Quiet for now. The youngest flows here are a few million years old.', hawaii: 'Little gravity and thin air let the drops fly high and wide.', column: 'Thin air hardly holds the gas in, so the column flares as it leaves.', flood: 'The summit splits, and the floor of the crater fills.' },
    shots: { rest: { hour: 15.6, az: 1.05, el: 0.42, dist: 9.0, ty: 1.0 }, hawaii: { hour: 18.35, az: 0.95, el: 0.30, dist: 6.6, ty: 1.9 }, column: { hour: 17.35, az: 1.25, el: 0.07, dist: 19, ty: 4.4 }, flood: { hour: 19.2, az: 1.0, el: 0.50, dist: 7.2, ty: 1.2 } },
    cracks: { hawaii: [[0.48, 0.30, 0.03, 0.045, 0], [-0.45, 0.42, 0.03, 0.045, 0]], flood: Array.from({ length: 7 }, (_, i) => [-1.7 + i * 0.46, 1.25 - i * 0.40 + 0.12 * Math.sin(i * 1.9), 0.050, 0.060, 0]) } },
};

// ------------------------------------------------------------------ how an island is born: seconds, and what the sea is doing by then
export const BIRTH = [
  { t: 0, name: 'The sea stirs', note: 'A hundred metres down, a vent has opened. The water turns green and starts to boil.', shot: { hour: 7.0, az: 0.95, el: 0.13, dist: 5.4, ty: 0.15 }, p: { ...rest, up: 0.0, ash: 0.0, heat: 0.0, r: 0.16, lava: 0, tremor: 0.35 } },
  { t: 20, name: 'First blasts', note: 'Water meets magma and flashes to steam. Dark jets of ash shoot up like cypress trees.', shot: { hour: 8.4, az: 1.25, el: -0.100, dist: 4.0, ty: 0.48 }, p: { ...vulcan, up: 0.50, ash: 0.10, heat: 0.35, burst: 0.15, r: 0.10, f: 0, e: 0, lava: 0, bolt: 0.05, tremor: 0.7 } },
  { t: 48, name: 'A cone rises', note: 'Ash piles up faster than the waves can take it. The sea keeps breaking in.', shot: { hour: 15.8, az: 1.75, el: -0.102, dist: 4.6, ty: 0.55 }, p: { ...vulcan, up: 0.62, ash: 0.16, heat: 0.45, burst: 0.2, r: 0.11, f: 0, e: 0, lava: 0, bolt: 0.35, tremor: 0.8 } },
  { t: 112, name: 'The sea is shut out', note: 'Dry at last, the vent fountains. Lava runs down to the shore and armours the island.', shot: { hour: 19.1, az: 1.15, el: 0.20, dist: 4.6, ty: 0.55 }, p: { ...hawaii, up: 1.0, f: 0.55, v: 0.64, lava: 0.045, tremor: 0.5 } },
  { t: 166, name: 'The fire goes out', note: 'Steam at sunrise. The lava has set hard, so the waves will not get this one.', shot: { hour: 30.6, az: 0.75, el: 0.17, dist: 5.0, ty: 0.35 }, p: { ...rest, lava: 0.002 } },
  { t: 182, name: 'Fifty years later', note: 'Seeds came on the wind and in the feathers of birds.', shot: { hour: 33.2, az: 0.55, el: 0.26, dist: 4.4, ty: 0.25 }, p: { ...rest, up: 0.25, heat: 0.2, lava: 0 } },
];
export const BORN = 206; // the end

// ------------------------------------------------------------------ skies
const sunAt = h => { const a = (h - 6) / 12 * Math.PI, c = Math.cos(a), s = Math.sin(a); return norm([c * 0.80 - s * 0.32, s * 0.85, c * 0.60 + s * 0.42]); };
export function ioSky(hour) {
  // no air, so no dusk: the sun is there or it is not. At night Jupiter lights the ground, brightest when the sun stands opposite
  const sun = sunAt(hour), y = sun[1], up = smooth(-0.012, 0.012, y), day = smooth(-0.10, 0.10, y), full = 0.5 - 0.5 * (sun[0] * JUP[0] + sun[1] * JUP[1] + sun[2] * JUP[2]), useSun = y > -0.012, j = (1 - smooth(-0.05, -0.012, y)) * (0.03 + 0.17 * full);
  return { sun, key: useSun ? sun : norm(JUP), keyCol: useSun ? [3.2 * up, 3.1 * up, 2.95 * up] : [j, j * 0.82, j * 0.60], night: 1, amb: [mix(0.013, 0.075, day), mix(0.012, 0.068, day), mix(0.013, 0.050, day)], exposure: mix(2.0, 0.52, day), skyI: 0, haze: 0 };
}
export function marsSky(hour) {
  const sun = sunAt(hour), y = sun[1], m = 1 / (Math.max(y, 0) + 0.10), vis = smooth(-0.03, 0.03, y), day = smooth(-0.04, 0.42, y), dusk = smooth(-0.24, 0.0, y), night = smooth(-0.05, -0.22, y), three = (a, b, c) => [0, 1, 2].map(i => mix(mix(a[i], b[i], dusk), c[i], day));
  return { sun, key: sun, keyCol: [0.150, 0.165, 0.175].map((t, i) => [3.3, 2.75, 2.25][i] * Math.exp(-t * m) * vis), night, amb: three([0.011, 0.010, 0.013], [0.135, 0.105, 0.105], [0.52, 0.355, 0.235]), exposure: mix(mix(2.0, 1.25, dusk), 0.70, day), skyI: 21, haze: 0.0075 };
}
