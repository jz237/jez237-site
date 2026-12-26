// Practice, tile for tile: the great slope with its two peaks, the shelf under it, the gutter that zigzags to the flags.
import { classic } from './kit.mjs';
export default () => {
  const k = classic('practice', { blurb: 'The first hill of all. Down the big slope, past the twin peaks and into the gutter.', time: 29, grace: 8, par: { gold: 17.5, silver: 21.5, bronze: 26 }, camera: { dist: 38, pitch: 41 } });
  k.ground({ period: 26 }); // the training steps: whoever still stands at the start after 7.75 s is tipped off it, as ever; the long round keeps them flat through the countdown
  k.rails();
  // The numbers on the three side shelves (themes/classic/practice-marks.mjs paints them): fly there off a bank of the gutter with turbo and land for 3,000 to 6,000 points, once a race.
  for (const [axis, x, z, w, d] of [['z', 34, 54, 13.5, 9.5], ['z', 44, 64, 26, 12], ['x', 59, 41, 8.5, 13]]) k.b.award({ box: { x, z, w, d, y: 2.5, h: 3 }, axis, step: 0.5, points: [3000, 3500, 4000, 4500, 5000, 5500, 6000], group: 'shelf' });
  k.checkpoint({ x: 27, z: 27, w: 6, d: 6 }, [29.5, 30]); k.checkpoint({ x: 46, z: 47, w: 5, d: 4 }, [48, 49]);
  k.crystals([44.6, 43.8], [22.4, 22.6], [61.2, 49.9]); // on the way through the gutter; between the peaks; over the numbers on the right-hand shelf
  k.way([11.5, 13.5, 5], [11.8, 17.5, 6], [12.5, 20.5, 6], [15.5, 24, 6], [16.3, 27.5, 6], [19, 29.5, 6.5], [24, 29.5, 7], [29.5, 30.5, 7], [33.8, 34.5, 6.5], [35.5, 38.8, 6], [39, 40, 7], [42.3, 40.4, 6], [43.9, 42.5, 6], [44, 46, 6.5], [44.7, 47.9, 5.5], [47, 49, 7], [51, 49, 6.5], [53.2, 49.8, 5.5], [54, 52.5, 6.5], [54, 56, 6.5], [54.8, 58.2, 5.5], [57.5, 59, 7], [62, 59, 8], [68, 59, 7]);
  return k.b.build();
};
