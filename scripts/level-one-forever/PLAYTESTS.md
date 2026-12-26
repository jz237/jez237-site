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
