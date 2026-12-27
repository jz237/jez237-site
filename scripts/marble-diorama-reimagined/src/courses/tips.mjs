// What the toymaker says when somebody has come back at the same place twice: one sentence for each spot where beginners fall most often
// (tools/people.mjs <course> --who novice --spots 6). Kept out of the course objects, so that no signature or saved time depends on the wording.
// `at` is where a marble comes back, r how far around it the sentence still makes sense. At most two lines at 360 px (66 letters), and never "left"
// or "right": in the mirror they are the other way round.
export const TIPS = {
  practice: [
    { at: [6, 22, 31], r: 6, text: 'Slow down, then roll into the middle of the pipe.' },
    { at: [31, 17, 43], r: 7, text: 'The wagon comes back. Wait for it at the edge.' },
    { at: [54, 5, 71], r: 8, text: 'No rail on these stairs. Slow down and keep to the middle.' },
  ],
  beginner: [
    { at: [40, 25, 9], r: 9, text: 'Let the hand come to you. The brass middle never moves.' },
    { at: [21, 22, 27], r: 7, text: 'Go right after the pendulum has swung past.' },
    { at: [16, 17, 44], r: 6, text: 'The red blocks take turns. Cross where one has just gone down.' },
    { at: [28, 17, 45], r: 7, text: 'The wheels carry you along. Steer from hub to hub.' },
  ],
  intermediate: [
    { at: [25, 24, 13], r: 6, text: 'Slow down first, then roll into the middle of the spout.' },
    { at: [52, 15, 44], r: 4, text: 'The bridge rises out of nothing. Cross as soon as it stands.' },
    { at: [60, 15, 43], r: 8, text: 'The ink drifts to and fro. Cross right behind it.' },
    { at: [18, 3, 65], r: 7, text: 'The far cup comes back. Wait for it on the near one.' },
    { at: [68, 8, 81], r: 8, text: 'Brake in the bend. The plate behind it is turning.' },
  ],
  aerial: [
    { at: [24, 38, 4], r: 9, text: 'The pinwheels blow in turns. Roll on while the next one rests.' },
    { at: [39.5, 36.5, 11], r: 6, text: 'Straight over the arrow. It throws you far enough.' },
    { at: [25, 29, 37], r: 8, text: 'Pass each weight right after it has swung by.' },
    { at: [66, 16, 74], r: 9, text: 'The bridge is narrow. Let the crane pass, then go straight.' },
  ],
  silly: [
    { at: [17, 11, 51], r: 7, text: 'The hungry one hops to and fro. Pass behind it.' },
    { at: [66, 17, 13], r: 7, text: 'A wafer holds for one second. Keep rolling.' },
    { at: [40, 17, 16], r: 7, text: 'The hungry one hops to and fro. Pass behind it.' },
  ],
  ultimate: [
    { at: [17, 38, 0], r: 9, text: 'Run with the light.' },
    { at: [43, 37, 9], r: 7, text: 'This glass holds for one breath. Keep rolling.' },
    { at: [39, 36, 27], r: 6, text: 'Wait for a planet; it lingers.' },
    { at: [12, 30, 41], r: 6, text: 'Two holes in the floor pull at you. Give each a wide berth.' },
    { at: [73, 22.5, 50], r: 8, text: 'Each beam bars one side only. Weave between them.' },
    { at: [73, 17, 66], r: 5, text: 'Keep your speed up and lean away from the dark.' },
  ],
  express: [
    { at: [19, 30, 4], r: 6, text: 'Wait until the turntable lines up with your road.' },
    { at: [64, 21, 49], r: 9, text: 'The wagons drift to and fro. Cross where they overlap.' },
    { at: [38, 21, 78], r: 8, text: 'Wait for a flat wagon, or go around between two gusts.' },
  ],
  'classic-practice': [
    { at: [28, 4, 31], r: 7, text: 'Brake on the shelf. The gutter begins at its far corner.' },
    { at: [44, 3, 46], r: 9, text: 'Brake before the bends. The gutter holds you if you are slow.' },
  ],
  'classic-beginner': [
    { at: [28, 29, 25], r: 8, text: 'Brake at the top. The ramp below is long and steep.' },
    { at: [53, 23, 44], r: 7, text: 'The floor rises in the neck. Cross while it is down.' },
    { at: [103, 5, 95], r: 9, text: 'Open on both sides. Brake before you turn.' },
  ],
  'classic-intermediate': [
    { at: [39, 30, 30], r: 6, text: 'Slinkies leap at what comes near. Go when they crawl away.' },
    { at: [60, 30, 54], r: 13, text: 'Follow the acid at a distance, and stay off the open edge.' },
    { at: [83, 9, 70], r: 7, text: 'Wait at the corner. Roll out right behind a wave.' },
    { at: [79, 9, 87], r: 6, text: 'Slow down here. The way drops at its end.' },
  ],
  'classic-aerial': [
    { at: [18, 15, 16], r: 8, text: 'The rail is one marble wide. Line up first, then let it roll.' },
    { at: [43, 11, 52], r: 7, text: 'Go gently. Drop from one ledge to the next.' },
    { at: [62, 12, 51], r: 9, text: 'The pegs jump in turns. Cross as soon as they are down.' },
    { at: [95, 2, 101], r: 8, text: 'Go right after the first hammers have struck.' },
  ],
  'classic-silly': [
    { at: [108, 11, 107], r: 7, text: 'The hill pulls you upward. Stop at each corner, then turn.' },
    { at: [74, 20, 80], r: 11, text: 'The hill pulls you upward. Brake before every bend.' },
    { at: [55, 24, 44], r: 10, text: 'Birds sweep the lanes. Stop between two, look, then cross.' },
    { at: [29, 28, 20], r: 11, text: 'The last gutter is fast. Brake before its end.' },
  ],
  'classic-ultimate': [
    { at: [10, 12, 9], r: 7, text: 'Take a run at the gap. A breeze helps you over.' },
    { at: [33, 11, 23], r: 9, text: 'Open on both sides. Short pushes, and stop at each corner.' },
    { at: [30, 11, 40], r: 7, text: 'Open on both sides. Short pushes, and stop at each corner.' },
    { at: [50, 7, 45], r: 13, text: 'Let the slinky and the acid go by. There is time.' },
    { at: [84, 7, 82], r: 17, text: 'The path vanishes piece by piece. Follow right behind the gap.' },
  ],
};
/** The sentence for whoever comes back at p, the nearest one if there are several; undefined where nothing in particular can be said. */
export const tipFor = (id, p) => { let best, bd = 1; for (const t of TIPS[id] || []) { const d = Math.hypot(p[0] - t.at[0], (p[1] - t.at[1]) * 1.5, p[2] - t.at[2]) / t.r; if (d < bd) { bd = d; best = t.text; } } return best; };
