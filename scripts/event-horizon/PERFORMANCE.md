# Event Horizon · Playback report

## Twelve-minute film · 4c0a5076dbff

A full viewing of fce2e4a26dfe recorded fourteen intervals longer than 50 ms. Eleven overlapped a delay in a separate process. The three longest came close together just after 10:03. Short reruns of the same shots had been smooth.

The guided film now prepares exact full-size pictures on its existing WebGL renderer. A worker presents them on a second canvas while the page handles input, captions and sound. The renderer normally allows three unfinished WebGL draws. It can allow a fourth during startup and recovery, including when a busy GPU can just keep pace with the screen. A steady supply of pictures at the screen rate cannot fill an empty buffer by itself. In that case the player temporarily spaces some pictures across two refreshes while it rebuilds the reserve. When there is a healthy lead and sustained GPU pressure, it limits the backlog to two draws. When the display is late, it resumes at the current film time. There is no video compression, interpolation or change in running time.

In Chrome 159 on a Windows PC with an RTX 5090, we replayed the fourteen recorded delays by occupying the page’s main thread at the same points in six HD segments. The older build showed a gap over 50 ms in Chrome’s display events during ten interruptions. This build showed none during those same interruptions. The longest overlapping interval fell from 316.70 to 49.97 ms. The three clustered interruptions at 10:03 included 57 display events, up from six. Other gaps did occur outside those windows under GPU load. Chrome’s compositor events can include interface updates and cannot establish physical scanout.

A separate title-screen viewing on Auto ran for 720.02 seconds with narration, all twelve caption cues and no WebGL errors. The canvas stayed at 1920 × 1080. The graphics card was at least 95% busy in 158 of 176 system-wide samples. Film updates averaged 48.73 fps under this load. The median interval was 16.7 ms and the 95th percentile was 33.4 ms. Four gaps exceeded 100 ms. In the longest, both page and worker refreshes paused for 516.7 ms with 950 ms already prepared. Chrome’s longest compositor gap was 566.7 ms. The player can cover a busy page while Chrome continues displaying frames. It cannot make the browser present a picture during a stall of the display itself.

The queue is limited to 192 MiB of RGBA data, or 512 MiB on eligible desktop hardware. At 60 Hz, full HD and a large reserve, the player can prepare about one second of the film. At 4K the same byte limit fits at most sixteen pictures. The limits cover queued pixels. The browser also uses memory for the renderer, compositing and work in flight. A pause or camera change discards queued work.

The player uses the direct view during interaction and on devices without the required canvas or worker support. On eligible high-end desktops, Auto keeps the full-size guided film at its initial pixel dimensions and reduces the size of the reserve under sustained pressure. It adds room for eight pictures at a time as the display recovers. Other devices retain adaptive resolution. The fixed quality presets keep their original ray budgets. A whole-device stall or an interruption longer than the prepared sequence can still delay presentation.

## Frame pacing · fce2e4a26dfe

The previous release (223e156ca814) and this build ran side by side in Chrome 159 on an RTX 5090 with Direct3D 11. The benchmark alternated the two builds over 21 moving shots, then repeated them in reverse build order. Two independent runs gave 3,024 measured frames per build. Both used fixed 1920 × 1080 HD, a 0.15 integration step and the same 184-step limit.

| Render measurement | 223e156ca814 | fce2e4a26dfe |
| --- | ---: | ---: |
| Median CPU submission | 0.9 ms | 0.5 ms |
| Median GPU time | 7.115 ms | 4.488 ms |
| 95th percentile GPU time | 11.367 ms | 7.563 ms |
| 99th percentile GPU time | 11.934 ms | 8.234 ms |
| Longest GPU time | 12.799 ms | 9.218 ms |
| Draw calls at the two-camera crossing | 330 | 174 |
| Full-surface resolves in the 23 s lantern shot | 14 | 3 |
| Reflection mipmap rebuilds in that shot | 6 | 1 |

Median GPU time improved in every shot in both runs. The timers measure the rendering work. Animation intervals also include browser scheduling, system load and the display refresh rate.

In a separate real-time run at 1919 × 1080, the 22 seconds around the paired view took 1,320 frames. The median interval was 16.7 ms, the 95th percentile 16.8 ms and the maximum 16.9 ms. The earlier build created and deleted 37 textures on entry and 36 on exit. This one prepared 11 textures over eight preceding frames and created or freed zero on either cut. A direct seek into the paired view still initializes any missing textures on demand.

On desktop, an HD frame uses six 180-row strips. The larger scratch buffers trade about 154 MiB of additional texture space at native HD for fewer draw calls. The small-device and Ultra strip budgets are unchanged. The two-camera comparison adds about 26.4 MiB of reusable storage at this size for the half-size map, image and bloom. The paired set is released on a canvas size change. These estimates count texture formats and dimensions. Actual driver allocations vary. Automatic quality still responds to sustained slow rendering, while a brief cluster of late frames alone cannot trigger a resize.

### Camera stress checks

Each row combines ten separate 150-frame runs with a moving observer and fixed image quality. These include the rim, the lantern, the disk underside and the plunge.

| Mode | Frames | Mean rate | Worst interval | Intervals over 50 ms |
| --- | ---: | ---: | ---: | ---: |
| HD at 1920 × 1080 | 1,500 | 60.0 fps | 17.0 ms | 0 |
| Ultra at 3840 × 2160 | 1,500 | 60.0 fps | 17.1 ms | 0 |

In five uncached local visits per build, alternating the test order, median time from navigation to an enabled player was 3.979 s, compared with 4.256 s before. A click started the first completed draw in a median 18 ms. The longest interval across the first 90 animation callbacks of all five new-build visits was 21.5 ms.

### Complete cinematic run

A 1920 × 1080 HD run took 180.015 s with the score, English narration, captions and automatic paired camera enabled. The internal stereo output was recorded with browser screen recording off. Across 10,793 animation intervals the mean was 59.96 fps. Median, 95th and 99th percentiles were 16.7, 16.8 and 16.8 ms. One interval reached 116.7 ms at 30.45 s. At that point the render size and texture count were unchanged.

The pair appeared at 111.009 s and ended at 129.011 s. Comparing the stereo mix with the narration stem placed all 13 spoken lines within 21 ms of their cues. There were no WebGL errors.

Three fresh HD replays from 26 to 36 seconds each delivered 600 frames. The longest interval in those checks was 17.0 ms. The longer pause in the complete run did not recur. Results apply to the test hardware and load. Individual delays remain possible.

## Cinematic edition · 223e156ca814

The three-minute cut ran at 1920 × 1080 on an RTX 5090 in Chrome 159 on Windows. The timing run used the interactive WebGL player at normal speed, with the score, English voice, captions and bloom enabled. The player supplied a stereo recording through its internal audio output. Screen recording was disabled for this timing run.

| Measurement | Result |
| --- | ---: |
| Elapsed time | 180.0146 s |
| Animation intervals | 10,800 |
| Mean rate | 59.995 fps |
| Median / 95th percentile | 16.7 / 16.8 ms |
| Longest interval | 25.5 ms |
| Intervals over 50 ms | 0 |
| Spoken cues | 13 of 13 |
| Paired view, first and last transition | 111.009 / 129.011 s |
| WebGL errors | 0 |

A separate run with continuous full-size JPEG capture recorded four intervals above 50 ms. Screen capture and disk writes add overhead. These are single-machine measurements. The touch checks used emulation on the same hardware.

The voice file loads after selection. The default player still uses one lossless data download and retains the five fallback files. The checks in [TESTING.md](TESTING.md) cover the three film entries, the ending branches, shared links, and the independent voice and caption controls.

## Previous playback measurements

Build e0a19da75852. Measurements were taken in hardware-accelerated Chrome 159.0.8154.113 on Windows with **NVIDIA GeForce RTX 5090**, WebGL 2 and ANGLE over Direct3D 11. Each run used an isolated headless browser profile. The local web server ran on the same machine. Network load time will vary.

## Whole film

Each run played the entire twelve minutes at the default mass and speed in HD. The actual drawing buffer stayed at 1920 × 1080. The watch column is elapsed wall time between the first animation callbacks at or beyond film times 420 and 660 s. The reference integral is 239.99807 s.

| Run | Load s | Wall s | Watch s | Frames | FPS | Median ms | P95 ms | P99 ms | Over 50 ms | Over 100 ms | Max ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Warm, muted capture | 3.68 | 720.0078 | 240.0025 | 43197 | 59.995 | 16.7 | 16.8 | 16.8 | 0 | 0 | 17.6 |
| Cold, sound | 3.53 | 720.0078 | 240.0025 | 43197 | 59.995 | 16.7 | 16.8 | 16.8 | 0 | 0 | 17.5 |

Times are differences between animation frame timestamps, including scheduling delays. They measure pacing at a 60 Hz target. They cannot distinguish shader cost from a browser or system stall. The raw thresholds are greater than 50.1 and 100.1 ms, before decimal rounding. Load is from navigation to ready, before warm-up.

The warm run rendered five views before playback and recorded one compositor frame in 24 for muted review. The cold run opened a fresh browser with HTTP caching disabled, omitted the five warm-up views and recorded the Web Audio mix. The graphics driver and operating system can still cache work.

**Warm, muted capture** had no long frames.

**Cold, sound** had no long frames.

## Memory

Windows sampled the Chrome GPU process about every two seconds. Dedicated memory includes the driver and compositor. Heap values are the maximum sampled JavaScript heap. All memory entries use MiB. The slowest window is the five-second interval with the largest average frame time. Its memory value is the sample nearest the midpoint.

| Run | GPU peak | At rim, 374 s | At crossing, 420 s | Slowest window | Mean ms there | GPU there | Peak JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Warm, muted capture | 962.4 | 950.9 | 951.1 | 485–490 s | 16.67 | 951.1 | 100.5 |
| Cold, sound | 938.2 | 937.4 | 938.1 | 340–345 s | 16.67 | 937.4 | 101.0 |

## Demanding views

Each view was played twice, once in HD and once in Ultra at 3840 × 2160. Timing covers 150 animation intervals after 15 warm-up frames. The five trials starting at 418 s include the crossing. There was no screencast during these tests. The final column counts stalls over 50 ms in both resolutions combined.

| View | Start s | HD FPS | HD P95 ms | HD max ms | Ultra FPS | Ultra P95 ms | Ultra max ms | Stalls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Far side | 116 | 60.00 | 16.8 | 17.0 | 60.00 | 16.8 | 17.1 | 0 |
| Skimming | 169 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.9 | 0 |
| In | 418 | 60.00 | 16.7 | 16.8 | 60.00 | 16.8 | 16.8 | 0 |
| Around | 418 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.8 | 0 |
| Out | 418 | 59.99 | 16.8 | 16.8 | 60.00 | 16.8 | 17.0 | 0 |
| Blue rim | 418 | 60.00 | 16.8 | 17.1 | 59.99 | 16.8 | 17.0 | 0 |
| Seven | 418 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.9 | 0 |
| Brass close-up | 568 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.9 | 0 |
| Disk underside | 610.5838351137936 | 60.00 | 16.8 | 16.8 | 59.99 | 16.8 | 17.0 | 0 |
| Deep inside | 651 | 60.00 | 16.8 | 16.8 | 60.00 | 16.8 | 16.8 | 0 |

Ultra was measured only in these short trials. The full-length runs were HD. These results are specific to this computer. Performance on a physical phone, a television, an integrated GPU and other browser engines is unmeasured. Auto mode can lower resolution and reduce the number of disk intersections and sampling taps.

## Player and recovery

* Checked the sound switch, pause, resume, chapter changes, scrubbing in both directions, takeover, the frequency probe, resize, fullscreen, PNG export, flight links, direct views and return to a paused chapter. The first pixel of takeover turned the view by 0.160°. The probe straight behind at crossing read 0.47643×.
* A piloted outward burn went from r = 1.31200 to 1.30910. An emulated phone at 390 × 844 CSS pixels used touch drag, pinch and held thrust. Its radius went from 1.31200 to 1.31007 under thrust. The controller test used a standard Gamepad API fixture for D-pad, right stick, right trigger, A, B. Physical touch and gamepad hardware were not used.
* Forced WebGL context loss and recovery. A separate tab switch held film time at 411.4167 s while hidden and resumed to 411.7333 s on return. The restored context reported no WebGL error.
* First use of the optional star experiment added 8.28 s in its test. On return the saved observer, paused time, orientation, numbered drop and mode all matched.

## Experiments and screen sizes

These runs measured 150 frames each at 1920 × 1080 with the controls visible. All seven launches were changed together for the editor run. Max outward stayed engaged for the engine measurement.

| Experiment | FPS | Median ms | P95 ms | Max ms | Over 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Two clocks at the crossing | 59.99 | 16.7 | 16.8 | 16.8 | 0 |
| Station and clock graph | 60.00 | 16.7 | 16.8 | 16.8 | 0 |
| Seven altered launches | 59.99 | 16.7 | 16.8 | 16.9 | 0 |
| Maximum outward thrust | 60.00 | 16.7 | 16.8 | 16.8 | 0 |

Desktop and emulated touch sessions each entered Two clocks, Move the seven and Try to escape through the player. Both could return to the previous paused view. The checks also opened a link with two modified launches and the fourth lantern selected.

| Input | Emission radius at crossing | Spread with +5° | Peak speed relative to local free fall | Time to inner horizon with Max outward |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 5.26545 | 10.71643° | 99.95% of c | 26.6668 s |
| Touch | 5.26545 | 10.71643° | 99.95% of c | 26.6668 s |

The last column gives the simulated watch reading from r = 1.312. This interaction test ran at twice normal playback speed. The [physics report](PHYSICS.md) includes independent comparisons across the clock sequence and a separate set of engine cutoffs.

I checked 100 layouts covering 10 states at 10 viewport sizes. They span the title, experiment selector, both clocks, alignment, powered flight and their end states. The viewports in CSS pixels were 320 × 568, 390 × 844, 430 × 932, 568 × 320, 844 × 390, 1024 × 768, 768 × 1024, 1440 × 900, 1920 × 1080, 2560 × 1080.

## Listening to the clock

A signal check used the recorded stereo mix from the cold run, downmixed to mono. The prepared pulsar has a 395 Hz fundamental and an upper partial at 6.3 times that frequency. I used a fixed 808–1250 Hz band and compared its envelope with the level 50 ms earlier. I measured the geometric mean of the current level and any positive rise, keeping candidate peaks at least 0.5 s apart. This distinguishes the sharp attack of a pulsar note from a slowly swelling string note. I associated each predicted beat with the nearest peak and verified that no two beats used the same peak. I estimated pitch from the strongest new component between 850 and 1240 Hz relative to the preceding spectrum. The measurement has no access to the individual mixer channels.

There were 128 matched pulses over the intervals 360–402 s and 439–655 s. This excludes the deliberate rest near the outer horizon and the final withdrawal of sound near the inner horizon. The median of the first five measured intervals was 1.818 s. The last five had a median of 2.378 s. The 95th percentile absolute difference from expected spacing was 15.71 ms. The measured attacks trailed the calculated beat by a median of 35.36 ms, including the attack and recording delay.

Pitch-derived g fell from 0.48979 to 0.36805. The 95th percentile absolute difference from the tracked pulsar's g was 0.000124 and the largest was 0.000213. This checks audio playback against the ray table. It is separate from the independent light-path test.

## Sixty-second recording

The recording uses one continuous take of the player. A scripted turn of the lens follows In, Out and the seven lanterns. A one-second margin on each end gives the interval **06:30–07:30**. The camera uses the normal fall, clocks, lamp solutions, audio graph and display. The clock stays visible.

The compositor supplied 3600 timestamp intervals overlapping the minute with a longest interval of 17.20 ms. Encoding uses these times to sample the screen at 60 Hz without generated in-between images. The result has 3600 frames at 1920 × 1080, 60.000 s of H.264 video and 60.000 s of stereo AAC audio at 48000 Hz. The original 62 s acquisition had 0 animation intervals above the stall threshold.

See [the visual and listening notes](REVIEW.md), [physics results](PHYSICS.md) and [reproduction steps](TESTING.md).
