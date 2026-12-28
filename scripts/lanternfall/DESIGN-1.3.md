# LANTERNFALL 1.3: hollows IX and X, and the ending

Drafts of the two maps (graph, palette, cast) come first in `js/world/levels-deep.js`; this says what the places are. Every room keeps the rule of 1.2: you could
name it from one picture, and nothing below repeats an idea, a silhouette or a colour scheme from hollows I to VIII. All original designs and names.

## IX  THE MIRROR STAIR (id `stair`, warden `other`, twist `dark`)
*Go down far enough and the way down starts to look like you.* Black glass, plaster white, violet, and one warm light: yours.

| Room | What it is |
|---|---|
| start | **The Dressing Table.** A vanity mirror 40 m high with a ring of round bulbs, half of them dead. Its glass is broken out, and the hole is the way in. Comb, scent bottle, a drawer pulled open. |
| land1 | **The Wrong Stairs.** White plaster stairs on floor, walls and ceiling, each lit as if its own way were down; small doors, some with light under them. |
| a | **The Long Game.** Chessmen as tall as houses on a tiled floor, the same game hanging from the ceiling; one move happens each time a bell sounds. |
| shaft | **The Reading Well.** Shelves winding down 140 m, ladders on rails, loose pages falling past you for ever. |
| b | **The Faces.** A wall of porcelain masks, each as big as the ship. They turn to look at you. Crimson behind the eyes. |
| c | **The Inkwell.** Paper-white walls, great drops of ink hanging still. Handwriting follows you along the wall as you fly. |
| w1 | **The Kaleidoscope.** Three mirrors in a prism, coloured glass tumbling at the far end. The only loud colour in the hollow. |
| land2 | **The Weighing.** Scales on a chain: a feather in one pan; the other sinks if you hover over it. |
| cache / cache2 | **The Music Box** (lid open, dancer turning) / **The Button Drawer** (buttons, thimble, reels of thread). |
| warden | **The Empty Frames.** A ring of gilt picture frames taller than the ship. All show the room. One does not show you. |
| exit | **The Paper Lanterns.** Black water like a mirror, a few hundred paper lights rising from it: warm at last. |

- **Tunnels:** mirrored in a long axis, a seam of light along the join. **Wells:** candle in a dark lantern. **Chimes:** tuning forks in pairs, one real, one only in the floor. **Gate:** a folding mirror.
- **Twist, the long dark.** The light goes out of the walls round you in slow tides. What you light stays lit for a time: shots, lamps and bursts all leave light behind. *Watchers*, porcelain
  figures, stand still while they are seen and come nearer when they are not. They cannot strike in light. Never pitch black on the way on, and always readable on a phone in daylight.
- **New objective `twin`, "Sundered chime".** Two bells must ring in the same moment, too far apart for one ship. Shoot the plate: your next eight seconds are remembered, then a ghost of
  you flies and fires them again while you strike the other bell.
- **Warden, THE OTHER LANTERN.** Your own ship in silver and violet, with your weapons. *Reflection:* it does what you do, on the other side of the room; it is open to you only from an angle its mirror does
  not cover. *Duel:* it steps from frame to frame, using the last weapon you used; break a frame and it has one place fewer. *Broken:* seven of it, and only one casts warm light. It never dies: it bows, and hands its lamp over.

## X  THE FIRST BELL (id `firstbell`, warden `firstsinger`, twist `stars`)
*It was never asleep. It was listening for someone who would come all this way to ask.* Night sky indoors: deep blue, gold, bone white.

| Room | What it is |
|---|---|
| start | **The Swing.** A garden swing on ropes that go up out of sight, over a floor of cloud at dusk. Your wake sets it going. |
| porch | **The Bell Ropes.** Hundreds of ropes with red and white woollen grips. Each one you brush rings something far off. |
| sky | **The Village Round Nothing.** Small houses with lit windows on islands, each with its own idea of down, washing lines between them. |
| a | **The Carousel.** The beasts are the great things of the hollows above: whale, galleon, hare, stag beetle, heart. It turns when the chime sings. |
| b | **The Loom.** Weaving the northern lights; the cloth hangs across the room and shots pass through it as colour. |
| c | **Tea for Giants.** A pot as big as a house pours starlight into a cup for ever. Sugar lumps, a spoon like a slipway. |
| w1 / w2 | **The Nest** (one egg, a galaxy turning in it) / **The Matchbox** (matches as tall as trees, lit one after another as you pass). |
| cache / cache2 | **The Snow Globe** (the meadow of hollow I inside it) / **The Kite** (lost, tail in knots). |
| warden | **Inside the Bell.** The whole room is a bell, ribs and rim and clapper. |
| exit | **The Morning.** The hole in the meadow, from above. Where you began. |

- **Tunnels:** star-pricked velvet. **Wells:** a pail of fallen stars. **Chimes:** hand bells on ribbon. **Gate:** an iris of moons.
- **Twist, the stars.** Small moons pull gently at ships, shots and machines: a sling for a good pilot, never a trap. Now and then a star falls; catch it and it is light.
- **New objective `constellation`, "Starless chime".** Fly star to star and you draw a thread behind you. Join them all into the figure on the bell's face. Crossing your own thread unpicks it, and the machines cut it.
- **Warden, THE FIRST SINGER.** A face and two hands of golden thread inside the bell. *She listens:* each hand asks a phrase, one of the eight old wardens' own attacks, in small. *She answers:* chords hang in the air; strike
  the notes to turn her song on the machines. *She stops:* silence, no light but yours; bring your lamp to her. The last blow is not a shot.

## The ending
1. The bell rings. No timer and no fear this time: **the Climb**, one flight upward through a slice of every hollow, each with its great thing awake and its chimes singing, about ninety seconds.
2. Out of the hole into the meadow of hollow I at sunrise, bells answering down the valley, the title on the sky, then the names of the chimes you woke, and your time, wisps and machines.
3. Afterwards: the songbook's last page, a morning look for the title screen, and Fathoms may deal rooms of IX and X.

## Order of work
Engine stubs and maps, then in parallel: rooms of IX, rooms of X, two wardens, two twists, two objectives, the ending, new sounds (ElevenLabs), then a full balance pass over ten hollows, an adversarial
review with everything together, and publishing. Budgets as in 1.2: 190 draws and 700k triangles in any view at medium; no solid within 7 m of a flight line.
