# Event Horizon · Physics check

Build 41b3d2d0820f. The measurements below use the released viewing code or its HD tracing shader. Tests that change the scenery are named explicitly. Hardware, real-time clock readings, memory and the recording method are in [the playback report](PERFORMANCE.md).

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

This last comparison uses a uniform bolometric sky with weights g⁴. The peak is a sample, especially close to the inner boundary. It is not a bound over all possible directions. The film instead integrates visible light from a nonuniform sky. At r = 1.6 a 279.8 nm line directly behind would arrive at 587.3 nm. At r = 0.42 the 154.9 nm line there would arrive at 427.2 nm.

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

## Continuity, controls and invariance

Each heading used 1920 × 1080 frames every 0.01 s from −0.12 through +0.12 s. The difference is mean absolute change per 8-bit RGB channel against the preceding frame. Pixel motion around the rim can be large even during a small step.

| Heading | Mean change into crossing | Largest mean change | Largest % of pixels changing by 24 or more |
| ---|---:|---:|---: |
| IN | 0.11440 | 0.11950 | 0.00188 |
| AROUND | 0.07035 | 0.07434 | 0.00984 |
| OUT | 0.01949 | 0.02135 | 0.00005 |

With mass multiplied by ten, 8 of 8 rendered images were bit-identical and remaining watch times scaled by ten. With True Light toggled, 8 of 8 comparisons had identical ray attachments, poses and beacon directions. Their final colours differed.

The seeded engine test tried 1,000 interior states and thrusts. None increased in radius. The smallest decrease was 2.04735 × 10⁻⁵ in the test step. Additional burns in 16 combinations of start radius and orientation reached the inner stopping boundary. All 100 spin settings from 0.00 through 0.99 passed the finite-table and crossing tests. These are numerical tests over sampled cases. See [the modeling limits](LEDGER.md) for long or extreme piloted trajectories.

## The separate star experiment

The Newtonian disruption estimate R★(M/M★)⅓ gives r ≈ 26.634 for the ten-solar-radius giant and 2.663 for a solar-radius star. Capture depends on the orbit and spin. The experiment fixes the original black hole and follows 257 timelike trajectories across one equatorial diameter. The central specific energy is 0.971 and the central angular momentum is 0.003 above the prograde capture threshold. Initial velocities are parallel transported to first order. The sampling is nonuniform, so counting captured tracers is not an estimate of swallowed mass.

A finer-step check finds simultaneous intersections of two stream branches in Kerr–Schild time. The outer family occurs from 461.5 to 511.5 M with a peak relative speed of 0.05959 c near r = 30.19. The inner family occurs from 752 to 756.5 M with a peak of 0.63849 c near r = 5.30. The station sees the delayed images of those events. The stellar model estimates light from the shocks and follows ten outgoing tracer packets. It omits pressure, full hydrodynamics and stellar self-gravity.

The motivation for following curved streams and looking for self-intersections is discussed in [General Relativistic Stream Crossing in Tidal Disruption Events](https://arxiv.org/abs/2112.03918) and [Physics Today’s account of tidal disruption](https://physicstoday.aip.org/features/the-tidal-disruption-of-stars-by-supermassive-black-holes). The trajectory choices and numbers above are specific to this experiment.

See [testing and capture instructions](TESTING.md) for how to reproduce the measurements.
