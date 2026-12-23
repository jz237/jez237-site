# Review
Nobody human has reviewed this yet. "Viewer" below means an AI vision, video or audio model; scores are out of 10 and move by a point between identical passes.

## Passes
1. **The light and the front.** Bare landscape 8, then town and people. Fixed: soft leading edge, false fill under the hill grass, light points hidden by blending, clipped glow on the water, land with no shape (lights now follow slopes, woods and hedgerows were planted), washed-out air after the crossing. The crossing 8.5 to 9 for awe, 7.5 to 8 for dread. The turn inland 9.
2. **The people and the town.** Every place rendered at every time it is used. Fixed: grass growing through the streets, a blank corridor wall, a teacher who seemed to be writing the answer herself, a black shot along the fence, a fence that stopped short of the ridge, a kite that jumped, a father missing from the last view, an age change that popped.
3. **Rhythm, sound and feeling.** First mix scored 3; the one that ships 7 to 9. The withdrawal was re-timed so the bay gets most of the breath: beauty 9, unease 8. Whole film stepped at 15 frames a second for jumps and flashes, then played in real time for ten minutes.

## Proof
- **Clock**, read from the running film: all eleven rows of the brief's table match (43.05, 39.22, 33.80, 26.14, 15.32, 0.00 km; 6.9, 27.6, 55.2, 100% of the Earth). One beat multiplies the count by exactly 2 at 0:16 and at 6:16; the pulse in the sound is 8.0000 s at both.
- **The light alone** (no effects, text or sound), shown blind to two video models: "a massive, glowing wall of mist rolls across the sea toward the shore, illuminating the sky and engulfing the city".
- **Effects, mute and without hints.** Asked what grows, what it changed, and whether it is good or bad: "The number of light points grows... The effect is neither clearly good nor bad. One light at the woman's fingertips feels intimate; spread across the planet, the same light feels overwhelming."
- **Whole film, blind:** "A growing girl fly a red kite amid scenes of daily town life. A luminous wave sweeps from the horizon, turning the town and the entire Earth into a pale, glowing-particle world with strange structures... the girl touches a floating orb, rewinding time back to her childhood overlooking the city."
- **Two Aims:** shown pairs without being told which was which, the viewer called the empty side nicer at first in seven of ten places.
- **The return:** 1:22 and 9:42 compared side by side: same view, same child, dog, kite and cord in the grass. The sky is the same too.
- **Cause and effect:** hospital windows go out from 3:24, tower floors from 3:29, mill smoke thins from 3:26, river clears from 3:30 (all effects running ahead of the light; from high up the river and the hills have hardly changed by 4:00); school dark 3:58; the old boat's chain 4:18; harbour reached 4:23.0, hospital 4:23.5, hill 4:24.0.
- **Flashing:** never more than one large swing in brightness in any second. Pure white never covers more than 0.03% of the picture.

## Speed (Chrome 159, Windows, Direct3D 11, RTX 4080 SUPER)
| | median | p95 | longest | stalls |
|---|---|---|---|---|
| 1920x1080, 3:20 to 4:40 | 17.6 ms | 18.1 ms | 19 ms | none |
| 3840x2160 Ultra, 3:20 to 4:40 | 17.7 ms | 18.1 ms | 19 ms | none |

The whole ten minutes, played in real time from a cold start: median 17.6 ms, p95 18.1, p99 18.4 over 33,801 frames.

That screen refreshes about 56 times a second, so 17.7 ms is every refresh. The work itself takes 4 to 9 ms a frame at 1080p and 8 to 14 ms at 4K. The first load takes about 26 s there while the shaders compile. Not measured on the RTX 5090: that computer was in use.

## The live page
Opened fresh from the Demos page and from the direct link, with no cache, at 1920x1080 and at phone size: ready in 9 to 12 s, played 3:40 to 4:40 and 6:00 to the end with sound, the line between the bays dragged, the beat stepped (one beat back from the end leaves 50% of the Earth), no missing files and no console errors. Every published file matches the build byte for byte except the page itself, to which the site adds its usual analytics tag and Cloudflare script.

## Borrowed ideas and what happened to them
The loop (chapter 1), the anchor (4:18), nobody has read it (3:44), how far you can see (4:28), aim (2:23, then 5:05), select all (6:40), two aims (6:56), you are here (9:41). None uses a slide, chart or picture from the other film.

## Still falls short
- Weakest of five random frames: 5:21.6, inside the cloud on the way up, 5 for realism and 4 for composition.
- The garden from above and the fields beyond it, 0:51 to 1:00: 4 to 5 for realism.
- She is a rendered person. At arm's length her hair and eyes show it; the closest shot stays at 1.8 m.
- Coming down through cloud at 7:06 there is little to hold on to for a second.
- From close by, the lit town reads a little hazy, and the parked cars are plain.
- The two rivers at 7:17 are harder to compare than the other pairs.
- 5:20 to 6:00 is the weakest music: warm rather than frightening. There are no gulls; every recording was heard as laughter or crying by the checks for voices.
- Nobody has listened to the mix or watched it with human eyes. Not tested in Safari, Firefox or on a real phone.
