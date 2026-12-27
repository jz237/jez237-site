# Event Horizon — work log

The task is to deliver a live, explorable fall on jez237.com. The original brief is preserved privately one level above the site checkout, alongside the full-resolution evidence. Only the demo, build source, licenses and findings are intended for the public repository.

## Twelve-minute film · 4c0a5076dbff

The last release shortened the GPU work, yet the long film could still freeze when a page callback arrived late. At normal speed a guided camera gives us the next pose in advance. The renderer now uses that lead to finish pictures ahead of time. The display worker is loaded when the viewer plays the full film on a supported device.

Seeking, looking around, pausing or changing a visual setting invalidates the old pictures. The live camera immediately owns the view again. The audio clock can start an upcoming spoken line during a short page delay. Cancelling playback also cancels that line. The other editions continue to draw directly.

Regression tests exercise three closely spaced pauses, a slow start with no usable refresh samples, and recovery on a faster screen. They check that the renderer never submits a fifth unfinished frame, compare future and present camera calculations and cancel scheduled dialogue on seek. Hardware tests record the browser compositor separately from the page clock. See [the playback report](PERFORMANCE.md) and [test instructions](TESTING.md). In a separate recording of the three pauses around 10:03, test-only frame codes identified 53 distinct pictures in order on screen. The 225 ms control test logged 13 picture updates. Three play and pause cycles released about 500 MiB of committed graphics memory each time. Returning to the tab from Chrome’s back/forward cache kept the same film time.

## Frame pacing · fce2e4a26dfe

Multiple scene renders inside a single frame caused the browser to resolve the full multisample texture and generate reflection mipmaps after each strip. The renderer now submits the strip draws together, with one resolve per completed surface. The metal and glass still have their separate draws and the reflection still has its full mip chain. The full view keeps its ray map, color and bloom buffers while the paired view is on screen.

Changing the number of shader outputs also reduced draw calls, but pushed a cold start past eleven seconds on the test machine. The released layout keeps the original shaders. Taller strips on desktop, reuse across cuts and the unchanged four-target path preserve the same sampling. An isolated burst of late frames no longer triggers a quality change as the browser catches up.

A forced graphics reset also exposed stale texture disposal callbacks on the old ray map. Recovery now starts with a fresh map. A repeated-resize test checks for growth in texture and program counts and compares a patch of the station image before and after a reset.

[Playback measurements](PERFORMANCE.md) and [repeatable checks](TESTING.md) cover both films, display timing and image comparisons.

## Cinematic edition · 223e156ca814

The opening question carries through both the gallery and the player. The shorter cut follows one bending star, the number plate and coil, the far side of the disk, and one erupting loop at r = 13.25. It joins the long film’s falling observer at 01:00. The camera keeps the seven in frame at one magnification through the paired shot. The outer horizon is reached at 02:00. Both views are real-time renders. The labels compare the current event with the time stamped on the light from lantern 8.

The voice uses 13 clips and an adjustable level. The score recedes for spoken lines. Speech stops before the two views appear and returns six seconds after the crossing. Pause, scrub, mute, True Light and returning to a film after an experiment all affect playback. The voice file stays off the default loading path.

At 03:00, continuing the fall, taking the controls and watching from the station lead to three different timelines. The escape branch measures the result relative to coasting from the same point. The original two-minute crossing, twelve-minute film and four experiments are still accessible from the title.

The imagery was reviewed at desktop and phone aspect ratios on a desktop GPU. The tall compositions widen the first ring and keep the brass stamp and filament in view. Phone tests simulate a viewport and touch input. Actual mobile GPU performance can differ.

## Faster startup · e0a19da75852

The title used to appear well before the controls worked. In one fresh profile the combined shader alone took over 19 seconds to link. Changing the loading caption could not shorten that wait. I timed the ordinary title page through the final GPU readback, then clicked **The crossing** and timed the next completed draw. The setup and reproduction steps are in [TESTING.md](TESTING.md).

I alternated the order of two builds on a local server, using a fresh Chrome 159.0.8154.113 process for every visit and disabling HTTP caching. The renderer was ANGLE over D3D11 on an NVIDIA GeForce RTX 5090. With the normal controls at 1920 × 1080, median time to playable fell 80.8%. The chart appeared at about the same time. Three visits per build gave the following results.

| Build | Time to playable in each run (s) | Median (s) | Median click to draw (ms) | Longest of the next 90 intervals, all runs (ms) |
| --- | --- | ---: | ---: | ---: |
| 97714602ce8b | 18.844, 18.579, 18.529 | 18.579 | 72 | 73.5 |
| e0a19da75852 | 3.609, 3.567, 3.567 | 3.567 | 25 | 17.5 |

In a separate pair of visits at 390 × 844 CSS pixels on the same GPU, I limited the connection to 5 Mbit/s down and 1 Mbit/s up with 80 ms latency. The wait fell from 26.21 to 4.73 seconds. Single local visits to the paused underside and fifth image took 3.49 and 3.57 seconds, down from 19.10 and 18.96. The direct star experiment took 8.40 seconds, down from 47.41. Operating system and driver caches can persist between browser launches. All these measurements are local.

### What changed

* On WebGL 2 devices that can write eight floating-point outputs at once, the driver can compile the geodesics, sky filtering and emission calculations independently. Compilation starts alongside the table download. The separate giant experiment joins that work only when requested.
* Each ray retains the original integration steps, emission time, disk crossings, spectral filters and one, five or nine samples. The grouped path keeps intermediate results in 32-bit floating point until the original scene buffer. It works through strips of the image to limit scratch space. Devices with fewer outputs keep the original combined shader. They still get the smaller download when decompression is available.
* The five physics, color and audio resources total 3,485,384 bytes. The new file is 1,212,201 bytes. Unpacking produced a byte-for-byte match on all five. I also interrupted the download, disabled decompression, disabled parallel shader linking and simulated a browser that requires a click to create the audio context. Each case reached playback. No sound plays on arrival.
* The first click used to construct the entire audio graph. A visible title can now prepare it silently in a suspended state. The loading indicator also uses the same backdrop blur and small glow as the playback controls, which gives the browser a chance to prepare those effects before the clock starts.

### Picture checks

A first version of the strip renderer moved samples at odd edges. A viewport shift had also changed the last bit of some ray directions. The renderer now saves the full viewport coordinates and the missing neighbour of an odd edge before computing gradients. I rechecked eleven pairs including 615 × 333, 389 × 845, 640 × 359, a brass close-up, True Light and an Ultra crossing. The largest per-frame mean difference between the two rendering paths was below 0.0005 of one 8-bit level.

At 10:10.58 the dark folds remain distinct along the underside. At 0.12° the fifth image still separates from its neighbour across a black gap. Compared with 97714602ce8b, the maximum change in either of those two HD images was one level out of 255. The fifth line held on every row of the centre crop at all 33 positions on both tested canvases. The standard 648 fifth crossings still matched the independent tracer to within 0.00294% of source radius.

I compared 65 bookmarks and 26 additional views with the previous build. Of 557,467,488 RGB channel values, 99.9891% agreed exactly. Floating-point grouping changes a small number of results. The largest difference was 29 levels in one channel in a side view of the disk. Only 56 pixels differed by more than five levels in any channel. None touched another such pixel, including diagonally. I checked native-size crops of the four largest differences. The gas texture, bright filaments and lens outline looked continuous.

Both releases showed occasional one-level changes on a repeated draw with a fixed camera. A paused redraw now reuses the finished frame until a visual input changes. All 300 repeated draws in the three stress runs stayed identical. The regression check also changed ten visual inputs and confirmed that each forced a fresh exposure. The separate fifth-crossing comparison always renders both images afresh.

### The complete film

Both uninterrupted HD runs lasted 720.008 seconds and measured 240.003 seconds between the two horizons. Neither produced a frame longer than 17.6 ms. In the muted recording I checked the glass reflection, the grazing ridges, convergence and separation of the seven lights, the turn towards the galaxy and the exterior return. The only exact frame repetitions among 1,800 compositor samples were in the blackout after 11:00. The separate dark interval at the station was present in the previous build as well.

### Remaining limits

The faster renderer uses more temporary GPU memory. At the crossing, Chrome’s GPU process in the muted capture used 951 MiB compared with 725 MiB in the previous release. The cold run with sound used 938 MiB at that point. [PERFORMANCE.md](PERFORMANCE.md) includes the measured peak, whole-film pacing and short 4K trials. Physical phone performance and GPUs outside the test system remain unmeasured. A slow driver can still spend several seconds compiling, especially when it needs the combined shader. The next useful comparison is on a physical phone or integrated GPU with its native driver.

## Disk optics · 97714602ce8b

Open **Chapters** and select **Disk underside** or **Fifth image**. Both pause the player at the observation used for the comparison. The [player guide](README.md) links to those views.

### The receding face

The second edition’s third blind view at 10:10.58 showed separate coloured streaks, with almost no relief between them. At this angle the path through the glowing surface is long and the projected gas is very narrow. The new rendering samples folds at six heights, limits how far each ray can travel through a fold, and filters the narrow dimension separately. The film gives the gas a broader spectrum. True Light keeps its original temperature and emission model. The [ledger](LEDGER.md) explains the assumptions.

I kept the same 1920 × 1080 camera, exposure and pixel selection across builds. At 10:10.58 I selected 265,612 rays with a first disk crossing at 3.02 ≤ r < 23 and g > 0.01. Their median display luma rose from 11 to 74 on a scale of 0 to 255. The middle 80% went from 6–22 to 24–150. No selected pixel reached 250. At 02:49 the median for the same range of radii rose from 87 to 88. The change is concentrated in the faint grazing view.

I also replayed the first release’s fourth draw at 10:23.20, a tighter view and an earlier pass. The repeatable check in [TESTING.md](TESTING.md) uses the player’s trace grid to select a narrower interval of radii. In that check, the 10:10.58 median was 76 in HD, 76 with bloom off and 68 with Lite. All four views passed 24 one-frame steps and 24 small camera turns.

### The fifth crossing

At extreme magnification, rounding the starting direction moved the simulated source as the light turned near the unstable orbit. Computing the minimum of the radial potential from the detector position in two parts preserves the small difference that determines the path. The tracing shader now follows the radial motion relative to that minimum and corrects the accumulated phase. Near the edge the player samples the pixel centre and eight offsets.

In the earlier r = 24 view, pixel (1410, 822) missed its reference position by 22.23% of the source radius. The same ray now misses by 0.00071%. At r = 8 the earlier worst fifth crossing improved from 12.80% to 0.00038%. The [independent comparison](PHYSICS.md#higher-images-and-source-clocks) covers all 648 fifth-image samples in the two views. The largest error among those was 0.00294%.

The new 0.12° bookmark looks through the thin plunging gas at a brighter patch of the disk. I first recorded the normal player, then capped the same camera and foreground at four crossings. The fifth changed 2,028 pixels by more than 18/255 in mean absolute RGB at HD and 1,258 in a 390 × 844 emulated touch view. It can be only one or two pixels wide near the centre. Lite uses the detailed trace at this paused magnification. At ordinary fields of view the ring can be narrower than a pixel or be covered by nearer gas.

With Auto selected, the same test changed 630 pixels on a 250 × 443 canvas, 897 on a 304 × 658 canvas and 372 on a 658 × 304 canvas. It crossed the centre row in all three. These were phone-sized Chrome emulations on the desktop GPU. They check positioning and the quality settings. Mobile graphics performance will vary by device.

I then panned across the line in eighth-pixel steps. All 160 rows of the centre crop retained a signal in all 33 positions at both sizes. The average location of the line followed the camera motion to within 0.007 pixels in HD and 0.009 pixels in the smaller view. The difference in total signal between the strongest and weakest frames was under 2% in each run. This test uses the paused lab view and varies only the camera.

### High spin in the lab

At a spin of 0.99 the fourth image extended beyond the range that received the most accurate calculation. Widening that range and taking smaller steps helped, but one fifth crossing was only 0.000055 in radius above the outer horizon. A rounded inverse radius can corrupt the longitude there. I calculated the remaining distance separately from the radial and polar parts of the light path. At pixel (599, 583) in the 1440 × 810 test, the position error fell from 2.22% on the intermediate build to 0.00302% on this build.

I also increased the time available to the independent Cartesian calculation for rays that pass close to a rapidly rotating hole. Running out of steps now stops the test explicitly. The spin sweep checked 1,764 fifth-image samples at 0.99 and 54 more at spins 0, 0.5, 0.9 and 0.95. The largest position error across this sweep was 0.01748%.

Putting the calculation inside the path integration loop substantially slowed first load in Chrome. The updated player applies the correction once at the last eligible crossing and shares the calculation across the sampling code. The [playback report](PERFORMANCE.md) records startup and frame times for the resulting player.

### Playback and remaining limits

I reviewed samples every ten seconds through the full muted film and at two-second intervals through the disk pass at 02:46–03:00. The nearer arches move over the ridges without obscuring the narrow horizon-side band. The stationary 10:10.58 comparison above uses a separate look direction from the guided film.

Both 1920 × 1080 playbacks averaged 59.995 fps on the tested RTX 5090 with no frame longer than 17.3 ms. First load in fresh Chrome profiles took 31.62 s and 33.93 s, up from 11.71 s and 12.86 s in the earlier release tests on this computer. The separate crossing capture was ready in 18.35 s. It did not run the GPU memory counter. The opening star chart is visible while the lens prepares. The thin fifth image is easiest to inspect in its paused view, especially on a small display.

## Second edition · 5d0edbb3b7e8

The entries below record the earlier releases. The underside and higher-image limitations noted there refer to those builds.

### What changed on screen

* **Crossing.** At 06:42 the old zoom was still making the lights grow farther apart on screen. I moved the end of that zoom to 06:42 and held the same lens until 07:10. I projected the same ray table through both camera paths at 0.4 s intervals. At 06:42, 06:50 and 06:54 the largest separations in the original 1920 × 1080 picture were 54, 144 and 177 pixels. In the new picture they are 714, 393 and 235 pixels. The seven points draw together, briefly coincide at 07:00 and open out in reverse order. The phone view widens once to fit. The magnification stays fixed during the meeting.
* **Gas.** The first release had a smooth foreground at 02:49. Its fine streaks looked shallow from a distance. I compared the same 1920 × 1080 view with an opacity integral through two shearing height fields, wider shadows and active regions above the disk. At 02:51 the loops now cross over several layers of raised gas. From 02:58 the foreground passes under a much larger arch, with thinner twisting strands inside it. Compare the adjacent images in the contact sheet. The cooler side now gets light from a dilute hot skin, strongest at grazing incidence.
* **Images of the far side.** Subpixel sampling near the bright rim preserves finer structure and the detailed pass recovers up to five equatorial intersections. The fourth and fifth views are narrow, and the exact source within a pixel can still vary a great deal. See [the measured errors](PHYSICS.md#higher-images-and-source-clocks).
* **Two clocks.** With the watches side by side, check the left clock at 00:40. The falling observer reads 01:06:17 while the station reads 01:12:53. Light reaching the station carries a much earlier reading of 00:38:11. After 00:56 the falling watch stays on its last modeled value. In the other half a small bright point turns amber and then slips out of sight. On a portrait screen the station goes below the falling view.
* **Engine.** At first the coasting forecast could disagree with the actual stopping time for hard outward burns. I shortened the integration step and applied only the fraction of the last impulse before the inner boundary. The remaining time now updates as the pilot fires. A brief burn can prolong the trip. Keeping the maximum command on shortens it. Both journeys move inward at every step. The final graph compares that particular flight with coasting from the same starting event.
* **Changing sky.** At 00:53 a blue point is pulling a strip of material away from a larger gold star. By 00:59 the front star covers it. At 01:06 the blue point emerges on the other side. The stellar surfaces, two flashes and the galactic jets use the arrival time along each line of sight. At 08:10, look for the narrow beam through the pulsar in a patch of red gas.
* **Launch editor.** Early labels obscured neighbouring lights on the smallest screens. Close images now share a label, the others have leaders which avoid the sources, and the guide makes room for the editor. The angle reported at the top is the largest separation on the sky. The scale below the image reflects the current projection. All 707 individual launch positions were compared to a separate solver at the crossing. This covers every detent of each slider in turn. I also tried all 2,187 combinations of −5°, 0° and +5° across all seven launches. At five-second intervals over the minute, the projected centres stayed clear of the controls in ten layouts. The smallest estimated clearance was 19.7 CSS pixels in 568 × 320 landscape. This geometric test uses the rounded control positions from browser measurements.
* **Return.** The old final pan peaked at about 25.9°/s. I reduced that to 12.22°/s, kept the last point visible until about 11:31 and allowed a dark interval before the rim re-enters. In the original opening and the new ending the same two landmarks now register within 0.01 pixels at HD. The galaxy and gas have moved relative to them. The camera settles at 11:53 and stays still through the fade.

### Blind views and fixes

I drew the five directions with seed 3631370284 on build `cba5cbef099b` after locking the camera path and repeated those exact draws after the repairs. The first release’s five directions, seed 4238950707, were also repeated for comparison.

* **Draw 2 at 00:57.52.** The star catalogue produced radial streaks at the north pole. Two overlapping stereographic projections removed those lines. The first pass still showed a small brightness difference where the charts overlap. I replaced the two filters with a shared angular filter. In the overlap test all 11,788 matched stars retained their positions, powers and temperatures. The worst integrated flux residual fell from 2.10% to below 0.16%.
* **Draw 3 at 10:10.58.** The receding side is still the least rewarding view. A faint ribbon crosses a sparse field with little foreground against which to judge motion. It remains on the contact sheet at the original camera angle and brightness.
* **Station camera at 00:40.** The split view in build `615020afa1e3` revealed a stepped band on the upper surface of the nearest gas. The number of rays needed for a distant, strongly deflected image had also narrowed the filter on the foreground. Each layer now uses its own projected size. The first well-resolved column can be shared across samples on that same patch of gas. With the same observation and camera, the mean absolute RGB difference over a 66 × 68 pixel patch against a fine centre-ray reference fell from 8.31 to 0.10 on a 0–255 scale. The largest difference fell from 77 to 3. This measures the seam in that patch. It is separate from the higher-image error tests.

### Screening

I reviewed muted frames across the full twelve-minute take at ten-second intervals, with closer checks on the passage through the inner edge of the disk and the last 36 seconds. The foreground breaks up at 05:38 and exposes the lower arc as it sweeps past. At 11:26, the last lantern is a tiny orange point on a black field. It is easy to lose on a dim display. The rim returns in the lower right around 11:34. The pair and the pulsar come to rest by 11:53, with time to see the beam again before the fade.

I also watched the continuous 06:30–07:30 recording at sampled times and listened to the whole minute. The small watch reads 04:00 when the lights coincide. The turn in that recording is a scripted camera move in the running player. The regular film follows its own guide. The comparison in the local screening copy pairs 71 frames from each full-length run with the projected separations at 0.4 s intervals. Actual compositor times differ from those requested by at most 0.17 s.

I listened to extracts from the fresh recording at the opening, over the disk, around 08:18, during the late descent, over the cut and through the return. The rounded low pulse spreads out against the quicker dry tick. The silence at the cut separates it from the much brighter pulse at the station. The warm run had no frames over 50 ms. The cold run had two, 50.1 ms at 01:03.69 and 150 ms at 01:06.61. There was no repeat in the crossing. The timings include browser and system scheduling.

An audio check initially mistook a swelling note near 881 Hz for a pulsar strike around 08:18. I checked the original recording again. The expected upper partial near 1131 Hz arrived alongside partials near 358 and 569 Hz. I changed the detector to respond to the attack over 50 ms and added a maximum pitch error check for every matched note. The mixer, recording and original timing limits stayed the same. It recovered all 128 beats in each of three recordings, including both earlier builds. The [playback report](PERFORMANCE.md) gives the measurements on this release.

### Limits

The most useful next comparisons would be a physical phone, a second browser engine and a second GPU family. Touch and gamepad checks use emulation. The model ends at the inner horizon. The time and radius in the final row of the supplied separation table refer to slightly different events. At +234.000 s the simulation and independent calculation both give 26.127°, outside the 27 ± 0.5° target. At r = 0.46 the time is +234.669 s and the spread is 26.769°. The table and the [ledger of approximations](LEDGER.md) retain both results and the remaining optical limits.

## First release · 41b3d2d0820f

The entries below describe development of the first release. Some limits, including the number of disk images and the treatment of the photosphere, changed in the second edition.

### Crossing development

* **Light.** In the first GPU build (`10822708441b`), the approaching disk became a broad white mass, the star pair merged into blurry blocks, and the outward field lacked scale. Compare `first/far.png`, `first/out.png` and `first/around.png`. Reduced the artistic disk temperature, increased the separation between hot braids and absorption lanes, and used a broad luminance estimate for local adaptation. `color/far.png` is the next pass. These are changes to the source spectrum and a viewing transform.
* **Detail.** In `color/far.png`, a hairline fault crossed the disk. At x = 494, y = 680 a GPU contraction rounded the integer and fractional pieces of a noise coordinate differently. Sampling with a periodic correction that vanishes at either limit removed it. Weighted star centroids now use the local ray footprint, plus high-resolution flux patches for clusters. Compare `star/cluster.png` against `points/cluster.png`. Rebuilt the galaxy, added structured dust and a resolved shock front for `ridge/out.png`. The first lamp shape compressed the reflection to a stripe. The spherical belly now makes the bright rim visible in `lamp2/glass.png`.
* **Retarded light.** A +30 s inspection initially showed two spurious white flecks inside the dark region. A past geodesic had been continued beyond an inaccessible horizon, yielding an invalid emitter frequency. Stop at the barrier and reject past-inconsistent emission. Compare `fall0/t30i.png` and `fall1/in.png`.
* **Parallax.** The first disk close-up looked like varnished wood. Replacing the single sheet with a finite optical-depth integral made near ridges hide distant ones. The following pass added braided arches, convective granules and nested currents in active regions. The surface uses a local approximation within one thin layer. The first three equatorial intersections are solved on the ray.
* **Motion.** The first 1080p real-time runs in `pilot1` and `pilot2` exposed tiny controls, an over-quiet score and a pronounced mechanical tick. Revised button spacing and mix, then listened again to the recorded Web Audio output. The crossing needed room to go quiet. The layers now drop away before the alignment.

### Full film review

* **Lighting and composition.** In the first wide shot the front of the disk covered the lower image. Compare `cut1/f128.png` to `cut4/f116.png` during the wide hold. Raised the camera only 2.7 degrees above the equator, repositioned the exterior approach and gave it a long, still interval. The far-side light now curls under the hole as well as over it. The dark side remains visible to the right. The opening ring is the image of a finite star placed across the two equatorial caustic cusps, near longitude 169.873 degrees.
* **Detail and scale.** The outer disk had ruler-straight striations at 01:56. Moved the finest filaments into a second pair of renewing shear intervals, as on the underlying photosphere. The first try at reducing outer opacity showed stars through almost the whole foreground in `cut6/f190.png`. Increased the column again for `cut7`. The plasma in the close view still uses a local tangent approximation. Distant views compress its small eddies into streaks.
* **Motion, pacing and sound.** The first camera path braked too suddenly around 00:43. Smoothed the physical clock there, checked the timelike condition at 60 Hz, and matched both speed and curvature to real time at 06:00. Reviewed the 12-minute run with bloom off in `review-no-glow` (build `c105a732858f`), using sequential frames and recorded mix excerpts. This early run took 720.009 s. The last pulse cut off hard, so the master now eases down before the end. One-shots are stopped on seek.
* **Seven.** The seven were hard to distinguish from white field stars at 04:50. Added a near-infrared component to the fixed rest spectra. It becomes visible on approach. Their solved light paths for numbers 2 and 3 cross the outer disk at release, so the foreground gas attenuates them. Adjusted the relative emitting areas. See `cut4/f288.png`, `cut5/f290.png` and `cut7/f290.png`. The original framing also let the last few points merge too early at HD. Magnified that part of the guided shot and expressed the diffraction kernel in detector pixels. See `cut7/f415.png` and `cut7/f420.png`. Source positions and angular separations are independent of this framing. The final unresolved fraction of a second depends on display resolution.
* **Spin.** The first exhaustive quick-solver sweep failed at 12 of 100 settings, low in the interior. Adding samples alone left five failures. A Cartesian norm used for the integration step was smaller than the spin length. Replaced that estimate with the oblate Kerr radius and kept finer sampling there.

### Controls and stellar encounter

* The early version returned from Physics to a setting on the two-minute watch even when I opened the lab from the full film. The lab now keeps the paused or playing chapter and returns at the same instant. The outward probe at the crossing, touch drag and pinch, thrust, numbered releases, fullscreen, resize and context restoration passed in `trial-4`. A separate browser test covers a real tab switch. A standard gamepad input fixture covers the D-pad, right stick, trigger and buttons. Physical controller hardware remains untested.
* The optional experiment came last. The first pass, `tde0`, showed luminous dots before the debris could arrive. An outgoing step could straddle the pole in the light-delay integral. The quadrature now stops at the equatorial event and captured material leaves the visible model. Compare `tde1`. The near-polar view made the debris look like concentric circles, so the observing station moved to 59° colatitude and 60° longitude. A retarded photon solve aims the lens.
* The shock in `tde2/t107.png` had hard geometric edges. A set of ten timelike tracer packets now leaves the fast self-intersection in the centre-of-momentum frame. Thermal expansion and cooling are estimates. The wide plume in `tde3/t110.png` has internal structure. A separate issue was visible at 00:21, when close inspection exposed seams between tubes. Compare `tde3/t021.png` and `tde4/t021.png`. The projected stellar ellipsoid now follows the integrated diameter until it curves into the stream. A very thin outer stream can still alias or flicker on small screens.
* An early return test sampled an unfinished slew. A subsequent test compared the live clock at two different moments. The repeat with a settled camera and paused clock (`tidal-ui3`) returned to the exact same orbit, heading, time and numbered lantern. The experiment is prepared only on demand. On this desktop an initial load took about eight seconds and the extra pass about fifteen seconds on first use.

### Reference discrepancy

At spin 0.8 and 366.30 s per geometrical unit, the integral between horizons is 239.9980737 s. The reference's last lantern row pairs +234 s with radius 0.46. At +234.000 s the observer is at 0.4669482 with 26.127° separation. At radius 0.4600000 the watch reads +234.66936 s and separation is 26.769°. The latter rounds to the specified 27°. We keep the solved trajectory at both points. The perturbation experiment rotates only the first launch point by five degrees, leaving its local launch velocity unchanged.

### Final passes

* **Disk.** The close view in `detail0/f184.png` showed a regular train of arches and background stars through dense gas. I increased the optical column, added a cooler scattered component to the surface and narrowed the guide's view of the weather. One change left a faint haze. A second produced hard white scribbles in `detail2`. Replaced surface patterning for the high loops with a closest-approach integral through a bundle of twisting strands. Checked the new surface at full size, then reviewed a 75-second live pass in `skim-live1`, including short sequences during the dive and departure. Some arches still look similarly spaced when the whole group is in view.
* **Flight.** An accelerated plunge close to the spin axis could lose its dropped lantern when the meridian rotated by about 150°. A light ray can be continuous there even when its two local angles jump. The live solver now transports its Cartesian starting guess and retries with shorter continuations. In a second problem, long stationary waits and hard accelerations kept spending more time on nearly horizontal outgoing rays. Tracking retires a captured source after extreme exterior redshift and when even the hottest component is below the spectral table in the actual eye. Fifteen accelerated flight cases now run to completion. Deep, fast turns can still have a long CPU frame.
* **Last light.** The earlier lamp and the last lantern stayed white too long in `lastlight`. The ultraviolet tail of the fixed rest spectrum was taking over. Replaced it with a smaller range of source temperatures, then tightened the lens for the last few seconds of visible light. See `coals1/fade.png` and `coals2/fade.png`. The point passes through amber and red. True Light keeps the faint thermal source. There is no time-keyed filter on a lamp.
* **Blind views.** Seed 4238950707, xorshift32. All five first draws are retained. Draw 1 skims the cooler side, draw 2 looks up at the bent surface, draw 3 faces a very quiet field, draw 4 looks down at the receding disk deep inside, and draw 5 catches the galaxy and lantern. Draw 4 was the weakest. On an SDR screen the dark band nearly merged with the surrounding gas. Compare the first draw in `40d379f9448a/views/draw-4.png` with `adapt1/draw-4.png`. Added a low-luminance response to the eye model, suppressed in bright surroundings. It reveals the cool lanes in draw 1 and more of the wall in draw 4. The gas still silhouettes a dark ribbon. Nothing lifts a zero-radiance ray. The same five directions are used again for the release.
* **Independent check.** Repeated the moving-emitter calculation with DOP853, a separate implementation of the metric and a complex-step Hamiltonian gradient. The lookup provides the initial image branch. Even at the alignment the starting guess is perturbed before solving. The last two spread measurements were 26.12698° and 26.76878°. The five-degree perturbation gave 10.71643° in this integration.

### Release screening · 41b3d2d0820f

* **Viewing in motion.** The warm, muted review records one browser presentation in 24 from the first frame through the final blackout. I sampled the resulting footage across all eight chapters as well as looking at full-size frames. The widening from the initial alignment, the small horizon crossing, the late stillness and the change of viewpoint at 11:00 read clearly without sound. The most abrupt lens movement is the return from the last faint point near 11:38. The camera is in deep darkness at that point. The Gentle turns setting softens the move. The earlier complete bloom-off pass used build `c105a732858f`. The [performance report](PERFORMANCE.md) covers the release build.
* **The recorded minute.** I reviewed the 06:30–07:30 recording in sequence, including the two seconds on each side of the meeting in half-second steps. At the midpoint the visible readout rounds to r = 1.6000 and 04:00.0. The lamp images separate on either side. This take turns out to the galaxy and back to the lights specifically for the requested demonstration. The default tour holds the seven longer before turning out.
* **Listening.** I listened to the entire 60-second recorded mix in four consecutive sections, plus excerpts from the beginning and interior of the full cold run. The lower pulse spreads out, leaving a thin held sound and the faint higher tick at the crossing. The low strings return gradually. The screening copy preserves the two audio channels. The separate pulse measurement uses a mono analysis copy. See the recorded beat intervals and pitch comparison in [the playback report](PERFORMANCE.md).
* **Native detail.** Inspect the bright rim, thin image next to the upper disk, arches on the photosphere and brass stamp in the four native crops. The lensed star field is finest near the hot edge. At the very narrowest band, one hundredth of a test pixel can cross the shadow or move across a large fraction of the source sky. The [peak-ray measurements](PHYSICS.md#rays-near-the-critical-curve) document the numerical uncertainty there.
* **Input.** I repeated the desktop and touch tests, switched between two browser tabs and forced the graphics context to recover after a simulated loss. Paused links returned to the specified view. Flight links restore the point of departure. A station link at the black interval retains the controls to proceed. The giant experiment returned to the same paused orbit and heading with its original drop. Physical touch and gamepad hardware remain untested.

### What remained after the first release

The weakest free view is still the dark underside in draw 4. The largest numerical limitation is high-order imagery within the extremely compressed rim. A future optical pass could use adaptive solid-angle integration there and solve secondary image branches of the seven tiny lanterns. The gas model would benefit from a time-dependent emitting volume with transport through multiple zones. The giant uses a ballistic encounter and estimated shocks. A fluid calculation would be a separate simulation. Physical phone and TV measurements would be the next performance checks. The time-versus-radius discrepancy at +234 s remains visible in the published comparison.
