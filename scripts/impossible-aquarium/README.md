# The Impossible Aquarium

An original real-time film and explorable reef for [jez237.com](https://jez237.com/demos/impossible-aquarium/). The full film runs for 30 minutes in 18 chapters. The [original ten-minute cut](https://jez237.com/demos/impossible-aquarium/?cut=short) remains available through **Chapters**. When it ends, the water and animals keep moving and you have the camera.

## Live views

- [Endless](https://jez237.com/demos/impossible-aquarium/?view=endless) (J) watches 25 subjects. It uses feeding, motion and nearby disturbances to pick the next view every 15–29 seconds. Each cycle includes all 25 before the first repeat. The last seven subjects stay out of the draw across the boundary.
- [Impossible scale](https://jez237.com/demos/impossible-aquarium/?view=tiny) (K) follows four macro paths on the living reef. Drag or use the arrows to look around. Scroll or pinch to change the magnification.
- Press the period key or tap the arrow above the film controls to advance either tour. Space returns to the film. H hides the controls.
- Under **Field notes → New life**, look for the mandarin dragonet, Achilles tang, Moorish idol, royal gramma, flame angelfish, blue-spotted jawfish, garden eels, harlequin shrimp, brittle stars, button polyps, and feather dusters. **Close-ups** also includes Christmas tree worms.

## Run

Open the built `index.html` in a current browser with WebGL 2 and graphics acceleration. The offline edition needs no server, credentials, external fonts or network requests. The complete download includes a **Field-guide.html** with chapter links and stills. Select **Watch**, **Explore** or **Drift** to start sound.

To build from this directory with Node.js 22 or newer, run `npm ci` then `npm run build`. Open `build/index.html` locally. A site checkout can run `node build.mjs ../../demos/impossible-aquarium --site` to update the public HTML, three local WOFF2 files and the content-hashed files in `load/`. Deploy those together. Only the hashed files should be cached as immutable. To play offline, use the single HTML file from the default build.

The source includes the compressed mesh, occlusion data and collision volume in `src/data/stone.gz`. After installing the Node dependencies, use a separate Python environment to regenerate it with `pip install -r art/requirements.txt`, then run `python art/stone.py`. The generator invokes `art/reduce.mjs` to optimise the mesh. Run `python art/den.py` for the octopus and its local collision grid. Next run `python art/reach.py` to fit the arm poses to the stone and each other. These offline steps are optional and require several gigabytes of memory. If the reef changes, run `node qa/sim.mjs art/routes.js` to sample the open water between the rock, sand, corals and surface again. The saved water map is in `src/data/lanes.gz`. Run `node art/septa.mjs` with FFmpeg available to measure the ridges and outlines of the four Micromussa studies again. The profiles ship in `src/data/septa.json`.

On the first visit the water symbol moves while the reef takes shape. The browser downloads the texture maps while it builds the reef. Background workers grow the colonies while the main thread builds the animals, scatters shells and prepares shaders. Desktops with at least six logical cores and sufficient memory can build sea fans and staghorns in a second worker. Both workers use the same 147 locations and seeds as the placement algorithm. After changing the stone or growth rules, run `node art/layout.mjs` to regenerate the table, or `node art/layout.mjs --check` to compare it with a fresh simulation. If workers are unavailable, the same geometry is built on the main thread. Colonies with the same arrangement of rings share their triangle indices. Once static meshes reach the graphics device, their staging arrays can be released. If the browser loses its WebGL context, the page reloads when it returns.

## Explore

[Start just before the first dive](https://jez237.com/demos/impossible-aquarium/?t=96&clean). At about 1 minute 40 seconds the lens slips through the moving surface. The reef comes into clear view as the gallery beyond the water turns hazy. In Explore, cross back through the surface to reverse the effect.

Drag to turn, scroll or pinch to approach, double-tap to move closer, or tap a fish to follow it. Touches create waves outside. Inside, drag through the plankton at night. Tap the ripple icon, press B or hold Shift while dragging to keep the camera still. Use Settings to change the daylight, volume, motion and resolution.

- Space plays, pauses or resumes. Brackets change chapters. Press a number from 1 to 9 to start that chapter if available.
- V takes the camera. WASD moves. Q and E move down and up. Arrow keys turn the camera.
- G joins or leaves a guided swim. In Photo mode G switches the grid on or off.
- R drifts in local time, X toggles the macro lens, P opens Photo mode and M mutes.
- F enters fullscreen. H hides the interface. Esc restores it. Shift + S saves a clean PNG.
- Press ? for help, L for settings, N for Field notes or C for chapters.
- The backtick key opens frame diagnostics. Comma and period move between camera marks. Add `?t=89` to cue a time in seconds or `?still&t=89` for a clean fixed frame. Touch the water to enable sound when opening a direct link.

## Photo mode

Press P or select the camera button. Both clocks and the sound pause. Drag to adjust the framing, use the wheel or pinch to zoom, or move with WASD, Q and E. Select a subject to focus through the water. Enter focuses in the centre. Move the sliders for focal length, aperture, focus distance and exposure. The lens controls are virtual equivalents. G toggles the thirds grid and H previews the picture without controls.

**Save 4K** draws the scene again at 3,840 pixels on the long edge, at your original aspect ratio. A lower limit applies on devices with small render buffers and on near-square mobile screens. The grid and controls never enter the PNG. Press P or Escape to leave the editor and return to where you were.

**Copy link** stores your exact camera, frame shape, lens settings, light, film and reef times and nine main fish in a link to this demo. No picture is uploaded. Other swimmers and particles are recreated. The octopus, manta and spawning sequence have their own timing in the link. Your gesture history stays on your device. For an exact record of the image, save the PNG. The receiver can edit the photo or select **Dive in** to keep exploring. If the clipboard is unavailable, copy the selected text.

## The gallery clock

[Drift](https://jez237.com/demos/impossible-aquarium/?drift) uses your device’s clock. It needs no location access. The sun, shadows, colours and moonlight move on a fixed 24-hour gallery day. It is an artistic lighting cycle. In Settings, **Local time** follows the clock, **Set time** previews an hour and **Film** returns to the story’s lighting. The separate Daylight slider is a manual override. Try [sunset](https://jez237.com/demos/impossible-aquarium/?clock=17:55), [moonlight](https://jez237.com/demos/impossible-aquarium/?clock=23:00) or [the flashlight fish](https://jez237.com/demos/impossible-aquarium/?view=lanterns) in the sand channel. Each has two light organs beneath its eyes. When the device clock changes, the gallery eases into the new light.

## One last swim

At the end the smaller of the two silversides comes closer. Select it or choose **Follow the silver fish** to cross the surface with it and visit the octopus. If you stay put, the camera stays with you. When the fish comes back, you may find yourself under the arch at night or beside the shell carrier. If you swim away, the juvenile looks for you in the new spot. Drag, tap open water or press G to leave a swim. Reduced motion uses stationary views and dissolves.

You can try this during the film from **Field notes → One last swim**. Press Play to resume the film where you left off. To see just the ending, [wait by the water](https://jez237.com/demos/impossible-aquarium/?view=guide) or [join the first swim](https://jez237.com/demos/impossible-aquarium/?view=follow).

## Return visits

Pause leaves the ecosystem clock running. After a quiet interval the day fish return to their own routes. Go to Settings to darken the reef, or choose **Film** to restore the authored changes. In **Drift**, the camera moves from the stair to the shelf, through the channel and around the back. Press Space to rejoin the film. If returning would take the lens through limestone the view dissolves.

Press **N** or choose the open book for **Field notes**. If you step away during a film, the player remembers where you stopped. Each photograph in the notebook was taken in this reef. You can also use a direct link, or add the same query to the end of your local aquarium address.

Choose **Explore the living wall** in Field notes to [open the map](https://jez237.com/demos/impossible-aquarium/?map). Each marker points into the scene you are watching. Select the red fan to follow a single polyp, or **A shared meal** to watch the anemonefish. **Hidden spirals** takes you round the lip of rock to five worms you can startle with a touch. The hollow ring follows the striped sea slug along the ridge. Its label stays still for tapping.

Use the arrows to move between the six lenses. The folded map icon returns to the whole wall. On a keyboard, press Esc to step back, then Esc again to put the markers away. Press Play to return to your place in the film. If you take the camera yourself the map closes. The interactive labels stay out of photos. Use `?view=lace&map` to start at a particular stop, or `?view=wall&clean` to watch the whole wall with no labels.

In **Field notes → Close-ups**, [the suspended sea](https://jez237.com/demos/impossible-aquarium/?view=surface&clean) holds the whole outline in view. For a closer look at a crest, open [A drop breaks free](https://jez237.com/demos/impossible-aquarium/?view=drop&clean). A large drop pulls away just after you arrive. A smaller one follows lower down. Opening this view from the notebook brings the reef clock forward to just before the next break. Your place in the film stays the same.

The other close-ups use the living animals. The camera follows a little of their movement so they can feed without jolting the frame.

- Swim up to [the living wall](https://jez237.com/demos/impossible-aquarium/?view=wall&clean). Look for the little rings of zoanthids and the star polyps under the two plate corals.
- Follow the [striped nudibranch](https://jez237.com/demos/impossible-aquarium/?view=mantle&clean). The two orange clubs at the front sample the water. The plume at the back is a circle of gills. Tap one end, then the other. Catch the gills halfway out in Photo mode and a friend can open the link at that same moment.
- Rest the lens on [the rose shelf](https://jez237.com/demos/impossible-aquarium/?view=shelves&clean). Touch a row of feeding polyps. Look for the pale rims of the cups as they retreat. The little crowns reappear at different speeds.
- Follow a [red-and-black anemonefish](https://jez237.com/demos/impossible-aquarium/?view=pair&clean) back to its partner. Tap near the tentacles to send them home, then wait a moment.
- Look for [a shared meal](https://jez237.com/demos/impossible-aquarium/?view=offering&clean). Give the larger fish a few seconds of quiet to catch the food. Visit again and tap near the fish before it reaches the morsel.
- Visit the [Christmas tree worms](https://jez237.com/demos/impossible-aquarium/?view=spirals&clean). Tap the gold plumes, watch the little lids close and see which worm comes back first.
- Compare the [bubble-tip anemones](https://jez237.com/demos/impossible-aquarium/?view=anemone&clean) with the long arms of the [torch coral](https://jez237.com/demos/impossible-aquarium/?view=torch&clean). Turn toward the [scarlet sea fan](https://jez237.com/demos/impossible-aquarium/?view=fan&clean) to find its small white polyps.
- Look through [the gap in the fan](https://jez237.com/demos/impossible-aquarium/?view=lace&clean). The two shelves are in the distance. Tap the nearest white crown and watch it draw its arms into the red skin.
- Watch the [copperband](https://jez237.com/demos/impossible-aquarium/?view=copperband) turn, or compare the fins of a [yellow tang](https://jez237.com/demos/impossible-aquarium/?view=yellow) and a [silverside](https://jez237.com/demos/impossible-aquarium/?view=silver).
- Move closer to [the worm tubes](https://jez237.com/demos/impossible-aquarium/?view=probe&clean) to see the copperband investigate. As it draws near, the little fans fold and slip below the rims.
- Watch a [yellow tang](https://jez237.com/demos/impossible-aquarium/?view=graze&clean) nip a clump of algae and tug to one side. A few threads come away. Others bend back into the current. Look for the regal tang grazing lower down in daylight when you have the camera.
- Wait just over ten seconds at the [maxima clam](https://jez237.com/demos/impossible-aquarium/?view=clam&clean). The passing fish casts a shadow over the blue mantle. The folded tissue pulls in and then unfolds slowly. The [side view in the film](https://jez237.com/demos/impossible-aquarium/?t=603&clean) leads up to that moment.
- Look between the moving spines of the [long-spined sea urchin](https://jez237.com/demos/impossible-aquarium/?view=urchin&clean) for its fine tube feet. [At night](https://jez237.com/demos/impossible-aquarium/?t=1316&clean), watch the five white spots rotate past as the lens crosses the top.
- [Swim alongside a comb jelly](https://jez237.com/demos/impossible-aquarium/?view=comb&clean). The eight rows of combs catch the light in travelling waves. Two fine tentacles trail behind.
- Follow a [black tang](https://jez237.com/demos/impossible-aquarium/?view=black&clean) past the outer edge of the reef. At [5:20](https://jez237.com/demos/impossible-aquarium/?t=320&clean) the camera catches the light along its back.
- Look under the [diamond watchman goby](https://jez237.com/demos/impossible-aquarium/?view=goby). You can see sand spill past the pectoral fin and settle.
- Start with the [whole regal tang](https://jez237.com/demos/impossible-aquarium/?view=tang), then move in to watch [the shrimp's feet](https://jez237.com/demos/impossible-aquarium/?view=cleaner).
- Stay over the [flowerpot coral](https://jez237.com/demos/impossible-aquarium/?view=polyps) until the shadow passes. A [glass shrimp](https://jez237.com/demos/impossible-aquarium/?view=glass) lives on the edge of this colony.

<details>
<summary>Where to find the encounters</summary>

Add `&clean` to hide the controls from the start. The camera waits at each address except for the optional shot that follows the manta.

- [The quiet den](https://jez237.com/demos/impossible-aquarium/?view=den) rewards roughly three minutes of stillness. Look for an eye set into the rock. A sudden movement can send the octopus back to cover. [Arrive just before it moves](https://jez237.com/demos/impossible-aquarium/?view=octopus) to see the change sooner.
- [The passing manta](https://jez237.com/demos/impossible-aquarium/?view=manta) starts on a patch of sand in the morning sun. A shadow sweeps across it. The camera looks up to follow the visitor. Reduced motion uses two still views. For a stationary camera, [watch just the sand](https://jez237.com/demos/impossible-aquarium/?view=shadow). The manta also makes occasional passes while you explore.
- [Coral spawning](https://jez237.com/demos/impossible-aquarium/?view=spawn) starts on the branches directly ahead. Neighbouring colonies release their bundles slightly later. In Drift and Local time, this happens once each evening from 8:30 to 8:32:36 pm by the device clock. The gallery compresses a seasonal event into a daily one and enlarges the bundles for visibility. Opening Drift partway through joins the event in progress. The shortcut is available all day.
- [The parchment tube](https://jez237.com/demos/impossible-aquarium/?view=crown) opens only if you stop moving. Watch for a little shoal in the eddy just above it.
- [The shell carrier](https://jez237.com/demos/impossible-aquarium/?view=carrier) crosses the channel on jointed legs, resting to readjust its load.
- [The underside of the arch](https://jez237.com/demos/impossible-aquarium/?view=vault) shelters a flame scallop. Watch its mantle, then bring the daylight back.

</details>

## How the water works

Watch the [right edge of the water](https://jez237.com/demos/impossible-aquarium/?t=12&clean) as the camera moves back. Twenty waves travel in different directions across a deforming mesh. A weaker harmonic travels with each one. Its high point lines up with the crest, so the ridge comes to a sharper peak and the hollows round out. A few crests stretch into drops. A smaller wave runs back into the water as the drops return. Drag across the surface to send a disturbance around both sides of the reef. A quick stroke can lift spray.

The surface stores eight recent impulses. A separate set of eight slots lets spray already in flight fall back even during a fast sweep. A shallow hollow forms around each rising jet. The tip starts as part of the curving sheet, drawing out into a narrowing neck. Light that enters through the tip can reach the reef while this bridge is intact. Two rings part as the neck closes. As the base recoils the loose tip flattens and rounds again. Its three principal stretches keep the same volume to first order. A smaller asymmetric oscillation dies away as the drop flies. Five little beads fan out and a sixth can rise with the recoil after the tip returns.

A second touch right on a breaking crest contributes to the same pressure wave. In adjacent splashes the lighter droplets deflect more than the heavy ones. Each drop has its own depth for the lens. Light passes through an ellipsoid that changes shape and orientation with the drop. A second internal bounce folds the image of the high window around the edge.

For the main body of water, its height determines the outline, the positions of the drops, where a touch lands and when the sound changes. The slope contributes to the light projected onto the reef and gallery. Troughs lose amplitude over the shallow bed. At the bottom the water still clears the basalt.

Limiting the deepest troughs changes the amount of water the surface encloses as the waves move. Each frame, the player samples the swell in 1,640 directions over the sphere. It estimates the volume from the cube of each radius, then makes two Newton corrections to the pressure. The result depends on the wave phase, so returning to a frame reproduces it. This estimate excludes local ripples, the liquid bridges and detached droplets. The renderer approximates free water without solving the full equations for fluid flow.

At the very edge of the water, neighbouring rays can land on opposite sides of the surface. The shader uses groups of four pixels to measure how rapidly the light changes. A ray that misses the water still helps calculate the slope for its neighbours. It then shows the gallery unchanged. This keeps reflections steady in a paused photograph.

The spray uses the same crest positions as the main surface. Each active crest has a nonnegative lift. A negative value in the first spare slot marks the end of the list for the droplet shaders. This lets the number of jets change without asking the graphics driver to specialise the loop each time.

The inhabitants, reef and room share one scene. A depth pass records the nearest face of the water and its normal for each ray. At desktop resolutions up to 2.42 megapixels on supported hardware, that pass uses four samples per pixel. Along a crest the samples tell the lens how much light comes from the water and how much from the room. The touch and reduced quality paths use one sample. The renderer uses a water index of 1.333. Projection through the curved volume uses a spherical approximation with a limited correction near the edge. A second camera draws the floor reflection. At a grazing waterline the renderer reuses that camera’s scratch buffer for the gallery visible through the dry part of the lens. Each ray clears the surface at a slightly different time.

A depth pass for the reef and a moving one for the animals limit the projected light. Cubemaps supply reflected views beyond the current camera. The renderer prepares the materials for hidden animals and the night scenes at startup. Distant growth uses coarser rings and the player can lower the render scale automatically. It draws a new frame at the changed resolution before presenting it. At persistently low frame rates, Auto simplifies distant colonies and schools after first reducing the pixel count. Photo mode restores the full detail.

## Life on the reef

On the west wall, the mint anemone shelters beneath two broad shelves. Above them the rock carries finger corals and patches of button polyps. Watch a hand of soft coral close. Its neighbours keep their own time. At night the stars fold down against the rock. On a swim through this part of the reef, try brushing across the open crowns.

On a ledge below the rose shelf, a *Chromodoris magnifica* crosses a patch of coralline algae. This individual measures about 74 mm from the front rim to the tip of its foot. Each section of the sole reads the height of the limestone beneath it. The foot takes roughly five minutes and forty seconds to travel the 317 mm circuit. It nearly stops between stretches of motion. The rim of the mantle lifts in a travelling wave.

The ten orange gills have paired rows of fine branches. On the two rhinophores at the head you can see the folds of the sensory surface edge on. The nearer organ draws further in when you touch the animal. There is a little colony on either side of the path. Look for the two openings on each of 47 blue sea squirts, 27 eight-armed clove polyps and 105 vents in the red sponge.

The lens travels just over five millimetres along the rose plate. Beyond it the red fan opens onto the channel. The three tiers here and the three on the adjacent copper colony carry a total of 17,142 modeled polyp sites. Their bases follow the individual triangles, including the ones that curl over a broken margin. At arm's length, the same pattern becomes part of the relief of the hard surface. A picture can keep the colonies halfway through a retreat. Each plate supplies nine levels of contraction to the link.

The fan grows in a loose mesh across the channel. Each white polyp has eight arms. At its closest the camera resolves two rows of little side branches on each arm. Brush the living edge to see them fold over the mouth. The camera rides with the branch as it bends in the current.

The seven fans have 67,485 individual sockets. At each of three viewing distances the base of a polyp meets a particular triangle in its parent stem. The renderer chooses a shape for each visible animal according to its size on screen. The pressure in a patch of the fan can be stored in a photograph as nine strengths without recording where the visitor touched.

The afternoon light is easiest to see on the shelves. A four-part depth map records which portions of the bright water a ledge can see. Moving caustics from the ripples add a shifting warm wash there. The deeper pockets get more of the diffuse blue light. The anemonefish cast a small moving shadow on the tips even as they dive into shelter.

In the middle of the mint anemone, watch how a bulb slides along a passing cheek. The close lens follows 103 tentacles. Each has a fixed base, a flexible shaft and a soft shoulder. The flesh yields at points of contact. When the fish lets go of its food the receiving arms bow inwards. A fine layer of flecks and bands moves with the tissue. The grain wraps around the shaft, then runs across the rounded tip so the flecks keep their size. Across the channel, look for pale rings just below the coloured tips.

Look into the narrow spaces between the tentacles during [the handover](https://jez237.com/demos/impossible-aquarium/?view=offering&clean). At close range, the renderer estimates how much light the neighbouring arms block at eight points on each tentacle. The direction of that shade changes as the arms move. When two tips press together, each covers a broad patch of the other’s sky. The model spreads the shadow over a small area to keep it soft as they meet.

The shallow honeycomb patches carry a second community. There are 77 spiral worms on 31 mounds. Each worm has two crowns. Windings, gill filaments and the rows of fine branches at their edges are separate pieces of geometry. A disturbance folds the crowns into the bore, turns the spiny lid over the mouth and starts a short wait. A new touch can interrupt a worm on the way out. Its neighbours have different recovery times. These waits are shortened for the demo.

A surface survey places 29,054 new animals and coral heads in 2,330 groups. Each foot fits a triangle on the limestone. The smaller buds inherit their neighbours’ pigments and face into the water above the particular piece of rock where they grow. Growth leaves a stain and soft shade on the limestone. An index of the crowns keeps the camera and fish aware of the overhangs. These counts describe the model.

Approach the [overhang above the cleaning station](https://jez237.com/demos/impossible-aquarium/?t=169&clean). On a branching coral, follow the smaller side cups up a branch to the growing tip. When a colony spawns, the bundles come out of those same cups. On a plate, follow a rib from the thick underside out to the pale growing edge. Look through the scarlet fan to see the other side of the reef. The little polyps sit on the veins and bend with them. The anemones start on a soft folded disc, with enough space between the tips for them to move in the current.

The nine fish nearest the camera have profiles built from sections running from the tail to the nose. The tall dorsal fin of the copperband and the forked tail of a silverside each have their own outlines and flexible rays. A chain of 25 joints carries a bend towards the tail while preserving the length of the spine. The pectorals beat independently. Look for a glide between bursts of swimming.

The nose leads a turn and the tip of the tail follows. Each fish builds up speed on its approach, banks, and eases out of the turn. At very low speeds it can hold its gaze and use the paired fins to move a little sideways. A change in the route around a coral takes time to change the motion of the animal.

Look closely at the [regal tang](https://jez237.com/demos/impossible-aquarium/?t=176&clean). Each pectoral cups as it takes the load. The tips bend later than the shoulder. Some rays divide into finer branches at the trailing edge. The moving fin filters light on the scales underneath. When the shrimp steps aboard, the tang folds that fin down. I used [fin bending measurements](https://bpb-us-e1.wpmucdn.com/sites.harvard.edu/dist/6/58/files/2022/03/Lauder-etal-SMS-2011.pdf#page=4) and a [study of blue colour in surgeonfish](https://bioone.org/journals/zoological-science/volume-15/issue-3/zsj.15.323/The-Blue-Coloration-of-the-Common-Surgeonfish-Paracanthurus-hepatusII-Color/10.2108/zsj.15.323.pdf#page=5) as visual references.

The [yellow tang](https://jez237.com/demos/impossible-aquarium/?view=yellow&clean) has a small white spine tucked against each side of its tail. Look for the corresponding fold in the yellow wedge on the [regal tang](https://jez237.com/demos/impossible-aquarium/?view=tang&clean). As the fish turn, broad flashes run across rows of scales and individual edges pick up small points of light. The muscle at the base of the dorsal and anal fins thins gradually into the web.

Each foraging fish approaches several separate sites on the limestone. The yellow and regal tangs close their lips on individual clumps, pull sideways and spread their fins. The copperband reaches in with its long snout, while the fans withdraw and then reopen at different times.

I studied [high-speed observations of two related surgeonfish](https://ib.berkeley.edu/labs/martin/papers/Perevolotsky2020PRSB.pdf#page=3), [yellow tang feeding](https://animaldiversity.org/accounts/Zebrasoma_flavescens/), [Monterey Bay Aquarium’s account of blue tangs](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/blue-tang) and [photographs of the copperband feeding](https://www.marineimages.info/the-long-snout/). I chose the length of each visit and shortened the recovery of the algae for the close-ups.

At the bottom of the [sand channel](https://jez237.com/demos/impossible-aquarium/?t=151&clean), the goby tilts down and takes a mouthful. Watch the lower edge of the gill cover. Shell chips tumble out, slow down in the water and come to rest on the sand. A cloud of finer grains lingers downstream as the larger ones settle. Light filters through the fin onto the grains. The shadow of the lower jaw shifts as the fish lifts its head. The head follows the slope of the bed at the chin and across both cheeks. In the [side view](https://jez237.com/demos/impossible-aquarium/?t=788&clean), follow the line of the back. A scoop tips the head forward while the belly stays close to the sand and the tail bends along the slope. The lower fin rays give way where they meet the bottom. The intervals between mouthfuls vary. The lower rays of the pectoral fins spread out against the sand while the upper rays keep fanning. Watch for the cheek to swell just before the grains come out. In [the close-up](https://jez237.com/demos/impossible-aquarium/?view=goby&clean) you can see loose grains shifting under its lip. The sand catches them with a soft contact shadow. Larger pieces gather at the sides of the feeding trough, including fluted shell fragments, empty whorls and broken branches with hollow tips.

A breath moves the jaw and then the gill cover. The inside of the mouth and the free edge of each gill plate follow that motion. The cornea reflects the gallery and the iris moves behind it. Pigment changes across each scale. The moving highlight depends on the inclination of the scale, the direction of the sunlight and the angle of view. The cleaner shrimp plants its feet on the changing profile of the tang’s cheek as it crosses.

At [the flowerpot colony](https://jez237.com/demos/impossible-aquarium/?view=polyps&clean) a second shrimp rides one flower into hiding. When it reappears, [watch its feet](https://jez237.com/demos/impossible-aquarium/?view=glass&clean). The six walking legs take turns letting go. The forelegs reach out between them. A tentacle gives a little when a foot settles on it and rises with the next step.

In close-up, light bends through the transparent plates and the outline of the coral behind them shifts. The effect uses the live view of the reef with a short optical path based on the thickness and orientation of the shrimp. Both shrimp flex at six hinges along the abdomen. Small changes in the eye stalks turn the facets into the light. The reflections include the skylight and the reef.

Watch the [copperband](https://jez237.com/demos/impossible-aquarium/?view=copperband&clean) ease out of a turn. The head leads, a curve travels along the back and the tail finishes the previous stroke while the shoulder is already turning the other way. I used [The Living Reef](https://www.thehiddenreef.net/showroom/reef/) as a movement reference. Here the spine uses 25 linked sections. Two steering responses let the front and rear of the body settle at different rates. A separate phase delay cups the fin membrane. The school uses a shorter approximation to the same swimming motion. Silversides begin steering before the ledge, slow down as the bend tightens and let the current carry them a little sideways. On the larger fish the head makes a small counterstroke as the tail turns.

Follow one of the silver fish through the [school turn](https://jez237.com/demos/impossible-aquarium/?t=1113&clean). Each fish looks ahead, adjusts course for its neighbours and bends its spine through the turn. Its size, markings and rhythm stay with it as the camera approaches. The closer model adds a moving mouth and gill covers. A second lighting pass accounts for the water visible through the clear fins.

Watch the [cleaner](https://jez237.com/demos/impossible-aquarium/?t=185&clean) from above. The bright stripe crosses a rigid shield and six overlapping segments. Below the plates, small paired swimmerets beat in sequence while the shrimp works its way across the fish. Look again in the [flowerpot coral](https://jez237.com/demos/impossible-aquarium/?t=267&clean) for a tiny transparent relative. Its gills and digestive tract are visible through its shell. The depth of each transparent part contributes to the focus of the lens.

In [A borrowed roof](https://jez237.com/demos/impossible-aquarium/?view=carrier&clean), watch the rear legs under the shell. They hold on as the front legs step across the sand. The tips land on the sloping triangles that form the bed. The pigmented shell has a concave underside and a chipped rim.

At [nightfall](https://jez237.com/demos/impossible-aquarium/?t=1192&clean), a brittle star reaches around a ledge toward the open cups of the sun coral. Its five arms follow the limestone face. [Under the arch](https://jez237.com/demos/impossible-aquarium/?view=vault&clean), the red tentacles fold back between the valves. Wait for the white wave to cross the inner edge as they reopen.

Watch the [feather duster](https://jez237.com/demos/impossible-aquarium/?view=crown&clean) unfold. Chestnut rings carry across the paired spirals. Each plume has a grooved centre with two rows of fine filaments. They follow the current and fold back as the fan withdraws.

In [the den](https://jez237.com/demos/impossible-aquarium/?view=octopus&clean), the golden iris moves behind the reflection in the cornea. The skin takes on the pattern of the limestone as the octopus retreats. Seven fitted poses let the arms reach and curl back. Each arm bends along its length, carrying two rows of suckers with it.

The [manta](https://jez237.com/demos/impossible-aquarium/?view=manta&clean) banks above the shoal. As the camera rises, look for the rolled fins beside its mouth and the five pairs of gill slits opening on its underside. The moving wing tips cast the shadow you saw at the start.

The limestone changes as you approach. A finer surface gradually replaces the larger facets near the camera. A shallow relief shader cuts pockets into the exposed face. You can find old coral cups, grazing marks and pink patches under the shelf. The same surface pattern helps hide the octopus. Its pigment and the rock share three projections so the pores follow the overhang around tight corners.

To see how the shadows work, start at the sand channel. Light in the water checks both the stone and the swimmers on its way past the lens. Light reaching the sand reflects back onto the animals and the underside of the shelf. Look for both effects as the manta passes.

Plankton store the latest 600 spatial samples in memory until reload. A separate fixed-size pool animates the visible trails. A visited stroke comes back on the sphere and in a second drifting strand beside the butterflyfish. The soundtrack is written in Web Audio. An aquarium clock, a film clock and the audio clock can run independently.

## Materials and credits

All geometry, animation, lighting, sound and music were built for this piece. The film uses Three.js, custom GLSL and native Web Audio. DM Sans and Newsreader are embedded in the standalone edition and served with the hosted version. The Three.js MIT and font OFL texts are included in `references/` and in the HTML.

For the moving boundary I studied [NASA’s experiments with dancing drops](https://www.nasa.gov/news-release/dancing-droplets-rock-out-on-space-station/), [oscillations of levitated drops](https://www.nature.com/articles/s41526-023-00254-7) and [images of partial coalescence](https://www.nature.com/articles/nphys268). The scale and timing of the suspended ocean are inventions.

The [anemonefish pair](https://jez237.com/demos/impossible-aquarium/?view=anemone&clean) have separate swimming paths in the frame of one tilted anemone. As each fish passes, the tentacles bend around its cheek and flank. At night the pair move deeper into shelter. The smaller partner retains more red in its scales. I used the [Fishes of Australia account of Amphiprion melanopus](https://fishesofaustralia.net.au/Home/species/1274) and the [Australian Museum photographs](https://australian.museum/learn/animals/fishes/red-and-black-anemonefish-amphiprion-melanopus-bleeker-1852/) for the head stripe, fins and colour pattern.

A [study of Clark’s anemonefish offering food to their hosts](https://pmc.ncbi.nlm.nih.gov/articles/PMC11865538/) inspired the shared meal. This is an imagined event for our red-and-black pair. The larger fish intercepts a drifting piece of shrimp and releases it near the top of the anemone. Four tentacles reach for the shell and carry it down. Disturb the pair just before the pickup and the shrimp fragment drifts past the fish. Both outcomes are visible from across the channel as well as through the close lens.

For the spiral crowns I used [Willette and colleagues’ photographs of Indo-Pacific worms](https://www.willettelab.com/uploads/2/3/4/3/23435414/21_willette_et_al._2015_christmas_tree_worms_of_indo-pacific_reefs.pdf#page=2) and [examples from the Marshall Islands](https://www.underwaterkwaj.com/uw-misc/polychaete/Spirobranchus-giganteus.htm). The markings, three-dimensional filaments and distribution of the animals in this reef are original.

I used the [CMFRI study of bubble-tip anemones](https://eprints.cmfri.org.in/14911/1/Entacmaea%20quadricolor.pdf#page=1) for the inflated shoulders, pale bands and coloured tips. The speckling, variations within one crown and broken white bands draw on [Titus and colleagues’ field guide](https://publication.plazi.org/GgServer/xhtml/038187876444FFCC1BD2F8B1FB9475D8). Other references for the rock garden included [sea mat zoanthids](https://www.wildsingapore.com/wildfacts/cnidaria/others/zoanthid/tuberculosa.htm), [star polyps](https://reefbuilders.com/2016/02/10/new-species-of-green-star-polyps-briareum-cylindricum), [ridged corallimorphs](https://www.wildsingapore.com/wildfacts/cnidaria/others/corallimorphs/ridged.htm), [torch coral](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/euphyllia-glabrescens/) and [finger corals](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/porites-porites/).

For the worn faces and loose bed I studied [Ogden’s photograph of grazing scars](https://digitalcommons.usf.edu/ogden2_images/98/), [Smithsonian Ocean’s account of coralline algae](https://ocean.si.edu/ocean-life/plants-algae/coralline-algae-unsung-architects-coral-reefs) and [the Living Oceans Foundation’s rubble study](https://www.livingoceansfoundation.org/natures-cement-a-tale-of-two-dives/).

I drew the branching and plate forms from descriptions of [Acropora hyacinthus](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/acropora-hyacinthus/) and [Montipora foliosa](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/montipora-foliosa/). The [New Zealand coral guide](https://www.doc.govt.nz/globalassets/documents/conservation/marine-and-coastal/marine-conservation-services/resources/resources-for-fishers/csp-fishers-guide-to-protected-coral-2024.pdf#page=23), [Solitary Islands photographs of Micromussa](https://www.surg.org.au/species/micromussa-lordhowensis-veron-and-pichon-1982/) and [bubble-tip anemone studies](https://www.wildsingapore.com/wildfacts/cnidaria/actiniaria/entacmaea.htm) informed the polyps, folded walls and tentacles.

For the ledges I used the [review of giant clam behaviour](https://pmc.ncbi.nlm.nih.gov/articles/PMC4231208/) for the mantle withdrawal and the [Western Australian Museum’s account of Diadema setosum](https://museum.wa.gov.au/online-collections/names/Diadema-setosum/) for the arrangement of the spines and pale spots. The [Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/comb-jelly) and [Smithsonian Ocean](https://ocean.si.edu/ocean-life/invertebrates/jellyfish-and-comb-jellies) describe the beating plates and the iridescence of comb jellies.

The colour studies in `src/data/skins/` were made for these models with the built-in OpenAI image generator. Their prompts and WebP encoding settings are in [art/skin-studies.json](art/skin-studies.json). The meshes sample pigment from the studies through local surface coordinates. The thickness of each animal, the positions and shapes of its fins, the lighting, the eyes and the movement all come from the running simulation. The species and their relative sizes are artistic interpretations. This is a fictional reef.

I used the field descriptions of the [hardyhead](https://fishesofaustralia.net.au/Home/species/4630), [beaked coralfish](https://fishesofaustralia.net.au/home/species/422), [regal tang](https://australian.museum/learn/animals/fishes/blue-tang-paracanthurus-hepatus/) and [diamond watchman goby](https://reeflife.org/species/valenciennea-puellaris/) as references for the silhouettes and markings. The new tang’s long muzzle and pale tail marking follow [Saltcorner’s black tang profile](https://www.saltcorner.com/AquariumLibrary/browsespecies.php?CritterID=1712&filter=0) and the [Zebrasoma survey in Reef Builders](https://reefbuilders.com/2015/06/29/speciation-biogeography-hybridization-zebrasoma/). I compared the other two tangs’ tail markings against the USGS profiles of [Zebrasoma flavescens](https://nas.er.usgs.gov/queries/factsheet.aspx?SpeciesID=2304) and [Paracanthurus hepatus](https://nas.er.usgs.gov/queries/FactSheet.aspx?speciesID=3339). For the smaller swimmers I studied the [lyretail anthias](https://fishesofaustralia.net.au/Home/species/4402), [bluegreen chromis](https://www.tetiaroasociety.org/atoll/species/fish/bluegreen-chromis), [Banggai cardinalfish](https://www.fisheries.noaa.gov/species/banggai-cardinalfish) and [twofin flashlightfish](https://australian.museum/learn/animals/fishes/twofin-flashlightfish-anomalops-katoptronem/).

The cleaner’s markings draw on the [ICAR guide to Lysmata](https://eprints.cmfri.org.in/14967/1/Lysmata%20amboinensis.pdf) and the [microscopy of its reflectors](https://www.nature.com/articles/s41566-023-01182-4). See the [Goniopora field notes](https://www.wildsingapore.com/wildfacts/cnidaria/coralhard/poritidae/gonbig.htm) for the colony.

For the fan I used the [South Carolina Department of Natural Resources guide to octocoral anatomy](https://dnr.sc.gov/marine/sertc/octocoral%20guide/octomorph.htm) to shape the paired pinnules, the retracting crown and the tiny spindles in the skin. The [Australian Museum's close view of feeding polyps](https://museum-publications.australian.museum/media/dd/documents/ams370_vXXIV_09_LowRes.be3c301.pdf#page=73) helped set the scale of the detail. This is an invented colony.

The [porter crab photographs](https://www.underwaterkwaj.com/anilao/crab/Dorippe-frascone.htm) and [descriptions of the gripping legs](https://www.wildsingapore.com/wildfacts/crustacea/crab/dorippidae/dorippidae.htm) guided the walking and carrying poses. The [brittle star catalogue](https://www.cmlre.gov.in/sites/default/files/uploadfiles/Usha_Brittle%20stars_SEAS_catalogue_compressed%20%281%29.pdf#page=9) and [sun coral profile](https://nas.er.usgs.gov/queries/FactSheet.aspx?speciesID=2586) informed the surfaces and structure of the night scene. The arch encounter draws on [file clam anatomy](https://doris.ffessm.fr/Especes/Ctenoides-ales-Lime-electrique-3558), [the reflective fold](https://www.colorado.edu/cumuseum/2021/01/06/disco-clams) and [the habitat in Lembeh Strait](https://www.lembehresort.com/blogs/electric-clams-in-the-lembeh-strait).

The feeding fan draws on [Museums Victoria’s feather duster specimens](https://collections.museumsvictoria.com.au/species/8516) and [Qatar e-Nature’s photographs](https://www.enature.qa/specie/sabellastarte-spectabilis/). The octopus skin draws on [day octopus photographs in Bali](https://www.underwaterkwaj.com/bali/cephalopod/Octopus-cyanea.htm) and [Lizard Island observations](https://lifg.australian.museum/HotShot.html?resourceId=ODB0uEPF). For the manta I used [Georgia Aquarium’s anatomy notes](https://www.georgiaaquarium.org/animal/reef-manta/) and [comparisons of the dorsal and ventral markings](https://www.hawaiisfishes.com/fishes/neatfish/Manta_alfredi-birostris.htm).

The orange line inside the white rim of *Chromodoris magnifica* follows the [Australian Museum’s Sea Slug Forum](https://seaslugforum.net/showall/chrmag). References for the dorsal bands and orange organs include [Sea Slug World](https://en.seaslug.world/species/chromodoris_magnifica) and Florent Charpin’s close views from [Anilao](https://reefguide.org/pixhtml/chromodorismagnifica5.html) and [Dumaguete](https://reefguide.org/pixhtml/chromodorismagnifica2.html). The little blue neighbours take their shape from the bluebells in [NIWA’s Awesome Ascidians](https://webstatic.niwa.co.nz/static/web/MarineIdentificationGuidesandFactSheets/Awesome_Ascidians_Version%204_2023_NIWA.pdf#page=14). The route, timing, counts and responses to touch belong to this imagined reef.

Visual studies included [Red Sea reef footage](https://commons.wikimedia.org/wiki/File:Unterwasserwelt_im_Roten_Meer,_Ägypten_DSCF7263.webm), a [copperband profile](https://commons.wikimedia.org/wiki/File:Chelmon_rostratus_Luc_Viatour.jpg), [Bonaire shrimp](https://www.allatsea.net/colorful-shrimp-of-bonaire/) and [Goniopora macro photography](https://topshelfaquatics.com/products/tsa-jujube-nebula-goniopora-coral). The flashlight fish are informed by [observations of the splitfin flashlight fish](https://pubmed.ncbi.nlm.nih.gov/38987674/). The den draws on [day octopus observations](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/day-octopus/) and [octopus eye anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC6971404/). The visitor’s markings reference [the Manta Trust’s reef manta guide](https://www.mantatrust.org/mobula-alfredi). The sequence of setting and rising bundles draws on [AIMS spawning research](https://www.aims.gov.au/research-topics/featured-projects/reef-spawning-research-aims). Close shots draw on studies of [the reflective iris](https://pmc.ncbi.nlm.nih.gov/articles/PMC6097150/), [the mechanics of fin rays](https://pmc.ncbi.nlm.nih.gov/articles/PMC10016723/), [the timing of breathing in fish](https://bpb-us-e1.wpmucdn.com/sites.harvard.edu/dist/6/58/files/2022/03/Lauder1980BiofluidMechanics.pdf#page=3) and [a silverside profile](https://www.chesapeakebay.net/discover/field-guide/entry/atlantic-silverside). For the cleaning station and limestone, the studies included [Pacific cleaner shrimp](https://eprints.cmfri.org.in/14967/), [white markings in crustaceans](https://www.nature.com/articles/s41566-023-01182-4), [Favites skeletons](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_images/favites-abdita/) and [borings in coral](https://www.nature.com/articles/srep04250). No media from these sources is bundled.

## The full film

The opening four chapters play in both cuts. Two longer passages take in the daytime reef and its life by moonlight. The turn, night shift, trail of light and return to the gallery retain their original running times within the new score. The film ends with the same silver fish.

| Time | Subject |
| --- | --- |
| 0:00 | The weight of water |
| 1:10 | The other side |
| 2:20 | The cleaning station |
| 3:45 | A forest the size of a hand |
| 5:00 | The morning rounds |
| 7:00 | The living wall |
| 9:00 | A shared meal |
| 10:30 | Between the bluebells |
| 12:15 | Borrowed ground |
| 14:05 | An eye in the rock |
| 16:10 | A shadow overhead |
| 18:00 | The turn |
| 19:20 | The night shift |
| 20:40 | Small lights |
| 22:40 | After closing |
| 24:40 | The release |
| 27:40 | The ocean remembers |
| 29:00 | A second ocean |

In the short cut, **The turn** begins at 5:00, **The night shift** at 6:20, **The ocean remembers** at 7:40 and **A second ocean** at 9:00. Add `?cut=short` to the local or public address. A time in `?t=...` follows the chosen cut.

## Source map

- `src/main.js`, `programme.js`, `passage.js`, `film.js`, `diver.js` and `interface.js` coordinate independent film and ecosystem clocks, camera composition, controls and display quality.
- `photo.js`, `postcard.js` and `sky.js` control the frozen-frame camera, share links and local-time lighting.
- `notes.js` and `encounters.js` connect the notebook, time and perches. `manta.js` and `mobula.js` deform the swimming disc before the live shadow pass. `spawn.js` samples growth tips. `octopus.js`, `lair.js`, `arms.js` and `skin.js` implement the den, touch responses, adaptive arm paths and camouflage.
- `renderer.js`, `surface.js`, `crests.js`, `beads.js`, `spray.js`, `capillary.js`, `water.js`, `light.js` and `gallery.js` handle the render passes, caustics, projected optics, underwater scattering and floor reflection. `shafts.js` integrates scattered light along the viewing ray and `sandlight.js` estimates reflected light from the bed.
- `geology.js`, `coral.js`, `tissue.js`, `shells.js` and `fragments.js` build the environment. `art/stone.py` contains the original layout sketch and field construction. `erosion.js` and `foothold.js` refine the nearby surface and place small organisms. `calcium.js`, `coquina.js` and `strata.js` shape the limestone relief.
- `porites.js` builds the honeycomb surfaces around the surveyed sites in `src/data/spires.json`. `radioles.js` builds paired crowns and opercula at four distances. `spirals.js` handles withdrawal, growth colours and emergence. Each shared photo preserves any active contractions near the lens.
- `daylight.js` builds the four depth views for diffuse light and `shafts.js` integrates scattering through the water.
- `ridges.js` charts the cup positions in the living surface of the folded plates. `coenosarc.js` fits the three-dimensional polyps, filters touches across the tissue and chooses the detail needed for the current lens.
- `ampullae.js` resolves the nearest host's motion at 15 stations per tentacle. The same tide, anemone pressure and fish positions give the same curves in a shared photograph. The distance tests use small overlapping spheres and tapered capsules, so the surface can still show slight contact between soft parts.
- `sharing.js` times a drifting `morsel.js` against the larger fish's turns. It uses the moving tips from `symbiosis.js` to bring the shell to the anemone. `recoil.js` lets nearby colonies flex and recover after you brush them. Photo links retain the reaction of the host and whether the fish missed the food.
- `lip.js` refines the patch of rock below the rose plate. `saddle.js` measures its relief, the track and the moving lens. `doris.js` coordinates the animal, its response to touch and its neighbours in `carpet.js`. `skirt.js` builds the foot and mantle, `rosette.js` the gills and rhinophores, and `dorid-skin.js` shades the tissues.
- `benthos.js` places `maxima.js` and `diadema.js` on the outer ledges. `benthicClock.js` aligns the tang’s path with the sun. `gooseberry.js` animates the comb plates and trailing filaments. All three animals use the parametric surfaces in `patches.js`.
- `scoop.js` keeps the goby’s jaw, gill covers and the moving sediment on one schedule. `perch.js` measures contacts across the jaw and belly. `bed-follow.js` samples thirteen points under the bent spine and fits a smooth curve to the local slope. The fin rays use these measurements to follow the same patches of sand.
- `hosts.js` places the fish at their anemone. `postcard.js` retains the positions, turns and individual fin beats of all nine featured fish in photo links. It also reads the earlier six-fish links.
- `polypary.js` builds the smaller colonies. `garden.js` selects their detail and indexes the space they occupy. `symbiosis.js` moves and shades their tissue. If you edit the substrate, run `node qa/sim.mjs art/colonies.js` and then `node qa/sim.mjs art/routes.js` to refit the colonies and swimming lanes. The normal build uses the packed copies.
- `growth.js` builds the nested meshes for `acropora.js`, `montipora.js`, `gorgonia.js`, `mussid.js` and `actinia.js`. `sponges.js` builds the tube clusters.
- `pilot.js` choreographs the invitation and first crossing. `paths.js` searches a compact water map for subsequent visits. `returns.js` plans the camera with clearance and sightline checks and slows the guide around corners.
- `life.js`, `swimming.js`, `school.js` and `fish.js` define the animal profiles, movement and school. `profiles.js`, `anatomy.js` and `eyes.js` shape the head and body. `spine.js`, `webs.js`, `pectorals.js` and `fins.js` control the tail and fin rays. `studies.js`, `pigment.js`, `veils.js` and `scales.js` shade the skin. `perch.js` and `sifter.js` keep the goby and its mouthful of sand in contact with the bed. `silt.js` follows the grains in suspension. `penumbra.js` draws the moving fish from the direction of the sun and casts its shadow onto each grain. `shrimp.js`, `chitin.js`, `cleaning.js` and `exoskeleton.js` animate the shrimp. `hold.js` and `roost.js` keep the glass shrimp positioned on its living host. `night.js`, `star.js` and `refuge.js` build the nocturnal scene. `porter.js`, `borrowed.js` and `disco.js` animate the encounters on the sand and under the arch. `forest.js`, `parchment.js`, `branchia.js` and `visitors.js` contain the smaller residents.
- `drift.js`, `memory.js` and `pearl.js` cover suspended debris, touch response, the bounded record of gestures, wakes, the rising bubble and the drop.
- `sound.js` holds the complete music score, timbres and ambient sound synthesis. Sound begins on interaction. A sample-aligned set of short convolutions recreates each long reverb. The player prepares them on successive frames to keep the first click responsive.
- `qa/` contains the browser test scripts. See [test instructions](qa/README.md).
- `export/` can make a separate [1080p film with chapter markers](export/README.md) for screens without WebGL.
