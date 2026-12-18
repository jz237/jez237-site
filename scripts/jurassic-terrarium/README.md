# Jurassic Terrarium

Work in `scripts/jurassic-terrarium`. The public files live in `demos/jurassic-terrarium`. The site loads the generated page and module directly.

## Rebuild

```sh
npm ci
npm run runtime
npm run page
node tools/check-field.mjs
node tools/check-life.mjs --channel chrome
node tools/check-life.mjs --channel chrome --phone
```

Build the runtime before the page. The page embeds a versioned reference to `dinos.js`. The runtime shares Three.js with Weatherglass. The page builder reads `demos/weatherglass/index.html`, checks its patch locations, and generates the two workers. Keep the sources and generated output together in a release. The phone check uses browser emulation.

## Check a desktop visit

Open the demo over HTTP. Use `?seed=91` for comparisons and a fresh browser profile when testing a first visit. A stored family can change which animals are present.

- In Glass case, look for animals on both sides of the stream. Watch for several minutes. Check movement to shade, the nest and both meadows. Feeding and threats can legitimately draw animals together.
- Enter the terrarium, scroll out slowly, then rotate past each corner. The foreground should stay below the camera. Check the waterline at the edge and the view back toward the waterfall.
- Use the field guide to track a walking animal and a flying animal. Try a close-up, hand feeding, then a manual camera move. Reopen the guide and close it with Escape.
- Use a private window for an accelerated hatch test with `?hatch=12`. The family normally persists in this browser.

## Sound

The bundled ElevenLabs sound effects play through Web Audio. The public page needs no credentials or generation service. Filenames in `audio/` are versioned. `runtime/recordings.js` maps each cue to start and duration in milliseconds in its decoded MP3. Keep a short silent guard around each one-shot effect. The canopy file contains two loops. Include a little extra material from the opposite end on each side of each loop before encoding. Check both decoded boundaries after changing the recording or its cue points.

- `voice.js` handles distance, stereo direction, per-animal pitch, alternative takes and limits on overlapping sounds. Long calls follow the head. Footsteps use the actual contact, terrain and current camera.
- `sound-library.js` loads each recording once needed. The stream, calls and movement load after audio starts, with the daytime canopy or night marsh as needed. Weather recordings load on demand. Failed requests retry with a delay.
- `ambience.js` fades between habitats and replaces synthetic layers after their recordings decode. The steady forest and moving leaves share one buffer. The wind field at six groves controls the leaf volume, stereo position and playback speed. `storm.js` combines a lightning strike's events into one delayed roll.
- `levels.js` stores mixer values locally. On desktop, open Sound mix beside the speaker. Click the speaker beside Footsteps and reload. Check that feeding, calls and weather still work, then restore the previous level with a second click. Reset restores the default balance. The main speaker controls and remembers mute independently. Use `?mute=1` for a silent start.

The desktop life test runs `tools/check-sound.mjs`. It decodes all seven recordings and checks seams, footstep limits, stereo positioning, listener distance, storm timing and mute. Listen through an ordinary session too. A distant step should stay silent even when many animals are moving.
