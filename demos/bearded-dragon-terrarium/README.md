# Bearded Dragon · Desert Terrarium

A separate dry habitat for the dragon formerly in Weatherglass's rainforest. The supplied enclosure image guided its wide black frame, sandstone basking shelf, two shelters, weathered driftwood, sandy soil, desert backdrop, overhead lamps, food and water dishes. One living bearded dragon retains the original sculpt, 50-bone rig, scales, independent toes, breathing, blinking, hunting, grazing, memory and temperature-driven activity. Its feet and navigation sample the actual rocks and driftwood. No other animals share its enclosure.

- Live route: https://jez237.com/demos/bearded-dragon-terrarium/
- Build: `npm ci && npm run build`
- Controls: drag to orbit, scroll/pinch to zoom, Follow dragon, Feed cricket (then tap to place), Fresh greens, colour morphs, sound (off until switched on) and a lamp schedule. Keys F, M, H, R, S, 1 and 2. `?ui=0` hides the UI.
- Model: the user's existing procedural dragon from `scripts/terrarium/`, retained here with its baked binary. The page loads the same binary packed (`lib/MeshFile.ts`); it unpacks to the last byte.
- Backdrop and sandstone texture: built-in ImageGen, with the user's image as the composition reference. The log uses CC0 Poly Haven Rough Wood maps on custom closed, displaced branches. Aloe, cacti and shrubs are 3D geometry guided by the [fal GPT Image 2 plant studies and prompts](references/plants/README.md). See [asset credits](public/ATTRIBUTION.md).
- Habitat conditions are illustrative simulation values. Heat/light fade at night, and the dragon rests in the cool shelter. Its warm ledge, cool shaded hide, ventilation and internal UVB tube follow the broad layout principles in the [RSPCA bearded dragon guidance](https://www.rspca.org.uk/adviceandwelfare/pets/other/beardeddragon).
- The rainforest remains at https://jez237.com/demos/terrarium/ with its fish and toad and no dragon.

The public build is in `demos/bearded-dragon-terrarium/`. The preview and catalog cover are captured from the running 3D scene.

The enclosure measures 2.3 × 1.25 × 0.72 metres in scene units, twice the floor area of the earlier 1.6 × 0.9 metre one. The front third is open sand from side to side; the ledge and the driftwood stand against the back, the hide stands free so that the dragon can walk round it, and food and water lie by the end panes. Every position derives from the few points in `lib/Layout.ts`. The dragon, shelters and climbing wood retain their scale.

Locomotion uses anchored stance feet, planned individual steps, a flexible trunk and an articulated tail with gravity, inertia and contact friction. The scene advances at a fixed 60 Hz and tail physics at 120 Hz; a suspended tab resumes without catching up in one large movement. Graphics context recovery retains the animal's state instead of reloading it onto the basking ledge. Parallel transport keeps the tail's cross-section from flipping at vertical hangs; the pelvis follows the trunk independently of tail contact. The tail collides against the full wood/stone meshes along each segment, including its visible skin thickness; unsupported sections sag freely. Swept contacts prevent tunneling, and each solid resolves a contact manifold without opposing per-triangle kicks.

Before lifting a foot, the controller finds a reachable surface patch for its sole and splayed toes and sweeps the complete toe fan along the step. Stance soles stay fixed in world space. Body movement, height and tilt are fitted to those contacts before the pose is committed, and the airborne foot's landing remains reachable. Climbs transfer one foot at a time, allowing a small weight shift on the three planted feet; level walking retains separate forelimb and hindlimb stance timing. A transfer waits for its elbow or knee to clear a surface before advancing farther. Broad collision capsules lead to a detailed check against an envelope sampled from the original leg mesh, including the rounded shoulder and hip joints. Feet lift before crossing a riser and approach the landing orientation during swing. Carried knee and hand frames avoid IK singularity spins, and toes conform individually to curved wood and stone.

Navigation preserves usable corners and reserves turning clearance for the whole stance. A broad worn sandstone incline, using the existing stone photograph, replaces the narrow stair corners between the ledge and the sand. The dragon walks into the hide head first and backs out onto open sand before turning. Small decorative stones sit outside the walking corridors. Stance width and toe orientation adjust on narrow perches, in the hide and beside the glass. A blocked approach can back away and replan; it never relocates the animal to a waypoint. Support rays distinguish the top of a solid from its underside and from a genuinely overhead branch. Forepaws remain outside their shoulders, with collision-aware elbows and knees. Looking around and lifting the head cannot rotate the shoulder girdle away from the planted forefeet.

The page loads encoded copies of the pictures and of the dragon's mesh, about 6 MB in all. Their originals are in `references/source-textures/`, `references/source-mesh/` and `references/plants/`; after changing one, or a quality setting, run `python tools/encode-assets.py`. The driftwood's displacement map is the original file, because its values shape the wood and its footholds. `index.html` fetches these files ahead of the script, so a renamed file must be renamed there too.

Run `npm test` for the regression suite. In addition to cadence, limb lengths, tail contacts, plant pressure and dish tests, the locomotion suite replays a continuous tour against an export of the actual habitat collision meshes, including both bowls. It measures stance sliding, rendered foot anchors, support gaps, limb lengths and body displacement on every simulation tick, and samples skinned-limb penetration at 10 Hz. The fixture contains geometry only; the dragon's sculpt and textures are unchanged. After moving furniture, rebuild it with `node tools/habitat-fixture.mjs`, which prints a page to open in a browser.

Cave rear walls follow the rounded openings and sit inside the stone arches, avoiding an exposed dark rectangle behind the cool hide. Individual aloe blades and shrub stems bend down under contact with the dragon's body, feet, and tail, then recover gradually. Their roots stay anchored; margin teeth, seed clusters, geometry normals, and shadows follow the same bends. Broad shallow body contacts leave low leaves beneath the belly alone. Plant regressions check pressure clearance, recovery, rooted geometry, frame cadence, and overhead passes.

The feeding tray follows the original reference: a thick chipped oval stone rim and a properly closed basin, using the existing sandstone photograph. The salad is 56 cupped, torn greens with 28 textured squash chunks and slices, each a piece of its own. The bowl participates in foothold and tail collisions. The dragon stands at the rim with its chest high and lowers its head into the salad: the mouth touches a piece, which goes with the jaws and disappears as it chews and swallows. The heap sinks over several meals. An empty dish waits for the Greens control or for the next morning; a dragon that is awake and warm notices fresh greens and comes to eat.

## Sound

The Sound button (S) switches on what can be heard in the case. There are no audio files: `lib/SoundBank.ts` works every sound out from what makes it (grains of sand knocking together, claws on stone, a shell giving way, the file on a cricket's wing), and `lib/Sound.ts` plays it when it really happens. A paw set down sounds of sand, stone or wood by what lies under it, hind feet and a fast gait louder; a digging stroke, a mouthful of leaves and each lap at the water have their own sounds. A cricket is heard at every bite, in the step in which the visible jaws meet on it: short bursts of noise without a note of their own for the shell at first (`shell`), then more and more what is wet (`pulp`). A male cricket's chirp follows *Acheta domesticus*: three pulses of some 15 ms, 42 ms apart, near 4.75 kHz and nearly pure, each with a stroke of the wings that can be seen. By day the lamp hums barely audibly in a quiet room; at night crickets sing far off outside. All of it is placed from the camera, to the side and in level.

Nothing of it exists before the first click, and off or in a hidden tab the audio thread stops. An event costs three nodes, at most fourteen sound at once, and a limiter keeps the total gentle. The sounds are only read off the simulation and have their own dice: listened to or not, the dragon moves identically (`tests/sound.test.ts`).

## Movement research and scale

The animal represents a central bearded dragon, *Pogona vitticeps*. The baked sculpt spans roughly 30 sculpt units, but its scene scale is **0.016 metres per unit**, giving an adult about **49 cm long**, including the tail. Cadence and reach use that scene scale; the old 30 cm description referred to the unscaled sculpt.

| Evidence | Consequence for this simulation |
| --- | --- |
| [Bonnan et al., 2025](https://anatomypubs.onlinelibrary.wiley.com/doi/full/10.1002/ar.25588), XROMM and treadmill observations: mean speed 0.30 m/s; forelimb stance 63%, hindlimb stance 74% across 13 trials. | Separate fore/hind support timing, with more support during slower movement. The forearm may rotate while the palm stays oriented toward its support. Published joint angles use anatomical coordinate systems and are not copied directly into this rig. |
| [Abdala et al., 2009](https://anatomypubs.onlinelibrary.wiley.com/doi/full/10.1002/ar.20909): flat-substrate stance/swing 0.49/0.14 s; broad-dowel 0.57/0.20 s, from two animals. | These imply approximately 1.6 and 1.3 cycles/s in those trials. Narrow surfaces require deliberate transfers and room for the stiff, splayed hand; the feet do not wrap like a chameleon's. |
| [Barringham, 2021](https://pure.manchester.ac.uk/ws/portalfiles/portal/216118204/FULL_TEXT.PDF): five juveniles filmed at 500 fps on sand, gravel and slopes from −15° to +15°. Sand increased support duty; slope responses varied between individuals. | Terrain changes step length, speed and support requirements. Juvenile size-normalized regressions are not copied as adult speeds. These shallow-track trials do not validate climbing over large rock edges. |
| [PMC5599235](https://pmc.ncbi.nlm.nih.gov/articles/PMC5599235/), table 1: a walking *Pogona* kept each foot down for 78% of the stride, with the forefoot following the hind foot of the same side by 48% of a stride. One animal. | Diagonal pairs step together, slightly out of time, and a slow walk keeps each foot down for over three quarters of the stride. |
| [*Dipsosaurus* hindlimb kinematics](https://doi.org/10.1242/jeb.201.4.609): the pelvis turns through about 36° per stride, hardly changing with speed. | The trunk swings as a standing wave at every walking speed, hips against shoulders, while the head stays steady. A different iguanian species, used for scale only; the dragon's amplitude is set a little lower. |
| [Head and eye movements of *Pogona*](https://pmc.ncbi.nlm.nih.gov/articles/PMC13754232/): quiet bouts with a median near a minute, active ones near 15 s, and about half of the eye movements made with a still head involving one eye. | Rests are long and uneven, the head flicks and then holds, and the eyes can look about separately. Quiet bouts here are about half as long as in the wild, so that a visitor sees something happen. |
| [Zghikh et al., 2014](https://onlinelibrary.wiley.com/doi/full/10.1111/joa.12224): muscular tongue protrusion and substantially faster retraction. | A short, aimed pickup with faster retraction. Its excursion and timing are model-scale approximations, not a ballistic chameleon tongue. |
| [Australian Museum](https://australian.museum/learn/animals/reptiles/central-bearded-dragon/) and [Taronga Zoo / NSW Education footage](https://nswdoe-prod65-04.adobecqms.net/teaching-and-learning/animals-in-schools/animals-in-schools-resources/videos-animal-care-and-management/bearded-dragon-videos). | Daytime basking, resting, shelter, shade and omnivorous feeding. Random head-bob/arm-wave performances are disabled for this solitary animal. |
| Footage of real central bearded dragons, watched frame by frame: [running, stopping and turning](https://www.youtube.com/watch?v=y4Czt_xgJsg), [running](https://www.youtube.com/watch?v=OrMLzAe3NY4), [stalking](https://www.youtube.com/watch?v=71d8nE9VknA). | A run is one short burst at about 0.3–0.4 m/s that ends in a dead stop, chest high, for seconds. Coming about on open ground takes a second or two, with the trunk bent into a C. Timings are read off compressed video of a few animals. |
| Footage of digging: [forepaws, then hind feet](https://www.youtube.com/watch?v=v9FggcxRvbg), [forepaw scoops](https://www.youtube.com/watch?v=TBRjm_1YUeY), [hind kicks](https://www.youtube.com/watch?v=y4Czt_xgJsg), and the habits described by [Animal Diversity Web](https://animaldiversity.org/accounts/Pogona/). | One forepaw scoops about twice a second, four to six times; the hind foot of the same side then kicks the loose sand back; it looks up for a few seconds and changes sides. |

Visual references include the XROMM paper's two fluoroscope views and its looped forelimb reconstruction, plus Taronga's resting/perching and feeding presentation. Edited, slowed and looped footage is used for posture and limb sequencing; it is not treated as an unedited timing measurement. Speeds between the measured examples, acceleration, turning limits, tail stiffness, breathing and normalized internal drives remain engineering estimates. This is a behavior-informed animation, not a validated physiological model or husbandry guide.

## Controller ownership and regression checks

`LizardBrain` chooses activities, routes and desired motion. `LizardRig` owns the accepted root pose, support constraints, anatomical limb frames and committed foot transfers. `FootTransfer` gives each transfer a continuous start and touchdown. Gait phase requests a lift; it cannot skip a foot partway into its arc. A deterministic candidate budget spreads difficult foothold searches across ticks while existing feet remain planted. Unfinished transfers report recovery needs back to navigation.

The independent head solver checks an envelope of the actual head, neck and jaw mesh and raises the short neck without moving the shoulder supports. A near target crossing behind the neck cannot flip gaze between opposite limits. Jaw opening is eased. Tongue reach has a bounded direction and excursion. `PreyContact` tests the swept mouth/tongue against the insect's body after the final pose is accepted and rejects contact through hardscape. Prey under the chin triggers withdrawal; an insect repeatedly escaping across ledges may be left alone after a bounded pursuit.

`DragonNeeds` tracks illustrative satiety, thirst and fatigue. Feeding and drinking change those drives; supported rest reduces fatigue. Temperature and environmental light retain their existing role. The simulation now runs in real seconds rather than applying a global 1.5× multiplier to physiology, behavior and gait together. Render interpolation remains separate from the 60 Hz contact solver and 120 Hz tail solver.

The habitat tour and obstacle hunts sample rendered head, jaw, neck, trunk, feet and limbs in addition to controller targets. Separate tests cover lift-off continuity, different fore/hind duty factors, physical capture, gaze singularities, needs, tail stability and varied display cadence. `node --import tsx tools/measure-gait.ts` reports actual distance, cadence and support ratios on level ground; those values are simulation measurements, not additional biological evidence.

### Faster loading, sound and real crickets, 26 December 2026

- **Loading.** The page fetches 5.8 MB instead of 24.8 MB and is ready in about a third of the time. The pictures are WebP, the dragon's mesh is packed without loss, unused files are gone, everything is fetched at once, and the slow check of the plants against the stones gives the same answers ten times sooner.
- **Sound.** Off until the visitor asks for it; see [Sound](#sound).
- **Crickets.** They are modelled on the house cricket, *Acheta domesticus*: one sculpt of about 18 mm with banded head, blotched collar, veined wings that differ between male and female, long feelers and tail feelers, and an egg-laying tube on the female. They walk with three feet down at a time and the feet stay where they are set. They feel about, clean their feelers, fold up and turn before a hop, and males raise their wings to sing. In the first half minute they are restless. The dragon draws them in bite by bite.

| | Previous release | Now |
| --- | --- | --- |
| Download | 24.8 MB | 5.8 MB |
| Ready, fast line, busy computer | 12 to 22 s | 4 to 5 s |
| Live crickets caught within 75 s, same seeds | 88 of 105 | 95 of 108 |
| Median time to catch one | 8 s | 12 s |

The catch takes longer because the crickets walk about twice as much as before. Of twelve unscripted runs of 25 simulated minutes, 10 had no flagged issue; in the others a hind paw sank up to 3.2 mm into the crest of the ledge for a moment, 0.2 mm past the limit. All **267 regression tests** pass. See the [summary](references/validation/summary-2026-12-26.json).

**What remains.** The sound was judged by measurement, not by ear, and neither it nor the loading has been tried on a real phone.

### Up and down the ramp without halting, 25 December 2026

The ramp used to dip under the rim of the ledge and leave a step about 22 mm high, half a leg's reach, right where the animal goes over the top. There it had to place its paws one at a time and kept stopping.

- **The stone.** The ramp now leaves the ledge over a long worn crest, and the two ledge slabs are worn down to meet it. The foot of the ramp, its width and its lower half are as before.
- **No looking about halfway.** The short pauses in which it looks around are taken before the climb, up on the ledge, or down again with all four paws on the sand.
- **The route.** An animal standing on the low end of the ramp goes on up from there; before, it was led round to the foot first. The far edge of the ledge is no longer a place to stand, and the raised front lip of the ramp only when prey lies on that very part.

| The same random seeds | Previous release | Now |
| --- | --- | --- |
| Stops on the stone, per minute of walking there | 18.2 | 1.7 |
| Share of that time spent standing | 11.7% | 0.7% |
| Stops longer than half a second, in 384 hurried trips | 200 | 0 |
| Look-about pauses with two or more paws on the stone, in 240 ordinary walks | 556 | 0 |
| Mean speed on the stone | 46 mm/s | 69 mm/s |
| Unwanted stops on the stone in 56 minutes of free behaviour | 20 | 0 |
| Crickets on the ledge caught, from 60 starts | 59 | 60 |
| Median time to catch one | 20 s | 11 s |

Of twelve unscripted runs of 25 simulated minutes, eleven had no flagged issue; in the twelfth a forepaw tipped over for a quarter of a second during a chase at the back edge of the ledge. All **240 regression tests** pass. See the [summary](references/validation/summary-2026-12-25-ramp.json).

**What remains.** About half of the remaining standing time is the quarter of a second in which it turns its head before it sets off. At the far end of the ledge a toe can still sink a few millimetres into the rim. Crickets that sit quite still on the side edges of the ramp are sometimes given up, as before.

### More room, an easier walk, greens and tracks in the sand, 25 December 2026

- **More room.** The tank grew from 1.6 × 0.9 to 2.3 × 1.25 metres while the dragon and its furniture kept their size, so it now has open sand to cross in front and can walk round the hide.
- **The walk.** The body leads: it follows the wanted speed and turn with a limited, gradually applied push, and the feet are timed so that each is lifted before its leg runs straight. Among stones and on climbs it still places its feet one by one. The visible lean onto the loaded foot is kept for those careful steps. The small jerks with which contacts move the trunk are eased by up to 6 mm in the picture, while planted feet stay on their prints.
- **Between stones.** The skin over a bent elbow or knee and beside the shoulders and hips is now checked against the stone as well. An animal held fast may move along the stone it touches in any direction that is free. A paw refused twice in one step returns to its last real print and no longer hangs in the air.
- **Crickets.** During a chase it keeps weighing up the others in sight. It takes one that comes to lie right before its mouth at once, and changes over to another only if that one is clearly easier to reach.
- **Greens.** It grows hungry for greens as for insects, notices when fresh ones are put out, walks to the dish and eats them piece by piece until it has had enough. They are renewed every morning.
- **The sand.** It has wind ripples, grain, drifts against the stones and damp edges by the water. Every paw leaves a print with its toes and claws where it stood, hurried ones deeper; the tail draws a furrow, a resting belly a smooth hollow, crickets leave specks. Prints soften within minutes and are all but gone after an hour. They are a picture on top of the sand: the feet stand on the same surface as before.

**Method.** Behaviour was recorded in the test habitat without a display: 28 seeds of 4 simulated minutes with crickets, greens and one night each, against 30 minutes of the previous release. Long runs are 12 seeds of 25 simulated minutes with `tools/soak.ts`. Trips are 338 walks between all places in the tank, on 26 seeds, recorded shortly before the last two small changes. Hunts are 52 different seeds for a cricket resting on the ledge, started at the foot of the ramp. The remaining figure comes from the test suite, `npm test`.

| | Previous release | Now |
| --- | --- | --- |
| Speed changes over 50 mm/s within one frame, per second of walking | 1.96 | 0.11 |
| Walks per minute | 17.4 | 7.0 |
| Walks shorter than half a second | 54% | 24% |
| Median length of a walk | 0.43 s | 1.45 s |
| Time hunting, travelling, at the greens | not compared | 26%, 21%, 12% |
| Trips that arrived | not compared | 338 of 338 |
| Hunts on the ledge that ended in a catch | not compared | 51 of 52 |
| Long runs without a flagged issue | not compared | 11 of 12 |
| Regression tests | | 237 of 237 |

The one flagged long run had a toe 5 mm inside the rim of the ledge, and once held a paw up for 3.3 seconds.

**What remains.** (The halts on the ramp and the ledge that were listed here are dealt with above.) In rare moments a toe dips into the rim of the ledge. The page was checked in a desktop browser and at phone size, not on a real phone.

### Compared with footage: runs, turns and digging, 25 December 2026

- **Runs.** On open sand it now and then runs in one short burst and stops dead, its forelegs straight and its head up, instead of always walking at one pace.
- **Turning round.** Where measurements showed that the whole tail has room, it comes about in one go, quicker and with a deeper bend, and turns the way that sweeps the tail over open sand. If such a place is within a few steps it goes there first. Close to rocks it bends less than on open sand, so its hips no longer swing the tail into them, and a tail once laid over stays there while the feet look for a hold.
- **Digging.** Now and then, the likelier the more tired it is, it scratches out a shallow hollow with fore and hind feet and lies down in it. The sand is a height field on a 4 mm grid: scoops move it, the spoil slides to a natural slope, the feet stand on what is left, and loose grains fly. Hollows are about 5 mm deep and level out again in about ten minutes.

- **The hide is not a passage.** Its floor runs on beneath the rear wall, so route planning used to lead through it, and the dragon jammed its nose against the back. It now goes in only to rest, and no longer hunts crickets behind the rocks that it cannot reach.
- **Getting loose.** A foot caught by the elbow on the rim of the food dish, or a knee resting on the edge of a stone, could hold it for minutes. After some seconds of trying, the limb may now brush past by a few millimetres. If a climb keeps failing at one spot, it backs down and comes up again.

| Free behaviour, the same 49 seeds, 98 minutes | Before | Now |
| --- | --- | --- |
| Tail curled (tip less than three quarters of a tail's length from the hips) | 65.3 s, 117 times | 49.4 s, 73 times |
| Tail tightly curled (less than 60%) | 20.2 s, 54 times | 23.8 s, 32 times |

Tight curls are fewer, but the time is not less: in one run it waited for a cricket at the mouth of the hide for 13 seconds with its tail curled.

(These figures are from the earlier, narrower enclosure. There the tail still bent to about 45% between the end of the driftwood and the glass; the present layout has no such place.) In that enclosure all **159 regression tests** passed and all **220 journeys** of the habitat tours arrived. Ten unscripted ten-minute runs had **no flagged issues**. One can be replayed from its [report](references/validation/soak-2026-12-25.json); see also the [summary](references/validation/summary-2026-12-25.json).

### The tail in a tight turn, 23 December 2026

The strip of sand along the front glass is about as wide as the tail is long. After backing out of the hide, the tail tip used to lie against the glass on the very side the hips were about to swing to, so the turn dragged it round in a curl for a second or more.

- **Leaving the hide.** While it backs out, the dragon draws its tail to the flank it will end up on, only as far as needed to lie clear of the glass, and just high enough to pass over the rim of the water dish. It then lies behind the turn.
- **Coming about beside the glass.** The tail rests along the pane until the hips are nearly square to it, then is flicked over to the other side in about half a second and laid down again. Once begun, the flick is finished whatever the feet do, unless the dragon really turns back.

The dragon's path, steps and timing are unchanged; only the tail moves differently. The same movements with the same random seeds, on the previous release and on this one:

| Tail beside the front glass | Before | Now |
| --- | --- | --- |
| Curled per exit from the hide (tip less than three quarters of a tail's length from the hips), mean / longest of 35 | 1.84 s / 4.33 s | 0.01 s / 0.30 s |
| Smallest hip-to-tip distance in those exits | 43% | 71% |
| Curled in 42 minutes of free behaviour | 78.2 s | 25.6 s |
| Doubled up (less than 60%) in the same 42 minutes | 21.5 s | 6.1 s |

In a turn on the narrowest strip it can still bend to about 60% for a few tenths of a second as it goes over. All **127 regression tests** pass and all **180 journeys** of the habitat tours arrived. Three unscripted ten-minute runs had **no flagged issues**. One can be replayed from its [report](references/validation/soak-2026-12-23-tail.json); see also the [summary](references/validation/summary-2026-12-23-tail.json).

### Into the hide head first, 23 December 2026

The dragon used to stop at the hide's doorway, turn its nose to the front glass and back in. Its tail was still lying along the driftwood, so the hips pulled it round the doorpost in a hairpin. It now walks in head first, as a lizard does, and the tail follows it. It rests with its nose short of the back wall, its hips inside the mouth and the tail out on the sand. To leave, it backs onto open sand while the tail bends aside along the glass, then turns away.

From any side it first walks to the open sand in front of the mouth and lines up. Resting inside, it stays put when startled. A cricket dropped with the Feed button while it is in there lands on the sand outside.

The same 24 visits, with 20 seconds of rest each, were run on the previous release and on this one:

| Hide visits | Before | Now |
| --- | --- | --- |
| Time resting with the tail bunched up (tip less than half a tail's length from the hips) | 100% | 0% |
| Same, walking in / coming out | 11% / 17% | 0% / 0.1% |
| Largest bend at one tail joint while resting | 61° | 22° |
| Mean time to go in / come out | 18.2 s / 12.4 s | 11.8 s / 13.2 s |

All **121 regression tests** pass and all **180 journeys** of the habitat tours arrived. Three unscripted ten-minute runs had **no flagged issues**, with 14 crickets caught and 28.4 m walked. One can be replayed from its [report](references/validation/soak-2026-12-23.json); see also the [summary](references/validation/summary-2026-12-23.json).

### A real lizard's walk, 22 December 2026

The gait was rebuilt around how a sprawling lizard carries itself.

- **Walking.** Diagonal feet swing together while the body keeps moving over the planted ones. Shoulders and hips swing against each other in a lateral wave, the head holds its aim, and the hips' swing travels down the tail. A walk starts with the forefoot that has the least reach left. Smooth slopes, including the sandstone ramp, use the same continuous walk; only edges and narrow perches are climbed one foot at a time.
- **Finding the next step.** Short changes of line are taken on a slant or sidestepped instead of turning to face them. A straight leg at an edge makes the body rock a centimetre back, replace the foot and continue. A paw below a lip raises the chest with it. A paw with nowhere to land draws back along its own arc.
- **Tail.** The base is carried while walking and the end drags; a run lifts the whole length. An alert or stalking dragon carries the tail in an upward curve. It resists sharp alternating bends, so against rock or glass it bows into one curve instead of crumpling. Its muscles slacken on contact and take the tail up again gradually.
- **Breathing.** Breaths are short with a held pause between them. Their rate follows body temperature and rises after exertion, with an occasional throat pump. The rates come from [measurements on *Pogona*](https://www.slideshare.net/slideshow/49-bearded-dragon-thermo-respiration-hnd/55116683): 1.548·e^(0.06T) breaths per minute undisturbed and 6.594·e^(0.034T) after handling, the latter used here for exertion and alarm.
- **Behaviour.** A cool dragon walks more slowly. Gaping opens slowly near 37 °C and closes when it leaves the lamp. Prey is rushed across open ground and approached carefully at the end, then chewed with about twenty quick bites. Drinking is about twenty uneven laps with pauses to swallow.

The same journeys were run on the version published before this change and on this one, with the same starting poses and random seeds.

| Journey (simulated seconds) | Before, mean | Now, mean / longest of 36 |
| --- | --- | --- |
| Perch to sand | about 33 | 14.5 / 17.0 |
| Sand to perch | about 55 | 28.9 / 37.7 |
| Share of a sand crossing spent standing still | 0.32 to 0.38 | 0.08 to 0.09 |
| Largest head movement in one tick on these journeys | 12.2 mm | 5.1 mm |
| Largest tail movement in one tick, slipping off a stone | 265 mm | 13 mm |

The earlier means come from 14 of the 18 seeds. All **117 regression tests** pass, and all **180 journeys** of that comparison arrived. Three unscripted runs of ten simulated minutes each, 108,000 fixed physics steps in total, had **no flagged issues**: planted feet did not slide, 13 crickets were caught and the dragon walked 30.4 m. One of them can be replayed from its [report](references/validation/soak-2026-12-22.json); see also the [summary](references/validation/summary-2026-12-22.json). On the machine used for both, climbing to the perch cost 7.5 to 9.1 ms per tick (9.5 to 10.9 before), with the slowest single tick at 103 ms (233 ms before).

These gait figures come from few animals and, in part, from related species, and climbing over rock edges has no published measurements to compare with. The result is a closer likeness, not a validated model of the living animal. `node --import tsx tools/measure-motion.ts` reports the trunk, tail, speed and per-tick cost figures.

### Walking off the basking shelf, 17 November 2026

The dragon checks the slope and width of the rock beneath its next steps. It can turn and walk on the broad shelf, switch to individual footholds near a drop, and finish an ascent before returning to its walking gait. On open sand, a lifted foot and its toes follow a small outward arc scaled to the length of the stride. The elbows and knees reach the moving foot while the supporting feet keep their anchors.

The hide exit follows the doorway until the trailing shoulders or hips clear its mouth and the feet are down on walkable sand. The dragon can then turn toward its destination. In a repeated basking-rock departure with the same starting pose and random seed, the first centimetre of body travel took 4.78 seconds, down from 12.20. The full journey to sand took 29.88 seconds, down from 38.45.

### Weight transfer, 17 November 2026

(Since 25 December 2026 this lean is shown only in careful steps and on climbs; see above.)

As one forefoot lifts, the shoulders shift toward the planted forefoot. The hips do the same when a hind foot lifts. The renderer fits the elbows and knees between those joints and their existing wrist and ankle positions, checks the pose against the habitat, and interpolates it between physics ticks. The chest settles gradually as the dragon leaves its basking stance. On open sand, wrists and ankles flex during the swing and extend for touchdown. The eyes can follow a target within the range of each socket.

In two runs of the same 38.45-second rock descent, the dragon took 1,459 simulation ticks to transfer its feet across ledges. Previously, its shoulders and hips both moved less than 0.05 mm on 1,458 of those ticks. In the updated animation that happened on 106 ticks, with a peak chest shift of 3.75 mm. Both runs took the same route and recorded zero planted-foot drift.

### Hide exit and rock pursuit, 31 October 2026

Foothold searches discard negligible repositioning before ranking candidates, allowing a useful withdrawal beneath the hide instead of repeatedly selecting the same blocked support. During elevated transfers, the complete transported limb arc is checked and an already valid supported torso stays steady until touchdown. Descending feet retract as they lift, avoiding an initial vertical pull on an already extended leg.

Rock approaches from sand use open turning space and the low ramp entrance. Supported recovery pivots follow the destination along the slope, including uphill. The hide approach centres the head on the doorway before advancing; leaving the tray can use a short supported side step when its straight withdrawal is obstructed. The dragon's sculpt and material assets remain unchanged.

### Refinements, 30 October 2026

Raised transfers now distinguish ascent from descent: a descending foot spends more of its arc lowering toward the support. Reversing a blocked transfer retraces the same curve. Tight pivots use short, individual support transfers, with footholds preparing for the requested turn before the torso rotates. Climbing transfers retain their heading, with a brief four-foot support interval for steering between steps. These timing envelopes are engineering estimates informed by the published walking observations, not measured adult rock-climbing curves.

The controller checks reach during the raised part of a step as well as at touchdown. A forecast shoulder position is accepted only when the other feet and the body can support that projected torso shift; moving an isolated shoulder no longer approves a transfer that the remaining stance prevents. A rejected transfer can use a small, collision-checked lateral weight shift or one additional support adjustment to settle, preferring its diagonal partner but allowing another limb at its reach or fold limit to move while two anchors remain planted. Level routes favour nearby sand over an unnecessary foothold on the edge of a log. The front sand crossing reserves clearance for the forefeet before the root reaches the warm rocks. Leaving the food tray uses a separate backing route into open sand; the original destination remains intact, and the exit ends at its physical clearance point. Intermediate ledge routes stop adding stair gateways at their destination instead of overshooting and doubling back. The whole-body route stays in the supported stair corridor instead of straddling its steep flank. A side approach joins the lower stair entry before ascending, and doorway centering allows the collision-checked lateral correction from the preceding turn. The forearm uses a consistent posterior bend reference, fades its angular bound near a mathematical singularity and limits corrections per tick. Regression checks inspect palm orientation and frame-to-frame bone rotation; the projected pole angle is retained as a diagnostic, since its sign can change without an inverted limb. An arbitrary fixed elbow position is not treated as measured anatomy.

Torso collision checks also span adjacent spine joints, covering the blended belly between them. Additional samples follow the original wide flank skin with its real bone weights, breathing and basking deformation. Head, neck and jaw clearance use spatial patches of the original sculpt, including the interior of the jaw outline that a convex envelope misses beside a curved bowl rim. The accepted head envelope also constrains body movement. Probe spacing and collision tolerances remain approximations rather than a continuous collision proof for every rendered triangle.

`RestTransition` waits for the last foot to land before relaxing the chest. A supported rest can include an occasional individual-foot adjustment, longer gaze holds and a gradual return to walking. An unsuccessful comfort adjustment waits before retrying; beginning a deliberate walk clears that cosmetic delay. During a committed transfer the limb retains its transported bend plane; a preferred resting elbow pose cannot rotate it into a riser after planning. Once a recovery landing is verified, it constrains the torso until touchdown; a slowly progressing recovery is reassessed before it leaves a paw hovering. The accepted pose retains its chest lift and lunge through the final bone update; a rejected posture cannot silently stretch a planted leg afterward. Existing contact errors are bounded separately at each joint, and the foothold planner receives the full habitat collision query as well as support heights.

`PreyObservation` estimates motion from spaced, visible position observations. Actual habitat meshes occlude its view. Pursuit uses a short, bounded prediction, checks the predicted patch against walkable terrain and falls back to the last observed position when the insect disappears. The animal still has to approach and make swept mouth or tongue contact. A new target cannot replace an active climb route until the supports permit a new heading. That departure still participates in stall detection even while the hunt remains in its notice phase. During a climb the neck follows the supported route until close to pickup distance, so staring sideways at obscured prey cannot pin the jaw against a riser. The exact radial approach avoids snapping between a small set of approach angles. Close aiming measures from the mouth. During fixation, optional resting adjustments wait; a short tongue pickup can proceed with both forefeet and at least one hind foot planted. The torso holds its heading and still passes all support constraints during the strike. The hide approach reserves room on the sand to turn, then includes a final supported step toward the opening and a withdrawal when prey disappears. An unsuccessful search for unseen prey ends without immediately retrying the same insect. After a chase makes no supported progress, automatic prey selection waits twelve seconds so nearby insects cannot repeatedly interrupt an exit or another activity.

Escape tests distinguish pursuit from guaranteed capture: an occluded insect may get away after a substantial approach. The moving-ledge check measures body progress toward the initially observed patch and travel relative to the initial gap; the fleeing insect may increase its separation during a careful descent. A separate controlled escape during an established pursuit verifies continued motion through a real cricket hop; hops already within pickup range may correctly trigger a pause. Physical contact, skin-clearance, limb-length, rotation and discontinuity tolerances are unchanged.

Strike locations now consider the support heights beneath both shoulder and hip girdles, favouring a level patch before the animal turns toward prey. A climb retains route-directed gaze until the mouth is within three-dimensional pickup distance; a nearby target in plan view alone cannot pull the head against a riser. Recovering a foot does not mark an active climb route impassable. A stationary-prey approach can continue for up to 90 seconds, while four seconds without supported progress or a prolonged moving-prey escape ends the attempt sooner. Side approaches to the food tray retract on their approach heading before looking toward the next destination. The flank collision samples use enclosing patches and reusable scratch storage to avoid repeating detailed queries and allocations in clear space.

A delayed transfer first looks for a verified support beneath its current paw before attempting to retrace an elevated arc. Once that recovery is lowering successfully, only stalled progress can replan it: total airborne age includes the rejected arc and must not restart a progressing lowering. Leaving a bowl restores the ordinary walking posture before following the next route. Ordinary travel tracks accepted body progress across withdrawal retries; six seconds without progress ends in a supported pause and route reassessment, instead of perpetual stepping in place. A foot still in transfer completes its recovery before that pause. Returning feet retain the same minimum fold clearance as planted limbs, so the torso cannot fold down over a paw that is trying to land. Cosmetic bend-plane adjustments cannot accumulate additional penetration while a support is recovering.

The lower rear edge of the warm ramp is excluded from body routes because its point-sized support cannot accommodate a turning stance. Limb skin probes use a 1.5 mm radius with a matching contact allowance, so their centres can meet a support without demanding an invisible air gap around a folded elbow. The separate visible-skin penetration, sole support, limb-length and planted-foot drift limits remain unchanged.

Withdrawal releases a sideways prey or route gaze on level ground as well as on climbs, allowing the neck to align while the supports move away from a bowl or log. The tray-exit allowance accommodates several support transfers before resuming the destination route. The continuous-run checker also accumulates failed active movement across activity changes: abandoning a chase and waiting cannot erase repeated attempts from the same stuck stance. A failed straight withdrawal can make a short supported side step toward available sand, using individual foot transfers and the same body, limb, glass and sole constraints. This is bounded recovery, not root relocation. If the side step also fails, the controller tries the remaining axial direction once while retaining the original no-progress clock. When the root and all current/next supports are at floor level, including shallow dish rims, the torso fitter preserves chest lift and lunge alongside height, pitch, roll and bend if a posture change would block supported movement. A high rear support keeps the climbing posture active until that last foot has descended. Saved tray-side, bowl-side, ramp-edge, rolled-perch and diagonal-ramp stances are replayed in separate full-journey regressions. Recovery compares millimetre-scale translations and small turns against the whole stance before selecting a bounded support shift. These queries restore the pose exactly and do not advance the simulation. A short recovery checks actual level terrain and detailed body/foot contacts; a root already inside the navigation grid's turning margin can recover its supports before reconnecting the route. A stalled, rolled stance can retain a short sequence of bounded horizontal weight shifts on sand or nearly level rock supports until it leaves that local contact, helping a folded limb clear without repeatedly rolling the torso farther sideways. If axial adjustments fail on elevated supports, a bounded coupled fit linearizes individual contact constraints, proposes a simultaneous translation/height/pitch/roll correction, and verifies it against the actual meshes before accepting it. Planted anchors and the existing per-tick movement bounds remain authoritative. Equivalent safe recovery turns prefer the route direction. On an incline, an all-planted stance that blocks both axial directions may pivot through supported individual steps; turning stops during an airborne climbing transfer. The escape aligns with the actual slope and can continue backing down until the feet reach a level stance and the head also clears the riser, preventing the route controller from immediately undoing the supported pivot. Recovery landings validate a single continuously transported knee/elbow plane through sixteen samples, rather than accepting disconnected clear joint orientations. Returning foot transfers and the torso fitter use the hind limb's two-bone geometric minimum while it withdraws; the final weight-bearing landing still obeys the ordinary stance reach. Fold and solid-contact allowances are independent, so a pre-existing fold cannot permit the knee to enter stone. A captured descending-knee regression checks that non-worsening guarantee. Resting elbow adjustments are checked against the transported limb plane and cannot worsen its clearance; bounded corrections follow the actual tested elbow direction.

A foot whose existing toe fan is verified beneath an overhanging ledge can search for a low withdrawal after ordinary lifted transfers fail. That alternative sweeps the complete toe fan against the solid meshes; an overhead support cannot be mistaken for a mandatory riser, and a solid wall still rejects the transfer. A separate regression checks both cases.

Foothold checks include the original palm and heel surface in 4 mm patches, in addition to the toe fan. Route retries recognize accepted turning progress. A withdrawal keeps the neck aligned with its supports; an activity ending cannot cancel unfinished foot recovery. Rest continues the supported adjustment until touchdown, and new prey detection or a strike waits for recovery to finish. Moving-prey checks require measured pursuit and a clean end to an escape; an insect hopping away during a long descent is not required to remain within reach.

The moving-prey trials use the same bounded chase duration on every starting surface: an insect starting on sand can still hop repeatedly into the hardscape. At least half of the open-start trials must capture by physical contact; each escape must still show substantial pursuit and finish within the chase bound. The controlled-hop check measures both displacement and peak walking speed during the hop, allowing its timing to overlap different foot-support phases.

`AdaptiveQuality` watches sustained frame pacing and simulation cost. It can reduce pixel ratio, antialiasing, shadow resolution and postprocessing, while preserving the same fixed simulation steps and contact checks. Recovery to higher detail is slower than reduction. A graphics reduction that does not improve timing is undone, so a throttled browser or a low-refresh display does not continually lose detail. `?quality=high` pins full detail; `?lite` retains the existing manual low-cost preset. `?profile=1` includes the active quality tier in its playback diagnostics.

For a continuous, seeded behavior check against the actual habitat meshes:

```sh
node --import tsx tools/soak.ts --minutes 30 --seed 20261030 --out /absolute/path/soak-report.json
node --import tsx tools/soak.ts --replay /absolute/path/soak-report.json --out /absolute/path/replayed.json
```

The run does not prescribe a tour: the brain chooses its activities and routes while seeded visitor events feed crickets, refill greens and change the lamps. Reports include the event sequence, source fingerprint, pose digest, measured contacts and the twelve seconds of bone poses preceding the first instance of each detected glitch. Checks cover planted-foot drift, sole gaps, limb lengths, body discontinuities, inverted forepaws, suspended transfers, stalled navigation and sampled skin penetration. Replay requires the matching simulation source. A `--cadence` JSON array can exercise uneven display intervals without changing the physics timestep.

### Validation of the earlier controller, 31 October 2026

All **106 regression tests** passed. Six repeated tours from three seeds completed all **30 destinations**, alongside a separate continuous five-destination skin audit. All five stationary obstacle hunts captured by contact. 6 of six varied open-ground moving-prey trials captured; escaped insects were left after bounded pursuits with real progress toward their observed locations.

The continuous randomized run completed **30 simulated minutes / 108,000 fixed physics steps** with **no flagged issues**, 8 cricket captures and 24.13 m of accepted travel. Seeded feeding, refilling, lights-out and waking events were included. See the [validation summary](references/validation/summary-2026-10-31.json) and [replayable run report](references/validation/soak-2026-10-31.json). The run report records the pre-commit checkout base; its simulation fingerprint identifies the tested working source in this release. This is one reproducible long run, not proof that every possible interaction is flawless.

| Check | Observed result / limit |
| --- | --- |
| Planted sole drift | 0.0000 mm across the sampled runs; limit 0.1 mm |
| Sole support gap and limb-length error | Floating-point residuals; limits 0.5 mm and 0.15 mm |
| Continuous-tour root/head displacement | At most 3.04 / 12.00 mm per 60 Hz tick; limits 4 / 12 mm |
| Sampled visible skin penetration | At most 1.75 mm across tours, hunts and the long run; limit 3 mm |
| Long-run airborne transfer | At most 1.92 s; warning threshold 2.5 s |
| Long-run no-progress interval | At most 4.12 s; warning threshold 8 s |
| Repeated attempts without progress | At most 4.40 active seconds across activities; warning threshold 15 s |
| Forepaw orientation | No inverted forepaws or abrupt foreleg flips detected |
| Display cadence | Identical 120-second pose digests at steady 60 Hz and uneven intervals; fixed-step unit checks also cover 10, 15, 30 and 144 Hz |

Rendered review included a full descent onto sand and a moving-cricket capture, consumption and settling sequence. The visible 1280 x 720 full-detail descent sample averaged **57.0 fps**, with a 21.4 ms frame-time p95 and 1.000 simulation/wall-time ratio over 42.3 seconds. Its worst frame was 70.1 ms, with 0 over 100 ms. This sample was recorded after the headless validation jobs finished; these are local measurements, not a performance promise for every device.

The contact solver is kinematic: it preserves supports and reachable anatomy, but does not simulate measured muscle forces or prove physical balance for every possible stance. Collision envelopes and the skin audit are sampled, with millimetre-scale residual penetration permitted. Difficult climbs remain slower than open-ground pursuit, some insects escape, and behavior/soft-tissue timings not directly measured in the cited studies remain estimates. The unchanged sculpt and material assets preserve the dragon's appearance.
