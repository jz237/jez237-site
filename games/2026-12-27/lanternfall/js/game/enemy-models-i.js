// Bodies of the poppet and the turncoat. Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
// Groundwork only: enemy-draw.js knows this file, the real bodies are still to be made.
// A stand-in body: a bead of its own light in two hoops, with a brass thorn that says which way is forward
const bead = tall => K => {
  const { Model, lathe, ball, ringZ, RX, J, BRASS, CHINA, IRON, EMBER } = K, M = new Model(), s = tall ? 1.3 : 1;
  M.add(ball([.42, .42 * s, .42], [0, 0, 0], 16, 12), { mat: EMBER }); M.add(ringZ(.78, .07, 0, 34, 8), { mat: CHINA, j1: [J.SWING, [0, 0, 0], [1, 0, 0], .3] }); M.add(ringZ(.95, .045, 0, 36, 6), { m: RX(Math.PI / 2), mat: IRON }); M.add(lathe([[.16, .42], [.12, .7], [.02, 1.35], [0, 1.4]], 10, 7), { mat: BRASS });
  for (const y of [1, -1]) M.add(ball(.14, [0, y * .95 * s, 0], 10, 8), { mat: BRASS }); return M;
};
export const make = { poppet: bead(false), turncoat: bead(true) };
