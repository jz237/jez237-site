# Marble Madness: Six Living Dioramas

Source of `/games/2026-07-13/marble-madness/diorama/` since December 2026. It replaced the Diorama Workshop, whose
source is still in `scripts/marble-diorama/`; the published files of that version are in Git history. The older game at
`../legacy/` is separate and is not built from here.

```sh
npm ci
node build.mjs --dev && node serve.mjs   # work locally from dist/
node --test tests/*.test.mjs             # geometry, saves, dreams
node tools/play-autopilot.mjs            # every world with every marble, headless
node build.mjs                           # write the public files under games/
node tools/play-flow.mjs --site          # play those exact files in Chrome, scores stubbed
```

`CONTRACT.md` explains how the parts fit together: coordinates, the course language, the theme interface, events and
budgets. Read it before changing a course or a theme.

| Folder | What is there |
|---|---|
| `src/sim` | Physics (Rapier, fixed 120 Hz), course builder, creatures, autopilot. Runs in Node without a browser. |
| `src/courses` | The six courses. |
| `src/themes` | How each world looks. |
| `src/view` | Renderer, camera, marbles, effects. |
| `src/dream` | The Dream Machine: any word to a course. |
| `src/ui`, `src/meta`, `src/main.mjs` | Panels, saves, scores, replays and the game loop. |
| `src/audio`, `assets` | Sound engine and the ElevenLabs music, voice and effects (`assets/CREDITS.txt`). |

Things to know:

- `node build.mjs` keeps the physics binary in its own file, `rapier.wasm`. `tools/bundle.mjs` stops with an error if a
  Rapier upgrade changes how that binary is packed.
- three.js is pinned at 0.188.0. `src/main.mjs` uses a few private renderer fields to compile shaders side by side and
  to free memory; check them when upgrading.
- `?qa=1` turns score posting off and exposes `window.MM`. `?webgl` forces the WebGL 2 path, `?quality=0..3` the detail.
- Changing a course's shape makes saved ghosts for it invalid, which is handled, but shared scores stay.
- Files under `games/` are served by the `jez237-games` Worker. See the repository's `AGENTS.md` before releasing.
