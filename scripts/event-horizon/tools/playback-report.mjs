// Summarize findings from completed test runs. The listening and visual
// review notes live in REVIEW.md because those require a separate human check.
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {evidence} from './browser.mjs'
const load=f=>JSON.parse(readFileSync(resolve(evidence,f+'.json')))
const {warm,cold,isolated,clip}=load('timing')
const {timing,probed}=load('clip/recording')
const controls=load('controls/interaction'),giant=load('giant/test'),tabs=load('visibility')
const trialFrames=load('trial-frames')
const trials=load('trials/trials'),layout=load('screens/layout'),models=load('experiments')
const tests=name=>trials.checks.filter(x=>x.name===name).map(x=>x.data)
const powered=tests('outward thrust at 2x')
const edits=tests('launch 1 +5 degrees')
const comparisons=tests('at the shared KS time')
const sizes=Array.from(new Set(layout.report.map(x=>x.width+' × '+x.height)))
const states=Array.from(new Set(layout.report.map(x=>x.name)))
assert.equal(layout.report.length,sizes.length*states.length)
assert.ok(layout.report.every(entry=>entry.clipped.length===0))
for(const key of [edits,powered,comparisons])assert.equal(key.length,2)
assert(powered.every(x=>x.high.r<x.cut.r&&x.end.r<x.high.r&&!x.end.playing&&Math.abs(x.end.r-.4)<1e-6))
assert(edits.every(x=>Math.abs(x.gap-10.716431)<.00001))
assert(comparisons.every(x=>Math.abs(x.seen-5.26545)<.00002))
const hd=load('frames-1920'),ultra=load('frames-3840')
const build=warm.build
const audio=probed.streams.find(s=>s.codec_type==='audio')
const signals=load('audio')
for(const t of [cold,clip,isolated,timing,signals,controls,giant,tabs,hd,ultra,trials,layout,models,trialFrames].filter(Boolean))assert.equal(build,t.build)
const long=[['Warm, muted capture',warm],['Cold, sound',cold]]
if(isolated)long.push(['Playback only',isolated])
for(const [,t] of long){
  assert.deepEqual(t.resolution,[1920,1080])
  assert.equal(t.browser,warm.browser)
  assert.ok(!/swiftshader|llvmpipe|software/i.test(t.gpu))
  assert.ok(Math.abs(t.watchSeconds-240)<.1)
}
assert(giant.pass&&tabs.start.hidden&&tabs.start.t===tabs.end.t&&tabs.resumed.playing)
const outcome=name=>controls.checks.find(x=>x.name===name).detail
const thrust=outcome('outward burn'),touch=outcome('touch thruster')
const f=(x,d=1)=>x.toFixed(d)
const row=(...values)=>'| '+values.join(' | ')+' |'
const gpuName=warm.gpu.match(/NVIDIA GeForce RTX [\d]+(?: Ti)?/)?.[0]||warm.gpu
const shots={wide:'Far side',disk:'Skimming',in:'In',around:'Around',out:'Out',rim:'Blue rim',meeting:'Seven',lantern:'Brass close-up',underside:'Disk underside',inside:'Deep inside'}
const hardware=hd.views.map((v,i)=>{
  const u=ultra.views[i]
  assert.equal(v.name,u.name)
  assert.equal(v.frames,150)
  assert.equal(u.frames,150)
  return row(shots[v.name],v.t,f(v.fps,2),f(v.p95),f(v.max),f(u.fps,2),f(u.p95),f(u.max),v.stalls50+u.stalls50)
}).join('\n')
const stalls=long.map(([name,t])=>'**'+name+'** '+(t.stalls.length?(t.stalls.length===1?'had one long frame at ':'had long frames at ')+t.stalls.map(q=>f(q.t,2)+' s ('+f(q.ms)+' ms)').join(', ')+'.':'had no long frames.')).join('\n\n')
const lines=`# Event Horizon · Playback report

Build ${build}. Measurements were taken in hardware-accelerated Chrome ${warm.browser} on Windows with **${gpuName}**, WebGL 2 and ANGLE over Direct3D 11. Each run used an isolated headless browser profile. The local web server ran on the same machine. Network load time will vary.

## Whole film

Each run played the entire twelve minutes at the default mass and speed in HD. The actual drawing buffer stayed at 1920 × 1080. The watch column is elapsed wall time between the first animation callbacks at or beyond film times 420 and 660 s. The reference integral is 239.99807 s.

| Run | Load s | Wall s | Watch s | Frames | FPS | Median ms | P95 ms | P99 ms | Over 50 ms | Over 100 ms | Max ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${long.map(([k,t])=>row(k,f(t.load*.001,2),f(t.wallSeconds,4),f(t.watchSeconds,4),t.stats.count,f(t.fps,3),f(t.stats.p50),f(t.stats.p95),f(t.stats.p99),t.stats.stalls50,t.stats.stalls100,f(t.stats.max))).join('\n')}

Times are differences between animation frame timestamps, including scheduling delays. They measure pacing at a 60 Hz target. They cannot distinguish shader cost from a browser or system stall. The raw thresholds are greater than 50.1 and 100.1 ms, before decimal rounding. Load is from navigation to ready, before warm-up.

The warm run rendered five views before playback and recorded one compositor frame in 24 for muted review. The cold run opened a fresh browser with HTTP caching disabled, omitted the five warm-up views and recorded the Web Audio mix. The graphics driver and operating system can still cache work.${isolated?' The playback-only run warmed the same views and left the sound, screen recorder and GPU counters off. All three recorded animation timestamps.':''}

${stalls}

## Memory

Windows sampled the Chrome GPU process about every two seconds. Dedicated memory includes the driver and compositor. Heap values are the maximum sampled JavaScript heap. All memory entries use MiB. The slowest window is the five-second interval with the largest average frame time. Its memory value is the sample nearest the midpoint.

| Run | GPU peak | At rim, 374 s | At crossing, 420 s | Slowest window | Mean ms there | GPU there | Peak JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${long.map(([k,t])=>{
 const m=value=>value?f(value.vram):'—'
 return row(k,m(t.peakMemory),m(t.atRim),m(t.atMeeting),t.slowest.t+'–'+(t.slowest.t+5)+' s',f(t.slowest.mean,2),m(t.slowestMemory),f(t.peakHeap.used))
}).join('\n')}

## Demanding views

Each view was played twice, once in HD and once in Ultra at 3840 × 2160. Timing covers 150 animation intervals after 15 warm-up frames. The five trials starting at 418 s include the crossing. There was no screencast during these tests. The final column counts stalls over 50 ms in both resolutions combined.

| View | Start s | HD FPS | HD P95 ms | HD max ms | Ultra FPS | Ultra P95 ms | Ultra max ms | Stalls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${hardware}

Ultra was measured only in these short trials. The full-length runs were HD. These results are specific to this computer. Performance on a physical phone, a television, an integrated GPU and other browser engines is unmeasured. Auto mode can lower resolution and reduce the number of disk intersections and sampling taps.

## Player and recovery

* Checked the sound switch, pause, resume, chapter changes, scrubbing in both directions, takeover, the frequency probe, resize, fullscreen, PNG export, flight links, direct views and return to a paused chapter. The first pixel of takeover turned the view by ${f(outcome('first pixel of takeover')*180/Math.PI,3)}°. The probe straight behind at crossing read ${outcome('outward sky probe')}.
* A piloted outward burn went from r = ${f(thrust[0],5)} to ${f(thrust[1],5)}. An emulated phone at 390 × 844 CSS pixels used touch drag, pinch and held thrust. Its radius went from ${f(touch[0],5)} to ${f(touch[1],5)} under thrust. The controller test used a standard Gamepad API fixture for ${giant.gamepad.join(', ')}. Physical touch and gamepad hardware were not used.
* Forced WebGL context loss and recovery. A separate tab switch held film time at ${f(tabs.start.t,4)} s while hidden and resumed to ${f(tabs.resumed.t,4)} s on return. The restored context reported no WebGL error.
* First use of the optional star experiment added ${f(giant.experimentLoadMs*.001,2)} s in its test. On return the saved observer, paused time, orientation, numbered drop and mode all matched.

## Experiments and screen sizes

These runs measured 150 frames each at 1920 × 1080 with the controls visible. All seven launches were changed together for the editor run. Max outward stayed engaged for the engine measurement.

| Experiment | FPS | Median ms | P95 ms | Max ms | Over 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
${trialFrames.views.map(q=>row(q.name,f(q.fps,2),f(q.p50),f(q.p95),f(q.max),q.stalls50)).join('\n')}

Desktop and emulated touch sessions each entered Two clocks, Move the seven and Try to escape through the player. Both could return to the previous paused view. The checks also opened a link with two modified launches and the fourth lantern selected.

| Input | Emission radius at crossing | Spread with +5° | Peak speed relative to local free fall | Time to inner horizon with Max outward |
| --- | ---: | ---: | ---: | ---: |
${powered.map((x,i)=>row(i?'Touch':'Desktop',f(comparisons[i].seen,5),f(edits[i].gap,5)+'°',f(100*x.end.beta,2)+'% of c',f(x.end.t,4)+' s')).join('\n')}

The last column gives the simulated watch reading from r = 1.312. This interaction test ran at twice normal playback speed. The [physics report](PHYSICS.md) includes independent comparisons across the clock sequence and a separate set of engine cutoffs.

I checked ${layout.report.length} layouts covering ${states.length} states at ${sizes.length} viewport sizes. They span the title, experiment selector, both clocks, alignment, powered flight and their end states. The viewports in CSS pixels were ${sizes.join(', ')}.

## Listening to the clock

A signal check used the recorded stereo mix from the cold run, downmixed to mono. The prepared pulsar has a 395 Hz fundamental and an upper partial at 6.3 times that frequency. I used a fixed 808–1250 Hz band and compared its envelope with the level 50 ms earlier. I measured the geometric mean of the current level and any positive rise, keeping candidate peaks at least 0.5 s apart. This distinguishes the sharp attack of a pulsar note from a slowly swelling string note. I associated each predicted beat with the nearest peak and verified that no two beats used the same peak. I estimated pitch from the strongest new component between 850 and 1240 Hz relative to the preceding spectrum. The measurement has no access to the individual mixer channels.

There were ${signals.count} matched pulses over the intervals 360–402 s and 439–655 s. This excludes the deliberate rest near the outer horizon and the final withdrawal of sound near the inner horizon. The median of the first five measured intervals was ${f(signals.firstSpacing,3)} s. The last five had a median of ${f(signals.lastSpacing,3)} s. The 95th percentile absolute difference from expected spacing was ${f(signals.p95SpacingErrorMs,2)} ms. The measured attacks trailed the calculated beat by a median of ${f(signals.peakLagMs,2)} ms, including the attack and recording delay.

Pitch-derived g fell from ${f(signals.firstG,5)} to ${f(signals.lastG,5)}. The 95th percentile absolute difference from the tracked pulsar's g was ${f(signals.p95Error,6)} and the largest was ${f(signals.maxError,6)}. This checks audio playback against the ray table. It is separate from the independent light-path test.

## Sixty-second recording

The recording uses one continuous take of the player. A scripted turn of the lens follows In, Out and the seven lanterns. A one-second margin on each end gives the interval **06:30–07:30**. The camera uses the normal fall, clocks, lamp solutions, audio graph and display. The clock stays visible.

The compositor supplied ${timing.compositorFrames} timestamp intervals overlapping the minute with a longest interval of ${f(timing.maxInterval*1000,2)} ms. Encoding uses these times to sample the screen at 60 Hz without generated in-between images. The result has ${timing.frameCount} frames at ${timing.resolution.join(' × ')}, ${f(timing.videoSeconds,3)} s of H.264 video and ${f(timing.audioSeconds,3)} s of ${audio.channels===2?'stereo':'mono'} AAC audio at ${audio.sample_rate} Hz. The original 62 s acquisition had ${clip.stats.stalls50} animation intervals above the stall threshold.

See [the visual and listening notes](REVIEW.md), [physics results](PHYSICS.md) and [reproduction steps](TESTING.md).
`
writeFileSync(resolve(evidence,'PERFORMANCE.md'),lines)
console.log('Playback report',build,long.length,'runs')
