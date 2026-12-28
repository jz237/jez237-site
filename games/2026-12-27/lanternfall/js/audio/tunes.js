// The written part of the score. Pitches are scale steps counted from the root (7 = one octave up), so a line keeps its shape in any mode.
// The game's motif is a wedge, a lamp opening in the dark: each pair of notes steps further apart than the last. Closed again (backwards), it is the music of the fall.
export const MOTIF = [2, 3, 1, 4, 0, 6, 5, 4];
const LYD = [0, 2, 4, 6, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], PHR = [0, 1, 3, 5, 7, 8, 10], MXB6 = [0, 2, 4, 5, 7, 8, 10], DOR4 = [0, 2, 3, 6, 7, 9, 10], ACO = [0, 2, 4, 6, 7, 9, 10], HMAJ = [0, 2, 4, 5, 7, 8, 11], AEO = [0, 2, 3, 5, 7, 8, 10];
// bar: units in a bar · groups: how the units lean (the light pulses on each group) · sub: steps in a unit · each chord lasts two bars
// chords: b bass step, t tones · lines: the three chimes' voices, one [step, units] list per chord · rhythm: the motif's note lengths in units
// drums: three tiers, X loud x soft · ost: chord-tone numbers for the running figure · tick: this hollow's small percussion
// Only the deep hollows have these. theme: a melody of the place, told in turn with the motif (span: its note lengths) · beat: a pulse every so many units, against the lean of the bar · clock: what ticks on that pulse · walk: slow bass, [steps from the chord's bass, units] · run: a figure over two bars, chord tones counted upward · rain: chance per step of a high drop · tremor: electric fifths under each chord · mix: levels of its own · deep: instruments and echo are made only when such a hollow is entered
export const TUNES = {
  title: { root: 57, scale: DOR, bpm: 58, bar: 4, groups: [2, 2], sub: 4, chords: [{ b: 0, t: [0, 2, 4, 8] }, { b: -1, t: [-1, 1, 3, 8] }, { b: -4, t: [0, 3, 5, 9] }, { b: -3, t: [-1, 1, 4, 6] }],
    lines: [[[[2, 8]], [[1, 8]], [[0, 5], [2, 3]], [[1, 5], [-1, 3]]], [[[4, 8]], [[3, 8]], [[5, 8]], [[4, 4], [6, 4]]], [[[7, 3], [8, 1], [9, 4]], [[8, 8]], [[10, 4], [9, 1], [7, 3]], [[8, 8]]]],
    rhythm: [1.5, .5, 1.5, .5, 1, 1.5, .5, 3], bells: 'bell', arp: '0..2..1...3.....', tick: 'tickglass', drums: { low: ['X...............', 'X.......x.......', 'X.....x.X.......'], mid: ['................', '..........o.....', '..........o...o.'] }, ost: ['0...2...1...2...', '0.2.1.2.0.2.1.2.', '0.2.1.2.3.2.1.2.'], wide: .5 },
  geode: { root: 50, scale: LYD, bpm: 74, bar: 4, groups: [1, 1, 1, 1], sub: 4, chords: [{ b: 0, t: [0, 2, 4, 8] }, { b: 0, t: [1, 3, 5, 8] }, { b: -2, t: [0, 2, 5, 9] }, { b: -5, t: [1, 2, 4, 6] }],
    lines: [[[[2, 6], [3, 2]], [[3, 5], [1, 3]], [[2, 4], [0, 4]], [[1, 4], [2, 4]]], [[[4, 8]], [[5, 8]], [[4, 4], [5, 4]], [[6, 4], [4, 4]]], [[[9, 3], [8, 1], [11, 4]], [[10, 6], [8, 2]], [[9, 4], [7, 4]], [[8, 8]]]],
    rhythm: [1.5, .5, 1.5, .5, 1, 1.5, .5, 3], bells: 'bell', arp: '0.2.3.1.0.3.2.1.', tick: 'tickglass', drums: { low: ['X.......x.......', 'X.....x.X..x....', 'X..x..x.X..xx.x.'], mid: ['............o...', '....o.......o.o.', '..o.o..o..o.o.oo'] }, ost: ['0...2...0...3...', '0.2.0.3.0.2.1.3.', '0020302001203023'], wide: .6 },
  nave: { root: 55, scale: DOR, bpm: 66, bar: 3, groups: [1, 1, 1], sub: 4, chords: [{ b: 0, t: [0, 2, 4, 8] }, { b: -1, t: [-1, 1, 3, 8] }, { b: -4, t: [0, 3, 5, 7] }, { b: -3, t: [1, 4, 6, 8] }],
    lines: [[[[2, 6]], [[1, 4], [3, 2]], [[2, 3], [0, 3]], [[1, 4], [-1, 2]]], [[[4, 4], [5, 2]], [[3, 6]], [[5, 6]], [[4, 3], [6, 3]]], [[[7, 3], [8, 1], [9, 2]], [[8, 4], [6, 2]], [[10, 3], [9, 1], [7, 2]], [[8, 6]]]],
    rhythm: [1, .5, 1, .5, 1, 1.5, .5, 3], bells: 'tower', arp: '0.....2...1.', tick: 'tickdrop', drums: { low: ['X.....x.....', 'X...x.X...x.', 'X..xx.X.x.xx'], mid: ['............', '....o.....o.', '..o.o..oo.oo'] }, ost: ['0...1...2...', '0.1.2.0.1.3.', '012031012033'], wide: .7 },
  kiln: { root: 52, scale: PHR, bpm: 104, unit: .5, bar: 7, groups: [2, 2, 3], sub: 2, chords: [{ b: 0, t: [0, 4, 7, 9] }, { b: 0, t: [1, 3, 5, 8] }, { b: -2, t: [0, 2, 5, 7] }, { b: -1, t: [-1, 1, 3, 6] }],
    lines: [[[[0, 8], [2, 6]], [[1, 14]], [[2, 8], [0, 6]], [[1, 14]]], [[[4, 14]], [[5, 8], [3, 6]], [[4, 14]], [[3, 8], [6, 6]]], [[[7, 4], [9, 4], [8, 6]], [[8, 8], [10, 6]], [[9, 8], [7, 6]], [[8, 8], [6, 6]]]],
    rhythm: [3, 1, 2, 1, 2, 3, 2, 6], bells: 'tower', arp: '0...2...1.....', tick: 'tickanvil', drums: { low: ['X.......X.....', 'X...X...X..x..', 'X.x.X.x.X.xXx.'], mid: ['..............', '......o.....o.', '..o..oo.o.oooo'] }, ost: ['0...0...0..1..', '0.0.1.0.0.02..', '00020010002130'], wide: .4 },
  rime: { root: 57, scale: MXB6, bpm: 56, bar: 4, groups: [2, 2], sub: 4, chords: [{ b: 0, t: [0, 2, 4, 8] }, { b: -4, t: [0, 3, 5, 7] }, { b: -1, t: [-1, 1, 3, 6] }, { b: -2, t: [0, 3, 5, 10] }],
    lines: [[[[2, 8]], [[3, 8]], [[1, 8]], [[0, 8]]], [[[4, 8]], [[5, 8]], [[3, 4], [6, 4]], [[5, 4], [3, 4]]], [[[8, 2], [9, 6]], [[10, 4], [7, 4]], [[8, 6], [10, 2]], [[7, 5], [9, 3]]]],
    rhythm: [1.5, .5, 1.5, .5, 2, 1, 1, 4], bells: 'bell', arp: '3.......1..2....', tick: 'tickice', drums: { low: ['X...............', 'X.....x...x.....', 'X..x..X...X.x..x'], mid: ['................', '....o......o....', '..o..o.oo..o.ooo'] }, ost: ['0.......2.......', '0.3.2.1.0.3.2.1.', '0321032103210213'], wide: .8 },
  heart: { root: 48, scale: DOR4, bpm: 84, bar: 5, groups: [3, 2], sub: 4, chords: [{ b: 0, t: [0, 2, 4, 9] }, { b: 0, t: [1, 3, 5, 8] }, { b: -5, t: [2, 4, 6, 9] }, { b: -6, t: [1, 3, 5, 7] }],
    lines: [[[[0, 6], [2, 4]], [[1, 10]], [[2, 6], [0, 4]], [[1, 10]]], [[[4, 10]], [[5, 6], [3, 4]], [[4, 6], [6, 4]], [[5, 10]]], [[[7, 4], [8, 2], [9, 4]], [[8, 6], [10, 4]], [[11, 6], [9, 4]], [[10, 6], [8, 4]]]],
    rhythm: [2, 1, 1.5, .5, 1, 2, 1, 4], bells: 'tower', arp: '0...2.....3...1.....', tick: 'tickwire', drums: { low: ['X...........X.......', 'X.....x.....X...x...', 'X..x..X..x..X.x.X.xx'], mid: ['....................', '....o.........o.....', '..o.o...o.oo..o..ooo'] }, ost: ['0.......2...1.......', '0.2.1.2.0.2.3.2.1.2.', '00203020103020312023'], wide: .6 },
  // A clock in seven: the phrase leans 3 2 2 while the pendulum swings evenly beneath it, seven swings to every two bars. Gears and the warden move on the pendulum
  orrery: { deep: 1, root: 53, scale: ACO, bpm: 96, unit: .5, bar: 7, groups: [3, 2, 2], sub: 2, beat: 2, clock: 'tickgear', chords: [{ b: 0, t: [0, 2, 4, 8] }, { b: -6, t: [1, 3, 5, 7] }, { b: -2, t: [0, 2, 5, 8] }, { b: -3, t: [1, 4, 6, 9] }],
    lines: [[[[0, 7], [2, 7]], [[1, 7], [3, 7]], [[2, 10], [0, 4]], [[1, 14]]], [[[4, 14]], [[5, 10], [3, 4]], [[5, 7], [4, 7]], [[4, 7], [6, 7]]], [[[7, 3], [8, 2], [9, 9]], [[8, 7], [10, 7]], [[9, 3], [8, 2], [7, 9]], [[8, 5], [9, 9]]]],
    rhythm: [3, 2, 2, 3, 2, 2, 3, 9], theme: [0, 2, 6, 5, 4, 2, 3, 1], span: [3, 2, 2, 3, 2, 2, 7, 7], walk: [[0, 10], [4, 4]], bells: 'tower', arp: '0.2.1.3...2.1.', tick: 'tickgear', drums: { low: ['X.............', 'X.....x...x...', 'X...x.X...X.x.'], mid: ['..............', '..........o...', '..o...oo..o.oo'] }, ost: ['0.....1...2...', '0...2.1.0.3.2.', '02.10.03.20.13'], wide: .5,
    mix: { explore: { tick: [.42, .7], pulse: [.22, .75] }, combat: { tick: [.7, .95] } } },
  // A lullaby in six: a run of notes climbs one bar and falls the next, and drops of bell fall through it
  garden: { deep: 1, root: 56, scale: HMAJ, bpm: 90, unit: .5, bar: 6, groups: [3, 3], sub: 2, chords: [{ b: 0, t: [0, 2, 4, 8] }, { b: -5, t: [2, 4, 6, 8] }, { b: -4, t: [0, 3, 5, 8] }, { b: -3, t: [-1, 1, 4, 8] }],
    lines: [[[[0, 6], [2, 6]], [[4, 6], [2, 6]], [[3, 6], [0, 6]], [[1, 9], [-1, 3]]], [[[4, 9], [5, 3]], [[6, 6], [4, 6]], [[5, 6], [3, 6]], [[4, 12]]], [[[7, 2], [8, 1], [9, 9]], [[11, 6], [9, 6]], [[10, 3], [8, 3], [7, 6]], [[8, 3], [6, 9]]]],
    rhythm: [2, 1, 2, 1, 3, 2, 1, 6], theme: [0, 1, 2, 4, 5, 4, 2, 1], span: [1, 1, 1, 3, 1, 1, 1, 6], run: '0.1.2.3.4.5.6.5.4.3.2.1.', rain: .13, bells: 'bell', arp: '..3..1..2..0', tick: 'tickdrop', drums: { low: ['X...........', 'X.....x..x..', 'X..x..X..xX.'], mid: ['............', '......o...o.', '...o..o.oo.o'] }, ost: ['0.....2.....', '0..1..2..1..', '0.12.30.21.3'], wide: .8 },
  // Bare fifths standing far apart, and the current shivering between them
  shatter: { deep: 1, root: 49, scale: AEO, bpm: 100, unit: .5, bar: 8, groups: [3, 3, 2], sub: 2, chords: [{ b: 0, t: [0, 4, 8, 11] }, { b: -2, t: [-2, 2, 6, 9] }, { b: -4, t: [-4, 0, 4, 7] }, { b: -3, t: [-3, 1, 4, 8] }],
    lines: [[[[0, 16]], [[2, 10], [-1, 6]], [[3, 10], [0, 6]], [[1, 16]]], [[[4, 11], [8, 5]], [[6, 8], [5, 8]], [[4, 8], [7, 8]], [[4, 11], [5, 5]]], [[[11, 3], [7, 13]], [[9, 3], [12, 13]], [[11, 8], [7, 8]], [[8, 11], [11, 5]]]],
    rhythm: [3, 3, 2, 3, 3, 2, 4, 8], theme: [0, 4, 1, 5, 2, 7, 6, 4], span: [3, 5, 3, 5, 3, 3, 2, 8], tremor: 1, bells: 'bell', arp: '0.....2.....1...', tick: 'tickspark', drums: { low: ['X...............', 'X.....x.....x...', 'X..x..X.X..x..X.'], mid: ['................', '............o...', '....o..o....o.oo'] }, ost: ['0...........2...', '0..0..0.2..1..2.', '0020010020030020'], wide: .9 }
};
// How loud each layer is, by mode, at intensity 0 and at intensity 1
export const MIX = {
  title:   { drone: [.8, .8], pad: [.8, .8], bells: [.55, .6], lead: [1, 1], glass: [.8, .8], pulse: [0, .2], drums: [0, .2], tick: [.15, .3], horn: [0, 0], shimmer: [.9, .9], chimes: [.75, .75] },
  explore: { drone: [.95, .9], pad: [.55, .7], bells: [.6, .5], lead: [.75, .7], glass: [.6, .4], pulse: [0, .7], drums: [0, .7], tick: [.12, .6], horn: [0, .15], shimmer: [.8, .45], chimes: [1, 1] },
  combat:  { drone: [.8, .8], pad: [.5, .5], bells: [.35, .35], lead: [.35, .5], glass: [0, 0], pulse: [1, 1.3], drums: [.85, 1.25], tick: [.55, .9], horn: [0, .75], shimmer: [.2, .1], chimes: [.9, .95] },
  warden:  { drone: [.9, .9], pad: [.5, .6], bells: [.3, .4], lead: [.7, .8], glass: [0, 0], pulse: [.95, 1], drums: [.95, 1.05], tick: [.7, 1], horn: [.8, 1], shimmer: [.1, 0], chimes: [1, 1.05] },
  fall:    { drone: [.9, 1], pad: [.5, .6], bells: [.7, .8], lead: [.9, 1], glass: [0, 0], pulse: [1, 1.1], drums: [.9, 1.1], tick: [.9, 1.1], horn: [.55, .9], shimmer: [0, 0], chimes: [1, 1.1] },
  victory: { drone: [.8, .8], pad: [.9, .9], bells: [.8, .8], lead: [1, 1], glass: [.8, .8], pulse: [0, 0], drums: [0, 0], tick: [.2, .2], horn: [.25, .25], shimmer: [1, 1], chimes: [1.1, 1.1] },
  silence: {}
};
export const LAYERS = { drone: .15, pad: .5, bells: .55, lead: .6, glass: .75, pulse: .10, drums: .22, tick: .4, horn: .35, shimmer: .4, chimes: .55 }; // reverb send of each
// Balance of the layers against each other
export const TRIM = { drone: .65, pad: 1.5, bells: 4, lead: 2.8, glass: 4.2, pulse: 1.05, drums: .55, tick: 2.6, horn: 1.1, shimmer: 1.9, chimes: 1.6 };
export const PACE = { title: 1, explore: 1, combat: 1.08, warden: 1.12, fall: 1.26, victory: .86, silence: 1 };
