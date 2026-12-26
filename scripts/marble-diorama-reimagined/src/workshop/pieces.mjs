// The workshop's box of pieces: every moment of the Dream Machine with a name, one plain line, an engraved picture and
// one letter for links. The letters are a promise to every link ever sent: never change one, only add new ones.
import { MOMENTS } from '../dream/generator.mjs';
const ball = (x, y, r = 3.4) => `<circle class="mb" cx="${x}" cy="${y}" r="${r}"/>`;
// letter, name, one line, picture (48 x 36, drawn from the side unless the shape only reads from above)
const P = {
  // calm
  domino: ['a', 'Dominoes', 'A long queue. One nudge will do.', '<path d="M4 31h40M18.500 31V13h4v18M27 31V13h4v18M35.500 31V13h4v18M9.500 30.500 15 13.500l3.500 1.200"/>' + ball(6.5, 27)],
  washboard: ['b', 'Washboard', 'Soft ridges to surf over.', '<path d="M3 26c4 0 4-7 8-7s4 7 8 7 4-7 8-7 4 7 8 7 4-7 8-7M3 32h42"/>' + ball(11, 14.6)],
  garden: ['c', 'Small garden', 'A breather, with little company.', '<path d="M4 31h40M14 31v-5M14 26c-5 0-7-3-7-6.500S10 13 14 13s7 3 7 6.500S19 26 14 26zM36 31V20M36 8l5 7h-3l4 6H30l4-6h-3z"/>' + ball(25, 27)],
  stairs: ['d', 'Staircase', 'Tumble down, step by step.', '<path d="M4 11h9v6h8v6h8v6h8v4h7M4 11v21"/>' + ball(17.5, 13)],
  bowl: ['e', 'Deep dish', 'Ride the rim, or cut straight through.', '<ellipse cx="24" cy="13" rx="19" ry="6"/><path d="M5 13c2 12 9 18 19 18s17-6 19-18"/>' + ball(33, 14)],
  ice: ['f', 'Frozen pond', 'Slippery, with skittles in the way.', '<path d="M4 22c4-5 12-7 20-7s17 2 20 7c-3 6-12 9-20 9S8 28 4 22zM12 23l8-3M20 27l12-5M31 7l3 9h-6z"/>' + ball(16, 11)],
  split: ['g', 'Two roads', 'High and narrow, or low and easy.', '<path d="M3 21h6c5 0 5-11 11-11h9c6 0 6 11 11 11h5M3 25h6c5 0 5 7 11 7h9c6 0 6-7 11-7h5"/>' + ball(24, 5.6)],
  zigzag: ['h', 'Zigzag', 'A path that cannot make up its mind.', '<path d="M3 10h13v10h13v10h16M3 16h7v10h13v7h22" transform="translate(0 -3)"/>' + ball(13, 13, 3)],
  // flow
  boost: ['i', 'Fast straight', 'Point the marble and hold on.', '<path d="M4 29h40M7 20l6 4-6 4M15 20l6 4-6 4M4 11h13M8 6h9M9 16h9"/>' + ball(33, 24.5, 4)],
  hairpin: ['j', 'Hairpin', 'One banked about-face.', '<path d="M5 6h22a12 12 0 0 1 0 24H5M5 14h22a4 4 0 0 1 0 8H5"/>' + ball(35, 18)],
  switchback: ['k', 'Switchbacks', 'Two hairpins, one below the other.', '<path d="M4 4h29a5.500 5.500 0 0 1 0 14H15a1 1 0 0 0 0 4h28M4 9.500h29a1 1 0 0 1 0 3.500H15a5.500 5.500 0 0 0 0 14h28" transform="translate(0 2)"/>' + ball(39, 13, 3)],
  serpent: ['l', 'S-bends', 'Banked curves, flowing downhill.', '<path d="M4 6h8c8 0 9 6 9 11s2 6 7 6h16M4 13h7c3 0 3 2 3 5 0 8 5 12 13 12h17"/>' + ball(18, 20, 3)],
  halfpipe: ['m', 'Half-pipe', 'Plunge down a swooping trough.', '<path d="M4 6c0 16 8 24 20 24S44 22 44 6M4 6h5c0 13 5 18 15 18s15-5 15-18h5"/>' + ball(14, 14)],
  tube: ['n', 'Glass tube', 'A winding pipe, high in the air.', '<path d="M3 7c14 0 12 14 24 14h13M3 16c8 0 7 14 23 14h14"/><ellipse cx="40.500" cy="25.500" rx="2.800" ry="4.600"/><path d="M12 8.500c-1.500 2.500-2.500 6-2 9.500"/>' + ball(22, 23.5, 3)],
  funnel: ['o', 'Glass funnel', 'Round and round, and down.', '<ellipse cx="24" cy="9" rx="19" ry="5.500"/><path d="M5 9c2 9 14 10 15 16v8M43 9c-2 9-14 10-15 16v8M13 17c5 3.500 17 3.500 22 0"/>' + ball(33, 9.6, 3)],
  jump: ['p', 'Leap', 'Hit the pad, fly the gap.', '<path d="M3 26h8c4 0 5-4 7-4v10H3M31 26h14v6H31z"/><path d="M19 17c3-6 9-7 14 0" stroke-dasharray="1.500 3.500"/>' + ball(26, 9)],
  catapult: ['q', 'Catapult', 'Thrown across the sky to the far side.', '<path d="M3 31h16M8 31l3-6 3 6M4 20l15 7M35 31h10"/><path d="M8 15C14 3 32 1 39 22" stroke-dasharray="1.500 3.500"/>' + ball(25, 6)],
  corkscrew: ['r', 'Helter-skelter', 'A great spiral. The biggest in the box.', '<path d="M24 2v4M11 9c0-5 26-5 26 0s-26 5-26 10 26 5 26 0M37 9c0 3-8 4-13 5M11 19c0 6 26 5 26 10 0 3-7 4-15 4M11 9c0 2 3 3.300 7 4M37 19c0 2-3 3.300-7 4"/>' + ball(36, 27, 3)],
  trampoline: ['s', 'Springboards', 'Bounce up to a high ledge.', '<path d="M3 24h18M6 24l3 3.500-3 3.500M12 24l3 3.500-3 3.500M18 24l3 3.500-3 3.500M3 32h20M31 13h14v19H31z"/><path d="M13 18C16 4 28 0 36 8" stroke-dasharray="1.500 3.500"/>' + ball(24, 5.5, 3)],
  // tense
  pendulums: ['t', 'Pendulums', 'They swing. Go between the beats.', '<path d="M5 4h38M15 4 9 22M33 4l6 18M4 32h40"/><circle cx="8" cy="25" r="3.600"/><circle cx="40" cy="25" r="3.600"/>' + ball(24, 28)],
  pistons: ['u', 'Mallets', 'They punch out of the wall.', '<path d="M4 32h40M4 6h9v14H4zM13 13h11M24 7h8v12h-8z"/>' + ball(37, 28)],
  steelies: ['v', 'The bully', 'A black marble that pushes back.', '<path d="M4 32h40M4 32V22M44 32V22"/><circle class="dk" cx="29" cy="24" r="7"/><path d="M39 17l4-3M40 24h1"/>' + ball(14, 28)],
  ink: ['w', 'Creeping ink', 'Puddles that wander. Wait for a gap.', '<path d="M4 32h40"/><path class="dk" d="M20 31c-2-3 1-5 3-5 1-3 4-3 6-2 2-2 6-1 6 2 3 0 5 3 3 5z"/><path d="M27 17v2M33 15v3"/>' + ball(10, 28)],
  wind: ['x', 'Gale', 'Fans push you toward the edge.', '<path d="M13 10h17c5 0 5-6 1-6-2 0-3 1-3 2.500M13 16h25c6 0 6 8 1 8-2 0-3-1.300-3-3M13 22h12M4 32h40M7 8v16M4 10l6 4M4 20l6-4"/>' + ball(27, 28)],
  blink: ['y', 'Vanishing stones', 'They come and go in a wave.', '<path d="M3 20h10v6H3zM36 20h9v6h-9z"/><path d="M15 20h8.500v6H15zM25.500 20H34v6h-8.500z" stroke-dasharray="1.500 2.800"/>' + ball(8, 15.6)],
  piano: ['z', 'Piano', 'The keys rise and fall on their own.', '<path d="M4 17h8v14H4zM12 13h8v18h-8zM20 10h8v21h-8zM28 14h8v17h-8zM36 18h8v13h-8z"/>' + ball(24, 5.6)],
  gears: ['A', 'Turning cogs', 'Ride round on the wheels of a clock.', '<circle cx="17" cy="20" r="9.500"/><circle cx="17" cy="20" r="2.500"/><path d="M17 7.500v3M17 29.500v3M4.500 20h3M26.500 20h3M8.200 11.200l2.100 2.100M23.700 26.700l2.100 2.100M25.800 11.200l-2.100 2.100M10.300 26.700l-2.100 2.100"/><circle cx="37" cy="11" r="5.500"/><path d="M37 3v2.500M37 16.500V19M29 11h2.500M42.500 11H45"/>' + ball(17, 13.4, 3)],
  shuttle: ['B', 'Ferry', 'A small bridge that comes and goes.', '<path d="M3 21h10v11H3M45 21H35v11h10M17 21h14v5H17zM18 14h-4M30 14h4M16 12l-2.500 2 2.500 2M32 12l2.500 2-2.500 2"/>' + ball(24, 16.6)],
  elevator: ['C', 'Lift', 'Wait for it, then up you go.', '<path d="M4 31h11M33 11h11M17 3v30M31 3v30M17 22h14v4H17zM24 13V6M21 8.500 24 5.500l3 3"/>' + ball(24, 17.8)],
  crumble: ['D', 'Crumbling shortcut', 'Quick and breaking, or long and safe.', '<path d="M3 14h9v6H3zM36 14h9v6h-9zM14 14h6v5h-6zM22 16l6-1 1 5-6 1zM31 21l4 2-2 4-4-2zM17 25l3 1-1 3-3-1zM25 28l3 .500-.500 2.500-3-.500z"/>' + ball(17, 9.8)],
  bumpers: ['E', 'Bumpers', 'Pinball, without the flippers.', '<circle cx="12" cy="11" r="6"/><circle cx="12" cy="11" r="2.500"/><circle cx="35" cy="12" r="6"/><circle cx="35" cy="12" r="2.500"/><circle cx="21" cy="28" r="5.500"/><circle cx="21" cy="28" r="2.200"/><path d="M29 20l3 2M27 23.500l3 2" />' + ball(36, 27)],
  clockhand: ['F', 'Sweeping hand', 'It goes round the dial. Mind it.', '<circle cx="24" cy="18" r="15"/><path d="M24 18 34 9M24 18l-7 6M24 5v2.500M24 28.500V31M11 18h2.500M34.500 18H37"/><circle cx="24" cy="18" r="1.800"/>' + ball(17, 12)],
  well: ['G', 'Small planet', 'It tugs at everything that rolls by.', '<circle cx="28" cy="15" r="8"/><path d="M20.500 18c-6 3-8 6-6 7 3 1.500 12-2 19-6.500s11-9 9-10.500c-1.200-1-4 0-7 1.500M3 32h42"/>' + ball(9, 28)],
  hoppers: ['H', 'Hoppers', 'They jump across your path.', '<path d="M4 32h40M27 18h10v9H27zM29 27l3 1.700-3 1.700M35 27l-3 1.700 3 1.700M30 21.500v1M34 21.500v1M29.500 12v-3M34.500 12v-3M32 13V8"/>' + ball(12, 28)],
  turnstile: ['I', 'Turning bridge', 'A quarter turn at a time.', '<path d="M3 14h7v8H3zM45 14h-7v8h7zM20 4h8v28h-8zM33 7a13 13 0 0 1 3 4M36.500 6.500 36 11l-4.500-.500M15 29a13 13 0 0 1-3-4M11.500 29.500 12 25l4.500.500"/>' + ball(24, 18)],
  stampers: ['J', 'Pile-drivers', 'Heavy, punctual, not sorry.', '<path d="M4 32h40M10 3v7M5.500 10h9v8h-9zM29 3v18M24.500 21h9v8h-9zM8 22v3M12 22v3"/>' + ball(19, 28)],
};
export const PIECES = Object.fromEntries(Object.entries(P).filter(([k]) => MOMENTS[k]).map(([id, [letter, name, line, art]]) => [id, { id, letter, name, line, art, kind: MOMENTS[id].kind }]));
export const BY_LETTER = new Map(Object.values(PIECES).map((p) => [p.letter, p.id]));
export const KINDS = { calm: 'Calm', flow: 'Flow', tense: 'Tense' };
// Worlds and lights by letter, under the same promise as the pieces.
export const ROOMS = [['a', 'workbench', 'Toy workbench'], ['b', 'clockwork', 'Clockwork'], ['c', 'porcelain', 'Porcelain'], ['d', 'papersky', 'Paper Sky'], ['e', 'sweetshop', 'Sweetshop'], ['f', 'starglass', 'Starglass']].map(([letter, id, name]) => ({ letter, id, name }));
export const LIGHTS = [['a', 'dawn', 'Dawn'], ['b', 'noon', 'Noon'], ['c', 'gold', 'Golden hour'], ['d', 'dusk', 'Dusk'], ['e', 'rose', 'Rose light'], ['f', 'night', 'Night'], ['g', 'storm', 'Storm light'], ['h', 'winter', 'Winter light'], ['i', 'ink', 'Ink light']].map(([letter, id, name]) => ({ letter, id, name }));
/** Finished examples to play or to pull apart. */
export const STARTERS = [
  { name: 'a small tumble', world: 'workbench', hour: 'gold', d: 1, p: ['stairs', 'garden', 'hairpin', 'domino', 'jump', 'bowl'] },
  { name: "the clockmaker's commute", world: 'clockwork', hour: 'dusk', d: 3, p: ['boost', 'gears', 'zigzag', 'pendulums', 'serpent', 'turnstile', 'clockhand', 'corkscrew'] },
  { name: 'thin ice, good china', world: 'porcelain', hour: 'winter', d: 2, p: ['ice', 'hairpin', 'piano', 'stairs', 'ice', 'switchback', 'funnel'] },
  { name: 'airmail', world: 'papersky', hour: 'dawn', d: 3, p: ['wind', 'catapult', 'washboard', 'crumble', 'tube', 'shuttle', 'jump', 'halfpipe'] },
  { name: 'too much sugar', world: 'sweetshop', hour: 'rose', d: 4, p: ['bumpers', 'boost', 'hoppers', 'trampoline', 'steelies', 'serpent', 'stampers', 'split', 'catapult'] },
  { name: 'the long way down', world: 'starglass', hour: 'night', d: 2, p: ['well', 'tube', 'bowl', 'halfpipe', 'blink', 'funnel', 'corkscrew'] },
];
