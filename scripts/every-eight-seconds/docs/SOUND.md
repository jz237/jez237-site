# Sound
Files: `src/sound.js` (what the film talks to), `assets/audio/engine.js` (the whole mix, runs in the audio thread), `assets/audio/*.mp3` + `manifest.json`. Test: `test/sound.html`, `test/sound.mjs`. Tools: `tools/audio/`. Lossless masters: `tools/audio/masters/` (not shipped).

**No person has listened to this.** Two audio models have, many times, and it has been measured. A human listen on good speakers, a laptop and headphones is still owed.

## Using it
    const sound = createSound({ base: './assets/audio/' });
    await sound.load(p => ...);            // before Begin; never rejects
    await sound.start({ muted: false });   // inside the Begin click
    sound.sync(s);                         // every frame, also while paused
Also `setMuted, setVolume(0..1.5), suspend, resume, dispose, debug(), tap()` (a MediaStream of exactly what is heard, for a recording) and `event(name, { gain, pan, rate, delay, send })` for one sound now: any file name, e.g. `event('hammer', { rate: .5, gain: -12 })`. Nothing throws; `debug().errors` lists anything that went wrong.

`s` is the contract's state plus `scrubbing, explore, beatSeconds, count, listener {pos, dir}` and **`mix`** (chapter 8 and walking free: 0 = the true bay, 1 = the other, between = the other bay's share of the screen). Without `mix`, `side` and then `aim` are used.

- Holding on one frame while `playing` (the opening cards) is silent; the first beat starts when the film moves.
- Paused, hidden tab, or no `sync` for 0.7 s: fades out in 14 ms, then every sample is zero.
- Scrubbing: beat, notes and single sounds stop; the lights and the bay follow the count under your hand.
- Walking free: the beat follows `t` at `beatSeconds`; with `playing: false` time stands still, the bay goes on and there is no beat.
- `engine.js` must stay a separate file at `base` (it is an audio worklet; needs https or localhost, otherwise the same engine runs on the main thread).

## How it works
One deterministic engine places everything by its own film sample. A jump fades out, moves, clears every tail and fades in, so nothing can double or drift. It checks itself against the picture and only moves if they are more than 85 ms apart. Starting up costs about 0.05 s, which it gives back once between 0:05.5 and 0:07.5, while a single tone is sounding; so the very first gap is about 7.96 s and every later one is 8.000 s. `tools/audio/render.mjs out.wav 200 280` runs the same engine offline (good for the soundtrack of a recorded clip; the wind and water loops may sit at another point of their loop).

- **The beat.** 55 Hz with its octave at 110 for small speakers, about 1.5 s, on every multiple of 8 s. Never changes in level, tempo or note. Exceptions: missing at 392; 6 dB softer at 400 and 408; silent from 568 to 584; the last one is at **592 (9:52)**, because 9:56 is not on the 8-second grid. Everything is gone by 9:59.6.
- **The lights.** Light number i comes on at t = 8 log2(i) with its own pure note (D E F# A B, exact ratios; no light changes its note) and its own small tick. The first 2,048 are one oscillator per light. After that 640 more voices each stand for a field of lights, entering lower and higher as the count doubles. Loudness at the source rises 0.97 dB per doubling to 8.6 billion; distance takes away up to 15 dB, so from the hill it rises faster as the front comes near. The ticks near us double with every beat.
- **4 beats.** The theme (A, F, E, D) has one note per beat, in D minor, in steps, not a riser. Insects and birds stop at 4:20. At 4:23.4 everything drops for half a second. On 4:24.000 it opens in D major, the wind lays the grass, and the chord moves for ten seconds.
- **The missing beat.** 392 to 400: nothing is computed, every sample is 0.
- **The selection.** The picture's two strokes are two thin tones, A over E, then F# over D: the theme. Timed to `rectAt` (400 to 406.5).
- **Two bays.** Same tune. True: slightly uneven, with birds, dog, halyard, hammer, bell. The other: exact, with the tuned harbour machinery and sprinklers, and nothing alive.

## Cues, matched to the cut in film.js
| time | sound | time | sound |
|---|---|---|---|
| 1:06 | bell buoy | 3:23 | school bell, last time |
| 1:12 | theme, first time | 3:44.1 to 3:48.8 | chalk (board, corridor) |
| 1:29 | dog | 3:55 | shore bird |
| 1:34 | kite | 4:06 to 4:10 | mill stops |
| 1:41.6 | ferry horn | 4:18 | the chain, far out |
| 1:50.6 | knife, notch | 4:20 | insects and birds stop |
| 1:58 | anchor | 4:23.4 | held breath |
| 2:06 | chalk | 4:24 | arrival, wind |
| 2:16 | school bell | 5:28 | the world, theme at half pace |
| 2:24.2 | hammer on the post | 7:12 to 8:08 | theme in both bays |
Move one in `SHOTS` or `NOTES` in engine.js.

## Tests
`APP=sound tools/worker.sh "node test/sound.mjs full"` on the the test machine: headless Chrome, recording the very samples that go to the output. 18 of 18 pass on the shipped files (hashes compared). Report and recordings: `evidence/sound/`.

| check | result |
|---|---|
| beat interval at 0:16 / 6:16 | 8.000001 s / 8.000001 s, difference under 0.001 ms |
| missing beat | 8.0005 s of exact zero, no other gap in the film |
| 20 random scrubs, then the same 9 s again | beat, notes and single sounds identical, sample for sample |
| clicks on jumps | largest step no bigger than in normal playing |
| pause, hidden tab, page stops, mute | every sample zero |
| clipping | none; highest peak 0.81 of 1. A soft ceiling starts at 0.72 and touched 350 of 58 million samples |
| whole film in real time | one start-up correction before 0:08, none after |
| walking free at 4 s per doubling | beat every 4.0000 s |
| console and engine errors | none; nonsense input tolerated |
| offline | a deliberate NaN or infinity in the engine: caught, no bad sample out, sound returns |

Level of the lights alone against the count: +0.5 dB per doubling in the room, +2.2 from the hill between 3:20 and 4:00, +5.1 over the last three beats, +1.3 in the world chapter. That is **not** the 1.0 to 1.5 asked for everywhere: the source follows 0.97, and the closing distance adds the rest.

Not tested: Safari, Firefox, phones, Bluetooth headphones, the fallback without a worklet, and sound under the full film's graphics load.


## Voices
Rule: none, and nothing that could be taken for one. How it was checked:
1. **Every candidate recording** (106 files) by an AudioSet tagger (AST, highest score of 53 human-voice classes) and, for all but the block sounds, by a second audio model asked only about voices. The Silero speech detector was also run; it gives false alarms on horns, chalk and birds, so it was used as a prompt to look again, not as a verdict.
2. **The mixes**, chapter by chapter, by two audio models (Gemini 4 Neon and Carbon).
3. **A signal test with no model in it** (`voicecheck.py`: harmonicity, vibrato, pitch glide, formants), proved on four synthetic controls (singer, choir, hum, speech pitch), all caught. It finds 0 windows in 3:20 to 4:40, chapter 2 and 5:00 to 6:30. It flags a few windows in the opening and chapter 9: single sine tones and the beat, not voices.

What this threw out: all gulls (heard as laughter, crying or a distant shout, worse with reverb), all dog panting (heard as a person breathing), a dog and a horn with long echo (heard as muffled speech), a violin-family pad and a held version of the lights (heard as a choir), a sprinkler, a quay and a hammer take with a grunt. The highest AudioSet human score in the finished mixes is 0.17, at 1:29, and it is the dog (rejected takes scored 0.22 to 0.6). In the last round voice risk is 0 to 2 out of 10 in every chapter except 3:20 to 4:40, mostly the ten seconds after 4:24, where one model still says 3 to 4 ("faintly borders on a distant choir pad, though it reads as organ or strings").

## Two versions of 3:20 to 4:40
A: the lights, beat, wind and bay alone. B: the same with the score. Impact out of 10 from two models that were not told which was which, in the last two like-for-like rounds: A 7, 8, 7, 8 then 6, 7, 7, 7; B 7, 7, 8, 9 then 7, 8, 8 (one pass gave no answer). **B ships**: 7.7 against 7.1 on average, a small margin, with a better hush and arrival. The first mix sent for review scored 3.

The other chapters, last round, same two models: opening 9 and 8, chapter 2 8 and 7, 4:24 to 6:32 6 to 7.5, hill and return 9 and 7. In chapter 8 the model heard birds and a dog in the true bay and nothing alive in the other; in an earlier round it called the empty one "nicer at first", then "eerily dead". These are machine scores and move by a point or two between identical passes.

## Sources and licences
- ElevenLabs `eleven_text_to_sound_v3`: the bay's recordings. ElevenLabs `music_v2_5`, instrumental: the low strings under the four beats (`mbuild1`) and the piano and strings of 5:28 to 6:32 (`mworld`). Prompts: `tools/audio/eleven.py`. Creator plan (commercial use allowed by the plan's terms; check them if the plan changes).
- VSCO 2 Community Edition, CC0: piano, harp, glockenspiel, cello, viola (test only), double bass, tuba, trombone.
- Own synthesis: the lights, the beat, the low air, the selection, the harbour mechanisms, the sub.
- Stable Audio 3 and ACE-Step: not used.
- ElevenLabs account counter: 92,122 before, 109,680 after: 17,558 credits, assuming nothing else used the account in those hours.

## Known limits
- Nobody has listened.
- No gulls and no panting, though the brief asks for gulls. Thin, high shore birds take their place.
- 5:20 to 6:00 is the weakest stretch: called warm and a little new-age, not frightening.
- The wind is still called "slightly synthetic" by the audio models.
- One model still finds the crossing more beautiful than frightening (dread 6 to 7 out of 10).
- `block` (dominoes) has no recording of its own; use `event('hammer', { rate })`.
