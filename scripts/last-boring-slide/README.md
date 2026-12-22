# The Last Boring Slide

The public player lives under `demos/last-boring-slide/`. The site serves that directory as static files. Use a local HTTP server when developing. For a presentation without a server, generate a single HTML file outside the publishable tree.

```powershell
node scripts/last-boring-slide/standalone.mjs "D:/Projects/The Last Boring Slide.html"
```

The file embeds the player, fonts, chapter art, wall animations and instrumental music. It makes no network requests during playback. Opening an external reference or the lab link requires a connection. If WebGL 2 is unavailable, the player offers a readable transcript. The optional final answer is held in the text box and cleared on completion or restart.

## Editing

- `index.html` contains the original bundled Three.js renderer, transitions, scene definitions and procedural sounds. It connects the player to the scene update and render loop.
- `story.js` contains the chapter timings, captions, text descriptions, evidence and dynamic speaker notes. The 49 cue lengths sum to 652 seconds. The final question waits for the viewer.
- `player.js` and `player.css` handle the playback modes, controls, reduced motion, sharing, reading view and ending.
- `scenery.js` and `worlds.js` create the extra 3D scenes and animated wall. They share the original WebGL renderer.
- `music.js` handles instrumental playback, ambience and musical cues. Run `python scripts/last-boring-slide/tuesday.py` with NumPy and FFmpeg available to regenerate the Tuesday recording locally. All other required recordings are already in the repository.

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
