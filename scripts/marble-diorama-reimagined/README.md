# Marble Madness: Seven Living Dioramas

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
| `src/courses` | The seven worlds, and the six classics in `classic/`. |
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
- Starting is staged. The page asks for the graphics device first and builds the first world while it waits. The lid opens as soon as
  everything the title shows is compiled; the rest (marbles, crystals, the far side of effects) is held back by `Stage.hold()` and
  finished behind the assembly by `finish()` in `src/main.mjs`, in slices of a few milliseconds. `race()` waits for `ready()`,
  so no fly-in and no clock runs before the last shader is there. If a late shader is refused, `plainly()` changes to WebGL 2.
  A richer detail level is tried only after the title has been idle for five seconds (`better()`).
  The slowest material of a first view may carry `userData.slow = 1` and is then asked for first.
- `src/view/noise.mjs` replaces three's MaterialX noise in the bundle with shorter code that gives the same numbers
  (`node tools/noise-check.mjs` compares them on both backends). Themes bake textures with `kit.bake()` and light with
  `kit.photograph()`, never with a renderer call of their own: the device may not be there yet.
- `node tools/load-check.mjs` times the start: lid, Play pressed at once, going from world to world. To compare two versions, build
  each with `node build.mjs --out <folder>` (`--src <folder>` for other sources) and pass `--dir a,b`; runs alternate between them.
  `performance.getEntriesByType('mark')` holds the steps under `?qa=1`.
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
- The cabinet has two shelves, `worlds` and `classics` (`src/meta/store.mjs`); `C`, gamepad X or the switch turns them. In
  `src/main.mjs` `items` is the shelf in front, its last item is always the Dream machine (`dreamAt`), and `find(id)` finds a
  course on either. Never count to six. The classics unlock nothing, and the marbles keep the thresholds they had with six worlds.
- What a release does not know, it drops when it saves. Records newer than the six worlds are therefore also kept under
  `mm-diorama-3:shelves`. `tests/live` holds that older release, frozen, and `tests/shelves.test.mjs` plays the two together.
  The best Journey and Campaign under the present rule are kept once more under `mm-diorama-3:tours`, for the release that did not know the rule.
- A signature on the board of a course carries the run (`src/meta/champions.mjs`, `src/ui/champions.mjs`; the service keeps it for the
  first ten rows, see `workers/game-scores/README.md`). Its ghost is raced like a run from a link, after the same checks; one that does not fit
  the course or the side of the glass only makes its row an ordinary one. Checked by `tests/champions.test.mjs` and
  `node tools/play-more.mjs champions,champphone`, both against the real service code in memory. A name is three letters, set as text.
  The service keeps runs only for the courses it knows: a new course must be added to `RUN_BOARDS` there and deployed first (a test compares the lists).
  A run that does not end at the finish, or comes home sooner than `soonest()` allows, is refused; a new course needs an honest gold time for that.
  The boards rank by points and a race is about seconds, so "champion beaten" is only said when both are better.
- The World ranking (`src/meta/ranking.mjs`, `src/ui/ranking.mjs`, board `marble-diorama-world`) adds up a player's best on the thirteen courses. Only runs
  that may stand on a course's own board count (`session.board`), so they are kept apart from the ordinary bests, under `mm-diorama-3:ranking`, which older releases
  never touch; bests from before count if they were signed. Nothing is sent but with a signature; a random secret in the browser keeps it to one row per player, and a post
  that fails is sent again with the next signature or, once, on the next visit. A new course changes the thirteen on both sides: deploy the service first, always.
  Checked by `tests/ranking.test.mjs` and `node tools/ranking-check.mjs`, with the real service code in memory.
- The graphics device may go away at any time, also under the lid. Whoever waits for shaders waits with `stage.gone` beside them, and
  `loadNow()` returns quietly when its stage is no longer the one in front. Checked by `node tools/play-more.mjs lamps`.
- Two falls in a row at one place bring a tip (`src/courses/tips.mjs`, one sentence per spot, never "left" or "right": in the looking glass they change places),
  three bring the offer to be shown (`src/ui/showing.mjs`, `Guide` in `src/sim/pilot.mjs`; H, gamepad X or a touch). Only alone in Play or a dream, never
  against a run that was sent or comes from a board. A run with help is a finish and nothing more: no board, record, medal, ghost or order.
  After changing a course: `SHOWING=all node --test tests/showing.test.mjs` (four minutes) and `node tools/people.mjs <course> --who novice --spots 6` for the tips.
  In the browser: `node tools/showing-check.mjs`.
- In a Journey or Campaign a saved second is paid for once, where it was saved; sixty at most are carried on. Scores from before that rule are on the older boards
  (`src/meta/scores.mjs`), and a saved best without `rule: 2` is dropped while its finishes stay. Change the rule again and both need a new name.
- When the browser has no room left, the record comes first: `Store.put()` gives up ghosts one by one, those from behind the glass before the others. If nothing at
  all can be written no ghost is touched, `store.unkept` is true, and the certificate and Settings say so (`UNKEPT`).
- `NUMBERS` in `src/meta/challenge.mjs` are the course numbers inside run links: only add at the end, sixteen at most.
- Changing a course's shape makes saved ghosts for it invalid, which is handled, but shared scores stay.
- Files under `games/` are served by the `jez237-games` Worker. See the repository's `AGENTS.md` before releasing.
