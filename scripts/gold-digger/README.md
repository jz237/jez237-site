# Gold Digger — scripts

Game: `games/2026-11-07/gold-digger/` (three.js, plain ES modules, every local import `?v=N`, bumped together).

| script | what it does |
| --- | --- |
| `_game.mjs` | loads the game's modules in Node at the page's `?v=` (shared instances) + `playLevel()` helper |
| `ramp_check.mjs [trials] [diff] [depths]` | human-like autopilot (0.35 s reactions) plays each depth L1→guardian with typical gear; clear % per depth vs the 95/80/60/40/25 target, where runs end, hits per level, causes of death |
| `replay_check.mjs [runs]` | records autopilot runs, replays clips around deaths/random ticks, compares the world exactly |
| `autopilot_check.mjs [minutes]` | demo autopilot plays the whole campaign like AI PLAYTHROUGH (store buys, retries) |
| `console_check.mjs [baseUrl]` | headless Edge: `?test=1` self-test, frames of every depth/guardian, phone layouts, demo, playthrough→store→depth 2, game over initials, shader programs flat, no console errors, no score POSTs (`ONLY=test,frames,demo,playthrough,title`) |
| `float_check.mjs [baseUrl]` | headless Edge, every level at high (sculpted) + medium (phone) quality: every prop's feet (rock pieces, drips, living growth, settled props' contact points via `globalThis.__gdAudit`) within 3 cm of the DRAWN rock, kickables on the floor, the exact surface query agrees with a THREE raycast, the digger's soles on the floor |
| `dig_check.mjs [baseUrl]` | the physical cave: in the sim five blows open plain rock, bedrock only clinks, a beetle whose floor goes drops; in headless Edge (high + medium) blows dent the drawn rock and the dents go with the cell, rubble and knocked lane props come to rest ON the drawn floor within 5 s, blasting the rock under a prop drops it onto the floor below, nothing leaves the world, no new shader programs, no page errors |
| `gen_audio.py` / `process_audio.py` | ElevenLabs SFX/music/voice → `audio/`, `music/`, `voice/` (key read from the Windows user env, never printed) |

Serve the repo root without caching (the browser otherwise keeps old `?v=` modules), e.g. a tiny no-store `http.server`
on port 8795, then `node scripts/gold-digger/console_check.mjs`.

Test hooks: `window.__gd` (`tick(n, dt, draw)`, `startCampaign(depth, {level, auto, seed})`, `W`, `G`, `R`).
`?fixed` stops the real-time loop (drive it with `tick`), `?noscores`/`?test`/`?fixed`/webdriver never post scores.

## 2.0: things to do

- `js/content.js` is the data (contracts, critters, minerals, power-ups, supplies, daily twists); `js/things.js` is the sim side of every new cave object, deterministic and replay-safe like the rest of `sim.js`.
- `js/models2.js` and `js/thingviews.js` draw them (and the portraits in the menus); `js/hub.js` is every new panel: noticeboard, contracts, level report, supply cart, journal tabs, gold panning.
- `hub.js` injects its own CSS and DOM, so new scripts also run under an older cached `index.html` (the Worker serves scripts before Pages serves the page). Keep it that way.
- `render.js` `warmMats()` draws a speck of every shared material with the first level so nothing compiles a shader mid-level.
- Supplies and geode bets use the run's purse; the grubstake jar pays into the next expedition's purse only.
- `js/drips.js` (2.1) grows the big stalactites, stalagmites and the falling ones out of the drawn rock, in the rock material; they roll their own dice so other dressing never moves.
- AI playthrough (2.1): `run.watch` marks a watched run, `run.hands` that a person has taken over; `run.auto` stays set throughout, so nothing in it reaches scores, best times or the journal.

## 2.2: the big batch

- One file per attraction, sim side only, drawn elsewhere from its state: `hook.js` (grappling hook), `zip.js` (zip lines), `cups.js` (cup game), `winter.js`/`winterview.js` (Frozen Mine, Snow King), `dragon.js`/`hoardview.js` (Dragon's Hoard), `ghost.js` (Daily Dig ghost; dropped when `VERSION` changes, because levels do).
- The Dragon's Hoard is `mode: 'hoard'`. A scorched map from the store sets `run.map`; the next `loadLevel` is then a detour (`run.detour`), pays about a third, and returns to the level that was due.
- `loot.ex` marks gold that an attraction adds; it scores and spends as usual but is left out of the level's "gold found" count (`stats.goldGot`).
- The dog, the dragon and the hook's line are synthesised in `audio.js` (`voiceDog`, `voiceDragon`); there are no files for them.
- Difficulty lives in `RAMP` only, and a self-test insists that every threat rises from depth to depth. Judge the last depth on 120 trials, not 40: the clear rate moves by 7 points either way.
