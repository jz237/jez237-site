# The Last Boring Slide

The public player lives under `demos/last-boring-slide/`. The site serves that directory as static files. Use a local HTTP server when developing. For a presentation without a server, generate a single HTML file outside the publishable tree.

```powershell
node scripts/last-boring-slide/standalone.mjs "D:/Projects/The Last Boring Slide.html"
```

The file embeds the player, fonts, chapter art, wall animations and instrumental music. It makes no network requests during playback. Opening an external reference or the lab link requires a connection. If WebGL 2 is unavailable, the player uses silent 24 fps chapter videos with the same live score and controls. A timed sequence of JPEG frames covers missing H.264 support. The optional answer is cleared on completion or restart. The pencil line stays in memory until restart or the tab closes.

## Editing

- `index.html` contains the original bundled Three.js renderer, transitions, scene definitions and procedural sounds. It connects the player to the scene update and render loop.
- `story.js` contains the chapter timings, captions, text descriptions, evidence and dynamic speaker notes. The 44 cues span 13 chapters and total 686 seconds (11 minutes 26 seconds). Links to the removed calendar lead to the domino demonstration. Old links to the last two Tuesday scenes still reach the bridge design and the landing. The optional response and closing choice are untimed. After a choice, the river, question, auditorium and silent title return run for about 57 seconds at the default motion setting.
- `player.js` and `player.css` handle the playback modes, controls, reduced motion, sharing, reading view and ending. Animation starts by default. Select Reduced motion on the opening screen or in Settings to use stills. Links can request this explicitly with `?motion=reduce`.
- `compatible.js` preserves the clock, drawing and choice on graphics failure. Use `?compat=1` to start with movies, `?compat=frames` for image sequences or `?transcript=1` for the text view. The two video angles for Futures remain synchronized. In Cinematic the divider reveals the boat, the rider and both versions of the bridge. Moving it by hand takes control for the rest of the viewing. Shared positions, Presenter, Explore and Reduced motion keep the divider under viewer control. Sustained slow rendering and WebGL context loss switch to the movies. The player checks frame counts and picture dimensions. If playback freezes or the decoder supplies a one-pixel placeholder, the chapter switches to its timed JPEG sequence. The full set contains 18 silent MP4 files and 112 JPEG sheets. User-adjusted scale and aiming diagrams are painted live on the 2D canvas.
- `river.js` holds a single line for the lesson and matches the drawing to the family in 2050. `landfall.js` draws the two possible routes, the crossing and the underline. `atmosphere.js` renders the city under glass and reads pointer movements over the stage for the gaze. No video or audio input is used.
- `scenery.js` and `worlds.js` create the extra 3D scenes and animated wall. They share the original WebGL renderer. On browsers supporting parallel shader compilation, each upcoming scene and its transition link in the background. The renderer and sound state are restored before yielding to the current frame.
- `echo.js` carries the printed slide into the origami fold, supplies the boat texture and refracts the scene through rain. `hands.js` draws the lesson and matches the hand movement across 2030 and 2050.
- `passage.js` paints the coffee stain on the original sheet, the folded hull and the copy under Mara’s mug. Eight fictional headlines repeat across 3,637 submerged boats. A single red brace travels from the agent’s schematic through welding and delivery to the bridge.
- `horizon.js` stages the flight through 2,208 rotating panels and uses a second render of the solar system for the reflection inside the eye. The paired sunset cameras share a road and axle positions. Only the riverbank view has a bench on the extension from Mara’s model.
- `auditorium.js` handles the final 16-second pullback. It reuses the watch from the handoff and places the viewer’s drawing on the desk. The 2D version uses the same camera path to project the drawing onto the silent footage.
- `wake.js` dissolves the rearranged or dispersing stars into two river scenes. The fleet uses three instanced meshes for 4,096 boats. The single boat has asymmetric folds. Both use the same river and the title slide on the hull.
- `effects.js` animates the slide fracture, the final domino from street level and the pointer. The pointer draws on a transparent layer and cannot interact with the real controls.
- `journey.js` follows the assembly line into orbit, the solar system, the Milky Way and a network inside the artificial mind. The eclipse completes just before the organ enters at 46 seconds. The head turns before the selection surrounds the player. Earth reuses two existing maps in `experiments/blueforest-globe/textures/`. The portable version embeds both.
- `music.js` handles instrumental playback, effects and silence. In Cinematic, the storm and the two scores timed to the picture crossfade back into sync after a slow frame. The published 101-second Tuesday score and 116-second Select all score include instrumental recordings from Sound. Tuesday has a 20-second cut to stay in sync with the shorter sequence at the drawing table and the bridge. The earlier local scoring scripts produce the shorter source tracks and would overwrite the current mixes. The keyboard storm and the two loops that follow the city divider are unchanged. All audio needed for playback is included in the build.

## Checks

The browser checks use Playwright with Chromium. You can set `LBS_CHROME` to an installed Chrome executable. Install or expose development dependencies outside the site's public files. Generate the portable file first.

```powershell
node scripts/last-boring-slide/check.cjs "D:/Projects/The Last Boring Slide.html"
node scripts/last-boring-slide/compatibility.cjs "D:/Projects/The Last Boring Slide.html"
```

To refresh the filmstrips, the renderer also needs Sharp. Pass one or more scene IDs after the output directory, or omit them for all eleven scenes.

```powershell
node scripts/last-boring-slide/reels.cjs "D:/Projects/The Last Boring Slide.html" "D:/Projects/.tmp/slide-strips" tuesday
```

Each strip holds 20 frames in five columns and four rows. Review the output, copy the desired WebP files to `demos/last-boring-slide/reel/` and rebuild the portable file. Keep that file out of the site. It exceeds the size limit for a single Pages asset.

## Chapter stills and cover

The same renderer can capture the 13 chapter thumbnails and gallery cover options. Set the desired cue and time in `posters.cjs`. Supply chapter IDs or `gallery` after the output path for a partial run.

```powershell
node scripts/last-boring-slide/posters.cjs "D:/Projects/The Last Boring Slide.html" "D:/Projects/.tmp/slide-pictures"
```

Review the stills, copy `thumb-*.jpg` to `demos/last-boring-slide/assets/` and rebuild the portable file. The 1280 by 720 gallery image is `cover-water.jpg`, copied to `demos/assets/last-boring-slide.jpg`.

## Refreshing the compatibility footage

For a smaller intermediate render source, set `LBS_RENDER_SOURCE=1` only while making the input HTML for the render scripts. This omits the compatibility media. Leave it unset for a distributable offline file.

After changing a camera, shader or timing, rebuild the affected silent clips from a portable build. The previous scene supplies the incoming transition, so check the next chapter too. Regenerate the moving wall before rendering the final two chapters. Run the following commands with FFmpeg and Playwright available, using empty review folders. Omit chapter IDs for a full render.

```powershell
node scripts/last-boring-slide/cinema.cjs "D:/Projects/The Last Boring Slide.html" "D:/Projects/.tmp/slide-movies" tuesday dominoes
node scripts/last-boring-slide/sheets.cjs "D:/Projects/.tmp/slide-movies" "D:/Projects/.tmp/slide-frames"
```

Review the results. Copy the MP4 files into `demos/last-boring-slide/cinema/` and the JPEG files into `demos/last-boring-slide/frames/`. Remove obsolete sheets for any shortened clip. The second angle for `futures` is `riverbank`. The extra closing shots are `skies`, `cancel`, `apply` and `theater`. Each sheet contains eight seconds at four frames per second in four columns and eight rows. Rebuild the portable file after replacing media and run both checks. The compatibility test disables WebGL, requests reduced motion at the OS level, verifies actual picture changes, simulates a stalled video decoder, checks the silent reveal and replay button, then repeats with video decoding disabled.
