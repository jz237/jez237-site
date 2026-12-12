# Replaying the browser checks

From the project root, run `npm ci` and `npm run build`. Install Chrome locally. If the executable is not `/usr/bin/google-chrome`, set the `CHROME` environment variable to its location. The scripts use Playwright with fresh, headless browser contexts. Hardware results will depend on the graphics driver and how the browser is launched. Read the detected renderer in the run output.

- `node qa/verify.mjs` opens the standalone build at desktop and emulated touch sizes, plays and pauses, changes chapters and lighting, tests the camera, checks screenshot export and tests the ending.
- `node qa/journey.mjs` starts an uninterrupted ten-minute movie. It never seeks or changes playback speed. The log under `qa/run/` includes per-frame intervals, camera checks and periodic measurements of JavaScript memory, WebGL resource counts and sound levels. An optional JSON argument such as `'{"times":[4,20,84,189,273,349,421,490,523,577,595]}'` saves frames during playback. Capture can affect frame pacing.
- `node qa/audio.mjs` renders stereo samples through the app’s Web Audio graph in an OfflineAudioContext. It checks the mix, isolated score, inside and outside ambience, mute, navigation changes and free playback. These are numerical tests. They do not evaluate the subjective listening experience.

Phone-sized tests use Chrome’s device emulation. They do not measure the performance of physical phones. No publishing, sign-in, external audio services or API keys are used.
