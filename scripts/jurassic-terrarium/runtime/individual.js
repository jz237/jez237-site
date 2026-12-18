// The same identities are reconstructed from generation and birth order on
// reload. Keep these choices separate from the stream that drives behaviour.
const palette = {
  // Warmth, value, phase, width of the display markings.
  stegosaurus: [
    [0.64, 1.02, 4.86, 0.25],
    [-0.93, 0.86, 2.12, 0.86],
  ],
  pteranodon: [
    [0.76, 0.98, 0.35, 0.32],
    [-0.8, 1.07, 2.21, 0.9],
  ],
};

export function markings(d, index, generation = 1) {
  const mark = d.skinU?.uMark.value;
  if (!mark) return;
  const id = d.sp.id;
  if (id === 'triceratops') {
    // Between generations the dominant colours drift gradually. The
    // siblings have different flank dapples and breaks in the frill band.
    const family = (generation - 1) * 1.32;
    const phase = (family + index * 2.094 + 0.47) % (Math.PI * 2);
    const warm = [0.16, -0.88, 0.82][index] + 0.17 * Math.sin(family);
    const shade = [1, 0.82, 1.09][index] + 0.05 * Math.sin(family);
    const band = [0.46, 0.81, 0.21][index] + 0.14 * Math.sin(family);
    mark.set(warm, shade, phase, band);
  } else if (palette[id]) {
    mark.fromArray(palette[id][index]);
  }
}

// Sibling identities differ in the last character only. Shifting the old
// integer seed by a few bits discarded that difference almost completely.
// Use distinct positions within a clutch, with smaller family variation.
export function calfProfile(d) {
  const age = (d.generation ?? 2) - 2;
  const index = d.cohort ?? 0;
  const family = Math.sin(age * 2.29);
  const role = (index + age + 3) % 3;
  const profiles = [
    ['Curious', 0.6, 0.89, 0.71, 1.01],
    ['Cautious', 0.4, 0.52, 0.86, 0.945],
    ['Playful', 0.69, 0.78, 0.88, 1.078],
  ];
  const [trait, bold, curious, social, pace] = profiles[role];
  return [trait, bold + 0.07 * family, curious - 0.045 * family, social + 0.055 * family, pace + 0.019 * family];
}
