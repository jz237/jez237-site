# Event Horizon · What the camera adds

The observer, the hole and the light paths are shared by both viewing modes. Press **L** in the player to change the light. The ray map, local directions and emission events stay in place. True Light is a comparison under different source and display assumptions. It cannot turn a monitor into a calibrated view of the bolometric sky.

## What changes with L

| Element | Film light | True Light |
| --- | --- | --- |
| Disk | A temperature scale of 3,530 K puts the principal thermal component in view. Local temperature depends on radius and weather. The hotter atmosphere has its own spectrum. | Principal scale of 51,500 K, a 120,000 K corona, a hotter scattering layer and less artificial amplification. These are illustrative thermal scales. The mass and spin alone cannot determine an accretion rate. |
| Galaxy | A crowded, bright galactic core with an unusually rich assortment of line emitters. | The extended gas contribution falls to 8% and the stellar field to 21%. The same catalogue and landmarks remain. |
| Beacons | Deliberately impossible total luminous areas, with multiple rest temperatures including a cool component and a 33,900 K component. The incoming beam and spectrum determine the received flux. | A faint 2,450 K source replaces the boosted output of each distant beacon. At these distances the seven effectively disappear. The local lantern remains. |
| Display | Adaptation to local light and darkness, filmic highlight compression, glow, glare, weak diffraction spikes, optical falloff and a short opening focus pull. | Fixed logarithmic exposure, no adaptive lift, glare, spikes, vignette or lens blur. The spectral conversion and finite pixel footprint remain. |
| Star experiment | A more luminous thermal display of the star and its streams. | Reduced amplification. The ballistic model and estimates of heat and opacity remain. |
| Audio | The original score, two ambient layers and timed signals. | Silent. |

## What both modes have in common

**Observer and clock.** The hole is an isolated Kerr spacetime. Radiation, debris and the disk do not gravitate back on it. The camera and brass lantern survive a radiation field that would destroy them. The two-metre tidal number in the lab is a scale estimate from the radial Newtonian gradient. It is not a full Kerr tidal tensor. For the default mass this estimate is about 7.3 millionths of a metre per second squared at the outer horizon. There is no added stretching effect.

The powered approach and the final external watch use compressed time. In the unmodified film the observer's proper time runs one for one from 06:00 to 11:00. The selected clock unit is the brief's rounded 366.30 s. At the cut, the outer station sees earlier light. The previous release in chapter four is a separate instrument with its own proper-time pulse. In the lab, changing mass scales the clock and physical units while holding the dimensionless geometry and source appearance fixed.

**Optics.** The gravitational image is computed in ingoing Kerr–Schild coordinates. The shadow is the set of absent distant rays. A foreground emitter may illuminate that part of the sky. Pixels have finite solid angle. The renderer uses a reduced ray grid on smooth regions, native retracing on discontinuities and extra samples near large gradients. Only finitely many whirls can be resolved. The transfer pass considers the first three disk crossings in HD and two at low detail. Thin arcs and subpixel stars can alias, especially very close to the inner horizon. The peak shift in a sampled image depends on where the most extreme ray falls relative to the pixel centres.

**Sources.** The galaxy, pulsar, close pair, bridge, dust, tilted spiral and four star clusters are authored scenery. The field is generated in the browser in source coordinates. A finite star straddles the two Kerr caustic cusps during the opening alignment. Its image is close to a ring at the chosen resolution. The distant sky is stationary apart from the pulsar. Its clock follows the tracked image. Other copies do not get independent pulsar delays. The spectrum uses a finite table of integrated blackbodies and six narrow lines. Frequencies outside the tabulated visible interval contribute no line light. A display gamut transform compresses colours that the screen cannot emit.

**Gas.** Orbital and plunging frequencies and the light travel time are computed at disk hits. Turbulence, magnetic loops, illumination between neighbouring regions and the surface's optical depth are models. The thin layer uses a local tangent construction near a solved equatorial event. There is no full radiation transfer, plasma evolution or magnetohydrodynamic simulation. The outer edge and the density profile are chosen for the film.

**Lanterns.** The distant sources are unresolved. Each contributes one continued image on the selected past-light-cone branch, with a finite-difference beam area and a small lower bound on the area. Higher-order copies of the point sources are omitted. For long exterior flights the code retires a captured source only after severe redshift and a hottest-component temperature below the 400 K lookup floor in the pilot's frame. Very fast changes of heading or extreme boosts may defeat the live numerical continuation. The default film uses separately solved, densely sampled worldlines. Its markers are independent of the camera animation.

Number 8 is ordinary human-sized geometry held beside the eye. Its brass, soot, oil, glass and filament use artistic material models. A live environment capture of the bent sky illuminates its glass. The capture has finite resolution and the glass uses approximate reflection and refraction. The local object does not perturb the metric.

**Flight.** The engine can maintain implausible proper accelerations. The pilot's speed relative to the local falling frame is capped at 0.9995 c. Hover means zero angular momentum. Orbit uses the prograde circular angular velocity with support at the chosen latitude. A forced orbit away from the equator is not a geodesic. The countdown in powered flight assumes an immediate engine shutdown and is updated periodically. The flight area ends outside radius 63. Low-spin experiments stop at the larger of the inner horizon and radius 0.05 to avoid the singular limit. The display makes no claim about what is beyond the inner boundary.

**Stellar disruption.** This optional two-minute experiment follows test particles along a ten-solar-radius giant's initial diameter. It approximates the tidal radius, samples same-time encounters between branches and launches tracer packets at the fast inner collision. Shock heating, expansion and cooling are estimates. The streams do not feed momentum back into the underlying orbits. Self-gravity, gas pressure and radiation feedback are omitted. See [the measurements and model notes](PHYSICS.md).

**Sound.** Space is silent. The music, ambience, clock and lantern tones are composed for this experience. The score follows projection time. In the real-time fall the pulsar's phase is the integral of the tracked frequency ratio and its tone uses that same ratio. Signals are mixed down around the crossing. The exterior time-lapse and the ending use a musical clock. Playback controls affect the mix.

## Credits

* *The Unspent Light* was composed for Event Horizon. The instrument bank is synthesized from oscillators, filtered noise and additive partials. The full synthesis and playback source are included.
* The spectral table uses the [CIE 1931 two-degree standard observer](https://doi.org/10.25039/CIE.DS.xvudnb9b). The supplied CSV and the adapted lookup are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The generator integrates Planck spectra and assembles the wavelength lookup in XYZ.
* Three.js is used under the MIT license. Cormorant Garamond, Manrope and IBM Plex Mono are bundled with their font licenses. Read [the license notices](assets/credits.txt).
