// The body of the instrument, as meshes laid over the volume so that every edge is an edge. What each of them looks like is in the files beside this one:
//   string-edge.js the crack, the measure for the rest · string-body-bridge.js bridge, tailpiece, fingerboard · string-body-scroll.js pegbox, pegs, scroll, neck · string-body-edges.js rims, bass bar, sound post · string-body-bow.js the fallen bow · string-body-hit.js what the wood does when it is struck · string-body-wood.js their paint
// Bounds: crack x -62..-42 z 118..238 y -10..8 · bridge x -44..44 y -3..91 z 64..76 · tailpiece x -29..29 y 0..52 z 150..274 · pegs, neck and scroll x -62..62 y -18..64 z -324..-126 · rims the whole outline · bow x 170..238 z -250..190
import { M, put, wood, Cut, ringsOf, counted } from './string-kit.js'; import { edge, strands } from './string-edge.js'; import * as BR from './string-body-bridge.js'; import * as SC from './string-body-scroll.js'; import * as ED from './string-body-edges.js'; import * as BW from './string-body-bow.js'; import { paint, hair } from './string-body-wood.js'; import { answers } from './string-body-hit.js';
const low = K => K.gfx.quality === 'low';
const split = (cut, L0) => { for (const r of ringsOf(M.crack, [-66, 116, -38, 242], .5, L0 ? 4.2 : 1.12)) { const L = edge(cut, r, { air: -1, thick: M.THICK, torn: 1, line: 2.1, seed: 3 }); strands(cut, L, 9); } };
export const crack = counted('string-body crack', [1, 12000], K => { if (low(K)) return {}; /* there it is one piece with the rims */ const cut = new Cut(); split(cut, false); put(K, cut.build(), wood(K), { keep: true }); return {}; });
export const bridge = counted('string-body bridge, neck, tail', [6, 18800], K => {
  const L = low(K), still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, one = (mat, f) => { const c = new Cut(); f(c); return put(K, c.build(), mat, { keep: true }); }, P = paint(K);
  one(P, c => { BR.bridge(c, L ? .42 : 1); BR.tailpiece(c, L ? .5 : 1); BR.gut(c, L ? .5 : 1); BR.board(c); if (L) { ED.belly(c); BW.stick(c, .5); } }); /* where every draw counts, all of one paint is one piece */
  one(wood(K), c => { ED.rim(c, L ? 16 : 6.6); ED.holes(c, L ? 7 : 3); if (L) split(c, true); });
  if (!L) { one(P, c => ED.belly(c)); one(P, c => BW.stick(c, .8)); }
  if (!L) one(hair(K, still), c => BW.curtain(c, 50));
  return answers(K, L ? 12 : 28);
});
// the place of the third chime, and of the way home
export const pegs = counted('string-body pegs, scroll, neck', [1, 16000], K => { const f = low(K) ? .5 : .9, c = new Cut(); SC.box(c); SC.scroll(c, f); SC.pegs(c, f); SC.neck(c, SC.WINDOWS, ringsOf); put(K, c.build(), paint(K), { keep: true }); return {}; });
