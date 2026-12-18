# Make a viewing copy

These optional tools turn the live 3D scene into a stereo, chaptered MP4 for a screen without WebGL. The browser player does its own rendering. It never loads this movie.

Use the project root as the working directory. The examples use a Bash shell. You need Node.js 22 or newer, Google Chrome with hardware acceleration, FFmpeg with libx264, AAC and libmp3lame, and ffprobe. Set `CHROME` if your executable is outside `/usr/bin/google-chrome`. Allow several gigabytes of temporary space. Output files under `qa/` are reused on the next export.

## Prepare the build and stereo track

```sh
npm ci
npm run build
node qa/scan.mjs '{"step":0.125}'
node qa/audio.mjs '{"path":"qa/path.json","exportMix":true,"cases":[{"name":"mix","length":1800}]}'
node qa/capture.mjs
node qa/listening.mjs
```

The scan records the camera path. The audio pass samples the same buses used in the player and writes `qa/audio/mix.wav`. The listening script measures loudness, writes a separate MP3 and puts the chapter cues and gain in `qa/audio/mp3.json`. The capture step supplies the cover photograph. If you already have the photographs from the download, you can skip that step and use `node qa/listening.mjs '{"cover":"Captures/09-the-gallery.jpg"}'` instead.

## Render and assemble

```sh
node export/render.mjs
node export/finish.mjs
```

The first command steps the browser’s animation clock through all 108,000 frames at 60 frames per second of film time. Rendering speed depends on the computer. The default uses a 3840 × 2160 canvas, reduces it to 1920 × 1080, and streams frames to the encoder. It writes numbered ten-second segments, representative frames and `stats.json` under `qa/video/`. The second command checks their length and resolution, joins them, adds the mix from the WAV, then verifies the chapter times, audio level and all video timestamps.

The finished movie is `qa/video/film.mp4`. For a quick test with the same prepared audio, run these two commands instead. They place a ten-second preview in its own directory.

```sh
node export/render.mjs '{"duration":10,"dir":"qa/trial"}'
node export/finish.mjs '{"dir":"qa/trial"}'
```

To preview another section, include the start time in seconds in the first command. For example, `node export/render.mjs '{"start":12,"duration":20,"dir":"qa/water"}'` and `node export/finish.mjs '{"dir":"qa/water"}'` make a short film of the moving waterline. The matching passage of the stereo mix and its chapter names are selected automatically.

For less demanding graphics hardware, pass `'{"scale":1}'` to the renderer. This draws at 1920 × 1080 directly. A duration under 1,800 seconds must be a multiple of ten. Short tests produce `preview.mp4`. Chapter metadata and the short end fade belong to the exported copies. The interactive aquarium continues at the end.

## Render the short cut

The example above uses the full film. To render the ten-minute version, use a separate path, stereo file and video directory. Both cuts use the same player.

```sh
node qa/scan.mjs '{"url":"?still&cut=short","out":"path-10","step":0.125}'
node qa/audio.mjs '{"dir":"qa/audio-10","short":true,"path":"qa/path-10.json","exportMix":true,"cases":[{"name":"mix","length":600}]}'
node qa/capture.mjs
node qa/listening.mjs '{"dir":"qa/audio-10","short":true}'
node export/render.mjs '{"dir":"qa/video-10","short":true}'
node export/finish.mjs '{"dir":"qa/video-10","sound":"qa/audio-10"}'
```
