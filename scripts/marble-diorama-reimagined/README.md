# Marble Madness: Six Living Dioramas

Source of `/games/2026-07-13/marble-madness/diorama/` since December 2026. It replaced the Diorama Workshop, whose
source is still in `scripts/marble-diorama/` and now builds to `../original/`. That folder holds its last published files
unchanged but for its footer link to the prototype, and is where "The older game" links. `../legacy/` is the July 2026 prototype; do not link to it as the old version.

```sh
npm ci
node build.mjs --dev && node serve.mjs   # work locally from dist/
node --test tests/*.test.mjs             # geometry, saves, dreams
node tools/play-autopilot.mjs            # every world with every marble, headless
node tools/people.mjs all --n 40         # simulated players of four levels: who gets home, where they fall and lose time
node tools/camera-check.mjs              # what the camera shows on every road, on a wide screen and a phone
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
| `src/themes/living` | One living thing for every world (tin mice, clockwork birds, a whale, a paper dragon, balloons, glass rays) and its own celebration at the finish. Dreams borrow them too. Checked by `node tools/play-more.mjs alive`. |
| `src/view` | Renderer, camera, marbles, effects. |
| `src/dream` | The Dream Machine: any word to a course. |
| `src/workshop`, `src/ui/workshop.mjs` | The workshop: courses built by hand from the Dream Machine's pieces, links (`?made=`), the shelf. |
| `src/ui`, `src/meta`, `src/main.mjs` | Panels, saves, scores, replays and the game loop. |
| `src/audio`, `assets` | Sound engine and the ElevenLabs music, voice and effects (`assets/CREDITS.txt`). |

Things to know:

- `node build.mjs` keeps the physics binary in its own file, `rapier.wasm`. `tools/bundle.mjs` stops with an error if a
  Rapier upgrade changes how that binary is packed.
- three.js is pinned at 0.188.0. `src/main.mjs` uses a few private renderer fields to compile shaders side by side and
  to free memory; check them when upgrading.
- Workshop links name each piece, world and light by one letter (`src/workshop/pieces.mjs`). Never change a letter, only add. After
  touching a piece or the layout search, run `node tools/workshop-check.mjs --n 1000` and `--set pairs`.
- `?qa=1` turns score posting off and exposes `window.MM`. `?webgl` forces the WebGL 2 path, `?quality=0..3` the detail.
- The celebration goes on behind the certificate for `PARTY` seconds (`linger()` in `src/main.mjs`, camera mode `party`), then
  `curtain()` starts the replay. Nothing waits for it: a press, Again, Replay or Photograph works at any moment.
- The looking glass (`src/view/mirror.mjs`) turns the finished picture with CSS; the race itself is never mirrored. Anything
  new that reads or places something by screen x, or saves the canvas, must go through `side.x` or `glass.picture()`.
  Its records and boards are those of `<world>-mirror` and unlock nothing.
- "Send this run" (`src/meta/challenge.mjs`, `src/ui/sent.mjs`) puts a ghost in the address after `#run=`. A changed course
  refuses older links politely; raise `VERSION` if the packing changes.
- Changing a course's shape makes saved ghosts for it invalid, which is handled, but shared scores stay.
- Files under `games/` are served by the `jez237-games` Worker. See the repository's `AGENTS.md` before releasing.
