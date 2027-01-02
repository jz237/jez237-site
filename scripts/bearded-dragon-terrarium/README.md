# Bearded Dragon · Desert Terrarium

A separate dry habitat for the dragon formerly in Weatherglass's rainforest. The supplied enclosure image guided its wide black frame, sandstone basking shelf, two shelters, weathered driftwood, sandy soil, desert backdrop, overhead lamps, food and water dishes. One living bearded dragon retains the original sculpt, 50-bone rig, scales, independent toes, breathing, blinking, hunting, grazing, memory and temperature-driven activity. Its feet and navigation sample the actual rocks and driftwood. No other animals share its enclosure.

- Live route: https://jez237.com/demos/bearded-dragon-terrarium/
- Build: `npm ci && npm run build`
- Controls: drag to orbit, scroll/pinch to zoom, tap the dragon to stroke it; the menus View, Feed and Play; colour morphs, sound (off until switched on), photo and a lamp schedule. The menus show the key of every entry; D among them lets night fall or the day begin, and T brings a thunderstorm; besides, M changes the colour, H hides the controls, S is sound, P a photo, C a clip, J the journal, 1 puts away what is in hand. Escape takes one step back at a time: photo card, open menu, journal, film or dragon's eye, the thing in hand. `?ui=0` hides the UI.
- Addresses for trying things out: with `?shed=`, `?away=`, `?layout=`, `?trust=` or `?journal=new` (each described below), and with those for scripts that take pictures (`?sim=`, `?frames=`, `?capture`), the page reads and changes nothing of what this browser has kept from other visits: trust, journal, shedding, furniture, absence (`trying()` in `lib/Kept.ts`). All of it goes on as ever while the page is open.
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

Its small habits can be heard close by. A sneeze is two puffs through nostrils a millimetre wide: sharp at once, mostly above 3 kHz, gone in a few hundredths of a second. With a yawn breath is drawn in while the jaws open and let go as they close, and the tongue clicks when they have met. Each rake of the hind foot is a run of some dozen catches, claw on keel, each a short slip without a note of its own, five or six rakes a second as the foot really goes; a forepaw over the face is a soft rub. `Habits` only tells of them (`onSneeze`, `onYawn`, `onStroke`).

After dark the field crickets outside begin one after another and are all there after half a minute: seventeen males on either side, two near, five farther, ten only a shimmer, each at 4.2–5 kHz with three to five strokes of the wings to a chirp, some thirty a second (*Gryllus campestris*: 5 kHz, four strokes, about 30 a second, two to four chirps a second). Now and then one sings near the window for a while. In rain they stop, and they come back slowly.

Thunder (`lib/StormSounds.ts`) is worked out from the lightning: a crooked channel several kilometres long is drawn, each piece of it sends out one short pressure wave, and each wave arrives when it must at the speed of sound; where a stretch lies square to the ear many arrive together, which is a clap (Few 1969; Ribner and Roy 1982). Overhead (`near` 1) a tearing and a crack come first, far off there is only the rolling, 6–12 s of it, and no flash is used twice in two storms. Each crack is thrown back by ground and cloud for a second or two, or it would be a whip and not a thunder. Thunder outlasts the pause between two flashes: three may roll at once, and the oldest ends a little sooner for a fourth, so that no flash goes unheard. Real thunder is strongest below some 100 Hz; here that share is lowered so that a small loudspeaker has something to play. It goes past the limiter, which would otherwise press down everything else for seconds, and is made to fit instead. Rain and wind are loops without a seam, with gusts and single drops thrown by dice. For a storm call `sound.prepareWeather()` some seconds before, then `sound.weather(rain, wind)` whenever they change and `sound.thunder(near, late)` at each flash. All of it is made in pieces of a few milliseconds, one a step, and the thunder is given back 90 s after the storm.

`node tools/record-sounds.mjs <page> <out.wav> [script.json]` writes down what the page would play, through the same levels and limiter (`tests/small-sounds.test.ts` checks the rest).

Nothing of it exists before the first click, and off or in a hidden tab the audio thread stops. An event costs three nodes, at most fourteen sound at once, and a limiter keeps the total gentle. The sounds are only read off the simulation and have their own dice: listened to or not, the dragon moves identically (`tests/sound.test.ts`).

## Night

**View → Nightfall** (key D) lets dusk fall in about nine seconds; the same entry is then called **Daybreak** and leads to the morning. The hours glide through the lamp schedule, most of the time in the dusk, and whoever takes the slider has them in hand again. With reduced motion asked for it goes more slowly, the view stays where it is, and no star twinkles or falls. `?hours=18.3`, `19.5`, `22` or `5.5` show the stages.

- **Sky** (`lib/NightSky.ts`, `lib/Backdrop.ts`). The printed desert is the same photograph by night: what the sun lit in it, the moon does now, in little colour, and its sky is replaced. Where the sky begins was measured in the picture column by column (`lib/Skyline.ts`); round the corners, where two stretches of it melt into each other, the ridge runs from the one's to the other's. The sky glows by itself, as a film lit from behind, so that no cactus throws a shadow on it. Stars are points on the sheet, about three times as many for every step of one magnitude, the faintest gathered in the Milky Way. None is drawn smaller than the screen can show; it gets fainter instead, so none flickers when the camera moves. The moon, a little short of full, comes up across from the sunset, where the usual view sees it both on a wide screen and on a phone; its seas lie where they really do. It is larger than it would be over that landscape, as the eye remembers it. A shooting star falls every minute or two.
- **Light** (`lib/Night.ts`). A lamp more would make every shader anew. The two lamps that are off at night throw the moonlight instead, with their shadows, and change places only while neither gives any light. One is the moon; the other a faint light from the room, without which the sleeper in the doorway of the hide would not be seen. Frame, lamps and film throw no shadow by then. Past the case the light fades slowly, so that no edge of a beam shows on table or wall, and it stays where it is when a lamp is moved with the furniture. Eyes used to the dark see few colours and blue brighter than red (the Purkinje effect): the last step of the picture does the same, and the automatic camera opens up less than it did. Cloud (`weather.cloud`) takes stars and moonlight away.
- **View.** The default view looks down on the sand and has little sky in it. It sinks as night falls, until the whole sky is seen under the front rail, and rises again in the morning. A view the visitor has chosen stays as it is. If the day begins before the dragon has got to bed, it turns round and goes back to the warm ledge.

By day nothing of this is drawn, and the pictures are the same as before (`tests/night.test.ts`).

## Mirror

**Play → Mirror** (or **I**) stands a small mirror on a wooden foot in the open sand; a tap puts it elsewhere, and choosing it again takes it out. It shows a true reflection: the scene is drawn once more from behind the glass, into the same linear light as everything else, only for the part of the screen the pane covers and only while its face can be seen (`lib/Mirror.ts`; `lib/MirrorStand.ts` finds it a place and makes it solid).

The dragon takes its image for another dragon (`lib/Rival.ts`). Something that large let down into its case it notices within some seconds, wherever it is and whichever way the glass faces, also on its way to the greens or between two mouthfuls; an old one only when it happens to have it in view. It comes near, and either draws itself up broadside with a black beard and bobs, a push-up of the forelegs on planted paws, or crouches and waves one arm slowly; the warier it is, the more likely that. After three or four bouts it has had enough, for some minutes, or until the mirror is stood somewhere else. Prey, fright, cold, sleep and climbing come first. The automatic camera, once nobody has touched anything for some seconds, shows the display from the front, with the mirror or the waving arm in the picture; it leaves a held finger and the visitor's own clip alone. Something to eat close by calls the dragon away between two bouts. A sentence says what it is about, or why it does not come, and if nobody has touched anything for some seconds the automatic camera goes near for the display.

## The visitor's eye: automatic camera, dragon's eye, photo

Three ways to see more of the animal than a fixed view of the case shows. All of them only look: the dragon goes on taking the visitor's own place for where the visitor is.

- **Automatic camera** (View, key A). `lib/Director.ts` films what the dragon is doing, in some two dozen kinds of shot: the case, low on the sand with the animal coming, the eye, a paw, over its shoulder, the cricket's side of a hunt, the sleeper in its hide. It keeps to common rules of film editing: 5–14 s a shot (shorter in a hunt), a cut changes the angle by at least 30° or the size by 1.8, all of a hunt is seen from one side, the animal has room before its nose. A place is taken only if the camera stands clear of sand, stone, wood, plants and the animal, and sees its subject; if something comes between, it cuts (`lib/Sightlines.ts`). Close shots have a shallow depth of field. The strike is slowed to a fifth, with lower and longer sounds, and time is back to normal while the dragon chews. Night and the hide are exposed longer, as by a real camera, so they look lighter than in the visitor's view.
- It starts by itself after 25 s without a touch; any input gives the view back, and one tap on its label keeps it off for the visit. It does not start by itself with `prefers-reduced-motion`, where, chosen by hand, it shows still shots only; nor with `?film=0`, `?ui=0` or a capture address.
- **Dragon's eye** (View, key E). `lib/DragonEye.ts` stands on the brow, just clear of the skin. The head's quick flicks are softened and the horizon stays level; in a hunt the view stays with the prey. It is a picture from the dragon's place, not a claim about how it sees: a real one has eyes at the sides, a far wider field and colours we do not have. Through the front glass it sees a simple room (`lib/Room.ts`), which exists only in these two views.
- **Photo** (key P). `lib/Photo.ts` draws the present view once more without the controls, at least twice as fine as the screen and up to 3840 px, with finer shadows and smoother edges, and offers it to save or share. Nothing leaves the device unless the visitor shares it.

### Clip: the last ten seconds

**Clip** (key C) gives ten seconds of film to save or share, in the same card as a photo. What is worth filming is over before anybody presses a button, so the page films along: `lib/Reel.ts` draws 30 of the pictures shown in a second into a canvas of the window's shape (up to 1280 px, sides in sixteens), gives them to the graphics card's own H.264 encoder (WebCodecs, 6.5 Mbit/s, a key picture every second) and keeps the last 10 to 11 seconds: some 8.5 MB, never more than about 14 MB, and 2 MB of sound. The controls are not in it; the dissolve between two views, slow motion and the dragon's eye are, as they were seen.

- **It gives way first.** `Leisure` in `lib/Clip.ts` films along only after four seconds in which the display ran evenly, at full quality, and stops within three seconds of uneven pictures, before `AdaptiveQuality` makes anything plainer; then it waits, longer every time (20 s, a minute, five), and after the fourth stop leaves it. It does not film along on phones, with a finger as the pointer, with four processor threads or less, below a quarter of the battery off the mains, without an encoder in hardware, in a hidden tab, or after fifteen minutes without anybody. There the button says **Film 10 s** and films the next ten seconds, with a small countdown; a second press stops, and keeps what there is from three seconds on. Without WebCodecs the browser's own recorder does it (MP4, or WebM where that is all it writes); where that is missing too, there is no button.
- **The file.** `lib/Mp4.ts` writes it: everything about the film before the pictures, each picture with its own true time (a display of 60 or 144 Hz never hits a thirtieth of a second), colours as the encoder names them. `tests/clip.test.ts` reads it back by the rules of the format and, where ffmpeg is installed, compares every picture and sample.
- **Sound**, if it is switched on, is taken off the audio thread as it is and becomes AAC only when a clip is made. `lib/SoundTrack.ts` places it by the readings of both clocks in every step of the simulation. Encoders begin with a silence of their own and do not say how long; `lib/Ear.ts` finds out by sending one knock through and back. In the film a knock lies -7 to +25 ms from its picture. Where the browser offers no AAC encoder the clip is silent.
- `?clip=0` never films along, `?clip=1` does so on any device whose encoder allows it, `?clip=record` uses the browser's own recorder. It does not film along with `?ui`, `?capture` or `?frames`.

`lib/View.ts` keeps the visitor's place, mode and limits while another picture is shown. `tests/camera.test.ts` and `tests/camera-hunt.test.ts` film the dragon at rest, asleep, walking and hunting, and check every picture against the real meshes and the skin as it lies; `SEED=100` before the command makes other films. `tests/dragon-eye.test.ts` does the same for its own view.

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
| Hornworm steps: [Trimmer & Issberner, 2007](https://pubmed.ncbi.nlm.nih.gov/17438205) and [crawling level and upright](https://pubmed.ncbi.nlm.nih.gov/19411539/). The claspers at the rear step first, then each pair of prolegs in front of them. | The worm's rings stand still or are carried forward in one wave from the rear. Its pace (about 3 mm/s) is chosen by eye. |
| Reptiles and balls: a [soft-shelled turtle that pushed a ball about with its nose](https://nifplay.org/resources/library/problem-reptile-play-environmental-enrichment-play), and [monitors given a food ball](https://trace.tennessee.edu/utk_gradthes/5259). Neither is a bearded dragon. | The dragon looks, licks, pushes a few times with its snout and loses interest. It is a guess for this species. |
| [Smith et al., 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4920320/): in company the beard darkens within seconds to minutes; dominant animals bob the head, push up and darken, submissive ones wave an arm or flee. [Dickerson et al., 2020](https://doi.org/10.5061/dryad.fxpnvx0q3): the darker beard tends to win. [Frohnwieser et al., 2016](https://doi.org/10.1007/978-3-319-43488-9_2): head bobbing filmed by motion capture is highly stereotyped. | What the dragon shows its image in the mirror, and which of the two answers it gives. No timings of the bobs and no experiment with a mirror and *Pogona* were found: their rate (2 to 3 a second, slowing to 1), their height (about 12 mm) and how soon it tires of its image are estimates. |

Visual references include the XROMM paper's two fluoroscope views and its looped forelimb reconstruction, plus Taronga's resting/perching and feeding presentation. Edited, slowed and looped footage is used for posture and limb sequencing; it is not treated as an unedited timing measurement. Speeds between the measured examples, acceleration, turning limits, tail stiffness, breathing and normalized internal drives remain engineering estimates. This is a behavior-informed animation, not a validated physiological model or husbandry guide.

## Controller ownership and regression checks

`LizardBrain` chooses activities, routes and desired motion. `LizardRig` owns the accepted root pose, support constraints, anatomical limb frames and committed foot transfers. `FootTransfer` gives each transfer a continuous start and touchdown. Gait phase requests a lift; it cannot skip a foot partway into its arc. A deterministic candidate budget spreads difficult foothold searches across ticks while existing feet remain planted. Unfinished transfers report recovery needs back to navigation.

The independent head solver checks an envelope of the actual head, neck and jaw mesh and raises the short neck without moving the shoulder supports. A near target crossing behind the neck cannot flip gaze between opposite limits. Jaw opening is eased. Tongue reach has a bounded direction and excursion. `PreyContact` tests the swept mouth/tongue against the insect's body after the final pose is accepted and rejects contact through hardscape. Prey under the chin triggers withdrawal; an insect repeatedly escaping across ledges may be left alone after a bounded pursuit.

`DragonNeeds` tracks illustrative satiety, thirst and fatigue. Feeding and drinking change those drives; supported rest reduces fatigue. Temperature and environmental light retain their existing role. The simulation now runs in real seconds rather than applying a global 1.5× multiplier to physiology, behavior and gait together. Render interpolation remains separate from the 60 Hz contact solver and 120 Hz tail solver.

The habitat tour and obstacle hunts sample rendered head, jaw, neck, trunk, feet and limbs in addition to controller targets. Separate tests cover lift-off continuity, different fore/hind duty factors, physical capture, gaze singularities, needs, tail stability and varied display cadence. `node --import tsx tools/measure-gait.ts` reports actual distance, cadence and support ratios on level ground; those values are simulation measurements, not additional biological evidence.

### It notices you, 26 December 2026

The pointer, or a finger on the screen, is a hand outside the front glass. The dragon sees it late (0.3 to 1.2 s), follows it with one eye in small jumps with holds between them, and turns its head only when the eye can no longer reach. It tires of a hand that waves on after half a minute or so, forgets one that rests, and is fresh again after a minute or two. Hunting, eating, climbing and sleep come first. `lib/Attention.ts` holds what it makes of the visitor, `lib/Notice.ts` turns pointer, taps and the key K into that, and `LizardBrain` does the moving. While nobody is about, `brain.guest` is null and nothing of this runs.

How far it trusts the visitor shapes the answer. A wary dragon lies low, backs off or darts away from a fast hand, ducks from a stroke, and now and then waves a forepaw. One at ease tilts its head, comes to the glass where the hand rests, and looks out. A tap that hits neither dragon nor tool knocks on the pane: a dull sound, a fingerprint that fades, crickets that fall silent, a flick of the head. Several knocks in a short time make it warn: broadside, high on its legs, ribs spread, mouth open, the beard pushed out and black, a soft hiss. It holds that for some seconds, then calms down or goes to the hide; the black fades within about 25 s. Food it swallows and strokes it accepts build trust, pestering costs it.

The beard is pushed out in the skin's vertex shader (`lib/Beard.ts`), and the open mouth has a lining and teeth of its own (`lib/Mouth.ts`); neither costs anything while the mouth is shut and the beard flat.

| Evidence | Consequence for this simulation |
| --- | --- |
| [Australian Museum](https://australian.museum/learn/animals/reptiles/central-bearded-dragon/): faces an intruder with mouth wide open and beard puffed, swells its body and hisses; arm waving appeases. | The warning, the hiss as its only voice, and the wave of a wary animal. |
| [Head and eye movements of *Pogona*](https://pmc.ncbi.nlm.nih.gov/articles/PMC13754232/): shifts in jumps, long holds, each eye often by itself, larger shifts with the head. | One eye fixes in jumps, the head follows more seldom. |
| [Dickerson et al., 2020](https://doi.org/10.1016/j.anbehav.2020.10.014): how fast and how far the beard darkens predicts who wins a contest. | The beard blackens early in the warning. |

No source gives the seconds of darkening and fading, of tiring, or the number of knocks it bears: about 2 s, 25 s and four or five knocks (many more once it trusts) are estimates.

### Winning its trust

Trust runs from 0 to 1, starts at .1 and is kept in this browser only (`lib/Trust.ts`). Under the word in the header a thin line in four lengths, one for each word, shows how far it has come; a tap on it says what helps just now.

What a kindness is worth was set by simulated visits, not by observation of real animals. A cricket, hornworm or roach eaten counts .09, a blueberry .05, a meal of fresh greens .06 (once a minute), an accepted stroke .03 (every 20 s). Six insects fill it up for some minutes, so the rest of the way is greens and strokes. In eleven simulated visits with varied food, greens every two or three minutes and a stroke every 30 to 60 s (six of them with a blueberry still at .09), it went from .1 to .85 in 7 to 10 minutes in eight; the other three were stopped earlier, at .84 after 8 minutes and at .75 and .76 after 11. A second visit that begins hungry at .62 took about a minute. Up to .33 it ducks from a hand, and the page speaks of food instead of strokes. What the page says of anything dropped in depends on whether the dragon is asleep, full, tired or up on its ledge.

`tests/controls.test.ts` checks those sentences, strokes, and what the pointer does with the ball; `tests/visiting.test.ts` checks how trust is kept.

### Hornworm, roach, blueberry and a ball, 26 December 2026

**Feed** also has a hornworm, a roach and a blueberry, and **Play** a cork ball. What the brain hunts is a `Prey` with a table entry for its kind (`lib/Prey.ts`): how it is spoken of, how big and how crisp it is, how many bites it takes. The hunt itself is the one for crickets, unchanged for them.

- **Hornworm** (`Hornworm.ts`): thirteen rings on a trail, so that a ring that stands does not slide. It is no trouble to catch: jaws that close on any part of it have it. It takes a few large, wet bites, and hangs out of the mouth meanwhile. Left alone for some minutes it digs itself in.
- **Roach** (`Roach.ts`, `Crannies.ts`): runs in bursts along edges to the nearest low roof, under the log or the ramp. The dragon looks where it vanished, waits, and goes about its day. The roach comes out again, bolder and slower each time, and digs itself in if it is never caught. How fast a dubia roach runs we found no measurement of: 0.34 m/s is chosen so that a dragon sometimes loses it.
- **Blueberry** and **ball** (`Round.ts`, `Rolling.ts`): real rolling with weight, bounce, and drag in the sand. They give way to the dragon and never push back, so neither can block it. The ball is flicked by a tap or a short drag, or rolled past the dragon with N.

At most three worms, three roaches and five berries are in the case at once. Their looks are made in idle moments after the start, or when first chosen if that comes sooner; in the case there is nothing of them before that.

### Your hands, 26 December 2026

*Play · Your hands* lays the visitor's two hands, palms up, in the open sand. What follows depends on trust. Wary, the dragon keeps some 40 cm away and watches; curious, it comes to the finger tips and tastes them; at ease, it lays its chin on them; trusting, it climbs across both palms, settles, is lifted 12 cm, looks about and at the visitor with its lids sinking, is let down again and walks off over the other side. A tap on the sand moves the hands, choosing them again or Escape takes them out, always after the animal has stepped off; asked to, it does so at once. Following it about with them, or pulling them away under it (a second tap within six seconds), costs trust. `?trust=0..1` sets the trust for one visit without saving it.

Two hands, because one is too small for it: the dragon is 22 cm from snout to vent, a palm is 9 cm wide. Lying across two, little fingers touching, its four paws stand on the palms and only the tail hangs over, the whole body carried from below, and the animal free to come and go.

- `lib/HandField.ts`: a hand 19 cm long as a distance field (rounded bones and pads, blended), meshed when it is first wanted by a worker beside the page (`HandWork.ts`), or, where there is none, in the page a little at a time (`HandShape.ts`). The solid the dragon stands on comes from the same field in coarser cells, with the furrows between the fingers bridged as a paw bridges them.
- `lib/HandLook.ts`: skin (folds, veins, finger ridges, nails, light that comes out of the shade redder) and sleeves, which run on to the visitor's shoulders, leave by the edge of the picture and thin out softly close to the camera.
- `lib/HandManners.ts`: what the dragon makes of it, as the brain's modes `hand` and `held`. Night, prey, meals and warming up come first, and it loses interest after each visit.
- `lib/HandVisit.ts`: the tool, the hands' movements and the lift. The lift exists only in the picture: in the simulation hands and dragon stay on the sand, and both are drawn higher by the same movement just before each picture. Only the tail's floor sinks with it, so that the tail really hangs.

`tests/hand.test.ts` and `tests/hand-manners.test.ts` run whole visits in the real case: every level of trust, nightfall in mid-air, hands torn away or asked to leave while it climbs, with the usual limits for paws, skin and leaps, and check that nothing is left behind in the ground or the maps.

### The field journal, 26 December 2026

**Journal** (or **J**) opens a naturalist's notebook of what this visitor has seen the dragon do: 28 pages, one for each `Moment`, with the day, a picture taken at that instant and a few sentences on why real bearded dragons do it. What has not been seen yet has a hint. There is no count and nothing to win.

- **Seen means seen** (`lib/Sightings.ts`). The act must be well under way, the page visible, and the head (in the hide, the hind part) inside the view, not covered by the page, not behind stone, wood or the dragon's own body, and the trunk at least 55 px long. What it is about must be seen too: the raised paw, the prey in the jaws. The dragon's own eye does not count, nor does a film that has run for ten minutes without anybody touching anything.
- **The instant** (`lib/Journal.ts`). Each instant gets a mark for the act, the angle and the size. At first only a very good one will do; the longer the act goes on, the less good it need be. A clearly better picture later replaces a poor one, without a word; the date stays that of the first time. Parts that know their own moments report them through `app.moments`; the journal then waits until the dragon can be seen.
- **The picture** is the visitor's own view through a longer lens. Cut out of the screen's picture it would be a smudge, since from in front of the case the whole animal is some 200 px long. So the instant is drawn once more just before the screen's own picture, only the part of it with the dragon in it, at 560 × 420 px; neither the screen nor a clip ever shows it. It is fetched and packed as a photograph is (`lib/Picture.ts`), and the page does not wait for that.
- **What is kept.** Dates go through `lib/Kept.ts`, pictures (WebP, or JPEG where the browser cannot write that) into this browser's IndexedDB (`lib/Album.ts`). Without room or permission the note still counts. “Start a new journal” removes everything, also from another window that is open. How good a picture is, is written down once it is stored.
- `?journal=new` gives an empty journal for one visit.

| What the pages say | Source |
| --- | --- |
| A dark back warms a cool dragon some 22 minutes sooner (a model); the black beard is for company, not for warmth | [Smith et al., 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4920320/) |
| Drinks rain that runs along its back, waves to give way, bobs and blackens to claim a place, digs its nest and fills it in, is about early and late in the heat | [Australian Museum](https://australian.museum/learn/animals/reptiles/central-bearded-dragon/) |
| Termites on the wing were more than half of the food, plants about a sixth | [Oonincx et al., 2015](https://research.wur.nl/en/publications/the-diet-of-free-roaming-australian-central-bearded-dragons-pogon/) |
| Two states of sleep in turn, every 80 seconds, some 350 times a night | [Shein-Idelson et al., 2016](https://pubmed.ncbi.nlm.nih.gov/27126045/) |
| The male whose beard darkens faster and further is the likelier to win | [Dickerson et al., 2020](https://doi.org/10.1016/j.anbehav.2020.10.014) |
| The beard is pushed out by the bones of the tongue (in a near relative) | [Throckmorton et al., 1985](https://doi.org/10.1002/jmor.1051830305) |
| Uneasy after five minutes or more of gentle handling | [Stockley et al., 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7698070/) |
| Opened a door as they had seen another one do it | [Kis et al., 2015](https://doi.org/10.1007/s10071-014-0803-7) |
| Touches more with its tongue in strange surroundings | [Moszuti et al., 2017](https://core.ac.uk/download/80684201.pdf) |
| Many of 36 followed by radio wandered on | [Wildlife Research, 2021](https://publish.csiro.au/WR/fulltext/WR20152) |
| Without scales they lose water about twice as fast | [Sakich & Tattersall, 2021](https://doi.org/10.1242/jeb.234427) |
| The bloom of a blueberry throws back blue and ultraviolet; a dragon of the same family has cones for ultraviolet (not shown for this one) | [Middleton et al., 2024](https://doi.org/10.1126/sciadv.adk4219), J. Exp. Biol. 218:1556 (2015) |
| A hornworm is more than eight tenths water | [Diet study of *Manduca*, 1988](https://deepblue.lib.umich.edu/handle/2027.42/27572) |

### Misting and a warm bath

- **Mist** (menu *Play*, key W) stays in hand: press and hold to spray, a tap gives one puff. What is hit gets wet where it was hit: scales darken and carry beads, sand darkens and dries within minutes, drops hang on leaf tips and run down the front glass, and the humidity reading rises and falls back. The dragon shuts its eyes, lifts its head, licks its snout and drinks what gathers there, or a drop off a leaf nearby. A wary one, or one that has had enough, walks out of it. Asleep it sleeps on. Crickets hop away.
- **Warm bath** (menu *Play*) sets a stoneware dish of 48 by 35 cm into the open sand, its rim 23 mm high, and takes it away again when chosen once more. The dragon looks, tastes the water, wades in and lies down for about a minute, laps, stirs a forepaw, climbs out with legs, flanks, tail and chin dark and glossy, the back drier, and leaves wet prints. It may also decline, and then the page says so. The dish never comes down on an animal or on a ball or berry, and is lifted only when the dragon is out of it; dismissed, it is climbed out of at once.
- **How it is made.** The dish is a solid like the stones, and the dragon walks into it with the same foot contacts as everywhere. The water bends what lies in it, mirrors what stands over it and ripples where a leg or the tongue meets it. Nothing of this is built before its first use, and a case nobody sprays or bathes runs exactly as before.
- **Sources.** Pet-care guides advise shallow water of about 85 to 92 °F for an adult, 1 to 2 inches deep ([Cuteness](https://cuteness.com/article/give-bearded-dragon-bath), [PangoVet](https://petcorner.pangovet.com/pet-health-wellness/bearded-dragons/how-to-bathe-bearded-dragons)); the Royal Veterinary College calls bathing [optional](https://rvc.ac.uk/Media/Default/Beaumont%20Sainsbury%20Animal%20Hospital/EXOTICS/Animal%20Care%20Factsheets/Bearded%20dragon%20care%202024%20jh.pdf). The dish here holds only 15 mm, less than those guides say, because the rim must stay low enough to be walked over. No study of how the animal behaves under a sprayer was found: that part, and all timings, are illustrative.

### Shedding its skin

- **What is seen.** First the colours turn dull and milky, on the lids too. Then the old skin works loose in some 130 patches, one after the other, tending to go from the head to the toes and the tail tip: thin, whitish sheets with every scale in them, their edges following the scales, flaps lifted and curling off the body, bright skin beneath. A piece that comes off falls, lies on the sand for a few minutes and is slowly covered; a tap takes it away. Water loosens it: a bath or some mist, and what is wet tends to come off next. Between times the dragon goes to a stone or the log and rubs a cheek along it with small, slow pushes, on planted feet; skin comes off there.
- **When.** The first time once you have watched for about eight minutes in all, or come back after some hours; from then on about once a week. It lasts some 17 minutes of watching and goes on, much more slowly, while you are away (about two and a half days in all). This browser remembers how far it is. `?shed=0..1` shows a shed as far on as that and lets it go on from there. In two windows the one that is further on counts.
- **How.** `ShedSkin` cuts the skin into pieces and holds the shader, `OldSkin` the materials and the loose skin (a second mesh on the same bones, of only those triangles that stand off), `Slough` a fallen piece, cut from the posed skin itself, `ShedCourse` when what happens, `Rubbing` the behaviour. All of it is made shortly before it is needed, and taken off afterwards; otherwise the dragon's own material is in use and nothing is computed but a clock.
- **Sources.** The Purdue University veterinary hospital describes [shedding in reptiles](https://vet.purdue.edu/hospital/small-animal/articles/shedding-in-reptiles.php): the skin looks dull first, lizards shed in pieces, and some eat what comes off (not shown here). That the skin does not renew itself everywhere at once is from work on lizard epidermis ([PMC5879961](https://pmc.ncbi.nlm.nih.gov/articles/PMC5879961/)), of which only a search summary was read. Rubbing on rough things, the help of warm baths and mist, and toes and tail tip as the places where it sticks are from keepers' guides. A real shed takes days to weeks, and an adult has only a few a year: the times here are compressed so that it can be seen at all, and the order, the number of patches and the pushes are illustrative.

### Small habits, 29 December 2026

`lib/Habits.ts` is what it does while it does nothing: it yawns, stretches a hind leg out behind,
scratches its side with a hind foot, rubs its face with a forepaw, and sneezes twice after digging.
The first comes after 9 to 16 seconds of quiet, the next ones about 30 to 70 seconds apart, from a
shuffled bag. A habit begins only when the animal is calm and has time to finish it, and gives way
to prey, a walk, a hand or the night. It throws dice of its own: `tools/soak.ts --no-habits` still
gives the same run as before there were any. The leg work is the digging machinery of
`LizardRig` (`beginDig('stretch' | 'scratch' | 'wipe', side, strokes)`) on three planted feet, with
the toes kept clear of the ground. The hind foot of this model ends about 2 cm short of the head,
so it scratches its flank, and the head is left to the forepaw.

A full gape showed remains of the closed lips at the corners of the mouth; `partLips` leaves them out.

### Small habits from near, 1 January 2027

From in front of the case a yawn is a few pixels high, so the automatic camera goes to see it: the face
for a yawn, a sneeze or a rubbed eye, the whole leg with its toes for the other two, always from the side
on which the paw works.

- **Told beforehand.** `Habits.now` says 1.3 s ahead what comes, on which side, and where the paw will
  work. It looks into the habits' own dice and puts them back, so asking changes nothing.
- **The shot** (`lib/Director.ts`) is framed for the head as it will be held, not as it is, and for the
  place where the paw will be. It stays until the habit is over and a second more. Prey ends it at once.
- **Nobody at the page.** If nothing has been touched for some seconds, a habit calls the film in
  (`Watching.habits`) instead of waiting for the usual time. Not with a view of one's own, an open menu,
  something in hand, the film switched off or reduced motion asked for, and not when its best part is over.
- **A sneeze shows** (`lib/Sneeze.ts`): fine drops and a breath of mist leave the nostrils in every step of each
  blow (`Habits.onBlow`), for some tenths of a second. Before, the head only ducked. What draws them is made, and
  drawn once unseen, while it draws breath; the tongue is drawn with the page's first picture for the same reason.
- **The journal** has a page for each. Its pictures wait for the widest gape, the breath, the leg
  at full length and the paw at its work. Journals begun earlier stay valid.

What the pages say rests on these: gaping half the time at 36.9 °C and always at 40 °C
([Tattersall and Gerlach, 2005](https://journals.biologists.com/jeb/article/208/17/3321/15734/Hypoxia-progressively-lowers-thermal-gaping));
the use of yawning is disputed ([a study of sea lions](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6872524/));
a leg stretched with the sole up only after rest, by other lizards
([PLOS One, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12140227/)); rubbing along stones
([ethogram](https://www.mdpi.com/2673-5636/5/3/30)); mites on wild lizards
([survey in Morocco](https://www1.montpellier.inrae.fr/CBGP/acarologia/article.php?id=4600)); salt glands and sneezing
([a veterinary practice](https://www.safarivet.com/care-topics/reptiles-and-amphibians/bearded-dragon/)).
That old skin itches is keepers' knowledge, and the third eyelid general anatomy. No study of scratching
with a hind foot or of rubbing the face with a forepaw was found; the page on the face says that little is
written about it. `tests/habit-film.test.ts` covers the camera, the calling in and the journal.

### Scales seen aslant, 29 December 2026

From a low angle one pixel covers a long thin strip of skin. The relief of the scales used to be
faded out there, which made the crown look like plastic. The skin shader now takes up to seven
samples along the strip (five on the body), weighted by how much each faces the eye.

### Life goes on while you are away, 26 December 2026

Whoever comes back after twenty minutes or more finds that time has passed: greens eaten and the rest gone limp, the tracks of its last walks, often a hollow it has dug, and the dragon somewhere else than it was left. It looks up, and one sentence says what happened. After more than a day it is hungry: it comes to the front, or goes straight to the dish once there is something in it, and takes up to twice as many mouthfuls before it has had enough. Nothing worse ever comes of a long absence. At night it is simply asleep in the hide.

On leaving, and once a minute, the browser keeps the time, how full and how limp the dish was, how hungry the dragon was, where it stood, and what still ran about (`bearded-dragon-away`; nothing leaves the browser). The same absence always gives the same past. `?away=<hours>` shows one, `?away=<hours>,<number>` another one. With `?trust=` nothing of this happens.

Nothing is simulated in secret. `lib/Meanwhile.ts` decides what happened in the last twenty minutes, from which something can still be seen; `lib/Trail.ts` lays the marks of those walks straight into the sand, along routes of the navigation, steered as the brain steers, with each paw where the gait puts it (against 950 recorded steps, half lie within 2 mm, in turns within 4 mm) and the tail drawn behind. They are the same prints, grooves and scoops as the live ones, and age the same way. The page itself opens some 10 to 30 ms later for it.

The same happens on a page left open in a background tab, beneath a short dissolve. If a mirror, the bath or the hands are in the case, or the dragon sleeps, it stays where it is and only the greens have gone down.

It never lies in the hide facing out: with 32 cm of tail in a den 21 cm deep it does not fit. It lies with its nose in, as when it goes there itself, or in front of the opening looking out. That a full dish lasts about nine hours, that greens go limp in about ten, and how hunger grows are estimates without a source.

### A desert thunderstorm

*Play · Thunderstorm* (T) lets one come up, a good minute long, as a keeper's storm effect would: cloud comes over in the picture behind the case, the lamps go down, lightning flickers and then strikes on the plain before the mountains, and grey curtains of rain hang far out. It rains in the picture only, never in the case. Choosing it again calls it off within some seconds; no second one begins while the last still moves off. `?storm=1` has one come up as the page opens.

- **The dragon.** At the first far light it stops, head high, and looks. When a fork strikes it runs for its hide, stops once before the door to look back, and goes in head first with the next one; inside it lies flat, shuts its eyes and flinches at near thunder. Afterwards it backs out, looks about for a while with its tongue going, and returns to its warm place. A mouthful or a climb is finished first. Asleep it is woken by near thunder only, and sleeps on. Trust makes it calmer, and so does having just been through one (forgotten in seven minutes). The course of the storm waits for it, but never for ever. That reptiles make for cover in bad weather is common knowledge among keepers; how a bearded dragon takes thunder has, as far as we know, not been studied, so this is an informed guess.
- **Who does what.** `lib/StormCourse.ts` is the weather as numbers, without page or animal; `lib/StormFear.ts` what the dragon makes of it, by what the brain can do anyway; `lib/StormSky.ts` the sky; `lib/Wind.ts` the plants; `lib/Storm.ts` brings them together and sets the lamps (`climate()`, at the end of `applyClimate`).
- **The sky** is drawn in the shader of the printed sheet: two layers of cloud above the skyline of the photograph (`lib/Skyline.ts`), rain that stands before the mountains, and a forked channel made anew from a number each time. The sheet that has all this is a second material, made when the Play menu is opened and hung up only for the storm, so the usual one costs what it always did. Near lightning lights the case, with real shadows, by lending the cool lamp, which is out just then: no light is added and no shader made anew.
- **Flashes.** At most two in any second (three are the limit for photosensitive viewers), never a white screen, and only a faint light on the room's wall. With `prefers-reduced-motion` nothing flickers: the clouds glow slowly, no fork is drawn, and the view keeps its height.
- **The view** from across the room sinks a little while the cloud is there, until the sky is seen under the front rail; a view of the visitor's own stays where it is. The automatic camera does not begin by itself until the worst is over; where it is running, it shows the whole case for the first forks of each storm (`Set.wild` in `lib/Director.ts`), and lightning strikes within what it shows. Bath, hands and mirror go out first and stay out until then.
- `tests/storm*.test.ts` send the dragon in from nine places, from sleep, from a hunt, a meal, a hollow half dug, the hands, the bath and a mirror, and with the furniture the other way round, under the same limits for sliding paws and stone as everywhere, and count the flashes of four hundred storms.

### One big thing at a time

Bath, hands and mirror share the open sand, so only one of them is in the case (`lib/Stage.ts`). Choosing another sends the first one away; the newcomer waits until nothing of it is left, and one sentence says so. A later choice takes the waiting one's place, and choosing the waiting one again calls it off. The dragon walks clear by itself, tail and all, within some ten seconds, a little longer if it has to be let down first or is on its way to bed. If a place does not come free, the page says so instead of waiting for ever. `tests/stage.test.ts`, `tests/stage-quick.test.ts` and `tests/stage-wait.test.ts` go through every change in the middle of tasting, lying, climbing, being held and bobbing, also with nightfall, sleep or a fright between, and compare ground and walking maps bit by bit with those before.

### Moving the furniture

- **What it is.** *Move the furniture* (menu *Play*, key V) shows the case from higher up. The warm ledge, the cool hide, the driftwood, the dish of greens and the water bowl are dragged over the sand, or chosen with Tab and moved with the arrow keys; lamps, UVB tube, contact shade, plants and small stones go along or make way. If a piece needs room, the others move over; where there is none, it stops and the page says so. *Done* keeps the arrangement in this browser, *As it was at first* is the first one, *Cancel* (Escape) changes nothing. The dragon and all that runs or rolls about are out of the case meanwhile, as they would be with a real keeper, and its time stands still.
- **How it is made.** Everything the dragon walks by hangs from the five points in `lib/Layout.ts`, and is worked out once, when the page opens. It stays so: a new arrangement is kept and the page opens anew with it, behind a picture of the case as it was left. Hour, colour, hunger and the leaves already eaten come along; crickets, berries and the ball do not.
- **Where things may stand** is one rule, `refused()` in `lib/Places.ts`: steps of 2 cm (so that a stone lies the same on the grids that carry the feet), the front third open, a dish by each end pane, and between two pieces either room for the whole animal or a gap that is closed to it. `tests/arranged-fixture.ts` builds the real stones of any arrangement and lets the dragon live there: lamp, hide and out again, greens, water, crickets, glass, night, with the limits of all other tests. The rule was narrowed until that went well: 36 arrangements drawn at random and 36 with a piece at the end of its range, five to eight minutes each, without a fault. Two of them are in the test suite. When the page opens, `livable()` asks the map once more for the ways to lamp, hide and dishes; without one of them the first arrangement comes back.
- **To try one out:** `?layout=ledge:0.34,hide:-0.605,log:-0.38` (centre of each piece in metres from the middle of the case, `piece:x:z`; what is not named stands as at first; pieces are `ledge`, `hide`, `log`, `greens`, `water`). Where the browser can keep nothing, *Done* opens the page with this address.

### Lighter on phones, 26 December 2026

No real phone was at hand. Everything here was measured in headless Chrome at a phone's size (390 x 844, three pixels to one) with the processor slowed down; `?report` is there to be photographed on a real one.

- **`?report`** lays a small panel over the picture: pixels, quality level, pictures per second (the usual one and the slowest 5 %), how much of real time the animal lives through, time to the first picture, time the hands took, the graphics card, memory where the browser tells, and WebCodecs. Nothing is kept or sent, and without the address its code (`lib/Report.ts`) is not even fetched.
- **The animal at rest** costs 3.1 ms a step instead of 7.1 (one desktop computer, thirty seconds under the lamp). What a tail or paw at rest asks about the stones is remembered from the step before, with how far it may move until it has to be asked again (`TailContacts`, `Footholds`, `LizardRig.limbObstruction`). The answers are the same to the last bit: the seeded runs are unchanged.
- **Your hands** are made by up to three workers side by side (`HandWork.ts`), begun when the Play menu opens or, for a dragon that trusts its visitor, in a quiet moment. Same shape and skin, number for number. With the processor four times slower they are seen 2 s after they are asked for, or 0.4 s if the menu had been open for a moment, and lie in the sand after 7 s or 5 s; Chrome does not slow workers down, and with workers as slow it would be about 1.5 to 3 s more. On a device too slow for the animal's time they reach in by the visitor's clock. Past 2 s a line says that they are not ready yet.
- **A photo** is drawn into a plate beside the screen, fetched strip by strip once the graphics card is idle, and packed in a worker (`Picture.ts`, `PhotoWork.ts`; `packed` serves any other picture too). It takes 3 to 9 ms of the page at a time. The first one can still hold up one picture by about 80 ms, later ones none at phone size.
- **Drawing.** The salad and the frame are drawn as one thing each (`Merged.ts`), the flat glass once instead of twice: 185 drawing commands a picture instead of 377. The graphics memory at phone size went from 324 to 222 MB: shadow maps without an unused colour picture, no unused depth, the branch's pictures at 1024 pixels on small devices.
- **Loading** asks the stones about the plants' leaves 11 thousand times instead of 3.2 million, for the same answer, and its noise is three times as fast.
- **Under a thumb** (`phone.css`, `lib/Phone.ts`): targets at least 44 pixels high, text at least 11, nothing under the notch or the home bar upright or on its side, no page that zooms or is pulled along, sound that goes on at the next touch after a call, and an offer to start again if a phone does not give the graphics card back.

`tests/light.test.ts` puts the same questions to what remembers and what does not.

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

### No halt at a first use, 26 December 2026

Three.js makes a shader the moment something is first drawn with it, and the picture waits. The first cricket cost a frame of 240 to 370 ms that way, the start of the automatic camera up to 140 ms, the first flare of the beard 50 to 75 ms. `lib/Ahead.ts` now has the graphics card make them beforehand, beginning a second and a half after the first picture, one small piece at a time in idle moments: cricket, hornworm, roach, blueberry and its juice, ball, the beard's shadow, the print of a knock, and the depth of field.

- **Shadows too.** `renderer.compile` leaves out the shaders that draw shadows. `Shaders` compiles a stand-in with the same mesh for every sort of shadow a part can throw, so nothing is left to be made when it appears. `Post.begin` and `Post.prepare` do the same for the finishing of the picture, on the triangle that is really drawn.
- **Wanted sooner.** What is asked for before its turn is there and moves at once, but is not shown until it can be drawn; the automatic camera begins without its blur. The simulation knows nothing of either.
- **Measured** (headless Chrome, one desktop computer that was busy with other work, high quality): some ten seconds after the start none of these first uses makes a new shader, and the first cricket's longest frame was 24 to 43 ms in most runs. Single longer frames remain in both versions, with no shader involved. Making it all costs one or two frames of 60 to 80 ms some two seconds after the first picture. (For photos see *Lighter on phones*.)
- **After a lost graphics card** everything is made anew, first what the picture needs, the rest in idle moments. Tried with the automatic camera running and with prey about. `tests/ahead.test.ts` covers the order, the waiting and the kinds of shadow.

### The closed eye, 26 December 2026

`lib/Eyelids.ts` makes both lids of an eye as one ring of skin whose inner edge is the opening; the graphics card shapes it from how far the eye is open, so the baked body is untouched and there is no further draw call. The corners stay in place and the lower lid does about three quarters of the closing, so the lids meet in a slightly arched line high on the eye. Rows of small granular scales run with the edge and come up out of the socket with it instead of stretching, larger towards the face; the outermost row is a little pointed, those of one lid fitting between those of the other. The edge is a rounded lip lying on the eyeball: nothing shows through at any opening. Colour form, warmth of the skin, wet and dust are those of the body. Fully open, the eye keeps its former lids; the finer skin comes in over the first fifth of closing.

At night the spines no longer glow from a lamp that is off, and the nostrils are holes with a rim, dark by day too (`lib/LizardModel.ts`).

That the lower lid of lizards is the movable one, rising to close the eye, is from [WikiVet](https://en.wikivet.net/Parietal_eye); that both lids are scaly, the upper the shorter, from a study of another agama, *Trapelus mutabilis* (Assiut University, read only as a search abstract). No measured description of a *Pogona* lid was found: number, size and rows of scales are judged by eye. `tests/eyelids.test.ts` checks the pieces of the shader, the socket, the net, the time it takes (under 5 ms) and a blink.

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
