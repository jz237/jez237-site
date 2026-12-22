# Physics results
Live GPU map: `test/physics.mjs`. Independent reference: `tools/reference.py` (Mino-time constants of motion in ingoing Kerr
coordinates; no shared code or formulation with the film's Kerr-Schild Hamiltonian tracer). Raw: evidence/physics/.

Every row of the brief's table is reproduced. Three things were re-derived and settled:
1. "Inward (-r)" means straight at the coordinate centre. Two other readings (the coordinate vector -d/dr; the gradient of r)
   give the same black region but different "behind" values and lantern spreads (75.5 and 84.6 degrees at -3,663 s instead of 62.6).
   Only the centre reading matches all rows, so the brief is right and that is what the film uses.
2. The last lantern row (27 degrees at +234 s, r 0.46): the spread grows about 1 degree per second there. At r = 0.46 exactly
   (234.7 s) it is 26.8. At exactly 234.0 s it is 26.1. The brief rounded the seconds.
3. The brief's position formula x+iy = (r - ia) e^{i phi} does not belong to its own l vector, which needs (r + ia). This only
   relabels azimuth by a function of r. Lanterns are all placed at the same r, so nothing visible changes. The film keeps the brief's label.
4. 366.30 s per GM/c^3 is 74.37 million Suns; 74.4 is that number rounded. The film holds the 366.30 s clock, so the fall is 239.998 s.
Bug found by its own test: sustained extreme burns inside produced NaN and the first version of the test let NaN pass. Both fixed.
5. Gas colour (test A2c): the shift of every disk hit is compared on the GPU with a double-precision geodesic for orbiting and plunging gas.
   The first version failed: near the horizon the formula divided by a quantity that passes through zero, so part of a brilliant inner arc
   was wrong. It is now written regular on both sides, and the tracer hands over the exact radius and direction at the midplane.
   Error now: median 0.1%, 95th percentile 0.3%, at r = 10, 3, 1.7, 1.601, 1.2 and 0.8.
