# Event Horizon · Playback report

Build 41b3d2d0820f. Measurements were taken in hardware-accelerated Chrome 159.0.8154.113 on Windows with **NVIDIA GeForce RTX 5090**, WebGL 2 and ANGLE over Direct3D 11. Each run used an isolated headless browser profile. The local web server ran on the same machine. Network load time will vary.

## Whole film

Each run played the entire twelve minutes at the default mass and speed in HD. The actual drawing buffer stayed at 1920 × 1080. The watch column is elapsed wall time between the first animation callbacks at or beyond film times 420 and 660 s. The reference integral is 239.99807 s.

| Run | Load s | Wall s | Watch s | Frames | FPS | Median ms | P95 ms | P99 ms | Over 50 ms | Over 100 ms | Max ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Warm, muted capture | 11.40 | 720.0075 | 240.0026 | 43106 | 59.869 | 16.7 | 16.8 | 16.8 | 9 | 6 | 333.3 |
| Cold, sound | 8.25 | 720.0078 | 240.0026 | 43157 | 59.940 | 16.7 | 16.8 | 16.8 | 4 | 3 | 283.4 |
| Playback only | 7.07 | 720.0084 | 240.0024 | 43191 | 59.987 | 16.7 | 16.8 | 16.8 | 1 | 0 | 66.6 |

Times are differences between animation frame timestamps, including scheduling delays. They measure pacing at a 60 Hz target. They cannot distinguish shader cost from a browser or system stall. The raw thresholds are greater than 50.1 and 100.1 ms, before decimal rounding. Load is from navigation to ready, before warm-up.

The warm run rendered five views before playback and recorded one compositor frame in 24 for muted review. The cold run opened a fresh browser with HTTP caching disabled, omitted the five warm-up views and recorded the Web Audio mix. The graphics driver and operating system can still cache work. The playback-only run warmed the same views and left the sound, screen recorder and GPU counters off. All three recorded animation timestamps.

**Warm, muted capture** had long frames at 38.65 s (150.0 ms), 90.66 s (200.0 ms), 90.82 s (50.2 ms), 118.94 s (66.6 ms), 233.87 s (216.6 ms), 420.97 s (333.3 ms), 452.97 s (283.4 ms), 453.14 s (100.0 ms), 462.35 s (116.6 ms).

**Cold, sound** had long frames at 41.10 s (116.7 ms), 373.23 s (50.1 ms), 392.70 s (233.3 ms), 632.45 s (283.4 ms).

**Playback only** had one long frame at 515.84 s (66.6 ms).

## Memory

Windows sampled the Chrome GPU process about every two seconds. Dedicated memory includes the driver and compositor. Heap values are the maximum sampled JavaScript heap. All memory entries use MiB. The slowest window is the five-second interval with the largest average frame time. Its memory value is the sample nearest the midpoint.

| Run | GPU peak | At rim, 374 s | At crossing, 420 s | Slowest window | Mean ms there | GPU there | Peak JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Warm, muted capture | 670.5 | 661.4 | 661.8 | 450–455 s | 18.05 | 661.8 | 82.5 |
| Cold, sound | 657.4 | 648.9 | 657.4 | 630–635 s | 17.67 | 648.8 | 88.0 |
| Playback only | — | — | — | 515–520 s | 17.01 | — | 82.8 |

## Demanding views

Each view was played twice, once in HD and once in Ultra at 3840 × 2160. Timing covers 150 animation intervals after 15 warm-up frames. The five trials starting at 418 s include the crossing. There was no screencast during these tests. The final column counts stalls over 50 ms in both resolutions combined.

| View | Start s | HD FPS | HD P95 ms | HD max ms | Ultra FPS | Ultra P95 ms | Ultra max ms | Stalls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Far side | 116 | 60.00 | 16.8 | 16.8 | 59.99 | 16.8 | 16.8 | 0 |
| Skimming | 169 | 60.00 | 16.8 | 16.9 | 60.00 | 16.8 | 16.8 | 0 |
| In | 418 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.8 | 0 |
| Around | 418 | 60.00 | 16.8 | 16.9 | 60.00 | 16.8 | 16.9 | 0 |
| Out | 418 | 60.00 | 16.8 | 16.9 | 59.99 | 16.8 | 17.3 | 0 |
| Blue rim | 418 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.8 | 0 |
| Seven | 418 | 60.00 | 16.8 | 16.9 | 60.00 | 16.8 | 16.8 | 0 |
| Brass close-up | 568 | 60.00 | 16.8 | 17.0 | 60.00 | 16.8 | 16.9 | 0 |
| Deep inside | 651 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.8 | 0 |

Ultra was measured only in these short trials. The full-length runs were HD. These results are specific to this computer. Performance on a physical phone, a television, an integrated GPU and other browser engines is unmeasured. Auto mode can lower resolution and reduce the number of disk intersections and sampling taps.

## Player and recovery

* Checked the sound switch, pause, resume, chapter changes, scrubbing in both directions, takeover, the frequency probe, resize, fullscreen, PNG export, flight links, direct views and return to a paused chapter. The first pixel of takeover turned the view by 0.160°. The probe straight behind at crossing read 0.47643×.
* A piloted outward burn went from r = 1.30372 to 1.30040. An emulated phone at 390 × 844 CSS pixels used touch drag, pinch and held thrust. Its radius went from 1.30496 to 1.30277 under thrust. The controller test used a standard Gamepad API fixture for D-pad, right stick, right trigger, A, B. Physical touch and gamepad hardware were not used.
* Forced WebGL context loss and recovery. A separate tab switch held film time at 411.4333 s while hidden and resumed to 411.7499 s on return. The restored context reported no WebGL error.
* First use of the optional star experiment added 12.28 s in its test. On return the saved observer, paused time, orientation, numbered drop and mode all matched.

## Listening to the clock

A signal check used the recorded stereo mix from the cold run, downmixed to mono. The prepared pulsar has a 395 Hz fundamental and an upper partial at 6.3 times that frequency. I located energy peaks in a fixed band and estimated pitch from the strongest new component between 850 and 1240 Hz relative to the preceding spectrum. The measurement has no access to the individual mixer channels.

There were 128 matched pulses over the intervals 360–402 s and 439–655 s. This excludes the deliberate rest near the outer horizon and the final withdrawal of sound near the inner horizon. The median of the first five measured intervals was 1.818 s. The last five had a median of 2.392 s. The 95th percentile absolute difference from expected spacing was 19.27 ms. The envelope peaks trailed the calculated beat by a median of 42.83 ms, including the attack and recording delay.

Pitch-derived g fell from 0.48979 to 0.36805. The 95th percentile absolute difference from the tracked pulsar's g was 0.000121 and the largest was 0.000441. This checks audio playback against the ray table. It is separate from the independent light-path test.

## Sixty-second recording

The recording uses one continuous take of the player. A scripted turn of the lens follows In, Out and the seven lanterns. A one-second margin on each end gives the interval **06:30–07:30**. The camera uses the normal fall, clocks, lamp solutions, audio graph and display. The clock stays visible.

The compositor supplied 3601 timestamp intervals overlapping the minute with a longest interval of 17.25 ms. Encoding uses these times to sample the screen at 60 Hz without generated in-between images. The result has 3600 frames at 1920 × 1080, 60.000 s of H.264 video and 60.000 s of stereo AAC audio at 48000 Hz. The original 62 s acquisition had 0 animation intervals above the stall threshold.

See [the visual and listening notes](REVIEW.md), [physics results](PHYSICS.md) and [reproduction steps](TESTING.md).
