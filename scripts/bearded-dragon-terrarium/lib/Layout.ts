import {TANK} from './Case';
import {Kept} from './Kept';
import {AT_FIRST, copyOf, fits, parsed, same, type Arrangement} from './Places';

/** What the visitor has made of it (see Arrange.ts). `?layout=` tries one out: `ledge:.30:-.30,hide:-.605` (what is not named stands as at first). */
export const KEPT = new Kept<Arrangement>('layout');
/** Whether this visit is only trying out an arrangement given with the address. */
export const TRIED = typeof location !== 'undefined' && new URLSearchParams(location.search).has('layout');
function chosen(): Arrangement {
  const given = (globalThis as {arrangement?: Arrangement}).arrangement; // (Tests, which have no page.)
  if (given) return given;
  const asked = TRIED ? parsed(new URLSearchParams(location.search).get('layout')!) : KEPT.read(fits);
  if (TRIED && !fits(asked)) console.warn('The furniture cannot stand so.');
  return fits(asked) ? copyOf(asked) : copyOf(AT_FIRST);
}

/**
 * Where the furniture stands, settled once when the page opens. Every group (stones, water, plants round it, and
 * the places on it where the dragon climbs, rests or turns) is given relative to
 * one of these points, so moving a point moves the whole group with all that
 * belongs to it. The front third of the floor is open sand from side to side.
 */
export const LAYOUT: Arrangement = chosen();

/** The warm ledge: its arch, slabs and side stones, and the climbing stone down to the sand. */
export const LEDGE = LAYOUT.ledge;
/** The cool hide and its stones; the opening faces the front glass. */
export const HIDE = LAYOUT.hide;
/** The driftwood, leaning on the back wall. */
export const LOG = LAYOUT.log;
/** Centres of the water bowl and of the dish of greens, each by an end pane. */
export const WATER = LAYOUT.water;
export const GREENS = LAYOUT.greens;

/** The end pane each dish stands by: it is open to the other side (+1: to the right). */
export const WATER_OPEN = WATER.x > 0 ? -1 : 1, GREENS_OPEN = GREENS.x > 0 ? -1 : 1;

/** Where all of it stood at first: what belongs to the panes and corners stays there. */
export const HOME = AT_FIRST;
export const MOVED = !same(LAYOUT, HOME);

export const FRONT = TANK.d / 2, BACK = -TANK.d / 2, SIDE = TANK.w / 2;

/** Beneath the roof of the hide or in its doorway, up to `front` ahead of HIDE; behind its rear wall is open sand again. */
export function atHide(x: number, z: number, front: number, half = .11) {
  return Math.abs(x - HIDE.x) < half && z < HIDE.z + front && z > HIDE.z - .165;
}
