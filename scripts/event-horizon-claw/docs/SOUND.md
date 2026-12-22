# Sound

Space is silent. All of this is ours.

## Listening

Nobody has listened to this yet. The agent that made it cannot hear; it wrote the notes, rendered them and measured the
result. Everything below called "measured" is a number from the files or from a recording of the browser's real output.
Whether it is beautiful is for ears to decide. Please listen once on good speakers and once on headphones before calling it done.

An audio-capable model (Gemini 3 Flash) was asked for a blind opinion on two excerpts. Its answer is not used as evidence:
it described 15 seconds of "total silence" and a "split exactly as requested" in a track that measures as a steady G2/D3 drone.

## The idea

One note splits into two voices that move apart in contrary motion, open to a pure octave (the ring) and close again.

| Film | Chapter | Music |
|---|---|---|
| 0:00 | The Bent Star | Pulsar, then lantern 8. From 0:12 the theme from a single A. Closes on A, unresolved. |
| 1:10 | The Far Side | Nine eight-beat chords, C1 to A5. The upper voice of the theme on top, twice as slow. Loudest music in the film. |
| 2:30 | Skimming | Low strings in a 3+3+2 figure on the beat, a cello line above. Two swells with a drop between them. |
| 3:40 | The Seven | Seven soft notes with seven periods (7 to 13 beats) that draw together. An eighth, dropped earlier: its beat stretches and its pitch falls by the same factor, and it never arrives. |
| 4:50 | Letting Go | The floor is removed. High voices slide down, no beat. The low strings pass once, around 5:28, as the disk does. |
| 6:00 | One Minute | Seven voices glide on to one D and stop as they arrive. By 6:55 only that D is left. |
| 7:00 | Crossing | The held D and lantern 8. The pulsar is silent from 6:54.5 to 7:07. Nothing marks 7:00. |
| 7:00 | Out | Solo violin and violas part from the D: the theme, in the pulsar's slowed time. |
| 8:15 | Around | The harmonic series of one low D, lit one partial at a time from low to high, moving from one side to the other. The only major harmony. |
| 9:45 | In | Two high notes that keep closing on each other and never meet. No swell. Pulsar and lantern. |
| 11:00 | Stop | Everything ends on the sample, tails included. Silence to 11:04. |
| 11:04 | From the Station | The opening theme, now closing on D. Eight lantern notes slow and redden; ours is last. From 11:35 the pulsar at full speed, alone at the end. |

## Files (assets/audio, 24 MB)

MP3, 48 kHz stereo. Score 256 kbit/s (hold 192), ambience 160, tick 192.

| File | Length | Size | Made with |
|---|---|---|---|
| score/1-bent-star | 64.0 s | 2.0 MB | written note by note (tools/audio/score.py): additive analogue-style synthesis + VSCO 2 CE strings |
| score/2-far-side | 84.0 s | 2.6 MB | same |
| score/3-skimming | 74.0 s | 2.3 MB | same |
| score/4-the-seven | 74.0 s | 2.3 MB | same |
| score/5-letting-go | 70.0 s | 2.2 MB | same |
| score/6-one-minute | 66.7 s | 2.1 MB | same, in pulsar time |
| score/7a-out | 82.5 s | 2.6 MB | same, in pulsar time |
| score/7b-around-in | 124.8 s | 3.9 MB | same, in pulsar time |
| score/8-from-the-station | 50.0 s | 1.6 MB | same |
| score/hold | 26.0 s, 24 s loop | 0.6 MB | synthesised |
| ambience/lantern | 26.0 s, 24 s loop | 0.5 MB | synthesised |
| ambience/disk | 20.0 s, 18 s loop | 0.4 MB | ElevenLabs `eleven_text_to_sound_v3` (glowing coals), cleaned, over synthesised grain |
| ambience/rim | 26.0 s, 24 s loop | 0.5 MB | synthesised |
| events/lantern-tick | 2.1 s, four hits | 50 KB | ElevenLabs `eleven_text_to_sound_v3` |
| the pulsar | live | none | synthesised in src/sound.js |

Lossless masters (FLAC, not shipped, ignored by git): `tools/audio/masters/`, one per file above with the same name.
The score and synthesised beds can be rebuilt with `score.py` then `finish.py` from a fresh download of the VSCO 2 CE strings; the render is
seeded and takes under a minute on 24 cores. The two raw ElevenLabs takes were not kept, so for `disk` and `lantern-tick` the FLAC is the only
master: keep it.

### Rights

* Composition and synthesis: made for this film.
* Strings: VSCO 2 Community Edition, Versilian Studios / Sam Gossner. Licence read: CC0 1.0. Credit is requested, not required;
  please include it. The library also asks for credit to Ivy Audio / Simon Dalzell where applicable.
* ElevenLabs: made under Jez's paid Creator plan, which was active. Commercial-use terms are those of that plan; they were not re-read for this job.
* No choir, no ready-made loops, no other third-party recordings.

Suggested credit: Score written and rendered by Claude (Claw). Strings: VSCO 2 Community Edition by Versilian Studios. Lantern tick
and disk embers: ElevenLabs Sound Effects.

## Two versions, and why this one

A: written for this film as above. B: ElevenLabs `music_v2_5`, three cues prompted with the same brief (The Bent Star, The Far Side, Out).
`tools/audio/compare.py`:

| | A | B |
|---|---|---|
| Opening: strongest pitches every 4 s | A3, G3/A3, D3/E4, D3/F4, **A2/A4**, D3/F4, G3/Bb3, A3: the theme as written | G2/D3 for all 70 s: no split, no octave, not the A3 asked for |
| Opening, share of time within 3 dB of its own peak | 47% | 86% |
| Far Side, same | 41% | 78% |
| Far Side, energy under 60 Hz | -14 dB | -38 dB |
| Out, share of time within 3 dB of its own peak | 20% | 81% |
| Out, onsets on the pulsar grid (1 = locked) | 0.96, chance 0.50 | 0.09, chance 0.20 |

A was chosen. B is close to the wall-to-wall pad the brief rules out, does not contain the theme, and cannot be made to converge at 7:00
or follow the pulsar.
Also rejected: ElevenLabs beds for the lantern hum and the rim, which were single whistling tones near G sharp, against music in D.
ACE-Step was not used: its machine was busy.

## How the pulsar drives it

* The pulsar is never a file. Each frame the player finds when `pulsarPhase` will next be whole, using `pulsarG`, and schedules one pulse
  up to 0.14 s ahead, played at rate `pulsarG`. Beat and pitch slow together.
* Music for 5:57 to 11:00 was written in the pulsar's own frame, one beat to 2 s of file, and is played at rate `2 * pulsarG`. At g = 0.5 it
  sounds as written; at 11:00 it is about 5.7 semitones lower. It is also nudged, by at most 0.4%, to keep its beats on `pulsarPhase`.
* The true shift passes 0.5 just before 6:00, so the music that keeps film time and the music that keeps pulsar time are in tune where they meet.
* Lantern 8 ticks once a second of film time, always. It falls halfway between the pulsar's beats at the start and drifts against them after.

**A number to check.** The task gave g = 0.55 near 6:00. From src/kerr.js, light from straight behind has g = 0.490 one minute before the horizon
(0.55 belongs to r = 3, some eight and a half minutes out). The player follows the live value, so either works, but the film should use 0.490.

## What the film must do

* `pulsarG` = 1 at the station (0:00 to release, and from 11:00). `pulsarPhase` whole on whole film seconds while it is, so the pulsar sits on the music's beat.
* Call `sync` every frame. If frames stop for half a second the sound lets go by itself.
* `held`, or explore with the film stopped: score fades, beds stay. In explore the pulsar keeps beating if its phase advances. Lantern 8 stops with film time.
* For the music's speed only, `pulsarG` is limited to within 15% of the guided fall, so an engine burn cannot wrench it. The pulsar itself always follows exactly.
* `event('tick')` and `event('pulse')` exist. Any other name is silent on purpose, including the crossing.
* Chapters are decoded as they come near; decoded audio in memory stays up to about 115 MB.

## Tests

`node test/sound.mjs` (about 13 minutes; `--quick` leaves out the full recording). It records every sample at the master for the
whole film in headless Chrome and measures that. `tools/audio/check_recording.py` then examines the recording separately.

Final run, 2026-12-22, headless Chrome on a Radeon 8060S machine: 39 of 39 passed, no console errors.

| Check | Result |
|---|---|
| Level by chapter (dBFS rms) | -33, -21, -23, -29, -29, -33, -35, -28, -37, -34 |
| Crossing, 6:58 to 7:02 | -43 dBFS rms, no step at 7:00 |
| After 11:00 | digital zero until the station begins; last sample at film 659.990 |
| Pulsar beat in the recording | within 0.8% at the start, 0.5% deep inside, 0.6% at the end |
| Pulsar beat, scheduled, ten places | 76 intervals, worst 0.55% from 1/pulsarG |
| Held note at 6:54 to 7:10 | within 1 cent of the pulsar's shift |
| 20 random scrubs | one score layer afterwards, no tails left |
| Pause, mute, frames stopped | digital zero |
| Overlapping files | in step to 1 ms; gains always add to 0.98 to 1.02; level through every film-clock join within 0.2 dB of the uncut master |
| Uninterrupted film | no resyncs, peak -4.3 dBFS |

Two real faults were found this way and fixed: overlapping files sat up to about 20 ms apart, and the crossfade curves let both play at
full level for a moment, a 6 dB swell at each chapter join. Two others were faults in the test itself, not the sound: a recorder that
dropped 1.3% of its blocks and a filter that let the pulsar through.

## Known shortfalls

* Not heard by a person, or by the agent that made it.
* Strings are a free library: good close to silence, less alive when exposed. The solo violin in Out is the most exposed moment.
* Tested in Chrome only. Safari and Firefox decode MP3 with different padding; the player allows for it, but that is untested.
* After a jump, a chapter not yet decoded enters a moment late rather than holding up the picture.
* Output delay of the listener's own device (Bluetooth, TVs) is not compensated.

Credits: the ElevenLabs account counter rose by 19,262 during this job (three music cues, six effects). FAL was not used.
