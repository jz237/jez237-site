// The body of the Cutpurse: a hand as thin as paper that lifts off the ground when it holds a shadow. What is seen of it before that is only a shape in the pool of shadows (open-shadows.js).
// PLAIN STAND-IN of the right size (9 m), to be replaced by package B5. It lies in the plane y = 0 with its fingers along +Z.
const { cos, sin, PI } = Math;
export const make = {
  cutpurse(K) { const { Model, ball, IRON, EMBER } = K, M = new Model(); M.add(ball([1.7, .10, 1.9], [0, 0, -1.4], 16, 6), { mat: IRON }); M.add(ball(.55, [0, .1, -1.4], 12, 8), { mat: EMBER }); for (let i = 0; i < 5; i++) { const a = (i - 2) * .36, l = 3.0 - .35 * Math.abs(i - 1.6); M.add(ball([.34, .08, l * .75], [sin(a) * l * .9, 0, cos(a) * l * .9 - .6], 10, 6), { m: undefined, mat: IRON }); } return M; }
};
void PI;
