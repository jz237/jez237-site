# Dust Convoy: The Last Crossing · 043

[Start the chase](https://jez237.com/demos/dust-convoy/) · Three.js r181 · WebGL 2 · Five minutes per lap

Thirteen vehicles start on a salt pan. A percussion crew keeps time from the back of a truck. From the cab you can see the chase in the mirror, the needles moving through the gears and the cracks that stay in your windshield. Every shot runs in the browser. There is no video underneath the controls.

## Cameras and playback

- **Director** (X): follow the shot list. Drag to orbit the current subject, then release to go back. Pinch or scroll to change distance. Click or tap a vehicle to fire a lance. Space or Nitro gives the rig a burst of speed.
- **Cinema** (C): letterboxed presentation without the interface. Tap or press Escape to return.
- **Driver** (D): first-person view from the tanker. Drag to check the sides; release to face the road.
- **Drone** (V): move relative to the convoy with WASD. Q/E lower and raise the camera. Drag or use the arrow keys to aim, scroll to push forward or back, hold Shift to travel faster, R to recenter. On a touchscreen, use the left stick, drag to look and use +/− for altitude. Press V or Escape to return.
- **Endless** (L) works alongside the camera choices. It reseeds dunes, rock formations, refinery camps, traffic and attacks each lap. With it off, the same six-chapter journey repeats.
- **Chapters** or 1–6 take you to the start of a chapter. Scrub the orange line for a specific time. P pauses both picture and sound. F switches full screen where supported. H hides the interface. M mutes. U switches adaptive graphics to Ultra and back. T cycles golden hour, noon and blue night. W toggles the storm and S toggles slow motion when not flying the drone.

On the title screen, choose a view and press **Start the chase**. Audio starts only on a user gesture. The film contains lightning, explosions and fast cuts. The reduced-motion system setting reduces camera shake and lightning intensity.

## Route

1. **0:00 · The Departure.** The starter turns over, the band counts in and the convoy picks up speed.
2. **0:40 · The Pursuit.** A motorcycle clears a dune and a pursuit car rolls across the flats.
3. **1:30 · Death Canyon.** Rockfall, a collapsing depot and a torn guardrail leave permanent damage for the rest of the lap.
4. **2:20 · The Assault.** Harpoons, two jumps from moving vehicles and a chain of fuel fires.
5. **3:10 · The Superstorm.** Lightning, airborne wrecks and very little visibility.
6. **4:20 · The Escape.** Cross the suspension bridge as the roadway comes apart, then run into the sunset.

## Technical notes

**[Iron Mile](sound/ironmile.mp3)** is the original five-minute instrumental score. A 150 BPM guitar riff, brass, percussion and a double-time chase section run through six chapters. Four drummers trade 4,444 strikes. The same strike times drive the mallets, drum skins and positional percussion. The turquoise Copper Kite guitar fires twice in the directed cut, at 1:25 and 3:02. The nine in-camera slow-motion ramps leave the music running at tempo; the manual S control slows the whole performance. Web Audio handles per-vehicle engines, Doppler shifts, stereo positioning, proximity and impact cues. Motorcycle audio requires a visible rider physically overtaking a nearby camera. Seeking, orbiting, switching shots or boosting does not schedule a drive-by.

**The Salt Jackals** are seven raiders in chalk and indigo paint, copper braids and climbing gear. Look for them on the bikes and pursuit cars from 0:42. The two signalers who leave the swinging platforms at 2:34 and 2:43 continue onto the tanker. They keep their markings, equipment and motion through the jump. The director tracks their heads in world space, so the landscape moves behind them even in the close-ups.

Sixteen scanned stone shapes and four cliff scans form Death Canyon. The two falls use fixed-step gravity, spin, collision support points, fracture and sliding friction baked into compact transform tracks. The browser interpolates those transforms, draws the stones and triggers dust, pits and contact sounds. No movie frames are stored. The first boulder passes the rig at about 1:45; the damaged tire comes apart at 2:08. The three split pressure vessels leave expanding pools of flame after 2:53.

Impact damage folds bodywork independently on affected cars. The blast simulation throws metal shards and strips of tread, and nearby musicians recoil before resuming their rhythm. The image is metered on the GPU, with lens grit, elliptical defocus, refracted exhaust plumes and glare at bright visible sources.

The vehicle and crew meshes, height field, wind-driven cloth, segmented bridge, breakaway props and particle volumes are rendered on the GPU. Thirty-two sections of roadway fail in sequence. The cockpit mirror renders an additional rear-facing view. Adaptive resolution and detail protect frame rate on lighter hardware; Ultra uses a larger render budget. The scene resets at the end of each run.

Serve this directory over HTTP with its relative paths intact. No build step or outside runtime is necessary. The vendored [Three.js license](vendor/LICENSE) and [asset credits](art/CREDITS.txt) describe provenance. The .dcm files here are custom packed mesh and lookup data. WebGL 2 with half-float render targets is required.

Start at [the tanker boarding](https://jez237.com/demos/dust-convoy/?mode=cinema&t=150). The timestamp is applied when you press Start.

URL options: `?mode=driver`, `?mode=cinema`, `?mode=drone&endless=1`, `?quality=ultra`, `?tod=night`, `?storm=0`, `?t=190`, `?ui=0` (silent, no UI) or `?q=0` through `?q=5` for fixed detail. The small `window.__dust` inspection API exposes readiness, chapters, camera, vehicle and performance data, test seeks and an audio-level probe.
