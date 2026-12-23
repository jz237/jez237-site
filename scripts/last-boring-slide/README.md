# The Last Boring Slide

The public player lives under `demos/last-boring-slide/`. The site serves that directory as static files. Use a local HTTP server when developing. For a presentation without a server, generate a single HTML file outside the publishable tree.

```powershell
node scripts/last-boring-slide/standalone.mjs "D:/Projects/The Last Boring Slide.html"
```

The file embeds the player, fonts, chapter art, wall animations and instrumental music. It makes no network requests during playback. Opening an external reference or the lab link requires a connection. If WebGL 2 is unavailable, the player offers a readable transcript. The optional final answer is held in the text box and cleared on completion or restart.

## Editing

- `index.html` contains the original bundled Three.js renderer, transitions, scene definitions and procedural sounds. It connects the player to the scene update and render loop.
- `story.js` contains the chapter timings, captions, text descriptions, evidence and dynamic speaker notes. The 50 cues total 735 seconds (12 minutes 15 seconds). The optional response and closing choice are untimed. After a choice, the river, question and silent title return run for about 30 seconds at the default motion setting.
- `player.js` and `player.css` handle the playback modes, controls, reduced motion, sharing, reading view and ending.
- `scenery.js` and `worlds.js` create the extra 3D scenes and animated wall. They share the original WebGL renderer. On browsers supporting parallel shader compilation, each upcoming scene and its transition link in the background. The renderer and sound state are restored before yielding to the current frame.
- `echo.js` carries the printed slide into the origami fold, supplies the boat texture and refracts the scene through rain. `hands.js` draws the lesson and matches the hand movement across 2030 and 2050.
- `wake.js` dissolves the rearranged or dispersing stars into two river scenes. The fleet uses three instanced meshes for 4,096 boats. The single boat has asymmetric folds. Both use the same river and the title slide on the hull.
- `effects.js` animates the slide fracture, the final domino from street level and the pointer. The pointer draws on a transparent layer and cannot interact with the real controls.
- `journey.js` follows the assembly line into orbit, the solar system, the Milky Way and a network inside the artificial mind. The eclipse completes just before the organ enters at 46 seconds. The head turns before the selection surrounds the player. Earth reuses two existing maps in `experiments/blueforest-globe/textures/`. The portable version embeds both.
- `music.js` handles instrumental playback, ambience, effects and silence. In Cinematic, the storm and the two scores timed to the picture crossfade back into sync if a slow frame leaves the audio clock ahead. Run `python scripts/last-boring-slide/tuesday.py` to regenerate the Tuesday recording, or `python scripts/last-boring-slide/orchestra.py` to render the two orchestral pieces. `python scripts/last-boring-slide/weather.py` renders 30,000 key clicks that turn into rain across the transition into the kitchen. These local renderers use NumPy, SciPy and FFmpeg. All required recordings are already in the repository.

## Checks

The browser checks use Playwright with Chromium. You can set `LBS_CHROME` to an installed Chrome executable. Install or expose development dependencies outside the site's public files. Generate the portable file first.

```powershell
node scripts/last-boring-slide/check.cjs "D:/Projects/The Last Boring Slide.html"
```

To refresh the filmstrips, the renderer also needs Sharp. Pass one or more scene IDs after the output directory, or omit them for all twelve scenes.

```powershell
node scripts/last-boring-slide/reels.cjs "D:/Projects/The Last Boring Slide.html" "D:/Projects/.tmp/slide-strips" tuesday
```

Each strip holds 20 frames in five columns and four rows. Review the output, copy the desired WebP files to `demos/last-boring-slide/reel/` and rebuild the portable file. Keep that file out of the site. It exceeds the size limit for a single Pages asset.
