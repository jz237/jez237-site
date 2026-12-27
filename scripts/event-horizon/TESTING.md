# Capturing and checking Event Horizon

Run these commands in `scripts/event-horizon` after `npm ci` and `npm run build`. The browser tools use Playwright Core with installed Chrome and real hardware acceleration. Set BROWSER to another installed Playwright channel if needed. The visibility test is specific to Chrome and accepts an optional CHROME_PATH. Python checks use Python 3.12, NumPy and SciPy. The recording tool uses FFmpeg and FFprobe on PATH.

Each browser gets a new profile. The test server binds only to 127.0.0.1. Browser inspection hooks are opt-in with `?inspect=1`. Only the test harness invokes the capture APIs.

## Full film presentation

Run `node --test test/projection.test.mjs` for clock selection, render timing, queue ownership, future camera poses, Auto and scheduled dialogue. Run `node tools/full-film-controls.mjs full-film-controls` in a hardware-accelerated desktop browser with a 60 Hz display cadence. Append the player URL to test a deployed version. The test waits for pictures to build up, occupies the test page's main thread for 225 ms, and counts distinct pictures displayed during that interval. It also covers drag, seek, pause, settings changes, the two cameras, manual flight, replay, an isolated graphics reset and a failed display worker.

To revisit the fourteen long refreshes recorded in the previous full film, run `node tools/full-film-replay.mjs replay`. The optional next argument is a released player directory or URL. A final number from 0 to 5 selects a single segment. For example, `node tools/full-film-replay.mjs cluster . 3` covers the three interruptions around 10:03 and two more before 10:27.

The replay uses the original times and durations to occupy just the test page’s main thread at fixed HD. It records main-thread ticks, distinct film updates and Chrome’s compositor display events separately. A compositor event can include a UI change with the same picture. A worker update alone does not prove the physical monitor showed a frame. Check both series. These tests cannot simulate an entire computer or GPU becoming unavailable.

A complete fixed-HD run with narration and audio timing uses the following command.

```sh
node tools/capture.mjs '{"name":"film/narrated","mode":"film","audio":true,"narration":true,"overlays":true,"record":false,"captions":true}'
```

In `run.json`, `stats` tracks the page animation callbacks. For supported desktop playback, `presentation` reports the intervals between pictures sent to the display canvas within each uninterrupted take. Initial direct rendering, pauses, user camera takeovers and transitions between takes are outside those intervals. `display.json` contains each refresh time, film position, intended display deadline, queue depth, callback delay and take number. Refresh timestamps describe browser presentation requests. A separate compositor recording can check which frames reached the recorded screen, at the cost of additional GPU work.

## Frame pacing

`node tools/pacing.mjs pacing` renders 21 moving shots twice, in a fresh hardware-accelerated browser. For a paired comparison, append the path of an earlier built player containing `index.html` and `fall.js`. The tool alternates the build order for each shot and reverses it on the second round. Use the same GPU, display and power settings for both builds.

The test fixes 1920 × 1080, full detail, a 184-step limit and the normal HD step size. It allows eight warm-up frames followed by 36 timed frames per shot in each round. WebGL timer queries, when available, measure GPU work. The test reads the results after the timed window. These numbers exclude soundtrack and controls. The real-time capture checks below measure animation intervals separately.

The same test steps through both cuts at 1919 × 1080 and fails if the new build creates or releases textures on either cut. For a real-time check with captions, voice and music, run the capture command below with `"record":false`. This keeps screen recording overhead out of the measurement. Use `node --test test/pacing.test.mjs` for the automatic-quality decisions, strip dimensions and split timing.

Run `node tools/graphics-recovery.mjs` to repeat the paired transition at several sizes, including odd widths and portrait. It checks that texture and program counts settle, then uses the browser’s context-loss extension when available. After restoration it compares a 64 × 64 patch of the station view and repeats the transition. The test uses a separate browser profile.

## Cinematic edition

`node tools/cinema-check.mjs controls-cinema` runs the desktop and touch checks. Append `https://jez237.com/demos/event-horizon/` to check the deployed player. It verifies the opt-in audio request, spoken cues after seeks, captions, a manual camera detour, a copied two-camera URL, the three choices and the original two films. The engine test checks the final time comparison and the point of departure on replay.

`node --test test/cinema.test.mjs` checks the cuts, the two minutes shared with the full film, framing and convergence in eight aspect ratios, both worldlines and the exact endpoints. The disk diagnostic accepts `{"diagnostic":"eruption"}` in the third argument of `tools/stills.mjs` to isolate active sites in the ray integrator.

For a real-time run, choose an unused output name and set EVIDENCE to a private folder. Use this command in PowerShell or a POSIX shell.

```sh
node tools/capture.mjs '{"name":"cinema","mode":"cinema","audio":true,"narration":true,"overlays":true,"record":true,"every":15}'
```

This records the stereo mix, screen samples, cue starts, paired-camera interval and frame times. Use `"captions":false` to keep just the two camera labels in a narrated export. For a cold visit set PLAY_BUTTON to `#cinema` before using the loading test. It checks that the default player never requests the voice file.

## Startup and visual comparison

`node tools/load-time.mjs local 5 .` runs the regular title page in five fresh Chrome processes with the HTTP cache disabled. It measures navigation to the first chart request, navigation to enabled playback after the GPU readback, and the time from a click on The crossing to the next animation callback with a completed GPU draw. It also records 90 subsequent intervals, resource sizes, browser and GPU. The chart timestamp is the class change that requests presentation. Screen capture and inspection mode stay off during this test.

To compare releases on the same device, append the path to a second built player directory. The harness alternates their order each round. Append a query to a local path to time a shared view, for example `'.?mode=tide'`. Replace the dot with the public URL to measure the deployment. Set STUDY_WIDTH to 390 for a touch viewport or THROTTLE_MBPS to 5 for a network limit of 5 Mbit/s down, 1 Mbit/s up and 80 ms latency. Those settings emulate parts of a phone visit on the host GPU.

`node tools/startup-check.mjs` exercises both the eight-output renderer with compressed data and a simulated four-output limit with streaming decompression disabled. It checks what was actually fetched. Compare the eleven PNG pairs at native size, including the odd viewport edges, two disk images, True Light and an Ultra crossing. The JSON records average and peak absolute differences on the 0–255 scale, the number of changed channels and the number differing by more than five levels. After capturing matching bookmarks, run `node tools/compare-frames.mjs <previous-evidence-folder> views` to compare a separate build. Append more matching capture directories as needed.

The pause test repeats the same observation while alternating the mass by a factor of ten. It requires identical display pixels, no repeated lighting pass, a fresh render for each change to a visual input and continuous drawing during playback. The two fifth-image diagnostics explicitly recompute both the full and four-layer versions.

## Physics and the player

```sh
npm test
node tools/seven.mjs
node tools/spin-check.mjs
node tools/tour-check.mjs
node tools/flight-check.mjs
node tools/endurance.mjs
node tools/tide-check.mjs '{"accurate":true}'
```

The JavaScript tests check the spacetime, source intersection, a displaced launch point, engine burns, trajectory and controls, star and debris. The long flight sweep prints integration times in milliseconds. Flight checks count lost images separately from sources whose spectra have fallen below the lookup range.

Evidence defaults to `../../../evidence`. Set EVIDENCE to an absolute output directory to override it. For the following PowerShell commands, use a fresh name in place of `film` for each build. Do not reuse frame directories. The build ID is printed by the bundler, visible in About and written to the capture results.

```powershell
$captureRoot = [IO.Path]::GetFullPath((Join-Path (Get-Location) '../../../evidence'))
$filmDir = (New-Item -ItemType Directory -Path (Join-Path $captureRoot film) -Force).FullName
$env:EVIDENCE = $filmDir
node tools/load-time.mjs local 5 .
node tools/startup-check.mjs
node tools/paused.mjs
python tools/reference.py
node tools/interpolation.mjs
node tools/experiment-check.mjs
node tools/lantern-sweep.mjs
python -B tools/trial-reference.py
node tools/ray-test.mjs 2048
node tools/ring-check.mjs 2048
node tools/ring-check.mjs 2048 --spins
node tools/ring-check.mjs 2048 --rotated
node tools/underside.mjs
node tools/image-check.mjs
node tools/fifth-pan.mjs
node tools/sky-check.mjs
node tools/caps.mjs
node tools/continuity.mjs 1920
node tools/report.mjs
node tools/interact.mjs controls
node tools/encounter-test.mjs giant
node tools/trials.mjs trials
node tools/layout.mjs screens '[[320,568],[390,844],[430,932],[568,320],[844,390],[1024,768],[768,1024],[1440,900],[1920,1080],[2560,1080]]'
node tools/mixed-launches.mjs
node tools/visibility.mjs
node tools/frames.mjs 1920
node tools/frames.mjs 3840
node tools/trial-frames.mjs
```

* The independent SciPy calculation integrates the observer in proper time. It uses a numerical gradient of the Hamiltonian and solves the seven retarded roots from slightly perturbed seeds. This preserves the image branch while independently computing where each ray comes from.
* The interpolation check compares the image used during playback with a fresh retarded solution at 101 instants. The report tool combines these outputs with the independent and GPU measurements in PHYSICS.md.
* The GPU test draws equal-solid-angle maps with the live HD tracing shader and separately integrates sampled directions using the double-precision Cartesian Hamiltonian. It compares escape classification, angular error, frequency and first disk events. Its extra one-pixel view points exactly behind the observer. At the brightest pixel of each map the test checks the light path again with a finer reference step. Offset probes at 0.01 and 0.1 map pixel measure how much of the source sky fits inside that pixel.
* The lantern sweep saves all 101 launch angles per lamp at the crossing, as well as 21 station observations. The trial reference independently integrates an eye in proper time, finds the observing platform and solves the two-clock observations with DOP853. For each launch it starts with the exact null generator and continues the independent solutions to ±5° in steps of 0.1°. It writes the worst errors to `trial-reference.json`.
* The mixed launch check takes the control positions measured by the layout run above. It tries all 2,187 ways to set each of the seven launches to −5°, 0° or +5°, solving for the light every five seconds from 06:30 to 07:30. It projects the centres into each layout and checks their clearance from the controls and the screen edges. The layout file rounds edges to the nearest CSS pixel. The check allows two pixels for this uncertainty. These are geometric tests. The full screenshots are from the separate layout run.
* The experiment sweep uses the shipped controls to record launch offsets, predicted and flown lifetimes and camera motion. It solves 180 retarded station images again at a smaller step. The unit tests also check every 1/60 s during the fixed lens interval on three screen shapes with both guides and both turn settings.
* The ring check isolates the fourth and fifth equatorial crossings on the GPU at radii 24 and 8. A separate double-precision Cartesian integration uses steps of 0.00125 times the local radius. It checks every detected centre, every fifth-image hit at all eight offsets, and up to 18 fourth-image hits per offset in each view. For the fifth image it also halves the reference step to check convergence. A double-precision search of the detector traces additional rays with |Pmin| below 0.00045 E² to catch hits the GPU could miss. This band does not cover the whole sky.
* The separate spin sweep repeats the centre checks at spins 0, 0.5, 0.9 and 0.95. At 0.99 it includes all eight subpixel offsets at two observer radii. It saves `ring-spins.json` separately, so it can run alongside the full detector comparison in `rings.json`.
* The rotated sweep changes the camera direction and roll at two observer radii. It checks two HD views and two odd-sized canvases, with both native and reduced tracing grids. It writes `ring-rotated.json`.
* The ring test rejects missing events, non-finite output, or hits outside the refinement mask. Within each nonempty sample set, the median relative position and frequency errors must each be under 0.01%, and the worst position error under 0.1%. It also repeats the 72 detector positions from `test/ring-baseline.json` and requires at least a twentyfold reduction in the worst position error in each group.
* The underside test measures display luma in the gas at four camera angles. It selects pixels by the first crossing at approximately 3.12 < r < 16 on the trace grid. It checks repeat frames, the next 24 frames at 60 Hz, 24 camera steps of 0.008°, Lite and bloom off. The stills require a median above 28/255 and a tenth-to-ninetieth percentile spread above 45/255. Fewer than 0.5% of the selected pixels may reach 250/255 in any frame.
* The image check selects **Disk underside** and **Fifth image** from Chapters, copies and reopens each link, and repeats the check in a 390 × 844 touch viewport with Lite selected. It reads the normal five-crossing frame first, then caps a diagnostic at four using the same eye and gas. At both sizes over 100 pixels must change by more than 18/255 in mean absolute RGB. The change must cross the middle row. The test also checks Auto across three mobile viewports, including landscape, where at least 51 pixels must change. For a live deployment use `node tools/image-check.mjs production-images https://jez237.com/demos/event-horizon/`.
* The fifth-image pan follows the same line in a 160 × 160 centre crop. It moves the camera from −2 to +2 projected pixels in steps of 1/8 pixel. For each of the 33 frames, the test subtracts the four-crossing diagnostic and computes the brightness-weighted location of the difference on each row. The mean position should move opposite the pan. The test requires a signal over 18/255 on every row, a position residual under 0.1 pixels and a total signal range under 8% of the minimum. It runs at HD and at 390 × 844 in the paused Lite lab view.
* The sky check compares the time assigned to each distant source against extrapolations at three increasing cutoffs. The caps test verifies positions, powers and spectral classes around both poles and compares the two chart choices over the same overlap at three angular pixel widths.
* Continuity reads back 25 frames at each of three headings. The mass test hashes full images. True Light compares floating-point ray attachments, local source positions and lens angles at eight views.
* The input checks use the real player, simulated touch events and a standard gamepad fixture. The visibility check opens a second tab using an isolated profile and an inherited pipe. It checks that the hidden film's clock stands still and then resumes. The film tests warm up for 15 frames at each view and measure 150 more. The experiment frame test warms up for 20, then measures 150 with the controls visible for two split-screen views, all seven launches edited, and maximum outward thrust.
* Trial checks cover mouse, keyboard and emulated touch, both clock views, power cutoff, restart, modifying two launches, copying a link, resetting all seven and returning to a paused view. The layout run saves ten UI states at every supplied size. To profile first-load shader compilation on a fresh profile, use `node tools/startup.mjs tide`. Set STUDY_WIDTH to 390 or 1440 to capture the opening chart.
* To check an existing publication, supply its complete URL, including the trailing slash, as a second argument to `interact.mjs`, `trials.mjs` or `encounter-test.mjs`.

## Stills and the blind draw

```powershell
$env:EVIDENCE = $captureRoot
node tools/bookmarks.mjs film 3631370284
node tools/stills.mjs extra '{"ring":{"mode":"film","t":28},"station":{"mode":"film","t":689},"view":{"r":1.6,"view":[0,0,108,0]}}'
```

The optics revision repeats the second edition’s seed above and adds the two fixed chapter views as `underside.png` and `fifth.png`. For an additional comparison set, pass the relative path of another first-five.json as the third argument after the output folder and seed. The release includes the original directions from seed 4238950707 as prior-draw-1 through prior-draw-5. Omit the seed for a fresh blind draw. It is written to `film/first-five.json` before Chrome starts. An existing file is reused even after an interrupted capture. The views use independent uniform times on the 12-minute film and isotropic directions with a 66° vertical field. The tool retains all five. Each image in `film/views` has a matching record in `bookmarks.json` with camera pose, observation event, remaining time and beacon directions.

`node tools/contact.mjs film 41b3d2d0820f/views/skim.png 5d0edbb3b7e8/views/draw-3.png` builds the labelled sheets and lossless native-pixel crops. The reference frames come from the first release at 02:49 and the second edition at 10:10.58. The tool also accepts `previous-disk.png` and `previous-underside.png` in the film folder. The underside pair is optional. Run `image-check.mjs` first to include the four- and five-crossing comparison at six times the native pixel size. The general sheet utility takes a directory, panel width and column count, for example `node tools/sheet.mjs film/views 480 3`.

## Uninterrupted runs and the screen recording

Run separately to avoid competing for the GPU. These use the actual animation clock. The first three each take twelve minutes plus initial load. The third omits both recording and Windows counter sampling. The last runs for 62 seconds to provide one second of head and tail for accurate trimming.

```powershell
$env:EVIDENCE = $captureRoot
node tools/capture.mjs '{"name":"film/warm","mode":"film","warm":true,"record":true,"every":24,"audio":false}'
node tools/capture.mjs '{"name":"film/cold","mode":"film","audio":true}'
node tools/capture.mjs '{"name":"film/isolated","mode":"film","warm":true,"record":false,"audio":false}'
node tools/capture.mjs '{"name":"film/clip","mode":"film","warm":true,"clip":true,"record":true,"audio":true}'
node tools/mux.mjs film/clip
node tools/timing.mjs film warm cold isolated clip
```

To repeat the bloom-off review, use a new name and set `"glow":false` in the warm recording command. The screencast option records browser presentations. It does not slow the simulation to wait for frames. Audio is recorded from the same Web Audio graph. The clip follows a single continuous camera move. The observation event always follows the live clock. Muxing keeps the interval from 06:30 to 07:30 and samples the timestamped screen images at 60 Hz without optical flow or generated frames. Raw JPEGs, frame times, audio and playback markers remain in the named directory.

On Windows, run the following in a second terminal just after a capture writes `gpu.pid`, substituting its actual directory. This samples only the isolated browser's GPU process every two seconds. Run it once each for the warm and cold captures. The counter may require permission to read performance data.

```powershell
./tools/gpu-memory.ps1 -Folder ../../../evidence/film/warm
```

After the captures, point EVIDENCE back to the test output to measure the pulsar in the actual cold recording and write PERFORMANCE.md.

```powershell
$env:EVIDENCE = $filmDir
python tools/audio-check.py
node tools/playback-report.mjs
```

The timing report reads the optional memory CSV, the film clock at whole-second boundaries, every RAF interval and the actual drawing buffer size. A stall is a frame over 50.1 ms. A second threshold counts those over 100.1 ms. GPU process memory includes the compositor and driver allocations. JavaScript heap and GPU process values are separate. Load measures navigation to a fully prepared player on the local server.
