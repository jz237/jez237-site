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
