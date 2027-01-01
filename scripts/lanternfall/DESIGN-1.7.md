# LANTERNFALL 1.7: faster, smoother, world scores and achievements

Two parts. Part I is speed and smoothness as built. Part II is the design of the world boards and the achievements, with what the building changed at its end.
Words: **measured** = somebody ran it (software drawing, four shared cores), **read** = follows from the code, **supposed** = nobody has seen it. No real graphics card, phone, Safari or fast screen was available, so nothing here is a promise in pictures a second.

# Part I. Speed and smoothness

The card is the limit; the main thread (median 1.6 to 3.1 ms) only makes hitches.

## The card (`render/`)
- **Single-level looks.** In Chrome, Edge and Firefox on Windows, ANGLE marks an `if` that holds a loop and a plain `texture()` as `[flatten]`: both sides are worked out for every pixel. All full-screen passes therefore read through `flat()` in `glsl.js`, which turns `texture` into `textureLod(..., 0.)`. Never use it for a texture that has smaller copies.
- **Jitter sign** in the TAA was wrong. Now `+uJit`: sharper and calmer, free.
- **Rock last.** Opaque order is cockpit, bodies, rock. The same picture, 19 to 65 % less in the G-buffer (measured in software; nothing to be won on phones and Apple chips).
- **History, bloom and output at canvas size.** The inner size may change without a visible jump. High is drawn whole up to 3.0 megapixels, never begins below .75 of a side.
- **Fireball** takes as many steps as it is deep. **Bounced light** runs by time, not by pictures.

## The pace (`core/steady.js`, `main.js`, `game/player.js`)
- `Beat`: a step is a whole number of screen beats, the rest is paid back in crumbs.
- The velocity is solved whole, so the ship is equally fast at every rate. World scores need that.
- `Steady` chooses sharpness, then quality, then beat. A fence on the card tells a slow card from a slow screen and from a slow page. Nothing is reallocated in a warden fight. It climbs only in free flight with nothing awake within 40 m.
- What has held for 30 s is remembered in `settings.steady` (card name, window size, day; dropped after 30 days, for another card or another window size). The card's name never leaves the device.
- Settings: Frame rate and Sharpness. Nobody else may set `gfx.dyn` or call `gfx.setQuality()`; use `G.steady.host.set(quality, dyn)`.
- `scripts/lanternfall/steady-sim.mjs` runs the governor on 25 made-up machines.

## The main thread
- Sight walk, wood tables, linings fitted while loading, no late shaders, small light boxes instead of the whole volume, `Sight.seen(place, r)` without garbage, pick-ups under five pixels not sent.
- A helper worker that is silent for 30 s is given up and its work done by the main one.
- `scripts/lanternfall/same-rock.mjs OLDER_COPY [hollows]` proves that sight and field equal those of an older version.

## Not done, and why
A start measurement (one wrong reading would keep a good machine blurred), a change of the slow motion (taste), part-filled targets (the history does it better).

# Part II. World scores and achievements

Final design, corrected by the judge (what was changed and why: section 8). Words: **measured** = I ran or read it, **supposed** = my judgement, not run. Line numbers are of 1.6.0. `S` = `G.save.settings`, `P` = `G.save.progress`, `D` = `G.director`. All paths are under `games/2026-12-27/lanternfall/` unless they begin with `/`.

Nothing new is invented on the wire: the service is `https://game-scores.jez237.workers.dev/scores/<board>`, the sender is `/shared/arcade-score-upload.mjs`, the tag comes from `localStorage.jez237_initials` and is offered back there (2.1). None of the three is changed. The host already stands in `/_headers` (measured), so no header changes.

What the service does (measured, `/workers/game-scores/index.mjs`): 50 rows a board, best first. **One row for every post**, not one for every player. POST takes `initials` (1 to 4 of A-Z 0-9), `score` (0 to 999999999), optional whole numbers `wave`, `level`, `phase` (up to 999999999 either way), `submissionId`. It answers `{ok, rank, total}`, rank -1 = not placed. Limits for one address: 8 posts a minute in all, 1 a minute for a board, 3 new boards a minute, 240 reads a minute.

**What nobody here can stop**: the service is open and takes any number from anybody who writes a request by hand (its own first lines say so). That is true of every game on the site. Everything in section 3 keeps honest players from sending an unfair number by accident or by a trick inside the game. It does not stop a forger, and we do not pretend it does.

---

## 1. Boards

### 1.1 Which

| Board id | Shown as | `score` | `level` | `wave` | `phase` |
|---|---|---|---|---|---|
| `lanternfall` | The whole moon (the main one, first tab) | sum of the pilot's best ranked score in each hollow | hollows in the sum, 1 to 15 | 0 | absent |
| `lanternfall-<hollow id>` (15: geode nave kiln rime heart orrery garden shatter stair firstbell almanac nightline covered table string) | the hollow's name | best ranked flight there, first or second verse | rank 0 Ember to 5 Daystar | HOW | seconds of the flight |
| `lanternfall-fathoms` | Fathoms | best ranked fall | the fathom in which it ended, or the last one passed when it was left | HOW | the seed |
| `lanternfall-night-<yyyymmdd>` | Tonight | best ranked score of that night | relights used | HOW | absent |
| `lanternfall-achievements` | Achievements | points, 0 to 1000 | how many | absent | absent |

HOW = `100 * verse + 10 * difficulty + pace` (difficulty 0 to 2, pace 0 to 2, verse 1 for a second verse).

**The main board ranks the whole moon**, not one flight. One flight would only ever rank the First Bell: the autopilot brings 125,000 to 169,000 from hollow X and 33,000 to 38,000 from hollow I (measured). A sum makes every hollow worth flying, rises a little with each better flight, and needs nobody to grind.

**A second verse stands on the same board as the first**, with a small "second verse" in its row. It is the same place with other guests, the player reads one list for each hollow, and thirty boards for so few players would be thirty empty rooms.

**Weapons and upgrades of one's own** are allowed on the hollow boards and in the Fathoms: they are the way through the campaign, everybody can get all of them, and there is no mode without them. The night lends the same to everybody and is the fair race.

**The night**: posted only if all of these hold. The night has a date (`!run.free`). It was flown with lent weapons (`!run.mine`). `run.known.length === HOSTS.length` (12), because the deal depends on the hollows one knows and only then is it the same for all. And its date is within one day of the **server's** UTC date, since the night goes by the player's own calendar and the world spans 26 hours. Not the date of the device: the night is dealt by that same clock, so the two would always agree. The server's date is the `Date` header of a `HEAD` request to our own page (5.2). A clock set ahead then gives practice and nothing on the board. Nights of the last week stay playable, as now, for oneself.

### 1.2 The number: one score, everywhere the same

The score of the tally, of "best", and of the board is the same number. Two things are added to how it is made.

**(a) What it was flown on.** As a flight comes home a line is added to the tally: `+25,991 for flying on Merciless`. Factor on what was earned in this flight, time bonus included:

| | Gentle | True | Merciless | | Unhurried | Steady | Swift |
|---|---|---|---|---|---|---|---|
| factor | 1 | 1.2 | 1.5 | | 1 | 1 | 1.1 |

They multiply (Merciless and Swift: 1.65). No factor is below 1 and nothing already written is touched, so **no score a player has is lowered**. A best from 1.6 is only a little easier to beat.

**Measured**: the game's autopilot, one flight each, version 1.6.0, final score as 1.6 counts it (no factor, no caps), Steady pace. One flight a cell: the chain makes single flights differ a lot, so read the direction, not the last digits.

| | Gentle | True | Merciless | x1.2 True | x1.5 Merciless |
|---|---|---|---|---|---|
| I Geode Mouth | 33,043 | 35,601 | 37,698 | 42,721 | 56,547 |
| III Kiln | 56,466 | 92,910 | 68,595 | 111,492 | 102,893 |
| V Unlit Heart | 50,736 | 59,425 | 51,982 (5 deaths) | 71,310 | 77,973 |
| VII Weeping Garden | 98,055 | | 103,642 (2 deaths) | | 155,463 |
| X First Bell | 125,115 | 153,118 | 168,784 (2 deaths) | 183,742 | 253,176 |
| Night Line | 73,481 | | 112,772 | | 169,158 |
| Open String | 32,999 | 47,062 | 42,489 and 40,454 | 56,474 | 63,734 |
| First fathom, seed 20261231 | 43,943 | 60,768 | 67,625 | 72,922 | 101,438 |

In all eight places Merciless already brings more than Gentle without any factor (1.02 to 1.54 times), although Gentle gives a larger time bonus (5,098 against 3,000 in hollow I), because there are more machines and longer chains. Five deaths in the Heart ate nearly all of that. With the factor Merciless is 1.5 to 2.3 times Gentle everywhere, True always ahead of Gentle too. So Gentle is never the better way, and somebody who flies Merciless and dies a few times still does not fall below. The one place where True beat Merciless even with the factor (Kiln) is a full chain on one flight and not on the other.

Second verses, True: 53,115 in I (35,601 in the first) and 105,409 in V (59,425). About one and a half to nearly two times as much. Seventh fathom flown alone (depth 6), True: 115,775 in that one fathom. Night of 31 December 2026, True: 133,580 after three of the four descents (my time limit cut the last one off, so there is no whole night in these numbers).

Why pace is worth so little: the clock, the machines and the bonus all run on the slowed time, so pace changes no number by itself (measured, the Heart on True: Unhurried 49,443 with six deaths, Steady 59,425, Swift 57,421: no direction in it). It only gives the hands more time. The player likes it slow, so the two slow paces cost nothing and Swift is a small thank you. *Supposed*: 1.1 is my judgement.

The easiest setting used counts. `G.board.how = {d, p}` is taken when the flight loads and lowered (never raised) each time the state becomes `play`. Changing difficulty in the pause menu is allowed as ever.

In the Fathoms and in a night the factor is laid on what each descent earned, not on the running total, so it never compounds and each fathom may be flown on another setting. A relight takes a tenth of everything, so it takes a tenth of the starting point `D.from` too, or the loss would be charged twice against the factor. The HOW shown is the lowest of all of them.

**(b) Endless sources run dry.** Everything that can be repeated for ever stops paying after a number that is about three times (or more) what any of my autopilot flights reached. A paid-out source still sounds, still feeds the lantern and still counts as a kill. Counters are for one flight (one fathom, one descent) and start again in `D.load`.

| Source | Why endless | Pays at most | Most seen in one flight (measured) |
|---|---|---|---|
| machines that came after the hollow was set out: patrols, machines called or hatched during a warden, a reliquary's children, **the motes of a missed signal** (`sites/shunt.js` `miss()`), **the Ragpicker's motes** (`kid`) | patrols come every 24 to 38 s, a warden calls for ever if nobody quiets it, a signal can be missed for ever (three motes each time), the Ragpicker fills up its swarm for ever | 90 of them | 31 (6 of the warden, 25 hatched). Most patrol machines: 20 |
| shards | dropped by those machines | 330 | 110 (all unlabelled together) |
| a shot that passes close (15 points, every .3 s) | stand in front of a gunner | 60 | 19 |
| `Slipped` and the higher steps of the same slip | the same | 130 | 41 |
| `Moonfall`, `A fallen star`, `Caught a star`, the swing round a moon | stars fall for ever | 12 each | 4 |
| `Carom` `Cracked` `Heart struck` `Off its thread` `Bare flame` `Cut` `Loose bell` `Seen in time` `Leader down` `Soft behind` `Wrong ear` `Bell broken` `Seed burst` `Great breath` `Undone` `Uprooted` `Unseen` `All of it back` `Garden withered` | struck again and again on one machine | 60 each | 18 |
| echo's right note (40), `True`, `False`, `Kept safe`, `Thread saved`, any other label | a trouble that can be failed and begun again | 24 each | 5 |

A relight (score x .9, combo 1) needs no cap: it only ever loses, and what comes back after it is under the same counters. A relight in the fall gives the full clock back, but the way home is then flown again from the start, so nothing is won by it (read in the code). Read and found to end by themselves: the winder (each machine comes back once, at a quarter), the musters of all sites, the captain's loud minute, a chime (once it sings it never sleeps again).

**Left open on purpose**: closing the page in the middle of a descent and flying it again is the same as starting a hollow again. A night's descent can be repeated that way without a relight being counted. The Fathoms on Gentle reward patience. The row says `Gentle` and the seed, that is enough.

Not capped, and why: the chain (x8) also multiplies the warden's 8,000 and each chime's 1,500. A pilot who carries a full chain into the last blow gets 64,000. That is skill and is the best trick in the game. *Supposed* fair.

### 1.3 Difficulty and pace: multiplier, not separate boards

Talonfall has three boards a mode, one for each difficulty. Here that would make 45 hollow boards. Because raw points already rise with difficulty (more machines, longer chains), a modest factor is enough to keep the order right and one list is kinder. The row still says how it was flown.

### 1.4 How often, and never more than three

One row for each post means that a busy player could fill all 50. So:

* Post only when the pilot's own ranked best has risen above what was last sent (`S.sent[board][0]`).
* `lanternfall` and `lanternfall-achievements` grow in small steps. They are posted only if nothing was sent yet, or the new number is at least 5 % higher, or it would climb past another tag in the list last read, or seven days have gone by since the last one.
* At most three posts in one `flush()`, one after another, in the order: campaign = the hollow, the whole moon, achievements. Fathoms = fathoms, achievements. Night = night, achievements. That is below every limit of the service. What does not fit waits for the next time.
* The list on the screen keeps the best row of each tag and drops the others. This is our own choice: Talonfall, Skyhold, Starling and Understorm show the raw rows, so one busy pilot can fill the first ten. The own row is always the own row: a stranger with the same tag and a higher score stays a second row beside it (5.2 `rows`).

---

## 2. What the player sees

### 2.1 The first time: one question, asked once

`S.world` is `''` (not asked), `'on'` or `'off'`. While it is `''` and a ranked score waits, the line under the big number is a gold button in place of the word "points": **Send it to the World** (tally, end of a fall, end of a night). It never opens anything by itself. It stands in the left column on purpose: a first mock with one more line in the list on the right and two more rows of figures pushed Leave out of the window at 1280x720, 640x360 and 568x320 (measured). The title shows a small dot on **World** (`.minor.news`) as long as the question is open.

It opens the screen `tag`:

```
World board
Up to four letters or digits, for all to see.

   [ _ _ _ _ ]

 > Send my scores        "This one, and each new best after it"
   Keep them here        "You can change your mind on the World page"
   Back
```

* One `<input type="text" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="done" class="tag" data-nav data-first>`, built like the seed field of the Fathoms, which already works on phones. `input` event: `value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)`. Prefilled from `S.tag`, else from `localStorage.jez237_initials` (cleaned the same way), else **empty**. Not `ACE`: that is the default of other games here, so half the list would be called ACE and share a row.
* **A tag of our own, `S.tag`.** 19 of the 20 other games on the site that use `jez237_initials` cut it to three letters and write three back (measured by grep, only Talonfall keeps four). Whoever plays Skyhold after us would find JAZZ turned into JAZ and lose their rows. So the tag is kept in our settings. Send also writes it to `jez237_initials` (in `try`), so the other games offer it. Rimstorm does the same with `rs.initials`.
* Changing it later: one line in the screen, `Rows already sent keep their old letters.` Nothing is sent again because of a new tag.
* **Keyboard**: type, Enter = Send. Tab, down arrow, Escape as everywhere.
* **Mouse and touch**: click or tap the field, then a line. The phone's own keyboard comes up. The lines stand under the field so that it does not cover the field.
* **Gamepad**: the field has `_turn(dy)` and `_adjust(dx)`. Up and down change the letter at the place (order A to Z, 0 to 9, empty), left and right move the place, A sends, B goes back. The place is shown by a bright bar under that letter (`i.tick.on`). `nav.js` `move()` gets one line before `_adjust`: `if (dy && c?._turn?.(dy)) return;`. `_turn` returns false unless `G.input.device === 'pad'`, so with keys the arrows still leave the field. A on a gamepad arrives as an untrusted click (`!e.isTrusted`): the handler sends then, and does nothing for a real click.
* Send with an empty field: `sound('empty')`, focus the field, nothing else.
* Send writes `S.tag`, `S.world = 'on'` and, in `try`, `jez237_initials`, goes back to the screen it came from and calls `flush()`. Keep writes `S.world = 'off'` and is never asked again. A wipe of the progress leaves both.

### 2.2 Afterwards: one line, no button

In the same place, `p.bigsub.world`, `role="status"`. Below it at most two more lines of the same kind, both in the left column: `p.bigsub.craft` `+38,279 for flying on Merciless, Swift` (only when it is above 0) and `p.bigsub.feats` `Achievements: Perfect Ear, Daystar and 2 more` (one line, cut with an ellipsis). When the window is lower than 480 px and there is a `.feats`, `.craft` stays away (`.t-left2:has(.feats) .craft{display:none}`).

Measured with a mock laid over the real tally (three vows, a side door, all lines at once): everything including Leave is inside the window at 1280x720 (left column ends at 655, right at 692), 390x844 and 640x360 (352 of 360). At 568x320 the right column with Leave fits (293), and the vows on the left have to be scrolled by about 25 px more than in 1.6. The World button is 19 px high in the mock: give it `padding:11px 0;margin:-11px 0` for the finger.

| State | Words |
|---|---|
| nothing to send, or `S.world` is `off` | `points` / `Your best yet. It was 40,114` as today |
| a new best before the question is answered | the button. `Your best yet` moves to the front of the `.craft` line |
| sending | `On its way to the World board` |
| placed | `World: 4th here, 7th overall` (the second half only if the moon went too), Fathoms `World: 12th in the Fathoms`, night `World: 3rd tonight` |
| the list is full and all fifty are higher | `Kept here. The first fifty are higher this time.` |
| a night that is not today's by the server's date | `This night is not today's. It stays here.` |
| no answer, no connection, or 429 | `Kept safe. It goes to the World board a little later.` |

"Your best yet" is said first and the World line takes its place when it has something to say.

* **The end of a fall** (`relight()` with `end`): the same line or button as `p.advice.world` under the head. It is posted here, or when the player leaves the Fathoms by any way (state `menu`). Not after each fathom.
* **The morning of a night** (`nightend`): in front of its `p.bigsub`: `World: 3rd tonight. Never once relit`. The button stands there in a line of its own.
* **The First Bell** has no tally, it goes up into the climb. Its score is written down as soon as her song begins, so leaving during it loses nothing. It is posted when `ending` stands with its choices (`choosing()`), or at the title. No line there. The World page tells.
* After closing the page in the middle: at the next start the title flushes what was not sent.

### 2.3 The shared box

What it is (measured): an `<aside>` put straight into `<body>`, no class, inline style: fixed, top right, z-index 2147483647, `#121b2b` with a blue border, 14px system-ui, up to 360px wide, a `span[role=status]` and buttons "Retry World upload" and "Dismiss". It goes by itself after 6 s when there is nothing to retry. It would lie over the figures of the tally and over the score in flight. Nothing else in the game is an `aside` directly in `body` (measured: the game's own stand inside `#ui`).

CSS only, at the end of `css/style.css`:

```css
/* the shared sender's own box (/shared/arcade-score-upload.mjs): in our clothes, in a corner, and never in flight */
body>aside{top:auto!important;right:max(16px,var(--sr))!important;bottom:max(14px,var(--sb))!important;max-width:min(330px,60vw)!important;padding:8px 14px!important;background:rgba(7,6,10,.86)!important;color:var(--ivory)!important;border:1px solid var(--hair2)!important;border-radius:3px!important;font:400 15px/1.3 var(--text)!important}
body>aside button{font:inherit;color:var(--gold);background:none;border:0;padding:6px 8px;min-height:32px;cursor:pointer}
html:not([data-state=menu]) body>aside,html[data-world] body>aside{display:none!important}
```

`data-world` stands on `<html>` while a screen with our own line is open (tally, end of a fall, nightend, world, tag). So in practice the box is seen only at the title, when something is still waiting.

**Sending again without the box's button**: the sender retries only on a click. `press(board)` calls `showPendingScore({game: board}, ENDPOINT)` and then clicks the first button of `body > aside` whose text begins with `Retry`. Used by the World page's own line and by the next `flush()`, at the earliest 65 s after the last try (counted with `performance.now()`, a clock set back must not stop it). If no such button is found it does nothing.

### 2.4 The World page

Screen `world`, class `screen sheet songbook worldpage`, so that `.bookhead`, `.chapters`, `.scroll`, `.under` and `_flip` (Q and E, bumpers) work without new layout.

```
World board                                  [ World | This device ]   (choice row)
The moon   Hollows   Fathoms   Tonight   Achievements
 1  JEZ   412,300   11 hollows                          <- .mine: gold, with the lantern's dot
 2  ACE   398,120   15 hollows
 ...
14  KIM   122,000   5 hollows                           <- own row below the tenth, after a thin line
---
Playing as JEZ                                          (item, opens `tag`)
Back
```

* Ten rows and the own one. All 50 are used to find the place.
* **Hollows**: a `choice('Hollow', [[id, name]...])` on top of the page, starting at the hollow last flown. Only hollows that are `opened()`. Row: tag, score, `Merciless, Swift, second verse` and `4:32`.
* **Fathoms**: row says `fathom 7`, and a row is a button: "Fall the same way" starts `fathoms(seed)` after asking once (`sure`).
* **Tonight**: the date in words, row `never relit` or `2 relights`. If `!tonight().all`: "Tonight is dealt from the hollows you know. It joins the World once you know twelve." Yesterday's list is one line further ("The night before"), as it can still be posted to.
* **Achievements**: points of 1,000 and how many, then the line "All of them" that opens the songbook there.
* **This device**: the moon = each hollow with its ranked best and the sum, and older bests from before 1.7 marked "before the World board" outside the sum. Hollows = first and second verse of the chosen one. Fathoms = deepest and best. Tonight = `G.night.days()`. Achievements = own points.
* States, each one sentence in `p.hint` inside the page, never a dialog: reading `Listening for the others`. Empty `Nobody has been here yet. The first light is yours to carry.` No connection `The World board cannot be heard from here. This device still knows your own.` with the item `Try again`. Not asked yet: the item `Send my scores to the World`. Switched off: `Your scores stay on this device.` with the same item.
* Read with `fetch(ENDPOINT + board, {cache: 'no-store'})` and an `AbortController` at 7 s, kept 60 s for each board. A row counts only if `/^[A-Z0-9]{1,4}$/` fits the tag and `score` is a whole number from 0 to 999999999. Everything goes in as text, never as HTML.
* Own row: made from `S.sent[board]`, never guessed from the letters alone (5.2 `rows`). So it is there even while the store is slow to show it, and a stranger with the same letters is never painted gold.

**In the title**: one more small line in `div.minors`, first of them: `World  Songbook  Settings  How to fly  Credits`. Measured with a mock of a full save (two extra lines, all of it open): one row at 640x360 (173 to 608 px of 640) and at 1280x720, still three rows with two items at 390x844. At 568x320 the five would wrap to a second row that ends at 319 of 320, so there `@media (max-width:600px) and (max-height:480px){.minors{column-gap:10px}}`: then one row, 157 to 536 px of 568, ending at 290.

---

## 3. What is never posted

`G.board.fair` is true at `level-start` and becomes false for the whole flight, and in Fathoms and nights for everything after it (`carry.spoilt = 1`), when any of these holds:

| | How it is known |
|---|---|
| demo, Watch, autopilot | `G.demo` (`opts.demo`) |
| tests | `G.test` (`?test`) |
| a driven browser | `navigator.webdriver` |
| parameters that change play | `?vox` (grain of the rock: what one bumps into and burns through) and `?pace` (goes round the setting). `Q = ['test','vox','pace']`, any of them, whatever its value |
| nobody could be hurt | `G.player.god` seen in `board.update()` while `G.mode !== 'climb'` (the climb sets it itself) |
| a jump ahead | `D.skipTo` calls `G.board.spoil()`, except where night.js uses it to go on from a door (`G.mode === 'night' && G.run.hall`) |
| the climb | has no score of its own |
| a night of one's own, with one's own weapons, not known to all, or of another day | 1.1 |

The first five also stop achievements (`G.board.odd`, 5.5), except `?test`, where they are given and never leave the browser.

Fine: `?q`, `?scale` (picture only), `?night` (opens a page), `?title` (only read in tests), and any unknown one such as `fbclid`. 1.6 reads no others (measured: grep of `params.get`, `Qs.get`, `Qs.has`).

A 1.6 best is never posted: nobody wrote down on what it was flown, and it knew no caps.

Points of achievements are posted under the same tests of the browser (not demo, test, webdriver, parameters) at the moment of posting. Counts that are read from the save (`P.best`, `P.runs`, pages) may have grown in a flight with `?vox` or `?pace`, as they do in 1.6. Accepted: nobody comes to that by accident.

**How testers prove it without the service.** No door is left open in the game for it. In Playwright:

```js
const ctx = await browser.newContext(); const sent = [], rows = {};
await ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());                 // first: nothing leaves the machine
await ctx.route('https://game-scores.jez237.workers.dev/scores/**', async r => {   // later routes win
  const b = new URL(r.request().url()).pathname.split('/').pop();
  if (r.request().method() === 'POST') { const d = r.request().postDataJSON(); sent.push([b, d]); (rows[b] ||= []).push(d); rows[b].sort((x, y) => y.score - x.score); return r.fulfill({ json: { ok: true, rank: rows[b].indexOf(d) + 1, total: rows[b].length }, headers: { 'access-control-allow-origin': '*' } }); }
  return r.fulfill({ json: rows[b] || [], headers: { 'access-control-allow-origin': '*' } }); });
await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));   // only in the tests that must post
```

The page is opened **without** `?test`, with `?q=low&scale=0.2`. An OPTIONS request is fulfilled with the CORS headers too. `G.events.emit('flown', {...})` with a made-up result reaches the whole way to the POST. The abort line stays in every test: if the second route is wrong, the test fails instead of posting.

In snapshots under `sroot/NAME` there is no `/shared` folder (measured), so the sender cannot be imported there. The import is dynamic and may fail, in which case the line says "Kept safe". For upload tests the lead adds `cp -r /home/user/jez237-site/shared sroot/NAME/shared` to `mysnap.sh`.

---

## 4. Achievements

Sixty six of them, exactly 1000 points. Names and sentences below are final player text.

**What they are beside vows and shards.** A vow is a promise for one hollow, made before going down, and pays ten shards once. Shards are money for the bench. Marks in the songbook count how much of everything one has seen. An achievement is about how something was done, is given at the moment it happens, pays no shards and gives no power. Its points only stand on the World board. The page says it in one line: `For the way you did it. They pay in nothing but points.`

**First light** (group `first`, 7, 40 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| heard | It Heard You | Wake a chime for the first time. | 5 | 1 |  |  | `chime-singing`, not while `G.run.hall` | any `P.best` |
| home | Out Again | Finish a hollow and fly out again with your light still burning. | 10 | 1 |  |  | `flown` with mode campaign | `Object.keys(P.best).length > 0` |
| slip | A Step Aside | Slip aside just as a shot reaches you, and take its light. | 5 | 1 |  |  | `graze` with `!e.near` | a kept vow whose key begins with `graze` |
| comet | Through, Not Round | Burn a way through solid rock with the Comet. | 5 | 1 |  |  | `comet-end` with `e.bored > 400` | none |
| daybreak | Let It All Go | Let Daybreak go, once enough light has gathered for it. | 5 | 1 |  |  | `daybreak` | none |
| bench | Something Kept | Buy one piece of work at the bench. | 5 | 1 |  |  | NEW `bench {id, level}` in `M.buy` (mods.js) | any `P.upgrades[k] > 0` |
| promise | A Promise | Finish a hollow and keep one of its three vows. | 5 | 1 |  |  | `vow` counts only when the flight comes home, so read on `flown`: `result.vows.some(v => v.state === "kept")` | any key in any `P.vows[h]` |

**The way down** (group `down`, 7, 145 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| five | Halfway Is Dark | Finish five of the ten hollows on the way down. | 10 | 5 |  |  | on `flown`: count of `G.main` with `P.best[id]` | same count |
| ten | All Ten | Finish all ten hollows on the way down. | 35 | 10 |  |  | same | same |
| doors | Every Door | Finish all five hollows that lie off the main way down. | 25 | 5 |  |  | on `flown`: count of `G.hollows` with `aside` and `P.best[id]` | same count |
| morning | Morning | Carry the light all the way up and see what comes after. | 10 | 1 | yes |  | `state` finale while `P.morning` | `P.morning` |
| rings | Every Ring on the Way Up | Take every ring on the climb. | 10 | 1 |  |  | `climb-done` with `rings > 0 && taken >= rings` | none |
| verse | The Second Time It Sings | Finish a hollow once more in its second verse. | 10 | 1 |  |  | `verse-kept` | any `P.verses[id].rank` |
| verses | Ten Second Verses | Finish the second verse of all ten hollows. | 45 | 10 |  |  | on `flown`: count of `P.verses[id].rank` | same count |

**One for every place** (group `places`, 15, 190 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| geode | Nothing Was Missing | Find the one place from which the broken picture is whole. | 10 | 1 |  | geode | `score` label `Nothing was missing` | none |
| nave | A Flame Under Water | Carry a living flame to the cold chime. | 10 | 1 |  | nave | `chime-singing` where `G.level.spec.id === "nave"` and `G.director.chimes[i].kind === "ember"` | `P.best.nave` |
| kiln | What the Roots Were Drinking | Burn out every heart-knot that feeds on the chime. | 10 | 1 |  | kiln | `chime-singing`, spec.id kiln, kind snarl | `P.best.kiln` |
| rime | Never Fell | See the pilgrim to its chime without a single fall. | 15 | 1 |  | rime | `score` label `Never fell` | none |
| heart | Carried Home | Catch a stolen voice and bring it back at your own shoulder. | 10 | 1 |  | heart | `score` label `Voice brought home` | none |
| orrery | Against the Clock | Make the great orrery run backwards. | 10 | 1 |  | orrery | `orrery` with `state === "back"` | none |
| garden | The Garden Breathes Out | Let a geyser throw you to the roof three times. | 10 | 3 |  | garden | `geyser` (it fires only when the ship is thrown) | none |
| shatter | Lightning Takes No Side | Let the storm break five machines. | 10 | 5 |  | shatter | `enemy-dead` with `kind === "storm"` | none |
| stair | It Let You Go First | Meet the one who went down before you, and part as friends. | 10 | 1 | yes |  | `warden-dead` while `G.wardens.current?.kind === "other"` | `P.best.stair` |
| firstbell | In Her Order | Answer the First Singer note for note. | 15 | 1 |  | firstbell | `score` label `In her order` | none |
| almanac | Every Leaf | Take all twenty four golden leaves on the ride home. | 20 | 24 |  | almanac | `ride-ring`: value is `e.n`, target 24 (best, not a sum) | none |
| nightline | Never Late | Stop the gold carriage under the gold arch at the first try, every time. | 10 | 1 |  | nightline | `score` label `Never late` | none |
| covered | Do Not Wake the House | Fly home through every room and wake nobody. | 20 | 1 |  | covered | `score` label `Quiet now` | none |
| table | Smaller Than You Were | Go into the small hollow that stands on the table. | 10 | 1 |  | table | `went-in` | none |
| string | Fourteen Answers | On the way home, touch all fourteen things that answer a wing. | 20 | 14 |  | string | `wing-touch`: value is `e.n`, target 14 (best) | none |

**Troubled chimes** (group `troubles`, 5, 70 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| ear | Perfect Ear | Give an echo its notes back without one mistake. | 15 | 1 |  | geode | `score` label `Perfect ear` | none |
| thread | Not One Thread Wasted | Draw a constellation without one wrong line. | 10 | 1 |  | firstbell | `score` label `Not one thread wasted` | none |
| asleep | It Never Woke | Take the bells from a sleeper and leave it dreaming. | 15 | 1 |  | orrery | `score` label `It never woke` | none |
| hands | One Pair of Hands | Ring both bells of a twin chime yourself, one right after the other. | 20 | 1 |  | stair | `score` label `One pair of hands` | none |
| ribbon | Never Let Go | Wind the maypole from beginning to end without letting go. | 10 | 1 |  | almanac | `score` label `Never let go` | none |

**Wardens** (group `wardens`, 3, 65 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| wardens | They May Rest | Quiet a warden twenty five times. | 10 | 25 |  |  | on `flown`: `P.runs` | `P.runs` |
| brief | A Short Goodbye | Quiet a warden within ninety seconds of its waking, at the first try. | 15 | 1 |  |  | first `warden-start` of the flight keeps `stats.time`, `warden-dead` compares. A relight does not start it again | none (the vow warden120 proves only two minutes) |
| whole | Not a Scratch | Quiet a warden without losing any hull, and without a relight on that flight. | 40 | 1 |  |  | `player-hit` with `amount > 0` while a warden is awake, or any `player-dead` in this flight, sets `hurt`. Only `load()` clears it. `warden-dead` reads it | none |

**Light and aim** (group `light`, 11, 170 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| between | Between the Notes | Slip through four shots at once. | 10 | 4 |  |  | `slip-many`: value is `e.n`, target 4 (best) | none |
| stroke | One Stroke | Silence five machines within half a second. | 10 | 5 |  |  | `enemy-dead`, `kind !== "self"`: the most kills inside any half second of `G.time`, a ring of the last 5 times, target 5 (best) | none |
| chain | A Chain of Eight | Bring your chain up to eight. | 15 | 8 |  |  | polled: `Math.floor(G.director.stats.best)`, target 8 (best) | none |
| kin | It Sang With You | Win machines over with the Kinsong and let them silence three others. | 15 | 3 |  | nightline | `enemy-dead` with `kind === "kin"` or `"kinsong"` (counts up) | none |
| moonfall | Moonfall | Fling a machine at a moon and let it break there. | 10 | 1 |  | firstbell | `score` label `Moonfall` | none |
| star | Caught Before It Landed | Catch a falling star in the air. | 10 | 1 |  | firstbell | `score` label `Caught a star` | none |
| parasol | Fair Weather | Open the Parasol just as a shot arrives. Do it ten times. | 10 | 10 |  | almanac | `parasol` with `clean` (counts up) | none |
| train | It Keeps to the Timetable | Let a train run over a machine. | 10 | 1 | yes |  | `enemy-dead` with `kind === "train"` | none |
| nature | Second Nature | Find out what else one of your weapons can be. | 10 | 1 |  |  | `temper` | any key of `P.tempers` |
| natures | All of Their Natures | Find the second nature of every weapon that has one. | 40 | 22 |  |  | `temper`: `G.tempers.ids.filter(G.tempers.has).length`, target 22 | same count |
| upgrades | Nothing Left to Mend | Buy every piece of work there is at the bench. | 30 | 36 |  |  | `bench`: sum of `P.upgrades`, target 36 | same sum |

**Mercy** (group `quiet`, 4, 50 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| moths | They Trust You | Hold still in a quiet place until a moth settles on your ship. Do it three times. | 10 | 3 |  |  | `moth` (counts up, one for each that settles). On a phone only one can sit at a time | none |
| rest | Sit a While | Come to a stop beside a well in the open country and sit there. | 5 | 1 |  | string | `rest` with `on` | none |
| softly | Hardly a Sound | Finish a hollow and silence no more than twelve machines. | 25 | 1 |  |  | `flown`, campaign, `result.stats.kills <= 12` | none |
| wisps | Nobody Left Behind | Finish a hollow with every one of its wisps. | 10 | 1 |  |  | `flown`, campaign, `wispsMax > 0 && wisps >= wispsMax` | vow `wisps` kept anywhere, or a Daystar |

**The sketchbook** (group `pages`, 3, 60 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| page | The First Page | Look at something great, in peace, for long enough to draw it. | 5 | 1 |  |  | `page` | any `P.pages` |
| pages | Half a Sketchbook | Draw seventy two pages. | 15 | 72 |  |  | `page`: count of listed `P.pages`, target 72 | same count |
| book | The Whole Sketchbook | Draw every page there is. | 40 | 144 |  |  | same, target `sketches.of()` (144 today) | same count |

**Nights** (group `nights`, 4, 75 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| night | Another Night | Bring a night to its morning. | 10 | 1 |  |  | `night-done` | `P.night.kept` |
| week | Seven Nights | Bring seven different nights of the calendar to their morning. | 15 | 7 |  |  | `night-done`: `Object.keys(P.night.days).length`, target 7 | same count |
| unlit | Never Once Relit | Fly all four descents of a night without a single relight. | 20 | 1 |  |  | `night-done` with `result.relights === 0 && result.lines.length === 4` | `P.night.days`: a night with 0 relights and a path of three doors |
| mornings | Eight Mornings | See the mornings of all eight guests. | 30 | 8 |  |  | `night-done`: `Object.keys(P.night.mornings).length`, target 8 | same count |

**Fathoms** (group `fathoms`, 3, 65 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| fathom3 | Below the Map | Pass the third fathom. | 10 | 3 |  |  | `flown`, mode fathoms: `P.fathom`, target 3 | `P.fathom` |
| fathom6 | Where the Line Runs Out | Pass the sixth fathom. | 15 | 6 |  |  | same, target 6 | `P.fathom` |
| fathom9 | Nobody Has Measured This | Pass the ninth fathom. | 40 | 9 |  |  | same, target 9 | `P.fathom` |

**Mastery** (group `stars`, 4, 70 points)

| id | Name | Sentence | Pts | Of | Hidden | At | Read from | Old save |
|---|---|---|---|---|---|---|---|---|
| daystar | Daystar | Earn the highest rank in a hollow. | 15 | 1 |  |  | `flown`, campaign, `result.rank === "Daystar"` | any `P.best` or `P.verses` with rank Daystar |
| merciless | They Woke Faster | Finish a hollow on Merciless. | 20 | 1 |  |  | `flown`, campaign, `result.how.d === 2` | none (1.6 did not write the difficulty down) |
| vows | A Pilot of Your Word | Keep thirty vows. | 20 | 30 |  |  | on `flown`: number of keys in all `P.vows[h]`, target 30 (45 exist) | same count |
| swift | Before the Dust Settled | Finish a hollow within three minutes. | 15 | 1 |  |  | `flown`, campaign, `stats.time < 180` | any `P.best[id].time < 180` |


Rules for all of them:
* Never in a demo (`G.demo`), and never in a flight that `G.board.odd` marks (`?vox`, `?pace`, a jump, nobody could be hurt). Any difficulty, any pace, any mode the event happens in, unless the row names a mode. Two ask for Merciless or a long chain, none gets harder to reach on Gentle.
* `best` = the highest value seen is kept. Otherwise a target counts up over all flights. Counts taken from the save are read again each time, so they cannot drift.
* A `campaign` flight includes the side doors, the open country and second verses. *Hardly a Sound* is not given for the Covered House or the Open String, where almost nobody comes to fight.
* *Not a Scratch* and *A Short Goodbye* cannot be had by dying: after a relight the warden wakes again and sends `warden-start` a second time (read in `D.retry`, and seen in an autopilot log: 64, dead at 126, again at 128). So only the first `warden-start` of a flight sets the clock, and any `player-dead` spoils *Not a Scratch* for this flight. Both are cleared in `load()` only. Each descent of a night and each fathom is its own flight.
* **At**: the hollow's name stands in small on the card, as `L.name`, once that hollow is `opened()`, else `Further down`. Without it a beginner reads "Carry a living flame to the cold chime" and does not know where. Most of these can be had elsewhere too (second verses, nights). The card says `First met in`, not `Only in`.
* *They Trust You* counts moths, not three at once: on a phone only one may sit on the ship (`moths.js` line 47), so three at once could never be reached there.
* `G.wardens.current.kind` and `G.director.chimes[i].kind` were checked in the code. `score` labels are exact strings from `sites/` and `twists/`. All labels in the table exist (measured by grep).
* All troubles stand where the table says: the kinds of all 75 chimes, ten hollows in both verses and the five others, were read from the running game (measured by the judge), none falls back to a plain chime. The twin is called `sundered` there.
* Reached by the autopilot already (measured, from the designer's run log): Nothing Was Missing, Perfect Ear, Not One Thread Wasted, Never Late, Never Fell, It Never Woke, Carried Home, a chain of 8. A warden fell in 62 to 187 s, in under 90 s in 12 of 28 flights, so *A Short Goodbye* is fair. The quickest flight was 145 s (hollow I, Gentle), the others 179 to 482 s, so *Before the Dust Settled* is for hollow I and a sure hand.
* Supposed, to be proven by a flight: *Not a Scratch*, *One Pair of Hands*, *Hardly a Sound* and *Nobody Has Measured This*. *One Pair of Hands*: both bells must be struck by the ship within 1.7 s (Gentle), 1.3 s (True) or 1.05 s (Merciless), each from no more than 38 m, and the bells hang about 108 m apart along the way (read in `sites/twin.js`). That leaves some 32 m to cross in that time, a boost or the Comet. Hard, and easiest on Gentle, which is allowed. *Hardly a Sound*: the fewest kills of the autopilot were 25, but it shoots at everything. A woken chime sings after 50 s even if nobody is silenced (`D.outlast`). If a tester cannot do it in three tries, raise 12 to 18.

### 4.1 What an old save gets

At the first start of 1.7 (`P.feated` is 0) `G.feats.recall()` gives every achievement whose "old save" column names a proof, without sound or toast, sets the counters, sets `P.feated = 1` and writes. If at least one was given, the title shows **one** quiet card at the lower right for 9 s, once: `23 achievements were yours already.` / `They are in the songbook, after the marks.` (`div.featcard`, `aria-live="polite"`, pointer-events none, no animation but a fade). The chapter gets its dot through `P.unread['feats'] = 'feats'`. For one: `One achievement was yours already.` Numbers are written in words up to twenty, then in figures.

### 4.2 The word in flight

Earned: `P.feats[id]` is set and saved **at once**. The word about it waits in `queue`. It is said only while `G.state === 'play' && G.peace.calm && !G.map.open`, with at least 6 s between two. `G.peace.calm` already means: nobody awake within 60 m, no blow for 5 s, no warden, no fall with a clock (measured, `game/peace.js`). It goes out as an ordinary `toast {text: name, sub: line, tone: 'info', time: 4.2}`: the hud's own toasts stand in the upper part of the screen, clear of the sights, and `info` waits behind other words. No points in it, no trophy, no "achievement unlocked". Sound: `vow` at gain .5.

What was not said when the flight ends is not said later. The tally names all of this flight in its `.feats` line (at most two names, then `and 2 more`). In the Fathoms it stands in the tally of that fathom, at the end of a night in `aside.nightcard` as a last `p`.

### 4.3 The page

A chapter of the songbook after Marks: `['feats', 'Achievements']`. Head: `612 of 1,000 points, 41 of 66`, and the line above. Then a `section.songs` for each group with its title and `n of m`, cards `article.song.mark` as in `marks()` (glyph, name, points in `small`, sentence, a bar only when the target is above 1). Earned: `.full`. Not yet: plain and readable, the sentence is the hint. Hidden and not earned: name `Not yet known`, sentence `This one is found by going on.` New ones since the last look: `.news`.

Glyphs from `ui/lore.js` that exist: first `ember`, down `bell`, places `lens`, troubles `chorus`, wardens the `w-` glyph of the carillon, light `full`, quiet `night`, pages `pencil`, nights `night`, fathoms `bell`, stars `full`.

---

## 5. Files, hooks, signatures

Three builders. **A** the numbers and the sending. **B** screens, navigation, style. **C** achievements. They meet only at the names in this section.

### 5.1 Save (`js/core/save.js`, A)

`BASE.settings` gets `world: '', tag: '', sent: {}`. `BASE.progress` gets `world: { h: {}, f: [], n: {} }, feats: {}, feated: 0, tally: {}, born: 0`.

```
S.world      '' | 'on' | 'off'
S.tag        '' or 1 to 4 of A-Z 0-9                 our own copy, see 2.1
S.sent       { [board]: [score, yyyymmdd, tag] }     the tag it was sent with. In the settings, so that a wipe does not post lower scores again
P.world.h    { [hollow id]: [score, how, seconds, rank 0..5] }     best ranked flight since 1.7, first or second verse
P.world.f    [score, fathom, seed, how], or [] for none
P.world.n    { [yyyymmdd]: [score, relights, how] }                the last 8 dates
P.feats      { [id]: yyyymmdd }                                    when it was earned
P.feated     0 | 1                                                 the old save has been looked through
P.tally      { [id]: number }                                      counters and bests of those with a target
P.born       0 | time of the last wipe                             two tabs must not bring back what one of them wiped
```

`merge` drops wrong types already. `f` must begin as `[]` and not as `null`: `fits()` lets a list pass only where BASE has a list, so with `null` the best of the Fathoms would be thrown away at every start (measured in node with the game's own `merge`). In `mend()`:

```js
const row = (v, n) => Array.isArray(v) && v.length === n && v.every(q => Number.isInteger(q) && q >= 0 && q < 1e9);
if (!['', 'on', 'off'].includes(S.world)) S.world = ''; if (!/^[A-Z0-9]{1,4}$/.test(S.tag)) S.tag = ''; keep(S.sent, v => Array.isArray(v) && v.length === 3 && row(v.slice(0, 2), 2) && /^[A-Z0-9]{1,4}$/.test(v[2]));
const W = P.world; W.h = plain(W.h) ? W.h : {}; W.n = plain(W.n) ? W.n : {}; keep(W.h, v => row(v, 4)); if (!row(W.f, 4)) W.f = []; for (const k in W.n) if (!isDay(k) || !row(W.n[k], 3)) delete W.n[k]; for (const k of Object.keys(W.n).sort().slice(0, -8)) delete W.n[k];
keep(P.feats, v => Number.isInteger(v) && v > 0 && v < 1e9); for (const k in P.tally) P.tally[k] = whole(P.tally[k], 0, 1e6); P.feated = P.feated ? 1 : 0;
```

`mendNight`: the carry of a night may hold `from`, `how`, `now`, `spoilt`, `v`. `how` is left out in the first descent (nothing settled yet): keep it `undefined` then, do not mend it to 0, or the whole night would count as Gentle. The same for `now`, which a night left until tomorrow does not have. Add: `c.from = whole(c.from, 0, c.score); if (c.how != null) c.how = whole(c.how, 0, 22); if (c.now != null) c.now = whole(c.now, 0, 22); c.spoilt = c.spoilt ? 1 : 0;`. A 1.6 night waiting at a door has none of them: `from` missing must read as `c.score` **before** that line (`if (c.from == null) c.from = c.score`), and `spoilt` missing in a 1.6 night means spoilt, because its first half knew no caps: `c.v === 17` marks a carry of 1.7. No `v` = `spoilt: 1`.

`wipe()`: after the `Object.assign`, `s.progress.born = Date.now()`.

**Two tabs.** `write()` puts down the whole save, so the last tab wins and what the other one earned is gone (so it is in 1.6 with everything). For what is new here that would mean lost achievements and lower scores sent after higher ones. So:

```js
s.fold = () => { let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch { } if (!plain(d)) return; d = merge(structuredClone(BASE), d); mend(d); const a = s.settings, b = d.settings, P = s.progress, Q = d.progress;
  if (!a.world) { a.world = b.world; a.tag ||= b.tag; } for (const k in b.sent) if (!(a.sent[k]?.[0] >= b.sent[k][0])) a.sent[k] = b.sent[k];
  if (P.born !== Q.born) return; for (const k in Q.feats) P.feats[k] ||= Q.feats[k]; for (const k in Q.tally) P.tally[k] = Math.max(P.tally[k] || 0, Q.tally[k]); P.feated ||= Q.feated;
  const W = P.world, V = Q.world; for (const g of ['h', 'n']) for (const k in V[g]) if (!(W[g][k]?.[0] >= V[g][k][0])) W[g][k] = V[g][k]; if (V.f.length && !(W.f[0] >= V.f[0])) W.f = V.f; };
addEventListener('storage', e => { if (e.key === KEY) s.fold(); });
```

It only ever adds, never takes away, and writes nothing. Everything else in the save stays as in 1.6. **Private mode or a full store**: `write()` already swallows the error, all of this then lives until the page is closed. Every other `localStorage` line of 1.7 stands in `try`.
 Ids in `P.feats` that this version does not know are kept and not counted.

### 5.2 `js/game/board.js` (new, A), `G.board`

In `main.js`: `import { createBoard }`, `import { createFeats }`, and in `G.modules` after `['vows', createVows]`: `['feats', createFeats], ['board', createBoard]`, in this order, because both listen to `flown` and the points must be counted first. In `step()` add `'feats', 'board'` after `'vows'` in the live list. `VERSION = '1.7.0'`.

```js
export const ENDPOINT = 'https://game-scores.jez237.workers.dev/scores/', FLOWN = [1, 1.2, 1.5], SWIFT = [1, 1, 1.1];
export const factor = how => FLOWN[how.d] * SWIFT[how.p];
export function createBoard(G) -> {
  // the flight
  fair,                       // bool
  spoil(),                    // this flight counts for nobody but the pilot. Sets odd too
  odd,                        // bool: ?vox, ?pace, a jump or god in this flight: no achievements either. Cleared at level-start. Not set by carry.spoilt: a 1.6 night goes on earning
  how,                        // { d, p } the easiest setting so far
  update(dt),                 // only: if (G.player.god && G.mode !== 'climb') spoil()
  load(level), reset(),
  // the player's word
  get tag(), setTag(s) -> bool, get asked() /* S.world !== '' */, get on() /* 'on' */, allow(yes),
  get waiting(),              // bool: a ranked best that was never sent. With !asked it lights the dot on the title and the button in the tally
  // sending
  flush() -> Promise,         // see below. Safe to call at any time, does nothing in flight
  state,                      // { [board]: 'sending' | 'late' | 'sent' | 'out' | 'notToday' | place (a number from 1) } of the last flush
  line(kind) -> string|null,  // kind 'tally' | 'fall' | 'night': the words of 2.2, or null when there is nothing to say
  press(board),               // 2.3
  // reading
  rows(board, fresh) -> Promise<{ list: [{ tag, score, level, wave, phase, ts, mine }], ok }>, // one for each tag, best first, the own row by itself
  boards: { moon(), hollow(id), fathoms(), night(date), feats() },    // -> id
  local: { moon() -> { sum, n, list }, hollow(id), fathoms(), night(date), feats() }
}
```

It emits `board` (no payload) whenever `state` or `S.world` changes. B redraws its line on it.

```js
const Q = ['test', 'vox', 'pace'], browser = () => !G.test && !navigator.webdriver && !Q.some(k => G.params.has(k)), utc = () => +new Date().toISOString().slice(0, 10).replace(/-/g, '');
// how old something is: always Math.abs(a - b), a clock may have been set back
const day = n => Date.UTC(Math.floor(n / 1e4), Math.floor(n / 100) % 100 - 1, n % 100), near = date => Math.abs(day(date) - day(utc())) <= 864e5;   // only a first sieve, by the device's own clock
const today = async date => { const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }), t = Date.parse(r.headers.get('date')); if (!(t > 0)) throw 0; return Math.abs(day(date) - Math.floor(t / 864e5) * 864e5) <= 864e5; };   // by the server's
```

`level-start` (after `load`): `odd = ['vox', 'pace'].some(k => G.params.has(k))`, `fair = browser() && !G.demo && !G.run.carry?.spoilt && G.mode !== 'climb'`. `how` = from settings (`S.difficulty`, `S.pace`). `E.on('state', s => s.state === 'play')`: `how.d = min(how.d, S.difficulty)`, `how.p` the same.

**Recording**, never in flight-critical time (each happens once at the end of a flight):

* `flown` can come up to three times for one flight (the First Bell: song begins, song ends, flight ends), each time with a score at least as high. Every listener must be able to hear it twice: take the higher, set, or read again, never add.
* `flown {result, mode}` campaign and `fair`: new = `[score, HOW, round(time), rank]`. Write to `P.world.h[id]` if the score is higher. Fathoms and `fair`: `P.world.f` if higher, fathom = depth + 1.
* `fell {score, depth, how}` and `fair`: `P.world.f` if higher.
* `night-done {result, R}`: if `fair`, `result.date`, `!G.run.free`, `!G.run.mine`, `G.run.known?.length === 12`: `P.world.n[date]` if higher.

**`flush()`**:

```js
const may = () => browser() && G.state !== 'play' && G.state !== 'loading' && S.world === 'on' && !!S.tag;
const said = () => document.querySelector('body>aside [role=status]')?.textContent || '', arrived = () => /^(World score saved|Score kept)/.test(said());   // the sender's own last word, true also where nothing can be stored
async function flush() {
  if (busy || !may()) return; busy = true;
  try { const L = navigator.locks; if (L) await L.request('lanternfall-world', { ifAvailable: true }, l => l && run()); else await run(); }   // one tab at a time
  catch (e) { console.warn('board', e); } finally { busy = false; emit(); }
}
async function run() {
  G.save.fold(); if (!M) tidy(); let n = 0;
  const list = wanted();                         // [{ board, score, level, wave, phase, date }], the kind flown last first, order of 1.4: those that may go, and those with an entry still waiting
  if (!list.length) return; M ||= await mod(); if (!M) { for (const q of list) state[q.board] = 'late'; return; }
  for (const q of list) {
    if (n >= 3 || !may()) break; if (performance.now() - (tried[q.board] ?? -1e9) < 65e3) continue;
    if (q.date) { let ok; try { ok = await today(q.date); } catch { state[q.board] = 'late'; continue; } if (!ok) { state[q.board] = 'notToday'; continue; } }
    tried[q.board] = performance.now(); n++; state[q.board] = 'sending'; emit();
    if (pending(q.board)) await press(q.board);  // an older one is still on its way: it goes first, the new one next time
    else { const was = S.sent[q.board]; S.sent[q.board] = [q.score, utc(), S.tag]; G.save.write();      // from here on the sender keeps it, also over a reload
      try { await M.queueArcadeScore({ game: q.board }, ENDPOINT, { initials: S.tag, score: q.score, ...(q.level != null && { level: q.level }), ...(q.wave != null && { wave: q.wave }), ...(q.phase != null && { phase: q.phase }) }); }
      catch { if (was) S.sent[q.board] = was; else delete S.sent[q.board]; G.save.write(); state[q.board] = 'late'; continue; } }     // it can throw before it has stored anything
    state[q.board] = arrived() ? await placeOf(q.board) : 'late'; emit();
  }
}
```

`emit()` = `G.events.emit('board')`. `pending(board)` reads `localStorage['arcade.score.pending.v1:' + board]` in `try` and is true if it is a non-empty array. `press()` waits until the box's text no longer says "Uploading", at most 8 s.

**`mod()`**: `import('../../../../../shared/arcade-score-upload.mjs?v=1' + (n++ ? '&again=' + n : ''))`, `null` on failure. From `js/game/` that is `/shared/` (five steps up). The changing end matters: some browsers remember a failed import for as long as the page lives, and an evening that began without a connection would then never send.

**`tidy()`** runs only before the module is first loaded, since the module reads each list once and keeps it in memory. For each `lanternfall` board with a waiting list: if our own best (`P.world`, points, sum) is higher than all of it, drop the list and lower `S.sent[board]` to `[0, ...]`, so that `wanted()` sends the best at once. Otherwise keep only the highest entry. Drop nights that are not `near`. So a whole offline evening ends in one row for each board, and it is the best one. While the module is loaded nothing is added behind a waiting entry, so there is never more than one.

**`rows(board)`** and the place: rows of other tags, the best of each. Of rows with our own letters: any that is higher than `S.sent[board][0]` stays as one row of its own, not marked (somebody else, or this pilot on another device), the rest are dropped. Then our own row from `S.sent` is put in at its place with `mine: true`, unless the answer has 50 rows and all are higher. `placeOf(board)` = index of `mine` + 1, `'out'` if it is not there, `'sent'` if the list could not be read (words: `It is on the World board`).

The price of a rejected or lost post: `S.sent` is set when the entry is handed over, so if the player clears the site's storage of the pending list the score is not sent again. Accepted.

`flush()` is called by `menu.js` when one of these is shown: `tally`, `dead` with an ended fall, `nightend`, `ending` with choices, `title`, `world`. What the player sees of it never waits: the first line of every menu is there and answers while all this runs, and it stops before the next post as soon as somebody flies on. In a tally of the Fathoms the fathoms board is left out of `wanted()` (`G.mode === 'fathoms' && G.state !== 'menu' && !over`), because the fall goes on.

### 5.3 `js/game/director.js` (A)

* Top: `import { factor } from './board.js'`.
* `D.load`: `paid = {}; D.from = goesOn() && G.run.carry ? G.run.carry.from ?? G.run.carry.score ?? 0 : 0;` next to where `D.score` is set. **`from` = the score with which this descent began**, for the doors below.
* `D.retry`: in place of `D.score = Math.round(D.score * .9)`: `const c = D.settled; if (c?.craft) { D.score -= c.craft; c.craft = 0; } D.score = Math.round(D.score * .9); D.from = Math.round(D.from * .9);`. (`settled` can exist already if one goes dark during her song.)
* `D.addScore = (n, pos, label, src) => { if (G.arrive.waiting) return; const k = src || label || 'plain', most = MOST[k] ?? (src === 'kill' ? 1e9 : 24); const dry = (paid[k] = (paid[k] || 0) + 1) > most, v = dry ? 0 : Math.round(n * D.combo * G.mods.get('score')); D.score += v; G.events.emit('score', { n: v, pos, label }); }`. It returns `!dry`, and the kill handler calls `chain()` only for a kill that paid. `MOST = { plain: 200, shard: 330, near: 60, slip: 130, more: 90, Carom: 60, Cracked: 60, ... (list of 1.2), Moonfall: 12, 'A fallen star': 12, 'Caught a star': 12, Chime: 9, Warden: 2, 'Lost light': 99 }`.
  The `score` event is still sent with `n: 0` when a source is dry, because achievements listen to labels. The hud draws nothing below 1 already (`hud.js` line 168, measured).
* `enemy-dead`: `const late = e.enemy?.extra || e.enemy?.mother || e.enemy?.kid || D.phase === 'warden' || D.phase === 'fall'; D.addScore(e.score || 100, e.pos, e.type, late ? 'more' : 'kill');`. In the patrol (line 233): `for (const e of g) { e.extra = 1; e.hunt?.(P.pos); }`. `spawn` makes a new object each time (measured), so nothing has to be cleared. In `sites/shunt.js` `miss()`: `if (e) { e.extra = 1; mine.push(e); }`.
* shard pickup: src `'shard'`. `slip.js` line 19: src `'slip'`, line 45 (near miss): src `'near'`. `stars.js` swing: src `'swing'` with `MOST.swing = 12`. `echo.js` right note: src `'note'`, 24.
* `settle()`: directly after the line with `if (!s)`, and **not inside it**:
  `D.score -= s.craft || 0; s.how = { ...G.board.how, v: G.run.verse ? 1 : 0 }; s.craft = Math.round(Math.max(0, D.score - D.from) * (factor(s.how) - 1)); D.score += s.craft;`
  Inside the `if` it would be wrong for the First Bell: `D.won()` settles when her song begins, **before** `sang()` adds the 8,000 times the chain, and those points would never see the factor. Written this way it can run as often as it likes and always ends at the same number. The bonus stays inside the `if`.
* `D.result` gets `how: s.how, craft: s.craft`, and `carry` gets `from: D.score, how: least(G.run.carry?.how, s.how), spoilt: G.board.fair ? 0 : 1, v: 17`. `how` in a carry is `10 * d + p` with d and p each the smaller one.
* `flown` is sent at the **end of `settle()`**: `if (!G.demo) G.events.emit('flown', { result: D.result, mode: G.mode, id: level.id });`. Not from `finish()`: the best of the First Bell is written as her song begins, and whoever leaves during it would have the best but no row and no achievement.
* `player-dead` with `D.lives <= 0` in the Fathoms: before `P.fathomScore`: `const how = G.board.how, more = Math.round(Math.max(0, D.score - D.from) * (factor(how) - 1)); D.score += more; ... G.events.emit('fell', { score: D.score, depth: G.run.depth || 0, how })`.
* `D.skipTo`: first `if (!(G.mode === 'night' && G.run.hall)) G.board?.spoil();`.

**`js/game/night.js` (A)**: the `doors-open` handler builds its own carry: `score: D.score + D.stats.wisps * 400`, and add `from: D.from, how: G.run.carry?.how, now: 10 * G.board.how.d + G.board.how.p, spoilt: G.board.fair ? 0 : 1, v: 17`. The wisps: `D.stats` starts again when one goes on from the door, so their bonus would be lost (it is lost in 1.6), and a night left at a door would end lower than one flown through. `from` is there the start of the descent, not the score at the door: otherwise a night that is gone on with from a door would lose the factor of that descent. `now` is the easiest setting of this unfinished descent: at `level-start` with `G.run.hall`, `G.board.how` is the least of `now` and the settings, so nobody can fly on Gentle, close the page and settle on Merciless. `how` stays the least over the descents already settled. In `keep()` with `thro.tomorrow`, `R.carry` has `from: D.score` already: the descent is settled. `again()`: the carry becomes `{ ...r.carry0, lives: 3, ...(r.hall && r.carry0.from != null && { score: r.carry0.from }) }`. After going on from a hall `carry0` already holds the points of this descent, and flying it again from the start would pay for it twice. Nothing else in the file changes.

### 5.4 `js/game/mods.js` (C)

End of `M.buy`: `G.events.emit('bench', { id, level: own(id) });` before `return true`. The only new event the achievements need. (`flown` comes from A.)

### 5.5 `js/game/feats.js` (new, C), `G.feats`

```js
export const GROUPS = [['first', 'First light'], ['down', 'The way down'], ['places', 'One for every place'], ['troubles', 'Troubled chimes'], ['wardens', 'Wardens'], ['light', 'Light and aim'], ['quiet', 'Mercy'], ['pages', 'The sketchbook'], ['nights', 'Nights'], ['fathoms', 'Fathoms'], ['stars', 'Mastery']];
export const FEATS = [ { id, name, line, pts, of /* target, 1. For book and natures a function that counts what there is */, group, hidden, at } ];       // the table of section 4, in its order
export function createFeats(G) -> {
  list: FEATS, has(id), value(id) /* 0..of */, get points(), get count(),
  give(id, quiet), reach(id, n) /* best */, add(id, n = 1) /* sum */,
  recall() -> number /* given to an old save */, flight: [] /* ids earned since level-start, for the tally */,
  update(dt), load(), reset()
}
```

`give`: `if ((G.demo || G.board?.odd) && !quiet || P.feats[id] || !BY[id]) return; P.feats[id] = today; flight.push(id); fresh; G.save.write(); G.events.emit('feat', { id }); if (!quiet) queue.push(BY[id])`. `reach` and `add` begin with the same test. `chime-singing` is not heard while `G.run?.hall`: going on from a door makes all three sing once more. `reach(id, n)`: `if (n > (P.tally[id] || 0)) { P.tally[id] = min(n, of); if (n >= of) give(id) }`, and write only when the flight ends or it is given, not on each step. All reads are plain listeners: `score` through a map label to id. `update(dt)` runs every .25 s and does only the chain, the queue and `state === finale` is an event. Nothing is allocated for each frame.
`score` arrives also from `arrive`-guarded calls only after the guard, so nothing is given before the first move.
`recall()` is called once at the end of `boot()` in `main.js`, before `setState('menu')`, if `!P.feated`.

### 5.6 Screens (B)

* `js/ui/world.js` (new): `export function worldScreens(G, { item, hang, head, backItem, go, back, sound, songs }) -> { world(), tag(), line(kind) -> element, card() }`. Used in `menu.js` exactly like `nightScreens`: `const W = worldScreens(...)`, `SCREENS.world = W.world`, `SCREENS.tag = W.tag`.
* `menu.js`: `title()` first in `div.minors`: `item('World', () => go('world'), { cls: G.board.waiting && !G.board.asked ? 'minor.news' : 'minor' })`. `tally()`: no new rows in `dl.stats` (they do not fit). In the left column: `W.line('tally')` in place of `p.bigsub` with `points`, then `.craft` when `r.craft` (name = difficulty, and pace if Swift: `Merciless, Swift`, only `Swift` on Gentle), then `.feats` when `G.feats.flight.length`. `line()` gives the button while `!asked`. `relight()` with `end`: `W.line('fall')`. In `show(name)`: `document.documentElement.toggleAttribute('data-world', ['tally','nightend','world','tag'].includes(name) || name === 'dead' && fallen)` and `G.board.flush()` for the names in 5.2.
* `ui/night.js`: `nightend`: the line in front of `p.bigsub`.
* `ui/nav.js`: the `_turn` line. `ui/settings.js`: under Difficulty nothing changes. In the group Play a last row only when `S.world`: `World board: On / Off`. Off stops sending and says so. It cannot take rows back, and its hint says: `What was sent stays there.` The text of the wipe button becomes `Press again to forget all hollows, scores and achievements`.
* `ui/songbook.js` (C): the chapter, `PAGES.feats`, and `['feats', 'Achievements']` in `CHAPTERS` after `marks`.
* `index.html`: `style.css?v=8`, `main.js?v=10`.
* `css/style.css`: the box (2.3), `.wrow{display:grid;grid-template-columns:2.4em 4.2em max-content 1fr;gap:0 18px;align-items:baseline;padding:5px 0;border-bottom:1px solid var(--hair2)}`, `.wrow.mine{color:var(--gold)}`, below 480px height `padding:2px 0` and the last column `14.5px`, below 600px width the last column goes under the score. `.tag` = the seed field at 44px letters, `letter-spacing:.3em`. `.featcard{position:absolute;right:max(20px,var(--sr));bottom:max(18px,var(--sb))}`, on screens below 480px height at the top right.

---

## 6. Tests

Logic (node or one page, no flight needed):
1. `FEATS`: ids unique, points sum to 1000, no em dash, en dash or semicolon in `name` and `line`, every `group` exists.
2. Save: damaged `world`, `sent`, `feats`, `tally` (string, array, null, negative, 1e12) load without an error and cost only themselves. A 1.6 save loads, keeps every best. After `wipe()`: feats, tally and world empty, `sent`, tag and `S.world` still there.
3. `recall()`: an empty save gets none and no card. A full 1.6 save gets every row with a proof, one card, no toast. The second start nothing.
4. Factor: earned 10,000 gives 10,000 / 12,000 / 15,000 and x1.1 for Swift. Merciless changed to Gentle in the pause gives 10,000. Gentle changed to Merciless gives 10,000. Two fathoms of 10,000 on True end at 24,000, not 26,400. The First Bell: 8,000 times the chain is inside the factor, and three calls of `settle()` give one number. A relight in the second fathom with 10,000 brought along and 10,000 earned on True: 18,000 before, 19,800 after (from 9,000, earned 9,000). A night left at a door with 3 wisps and gone on with ends at the same score as one flown through. `again()` after a hall begins with the score of the descent before.
5. Caps: 500 near misses pay 60 times. 300 patrol machines pay 90 times and still count as kills. 100 missed signals in hollow XII pay no more than 90 motes. A dry `Moonfall` still gives its achievement.
5a. Achievements: go dark at the warden and quiet it unhurt after the relight: no *Not a Scratch*, and *A Short Goodbye* only within 90 s of the first waking. `?vox=2`: nothing is given, not even on the next start. Five kills in five different frames within .4 s: *One Stroke*.
5b. Two pages in one context: one earns an achievement and a best, the other then writes: both still there. One wipes, the other writes nothing back into `feats` through `fold`.

Sending (Playwright with the two routes of section 3, always with the abort line):
6. First ranked flight with `S.world ''`: no POST. The line is there. Enter a tag: exactly hollow, moon, achievements, in this order, with the right fields. The same flight again with a lower score: no POST.
7. No POST for each of: `?test`, `?vox=2`, `?pace=0`, webdriver left as it is, demo, Watch, god set for one frame, `D.skipTo`, a night of one's own, a night with own weapons, with 11 hollows known, dated three days ago, `S.world off`. With the device's clock three days ahead (`page.clock`) and that day's night flown: no POST, `This night is not today's`.
8. POST works with `?q=low&scale=.5&fbclid=x`.
9. Answers: 429, 500, abort, 8 s of silence, `{ok:true,rank:-1}`, not JSON. Each shows its words, the menu goes on working, and after 65 s the next menu sends it. Reload in between: sent once. Two waiting entries for one board: `tidy()` leaves the higher one. A lower one waiting and a higher best in the save: one POST, with the best.
9a. `/shared/` answers with an error twice, then works: the third menu after 65 s sends. `localStorage.setItem` throws from the start: the game plays, the tag screen works, one POST for each new best while the page lives, `World:` or `Kept safe` is true.
9b. Tag JAZZ, then another game writes JAZ into `jez237_initials`: we still send as JAZZ. A stranger JAZZ with a higher score: two rows, ours gold, our place counts both.
10. Fathoms: three fathoms passed and the fourth lost = one POST to the Fathoms board with the final score, depth and seed. Left from the boon page = one POST to it.
11. Reading: rows with a tag of HTML, a negative score, a string, 0 rows, 50 rows, the same tag five times, own row at place 34.
12. The shared box is not visible in flight, in the tally or on the World page (`getClientRects().length === 0`), and has our colours at the title.

Screens, at 568x320, 640x360 (both with `.finger`), 390x844, 1280x720, 2560x1300:
13. Title: nothing of `.title-in` below the window or over the foot. Tally with the World button, `.craft`, `.feats` and three vows: Leave visible without scrolling. World page: ten rows reachable, Back visible. Tag page with the phone's keyboard up (window 320 high becomes about 160): field and Send visible.
14. All of it once with keys only, with a mocked gamepad only (`navigator.getGamepads`), with taps only.
15. Toast: earn something with an awake machine 20 m away: no toast until it is gone. During a warden: none. Its box does not touch the middle third of the screen.

Flights:
16. The autopilot through all 15 hollows on True with `G.demo` off in a test hook that lets it earn: no error, bests and tally agree, total time a step not worse than before (`feats` and `board` together below .02 ms).
17. `node scripts/lanternfall/check.mjs`. After release: open the live page, see the World page read the live boards (reading only), send **one** real score by playing by hand, and only if the owner of the site wants a row of ours there.

---

## 7. Order of work and risks

A first (events `flown`, `fell`, `G.board`), then B and C side by side. C needs only `flown` and can work with a stub.
Risks: (0) the `HEAD` request: that the live site answers it with a readable `Date` is supposed (a header of our own origin is always readable, and Cloudflare sends it with every answer). If it does not, nights stay `late` and everything else works. Look at it once on the live page. (1) `D.from` at the doors of a night, test 4. (2) the store of the service is slow to show a new row, hence the own row put in by the client. (3) the place is among tags, the service's `rank` is among rows: always show ours. (4) A post cannot be taken back.
As the notes in `/AGENTS.md` say, a change under `games/` needs the games Worker deployed right after the push, or the whole site stops building.

Files, none in two hands: **A** `js/core/save.js`, `js/game/board.js` (new), `director.js`, `night.js`, `slip.js`, `sites/shunt.js`, `sites/echo.js`, `twists/stars.js`, `js/main.js`. **B** `js/ui/world.js` (new), `ui/menu.js`, `ui/night.js`, `ui/nav.js`, `ui/settings.js`, `index.html`, `css/style.css`. **C** `js/game/feats.js` (new), `game/mods.js`, `ui/songbook.js`.

---

## 8. What the judge changed

**How it was checked**: by reading the design, the code it names, the sender, the service and four other games of the site. In a browser only one thing was run: every hollow was loaded once and its chimes read out. `fold`, `merge` and the arithmetic of settling and relighting were run as small programs in node, not in the game. The merging of rows was not run. Everything else here is reasoning about code that is not built yet.

Mistakes that would have shown:
1. First Bell: the factor missed the warden's 8,000 times the chain. Now worked out anew at every `settle()`.
2. First Bell: leaving during the song kept the best but lost the row and the achievements. `flown` moved into `settle()`, listeners must bear hearing it twice.
3. A relight in the Fathoms or a night ate into the factor. `D.from` shrinks with the score.
4. A night left at a door ended lower than one flown through (wisps). The door's carry pays them.
5. Flying a descent again after going on from its hall paid it twice. `again()` starts from `from`.
6. A night kept for tomorrow turned into Gentle through `mendNight`.
7. *Not a Scratch* and *A Short Goodbye* could be had by dying at the warden, who then wakes again.
8. *They Trust You* could not be had on a phone: only one moth may sit there. Now three, one after another.
9. Two endless farms were not capped: missed signals (`shunt.js`) and the Ragpicker's motes.
10. A four-letter tag was cut by nearly every other game on the site. Own `S.tag`, rows remember the tag they were sent with, and the sentence "every game uses the same ones" is gone because it was not true.
11. `ACE` as a ready-made answer would have put many strangers into one row. The field begins empty.
12. A stranger with the same letters and a higher score made the game say "Kept here. The first fifty are higher". The own row now stands by itself.
13. The night's date was compared with the clock that had dealt it. Now with the server's.
14. An evening offline: a failed import could stay failed, a throwing sender was not caught, and the oldest and lowest score was sent. All three mended.
15. Two tabs: the last to save wiped the other's achievements and let lower scores through. `fold()`, a lock, and `born` for the wipe.
16. In private mode a failed upload would have been called a success. The sender's own words decide.
17. Achievements could be had with `?vox`, `?pace` or a jump and then sent from a clean page. `odd` stops that.
18. The claim that the other games show one row for each tag was wrong. It stays, as our own choice.
19. The best of the Fathoms would not have survived a reload: `f: null` in BASE makes `merge` drop the list. It begins as `[]`.

Words: 38 of the 66 sentences are now plainer for somebody who has just begun, and each card says where (`at`). Names, points and ids are the same: 66, exactly 1,000.

Looked at and left: the sum as main board, the factors, one board for both verses, the chain times the warden, 1.6 bests not sent, the button that never opens by itself, at most three posts, the look of the pages (World, This device, letters, ten rows: a visitor from Talonfall or Skyhold finds the same things under the same names). Nobody is held up after a flight: the first line of the menu is still the way on, and nothing has to be answered.

---

## 9. What building and testing changed

- The picture must always become due: `G.last` is `NaN` when nobody knows how long ago the last one was, and `Steady.due()` takes everything that is not a clear no for yes. Before that, About 30, a saved every-second-beat or a return from a hidden tab could stop the game for ever. `real.cjs pace` and `steady-sim.mjs` guard it.
- `Beat` owes what a step was short of the clock and pays a tenth at a time. With a clock in whole milliseconds the game used to run 3 % slow at 120 and 240 Hz.
- The cockpit's own sway is reprojected (`gfx.pit`, `uPit`), or its edges showed steps wherever the inner picture is smaller than the canvas. Thin rods under the gun barrels still show small teeth on low.
- The choice to send and the letters carry a time (`settings.worldAt`), so two tabs agree. Off wins when in doubt. "On" without letters counts as not answered.
- "Forget my progress" drops the rows still waiting. Rows that cannot be are left out when read (`canBe()` in `board.js`: change it together with the meaning of `level`, `wave` or `phase`).
- The word in flight is the name and "Achievement, 25 points", never the instruction, only in calm and with nothing else on the display, and it goes at once when somebody wakes.
- Machines that the game's own staging, a storm, a train or a won friend breaks count neither for nor against an achievement. Hardly a Sound counts in every hollow.
- Each night keeps its own list of what was earned (`progress.night.told`). The ending page names what the First Bell and the climb gave.

- Two tabs: `fold()` joins three states before every writing (ours, the disk's, the one both began from). Runs, kills and sums are added up by what the other gained; shards and bench are one purse that only earning can raise; a wipe wins as a whole.
- What the governor had come to is saved as the time of one picture (`settings.steady.pic`), not as a count of beats: every second beat of a 120 Hz screen is not every second beat of a 60 Hz one. `steady-sim.mjs visits` guards it. On the title, too, every beat is tried again at times.
- A night's descent can be started again any number of times from the same score and the same `from`.

# Part III. Watch, and a pilot for every level

- `Watch` on the title opens a page (`ui/watch.js`): all fifteen hollows, also those not yet reached, ten second verses, tonight's night, the Fathoms, the climb with the morning, and All the way down. Stop, Pause, Next by key, finger or pad. A demo writes nothing to the save and sends nothing; the only thing kept is the machine's own picture quality.
- The pilot is `game/bot.js` with the `bot()` plans of sites, wardens, twists and wing. It has a person's means only. New in 1.7: `wary` (leaves marks and waves, sidesteps what flies at it), `veiled` (steps aside when something else hangs in the line of fire), `corner` (goes round a lip of rock), `rut` (a watch for standing where the plan says while the chime does not stir), and the plan fields `run` (fly on and shoot on the way) and `stay` (metres from the goal it must not leave).
- The real danger was never the deaths but hanging for ever exactly where the plan sent it: at the glass bells, the two bells and the star figure. The old rescue (`B.lost`) does not count there.
- `scripts/lanternfall/pilot-check.mjs` flies all hollows at every difficulty, with several dice, at 1/20, 1/30, 1/60 and 1/144 a step, from an empty save, and prints a table. Run it after any change to the pilot, a site, a warden or the flight of the ship.
- On the way home a slab can lie across the middle line with a gap beside it. In the Unlit Heart the pilot once darted before it until the light came, 29 times. Three seconds without headway and it turns along the way and burns through with the comet.
