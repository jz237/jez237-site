// Convert measurements to the accompanying physics report. This is a
// private evidence output until the rendered report is reviewed for release.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {evidence} from './browser.mjs'
import {makeFall,M_SEC,MASS,landmarks} from '../src/kerr.js'
import {tidalRadius} from '../src/tidal.js'
import assert from 'node:assert/strict'
const file=name=>JSON.parse(readFileSync(resolve(evidence,name+'.json')))
const gpu=file('gpu-physics'),continuity=file('continuity'),ref=file('independent'),ret=file('interpolation')
const build=gpu.build,fall=makeFall(),m=landmarks(.8)
assert.equal(build,continuity.build)
assert.equal(build,ret.build)
const rings=file('rings'),source=file('sky-time'),caps=file('caps'),exp=file('experiments')
const independentTrials=file('trial-reference')
const {editor,station}=independentTrials
assert.equal(editor.count,707)
assert.equal(station.count,21)
for(const data of [rings,source,caps,exp,independentTrials])assert.equal(data.build,build)
const sky=source.summary,dual=exp.readings[0]
const capError=Math.max(...caps.results.flatMap(r=>r.compare.flatMap(c=>c.plate.map(x=>x.error))))
const coast=exp.flight[0],cut=exp.flight.find(q=>q.burn===2.3),powered=exp.flight.at(-1)
const rows=gpu.table.filter(p=>p.a===.8)
const at=r=>rows.find(p=>p.r===r)
const ss=gpu.table.filter(p=>p.a===0)
const target=[
  [30,28174,.3,7,.80],[10,5281,2.2,17,.69],[6,2373,4.3,24,.63],[3,758,9.1,35,.55],
  [2,368,12.8,42,.50],[1.6,240,15.3,46,.48],[1.2,133,18.3,51,.44],[.8,51,22.7,57,.40],
  [.5,9,27.1,63,.37],[.42,2,29.1,65,.36]
]
const fixed=(v,n=2)=>Number(v).toFixed(n)
const table=target.map(([r,time,black,radius,g])=>{
  const q=at(r)
  return [r,time,fixed((fall.duration-fall.atRadius(r).tau)*M_SEC,2),black,fixed(q.percent),radius,fixed(q.radius),fixed(g,2),fixed(q.behind,5)].join(' | ')
}).join('\n')
const aims=[63,42,12.8,3.2,0,3.3,6.7,11,27,27]
const images=ret.reference.map((p,k)=>{
  const independent=ref.samples.find(s=>Math.abs(s.sec-p.s)<.0001)
  const error=Math.abs(p.spread-aims[k])
  if(k!==8)assert.ok(error<.5)
  assert.ok(Math.abs(p.spread-independent.spread)<.001)
  const sec=p.s>0?'+'+fixed(p.s,p.s>234?5:0):p.s
  return [sec,fixed(p.r,7),aims[k],fixed(p.spread,5),fixed(independent.spread,5),fixed(error,4)].join(' | ')
}).join('\n')
const zero=ref.samples.find(x=>x.sec===0)
const max=k=>Math.max(...gpu.table.map(x=>x[k]))
const sum=k=>gpu.table.reduce((n,x)=>n+x[k],0)
const timing=continuity.sequences.map(({view,diffs})=>[
  view.toUpperCase(),fixed(diffs.find(x=>x.s===0).avgDifference,5),
  fixed(Math.max(...diffs.map(x=>x.avgDifference)),5),
  fixed(Math.max(...diffs.map(x=>x.percentOver24)),5)
].join(' | ')).join('\n')
const inter=ret.metrics
const extremes=gpu.table.map(item=>item.peakTest)
assert.ok(extremes.every(x=>x.g>0&&x.convergence<.02))
const peakWorst=key=>Math.max(...extremes.map(t=>t[key]))
const rim=at(1.6).peakTest
const probe=rim.shifts[0]
let spinText=''
if(existsSync(resolve(evidence,'ring-spins.json'))){
  const sweep=file('ring-spins')
  assert.equal(sweep.build,build)
  const groups=sweep.rows.filter(q=>q.layer===5).map(centre=>{
    const hits=[...sweep.rows,...sweep.offsets].filter(q=>q.r===centre.r&&q.spin===centre.spin)
    assert.ok(hits.every(q=>q.invalid===0&&!q.absent.length&&!q.missed))
    const checked=k=>hits.filter(q=>q.layer===k).flatMap(q=>q.checks)
    const fourth=checked(4),fifth=checked(5)
    const maximum=list=>fixed(100*Math.max(...list.map(s=>s.err.position)),5)+'%'
    assert.ok(fifth.length>0&&fifth.every(s=>s.convergence&&s.selected))
    return [fixed(centre.spin),centre.r,centre.w+' × '+centre.h,fourth.length,maximum(fourth),fifth.length,maximum(fifth)].join(' | ')
  })
  assert.equal(groups.length,6)
  spinText=[
    'The lab test changes the spin and recomputes the observer, horizon and disk for each run. At spins 0 to 0.95 the test compares pixel centres. At 0.99 it adds all eight offsets for the fifth crossing and up to 18 samples per offset for the fourth. Each maximum refers only to the stated sample.',
    '',
    'Spin | Observer r | Frame | Fourth samples | Max fourth error | Fifth samples | Max fifth error',
    '---:|---:|---:|---:|---:|---:|---:',
    ...groups,'',''
  ].join('\n')
}
let rotatedText=''
if(existsSync(resolve(evidence,'ring-rotated.json'))){
  const rotated=file('ring-rotated')
  assert.equal(rotated.build,build)
  const rows=[...rotated.rows,...rotated.offsets]
  assert.ok(rows.every(q=>!q.invalid&&!q.missed&&!q.absent.length))
  const centres=rotated.rows.filter(q=>q.layer===5)
  assert.ok(centres.length===4&&centres.every(q=>q.count>0))
  const hits=rows.filter(q=>q.layer===5).flatMap(q=>q.checks)
  assert.ok(hits.every(q=>q.selected&&q.err&&q.convergence))
  const maximum=fixed(100*Math.max(...hits.map(q=>q.err.position)),5)
  rotatedText=`I repeated the check with a tilted camera and different fields of view. Both HD views and the 1365 × 767 view used a reduced tracing grid. The 923 × 483 view used the full grid. All ${hits.length} fifth-image hits in these four views matched and the largest position error was ${maximum}%.\n\n`
}
const allRays=[...rings.rows,...rings.offsets]
const fifthRows=allRays.filter(row=>row.layer===5)
const fifths=fifthRows.flatMap(row=>row.checks)
const centres=rings.rows.filter(row=>row.layer===5).reduce((s,row)=>s+row.count,0)
const guarded=fifthRows.reduce((s,row)=>s+row.guarded,0)
const absent=allRays.reduce((s,row)=>s+row.absent.length,0)
assert.ok(fifths.every(p=>p.selected&&p.err&&p.convergence))
assert.ok(guarded>0&&absent===0&&rings.paired.length===4)
const maxFifth=Math.max(...fifths.map(t=>t.err.position))
const refFifth=Math.max(...fifths.map(t=>t.convergence.position))
const lines=`# Event Horizon · Physics check

Build ${build}. The measurements below use the released viewing code or its HD tracing shader. Tests that change the scenery are named explicitly. Hardware, real-time clock readings, memory and the recording method are in [the playback report](PERFORMANCE.md).

## The clock

For dimensionless spin 0.8 the two horizons are at 1.6 and 0.4. The equatorial prograde ISCO is at ${fixed(m.isco,6)}. The equatorial photon radii are ${fixed(m.pro,6)} and ${fixed(m.retro,6)}. The horizon generator rotates at ${fixed(m.omega,2)} and the surface gravity is ${fixed(m.kappa,4)} in inverse mass units.

The reference observer falls from rest at infinity at colatitude 80°, with zero axial angular momentum. The time to fall between radii comes from integrating (r² + a² cos² θ) / √[2r(r² + a²)] with respect to radius. Using 366.30 s as one unit, that gives **${fixed(M_SEC*fall.duration,7)} s** from the outer to the inner horizon. An independent massive-particle integration gives ${fixed(ref.duration,7)} s. The film uses 240 s for that interval. The difference is ${fixed(1000*(240-ref.duration),2)} ms.

At ${MASS} million solar masses one length unit is approximately ${fixed(1.47662504*MASS,3)} million km. All radii below are Kerr radial coordinates. The coordinate radius need not equal a proper distance or the radius of a Euclidean sphere with the same surface area.

## The dark sky and light from behind

The brief's targets are marked **ref**. Time in seconds is remaining observer proper time. The dark percentage counts equal-solid-angle directions with no light from infinity, ignoring foreground emission. The equivalent angular radius is arccos(1 − 2f) for dark fraction f. A separate single-pixel view measures g exactly straight behind. The frequency ratio is received divided by emitted.

r | Seconds ref | Seconds | Dark % ref | GPU % | Radius ref ° | GPU ° | g ref | GPU g
---:|---:|---:|---:|---:|---:|---:|---:|---:
${table}

The largest angular-radius difference is ${fixed(Math.max(...target.map(([r,,,radius])=>Math.abs(at(r).radius-radius))),3)}°. The largest g difference is ${fixed(Math.max(...target.map(([r,,,,g])=>Math.abs(at(r).behind-g))),5)}. Both lie inside the requested tolerances of 1° and 0.02.

For the nonrotating limit, the GPU gave **${fixed(ss[0].radius,3)}° at r = 2** and **${fixed(ss[1].radius,3)}° at r = 6**. The targets were 42.1° and 24.2°.

| r | Peak sampled g | Smallest % of the full sky carrying half the bolometric light |
| ---: | ---: | ---: |
${[1.6,.9,.5,.42].map(r=>[r,fixed(at(r).maxG,3),fixed(at(r).halfPct,5)].join(' | ')).join('\n')}

This last comparison uses a uniform bolometric sky with weights g⁴. The peak is a sample, especially close to the inner boundary. The film integrates visible light from a nonuniform sky. At r = 1.6 a 279.8 nm line directly behind would arrive at ${fixed(279.8/at(1.6).behind,1)} nm. At r = 0.42 the 154.9 nm line there would arrive at ${fixed(154.9/at(.42).behind,1)} nm.

## Independent checks on the light paths

The viewer constructs a local frame with metric-orthogonal inward, up and spinward axes. The shader uses conserved quantities and a regularized inverse-radius equation in a Mino parameter. It integrates the spatial direction, Kerr–Schild time delay and equatorial events. The radial potential classifies rays on either side of the critical curve. No sphere is placed in the scene.

For comparison, a separate double-precision Cartesian Hamiltonian integrator advances position and covariant momentum in Kerr–Schild time. It follows rays to large radius or capture. Both calculations use the same starting event and local direction. On ${gpu.table.length} equal-area maps of ${gpu.width} × ${gpu.width/2} pixels, it checked ${gpu.trials} seeded directions per map, ${gpu.trials*gpu.table.length} total. There were **${sum('mismatch')} classification disagreements** and ${sum('nan')} nonfinite map entries.

| Error against the Cartesian tracer | Largest per-map 95th percentile | Largest sample |
| --- | ---: | ---: |
| Source direction, degrees | ${fixed(max('p95Deg'),6)} | ${fixed(max('worstDeg'),6)} |
| First disk hit, radius | ${fixed(max('p95Disk'),6)} | ${fixed(max('maxDisk'),6)} |
| First disk hit, KS delay in M | ${fixed(max('p95Delay'),6)} | ${fixed(max('worstDelay'),6)} |
| First disk hit, frequency ratio | ${fixed(max('p95DiskG'),6)} | ${fixed(max('worstDiskG'),6)} |

Largest sampled sky g error was ${max('worstG').toExponential(3)}. The disk comparison used ${sum('firstHits')} matched first hits on escaping rays. There were ${sum('missing')} reference first hits missing from that sample of the GPU map. The sample tests the resolved image. Near critical orbits small errors in direction can be strongly amplified. Neither finite precision nor a finite grid can resolve infinitely many windings.

### Rays near the critical curve

The random sample can miss the narrowest part of the rim. I also picked the highest-g pixel of each map and repeated the Cartesian trace with a quarter of the usual step. All ${extremes.length} were escaping rays in that calculation. Their largest relative g discrepancy was ${fixed(100*peakWorst('relative'),4)}%. Halving the Cartesian step from half to a quarter changed these source directions by at most ${fixed(peakWorst('convergence'),6)}°.

The angles below measure disagreement at the **distant source**, where a tiny change in the eye direction can go around the hole an extra time. The rim itself is located using the radial potential in the observer’s direction.

| Spin | Radius | GPU g | Cartesian g | Difference in source direction | Largest source change from a 0.01-pixel step | Captured steps out of 4 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${gpu.table.map(({a,r,maxG,peakTest:p})=>[a,r,fixed(maxG,5),fixed(p.g,5),fixed(p.offset,3)+'°',fixed(Math.max(...p.shifts[0].sourceAngles.filter(x=>x!==null)),2)+'°',p.shifts[0].captured].join(' | ')).join('\n')}

At the outer horizon the peak ray's source direction differed by ${fixed(rim.offset,3)}°. Moving one hundredth of a map pixel in four cardinal directions gave a change up to ${fixed(Math.max(...probe.sourceAngles),2)}° among the escaping rays. The shadow captured ${probe.captured} of those four rays. The largest source discrepancy in this targeted test was ${fixed(peakWorst('offset'),2)}°. Thus the frequency and silhouette can be accurate while a particular star within an unresolved thin image is uncertain. The player uses footprint filtering and multiple samples at these gradients. It cannot reconstruct arbitrarily thin copies.

### Higher images and source clocks

We sampled the detailed player at ${rings.w} × ${rings.w/2}, looking inward from radii 24 and 8. At the centre of each pixel the first pass looks up three images on the reduced grid. The player retraces steep gradients, rays with a third crossing and pixels whose footprint reaches the critical curve. At the curve it traces the centre and eight off-centre directions.

A double-precision Cartesian Hamiltonian tracer follows the same detector coordinates. The first table includes every fourth and fifth crossing detected at pixel centres. Position error is the distance between the two source locations divided by the reference radius. Delay is in units of GM/c³.

Observer r | Hit | Compared / detected | Median position error | Largest position error | Median delay error | Median absolute g error
---:|---:|---:|---:|---:|---:|---:
${rings.rows.map(({r,layer,summary:q})=>[r,layer,q.found+' / '+q.n,fixed(q.medPosition*100,5)+'%',fixed(q.worstPosition*100,5)+'%',fixed(q.medDelay,6),fixed(q.medG,6)].join(' | ')).join('\n')}

The earlier check sampled 18 rays per row. The following comparison uses the saved GPU positions and the new ones at those same detector coordinates, both against the finer reference.

Observer r | Hit | Earlier worst pixel (x, y) | Previous error | Same ray now | Largest error among the original 18
---:|---:|---|---:|---:|---:
${rings.paired.map(({r,layer,worst:p,afterMax})=>[r,layer,[p.x,p.y].join(', '),fixed(p.before*100,3)+'%',fixed(p.after*100,5)+'%',fixed(afterMax*100,5)+'%'].join(' | ')).join('\n')}

The independent search traced ${guarded.toLocaleString('en-US')} directions in a narrow band around the critical curve, including directions with no GPU hit. It found ${absent} missing fourth or fifth events there. Separately, every one of the ${fifths.length} fifth hits (${centres} centres and ${fifths.length-centres} offset samples) was selected by the renderer and matched a reference hit. The largest source position error was ${fixed(maxFifth*100,5)}%. Halving the reference step changed those reference positions by at most ${fixed(refFifth*100,6)}%. These are finite tests of source positions. They do not establish a bound at every spin or a minimum apparent width for a ring. A nearer opaque crossing can hide the fifth completely. Lite normally stops at three images. A paused lab close-up at 0.2° or below can use all five.

${rotatedText}${spinText}For variable stars and jets we compare the finite limit of tKS + r along each incoming ray. The reference tracer uses three remote cutoffs and extrapolates the leading inverse-distance term. Its final extrapolations differ by at most ${fixed(sky.convergence,7)} M. Across ${sky.all.n} escaping directions the median absolute epoch error was ${fixed(sky.all.median,6)} s, the 95th percentile ${fixed(sky.all.p95,6)} s and the maximum ${fixed(sky.all.max,6)} s. On the ${sky.sources.n} targeted landmark rays the maximum was ${fixed(sky.sources.max,6)} s. These are single-ray tests. Filtering still averages subpixel variation.

At the poles we use two overlapping stereographic charts. Both catalogue sizes matched all ${caps.results[0].count.reduce((a,b)=>a+b)} common star positions, powers and temperature classes in the test region. Across three angular footprints, two caps and both sizes the largest sum of absolute differences in filtered flux was ${fixed(capError*100,3)}% of the reference flux.

## Seven independent emission events

At each prescribed horizon event, we boost the local falling frame by the stated vertical and spinward velocity, then integrate a massive source in both directions. The light-cone solve varies two incoming angles and emission time until the past photon and source positions coincide. The table stores local directions, emitted times, beam areas and shifts. Turning the lens cannot make the seven rays coincide.

The independent calculation uses DOP853, time-first vectors, a complex-step derivative of the metric contraction and a separately integrated falling eye. The shipped table selects the image branch. Each initial guess is perturbed before solving. The two final rows deliberately test the two readings of the rounded reference separately.

Seconds from crossing | Actual r | Ref ° | Player ° | DOP853 ° | Absolute difference from ref °
---:|---:|---:|---:|---:|---:
${images}

**At exactly +234 s the separation misses the 0.5° tolerance.** At that instant the observer is still at r = 0.4669482. The specified 0.46 is reached at +${fixed(ref.radiusTime,6)} s. There the separation rounds to 27°. This is the only out-of-tolerance row. The trajectory is left unchanged.

The independent solution placed the coincident image ${fixed(zero.fromIn,5)}° from straight in, with spread ${zero.spread.toExponential(3)}°. Rotating only lantern 1's launch azimuth by +5° gave **${fixed(zero.changed,5)}°**. The seven emission events occurred at coordinate times ${zero.emission.map(n=>fixed(n,1)).join(', ')} in M relative to the observer's crossing.

Lantern | 1 | 2 | 3 | 4 | 5 | 6 | 7
---|---:|---:|---:|---:|---:|---:|---:
Target g | 0.86 | 0.72 | 0.57 | 0.46 | 0.42 | 0.41 | 0.37
Computed g | ${zero.g.map(g=>fixed(g,5)).join(' | ')}

At ${ret.events} projection times we also compared ${ret.images} interpolated images with fresh, finer Cartesian solves. The largest pointing difference was ${fixed(inter.deg.max,6)}° and the largest absolute g difference was ${fixed(inter.g.max,7)}. The largest emission-time difference was ${fixed(inter.time.max,6)} M near the change to the stationary platform. The 95th percentile of that difference was ${inter.time.p95.toExponential(3)} M.

## Experiments and camera

**Two clocks.** At equal Kerr–Schild coordinate time the two watches report different proper times since departure. The station stays fixed at r = 8.65. Its image comes from an earlier emission on the same world line. At 00:40 in the demonstration the falling observer reaches r = 1.6. The station still receives light sent at r = ${fixed(dual.emissionRadius,5)} with g = ${fixed(dual.g,6)}.

Elapsed film s | Falling watch s | Station watch s | Watch at emission s | Radius at emission | g
---:|---:|---:|---:|---:|---:
${exp.readings.map(q=>[q.t,fixed(q.falling,3),fixed(q.station,3),fixed(q.signal,3),fixed(q.emissionRadius,5),fixed(q.g,6)].join(' | ')).join('\n')}

The left watch holds its last modeled value after the inner horizon at 00:56. For 180 instants we solved the station image again with a smaller step. The largest differences were ${fixed(exp.clockError,8)} s on the emission watch and ${exp.frequencyError.toExponential(3)} in g.

A separate DOP853 run integrated the falling world line from the horizon, located the station and measured its clock from the metric. It used the player’s coordinate times and perturbed station images to select a light path. Across ${station.count} observations the largest differences were ${station.max.stationSeconds.toExponential(3)} s on the station watch, ${station.max.fallingSeconds.toExponential(3)} s on the falling watch and ${fixed(station.max.sentSeconds*1e6,2)} microseconds on the delayed signal. The largest pointing difference was ${station.max.directionDeg.toExponential(3)}°.

**Move the seven.** Each control rotates one source world line around the spin axis and solves again for the light that arrives at the camera. The table gives the angular diameter at the horizon with only one launch changed at a time.

Lantern | −5° | +5°
---:|---:|---:
${exp.offsets.map(([a,b],i)=>[i+1,fixed(a.angle,5)+'°',fixed(b.angle,5)+'°'].join(' | ')).join('\n')}

The independent solver started each lamp on the exact horizon generator and followed its image in 0.1° launch steps to both ends of the slider, without using the player’s angle as a guess. Across ${editor.count} settings the largest differences were ${editor.max.directionDeg.toExponential(3)}° in direction, ${editor.max.spreadDeg.toExponential(3)}° in spread and ${editor.max.frequency.toExponential(3)} in g. These are seven separate sweeps with the other six launches fixed.

**Try to escape.** At r = 1.312 the unpowered watch has ${fixed(coast.elapsed,5)} s left. A separate integration of the unpowered trajectory gave ${fixed(station.coast,5)} s. With the maximum outward command held to the end it lasts ${fixed(powered.elapsed,5)} s. Cutting that same command after 2.3 s leaves ${fixed(cut.coast,5)} s of coasting. The display continually estimates what would happen after an immediate cutoff. In ${exp.flight.length-1} cutoff tests the largest difference from subsequently flying to the stopping event was ${fixed(Math.max(...exp.flight.map(x=>x.error)),7)} s. Speed is limited to 0.9995 c relative to the local frame falling from rest at infinity. The results apply to this engine model.

**Camera.** At 60 samples per second the seven remain in frame and their screen diameter decreases strictly until 07:00 and increases afterwards throughout the 06:42–07:10 lens hold. The automated check covers both edits, two motion settings and three aspect ratios. The peak turn rate of the final station view is ${fixed(exp.peak,3)}°/s. Both the pulsar and the centre of the main binary return to within 0.01 pixels of their 01:06 positions in a 1920 × 1080 projection. The view holds still from 11:53 through the fade.

## Continuity, controls and invariance

Each heading used ${continuity.w} × ${continuity.h} frames every 0.01 s from −0.12 through +0.12 s. The difference is mean absolute change per 8-bit RGB channel against the preceding frame. Pixel motion around the rim can be large even during a small step.

Heading | Mean change into crossing | Largest mean change | Largest % of pixels changing by 24 or more
---|---:|---:|---:
${timing}

With mass multiplied by ten, ${continuity.geometry.filter(x=>x.identicalMass).length} of ${continuity.geometry.length} rendered images were bit-identical and remaining watch times scaled by ten. With True Light toggled, ${continuity.geometry.filter(x=>x.sameRays).length} of ${continuity.geometry.length} comparisons had identical ray attachments, poses and beacon directions. Their final colours differed.

The seeded engine test tried 1,000 interior states and thrusts. None increased in radius. The smallest decrease was 2.04735 × 10⁻⁵ in the test step. Additional burns in 16 combinations of start radius and orientation reached the inner stopping boundary. All 100 spin settings from 0.00 through 0.99 passed the finite-table and crossing tests. These are numerical tests over sampled cases. See [the modeling limits](LEDGER.md) for long or extreme piloted trajectories.

## The separate star experiment

The Newtonian disruption estimate R★(M/M★)⅓ gives r ≈ ${fixed(tidalRadius,3)} for the ten-solar-radius giant and ${fixed(tidalRadius/10,3)} for a solar-radius star. Capture depends on the orbit and spin. The experiment fixes the original black hole and follows 257 timelike trajectories across one equatorial diameter. The central specific energy is 0.971 and the central angular momentum is 0.003 above the prograde capture threshold. Initial velocities are parallel transported to first order. The sampling is nonuniform, so counting captured tracers is not an estimate of swallowed mass.

A finer-step check finds simultaneous intersections of two stream branches in Kerr–Schild time. The outer family occurs from 461.5 to 511.5 M with a peak relative speed of 0.05959 c near r = 30.19. The inner family occurs from 752 to 756.5 M with a peak of 0.63849 c near r = 5.30. The station sees the delayed images of those events. The stellar model estimates light from the shocks and follows ten outgoing tracer packets. It omits pressure, full hydrodynamics and stellar self-gravity.

The motivation for following curved streams and looking for self-intersections is discussed in [General Relativistic Stream Crossing in Tidal Disruption Events](https://arxiv.org/abs/2112.03918) and [Physics Today’s account of tidal disruption](https://physicstoday.aip.org/features/the-tidal-disruption-of-stars-by-supermassive-black-holes). The trajectory choices and numbers above are specific to this experiment.

See [testing and capture instructions](TESTING.md) for how to reproduce the measurements.
`
const markdown=lines.split('\n').map(line=>line.includes('|')&&!line.startsWith('|')?'| '+line+' |':line).join('\n')
writeFileSync(resolve(evidence,'PHYSICS.md'),markdown)
console.log('Report',build,markdown.length)
