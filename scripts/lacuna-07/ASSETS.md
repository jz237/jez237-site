# LACUNA / 07 · production notes

The gallery cover is an unretouched browser render of the specimen, not concept art. The downloadable HTML uses the same scene as the interactive build. There are no photos, live camera feeds, prerecorded video or remote model calls inside the experience.

## Making the specimen

- The early silhouette comparison used a toroidal sleeve, an asymmetric recurved loop and an accordion fold, viewed in gray from three sides. The loop retained the clearest central opening, especially in profile. A continuous turning cuff replaced an intersecting full inside-out twist. The seam and chamber attachments are evaluated on the rig at the current time.
- Optical tests started with a calibration target behind both sides of the vessel. The current renderer uses analytic refraction at the glass/fluid boundaries, depth reprojection with overscan and a bounded fallback at grazing angles. A periodically refreshed environment captures the far observation bay. An intentionally inconsistent visitor is drawn only into that reflection. This is not hardware ray tracing.
- The annular membrane responds to a damped chain of coupled displacements. A small 3D velocity/pressure lattice drives suspended matter and optical disturbances; a separate atlas composites the merging droplets. This is a designed real-time response, not a fluid mechanics solver for engineering use.
- Hundreds of corpuscles follow vessel paths. The grazer is an articulated ten-plate organism; a much denser enlarged version inhabits one stage preparation. The four slide families are procedurally grown from the sampled site, specimen state and collection seed, not literal electron micrographs. At high magnifications conservative field bounds reduce the instance set before adding surface tessellation. The detector estimates occlusion from a depth buffer. A held slide uses CPU ray intersections against that same geometry for its calipers.
- The specimen develops a fluted filter, a chain of resonators and a light-seeking crown. A seed controls the basic plan; feeding, stress, learned rhythm and lamp experiments alter development. The forecast and real return use the same closed-form growth rule. Individual tap intervals can influence a reply in this session, but are not part of the stored traits.
- Night shift uses the existing collector, rail, glass, drain, partition and living wall. A first version of the siphon looked like stacked fittings. It was replaced by a continuous ribbed surface with a contracting opening, a vascular web and an articulated crown. The revised camera finds the drain before the first bud appears. A rolled gasket and set-back flexible shutters avoid a crossing with the fogged glass. Reduced motion uses steady setups for the same narrative beats.

## Sound

The first edition's original ElevenLabs sound-effect sessions supplied sixteen candidate cues using eleven_text_to_sound_v3. [cues.json](cues.json) lists the duration and direction for each take. The demo retains fifteen edited MP3s. The score, resonators, routing, knock timing, filtering and responses are composed in the browser. No provider key or provider connection is needed.

- **Peel**: the alternate B take replaced a high-crest first take with a hard transient. **Breath**: both takes were useful for different distances. The air, valve and pressure layers can be heard separately.
- **Contact**: four takes preserve the attack and cycle on contact. A secondary impact on one was shortened. The final knocks reuse the same acoustic family at a new position.
- **Collar**: the front-loaded strain was reversed into a rising settle. **Slip**: a secondary impact was trimmed. Pump, eddy, strain and valve are separate elements, not one baked soundtrack.
- Measurements of decoded levels, browser output, event times and routing do not constitute a human listening test. The master is intended to be played at a comfortable volume; a quiet mix is available before entry.

## Second Breath — art and sound sheet

- **Daughter.** A second three-dimensional rig, not a scaled image of the parent. An asymmetric toroidal collar carries five articulated eyes, eight folded webs, supporting rays, capillaries, sensory combs, trailing filaments and three contracting reservoirs. The first bright, uniformly tubular fan was replaced by translucent, pleated webs with darker vascular strands. Three phased contractions and transfer fronts are shared with the section. A second use of this rig has a different gait, scale, light falloff and grip.
- **Hatch.** The early, exposed radial cradle read like wire. A five-leaf wet membrane now opens on the miniature figure’s middle finger. Its vein coordinates use the same deformation as the surface. Tether slack is limited before release. The first printed mark and the later contact live on the cylinder, not on the camera.
- **Gallery.** A blank rear opening and evenly spaced orange forms were replaced by a receding ribbed well with recessed, partially clear egg cases, metal inspection rails, moving illumination, suspended matter and a much more distant eyelid. The mechanical shutter closes over the set change; there is no filmed background. The mature webs roll back inside the passage instead of passing through the first two rails. Individual lenses in the cases open in a depth-ordered wave and react differently to an answer and to silence.
- **Sound.** Uses the 15 original project recordings in a new spatial arrangement plus a separate, synthesized small membrane call and its larger, slower relative. Peak offsets in the collar, valve, peel and slip takes were measured and subtracted from the desired cue times. No additional service or external clip is needed.
- **Review.** Continuous and redirected lure paths, both reply states, original cut and direct-entry checks are in `tools/tide.mjs` and `tools/second.mjs`. Thermal and scan representations are artistic approximations. No actual biometric inputs.

## Visual and technical references

These are study references, not assets included in the build.

- [Comb jelly · Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals/animals-a-to-z/comb-jelly), [feather stars](https://en.wikipedia.org/wiki/Feather_star), [cuttlefish](https://en.wikipedia.org/wiki/Cuttlefish) and [nacre](https://en.wikipedia.org/wiki/Nacre): diffraction, branching, pigment and wet-edge response.
- [Macro cornea](https://images.unsplash.com/photo-1494869042583-f6c911f04b4c?w=680) and [water on glass](https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=680): separate surface highlight and interior pigment, trace depth and water accumulation.
- [Three.js render targets](https://threejs.org/docs/pages/WebGLRenderTarget.html) and [cube cameras](https://threejs.org/docs/pages/CubeCamera.html).

## Runtime credits

Three.js r184 (MIT). Instrument Serif by the Instrument Serif Project Authors and IBM Plex Mono by IBM (SIL Open Font License). The source fonts and license texts are under assets/. The production build contains the Three.js and both font license texts. The esbuild and Playwright development tools are not shipped in the player.
