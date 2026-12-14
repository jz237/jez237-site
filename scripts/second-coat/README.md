# The Second Coat

A real-time film and walkable Port Richmond street. The film lasts 10 minutes 50 seconds. The shop, its neighbors and the history of the painted V are fiction. See [the reference sheet and asset ledger](credits.txt) for what informed the set.

## Play locally

Open **index.html** in a current Chrome or Edge browser with hardware acceleration and WebGL 2 enabled. Keep the folder together. The web build includes the rendering library, materials, fonts and audio generators. It needs no server, network connection, account or key. If you have the GitHub source checkout, run the build below first.

Choose **Watch film** or **Explore the street**. Audio starts on interaction. The top right menu opens chapters, settings, controls and field notes. The [shop drawings page](lettering.html) compares the two edges and links to six editable SVGs. You can also open it from Field notes. Move the pointer or tap to wake idle controls. Turn on Smoother in Settings for a lower render resolution.

## Follow the new cut

- At [0:18](index.html?t=18), rain gathers above a mortar joint. One drop slips down the gold edge. The view pulls out to the V, crosses the street and returns as the painter rises on the scaffold. Watch the [loaded brush](index.html?t=64) spread against the wall.
- From [2:54](index.html?t=174), follow the unlit glass, copper wire and porcelain supports through the lighting test. At [3:30](index.html?t=210) the view clears the roofs and takes in the freight yard, water towers and a demolition site.
- Follow the [red coupe](index.html?t=245.8) along the new road. Look for the outline of a stair on the [exposed wall](index.html?t=259). A [pigeon](index.html?t=271.62) flies in, fans its tail and settles on the sill.
- At [4:54](index.html?t=294), the rollers feed yellow vinyl over the pencil pattern. Then follow the cut and the transfer.
- At [6:51](index.html?t=411) Iris starts the wide-format inkjet. Watch the carriage cross the roll and the bridge appear above the words River Line. Choose **Places** and **Large-format printer** to stand beside the machine and see it printing continuously.
- At [7:29](index.html?t=449), watch the water recede across the old threshold. During the [rise above the port](index.html?t=545), look beyond the ship for the boats at the slips, the suspension bridge and lights in the upper floors.
- At [10:12](index.html?t=612), the second painter reaches the original gold edge. Watch the [turn of the brush](index.html?t=618) at 10:20. The camera looks up past the handle so you can see the thumb and two fingers rolling the brush just above the ferrule. The tips trail down on the upward pull, straighten as the pressure comes off and trail up on the return. The fresh stripe stays on the wall. The camera draws back past the [lift](index.html?t=632).

## At the sign bench

Jump to [the transfer](index.html?t=321), then tap the picture to hear the shop. One worker steadies the work while the other makes two final passes over the mask. They pick up the corners at different times and the flexible V releases from its liner. At [5:24](index.html?t=324) the installer holds the loose margin off the glass with his left hand. He works away from the hinge on the right, alternating down and up. His left hand releases as the last two of seven strokes approach. Each run covers 900 mm. The 168 mm felt edge shifts by 126 mm between strokes. At [5:32](index.html?t=332) he starts the corner, steadies the free edge and takes a fresh grip twice. The trailing tape curls and drops as the V comes into view. The [studio notes](studio/README.md) explain how we tracked the squeegee in a real installation.

Open the [felt close-up](index.html?t=324.94&pause=1&edge=1). The readout shows minutes, seconds and frames. Use the two buttons beside it or press comma and period to move one frame at a time at 30 frames per second. The toe flattens under load and recovers at each turn. Choose **Wide** to check both hands or **Edge** to return to the close-up. Play resumes the normal camera.

Press Space to stop any shot. During a staged performance, press X to hold the pose and move around it. The frame keys also work from the new angle within the held sequence. Try the [paint brush](index.html?t=67), [crate delivery](index.html?t=118.8&pause=1), [pencil](index.html?t=289), [cyclist](index.html?t=386.3&pause=1), [roll delivery](index.html?t=402&pause=1) or [restoration crew](index.html?t=588). Press X again to return to the film.

## A short route

1. Watch until the rain slips down the painted V. Press X to step out of the film. Press 0 to return to the corner.
2. Choose Places, then Painted wall. Click the padlock. Enter 1926 on the left, turn on Compare and enter 2126 on the right. Drag the seam. Swap reverses the two sides.
3. Try 2026. Choose Loupe and move over the panel. Move the raking light and try all six depths, from bare brick to the outer face. Choose 1×, 1.5×, 2× or 3× to check the marks below the top fixings. Choose Done to restore your previous camera.
4. Visit Shop entrance. Walk through the open door or go directly to Vinyl bench. Tap a detail in the street or choose Follow a place in Places to visit the dated changes. Look for the number over the door, the tiled threshold, marks inside the jamb and a reused iron bracket.
5. Board with Ride. During the first 23 seconds of Chapter VIII, pressing X keeps you in the moving car. Drag to look out either side. Alight at will or wait for the end of the short ride. Visit the roof or river from Places.
6. Resume with X. From 9:55 to 10:10, trace downward along the gold edge to choose the brush or drag sideways to align the blue guide. You can also tap either button. Without input, the brush correction stays. The camera returns to the corner at the end.

## Controls

| Action | Keyboard or pointer |
| --- | --- |
| Pause or play | Space |
| Previous or next frame | Comma or period, or the arrows beside the paused timecode |
| Inspect the felt or both hands | Edge or Wide while paused from 5:24 until 5:32 |
| Interrupt or resume | X |
| Seek five seconds | Left or right arrow in the film |
| Walk | W A S D or touch arrows |
| Turn | Drag or use arrow keys in exploration |
| Lens | Wheel, pinch or Light menu |
| Rise and descend | E and Q |
| Return to corner | 0 |
| Year | Slider, numeric entry or [ and ] |
| Lock lens, compare, loupe | L, C, I |
| Ride or alight | R |
| Menu or back | Escape |
| Mute, fullscreen | M, F |
| Clean view, restore | H, then H or tap |
| Save a clean PNG | P |
| Performance figures | Shift+D |

In exploration the Light panel sets weather, daylight and lens independently of historical time. Clear daylight removes rain, fog, bloom and the color grade. Pressing X during sign work or a featured street performance holds the action so you can look around it. Moving the year releases that pose. The returning rear addition gently moves an observer out of the occupied lane. Quiet stationary view freezes the street and mutes playback. Reduced camera motion uses held views between edits. Share a year, chapter or time in seconds with `index.html?year=1975`, `index.html?chapter=5` or `index.html?t=321`.

## Editing

With Node and npm installed, from this folder run `npm ci` followed by `npm run build`. Open or refresh index.html. The build generates film.js, materials.js, players.js and wardrobe.js. The glTF models and precomputed grip poses are included. The source folder contains no provider credentials.

- `src/art.js` is the runtime master. VALE is drawn from paths. SIGNS and the footer use measured type. The shoulder in the left stroke and the straight alternative are separate paths. [Vale-master.svg](Vale-master.svg) contains the full face with type outlined. [V-cut.svg](V-cut.svg) and [V-guide.svg](V-guide.svg) share one origin and use closed paths. [Vale-electric.svg](Vale-electric.svg) contains seven tube paths. The ferry [panel](River-Line-panel.svg) and [print](River-Line-print.svg) have hidden seam marks and a hidden cut contour respectively. Reveal them in a vector editor. These are film props with illustrative register marks. To change the film, edit the paths in art.js or the bench and neon layouts in shop.js and rebuild. Exported SVG edits remain independent.
- The painted face is 9.60 × 6.40 m at z = −7.989 m. Its upper left is (−0.80, 8.50) and 150 drawing units span one metre. The optical adjustment across the top line scales x by 0.985. The difference at drawing y = 253 after that adjustment is 0.9525 unit or 6.35 mm. It scales with the artwork on the smaller shop proofs.
- `src/drafting.js` draws the bench pattern from the same master. The pencil rides the left stroke in world space. The steel rule has 48 inches between its zero and final marks, with sixteenths engraved along its top edge.
- `src/scoreboard.js` holds the film edit, year curve, views and place histories. Shot coordinates are in metres. `src/changes.js` carries the main object registry and dated alterations. Side lots are built by a repeatable kit with a fixed seed.
- `src/stage.js` and `src/renderer.js` handle geometry batches, surface response, shadows, water and shop reflections, rain and post-processing. `src/block.js`, `src/port.js`, `src/delaware.js` and `src/shop.js` build the neighborhood. `src/filmstock.js` folds the vinyl and transfer tape. `src/transit.js`, `src/coach.js`, `src/cast.js`, `src/tailor.js` and `src/waterline.js` stage the vehicles, people and close performances.
- `src/quill.js` joins brush contact, bristle motion and the stroke on the wall. `src/platform.js` sets the final painter's lift height. `src/bentglass.js` builds the neon test piece.
- `src/industrial.js`, `src/lanes.js`, `src/breaking.js` and `src/remnant.js` build the mills and tell the story of the missing room. `src/viaduct.js` stages the road construction. `src/motor.js` and `src/traffic.js` shape the cars, steer the driver and time each lane.
- `src/pigeon.js`, `src/pinions.js` and `src/plumage.js` couple the landing path, wing joints, tail, feet and feathers. `src/canopy.js` and `src/renewal.js` cover street trees and the adapted foundry. `src/marine.js` and `src/farshore.js` extend the port and the opposite bank.
- `assets/people/` contains 21 fictional residents as glTF 2.0 files, binary buffers and maps. The optional [studio guide](studio/README.md) describes their construction. `pack-actors.mjs` makes two offline bundles from the models. `src/skin.js` handles skinning, facial expression and fabric. `src/kit.js` fits accessories.
- `src/handcraft.js` shapes the shop crew’s hands and hair at load time. `src/workwear.js` shades the nail beds, creases and finger pads and adds folds around the moving elbows. `src/filmstock.js` controls the two-handed peel.
- `src/anatomy.js` solves the shoulders, elbows, hips and knees. `src/grips.js` and `src/grasp.json` position hands and fingers relative to each prop. `src/steps.js`, `src/freight.js`, `src/cycle.js` and `src/riders.js` cover footfalls, two-person carries, the cyclist and passengers. `src/apply.js` couples the felt edge, glass contact, installer and film deformation to a single stroke sequence.
- `src/audio.js` contains the spatial mix and music. `src/foley.js` generates the short dry effects. `src/main.js`, `src/interface.js` and `src/explore.js` coordinate movement, input and playback. The opt-in `?test=1` exposes a local lab object for seeking, camera review and capture.
- `assets/Studio-notes.txt` records the image generation prompt. Licenses for Three.js and all embedded fonts are in assets.

## Scope

This is a real-time 3D interpretation with a scripted cast. The people use articulated bodies, fitted clothing and procedural expressions. Close inserts can use only the arm and hand portion of a rig. Finger contact is fitted to simplified tool profiles. Soft tissue, loose fabric and individual hair strands have no physical simulation. The flood is an animated surface. The distant waterfront is compressed scenery. The sign shop is the enterable interior. The other storefronts use shallow displays and room imagery. The screenplay is condensed in places. The delivery ends with two people lowering the load at the dolly. The final turn through the door is omitted. Some shop work, changes of tenancy and flood preparations are suggested through a small number of props and movements. Vehicle designs interpolate historical references. The street is not survey data or an exact record of any particular service day.

The runtime preloads the cast and shared materials. There is no high-resolution asset stream, ray tracing or physically solved traffic. Compare mode renders the same camera twice. On slower graphics hardware use Smoother and disable Compare when finished.
