// Landmarks on the far sky. Latitude is above the disk plane; longitude in the hole's fixed frame.
const D = Math.PI / 180;
export const dir = (lat, lon) => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];
export const PLACES = {
  pulsar: dir(10.35, -36.1),   // straight behind the eye at the crossing (solved, test/layout.mjs)
  blue: dir(-1.6, -21.5), orange: dir(-3.6, -18.9), // the close pair
  galaxy: dir(24, -51),
  cluster: dir(2, -63),
  ember: dir(-2.0, 118.693),   // the lone star: exactly behind the hole at film second 47 (tools/ember.mjs)
};
