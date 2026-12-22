# Review log
The builder could not see images directly. Pictures were judged by a vision model (GPT-6.2 Sol) asked for faults, and its claims were
checked against pixel values, ray data or a second render before anything was changed. Scores are that model's, 1 to 10. Jez has not judged it yet.

| Round | Worst fault named | Found to be | Changed | After |
|---|---|---|---|---|
| Sky 1-4 | soft smoke, straight seams | nearest-star switch and an angle wrap; shadows only at voxel size | shadow volumes plus short exact shadow rays, pillars, cavities | nebula 3 → 6 |
| Disk edge | staircase silhouette | slab was an infinite cone, so level rays had arbitrary entry points | correct entry, clip to the disk | smooth |
| Light and colour | lanterns invisible, whites clipped, pink sky | two-pixel points, no focal-length gain, tone curve too bright | real point-source gain, own lantern power, long shoulder | far shot 7 → 9 |
| Convergence | seven not countable | true spread is 3 degrees there | the lens narrows with them, opens just after | 7 of 7 counted |
| Gas | satin, fabric | sheared too long; near gas magnified | shorter life, threads, cubic magnification, slope light | skim 5 → 8 |
| Gas colour | green and violet gas | magnesium line of the disk outshone cool gas | lines cut, warmer outer disk | ember, gold, blue-white |
| Rim | broken white patches, then notches | **wrong physics**: gas shift divided by a term that is zero at the horizon | regular form, exact radius and direction from the tracer, new test A2c | error 0.1% |
| Deep inside | white staircase | gas path cut across the hole and was then stretched to r = 3 to 6 | path taken in angle and radius | 6 → 9 |
| Motion | (stills could not show it) | early lantern strobed the frame at 1:41; lens jumped at 4:44 | lantern lit only for its scene; tracks joined | one jump left: the cut at 11:00 |
| Windows | would not start | 17 textures where Direct3D allows 16; sky shader 17 s to compile | tables merged, shader split in three | 2 to 4 s |
| Windows load | 87 s from cold on an RTX 4080 SUPER | the driver unrolled every noise loop of one sky shader (64 s for its first draw) | loops the compiler cannot unroll | 13.5 s |
| Near the horizon | straight seams in the lower light fan | the light's direction and radius were guessed from the ends of its path; height above the plane was ignored | tracer records direction at entry, midplane and exit; turning point solved exactly; true Kerr radius | continuous |

Before and after: evidence/pairs. Unscripted views: evidence/rand (seed in evidence/unscripted-seed.txt; first five kept).
Bloom off: evidence/nobloom. It holds.

## Still short
- Second images of the lanterns are not drawn. Light crossing the disk more than three times is dropped.
- Gas in one frame shares one outgoing-light delay per ray, taken at entry to the gas.
- The nearest gas in the skim is softer than the gas a little farther off.
- Lone, dim directions exist at the crossing (deep red sky behind, mostly empty).
- The stream of the sacrificed star is a ribbon with strands, not a fluid.
- Tested in Chrome only. Phone size and touch were emulated.
