// The body of the Nocturne: a moth as large as a hill, folded from printed pages. This file answers every call; what she is made of is in warden-nocturne-body-paper.js (wings, loose sheets), -figure.js (body, collar, legs, feelers, lantern) and -air.js (five lines, light in the fold, print on the dunes).
//
// HOW TO USE HER (the mind, B8, and the ride home, B4, work against this list)
//   const B = createBody(kit)      once, in build(). Never null
//   B.load(level) · B.show(on) · B.update(dt) in every step, AFTER pos and quat are set · B.reset() between levels (takes everything away that lies about)
//   B.pos  Vector3, the middle of her breast, where the wings meet · B.quat  +z is her nose, +y her back · B.aim(dir, bank = 0, dt = 0, rate = 1.6) turns the quat toward dir (dt 0: at once), bank in radians
//   Whoever flies her moves pos and quat. Only hill and rise set them by themselves (they know the place); after rise she stands at B.pos and the mind goes on from there.
//   B.pose(name, opts) -> seconds until the pose is reached. May be called at any moment, everything goes over with weight. Calling the running pose again does nothing. B.is = the name, B.t = seconds in it
//
//   POSES (seconds in the level's own clock)
//   name      reached  what one sees                                                                       lantern
//   hill      0        asleep: she IS the paper hill at M.HILL, breathes 1.5 m once in 7 s. Hides B2's     hidden
//                      sheets and lays her own in their place: the two look alike, but call it while nobody
//                      stares at it (the shadows sweep after the third chime). She pushes the ship off herself
//   rise      5        0 shiver, the rock under the sheets goes · .5 pages slide, seams glow · 1.1 the roof goes down and out · 2.4 stands  tucked
//                      up on six quills, wings shut over her back, 60 m high · 3.7 opens · 4.3 first beat
//                      (B.on 'beat'), dust. Then goes over into fly by itself
//   fly       .9       beats, one in 2.4 s; opts.quick 1 in the sun (1.7 s), 0 calm                       tucked
//   slack     1.4      over a shade: wings hang, pages droop like wet washing, body hangs down            BARE (out on its cord)
//   dip       1.6      preview: the wing opts.side (1 is +x, the left of whoever looks along her nose, -1 the right) goes down and limp, then comes back   tucked
//                      by itself, 3.4 s in all
//   lines     1.4      feelers stretched forward, they draw; goes back to fly by itself after 2.6          tucked
//   turn      1.6      turning the page: wings go up and stay, 1.6 s; THEN one beat (B.on 'beat' at 1.6),   tucked
//                      back in fly at 3.0
//   fold      1.5      into the dart, four folds at 0 .55 .95 1.25, each sharper; one white edge at the end shut in
//   dart      0        the dart as it flies: 60 m long, 26 wide; pos is its middle, nose 28 m before it     shut in
//   stuck     .25      nose in the wood, trembles and comes to rest, lantern out at the keel               BARE
//   unfold    1.3      from dart or stuck back to fly                                                     tucked
//   book      1.8      she rears up, wings stand left and right of whoever is before her nose, printed      tucked, in view
//                      walls 50 m long, a line of light in the fold. Stays until clap
//   clap      .30      shut (B.on 'clap' at .30), then opens into fly by itself after 1.4
//   settle    2.0      at a light: opts.at (Vector3) is what she holds and reads by. Legs go to it, wings   BARE
//   read      1.4      come round it like a book held open; read turns a page now and then
//   sink      3.0      the end: folds softly, legs come down. The mind lets pos sink to B.stand above ground tucked
//   offer     1.6      holds the lantern out before her on two quills, 21 m before her breast              OFFERED
//   gangway   2.2      on the ground, one wing (opts.side, 1) laid down as a ramp, back low                tucked, lit
//   carry     1.6      flies with the ship behind her collar: long low beats of 3.4 s, back quite still.    lit
//                      B.lean(-1..1) dips that wing tip to whatever is there
//
//   What she tells: B.lantern { pos, r 2.7, bare 0..1, lit 0..1 }  (hit it at pos; x2 when bare > .6) · B.tip(side, out) wing tip · B.feeler(side, out) its end · B.fold(a, b) both ends of the line in the fold
//     B.nose(out) · B.seat('wing' | 'back', out, quat?) where the ship sits: on the gangway (metres above the paper) or behind the collar · B.stand 14.5: pos above the ground when her feet are on it · B.paper(p) metres to her paper, roughly, > 0 outside
//   What she does besides: B.light(k, seconds = 3) her lantern burns: gold through the paper, print on the dunes · B.shiver(k 0..1) a hit · B.shed(n, from?) loose sheets fly · B.shade(on) her four shades through G.open.wing, in every update
//     B.solid(pos, r, vel) pushes a ball out of her breast and belly (of the whole hill while she sleeps); push it into G.colliders in load
//     B.on(name, f) 'beat' {side 0} 'clap' {} 'fold' {i 0..3} 'stood' {} 'step' {} (a pair of feet comes down: three times in rise, twice in sink): the moment itself, for sound, wind and harm. Sounds and harm are the mind's
//   Five lines: B.staff.start({ from, dir, side?, gap: 7, len: 120, tell: 1.4, speed: 40, step: 14, color? }): five parallel lines grow out of her feelers in `tell` seconds, then notes run along them, till all have passed. side: the way the lines lie beside one another (Vector3).
//     B.staff.hit(p, r) true where a note is · B.staff.on · B.staff.t · B.staff.clear()
export { createBody } from './warden-nocturne-body-moth.js';
