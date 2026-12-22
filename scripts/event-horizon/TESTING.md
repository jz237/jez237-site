# Capturing and checking Event Horizon

Run these commands in `scripts/event-horizon` after `npm ci` and `npm run build`. The browser tools use Playwright Core with installed Chrome and real hardware acceleration. Set BROWSER to another installed Playwright channel if needed. The visibility test is specific to Chrome and accepts an optional CHROME_PATH. Python checks use Python 3.12, NumPy and SciPy. The recording tool uses FFmpeg and FFprobe on PATH.

Each browser gets a new profile. The test server binds only to 127.0.0.1. Browser inspection hooks are opt-in with `?inspect=1`. Only the test harness invokes the capture APIs.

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
python tools/reference.py
node tools/interpolation.mjs
node tools/ray-test.mjs 2048
node tools/continuity.mjs 1920
node tools/report.mjs
node tools/interact.mjs controls
node tools/encounter-test.mjs giant
node tools/visibility.mjs
node tools/frames.mjs 1920
node tools/frames.mjs 3840
```

* The independent SciPy calculation integrates the observer in proper time. It uses a numerical gradient of the Hamiltonian and solves the seven retarded roots from slightly perturbed seeds. This preserves the image branch while independently computing where each ray comes from.
* The interpolation check compares the image used during playback with a fresh retarded solution at 101 instants. The report tool combines these outputs with the independent and GPU measurements in PHYSICS.md.
* The GPU test draws equal-solid-angle maps with the live HD tracing shader and separately integrates sampled directions using the double-precision Cartesian Hamiltonian. It compares escape classification, angular error, frequency and first disk events. Its extra one-pixel view points exactly behind the observer. At the brightest pixel of each map the test checks the light path again with a finer reference step. Offset probes at 0.01 and 0.1 map pixel measure how much of the source sky fits inside that pixel.
* Continuity reads back 25 frames at each of three headings. The mass test hashes full images. True Light compares floating-point ray attachments, local source positions and lens angles at eight views.
* The input checks use the real player, simulated touch events and a standard gamepad fixture. The visibility check opens a second tab using an isolated profile and an inherited pipe. It checks that the hidden film's clock stands still and then resumes. The frame tests warm up for 15 frames at each view and measure 150 more.
* To check an existing publication, supply its complete URL, including the trailing slash, as a second argument to `interact.mjs` or `encounter-test.mjs`.

## Stills and the blind draw

```powershell
$env:EVIDENCE = $captureRoot
node tools/bookmarks.mjs film 4238950707
node tools/stills.mjs extra '{"ring":{"mode":"film","t":28},"station":{"mode":"film","t":689},"view":{"r":1.6,"view":[0,0,108,0]}}'
```

Omit the seed for a fresh blind draw. It is written to `film/first-five.json` before Chrome starts. An existing file is reused even after an interrupted capture. The views use independent uniform times on the 12-minute film and isotropic directions with a 66° vertical field. The tool retains all five. Each image in `film/views` has a matching record in `bookmarks.json` with camera pose, observation event, remaining time and beacon directions.

`node tools/contact.mjs film cut1/f128.png` builds the labelled sheets and lossless native-pixel crops when the historical 02:08 screenshot from early build 58452bc65813 is available under the evidence root. The pre-release comparison frame is part of the local evidence. The rest of the contact frames are reproducible from the current source. The general sheet utility takes a directory, panel width and column count, for example `node tools/sheet.mjs film/views 480 3`.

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
