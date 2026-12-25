import {TANK} from './Case';

/**
 * Where the furniture stands. Every group (stones, water, plants round it, and
 * the places on it where the dragon climbs, rests or turns) is given relative to
 * one of these points, so moving a point moves the whole group with all that
 * belongs to it. The front third of the floor is open sand from side to side.
 */

/** The warm ledge: its arch, slabs and side stones, and the climbing stone down to the sand. */
export const LEDGE = {x: -.76, z: -.30};
/** The cool hide and its stones; the opening faces the front glass. */
export const HIDE = {x: .595, z: -.15};
/** The driftwood, leaning on the back wall. */
export const LOG = {x: -.36, z: -.47};
/** Centres of the water bowl and of the dish of greens, each by an end pane. */
export const WATER = {x: .97, z: .26};
export const GREENS = {x: -.97, z: .25};

export const FRONT = TANK.d / 2, BACK = -TANK.d / 2, SIDE = TANK.w / 2;

/** Beneath the roof of the hide or in its doorway, up to `front` ahead of HIDE; behind its rear wall is open sand again. */
export function atHide(x: number, z: number, front: number, half = .11) {
  return Math.abs(x - HIDE.x) < half && z < HIDE.z + front && z > HIDE.z - .165;
}
