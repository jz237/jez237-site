// d16 prototype: only the caves are rooms with a character. The open country has none, its air comes from the land's own numbers
export default { rooms: {
  c: { name: 'Under the Plain', look: { rockA: [.045, .050, .085], rockB: [.20, .21, .30], rockC: [.10, .16, .24], glow: [.30, .72, 1], glow2: [1, .62, .22], vein: .8, own: 0 }, air: { fog: [.030, .048, .085], fogDensity: .0044, amb: [.006, .008, .014], exposure: 1.1 } },
  w2: { look: { rockA: [.05, .045, .06], rockB: [.22, .19, .24], glow: [1, .60, .22], glow2: [.4, .6, 1], vein: .5, own: 0 }, air: { fog: [.055, .040, .036], fogDensity: .0042, amb: [.008, .006, .006] } } } };
