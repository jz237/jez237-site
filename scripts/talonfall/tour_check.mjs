import assert from 'node:assert/strict';
import { stops, pilot, demoFlight } from '../../games/2026-12-10/talonfall/js/tour.js';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js';
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js';

assert.equal(stops.length,91);
let route,run,longest=0;
for (const [i,stop] of stops.entries()) {
  assert.ok(!stop.title.includes('undefined'),stop.title);
  if (stop.route) {
    const direct = demoFlight(stop);
    if (route !== stop.route) run = direct;
    route = stop.route;
    const {a} = run;
    assert.ok(a.isDemo);
    assert.ok(a.s >= stop.start && a.s < stop.start+2, stop.title);
    assert.equal(a.s,direct.a.s,stop.title);
    if (stop.title==='Prism Channel') assert.ok(a.secret);
    if (stop.route==='port') assert.ok(!a.secret);
    if (stop.start>=760) assert.equal(a.branch,stop.branch,stop.title);
    let seconds=0;
    while (a.s < stop.end && a.phase !== 'lost' && seconds<60) {
      run.step(1/60,pilot(a,stop));
      seconds += (a.slow?1/.36:1)/60;
      a.fx.length=0;
    }
    assert.ok(a.hp>0 && a.s>=stop.end,stop.title+' stalled after '+seconds);
    longest=Math.max(longest,seconds);
  } else {
    const sim=createSim({mode:'demo',isDemo:true,ranked:false,startRegion:stop.region,
      tourStage:stop.index,bossOnly:stop.boss,difficulty:'normal',seed:202612+i});
    const ai=createDemoAI(),s=sim.state;
    let frames=0;
    for(let frame=0;frame<60*stop.duration;frame++) {
      sim.step([ai.compute(s,0)]);
      if(stop.boss?s.boss:s.stage===(stop.stage??null))frames++;
    }
    assert.ok(frames>180,stop.title+' visible for '+frames+' frames');
    assert.ok(s.isDemo && !s.ranked);
  }
}
console.log(stops.length+' destinations passed, longest 3D section '+longest.toFixed(1)+'s');
