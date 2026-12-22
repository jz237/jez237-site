# Performance of the released build (Chrome 159, Direct3D 11 on Windows)
| Machine | Size, setting | What was run | Frame time | Late frames | Cold load |
|---|---|---|---|---|---|
| RTX 4080 SUPER | 1920x1080 High | whole film, uninterrupted, new browser | median 17.7 ms, worst stretch p95 18.2 | 0 over 34 ms | 13.6 s |
| RTX 4080 SUPER | 3840x2160 Ultra, adapting | whole film again, new browser | median 17.7 ms, worst stretch p95 35.3 | 236 over 34 ms of about 40,000, longest 124 ms | 14.2 s |
| RTX 5090 | 1920x1080 High | eight marks, 4 s each | 16.7 ms, p95 16.8; card busy 1.6 to 9.1 ms | 0 | not timed |
| RTX 5090 | 3840x2160 Ultra, adapting | eight marks, 4 s each | 16.7 ms; p95 33 at 02:00, 03:10, 04:32, else 16.8; card busy 6 to 27 ms before adapting | 60 over 25 ms | not timed |
| Radeon 8060S (integrated, Linux) | 1920x1080 High | development machine | about 8 to 25 ms of work | not measured | about 8 s |

The 4080 test display ran at about 57 Hz, so 17.6 ms is every refresh met. Heaviest view: the close look at the early lantern near 04:32.
By a real clock the horizon-to-end fall took 240.003 s and 240.005 s. Browser memory stayed between 57 and 79 MB of script heap.
The full twelve minutes were not run on the 5090; it was in use by other work until the end.
