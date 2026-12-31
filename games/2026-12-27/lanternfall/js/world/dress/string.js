// The dress of the Open String. Out here no room has walls, so none has a form, a stone or an air of its own: whoever gives one a `look` gives the whole wood a tint (ROOMS in render/terrain.js). A room is a name on the map, a size, and what stands there.
// rad: as in the nodes, or the ways would end elsewhere. landmark: use, a build function of landmarks/string.js; reach, how large it is, in metres: the sketchbook draws it from .8 to 2.4 times that; far, up to where past its reach it is shown; wide, a ball round it of which some part has to be in view, or it is not drawn;
// seen [x, y, z], half the size of what the page has to show, where that is not the room itself (render/sketch.js)
const ball = r => [r, r, r], room = (name, r, ...landmark) => ({ name, rad: ball(r), landmark });
const rooms = {
  rim: room('The Crack', 18, { use: 'crack', at: [0, -.8, 50 / 18], wide: 62, reach: 46, far: 260, seen: [24, 14, 60] }),
  bridge: room('The Bridge', 22, { use: 'bridge', at: [0, 0, 48 / 22], wide: 400, reach: 91, far: 900, seen: [46, 50, 20] }, { use: 'strings', at: [0, 0, -4], wide: 245, reach: 300, far: 700, page: false }, { use: 'birds', at: [0, 0, -4], wide: 170, reach: 90, far: 300, page: false }),
  start: room('The Button', 14, { use: 'button', wide: 40, reach: 24, far: 120 }),
  belly: room('The Belly', 24, { use: 'belly', wide: 90, reach: 60, far: 160, seen: [60, 26, 80] }),
  a: room('The Page', 24, { use: 'page', at: [10 / 24, 17 / 24, -26 / 24], wide: 64, reach: 48, far: 500, seen: [30, 32, 16] }),
  b: room('The Mended Side', 20, { use: 'mended', at: [-21.8 / 20, 13 / 20, 55 / 20], wide: 20, reach: 40, far: 160 }),
  c: room('The Pegs', 22, { use: 'pegs', at: [0, -.6, -.6], wide: 150, reach: 60, far: 700, seen: [60, 40, 50] }),
  grove: room('The Grove', 15, { use: 'grove', wide: 75, reach: 62, far: 420, seen: [50, 30, 66] }, { use: 'hill', at: [130 / 15, -4 / 15, -32 / 15], wide: 44, reach: 46, far: 700, page: false }),
  canyon: room('The Stone Country', 16, { use: 'stone', wide: 190, reach: 90, far: 420, seen: [60, 40, 110] }),
  w1: room('The Rain Cup', 12, { use: 'cup', at: [0, -1.5, 0], wide: 34, reach: 34, far: 400, seen: [30, 14, 30] }),
  cache2: room('The Rosin', 14, { use: 'rosin', at: [0, -1.2, 0], wide: 46, reach: 50, far: 400, seen: [44, 14, 44] }),
  cache: room('The Bow', 14, { use: 'bow', wide: 440, reach: 40, far: 600, seen: [20, 24, 60] }),
  exit: room('The Curl', 12, { use: 'curl', wide: 20, reach: 34, far: 700, seen: [18, 36, 36] }, { use: 'horizon', wide: 900, reach: 1200, far: 4000, page: false })
};
export default { rooms };
