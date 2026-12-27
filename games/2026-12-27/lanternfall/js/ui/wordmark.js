// The wordmark: eleven letters drawn as single strokes. The stem of the T runs on down as the cord the lantern hangs from.
const GLYPH = {
  L: [44, 'M0 0V100H44'], A: [68, 'M0 100L34 0L68 100'], N: [60, 'M0 100V0L60 100V0'], T: [60, 'M0 0H60M30 0V100'],
  E: [44, 'M44 0H0V100H44M0 49H35'], R: [52, 'M0 100V0H24A27 27 0 0 1 24 54H0M22 54L52 100'], F: [44, 'M44 0H0V100M0 49H35']
};
const GAP = 25, PAD = 26;
let x = PAD, stem = 0; const parts = [];
[...'LANTERNFALL'].forEach((c, i) => {
  const [w, d] = GLYPH[c], kern = { 0: -14, 1: -4, 7: -20, 8: -4 }[i] || 0; if (c === 'T') stem = x + 30;
  // A small flame hangs in each A where its crossbar would be
  const fl = c === 'A' ? `<path class="wm-flame" d="M34 58c7 8 6 17 0 22.500-6-5.500-7-14.500 0-22.500z"/>` : '';
  parts.push([`<g transform="translate(${x} ${PAD})" style="--i:${i}">`, `<path pathLength="1" d="${d}"/>`, fl, '</g>']); x += w + GAP + kern;
});
const W = x - GAP + PAD, H = 100 + PAD * 2;
export const STEM = stem / W; // where the T's stem stands, 0..1 across the mark
export const wordmark = () => { const draw = f => parts.map(p => p[0] + p[1] + (f ? p[2] : '') + p[3]).join(''); return `<svg class="wordmark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lanternfall"><g class="wm-halo">${draw(0)}</g><g class="wm-line">${draw(1)}</g></svg>`; };
