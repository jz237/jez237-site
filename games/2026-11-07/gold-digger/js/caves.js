// The drawing office's own caves: short, hand-drawn, each about one idea. Drawn with strokes (build.js strokes()):
// "symbol x0 y0 x1 y1", x to the right, y UP. `par` is the foreman's time in seconds; build_check.mjs proves that every
// one of them can be finished. Three stars each: get out, take all the gold, beat the foreman.
export const CAVES = [
  { key: 'c1', name: 'HALF A DAY\'S WORK', about: 'Down two ladders and out. The rubble is in the way, the chest is not.', b: 0, w: 44, h: 20, s: [6, 13], e: [37, 3], par: 24, draw: `
    air 4 13 27 16; air 10 8 40 11; air 10 3 40 6; ladder 24 8 24 12; ladder 12 3 12 7
    soft 29 8 29 11; chest 37 8; gold 14 13; gold 16 13; gold 18 13; gold 33 8; gold 31 8; crate 26 13; crate 20 8; lamp 17 8; vein 9 9 9 10; bat 20 11
    gold 16 3; gold 19 3; gold 22 3; spikes 25 2 26 2; plank 25 5 26 5; crawler 31 3; lamp 21 3; gem 40 3; geode 28 3` },
  { key: 'c2', name: 'THE SPIKE MILL', about: 'Everything pointed is underneath you. Do not look, or do.', b: 2, w: 52, h: 20, s: [6, 11], e: [46, 6], par: 34, draw: `
    air 4 11 48 16; air 13 5 38 10; spikes 13 5 38 5; rock 17 4 18 9; rock 24 4 25 8; rock 31 4 32 9; plank 14 10 15 10; plank 21 9; plank 28 9; rope 28 11 28 16; plank 35 9; air 39 6 48 10; rock 39 5 40 8; rock 41 5 48 5
    gold 14 11; gold 15 11; gold 17 10; gold 18 10; gem 21 10; gold 24 9; gold 25 9; gem 28 13; gold 31 10; gold 32 10; gold 35 10; chest 40 9; heart 9 11; lamp 43 6; stalac 21 16; stalac 35 16; bat 44 16; gold 43 6; gold 48 6` },
  { key: 'c3', name: 'POWDER ROOM', about: 'Five boulders, four kegs, three sticks. The bill adds up if you let it.', b: 1, w: 52, h: 18, s: [6, 9], e: [46, 3], par: 34, draw: `
    air 4 9 20 13; hard 13 9 13 13; keg 11 9; dyn 9 9; air 17 3 20 8; ladder 19 3 19 9; air 17 3 48 6; hard 24 3 24 6; keg 22 3; gold 15 9; gold 16 9; gold 27 3; gold 28 3
    hard 31 3 31 6; keg 29 3; gem 33 3; gold 34 3; air 34 9 46 13; ladder 36 3 36 9; chest 45 9; hard 41 9 41 13; keg 39 9; dyn 38 9; hard 39 3 39 6; gold 41 3; gold 42 3; lamp 21 3; bounce 34 9; lamp 37 9; critter`.replace('; critter', '') },
  { key: 'c4', name: 'THE KEY IS WET', about: 'Someone dropped the key in the pool. Something found it.', b: 3, w: 52, h: 22, s: [6, 12], e: [46, 12], par: 26, draw: `
    air 4 12 48 17; rock 33 15 33 17; door 33 12 33 14; water 15 5 30 11; rock 21 5 21 8; rock 25 8 25 11; ladder 15 6 15 11; ladder 30 6 30 11; key 28 5; eel 23 7; eel 18 9
    plank 20 14 25 14; ladder 19 12 19 14; gold 18 5; gold 19 5; gem 23 5; gold 21 15; gold 22 15; gold 23 15; gold 24 15; chest 41 12; gold 36 12; gold 38 12; lamp 12 12; lamp 35 12; bat 28 17; camp 9 12` },
  { key: 'c5', name: 'BEETLE BREAD', about: 'They were here first. There are more of them, too.', b: 1, w: 48, h: 26, s: [6, 19], e: [42, 3], par: 30, draw: `
    air 4 19 30 22; air 8 13 44 17; air 4 8 40 11; air 10 3 44 6; ladder 28 13 28 18; ladder 10 8 10 12; ladder 38 3 38 7; crawler 16 19; crawler 22 19; crawler 18 13; crawler 24 13; crawler 34 13; crawler 16 8; crawler 24 8; crawler 32 8; crawler 20 3; crawler 28 3
    bounce 41 13; plank 42 16 44 16; chest 43 17; gold 13 19; gold 19 19; gold 25 19; gold 22 13; gold 30 13; gold 15 13; gold 13 8; gold 20 8; gold 28 8; gold 36 8; gem 12 3; gold 16 3; gold 24 3; tnt 27 13; tnt 27 8; flare 11 19; heart 6 8; lamp 24 19; lamp 21 13; lamp 22 8; lamp 34 3` },
  { key: 'c6', name: 'HOT FOOT', about: 'The floor is lava. Really. It has a permit.', b: 4, w: 56, h: 20, s: [6, 10], e: [50, 8], par: 24, draw: `
    air 4 10 52 16; lava 12 5 44 7; air 12 8 44 9; air 46 8 52 9; rock 45 5 45 8; crumble 13 9 14 9; crumble 17 9 18 9; rock 21 5 23 9; crumble 26 9 27 9; crumble 30 9; crumble 33 9 34 9; rock 37 5 39 9; crumble 42 9 43 9
    gold 13 10; gold 14 10; gold 17 10; gold 18 10; chest 22 10; gold 26 10; gold 27 10; gem 30 11; gold 33 10; gold 34 10; gold 42 10; gold 43 10; lamp 9 10; lamp 48 8; geyser 38 10; bat 24 16; bat 40 16; feather 10 10` },
  { key: 'c7', name: 'THE CHIMNEY', about: 'The lift is up there. No, further up.', b: 2, w: 36, h: 44, s: [4, 3], e: [30, 34], par: 36, draw: `
    air 6 3 26 9; bounce 12 3; ladder 14 3 14 7; plank 15 7 18 7; ladder 19 7 19 9; plank 20 9 26 9; air 8 10 26 14; ladder 25 10 25 17; rock 8 12 23 12; rock 8 15 24 16; rock 26 15 26 16; air 8 17 26 21; ladder 9 17 9 24; rock 11 22 26 23; air 8 22 10 29; air 11 24 26 29; crumble 14 25 15 25; plank 17 26 25 26; ladder 26 26 26 33; rock 8 30 25 33; air 8 34 28 38
    gold 8 3; gold 10 3; gold 16 8; gold 17 8; gem 22 10; gold 13 17; gold 17 17; gem 26 17; gold 14 26; gold 15 26; gem 19 27; gold 24 27; gold 11 24; chest 9 34; gold 14 34; gold 17 34; lamp 19 17; lamp 12 24; camp 22 17; bat 18 21; bat 13 29; spider 17 38; crawler 15 17; heart 9 13` },
  { key: 'c8', name: 'THE DEEP END', about: 'The office could not agree on what to put in. So: all of it.', b: 4, w: 68, h: 40, s: [7, 31], e: [60, 3], par: 38, draw: `
    air 4 31 30 36; crawler 20 31; plank 22 33 25 33; chest 24 34; bat 18 36; gold 11 31; gold 18 31; gold 27 31
    air 22 23 62 28; ladder 29 23 29 30; rock 34 19 44 22; water 35 20 43 22; ladder 35 20 35 22; ladder 43 20 43 22; eel 39 21; key 39 20; gold 37 20; gold 41 20; gem 24 23; gold 32 23; gold 47 23; gold 49 23; geyser 52 23; stalac 48 28;  lamp 31 23; lamp 57 23; camp 56 23; tnt 50 23
    air 8 13 62 18; hard 53 13 53 17; keg 55 13; dyn 57 13; rock 33 13 48 13; lava 34 13 47 13; rock 33 12 48 12; plank 36 14 37 14; crumble 40 14 41 14; plank 44 14 45 14; gem 40 15; gold 36 15; gold 45 15; gold 51 13; crawler 24 13; rat 20 13; spider 27 18; soft 16 13 16 18; chest 10 13;  lamp 30 13; heart 14 13
    air 8 3 64 9; ladder 62 3 62 22; ladder 12 3 12 12; door 30 3 30 9; spikes 36 3 39 3; plank 36 4 39 4; gold 37 5; gold 38 5; bounce 34 3; gold 18 3; gold 21 3; gold 24 3; crawler 22 3; bat 26 9; chest 46 3; bat 50 9; gold 50 3; gold 53 3; stalac 43 9; lamp 14 3; lamp 48 3; vein 65 4 65 6` },
];
