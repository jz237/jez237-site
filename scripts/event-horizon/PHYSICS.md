# Event Horizon · Physics check

## Twelve-minute film · 4c0a5076dbff

The renderer, shader sources, trajectory tables, camera path and composition are unchanged from fce2e4a26dfe. The guided film can compute a later pose while the observer’s clock, audio and controls remain at the current instant. Each picture uses its own event, basis, lamp arrival times, exposure and camera. The paired view still solves the two observations separately.

The camera test compares future poses with an independent seek to the same instant. It exercises both display orientations, reduced motion, both observers and True Light. Preparing these pictures leaves the current event and camera untouched.

On the test GPU, all 56 full-size images matched pixel for pixel before and after transfer to the display worker. The 138,451,407 pixels covered the disk underside, odd dimensions, portrait, two-camera shots, True Light and 4K. Comparing separate browser sessions against the prior release, 49 images matched exactly. Across the remainder, 199 color components differed by at most four levels out of 255. Repeating the prior build itself gave 175 changed components and the same maximum.

## Frame pacing · fce2e4a26dfe

The equations, path tables and shaders are unchanged from 223e156ca814. Each strip still starts on an even row, preserving the neighboring samples used for angular derivatives. Both cameras trace their own observer and emission events. Reusing storage never substitutes one camera’s light paths for the other’s.

We compared 183,320,827 pixels at matched times and settings. Of the 100 frames, 99 matched byte for byte. In the remaining frame, 44 color components differed by one level on the 8-bit display. Repeating the previous build also produced one-level differences. The comparison included Ultra, True Light, portrait and landscape screens, odd edges and the two cameras at the horizon.

In the separate five-layer test, the fifth image remained distinct from the four-layer control on all 160 central rows at each of 33 positions. Its measured offset from the expected pan stayed within 0.007 pixels on desktop and 0.009 on mobile.

## Cinematic edition · 223e156ca814

The three-minute version joins the original fall at 06:00 of the full film. Its 02:00 frame uses the same observer at r = 1.6 and the same seven solutions as the 07:00 frame. The second camera is at r = 8.65. At that coordinate time the station receives light from lantern 8 emitted 1,685.60 s before the crossing on the falling watch. The station image is solved separately.

The last frame of the short films has r = 1.386703 and about 180 s left. Choosing the engine starts a new trajectory at this event. Coasting and thrust update the clock from the new motion. A separate test checks the reset and return to the saved film.

## Previous measurements

Build e0a19da75852. The measurements below use the released viewing code or its HD tracing shader. Tests that change the scenery are named explicitly. Hardware, real-time clock readings, memory and the recording method are in [the playback report](PERFORMANCE.md).

## The clock

For dimensionless spin 0.8 the two horizons are at 1.6 and 0.4. The equatorial prograde ISCO is at 2.906644. The equatorial photon radii are 1.811086 and 3.818764. The horizon generator rotates at 0.25 and the surface gravity is 0.1875 in inverse mass units.

The reference observer falls from rest at infinity at colatitude 80°, with zero axial angular momentum. The time to fall between radii comes from integrating (r² + a² cos² θ) / √[2r(r² + a²)] with respect to radius. Using 366.30 s as one unit, that gives **239.9980737 s** from the outer to the inner horizon. An independent massive-particle integration gives 239.9980737 s. The film uses 240 s for that interval. The difference is 1.93 ms.

At 74.4 million solar masses one length unit is approximately 109.861 million km. All radii below are Kerr radial coordinates. The coordinate radius need not equal a proper distance or the radius of a Euclidean sphere with the same surface area.

## The dark sky and light from behind

The brief's targets are marked **ref**. Time in seconds is remaining observer proper time. The dark percentage counts equal-solid-angle directions with no light from infinity, ignoring foreground emission. The equivalent angular radius is arccos(1 − 2f) for dark fraction f. A separate single-pixel view measures g exactly straight behind. The frequency ratio is received divided by emitted.

| r | Seconds ref | Seconds | Dark % ref | GPU % | Radius ref ° | GPU ° | g ref | GPU g |
| ---:|---:|---:|---:|---:|---:|---:|---:|---: |
| 30 | 28174 | 28173.53 | 0.3 | 0.40 | 7 | 7.24 | 0.80 | 0.79479 |
| 10 | 5281 | 5281.31 | 2.2 | 2.18 | 17 | 16.98 | 0.69 | 0.69105 |
| 6 | 2373 | 2372.84 | 4.3 | 4.25 | 24 | 23.80 | 0.63 | 0.63422 |
| 3 | 758 | 757.85 | 9.1 | 9.02 | 35 | 34.96 | 0.55 | 0.55169 |
| 2 | 368 | 367.65 | 12.8 | 12.84 | 42 | 42.00 | 0.50 | 0.50276 |
| 1.6 | 240 | 240.00 | 15.3 | 15.18 | 46 | 45.86 | 0.48 | 0.47644 |
| 1.2 | 133 | 132.71 | 18.3 | 18.33 | 51 | 50.69 | 0.44 | 0.44400 |
| 0.8 | 51 | 50.53 | 22.7 | 22.75 | 57 | 56.97 | 0.40 | 0.40340 |
| 0.5 | 9 | 9.33 | 27.1 | 27.34 | 63 | 63.06 | 0.37 | 0.36975 |
| 0.42 | 2 | 1.69 | 29.1 | 28.80 | 65 | 64.92 | 0.36 | 0.36258 |

The largest angular-radius difference is 0.306°. The largest g difference is 0.00521. Both lie inside the requested tolerances of 1° and 0.02.

For the nonrotating limit, the GPU gave **42.103° at r = 2** and **24.206° at r = 6**. The targets were 42.1° and 24.2°.

| r | Peak sampled g | Smallest % of the full sky carrying half the bolometric light |
| ---: | ---: | ---: |
| 1.6 | 6.883 | 1.38602 |
| 0.9 | 18.018 | 0.17481 |
| 0.5 | 114.404 | 0.00367 |
| 0.42 | 532.424 | 0.00014 |

This last comparison uses a uniform bolometric sky with weights g⁴. The peak is a sample, especially close to the inner boundary. The film integrates visible light from a nonuniform sky. At r = 1.6 a 279.8 nm line directly behind would arrive at 587.3 nm. At r = 0.42 the 154.9 nm line there would arrive at 427.2 nm.

## Independent checks on the light paths

The viewer constructs a local frame with metric-orthogonal inward, up and spinward axes. The shader uses conserved quantities and a regularized inverse-radius equation in a Mino parameter. It integrates the spatial direction, Kerr–Schild time delay and equatorial events. The radial potential classifies rays on either side of the critical curve. No sphere is placed in the scene.

For comparison, a separate double-precision Cartesian Hamiltonian integrator advances position and covariant momentum in Kerr–Schild time. It follows rays to large radius or capture. Both calculations use the same starting event and local direction. On 13 equal-area maps of 2048 × 1024 pixels, it checked 256 seeded directions per map, 3328 total. There were **0 classification disagreements** and 0 nonfinite map entries.

| Error against the Cartesian tracer | Largest per-map 95th percentile | Largest sample |
| --- | ---: | ---: |
| Source direction, degrees | 0.004907 | 0.299020 |
| First disk hit, radius | 0.014343 | 0.031846 |
| First disk hit, KS delay in M | 0.012751 | 0.042196 |
| First disk hit, frequency ratio | 0.001027 | 0.001591 |

Largest sampled sky g error was 6.793e-5. The disk comparison used 1036 matched first hits on escaping rays. There were 0 reference first hits missing from that sample of the GPU map. The sample tests the resolved image. Near critical orbits small errors in direction can be strongly amplified. Neither finite precision nor a finite grid can resolve infinitely many windings.

### Rays near the critical curve

The random sample can miss the narrowest part of the rim. I also picked the highest-g pixel of each map and repeated the Cartesian trace with a quarter of the usual step. All 13 were escaping rays in that calculation. Their largest relative g discrepancy was 0.0115%. Halving the Cartesian step from half to a quarter changed these source directions by at most 0.000151°.

The angles below measure disagreement at the **distant source**, where a tiny change in the eye direction can go around the hole an extra time. The rim itself is located using the radial potential in the observer’s direction.

| Spin | Radius | GPU g | Cartesian g | Difference in source direction | Largest source change from a 0.01-pixel step | Captured steps out of 4 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 2 | 3.87493 | 3.87494 | 27.280° | 78.50° | 2 |
| 0 | 6 | 2.11237 | 2.11237 | 1.125° | 103.61° | 2 |
| 0.8 | 30 | 1.34622 | 1.34622 | 0.060° | 15.69° | 0 |
| 0.8 | 10 | 1.77451 | 1.77451 | 2.034° | 132.74° | 1 |
| 0.8 | 6 | 2.21142 | 2.21142 | 6.954° | 102.05° | 1 |
| 0.8 | 3 | 3.51149 | 3.51149 | 1.174° | 165.07° | 1 |
| 0.8 | 2 | 5.22954 | 5.22955 | 0.170° | 7.24° | 0 |
| 0.8 | 1.6 | 6.88264 | 6.88263 | 0.868° | 77.12° | 1 |
| 0.8 | 1.2 | 10.58142 | 10.58143 | 0.242° | 102.74° | 1 |
| 0.8 | 0.9 | 18.01824 | 18.01825 | 0.313° | 35.61° | 0 |
| 0.8 | 0.8 | 23.42225 | 23.42233 | 5.588° | 51.81° | 0 |
| 0.8 | 0.5 | 114.40389 | 114.40351 | 6.129° | 36.57° | 0 |
| 0.8 | 0.42 | 532.42413 | 532.48535 | 9.979° | 22.38° | 0 |

At the outer horizon the peak ray's source direction differed by 0.868°. Moving one hundredth of a map pixel in four cardinal directions gave a change up to 77.12° among the escaping rays. The shadow captured 1 of those four rays. The largest source discrepancy in this targeted test was 27.28°. Thus the frequency and silhouette can be accurate while a particular star within an unresolved thin image is uncertain. The player uses footprint filtering and multiple samples at these gradients. It cannot reconstruct arbitrarily thin copies.

### Higher images and source clocks

We sampled the detailed player at 2048 × 1024, looking inward from radii 24 and 8. At the centre of each pixel the first pass looks up three images on the reduced grid. The player retraces steep gradients, rays with a third crossing and pixels whose footprint reaches the critical curve. At the curve it traces the centre and eight off-centre directions.

A double-precision Cartesian Hamiltonian tracer follows the same detector coordinates. The first table includes every fourth and fifth crossing detected at pixel centres. Position error is the distance between the two source locations divided by the reference radius. Delay is in units of GM/c³.

| Observer r | Hit | Compared / detected | Median position error | Largest position error | Median delay error | Median absolute g error |
| ---:|---:|---:|---:|---:|---:|---: |
| 24 | 4 | 825 / 825 | 0.00086% | 0.00466% | 0.001085 | 0.000001 |
| 24 | 5 | 45 / 45 | 0.00071% | 0.00197% | 0.000718 | 0.000000 |
| 8 | 4 | 376 / 376 | 0.00086% | 0.00364% | 0.000038 | 0.000001 |
| 8 | 5 | 22 / 22 | 0.00151% | 0.00211% | 0.000032 | 0.000000 |

The earlier check sampled 18 rays per row. The following comparison uses the saved GPU positions and the new ones at those same detector coordinates, both against the finer reference.

| Observer r | Hit | Earlier worst pixel (x, y) | Previous error | Same ray now | Largest error among the original 18 |
| ---:|---:|---|---:|---:|---: |
| 24 | 4 | 761, 535 | 1.594% | 0.00169% | 0.00169% |
| 24 | 5 | 1410, 822 | 22.234% | 0.00071% | 0.00197% |
| 8 | 4 | 1357, 710 | 0.707% | 0.00051% | 0.00243% |
| 8 | 5 | 1388, 664 | 12.801% | 0.00038% | 0.00211% |

The independent search traced 6,936 directions in a narrow band around the critical curve, including directions with no GPU hit. It found 0 missing fourth or fifth events there. Separately, every one of the 648 fifth hits (67 centres and 581 offset samples) was selected by the renderer and matched a reference hit. The largest source position error was 0.00294%. Halving the reference step changed those reference positions by at most 0.000245%. These are finite tests of source positions. They do not establish a bound at every spin or a minimum apparent width for a ring. A nearer opaque crossing can hide the fifth completely. Lite normally stops at three images. A paused lab close-up at 0.2° or below can use all five.

I repeated the check with a tilted camera and different fields of view. Both HD views and the 1365 × 767 view used a reduced tracing grid. The 923 × 483 view used the full grid. All 942 fifth-image hits in these four views matched and the largest position error was 0.00784%.

The lab test changes the spin and recomputes the observer, horizon and disk for each run. At spins 0 to 0.95 the test compares pixel centres. At 0.99 it adds all eight offsets for the fifth crossing and up to 18 samples per offset for the fourth. Each maximum refers only to the stated sample.

| Spin | Observer r | Frame | Fourth samples | Max fourth error | Fifth samples | Max fifth error |
| ---:|---:|---:|---:|---:|---:|---: |
| 0.00 | 8 | 1280 × 720 | 116 | 0.00246% | 8 | 0.00035% |
| 0.50 | 8 | 1280 × 720 | 115 | 0.00256% | 8 | 0.00065% |
| 0.90 | 8 | 1280 × 720 | 253 | 0.00293% | 16 | 0.00203% |
| 0.95 | 8 | 1280 × 720 | 326 | 0.00256% | 22 | 0.00219% |
| 0.99 | 8 | 1280 × 720 | 627 | 0.01332% | 507 | 0.01277% |
| 0.99 | 24 | 1440 × 810 | 1450 | 0.02829% | 1257 | 0.01748% |

For variable stars and jets we compare the finite limit of tKS + r along each incoming ray. The reference tracer uses three remote cutoffs and extrapolates the leading inverse-distance term. Its final extrapolations differ by at most 0.0000062 M. Across 163 escaping directions the median absolute epoch error was 0.001035 s, the 95th percentile 0.134788 s and the maximum 0.365004 s. On the 50 targeted landmark rays the maximum was 0.016357 s. These are single-ray tests. Filtering still averages subpixel variation.

At the poles we use two overlapping stereographic charts. Both catalogue sizes matched all 11788 common star positions, powers and temperature classes in the test region. Across three angular footprints, two caps and both sizes the largest sum of absolute differences in filtered flux was 0.152% of the reference flux.

## Seven independent emission events

At each prescribed horizon event, we boost the local falling frame by the stated vertical and spinward velocity, then integrate a massive source in both directions. The light-cone solve varies two incoming angles and emission time until the past photon and source positions coincide. The table stores local directions, emitted times, beam areas and shifts. Turning the lens cannot make the seven rays coincide.

The independent calculation uses DOP853, time-first vectors, a complex-step derivative of the metric contraction and a separately integrated falling eye. The shipped table selects the image branch. Each initial guess is perturbed before solving. The two final rows deliberately test the two readings of the rounded reference separately.

| Seconds from crossing | Actual r | Ref ° | Player ° | DOP853 ° | Absolute difference from ref ° |
| ---:|---:|---:|---:|---:|---: |
| -3663 | 8.2303453 | 63 | 62.59860 | 62.59859 | 0.4014 |
| -1465 | 4.8829419 | 42 | 41.95287 | 41.95287 | 0.0471 |
| -183 | 2.1581059 | 12.8 | 12.75359 | 12.75360 | 0.0464 |
| -46 | 1.7510268 | 3.2 | 3.16823 | 3.16823 | 0.0318 |
| 0 | 1.6000000 | 0 | 0.00000 | 0.00000 | 0.0000 |
| +54 | 1.4090567 | 3.3 | 3.25735 | 3.25735 | 0.0426 |
| +126 | 1.1196572 | 6.7 | 6.66795 | 6.66795 | 0.0320 |
| +198 | 0.7477961 | 11 | 11.07607 | 11.07607 | 0.0761 |
| +234 | 0.4669482 | 27 | 26.12694 | 26.12698 | 0.8731 |
| +234.66936 | 0.4600000 | 27 | 26.76870 | 26.76878 | 0.2313 |

**At exactly +234 s the separation misses the 0.5° tolerance.** At that instant the observer is still at r = 0.4669482. The specified 0.46 is reached at +234.669364 s. There the separation rounds to 27°. This is the only out-of-tolerance row. The trajectory is left unchanged.

The independent solution placed the coincident image 16.90362° from straight in, with spread 2.032e-11°. Rotating only lantern 1's launch azimuth by +5° gave **10.71643°**. The seven emission events occurred at coordinate times -1.0, -1.7, -2.4, -3.1, -3.8, -4.5, -5.2 in M relative to the observer's crossing.

| Lantern | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| ---|---:|---:|---:|---:|---:|---:|---: |
| Target g | 0.86 | 0.72 | 0.57 | 0.46 | 0.42 | 0.41 | 0.37 |
| Computed g | 0.86424 | 0.72151 | 0.56602 | 0.45928 | 0.41816 | 0.41239 | 0.36970 |

At 101 projection times we also compared 724 interpolated images with fresh, finer Cartesian solves. The largest pointing difference was 0.006428° and the largest absolute g difference was 0.0001263. The largest emission-time difference was 0.006238 M near the change to the stationary platform. The 95th percentile of that difference was 9.778e-6 M.

## Experiments and camera

**Two clocks.** At equal Kerr–Schild coordinate time the two watches report different proper times since departure. The station stays fixed at r = 8.65. Its image comes from an earlier emission on the same world line. At 00:40 in the demonstration the falling observer reaches r = 1.6. The station still receives light sent at r = 5.26545 with g = 0.437979.

| Elapsed film s | Falling watch s | Station watch s | Watch at emission s | Radius at emission | g |
| ---:|---:|---:|---:|---:|---: |
| 40 | 3977.451 | 4373.853 | 2291.848 | 5.26545 | 0.437979 |
| 56 | 4217.449 | 4783.840 | 2467.157 | 4.96273 | 0.416975 |
| 79 | 4217.449 | 9959.940 | 3766.152 | 2.23624 | 0.088737 |
| 90 | 4217.449 | 12445.955 | 3894.486 | 1.86639 | 0.027663 |

The left watch holds its last modeled value after the inner horizon at 00:56. For 180 instants we solved the station image again with a smaller step. The largest differences were 0.00001895 s on the emission watch and 1.221e-8 in g.

A separate DOP853 run integrated the falling world line from the horizon, located the station and measured its clock from the metric. It used the player’s coordinate times and perturbed station images to select a light path. Across 21 observations the largest differences were 7.285e-9 s on the station watch, 1.179e-8 s on the falling watch and 12.49 microseconds on the delayed signal. The largest pointing difference was 7.605e-7°.

**Move the seven.** Each control rotates one source world line around the spin axis and solves again for the light that arrives at the camera. The table gives the angular diameter at the horizon with only one launch changed at a time.

| Lantern | −5° | +5° |
| ---:|---:|---: |
| 1 | 10.59015° | 10.71643° |
| 2 | 6.52758° | 6.89830° |
| 3 | 4.86687° | 5.26232° |
| 4 | 3.99556° | 4.33561° |
| 5 | 3.46949° | 3.73796° |
| 6 | 3.11732° | 3.32789° |
| 7 | 2.84805° | 3.05067° |

The independent solver started each lamp on the exact horizon generator and followed its image in 0.1° launch steps to both ends of the slider, without using the player’s angle as a guess. Across 707 settings the largest differences were 5.034e-8° in direction, 2.100e-8° in spread and 2.688e-10 in g. These are seven separate sweeps with the other six launches fixed.

**Try to escape.** At r = 1.312 the unpowered watch has 160.46085 s left. A separate integration of the unpowered trajectory gave 160.46085 s. With the maximum outward command held to the end it lasts 26.66698 s. Cutting that same command after 2.3 s leaves 234.97220 s of coasting. The display continually estimates what would happen after an immediate cutoff. In 12 cutoff tests the largest difference from subsequently flying to the stopping event was 0.0000097 s. Speed is limited to 0.9995 c relative to the local frame falling from rest at infinity. The results apply to this engine model.

**Camera.** At 60 samples per second the seven remain in frame and their screen diameter decreases strictly until 07:00 and increases afterwards throughout the 06:42–07:10 lens hold. The automated check covers both edits, two motion settings and three aspect ratios. The peak turn rate of the final station view is 12.222°/s. Both the pulsar and the centre of the main binary return to within 0.01 pixels of their 01:06 positions in a 1920 × 1080 projection. The view holds still from 11:53 through the fade.

## Continuity, controls and invariance

Each heading used 1920 × 1080 frames every 0.01 s from −0.12 through +0.12 s. The difference is mean absolute change per 8-bit RGB channel against the preceding frame. Pixel motion around the rim can be large even during a small step.

| Heading | Mean change into crossing | Largest mean change | Largest % of pixels changing by 24 or more |
| ---|---:|---:|---: |
| IN | 0.11628 | 0.12118 | 0.00506 |
| AROUND | 0.08248 | 0.08556 | 0.01186 |
| OUT | 0.02541 | 0.02752 | 0.00014 |

With mass multiplied by ten, 8 of 8 rendered images were bit-identical and remaining watch times scaled by ten. With True Light toggled, 8 of 8 comparisons had identical ray attachments, poses and beacon directions. Their final colours differed.

The seeded engine test tried 1,000 interior states and thrusts. None increased in radius. The smallest decrease was 2.04735 × 10⁻⁵ in the test step. Additional burns in 16 combinations of start radius and orientation reached the inner stopping boundary. All 100 spin settings from 0.00 through 0.99 passed the finite-table and crossing tests. These are numerical tests over sampled cases. See [the modeling limits](LEDGER.md) for long or extreme piloted trajectories.

## The separate star experiment

The Newtonian disruption estimate R★(M/M★)⅓ gives r ≈ 26.634 for the ten-solar-radius giant and 2.663 for a solar-radius star. Capture depends on the orbit and spin. The experiment fixes the original black hole and follows 257 timelike trajectories across one equatorial diameter. The central specific energy is 0.971 and the central angular momentum is 0.003 above the prograde capture threshold. Initial velocities are parallel transported to first order. The sampling is nonuniform, so counting captured tracers is not an estimate of swallowed mass.

A finer-step check finds simultaneous intersections of two stream branches in Kerr–Schild time. The outer family occurs from 461.5 to 511.5 M with a peak relative speed of 0.05959 c near r = 30.19. The inner family occurs from 752 to 756.5 M with a peak of 0.63849 c near r = 5.30. The station sees the delayed images of those events. The stellar model estimates light from the shocks and follows ten outgoing tracer packets. It omits pressure, full hydrodynamics and stellar self-gravity.

The motivation for following curved streams and looking for self-intersections is discussed in [General Relativistic Stream Crossing in Tidal Disruption Events](https://arxiv.org/abs/2112.03918) and [Physics Today’s account of tidal disruption](https://physicstoday.aip.org/features/the-tidal-disruption-of-stars-by-supermassive-black-holes). The trajectory choices and numbers above are specific to this experiment.

See [testing and capture instructions](TESTING.md) for how to reproduce the measurements.
