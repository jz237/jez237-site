# Level One, Forever | Browser playtest log

The first playable build was a draft. Each numbered pass below followed a run in an actual browser. I used the same causeway and physics for every art style. The test player issues browser key or touch events and reads positions from a test-only build. It cannot set a position, grant a star or skip a jump. The small physics script is for repeatable checks between browser sessions.

I tested on Windows with Chrome on an RTX 5090. The standard viewports were 1440 × 900 with keys, 390 × 844 and 844 × 390 with emulated simultaneous fingers. I also checked 320 × 568 and 740 × 360 for overlap. All phone results refer to browser emulation. I kept the images and timing traces in the development workspace under `qa/rounds`. The public build omits the observation interface.

## 00 | First playable draft

A keyboard run reached the ending with 18 jumps. The transition into 3D stalled for about 200 ms, the first modern view for 534 ms and the reveal for 217 ms. The first portrait test also produced a GPU texture-size error. These became the starting points for the revisions.

## 01 | Coast and frame pacing

1. Moved the moon away from the title in portrait and cleared stars from behind the letters.
2. Matched the ocean horizon to the camera and added a haze transition where it met the mountains.
3. Anchored floating masonry and houses to the islands. Added smaller silhouettes between the main ridges.
4. Fixed dark mist spots and flat foreground contrast with a light-scattering blend and camera-relative fog.
5. Warmed the 3D passes and the final camera offscreen. Kept the pixel canvas allocation stable while zooming and released stale GPU textures when rotating.

Chrome finished the same route without graphics errors. The largest delay during movement was 50 ms and each era's 95th percentile was about 16.8 ms.

## 02 | Controls and retries

1. Fixed lost second touches. A thumb can hold a direction while another jumps or changes era.
2. Fixed Escape immediately dismissing the menu it had just opened.
3. Made the timeline track a drag directly and kept manual choices until Auto is requested.
4. Removed competing banners and captions on short screens. Corrected the movement arrows.
5. Moved retries to the takeoff side of a missed jump. Added contextual Borrow controls to keep the current artwork while using a historical move.

Chrome completed three input layouts and two separate Borrow routes with no falls.

## 03 | Discovery and continuity

1. Corrected the 320-pixel slider hit area and shortened the Early 3D label on narrow screens.
2. Restored the retry, era, stars and failed attempt count after a reload. Checked invalid saves before loading.
3. Added a timeline switch for inspection, flight and the end view.
4. Added touch panning and a wider zoom range. Inspection now stops rendering two eras when the transition finishes.
5. Made the return wind respond to speed and altitude controls. Added clearance over tall platforms and a second chance at airborne stars.

After an intentional fall and reload, all three test layouts restored the same ledge and era. A continuous all-five run succeeded with both keys and portrait touch.

## 04 | An adventure across five eras

1. Made the first landing forgiving and built a second gap that lets the player learn the long moon jump.
2. Raised the colored lookout so the player can learn the double jump and climb again to a secret.
3. Lengthened the wind crossings and added a second current for practicing the sail.
4. Built a sunken bridge and a waterwheel operated by the ground pound, before the final four challenges.
5. Replaced blurry scaled pixel rectangles with crisp animated sprite drawing. Reframed the wider course and eased the pace while retaining each jump's shape.

The extended path reached the ending on all three layouts in about 90–96 seconds of precise inputs. The first extended star run missed the updraft star. Pausing horizontally while still holding the sail reaches it.

## 05 | Cold startup and browser differences

1. Moved preparation and rendering to a graphics worker on supported browsers. The first screen is drawn separately while this loads.
2. Added a five-step title indicator and preserved a jump pressed during preparation. On slow connections movement is available while artwork streams.
3. Corrected a Firefox overlap between the invisible range control and era labels.
4. Added a media-element sound path for browsers lacking Web Audio. Recorded the real Chrome output and verified mute and unmute. A Chrome test with Web Audio disabled also played the sound bank.
5. Added automatic resolution adjustment based on slow frames and renderer backlog. Render submissions are bounded to avoid delayed input.

Cold starts reached the first landing on Chrome, Firefox and Windows WebKit. The Windows WebKit test build rejected media despite advertising MP3 support. Graphics, gestures and sound are tested separately. One portrait run left the ferry before low tide, so the timed route now waits on the ferry for the star.

## 06 | Water, distance and composition

1. Added real planar reflections including the keeper, bridge and islands, with wave distortion and an oblique clip plane.
2. Replaced generic foam with a shoreline field, wet rock shading and contact foam around individual posts.
3. Replaced repeated cylindrical islands with varied sloping headlands, scattered rock shelves and forests rooted to the terrain.
4. Rebuilt the aqueducts with chipped masonry and trailing plants. Routed waterfalls from spillways and removed underwater geometry showing through distant haze.
5. Raised the camera for the lookout and updraft and removed the lesson while the sail is open. Lowered surf and wind after listening to the recorded mix.

Keyboard and portrait touch completed all five stars. Landscape touch cleared the four modern puzzles with Borrow. All three reached the ending with no falls or browser errors. The 95th percentile frame interval was 16.8 ms or less rounded to tenths on this machine.


## 07 | Up close

1. Extended the sea under the portrait view when the camera pulls back. It no longer shows the bottom of the water plane.
2. Re-aimed the close camera at the near eye. Added subject controls for the eye, keeper, lighthouse and houses.
3. Refined the large animal's pigmentation, eyelids, iris, flukes, throat pleats and wet surface.
4. Added helmet fittings, hoses, a pressure gauge, stitched straps and boot treads. Corrected floating rivets.
5. Made the reward visible. Each star lights up individually and collecting the fifth unlocks a change of sky.

All three full routes passed, including the tours through the ending controls. I checked camera subjects, the timeline, the light switch, exploration and a fresh start.

## 08 | Coastal detail and audio

1. Gave the 16-bit era its own harbor, aqueduct, houses, moving sailboats and reflected sunlight.
2. Put turning waterwheels at their corresponding landmarks and added windblown flowers and spray.
3. Used the same profile for the animal across the pixel and 3D renderers. Added the missing houses and working lighthouse in the older eras.
4. Replaced the stars above era gates with hollow diamonds so they cannot be mistaken for collectibles. Clipped submerged rock and clamped the horizon during inspection.
5. Replaced the packed audio approach with individual same-origin MP3 and WAV URLs. Added playback cancellation on restart and stopped stale voice requests.

Windows WebKit now plays the beep, all four era scores and ambience, with mute and unmute verified. Chrome recorded a stereo mix. Firefox and a Chrome session with Web Audio disabled passed the same switches. I replayed the adventure on all three layouts, then kept modern art for all nine marked moves on keyboard and portrait touch. All five routes finished without a fall.

## 09 | Recovery and materials

1. Traced a recurring 83–133 ms hitch to the results panel's gradient, through isolated cold launches with and without individual styles. Replacing the gradient cleared the delay. The first two results frames now measured 16.6–16.8 ms on two Chrome runs.
2. Restored position and height during the flight home. Rejected fractional star masks and a saved checkpoint on a submerged bridge.
3. Gave the wheel fixed trestles, an axle and moving hub. Saved its rotation so raising the bridge no longer snaps the wheel to a time-dependent angle.
4. Separated weathered granite paving from cliff rock. Replaced triangular trailing greenery with ribbed, folded ivy, using two additional materials generated locally on the Sparks.
5. Added individual roof tiles, flower boxes, window frames, gutters, steps and chimney smoke to the village. Matched the positions across eras.

All nine physics tests passed. Three Chrome routes reached the ending with no falls, no browser errors and no play interval above 50 ms. Separate reload checks continued from the raised bridge, mid-flight and the Revisit button.



## 10 | Distance, comparison and inputs

1. Reduced ocean and distant forest geometry on small screens. Changed the average triangle count across seven modern phone views from 403,127 to 250,691. Inspection restores the detailed keeper and animal meshes.
2. Closed the visible gap between the first island and its waterline. Retracted the skirt of wet rock as the island rises and softened the outer edge of the beacon light.
3. Added Compare to the magnifier. Tested all 20 ordered pairs on keyboard and on touch, then resumed the same airborne jump. Checked for offscreen controls or overlapping hit areas at eight sizes from 320 × 568 to 1440 × 900.
4. Accepted a controller in a later gamepad slot, reset disconnected input and added Y for Auto. Checked pause, resume, shoulder buttons, stick, jump and Borrow using an emulated standard controller.
5. Protected a stored adventure from a single accidental Start over at the title. Preserved collected stars when beginning Explore again and fixed camera dragging during title inspection.

Keyboard and portrait touch collected all five stars. A landscape run used Borrow for all nine marked challenges with modern artwork. A virtual gamepad run reached the ending too. All four finished with zero falls and no browser errors. The modern 95th percentile was 16.8 ms on this PC. One immediate manual switch at startup in the landscape test took 66.6 ms. These measurements describe this machine running real browsers and do not predict a particular phone's speed.

## 11 | Light, glass and focus

I returned to the published version at 1920 × 1080. The keeper's boots merged into a flat pedestal, the silhouette of the headlamp disappeared against the sky, and every mountain was sharp even at full magnification.

1. Added depth-based ambient occlusion to bring out joins between small parts. The radius scales with the size of the view.
2. Concentrated the sun shadow on the inspection subject and snapped the light to its texel grid. A buckle or an eyelid now casts a shadow.
3. Built a high dynamic range reflection probe from the two fjord panoramas, with a cool sky, a warm spot near the sun and an expanse of water below.
4. Gave bright lamps a smoother falloff and a wider glow, preserving color in their highlights.
5. Added a depth-aware inspection lens, tap-to-focus, a visible focus ring and a setting to disable blur. The aperture closes during regular play.

The 1080p keyboard run found all five stars. Portrait touch kept modern art and used Borrow. Every inspection subject accepted tap-to-focus. Both ended with no falls or console errors. I saw multi-frame stalls during concurrent tests, including before 3D. A separate 1080p run through the entire level in modern view measured a 16.8 ms 95th percentile and 33.4 ms maximum in that era.

## 12 | A working diver's suit

The new lens exposed a square brass hood with a nearly flat black face, a largely untextured raincoat, stiff scarf, block-shaped shoes and a hose that ended above the helmet.

1. Rebuilt the helmet in layers with chipped enamel, a bronze seam, a threaded lamp, slotted screws, vents and a connected breathing hose.
2. Recessed a curved glass visor into a machined port. Two blinking bars shine through a fine emitter grid under the reflected sky.
3. Sewed a folded coat and sleeves around the joints. Added a compass badge, working-scale zipper teeth and woven sailcloth.
4. Replaced the mitten and rectangular boot shapes with fingers, curved heels and toes, crossed laces and stitched leather welts. The belt buckle, pouch, tanks and gauge have separate finishes.
5. Refined the moving scarf with woven hems and a folded collar. Added a closer helmet view and a small-screen version of the hardware. Macro inspection brings back the tiny fasteners.

The 1080p star hunt and 844 × 390 touch route completed the level with zero falls and no browser errors. The magnifier, camera subjects and repeat play all passed. Across the same seven phone-size views, smaller hardware reduced the mean from 376,565 triangles to 249,309. The previous release averaged 250,691.

## 13 | A living eye

The keeper's new visor made the painted yellow eye below the island look flat. In orbit the space between its rings opened up. Two tubes stood out across the jaw and pale marks hovered above the back.

1. Refracted the line of sight through a curved cornea onto the iris underneath. Added individual radial fibers, a dark outer ring, a responsive pupil and the fjord reflected in the tear film.
2. Rebuilt both lids as folded skin with a closing shape. The lid stays in contact all the way through a blink, even in profile. Inspection leaves the eye open.
3. Carved the lip channel and throat grooves into the body and gave the ridges, lighter underside and dark recesses a shared path.
4. Added mottling, salt scars and changes in surface gloss. Embedded the turquoise and amber points into the skin and modeled small colonies of hollow, ridged barnacles along the nose.
5. Extended the wave through the flukes and flippers, gave the stroke a varying tempo and bent the normals and shadows along with the back.

The desktop hunt and portrait Borrow runs both finished with no falls and no browser errors. At 1080p, the modern 95th percentile frame interval was 16.8 ms and the maximum was 17.2 ms. Portrait had the same 95th percentile with occasional stalls, including a 617 ms frame. A follow-up test without screenshots overshot the disc and kept jumping on its edge. I corrected the input script to walk back onto the plate, keeping the puzzle intact. The retry finished with one fall. I recorded this separately from the two inspection runs.

## 14 | The lantern and the row of houses

The Tower shortcut had become a close-up of a handrail. The lens was a white cylinder. I could see right through parts of the stair and the cottages had identical yellow windows and blocky planters.

1. Fitted a barrel of refracting glass wedges, prismatic edges and a moving light source behind metal stays. Lifted the camera above the railing and moved focus to the glass.
2. Added the inset compass, engraved intervals, square signal and a weathered walking surface directly below the keeper's boots. Preserved the original collision box.
3. Rebuilt the spiral with supported treads and a continuous handrail, courses of salt-stained masonry, portholes and a bracketed gallery.
4. Replaced flat window lights with a study, kitchen and hearth. The interiors, curtain folds, frames and reflections move by different amounts as the camera turns. Porch lanterns light the woodwork.
5. Gave the houses their own siding, shingles, stepped chimneys, shutters, gutters, hooks and planted window boxes. Moved the grass and loose lightbulbs away from the front doors.

The 1080p star hunt and landscape touch play finished without a fall. Both tours passed, including a close side view of the tower and the houses. Both 95th percentiles were 16.8 ms in modern. The longest modern frame intervals were 100 and 133 ms. I added a separate pacing option and long-frame records to the browser test.

## 15 | From the causeway to the horizon

After the lantern tour I went back to the jumps. The high wall had stretched stone, the footpath repeated every few steps, the grass looked spiky, the sail and bell were stiff, and a white line around the water seemed to hover above it. Looking down from the helmet also exposed raised nails and metalwork suspended just above the pavement.

1. Projected granite at a consistent scale across steep faces, added a wet band at the waterline and shaped the distant headlands around the approaches to the bridges.
2. Fitted irregular flagstones, inlaid brass following each slope and eroded masonry to the arches. The jetty has visible end grain, recessed fasteners and wound mooring lines.
3. Replaced the triangular shrubs with sprays of needles, banks of fescue and patches of poppies. Grouped the trees into stands following the terrain and kept the leading edges of jumps clear.
4. Gave the bronze bell an articulated clapper, embedded its bright diamonds in the casting and hung the keeper under a ribbed cloth sail with cords and seams.
5. Concentrated water geometry along the shore, broke up the foam, added refracted ripples and sun glints, and gave the waterfall a spillway, separate falling streams and spray.

At maximum magnification I could still see serrated edges on the helmet and streaks between the blurred leaves. A stationary inspection now combines up to 16 samples on desktop or eight on a small screen. The history clears on camera movement, focus, comparison and play. I added a reflection that follows the curve of the visor, extended portrait zoom and checked that a pinch, tap, rotation and return to play all preserve the correct state. The estimated memory for decoded color maps with mipmaps fell from 137.79 MiB to 68 MiB on the phone profile. This excludes geometry, render targets and the rest of the browser.

The final Chrome checks included two five-star hunts at 1920 × 1080 and 844 × 390, a 390 × 844 route with modern graphics and borrowed moves, and a controller route. All four finished with no falls or console errors. All twelve close-ups across the first three runs resolved at the intended sample count. The modern 95th percentile frame interval was 16.8 ms in each run. The longest modern intervals were 17.8, 17.8, 83.3 and 166.7 ms respectively. These timings measure the browser animation loop on the test PC, including occasional stalls, with some tests running concurrently. They do not predict performance on phone hardware.

## 16 | Where the time went

I played the public 6323cc6459 release in Chrome at 1920 × 1080, starting Modern immediately. I measured 55 gaps longer than 50 ms in the stream of frame submissions. The largest was 232.7 ms. A second computer with a Radeon 8060S had a 33.3 ms display interval even on a blank 2D page. Its automatic mode kept losing resolution.

1. Chrome traces showed the first full-screen gradient and the spread shadow on the borrowed move blocking GPU raster work for about 80–96 ms. I prepared the gradient behind the loading screen and replaced the shadow with a scaled dot.
2. The first key spent over 40 ms setting up audio. I moved device preparation to loading, kept playback tied to the first gesture and limited background clip decoding to two at once.
3. I primed the geometry and mixed-era rendering paths. The instrumented route originally acquired another 410 geometries during play. The second run acquired zero. A nonblocking fence finishes the warm-up.
4. I limited the render queue to one job and the most recent pending input, and stopped rewriting the timeline and visibility flags on every tick.
5. Automatic quality now learns the display cadence, waits for sustained load and keeps a full-size buffer for inspection. The Radeon held 1920 × 1080 throughout, up from 1056 × 594. The first calibration attempt missed players who started immediately. It now includes loading frames.

The same opening Chrome trace had no gap above 34.2 ms. An instrumented all-era hunt finished with five stars and no falls. The PC had bursts of full CPU utilization. Frame delivery still had gaps, including a 359 ms interval in the 8-bit section. Frame submission, renderer work and receipt times were recorded separately. This remained open for the next runs.

## 17 | The keeper under magnification

The next tour showed a flat light inside the visor, dots for wear, a blown-out headlamp, pasted-on vents and a collar with parts of two hoops cutting through it.

1. Refracted the view through the rounded window onto a recessed, individually gridded emitter. Light from the fjord, water beads and faint salt traces cross the glass.
2. Added scuffed paint, fine machining lines, oxidized metal under chips and the small 01 stencil on the cheeks. The local material coordinates keep wear attached as the head turns.
3. Turned a stepped lens around the lamp filament with a warm reflector, finer barrel knurling and a weaker halo in close-up.
4. Recessed the air intakes, fitted new bronze slats, compression seals, slotted dome fasteners and washers and refined the tuning wheel.
5. Replaced the clipping collar hoops with stitching in a folded wool mesh. Made the focus follow the player panning down the suit and brought the closest view in from 9.7× to 15.9× at 16:9.

The 390 × 844 portrait touch run finished the four locks in Modern with zero falls. The longest animation interval in Modern was 33.3 ms over 5,393 intervals. The inspector accepted pinch, refocus, rotation, orbit, quality changes and resume. The simulation clock stayed fixed during inspection. This was Chrome device emulation on the PC.

## 18 | From the cornea to the sea

I ran the five-star route and examined the surface, eyelids and coastline at multiple angles during the pullback. At high magnification I found a flat iris, a sliding pupil, an overly bright reflection and a hard edge on the side of the lid. In the wide shot, foreground arches seemed attached to the moving subject.

1. Added a second layer of iris fibres, with depth-dependent refraction and fine radial interruptions. The new close limit is 50× at 16:9, up from 30.9×.
2. Made the pupil dilate against a fixed outer rim and remapped the surrounding pigment to travel with it.
3. Separated the fluid film, cool skylight and small warm catchlight. Orbiting changes the reflections without moving the pigment.
4. Fitted the eyelid seam to the actual head surface, with an interpolated profile through the blink and finer skin detail at the transition.
5. Moved the shore and wave pattern together as the camera recedes. Advanced the depth change after examining the first four seconds of the rise.

The 1920 × 1080 hunts on Windows and the Radeon each finished with all five stars and no falls. All four inspection subjects passed the framing and control checks. In the instrumented Windows run 5 of 5,645 render intervals exceeded 50 ms, all during high CPU utilization. The slowest of the other 5,392 intervals was 31.3 ms. The Radeon held full resolution and had two submission gaps over 50 ms.

## 19 | Lantern glass and painted wood
The landscape inspection showed a column of light that looked solid, joints without fittings, featureless window edges, wood knots running from one board into another and flowers made of coloured triangles.

1. Turned the barrel to a new profile. Traced light through both glass surfaces, with a chimney, burner, reflections of the mountain and cage, traces of salt and different angles for each prism.
2. Fitted the cage with split collars, ferrules, washers and slotted screws. Moved the tower close limit from 22.7× to 41.2× at 16:9.
3. Gave individual panes a slight warp and reflected horizon. Fitted the upper sashes with glazing beads, catches and screws. Added a keyhole, letter plate and lantern cage beside the door.
4. Gave each board and window moulding its own grain and local wear. Corrected the grain direction on the vertical timbers.
5. Planted the boxes with curved petals, pollen, folded leaves and trailing shoots. Followed the window as the zoom increases to 70×, up from 32.1× at 16:9.

The first glazing shader used a reserved word. I corrected it and tested eleven views in Chrome. The 844 × 390 touch hunt collected all five stars without a fall and passed the full inspection tour. The Radeon also completed all four puzzles in Modern without a fall. Automatic quality reduced width from 1920 to 1632 and restored it around 21 seconds later. The Windows capture recorded 14 intervals over 50 ms, each above 80% system CPU use.

## 20 | First zoom, fine focus and missed frames

I went from a fresh start straight into Modern, zoomed to the limit, turned the camera, picked a focus point and resumed three times. Only the first exposure stalled. Looking down lost the boot detail. Small fittings were costly even at a distance. Idle inspection kept drawing. A delayed frame could move the keeper past a jump before I saw it.

1. Prepared the exact high-precision blending path during loading. The slowest render call during the first still fell from 124 to 1.8 ms in Chrome. Added Shift+Z and a long press on + for direct access to the close limit. On a 4K desktop the camera now uses all 3840 × 2160 pixels for inspection and returns to 3055 × 1718 on the move. I checked the actual render sizes through three cycles. A pixel comparison caught subpixel drift in the first view. Freezing the internal tracking targets while the camera eases now gives an exact pixel match after zooming out and back, with the wheel and on touch.
2. Used the median of five depth readings to hold focus through small gaps. Integrated the still in linear light with edge-limited sharpening. Modelled the leather panels, eyelets, stitching, laces, bows and separate boot shadows. Added fine leather and stone grain from the Sparks. A follow-up touch test exposed a tight pan limit. I extended it to reach the boots, centred them on tall displays and made the contact shadows follow the tilted slabs. Removed a dark texture edge from the brass fittings and fitted the far bell with compass points and slotted centres.
3. Simplified distant fittings on Automatic and restored their full detail for inspection. Updated the sea reflection at a lower rate with a new projection on each frame. Median triangle count across the Modern run fell from 878,711 to 572,683. In a further check at 147 metres, a lighter index for distant ivy cut the scene from 690,245 to 594,357 triangles. Each leaf returns to its original shape in Inspect.
4. Shared the pose, reflection and shadows between samples of the same exposure and stopped redrawing the settled still. Made resolution changes wait for a sustained slowdown. Both machines held 1920 × 1080 on the Modern route.
5. Limited simulation progress while the renderer is behind. With the renderer deliberately held for 353 ms, the keeper advanced just 0.188 metres, accepted a jump during the hold and cleared the first obstacle without a fall. The simulation still uses 120 steps per second.

The Windows Modern run had 6 gaps over 50 ms in 5,376 submissions. Each coincided with over 80% system CPU load. The longest of the other 5,281 intervals was 36.5 ms. A blank Chrome canvas also stalled for 273 ms under heavy load. A second all-era hunt on Windows had 12 late submissions, all during high load. On the Radeon the same hunt had none in 2,822 submissions, with a maximum of 38.1 ms. Both hunts completed with five stars and no falls. A clean start and three successive zoom, orbit, focus and resume cycles passed on the revised build.

## 21 | Finding the 4K delays

I opened Demos in Chrome, played the public build b97db609ca at 3840 × 2160 and kept the modern picture while borrowing four earlier moves. The keeper made it home without a fall. Eight of 5,370 Modern submissions were over 50 ms apart. The longest was 167.4 ms. I measured the worker and GPU separately at ten points along the route.

1. Hidden islands were still getting transforms. I now walk only visible branches after animation. The reflection, shadow and main cameras share that pose.
2. The water rendered tiny bevels a second time. An alternate index follows the silhouette of each stone in the moving reflection. At 221.4 metres, reflected triangles fell from 244,524 to 188,716 while the main view retained all 291,666.
3. The sky shaded pixels behind the cliffs. It now runs after the solid coast, at the far depth. The transparent surface also draws in a single pass.
4. After a missed refresh the next frame still did every secondary render. Automatic can reuse a shadow for one frame and reproject the water briefly. Changes in framing and inspection end this reuse.
5. Contact lighting and a moving inspection camera could both use oversized buffers. The motion pass now traces against a smaller guide and retains full depth. On a large screen the camera finishes moving before it switches to the full still.

The 221.4-metre GPU peak in two short captures fell from 15.56 to 7.12 ms. The next full run still had ten gaps over 50 ms. I ran an empty Chrome canvas alongside a further crossing under load. Sixteen of 43 long game intervals overlapped a long control interval. The system CPU meter reached at least 90% in 41 of the 43. That left both frame delivery and contention to investigate.

## 22 | Glass, light and depth

I took the five-star route at 4K through all five eras. No falls. At the old zoom limit the glass showed the wrong horizon, drops looked flat, brass screws looked painted, a side fitting served no purpose and the headlamp had no visible light source.

1. A stopped view gathers six directions of the nearby scene, one face per frame. The curved glass reflects the coast and excludes its own surface. Turning the camera no longer draws a false vertical horizon.
2. The visor has a second faint reflection, light cells under the glass and droplets that bend the view, collect a highlight and cast a little pool of light.
3. I cut slots into domed fasteners and gave the rolled brass separate scratches, pitting and tarnish.
4. The side fitting now contains an altimeter. Its hand measures the keeper’s height, even if you open the lens in the air.
5. I built a filament, supports and a reflector behind the lamp’s stepped glass. The ridges split the highlights when viewed from either side.

I checked the helmet face-on, in profile and looking down over the harbour. The follow-up portrait run collected all five stars. On a second computer, Chrome on the Radeon 8060S, the early 4K run had 150 gaps over 50 ms in 1,984 submissions. The cost persisted even with simpler antialiasing. Reducing just the transferred surface changed the median from about 44 to 33 ms.

## 23 | Details within reach

I played the five-star route with portrait touch controls, then inspected the keeper from eight directions. The scarf edges were smooth, the badge was a flat symbol, leather seams broke the highlights, the boot cords looked hollow and the shore looked soft next to the keeper.

1. Fine wool follows the actual triangles of the folded collar. The desktop scarf has 1,750 loose fibres, with a lighter set on phones. Whipstitches wrap underneath it.
2. A raised compass rose uses two directions of satin stitch and a sewn border over diagonal twill. The harness has rows of lockstitches.
3. I joined the normals along the rolled leather edges, added creases and rubbed highlights and toned down the first pass after seeing the toe caps at 1:1.
4. Three twisted strands run through brass eyelets and into a bow. The laces have metal ends. Curved stitches run around the welt.
5. Granite has damp recesses, mica and pale inclusions. Cut wood has visible end grain, resin and splinters.

Two DGX Sparks supplied the new surface studies. I checked the final materials with the keeper on stone and timber. A separate Automatic setting now detects repeated slow deliveries of large buffers after quick draws. The next Radeon crossing had 13 late submissions, including several at startup. The next Windows 4K hunt still finished with every star and no falls.

## 24 | A closer look at the ending

I played from the first square to the five-star ending in a 4K browser, then revisited all four final subjects. The wet eye lacked depth, the tower lens had flat bands, the windows looked printed, the flowers ended in sharp polygons and the white water repeated.

1. I put a moving layer of radial fibres under the cornea, followed the lid with the wet edge and anchored the reflection to the curved eye. A bright arc in the first pass was removed after checking daylight and night views.
2. The lighthouse now has a stepped Fresnel lens. Its glass bends the cage behind it, splits the edges of highlights and contains small bubbles. A brass plate sits between the mounts.
3. Six panes have slightly different distortions. The flower box reflects in the glass and a warm kitchen is visible behind it.
4. I folded the petals and added veins, pollen and jointed stems. A bumblebee visits one red bloom. The closest inspection now reveals a faceted eye, branching wing veins, leg hairs and individual yellow grains. A later orbit caught the rear wing piercing a petal, so I adjusted their angles and clearance.
5. Two scales of lace-like foam now break across the rock edges. The finer layer appears when the camera gets close to the shore.

I checked the end in sunlight and under the northern lights. To catch the slow transfer case earlier, I measured four existing warm-up transitions before play. On the Radeon, Automatic could prepare the motion canvas before the first step. On the RTX 5090 it kept the 3840 × 2160 output throughout the crossing. A separate three-cycle 4K zoom test logged 1,024 renderer replies with a maximum interval of 19.2 ms.

## 25 | Putting the close-ups under player control

I played Modern in landscape touch mode, borrowed all four moves, reached home with no falls and restored the saved game. At maximum zoom, small features were hard to find. The framing missed on a turned or moving body, the camera could run into the subject, the touch controls moved under a finger, and switching to a 4K still was still expensive on the Radeon.

1. Press X or select Macro in the magnifier. Six named details are available on the causeway and three more open at the end. Wide view gets you back. The keyboard, pointer and touch routes share the same controls.
2. I took the focus points from the stopped skeleton, including the individual knee and sleeve. Both directions of travel now work. I moved the embroidered backing clear of the raised arm and tightened the plies of the thread and boot cords after seeing them at native size.
3. The camera keeps a minimum distance and then narrows its field of view. The closest desktop view spans about 31 mm vertically. A logarithmic zoom curve fixes the reverse motion I reproduced on four screen shapes. Pan follows the turned camera.
4. The whole toolbar appears together so a long press lands on +. A rotation retains the current detail. I also fixed a light switch that changed the icon while the actual light remained halfway to dawn. Changing the light now leaves the pose and clock untouched.
5. Slow 4K transfers used to send all 16 intermediate exposures to the screen. The slow path now develops each sample on the GPU and sends the finished picture in four native-resolution pieces. They appear together. A new camera move cancels an incomplete set. The ordinary path still updates progressively.

In a six-subject Radeon test, the first version recorded 102 intervals over 50 ms among 805 renderer replies. The final transfer experiment recorded four among 906, all while choosing or turning a view. No exposure or refocus interval exceeded 50 ms. Three lossless 4K comparisons of the two delivery paths differed by at most one unit per colour channel. On the Windows test PC, consecutive full Modern runs in Automatic and High had zero long submissions in 5,386 and 5,388 intervals respectively. Both reached home. These are browser timings under the load present during each run. They do not measure monitor scanout or guarantee the same result under contention.

I also dragged the era divider twice at maximum zoom on the Radeon. The first pass had 74 gaps over 50 ms in 82 replies during the drags. The game was redrawing both views even with the pointer at rest. I kept their colour and depth buffers while the camera is still and made a change in either era invalidate the pair. The repeat had no long gaps in 129 replies during the drags. One 57.6 ms interval followed release. I compared seven pairs at full size against the regular path, including both directions across the Modern boundary. The largest change was one level out of 255 per channel.

I repeated the opening on the public site. On a fresh visit, the Radeon spent 12 of the first 45 intervals over 50 ms. On three reloads it recorded zero, one and zero. Two conflicting warm-up readings could leave the game copying the full surface for the first few steps. Automatic now uses extra monochrome frames only if the initial readings are inconclusive. It allows a full refresh for a late handoff. With two warm-up measurements deliberately withheld, all seven Radeon starts selected the smaller motion output and all four RTX starts retained the full 4K output. The held pictures stayed at full size. The renderer also keeps its current buffers through sporadic delays when most frames have ample time to spare. It can restore detail sooner after deeper cuts.

To check the remaining interruptions, I ran the first public update in High on Windows while sampling CPU time for the game's browser processes separately. Three of 5,377 Modern submission intervals exceeded 50 ms. Near each one, other Chrome processes accounted for at least 87% of the computer's CPU time while the test browser accounted for at most 2.7%. These are short samples and timing correlations. No other workloads were paused.

The five-star Radeon pass also showed a cluster of delays during the 16-bit crossing. I combined adjacent pixel strokes, drew the swaying grass in one strip and clipped spokes outside the screen. The translucent wheel still receives every overlapping dab of paint. At 267.5 metres, the 16-bit picture needed 7,794 rectangle calls instead of 13,058. In six alternating batches from 244 to 281 metres, median drawing time on Windows went from 8.24 to 4.38 ms. A separate Chrome comparison at three aspect ratios and two zoom levels found no change in 161,623,056 channel values across 252 images.

On the next public pass I could lose a quick X while the picture was still changing into Modern. The menu now opens when the camera is ready. Escape cancels the request. I also moved the dark gradient off the close-up so the whole subject gets the same exposure. In the magnifier, use H or the crossed eye for a clean frame. A click or tap restores the controls.

A separate Chrome trace found a hitch about four frames into a camera move on the Radeon. For a short time after a 4K print appears, the renderer now reuses the finished exposure behind it. Pointer or keyboard activity can briefly wake that preview again. It never rerenders the world to do this. In the trial, 23 of 32 moves after an existing close-up had a compositor gap of at least 51 ms starting within the first 210 ms. With the short preview, that fell to 2 of 40 moves. Across the full moves there were 62 intervals over 50 ms in 1,369 before and 29 in 1,815 after. Loads varied and there were still hitches under contention.

An unusually slow start exposed another problem. Consistently long transfers could all exceed the threshold for excluding a single pause. Automatic now checks for clusters of those transfers, including during camera motion. I simulated 137 ms of extra transfer time in five isolated browser tests. Movement and orbit switched to a smaller preview. In High, with one delay, or during a stationary exposure, the output size stayed unchanged. All five confirmed a full 3840 × 2160 picture at rest.

## 26 | A busy browser on a 4K display

I played the previous public version through the gallery in High at 3840 × 2160. All four Borrow trials worked. Of 5,240 Chrome display intervals, 25 exceeded 50 ms, the longest 348 ms. In a second play through the opening I put twelve timed CPU jobs in the page's event queue. All twelve interrupted the visible game. One gap was 710 ms.

1. The renderer waited for the page even with the GPU idle. The rendering worker now wakes independently after a missed refresh and draws the world from its most recent copy.
2. Holding the last pose froze the water, birds and scarf. The weather and cloth have a separate clock. Burst ages, terrain and jump windows stay on the simulation clock.
3. Running blindly through late input risked missing a ledge. The worker uses the same 120 Hz physics and progressively slows before takeoffs, double jumps and ground pounds. It never advances a long interval in one draw.
4. A stale page callback could rewind the keeper after a burst. I reproduced it on twelve of twelve returns. A single ordered reply now confirms the steps actually drawn. The page runs those ticks once before taking a new input.
5. Recovery could redraw the shadow, reflection and scene together. The light projection can now survive a refresh when the reflected camera updates. I limited autonomous draws on systems with slow transfers after seeing the extra draws compete with an unfinished copy.

I repeated 56 foreground jobs on a short stretch of the route at 4K High. A separate low priority process adjusted its own work to available CPU capacity. The previous build showed 55 display intervals over 50 ms with median system CPU at 85%. The candidate showed zero with median CPU at 88%, a longest interval of 32.12 ms and no position reversals in the 56 handoffs. This isolates a busy page. It cannot guarantee scheduling of the entire browser. The next full run had four long intervals out of 5,642 at 82% median CPU, including a 439 ms interruption at 100% CPU.

## 27 | Inside the keeper’s helmet

I ran a five-star hunt at 4K with the same background pressure. I verified audio playback, cleared all four gates, saw the ending and reopened the saved adventure. Then I took the camera back to the keeper, checked full-size crops and orbited from both directions.

1. The lens stopped at a whole subject even when the interesting detail was tiny. Added a second stop in the same camera. A labelled button, V, the existing zoom controls and a pinch all reach it. V also returns to the first framing.
2. The smallest drops were nearly identical stamps. Modelled a group of curved beads against the real pane with uneven contact lines, refraction, internal reflection, smaller bubbles and a mineral ring from Spark 1. The image in the water comes from the current coast.
3. The dial became flat at close range and its hub showed polygon edges. Built a movement under the pointer with four toothed wheels, three jewel bearings, a hairspring and bridges. Moved the serial clear of the scale and improved shadows at millimetre distances.
4. The lamp coil was a luminous zigzag. Wound a solid tube between two leads behind the glass. The contacts, hanging supports, ceramic insulators and reflector can now overlap as the viewing angle changes.
5. Machining marks ran straight across circular instrument parts. Wrapped the grain around both tool axes, varied the polish and let the edges catch the light as the keeper turns.

## 28 | The keeper’s clothes and the cost of a queued frame

I replayed the level with phone controls in portrait, collecting the four borrowed abilities. The keeper fell once and reached the ending. I reopened the save, checked focus and the comparison and then inspected the moving clothing at the second zoom stop. A second run checked the transfer to the Radeon. It completed without a fall. Two of its 2,681 display intervals exceeded 50 ms, with the longer at 51.35 ms.

1. A queued second tap could take an ability back immediately after borrowing it. A second tap at the same trial now leaves the selected move ready. Choosing another era still releases the loan.
2. The scarf’s weave broke up into a painted pattern. Knitted a little ivory repair into the front of the scarf using continuous curves with crossing plies. Darning takes the camera to that patch.
3. The middle of the compass badge had no fastening. Changed the yarn lighting, stitched the centre together and tied the cord with a raised knot. Checked the curves for invalid end tangents.
4. The laces looked cut off at the boot. Passed the braided cord through rolled eyelets with tool marks, bent the ends and put aglets on the tips. Added a second hide study from Spark 2 for the fine wear around the holes.
5. On the busiest Windows run I found up to twelve outstanding GPU markers at a time, including one more than 17 seconds old. Put a two-frame limit on submissions. Only the newest waiting pose is eligible for the next slot. The page takes precedence over extra motion. Auto can temporarily reduce its moving surface under sustained GPU pressure. High keeps native pixels. I also stopped reserving large photo buffers before opening the lens at 4K.

In another run under simultaneous system saturation the diagnostic sampled no more than one outstanding marker. Long display intervals still occurred. I kept measuring those separately from the timed foreground tasks.

## 29 | The bell, window box and eye

I played a five-star hunt on the second computer in Chrome with a 3840 × 2160 viewport and Auto quality. It completed all four gates without a fall. The output during travel was 1920 × 1080. Of 2,936 display intervals measured at 30 Hz, nine exceeded 50 ms and the longest was 98.94 ms. In the lens, zooming in farther on the old centres gave me blank pupil, a flat star and the middle of the bee’s back.

1. Moved the bee’s second framing to the face. Rebuilt the compound eye with small convex facets catching separate reflections from the coast, a much finer rim of hair and jointed antennae.
2. The flower centre looked like plastic beads. Separated the lobes of the anthers, rooted the stems, set individual grains in the openings and carried some over onto the muzzle. The aperture now resolves a difference in focus over a few millimetres.
3. The nameplate had two round blobs in place of fasteners. Fitted the screws and their seats. Used the angle of the cut, pits, wear and brushing to break up the reflection.
4. The maker’s mark fell apart under magnification. Replaced it with a relief of the lighthouse and its travelling companion, set in a fluted brass rim. The five settings in the enamel record the five stars even when seen in miniature.
5. The innermost part of the eye was obscured. The new stop follows the edge of the pupil, where the three layers of tissue slide at different depths as seen through the fluid. Reduced the warping at the root of the fibres.

From a saved ending in Chrome I used the keys and buttons to bring up the iris, enamel, compound eye, clockwork and embroidery. All ten framings supplied 3840 × 2160 stills. I switched night lighting, reopened the menu and resumed. Repeated the six keeper subjects on the outward route.

## 30 | Holding a moving shot at 4K

I played in High in Windows Chrome at 3840 × 2160 with background CPU load. The keeper finished with all four gates, 26 jumps and no falls. Game audio ran, 23 recordings decoded and I reopened the save. On this run, 879 of 3,224 display intervals crossed 50 ms. Median system CPU was 86%. The worst gap was 487 ms during the reveal. I also drove the same stretch on the second computer, zoomed in and out six times while injecting page delays, then repeated those checks on the changes.

1. Moving the magnifier stopped the instant the page got busy. A renderer with a copy of the camera and its destination can now finish the move. The subject, time of day and wind stay frozen. I delayed the first full exposure until the page accepts that camera, including its exact working distance.
2. A pending pose sometimes jumped back in front of the latest one. The renderer now gives the fresh input priority and reports how far it advanced. If the page already processed some of the same steps it takes only the rest. I checked 56 returns after 74–215 ms interruptions and another twelve up to 730 ms. I also fixed the menu state left behind when switching subjects quickly.
3. A delayed transfer on a 30 Hz display could miss a whole refresh. The worker can now fill half of that interval on a slow moving surface. I tested three timings and kept the midpoint. Switching output dimensions in response to short fluctuations caused 140 ms and 129 ms pauses. The output now remains stable through those changes. The camera can advance between transfers, with a short limit on any one step.
4. A native crop of the clockwork showed an unfastened spring. Added its anchor, brass regulator fingers and a finer finish. The lamp now has 407 turns of fine wire around ten main coils. The supports carry heat away at the two suspension points. Real openings appear between the turns in side view.
5. One-to-one crops still showed smooth threads, cut ends over the eyelet and angular joints on the bee. Built a fine layer of overlapping fibres and a shaded scarf lining, bent both laces down through the brass and rounded the leg joints. Also fitted a glass cover to the miniature enamel and broke up the brightest strands of the iris with smaller pigment clusters.

On the Radeon in Auto with a 4K viewport, the first complete five-star test under load had 139 long intervals in 2,786. In the last development pass it had 17 in 2,898, with 88% median CPU, a 47 ms 99th percentile and a 74.14 ms maximum. Both runs completed without a fall. The moving output was 1920 × 1080. The camera test separately checked full 3840 × 2160 exposures. All six deliberate page pauses between 223 and 644 ms left the lens moving. The original loaded zoom test produced 73 intervals over 50 ms in 185. One candidate had nine in 260. Build 9e3ff208d8 drew 69 frames within the six injected tasks with no backwards step. One of 263 display intervals crossed 50 ms, at 53.2 ms with measured system CPU medians of 88–90% during the six moves. I kept the full colour precision and the original shadow accuracy after testing alternatives.

Windows performance varied with concurrent CPU and GPU work. A later complete High run at 82% median CPU recorded 104 intervals over 50 ms in 4,433, including six over 100 ms and a 244 ms maximum. Five of the six overlapped 100% CPU. Even Chrome clearing an empty canvas at native 4K showed six gaps over 50 ms with a 216 ms maximum during a separate control. The scheduled tasks are repeatable. Availability of the rest of the computer varies between trials.

The renderer never tries to simulate an entire long pause as one step. This preserves jump windows and prevents a camera snap. It cannot make the browser present while the whole system is unable to schedule a draw.

### Native-size review after round 30

I reopened the shipped game in Chrome and inspected each of the nine closest views at one image pixel per screen pixel. A small grid was visible in the brass and a dark border crossed the whale. I moved the engraving inside the metal sample and measured the surface slope in the piece itself. I made the eyelet a smoothly turned section with circular scoring and finished the gold wrap over the compass centre. Camera movement can use fewer indices on distant threads while retaining the same vertices. The full stitches return for exposure, comparison, lighting changes and close approaches. The moving shot of the whole scarf used 1.32 million triangles instead of 2.39 million. The still kept them all.

The bee now has tapered guard hairs in individual sockets and continuous antennae with distinct joints. I replaced each 20-triangle pollen grain with an analytic ellipsoid on two triangles. A ray meets the surface in local coordinates and writes its true depth among the hairs and anthers.

I found intersections on both pairs of instrument gears. The new teeth use a common 0.31 mm module, involute flanks and a relieved root. I swept both pairs through 1,440 orientations per revolution. The two original outlines overlapped at every sample. The new pair clearances ranged from 25.38 to 26.14 micrometres and 25.95 to 26.92 micrometres. The small decorative ring now fits inside the pinion.

Edge played the five-star hunt with a 2560 × 1440 viewport at 150% scale. The native 4K run completed with all four gates, no falls, 28 jumps and a working five-star save. Eight of 5,498 display intervals exceeded 50 ms. The longest was 65.38 ms. I hid, restored and hid the interface in Chrome on desktop and three emulated phone sizes. Each pair of clean frames had identical image hashes. I also tested a delayed handoff, sustained graphics congestion, isolated delays and a stationary exposure separately.

In Chrome under background load, with 56 deliberate page interruptions lasting 74 to 215 ms, I counted 323 compositor draws strictly inside those tasks. Every interruption produced at least one. The page accepted the movement after all 56 pauses without losing a displayed step. Median machine CPU was 86% during the trial. All output frames were 3840 × 2160. Six of 737 display intervals exceeded 50 ms. The longest was 138.91 ms. These are Chrome compositor events, which can differ from both the page callback rate and physical monitor output.

I tried adding speculative draws on a GPU-composited 30 Hz surface. In matched short checks the GPU load went from 34% to 64%. In the longer trials the number of display intervals over 50 ms went both up and down. One experimental test stalled under severe scheduling delays and timed out at the reveal. I kept the existing midpoint for slow transfers and the recovery path for normal surfaces. The experimental timers and extra GPU queries are excluded from the build.


### First motion into Macro

The first frame back from the sea spray was too abrupt. Within 17 ms the visible height of the scene jumped from 26 to 70 millimetres. The droplet shrank by 63%. Returning from the dial, lamp, scarf, compass and boots also took away between 31% and 47% of the apparent size in one frame.

I changed the interpolation to limit the rate of change in magnification. The bearing, working distance and focus point travel along the same path. Inputs waiting on a slow transfer share one movement allowance. In the Windows test, the first step on all six took about 7% at 60 Hz. Both directions reached exactly the previous framings. I also checked the other three subjects and an interrupted move on the Radeon. I measured no reversal in these tests.

To isolate a slow graphics driver I used a local test that withheld confirmation of every signalled frame for 145 or 250 ms. This deliberately creates long display intervals. On the 250 ms variant the scarf took 18 display updates in each direction, up from 12, and the biggest optical step fell from about 60% to 20%. The tradeoff was a longer camera move. The return took 2.08 seconds, up from 1.30 seconds under that artificial delay. All six exposures in this trial finished at 3840 × 2160.

I then found a separate pause immediately after the first Macro selection in a new browser. The pause appeared at the visor and at the great eye, even on a phone layout. Without screenshots, Chrome showed a 138 ms interval, including 136 ms inside its raster operation. I hid the new magnifier, hid only the icon, then removed just the two small gradients that drew the plus sign. Each test removed that initial hitch. I restored the original icon and the gap returned at 134 ms.

The final icon uses a circle and line strokes in the same SVG drawing style as the other controls. In two new 4K Auto sessions, the longest interval overlapping the first 120 ms of the approach was 17.5 and 16.9 ms. High on the scarf had a 125.6 ms gap with the gradients and a 39.0 ms maximum with the new icon. All these values are browser compositor timings. The rest of the machine still affects them.

## 31 | What a pixel can hold

I started from Demos in Chrome at 3840 × 2160. With all four old moves borrowed in Modern on High, the existing build had 8 compositor intervals over 50 ms out of 5,306. Four were about two seconds after the bell and four were in the reveal. I replayed the bell from the preceding checkpoint in three fresh tabs. Only one had a group of late intervals on the first swing. A diagnostic camera then counted the actual triangles transmitted for the main image, shadow map and sea reflection. At 221.4 m the keeper alone used 958,384 triangles over these passes. At the reveal the shore still contained individual grains of pollen.

1. Gave the window boxes a shared index for a moving view. A folded petal still has its veins, colour and outline. Auto used to omit all the small flowers. High no longer submits every pollen sac across the water. Inspection restores even the split lobes carrying the pollen.
2. Reduced the walking index on the densely sampled clothing panels, keeping edges, the original positions and the cloth normals. Odd-sized panels now have evenly spaced divisions without a thin last strip. Detailed seams come back before zooming.
3. Kept the two cheeks and the dark slot in a moving screw with 120 triangles instead of 1,088. Applied an index sized for the diameter of each rivet and hollow ring in the helmet, fittings and tower.
4. The bell had a featureless lower skirt and its brass stretched across several castings. Gave it a finer turned shell, oxide below the ribs, worn edges and two waves chased around the lip. In an early test, seams in the reference metal left vertical streaks. I changed how it wraps and rechecked the finished surface.
5. Chrome showed a 3840 × 2160 overlay and a second pass to blur the moving world behind the timeline. Split the falloff along the two screen edges, isolated the controls and used a darker tint for legibility. Chrome showed two bands 368 and 648 pixels high with the 44-pixel header on its own layer. The central part of the image no longer needs the overlay.

On High the measured opening fell from 2,661,240 to 1,168,208 triangles with the same 278 draws. The rising island fell from 3,349,090 to 2,215,674. All 79 tests passed. In a separate run with 4K screenshot capture, the input driver tried to borrow the moon jump at the watchtower outside a Borrow zone. It finished with four stars. I switched back to the era control for the watchtower.

The first new five-star Radeon run under load recorded 0 of 2,922 intervals over 50 ms and a maximum of 48.05 ms at native resolution. The previous version recorded 175 of 2,753 on the first try and 2 of 2,911 on repeat. I kept both measurements. On the RTX the new High run recorded 137 of 4,699 over 50 ms and none over 100 ms. Of those 137, 134 were in the last 42 seconds, when the GPU was almost continuously busy. This led to a separate test of waiting for the GPU.

## 32 | A marker is not a stopwatch

I replayed the four-gate Modern crossing on Auto. In this run all 38 display intervals over 50 ms coincided with an older frame still in the graphics queue. The scene spent much of the trip at 1,232 × 693. I alternated queue depths in Chrome, then repeated the first 71 m with delayed recognition of real WebGL fences. This test adds 29–77 ms to the time it takes for a completion to be visible to the worker. It does not stall the page or alter the controls.

1. Reserved a third graphics slot for motion on large, fast displays, including the zoom approach. Two slots gave 50 long display intervals in the delay test, three gave one, four gave six. In the separate live queue sweep six slots let a delayed pose wait over 200 ms. The small-screen, stationary and 30 Hz paths retain two.
2. The oldest fence can already be several refreshes old when the worker first polls it. Timed only the interval that actually holds up the response. Kept those waits out of the estimate of how long the browser takes to copy the picture.
3. A full queue previously sent even a fast compositor to the small handoff path. Kept the 4K output when Auto needs cheaper shading, with a 1,920 × 1,080 lower bound for the moving scene on a 3,840 × 2,160 desktop. Retained the separate fallback for browsers measured to have slow transfers. All stills use the full output.
4. An animation callback and the reply to a previous submission can arrive in either order within the same frame. Stopped treating this alone as overload. Allowed headroom to accumulate through isolated late timers, with a reset on serious contention.
5. A stationary High close-up reused the 1,212 × 682 moving contact map even when Auto inspected the same subject at 2,035 × 1,145. Switched both to the finer map, kept fractional depth in the spare channel and rotated the light samples across the exposure. This separates shadows on successive loops of thread. I verified 16 exposures and the larger map on 15 native views, including the 4.76 mm bee portrait.

All six handoff checks and 82 automated tests passed. The next Auto trip held a 3,055-pixel scene and a 3,840-pixel output throughout, with 18 of 5,096 intervals above 50 ms and a peak of 63.82 ms. The Radeon completed all five stars at native resolution with 3 of 2,918 above 50 ms. The RTX High run used 3,840 × 2,160 throughout at median 100% CPU and 98% GPU. It had 30 of 5,118 above 50 ms. The worst was 161.30 ms during a 148.49 ms pause in an independent timer. A repeat with artificial fence delay also showed one severe gap at 273.75 ms. These are measurements under variable load, with the worst samples included.

## 33 | Above and below the tide

I looked through the forest, both ends of the mill and the landing after the long jump at 1:1. On High, blocks two pixels wide danced across the cliffs as the sun moved. The forest stood on a stack of dark shapes. The ivy cut across the course in identical folds, the high-water mark was almost bare, and individual cells of foam looked like the edges of polygons.

1. Surveyed the slope and recession of the stone at three scales on the GPU before play. Stored both tangent components with the light and the depth of the cracks. Mirrored seams reverse the corresponding slope. The arches and basalt now take the same light at a given point across changes of distance.
2. Cut the skyline, buttresses and shoulders into the same continuous surface that holds the conifers. Used a measured slope to reject roots and a second test to embed loose scree at the foot. Removed separate horizontal mats of moss and unsupported columns.
3. Rebuilt the climbers with nine cupped leaf forms, veins, different ages and a stem segment between each pair of nodes. The leaf tip can move in the breeze while its root stays still. The moving view shares all leaf positions and submits fewer triangles, including on High.
4. Baked the sea's original height into the individual rock vertices. Used a new salt-worn basalt reference made on the second Spark. Broke the first continuous white stripe into sheltered colonies with damp weed, dark lower edges and glints. A second pass turned the projection at corners where shells stretched out.
5. Derived wave slopes and distance to bubble edges once on a periodic grid. The shader still bends one swell with another, reflects the real shore and changes with the clock. Smaller cells and glints gather on the wash around the landing. This replaces several dozen random calculations in each visible water pixel.

The opening now takes 1,072,852 triangles and 272 draws across all passes. Edge at 150% scaling with a 3,840 × 2,160 framebuffer finished the five-star hunt with no falls. There were 11 intervals over 50 ms in 5,549, peak 84.03 ms at median 87% CPU and 98% GPU. The Radeon also completed the hunt but had 152 in 2,607 with a 79.16 ms peak. I repeated the previous build to separate changes in the machine from changes to the scenery.

I also ran a 4K blank-canvas control in a separate Chrome process alongside a full crossing. At 100% CPU and 98% GPU, 234 of the game's 353 intervals above 50 ms overlapped one in that other browser. The peaks were 616.01 and 426.46 ms. This was a reason to reduce memory traffic. A trial packing the lit RGB scene into 32 bits caught an invalid format in the 12-pixel warm-up target. I fixed the mismatch, checked for GL errors and counted allocations. The estimate for explicit buffers and textures went from 989.8 to 884.3 MiB while moving and from 1,062 to 956.5 MiB in inspection. This excludes browser and driver overhead. On nine matched 4K images, 99% of channel differences were at most two steps on an eight-bit display. The antialiasing samples, depth buffer and four-channel half-float print remain intact.

After the correction all 85 tests passed. In the next full native High pair at median 85% CPU and 98% GPU I counted 5 of 5,285 display intervals over 50 ms. The maximum was 50.08 ms, with no gaps over 100 ms. The separate 4K control recorded 24 over 50 ms and a maximum of 193.97 ms over its slightly longer observation. This pair had more free memory than the most congested test. On the Radeon a test of the narrower buffer before the warm-up correction had 179 late intervals and one fall. The control using the preceding build came back with 1 of 2,919 over 50 ms and a 52.96 ms peak. I kept testing the 30 Hz path.

## 34 | Under the lighthouse

I opened a completed five-star journey in Chrome at native 3840 × 2160, moved from the island to the whale, inspected the eye, bee and brass plate, then flew the test camera around the back, jaw and flukes. The solid bumps on the snout had hard polygonal edges. The biggest pale rings recurred almost unchanged on the head and flippers. There was no way to inspect the colonies on the jaw, the fins had straight joints and the finest threads in the eye went soft on the second stop.

1. Built the tubercles on the actual curved surface with a recessed follicle, a tapering bent whisker and the same skin coordinates as the surrounding head. A ray check caught an alias between a tangent and the normal. Tests now check both sides of the body.
2. Added Barnacles after the reveal. The first stop frames the colony. V takes the lens to the six fluted calcite plates, broken rims and pairs of valves. The foot of each animal follows the triangular skin beneath it. I moved the texture coordinates away from a white margin that crossed the first portrait.
3. Integrated a new sample of slate-blue skin made on Spark 1, with directional wrinkles, old abrasions, varied wetness and warm undertones between the pleats. The lip and underside share the same grooves as the body geometry.
4. Added muscle at the shoulder, scalloped the flukes and fitted the surface normals to the spanwise bend. This also removed a seam at the edge of the stroke. The five lights now fade through the turn without a hard slice across them.
5. Resolved the front iris fibres into finer strands that divide, cross and rejoin at different depths in the eye. I varied the density after the first close-up showed a comb-like pattern. The effect fades as a strand becomes too fine to resolve.

I checked Barnacles, Iris and Bumblebee at both stops in the actual menu. They all reached 8,294,400 pixels. A full run on an intermediate build with all five stars produced two intervals above 50 ms out of 5,623 at median 86% CPU and 98% GPU. The two pauses coincided with pauses in a separate blank browser. During the longer one the game took 287.29 ms, the blank surface 203.13 ms and an independent 12 ms timer 217.84 ms.

The moving light now draws simpler silhouettes of the hardware and whale. The main view retains its models. An early version also simplified the stone in the reflected viaduct. I ran the same frames with each change alone, read the GPU back and restored the masonry on High. At the bridge the 99th percentile absolute channel difference fell from 15 to zero. The revised pass used 827,236 triangles there against 1,056,644. During the rise the change was from 2,060,306 to 1,668,172. Both levels of inspection still use the full geometry.

All 89 automated checks passed. I then played the separate four-gate Modern route at native High. At median 87% CPU and 98% GPU, five of 5,260 display intervals exceeded 50 ms. Three were within 0.1 ms of 50 and coincided with a blocked GPU queue. The 189.72 and 125.1 ms gaps were entirely inside 208.5 and 199.96 ms delays in the independent timer. Both coincided with stalls in the second Chrome process, whose blank surface had 29 intervals over 50 ms out of 5,614. On the Radeon, different tests of the frame queue and light camera ranged from 161 to 292 over 50 ms, with one fall on the heaviest run. The changes to the shadow geometry alone did not resolve the 30 Hz problem.

## 35 | Inside the glass

I resumed a saved crossing and a five-star ending in Chrome at 3840 × 2160. I went through the close and closest buttons and hid the instruments to look at the images at one display pixel per captured pixel. The circular depth gauge had straight bands across its face. Part of the glowing coil ended in disconnected rings, the little waves on the whale seal were flat, the droplet had a segmented outline and the boot stitches stopped at square cuts.

1. Recut the gauge. The old pattern came from sampling near the edge of the brass stock. Confined it to the interior and added fine turning marks with a normal derived across the cut. A ruby catches the light above a bridge with slotted, blued screws.
2. Wound a continuous secondary helix at the two connections on the headlamp. The ends enter the wire at a tangent. Added a turned ceramic base, the crimp on the live wire, wear on the support and the small reflection of the filament.
3. Fitted the nine waves and the night sky of the brass medallion from different parts of one piece of mother-of-pearl. Spark 2 made the source material. Formed the gold whale in relief and resolved the rim, tiny dents and engraved pleats. The distant lamp omits the inlay once the whole seal is just a couple of pixels across.
4. Derived the surface normals of each drop from the two tangents of its curved footprint. Fixed the split at the very top where every meridian meets. Trapped bubbles at different depths now move relative to each other as the view changes. Built clusters of tiny salt crystals around the old contact line. A check at night found one glint outside its bubble. Clipped it to the surface. On supported desktop GPUs each of the six reflection faces now measures 800 × 800 in packed RGB instead of 640 × 640 in four half-floats.
5. Followed the true shape of the folded leather when sewing the boot. The thread now dips into each awl mark. On pulling back I found a line of flat-ended cylinders floating over the toe. Replaced those too and tied two turns of waxed cord at the bow. Added the dark recess under the rolled eyelet and old creases in the vamp using a new piece of leather from Spark 1.

In the wide view, the two beams now light a volume of drifting mist. A frame taken as the light swept past the camera caught a dark circular hole in the flare. I moved the depth test to the optical centre of the lit chord. Seawater leaves the whale in narrowing sheets and separate drops. Each inherits the movement of the skin when it leaves and accelerates toward the water. The wake spreads away from the lifting island.

I switched five single-channel maps to R8, kept positions at full precision, and used smaller aligned attributes for rigid batches and yarn. The glass in the cottages originally failed to compile with a four-component colour. Fixed the shader and checked against 13 matched 4K images using the original attributes. In each, at least 99.9% of colour values differed by at most one step out of 255. A separate comparison of the texture masks covered ten views. In the 4K allocation audit, the two changes together saved about 68 MiB of explicit GPU allocations. This count excludes browser and driver overhead.

For the 30 Hz Radeon I ran a 3840 × 2160 blank canvas with a movable delay before each clear. The two runs at zero delay had 9 and 8 gaps over 50 ms in 105 intervals each. Waiting 4 ms gave one such gap in 104. I alternated the same change on and off during the game. Without it, 238 of 2,573 and 108 of 2,849 display intervals exceeded 50 ms. With it, 2 of 2,759 and 1 of 2,915 did. A counterexample in a longer series still had 69 of 2,847 above 50 ms. The 4 ms offset applies only to fresh, moving input on a measured 30 Hz UHD display. A late input, a settled lens and other refresh rates skip it. Deliberate yields do not count as delivery delays.

On a faster 4K screen the queue normally admits up to three frames in motion. If the newest is nearly one refresh old but the oldest is still less than 4.3 refreshes and 77 ms old, a fourth slot can take the next real input. No prediction or still can take that slot. I tried delaying the completion notifications for 29 to 77 ms. The three-slot version showed 632 swaps and four intervals above 50 ms. The extra slot gave 740 swaps, none over 50 ms, with a reduction from 40.5 to 20 ms in the 95th percentile reply time. Real workloads varied. In a different pair of short tests the older version had zero gaps above 50 ms and the newer one had two.

After one 295 ms hitch in the reveal I replayed it three times from a save. The longest intervals in those three replays were 33.41, 36.81 and 32.94 ms. One full High run had 35 of 5,390 intervals above 50 ms, 28 of them overlapping late frames on an independent 4K clear. At its busiest the RTX was using over 31,000 MiB. A subsequent Auto attempt with almost no graphics memory free ran out of test time at 153 seconds. Even the blank browser reached 723 ms between frames. The game was waiting for the GPU hundreds of milliseconds at a time with the internal scene already down to 1920 × 1080. There is no way for a web page to guarantee a fresh display frame if the browser or the card itself is not being scheduled.

I sampled the animation on its own in Chrome with the GPU switched off for that process. The scarf and flags were more expensive than all the other animation put together. The folds now reuse their spatial coefficients, the normals update in place, and hidden flags rejoin the wind using the absolute clock. The median of nine scene medians fell from 517 to 144 microseconds. The Radeon median draw time went from 4.7 to 3.1 ms with 86% CPU in both runs. In the next RTX High five-star crossing, with 88% CPU and 99% GPU, four of 5,487 display intervals exceeded 50 ms. The peak was 66.65 ms. The blank browser had 99 intervals over 50 ms during the common measurement window.

Automatic now also notices a cluster of shorter waits when the oldest GPU command is more than about four refreshes behind. It releases the second moving colour and depth buffers and both resolves until there is headroom. This does not change the High buffer or the 4K exposure. When the next Auto run saw 88% CPU, 100% GPU and roughly 31,000 MiB in use it finished, with 127 of 4,904 intervals above 50 ms. Of those, 116 overlapped delays over 50 ms on the blank surface. The worst game interval of 210.57 ms coincided with a 211.6 ms blank interval. Loads change during and between runs. The blank comparison helps diagnose host scheduling but cannot rule out an additional contribution from the game.

I checked the phase during camera motion on the Radeon by alternating two builds. In each run a test script blocked the page during six zooms for 223 to 644 ms at a time. With the 4 ms offset in gameplay alone there were 11 and 13 long intervals across the transitions. With the offset during moving inspection too there were 7 and 6. None of those 13 fell inside the blocked portions. Waiting during the actual still as well gave 8 and 7 so I left the exposures alone. The camera never reversed on rejoining the page. A separate five-star run with an extra graphics neighbour and median loads of 74% CPU and 48% GPU had six intervals above 50 ms in 2,852, peaking at 112.22 ms.

At full size I found that the bell fittings still had the visor's tool marks across them. Mapped the polish onto each part, rounded the bezels, and cut real slots with a floor and two bevelled sides into the central screws. A repeat test exposed a green grid at the borders of a metal reference. Changed that sample to the weathered bronze and checked the edges again in both D3D11 and Vulkan. I fitted opal chimneys, rolled caps and cages to the two lamps. The light now falls away as you look up inside the bell so the strike face and the turned collars on the clapper can be seen.

All 100 tests passed. I forced delayed graphics, delayed transfers and an isolated stall in six browser tests. All six returned a 3840 × 2160 still. The phone tests used emulated touch and viewport sizes.

### Follow-up at sustained 4K load

I replayed the first publication under a second browser clearing a 4K canvas and again without it. At median 88% CPU and 99% GPU the paired native run showed 19 of 5,403 intervals longer than 50 ms. Twelve overlapped a comparable gap on the blank surface. A later solo run under heavy memory pressure had 344 of 4,761 over 50 ms, 131 over 100 ms. The five-star route still finished. It was enough to reopen the question of how much video memory the crossing needed.

On a supported desktop High now releases the extra multisample colour and depth buffers when the GPU queue stays backed up. At 3840 × 2160 that pair alone accounts for about 127 MiB of render targets at two samples. The scene and output dimensions stay at 3840 × 2160. Both High and Auto can release an idle print and inspection buffers after leaving the lens. This can make a moving silhouette a little more jagged. After about seven seconds of clear deliveries the extra coverage comes back. The controller for each mode keeps its own history.

I read back the WebGL target sizes and sample counts while sending simulated pressure reports. The High scene stayed at 3,840 pixels across when the sample count went from two to zero and back again. The next close-up after releasing the buffers produced a complete 16-exposure print and a 2,035-pixel contact map. The Auto run retained the full output and reduced the moving scene before developing its next 4K print. Seven Chrome tests of delayed delivery, graphics waits and isolated delays returned complete 4K stills.

In a separate 30 Hz test on the Radeon I measured the movement into each of ten subjects, both directions of the second zoom and two changes of light. The first publication had 52 of 1,022 intervals over 50 ms. Of these, 27 began in the first 80 ms of a move. I scheduled one intermediate camera or light exposure as a held 4K image starts moving again. The scene stays frozen and a drag on the divider never requests that frame. Three repeats of the 32 moves during development showed 0 of 1,101, 13 of 1,077 and 8 of 1,083 over 50 ms. Only one of those 21 began in the first 80 ms. The later groups coincided with the browser delivering callbacks at 50 ms intervals. Twelve zooms with forced main thread stalls of 223 to 644 ms showed zero of 479 intervals over 50 ms and no backtracking.

Before the last scenery change two full native 4K hunts showed 5 of 5,513 and 4 of 5,528 intervals over 50 ms at median 85% and 88% CPU, respectively, and 99% GPU in both runs. The peaks were 92.04 and 53.90 ms. These runs have different background loads. This makes their totals unsuitable for predicting performance on another machine.

At full size I traced a black triangle to the right of the bell to the forty-first bird in the level. The Early 3D flock still uses four triangles per bird. In Modern the same bird now banks on the actual tangent of its flight path. The wrist trails the shoulder on each beat, the wings fold slightly going up and the flight feathers separate at their tips. I closed a gap over the long flights on the first model and gave the eye and bill their own colours. One indexed mesh draws all the visible birds. I checked the reflection with a bird wholly above the camera, and compared nine 4K stills before and after skipping birds outside both views.

With the gulls in place, two High runs on the Radeon showed 33 of 2,843 intervals over 50 ms and 1 of 2,759 on repeat, with peaks of 86.82 and 53.19 ms. Both reached five stars. The first included a fall. On the RTX 5090 the new native 4K paired run had 2 of 5,499 intervals above 50 ms at median 87% CPU and 98% GPU. The longer one lasted 133.29 ms, coinciding with 130 ms in the second browser and 141 ms on a separate timer. The native solo run had 5 of 5,489 above 50 ms at median 86% CPU and 96% GPU. Its two longest gaps were 244 and 190 ms. The separate timer paused for 237 and 227 ms respectively. Both routes finished with no falls, 28 jumps and all five stars.

I also slowed just the page callbacks to 20 Hz during four seconds out of every six in a short Radeon test. The renderer continued to run at its own pace. An experimental earlier draw after a late frame had 57 of 638 intervals above 50 ms against 0 of 594 with the existing timing. I left the ordinary crossing timer alone. All 106 automated tests passed.

### Learning the display period

I followed a cluster of extra worker draws on the Radeon back to the start of the crossing. A renderer reply between two browser callbacks could split one display interval into two short simulation steps. The game learned its refresh rate from those smaller steps. A 30 Hz display could look fast enough to need an extra forecast every frame.

In desktop Chrome I limited the page callbacks to 30 Hz, held the page for 46 ms on 45 of the opening frames and released it before the Modern sample. The median page callback interval was 33.3 ms in both builds. The actual Windows compositor was still able to present at 60 Hz. The preceding release learned 20.6 ms and drew 291 extra frames in the next 9.8 seconds. With the original browser timestamps it learned 33.3 ms and drew zero extra frames. The same check with 39 ms holds went from 30 extra frames to zero. This saves work on an actual 30 Hz screen. In this artificial test the 60 Hz compositor could show most of the extra frames. Neither of the 46 ms tests had a gap over 50 ms.

I rejected a version that learned any sustained change of page speed. When I slowed only the page from 60 to 30 Hz in Modern, it stopped the extra draws and also halved the rate of visible updates. The final change allows a clear majority of faster timestamps to shorten the period in Modern, while the quieter eras can still recalibrate in either direction. With the same slowdown the final build kept a 16.67 ms median and a 17.60 ms 99th percentile. In the opposite direction, lifting a 30 Hz limit at the start of Modern brought the 99th percentile down from 33.49 to 17.30 ms.

On the real Radeon I alternated the two periods in short windows of one crossing, then reversed the order in a second crossing. Both timings still had gaps during scheduling pressure. In the reversed run the roughly 30 Hz windows had fewer extra draws but more gaps over 50 ms. The pressure changed too much between windows to use these figures as a speed comparison. With the 46 ms holds on that machine both builds already measured the right 33.3 ms period. I saw 23 of 758 intervals over 50 ms on the earlier version and 5 of 778 on the final one.

With the final timing change on the RTX 5090, a native 4K High run at median 87% CPU and 99% GPU reached five stars in 28 jumps with no falls. None of 5,569 measured intervals exceeded 50 ms. The 99th percentile was 17.76 ms and the maximum was 19.73 ms. This run does not rule out the pauses seen in other tests. I also held the page for 223 to 644 ms during six zooms at median 86% CPU and 99% GPU. The longest of 466 camera frame intervals was 33.5 ms. The seven recovery checks returned a full 3840 × 2160 image and the automated suite reached 112 passing tests, including six new clock cases. The two changed public files are the page and the main game script. The renderer, geometry and recordings are unchanged from the preceding release.

### Reading the finished image

I played the release with the corrected display clock at 3840 × 2160 through the public Demos page. On High the five-era route had 5,662 compositor intervals and the Modern route with all four borrowed moves had 5,539. Neither route had an interval over 50 ms. Both finished with all five stars, 28 jumps and no falls. CPU utilization had a median of 87% on both runs and graphics utilization had medians of 98% and 99%. The longest intervals were 32.01 ms and 32.33 ms. The five-era route also finished in both emulated touch orientations. The close-up stayed on the bee and the shell through a separate pair of rotations.

Under a shared CPU limit on Linux the result was very different. With load, native 4K High recorded 521 waits above 50 ms out of 2,372 intervals. Auto recorded 473 out of 2,543. The group containing Chrome could run for 75 ms of processor time every 50 ms of wall time across all its processes. In the Auto run I counted 1,392 periods limited out of 1,980. Chrome averaged about a quarter of a CPU core. In 65 seconds with at least four out of five periods limited I counted 460 of those delays. In 27 seconds with fewer than three out of ten limited I counted six. A separate 4K window changing just its clear colour also missed updates.

In a third run with no added CPU or graphics work, Chrome's group hit the limit in all 3,285 sampled periods. The computer as a whole showed only 5% CPU utilization. Chrome accounted for about 0.22 cores among the 1.50 in use by the group. There were 1,144 waits above 50 ms out of 1,503 and a maximum of 598.94 ms. The 165 second capture reached the reveal with all five stars and one fall. I counted this as an incomplete playthrough. These counters help distinguish competition for CPU time from graphics pressure. They cannot tell how much of each individual delay the game caused.

I compared four ways of scheduling the first extra draw after a 30 Hz callback. I switched policies every 3.39 seconds within a crossing, then inverted their order. Waiting for two more milliseconds after a delayed wake-up helped in one direction and hurt in the other. I also tested a delay to about 54 ms only in the nine frames after a missed deadline or a slow reply. In three crossings the ordinary policy drew 239 extra frames in the sample windows. The delay reduced this to 35 and had fewer long gaps overall. The windows did not have equal CPU pressure. Where the CPU limit applied at most half the time, the ordinary policy had 5 of 2,083 intervals over 50 ms, compared with 17 of 2,468 with the delay.

To see what those extra frames bought, I made the page skip one in four callbacks while leaving the rendering worker and compositor alone. Both policies faced heavy contention. In six windows each, the normal policy delivered 515 swaps with 98 long gaps. Delaying delivered only 409 with 169 long gaps. I kept the existing schedule for the moving game.

### Inside the shell

The 4K image on the public site showed a little star in the opening of the largest barnacle. Each ridge ended on its own copy of the centre vertex. Side light caught the separate triangles in the floor. I joined the centres and folded the inner lining into a shallow bowl. Each of the twelve cups now closes on a single normal. The two pairs of plates inside each shell have their own coordinates for growth marks. The colour of a stain, the amount of bleaching and the space between the plates vary from shell to shell.

At full magnification I could also see the grit stretching along the raised parts of the shell. The grain now comes from three directions, blended according to the surface angle. A slope measured in the mineral itself breaks up the highlights. Fine white scrapes cut through the growth lines. The valve edges are worn smooth. The new close-up uses the same two source textures, with no extra downloads or draw calls.

I switched the two versions of the geometry and material in the same Chrome scene. I checked the colony, maximum zoom and night at 3840 × 2160 with sixteen exposures for each still. Median GPU time over 168 readings per version changed from 2.00 to 2.08 ms. In a separate game with the new material, Chrome registered 2,191 intervals over 32 camera and daylight movements at median 87% CPU and 37% GPU. The longest was 32.50 ms. For the ten moves into maximum detail the longest was 19.1 ms. The new mesh tests check the area of every triangle, the normals on the twelve floors and the 48 separate valve surfaces in both travel and inspection geometry.

### The first star and short bursts of graphics pressure

The shell update, c04c89753f, finished four more native 4K runs on the RTX 5090 with CPU and GPU medians above 80%. They included Edge at 200% display scaling, a Chrome crossing through all five eras, a full hunt using borrowed moves and a second trip in the same Chrome tab after pressing Play again. All four finished with five stars and no falls. I counted 14 waits over 25 ms in 22,373 intervals. No two were consecutive. None exceeded 50 ms. The longest was 34.36 ms and the longest gap between new game updates was 20.70 ms.

There was a pattern in the shorter waits. Jumping left for the opening star produced a 29–33 ms interval in the first five-era run in each of three fresh windows. I saw the same thing in two earlier builds. Restarting within a tab made the problem disappear. I changed the text, HUD and graphic layers separately in isolated tests. Keeping the motion but replacing the type did not help. Turning off the sliding motion for just the star moved the cost to the next era label. Fading later notices in place and drawing the monochrome one immediately kept all three first pickups below 20 ms and all three next era labels below 23 ms. The monochrome message uses the same square lettering and white line as the rest of the dial.

A separate Edge session collecting screenshots also recorded six long page intervals close together during the reveal. The longest was 113.2 ms. The renderer was submitting the work quickly but delivery fell behind. I tested how soon the game could respond to a cluster of deep graphics waits. The game now counts the time spent waiting for the oldest GPU work on a fast display. Each wait can contribute at most 83 ms. It takes 117 ms of accumulated waiting to switch, and one quarter of the elapsed time comes back off between samples. One isolated pause does not trigger a change. A slow page callback without a graphics backlog contributes nothing.

I passed 224,325 real renderer reports from 42 recorded runs to both controllers. With the timestamps held fixed, 36 runs gave identical decisions. Six led to earlier relief, including one extra burst that the older policy missed. This measures the decision alone. In Chrome I then made a local copy of the worker keep returning pending results for particular GPU fences. I counted the large multisample renderbuffers while rendering Modern at 3840 × 2160. Five different sustained delays led to a switch after 292, 347, 377, 340 and 387 ms on the preceding release. The same schedules led to a switch after 290, 243, 221, 273 and 205 ms on the new one. Both versions left the two extra buffers in place for both isolated delays. Both kept the full image dimensions. All seven separate recovery tests finished with native 4K close-ups.

The candidate took 28 jumps to earn all five stars with no falls on a real crossing at median 87% CPU and 85% GPU. None of the 5,662 display intervals exceeded 50 ms and the longest across the opening star was 19.2 ms. Under an additional 4× slowdown of the page, one of 5,540 intervals reached 60.86 ms. A timer outside the browser paused for 57.54 ms within that gap. I counted the stall. The independent timer does not establish the cause of the entire delay.

Finally the 568 × 320 screenshot showed both versions of the Early 3D label side by side. I corrected the short landscape rule and checked the button, the available space and its accessible name through the first two eras at 28 screen sizes. The six opening captures from 320 × 568 to 3840 × 2160 show the new star message without touching any controls. All 117 automated tests passed.

### Crossing at 4K with a busy graphics card

The five main High tests of `27141d7035` on jez237.com recorded 27,558 Chromium display intervals, with median CPU usage of 87–88% and GPU usage of 96–99%. Four runs peaked below 50 ms. One five-era Chrome run had 140 long intervals in 5,296, peaking at 314.85 ms. Eleven started in the first 1.7 seconds of movement. The other 129 began between 61 and 74 seconds on the flight home. I found a graphics wait of 30 ms or more in or within 15 ms of 135 of the 140 intervals. Fourteen overlapped a 50 ms delay in another Chrome instance clearing a 4K canvas.

**The first jump.** During ordinary pixel-era play on large desktops, the worker now finishes the image on the existing pixel-art grid. The browser scales it with nearest-neighbour sampling. Old GPU fences stay in the queue for when 3D resumes. They cannot hold up another pixel-art frame or signal that it is safe to bring the extra samples back. An era change, split comparison or inspection uses the 3D path. The small-screen and fallback paths still work without the new surface.

In Chrome I intercepted the graphics completion test locally to make the worker wait up to 83 ms on each newly polled fence. I applied this for 1.51 seconds per pixel era. The earlier build had 47 display intervals longer than 50 ms in 86 draws. The new one had none in 300, with a maximum of 17.97 ms. Repeats in Edge at 200% scaling and Chrome Automatic each had zero in another 300 draws. Of 5,444,735 pixels compared per frozen view in Chrome High, twelve were different in Mono and none were different in 8-bit or 16-bit. In separate runs I switched rapidly through the five eras. Across 522 captured images from Chrome and 521 from Edge there were no empty frames. I checked capture order against the compositor timestamps as compressed images can arrive out of order.

**The flight home.** During sustained 4K contention, small metal details can use their existing travel models. Reflections can stay on the water up to 71 ms if the new view still fits their projection. The six unused glass views, with their depth and mip levels, are released. The WebGL resource inventory fell from an estimated 741.51 to 707.33 MiB after the earlier release of the two large multisample buffers. These are game allocations and exclude any browser and driver overhead.

I compared 360 frames under each policy, holding the simulation, camera, 3840 × 2160 render targets, shaders and sample counts fixed. The moving scene went from 83,080 draw calls and 241.5 million triangles to 68,016 and 175.9 million. Water reflections refreshed 76 times instead of 110. Median GPU time was 1.33 ms in both tests. The 90th percentile fell from 2.02 to 1.90 ms. The mean absolute differences across four 4K pairs ranged from 0.14 to 0.94 per colour channel out of 255.

**Returning to the lens.** I checked the actual WebGL texture identity before release and verified its deletion and replacement. Five pairs of 16-exposure 4K close-ups covered two trials of the visor drop, the bee, the iris and the enamel plate. Each rebuilt all six faces. In the pair with the largest mean absolute difference the average was 0.0053 per channel and the largest difference at any pixel was three. Seven tests delaying image delivery, GPU completion and camera motion also ended at 3840 × 2160. An isolated delay left the extra smoothing in place.

**Full playthroughs.** The first local five-era run produced no display gaps over 50 ms in 5,661 intervals. Four replies in the test recorder lost their link to the original input when the game's own listener sent the next pose first. I verified the four original poses against the recorded timestamps. I then keyed the test by the request timestamp and replayed the whole route with the strict size and era checks still enabled.

The repeat matched every surface to its pose, collected five stars in 28 jumps with no falls, and decoded all 23 clips. At median 88% CPU and 99% GPU it showed 5,658 intervals, with a longest gap of 32.24 ms. Between 61 and 74 seconds there were 780 intervals with a peak of 18.1 ms. At 3,134 intervals the nearest device sample reported both processors at 80% or more with at least 30 GiB of graphics memory in use. The maximum there was 22.9 ms.

I also timed from Begin, starting the competing processes 14.07 seconds in, during a jump. The display peaked at 31.89 ms in 5,729 intervals at 86% CPU and 99% GPU. The game recovered from one fall about ten seconds after the spike began and finished with five stars in 30 jumps. The separate camera test on the ending used all ten subjects, both magnifications and both lighting directions. At 87% CPU and 99% GPU, the 32 movements had no gaps over 50 ms in 2,179 intervals. The peak was 33.3 ms. All ten close-ups were full 4K.

In the local Modern playthrough I collected all five stars in 28 jumps at 87% CPU and 99% GPU. None of the 5,557 compositor intervals exceeded 50 ms. At 88.6 seconds, during the reveal, I recorded a 61 ms gap in updates to the game clock and 75.8 ms between replies from the renderer. The drawing commands took 38.5 ms on that frame. The browser kept drawing with two consecutive gaps of 38.5 and 39.1 ms. Display events alone cannot tell us which poses a physical monitor showed.

**Keeping the era slider steady.** The timing tests used build `05aafafb93`. A 4K drag then exposed a shift in the control itself. A different typeface on the Auto button changed the rail width from 351.25 to 358.22 CSS pixels as soon as the slider left Mono. A drag to 1.50 reached 1.46. The hints now share the spare width and the button has room for both typefaces. I verified the same rail position and width in both styles at 18 window sizes. Only the style sheet and cache identifiers changed in `818cab544d`.

With and without the optional pixel canvas the pointer reached 0.5, 1.5, 2.5, 3.5 and 1.6 exactly. I exercised both directions, entered and left Inspect, and resized through 1920 × 1080, 3440 × 1440, 2560 × 1440 and back to 3840 × 2160. All 36 checks passed. At 28 phone and tablet viewport sizes the 56 label checks passed. The automated suite passed 121 of 121.
