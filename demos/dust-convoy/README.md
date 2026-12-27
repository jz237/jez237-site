# Dust Convoy: Relay Nine · 043

[Start the chase](https://jez237.com/demos/dust-convoy/) · 7:41 · Three.js r181 · WebGL 2

The last pump at Relay Nine has stopped. Without diesel the settlement has no water. A tanker is coming across the flats, and the Salt Jackals want it. Follow the rescue from the opening radio call to the three amber lamps at sunset.

This is a real-time scene, not a movie player. The full previous chase and all nine of its slow-motion beats remain. **Hard Turn** adds 25.6 seconds in the Assault. The bridge sequence now stays with **one** moving vehicle for 13.37 seconds without an intervening cut. Slipstream puts the camera beside the wheels during an overtake and keeps it with a car from the breaking bridge down to the ravine floor.

[Cinema](https://jez237.com/demos/dust-convoy/?mode=cinema) · [Freeze the jump](https://jez237.com/demos/dust-convoy/?mode=studio&at=75.6) · [Hard Turn](https://jez237.com/demos/dust-convoy/?mode=cinema&scene=hard-turn) · [The fuel leak](https://jez237.com/demos/dust-convoy/?mode=cinema&scene=valve) · [Bridge rescue](https://jez237.com/demos/dust-convoy/?mode=cinema&scene=rescue)

## Cameras and playback

Choose **Start the chase** for sound. Use the scene menu or scrub the timeline to go straight to an action sequence. Press **1–6** for a chapter; the menu also has twelve individual scene links.

- **Chase (X)** follows the shot list. Drag to orbit a subject; release to return to the shot. Pinch or scroll to change distance. Click or tap a pursuer to fire a lance. Each vehicle you knock out brings a new sand rail or supercharged coupe up from behind. The replacements are targets too; no need to restart. Scrubbing to a new time or starting another lap resets the formation. Space or Nitro gives the rig a burst of speed.
- **Cinema (C)** hides the controls for widescreen playback. Tap or press Escape to return.
- **Driver (D)** puts you behind the wheel. Drag to look, release to face the road. The cockpit mirror shows the actual convoy.
- **Drone (V)** flies relative to the tanker. Use WASD and Q/E to move, drag or use arrows to aim, hold Shift for speed. R recenters. On touchscreens use the left stick, drag to look and use +/− for altitude.
- **Director (J)** freezes a shot. Drag to orbit, click to focus, or fly with WASD and Q/E. Use Pan, shift-drag or right-drag to reframe, scroll or pinch to dolly. Set focus distance, blur and lens independently. Step by 1/60 second with comma and period or the frame arrows. R resets the camera. Choose Save or press K to render the outlined frame as a JPEG without controls. Up to 3840×2160 on desktop or 2560×1440 on touch devices; rotate for a portrait frame. Done or Escape returns to the chase, preserving a prior pause.
- **Endless (L)** varies the terrain, encounters and camps on each lap. It works with the other views.
- **P** pauses. **S** slows the whole performance. **M** mutes. **W** toggles the storm and **T** cycles lighting. **U** switches Auto / Ultra, **F** switches full screen and **H** hides controls. Drone and Director use movement keys while active.

The chase contains lightning, explosions and fast cuts. The reduced-motion system setting reduces camera shake and lightning intensity.

## Running order

1. **0:00 · The Departure.** A flywheel coasts to a halt, the lamps go out, and a radio message starts the run.
2. **0:56 · The Pursuit.** A rider clears the tanker, the convoy accelerates and a rolling sand rail almost takes out the drummers.
3. **2:08 · Death Canyon.** Scanned stone, rockslides, an impact at the depot and a shredded tire.
4. **2:58 · The Assault.** A cable swing between trucks, two boardings, a sand rail cutting across a gun truck, an emergency fuel shutoff and a shot through flying wreckage.
5. **4:54 · The Superstorm.** Airborne vehicles, a lightning strike and a collapsing transmission tower.
6. **6:15 · The Escape.** A wheel-level overtake, a tanker rescue, a single plunge from the failing deck through the ground impact and a signal from the settlement.

## Sound and simulation

[Iron Mile](sound/ironmile.mp3) is the complete five-minute master. [Relay Nine](sound/relay.mp3) adds nine passages from the same recording sessions. [Slipstream](sound/slipstream.mp3) adds two passages (0:16) for the overtake and descent. **[Hard Turn](sound/hard-turn.wav)** preserves a 24.6-second stereo performance. The music drops for the driver's call, then the roar of the pass gives way to the crunch of metal. A one-second move through the smoke brings back the live tanker sound. The other three recordings hold their places throughout. Four mallet parts retain the original 4,444 strikes and add 1,019. The drum skins, mallets and spatial percussion share the same cues. The Copper Kite guitar fires twice. The directed slow-motion shots leave the music running at tempo.

A radio exchange, shouted warnings, roof impacts, wind and brief pressure changes near explosions are mixed in Web Audio. The motorcycle pass requires a visible bike physically overtaking the camera. Boosting, seeking, tracking or orbiting a bike is not a pass.

Look for the blue escort and its striped pennant at **1:06**. Ivo, a Salt Jackal, sees the gun truck turn on the tanker his crew just boarded. In **Hard Turn** he passes on the outside, clears the truck, then turns across its nose. The red truck hits the rail's side. This pair has its own armor; shooting either throws sparks, not an extra kill. The two vehicles are separate from all regular pursuers, including the turquoise buggy that can fall from the bridge. No video plays: a 60 Hz motion track drives the two bodies while the game renders the driver, wheels, damage, tracer strikes, smoke and viewpoint. Pause, rewind and camera controls work throughout.

If a launcher goes down before the first jump, a tanker rigger climbs up and makes the rescue instead. A jumper already in flight can land independently. At 6:56.38 the camera picks up a moving turquoise sand rail. If you previously disabled it, a separate yellow escort coupe takes that lane. The camera stays on the same chassis through the buckled joint, rail strike, fall, ground impact and fire. There is no second vehicle cutaway or parked wreck. The casualties stay out of the chase.

The tanker dives under braking before the trailer bears down on its hitch. A displaced sand ridge can throw fresh grit under a following wheel. Airflow splits the dust around passing hoods. Nearby vehicles move across the tank, cab glass and goggles. Inside the cab, wind and engines sound different before and after the driver loses a door.

The seven pursuing Salt Jackals have individual markings and gear. Their moving faces, hands and clothing follow the action, including the handoffs from the poles onto the tanker. The vehicle and crew meshes, water pump, work lights, rotating machinery, tire tracks, wind-driven fabric, segmented bridge and particle fields are rendered in the browser. Sixteen scanned rock shapes and four cliff scans form Death Canyon. Gravity, spin, surface contact and fracture are baked into compact motion tracks for the rockslide. No film footage is used.

Serve the folder over HTTP with its relative paths intact. The demo needs WebGL 2 with half-float render targets. See [Three.js license](vendor/LICENSE) and [asset credits](art/CREDITS.txt). The .dcm files contain mesh, lookup and motion data.

## Direct links

- [The undertow (6:19)](https://jez237.com/demos/dust-convoy/?mode=cinema&scene=overtake) · [The lifeline (6:39)](https://jez237.com/demos/dust-convoy/?mode=cinema&scene=rescue) · [Into the ravine (6:56.38)](https://jez237.com/demos/dust-convoy/?mode=cinema&scene=plunge)
- [Join the pursuit at 1:34](https://jez237.com/demos/dust-convoy/?mode=drone&at=94.4) for a steady firing angle. A [Cinema link](https://jez237.com/demos/dust-convoy/?mode=cinema) starts widescreen; tap once to return to Chase before firing.

- Use `?at=75.6` for elapsed seconds in this cut, or `?scene=` with `distress`, `vault`, `barrel`, `wire`, `hard-turn`, `valve`, `cinders`, `tower`, `overtake`, `rescue`, `plunge` or `home`.
- Old `?t=` links still use the original 300-second timeline. For example [the earlier boarding link](https://jez237.com/demos/dust-convoy/?mode=cinema&t=150) still opens the approach to the tanker. Start reapplies the selected time even if the title sat open.
- Other options include `?mode=driver`, `?mode=cinema`, `?mode=drone&endless=1`, `?mode=studio`, `?quality=ultra`, `?tod=night`, `?storm=0`, `?ui=0` (silent, no UI) and `?q=0` through `?q=5`.
- The inspection API `window.__dust` exposes the cut list, vehicle and sound status, controls and an audio probe. Use `state().film` and `seekFilm(seconds)` for the complete running time. `state().t` and `seek(seconds)` remain on the original clock.
