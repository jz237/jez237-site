# LACUNA / 07 — The Thing That Learned to Breathe

[Open The Alien Specimen](https://jez237.com/demos/lacuna-07/) · [After the birth · 05:00](https://jez237.com/demos/lacuna-07/?chapter=9) · [Jez237 Demos](https://jez237.com/demos/)

A continuous, interactive piece of science-fiction horror and a real-time 3D observation lab. **Intense body horror, clusters of eyes and sudden sounds.** Choose a quiet mix and/or reduced motion on the entry screen. No camera or microphone is needed.

## Start here

- **Start film** — 13 chapters in 15:15. Interactions are optional. In the opening, wipe the print with a drag; later you can tap a rhythm. The first ending has an eight-second refusal window. Both outcomes flow into the continuation.
- **After the birth** — *Second Breath*, the last five minutes, from 10:15 to 15:15. Watch the miniature hand. You can call the daughter to a particular spot on the glass and decide whether to answer a new rhythm. Doing nothing is a complete route. The changed room remains open afterward; tap the pane from the other side and see what follows.
- **Chapters → Original cut** — end in the lab at 10:15 without the sequel. You can also open the player with `?original`.
- **Explore lab** — a separate inspection view of the same rig. Open **Tools** for instruments, samples and an optional persistent specimen. You can also enter the lab from the film without losing your place.
- **Night shift** — *The Return Line*, a separate 2:44 containment incident with three intervention windows, six outcomes and a playable aftermath. You do not need to finish the film to play. For the surprises to work, try the film first. If you start with the lab or the incident, switching to the film for the first time starts it at 0:00. The Daughter outcome also offers a direct link into the continuation.

A recent WebGL 2 browser with hardware acceleration is recommended. Audio starts only on entry. All environments and organisms, including the microscope stage, are drawn with Three.js. There is no video playback or server-side rendering.

## Run, edit, rebuild

Use a recent Node.js (tested with Node 24) and npm. The published edition is the single self-contained HTML file at `demos/lacuna-07/index.html`. To try it offline, save the file itself to disk, not the browser's generated DOM.

From `scripts/lacuna-07/`:

```sh
npm ci
npm start
# http://127.0.0.1:43707/ — editable modules, loopback only
npm run build
# Open Lacuna.html directly, including without a network connection.
```

The optional PORT environment variable sets the preview port. The build embeds the runtime, styles, fonts, sound effects and licenses. Change the source, not the bundled HTML. After review, copy the exact verified Lacuna.html to the public index path. The cover image is a browser capture; the main gallery is built from the catalog with the site's build-demos script.

## Controls

Drag or touch to orbit, use the wheel or pinch to move closer. Tap the pane to knock. In Walk mode drag to look around and use WASD, the arrows or the mobile pad. R/C adjust height. The top bar and lower instrument strip reappear on movement.

- **E** switches film/lab; **B** opens Tools; **Space** pauses; **K** knocks; **1–9** jump to those chapters. **[** / **]** step through the entire chapter list. Use **1/2** for the two choices during Night shift. **Esc** backs out of the active tool, returns from an incident or exits to the entry screen.
- **L** moves the inspection lamp. **X** selects a macro target. **T** opens the section scanner. Drag across the section to sweep and rotate the plane, or use its controls. Freeze holds the section rather than the live animal. After hatching, **Macro → Daughter** follows the swimmer. Until you adjust the plane, the scanner follows the middle of her body. Use Wide to see more of the room.
- **M** mutes. Sound has separate score and ambience controls, a quiet mix and a hydrophone with isolatable layers. **F** requests fullscreen; **H** hides controls. **G** re-renders a clean 3840 × 2160 PNG, including from slides, on supported devices. The 16:9 composition differs from portrait. Choose Adaptive, Full fidelity or Smooth under View.
- **Tools → Optics** switches visible, simulated thermal and UV fluorescence views. Use 3D dissection for a movable cut through the tissue. It is an inspection view, not permanent removal. Try it from the back.
- **Tools → Probe** lets you choose Mantle, Vessel, Colony or Crown, adjust pressure, touch or collect a slide. Each slide stays in the tray for the session. Open one and drag to rotate, use Pan or Shift-drag to translate, and scroll, pinch or use +/− to examine detail. Reset returns to the initial field. The detectors show SEM-style relief, color or UV. The virtual range is 200×–11,000×.
- **Measure (I)** holds a slide still. Pick two surfaces with a tap or click; **J** selects the center reticle. Endpoints are intersections with the 3D mesh, not pixels on a flat picture. Rotate the stage to see their depth. Selecting a third point begins another measurement. The scale is fictional, in specimen micrometers.
- **Tools → Life** shows the animal's temperament and three developing structures. Call, feed, rest, interact with the pane or use the UV lamp. Select the gill, choir or crown for a close-up. Forecast previews up to seven days without advancing the save. Return to now before intervening. Some encounters depend on stillness, direction or repeated contact.
- **Tools → Incident** starts the optional story or shows the outcomes you've found.

## What persists

By default everything is in memory. **Evolution · save on this device** opts into one localStorage record, `lacuna.07.garden.v2`, on this browser and origin. It stores a procedural seed, aggregate interaction counts and traits, which fixed probe sites healed, time and discovery flags. No raw taps, path coordinates, drawings, images or audio are stored. Geometric scars from freehand interaction and collected slides are session-only. Stored elapsed time advances growth on return, up to 21 days per absence; nothing runs while the page is closed. A clock rollback never reverses growth.

Uncheck Evolution to remove the record but keep playing with the current specimen in memory. **Forget & start a new life** requires confirmation, clears the record, resets the lab and switches saving off. **Reset learned gestures** clears the short in-memory mimicry history separately. If browser storage is disabled or unavailable the session can still be played. For reliable persistence use the website or localhost, not a file URL. No account, media permission, external analytics SDK or remote save service is used by this demo.

## Implementation

The rig, repaired fold, attached vessels and chamber transforms are shared by the scene and the scanner. The impossible scan layer is separate world geometry. The lab adds a damped tissue lattice, a bounded three-dimensional current field, merging condensation, an instanced microfauna system and three conditioned growth models. The room reflection and depth-reprojected Snell rays are real-time approximations, not path tracing. The scanner, optical bands, measurements and time evolution serve the fiction; they are not scientific models. See [ASSETS.md](ASSETS.md) for credits and the production notes.

## Second Breath — 300 seconds

- **10:15 • The hatch.** The finger and chorion share an attachment in the miniature room. Five leaflets roll apart and a braided tether pays out.
- **11:09 • Free water.** The newborn tumbles, recovers and makes its first independent strokes. At 11:30–11:42, tap the pane. Without input, the animal follows the light.
- **12:06 • Borrowed pulse.** The mouth of a temporary vessel follows the parent’s moving second chamber. Three successive transfers change the colours, beats and thermal signature of the two animals.
- **13:09 • Counterbeat.** A tap or K at 13:27–13:39 can return the pulse. The reply, chamber state, sound and later approach depend on this choice. Rewind before the question to try again.
- **14:07 • The nursery.** The shutter reveals the second space through the same physical opening as before. At 15:15 the lab takes over without a restart.

The daughter and the distant relation share a parametric rig. The section computes the daughter's central loop and three chambers in the same local frame used by the renderer. Fine fringes, the nursery and its distant inhabitants are not traced by the tank scanner. The new taps and locations are bounded in memory; the continuation does not add persistent storage.

## Verification

- `npm test` checks geometry, interactions, timing, scan landmarks and 123 sampled poses of the rolling sleeve. The intersection test is for non-neighbour transverse crossings on the sleeve, not a general guarantee of collision-free geometry.
- `npm run test:browser` runs the interactive suite in Chrome. It requires Bash and a Chrome installation. Use CHROME_BIN to override the default Linux path. The test harness starts temporary loopback servers. Review images and logs are local build artifacts, not part of the release.
- `npm run test:duration` runs the offline production film in real time without input and a real-time hands-off incident, then checks the decision paths. Allow around 19 minutes in an active browser. The suite records frame pacing, audio events, resource counts and browser errors; it cannot replace listening or visual review.
- Append `?chapter=9` for Second Breath, or `?shot=145` or `?chapter=3` before entry to start at a specific time or chapter. Backquote toggles diagnostics. The local test harness uses `?qa` for explicit timeline control and the P key for quarter speed.
