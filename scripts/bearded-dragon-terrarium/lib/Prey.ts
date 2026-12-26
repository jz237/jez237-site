import type * as THREE from 'three';
import type {Nav} from './Nav';
import type {Surface} from './Surface';

export type PreyKind = 'cricket' | 'hornworm' | 'roach' | 'blueberry' | 'ball';

/** Anything small in the case that the dragon goes for: it eats all of them but the ball. */
export interface Prey {
  readonly kind: PreyKind;
  readonly group: THREE.Group;
  /** The point it aims at: on the ground beneath the middle of its catch, or where the snout would meet the ball. */
  readonly pos: THREE.Vector3;
  /** The line of a long body, if it has one: jaws that close on any part of it have it. */
  readonly line?: readonly THREE.Vector3[];
  heading: number;
  airborne: boolean;
  caught: boolean;
  /** Gone for good: eaten, dug in, or taken out again. */
  eaten: boolean;
  /** While held: how hard it kicks (0..1), and how much of it is already eaten (0..1). */
  struggle: number;
  consumed: number;
  /** Held in the jaws: how far from the middle of the mouth it is held (m). */
  jaws: number | null;
  /** Sits out of sight under wood or between stones. */
  readonly hidden?: boolean;
  /** A ball that has just rolled: worth a look, and worth going up to. */
  readonly moving?: boolean;
  readonly tempting?: boolean;
  /** The dragon's mouth is coming down on it: a berry no longer rolls off its snout. */
  yielding?: boolean;
  startle(from: THREE.Vector3): void;
}

/** One of the things that came after the crickets; `Insects` keeps them and lets them live. */
export interface Visitor extends Prey {
  /** `dragon`: its snout. */
  update(dt: number, surface: Surface, nav: Nav, dragon: THREE.Vector3 | null): void;
  /** Nodes that move, shown smoothly between two steps. */
  moves(): Iterable<THREE.Object3D>;
  dispose(): void;
}

/** What each kind is to the dragon: what it says, how it goes about it, and how it eats it. */
export interface Nature {
  a: string;
  noun: string;
  going: string;
  got: string;
  /** Share of the speed at which it rushes at a cricket: what cannot run away is walked up to. */
  haste: number;
  /** Too big for the tongue: it is taken with the jaws. */
  big: boolean;
  /** How long it only holds it (s), then so many bites, one every so many seconds, each doing away with so much of it. */
  grip: number; bites: number; beat: number; gain: number;
  /** From this bite on nothing cracks any more; 0: it is soft, and there is only the wet to hear. */
  crisp: number;
  /** How far it keeps the jaws open around it (0..1 of the rig's jaw). */
  girth: number;
  /** Held across the jaws, out to one side (1), or right in front (0). */
  side: number;
  /** Height of its middle above `pos` (m). */
  middle: number;
  /** What it does for its hunger, and for its interest in more. */
  food: number; appetite: number;
  /** How often it shoves it with its snout instead of taking it. */
  shove: number;
  toy: boolean;
}

export const NATURE: Record<PreyKind, Nature> = {
  cricket: {a: 'a cricket', noun: 'cricket', going: 'Chasing a cricket', got: 'Caught it!', haste: 1, big: false, grip: .75, bites: 20, beat: .29, gain: .045, crisp: 11, girth: 0, side: 1, middle: .004, food: .14, appetite: .3, shove: 0, toy: false},
  hornworm: {a: 'a hornworm', noun: 'hornworm', going: 'Going for a hornworm', got: 'Caught it!', haste: .62, big: true, grip: 1.5, bites: 11, beat: .52, gain: .08, crisp: 0, girth: .19, side: 0, middle: .0055, food: .22, appetite: .34, shove: 0, toy: false},
  roach: {a: 'a roach', noun: 'roach', going: 'Chasing a roach', got: 'Caught it!', haste: 1, big: true, grip: .9, bites: 16, beat: .35, gain: .055, crisp: 13, girth: .16, side: 1, middle: .004, food: .2, appetite: .32, shove: 0, toy: false},
  blueberry: {a: 'a blueberry', noun: 'blueberry', going: 'Going to a blueberry', got: 'Got it', haste: .62, big: false, grip: .45, bites: 8, beat: .42, gain: .12, crisp: 0, girth: .32, side: 0, middle: .0075, food: .05, appetite: .1, shove: .35, toy: false},
  ball: {a: 'the ball', noun: 'ball', going: 'Going up to the ball', got: '', haste: .5, big: false, grip: 0, bites: 0, beat: 1, gain: 0, crisp: 0, girth: 0, side: 0, middle: 0, food: 0, appetite: 0, shove: 1, toy: true},
};
