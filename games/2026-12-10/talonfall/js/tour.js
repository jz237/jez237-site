// Demo flights own their simulation. No loadout, replay, checkpoint or score writer.
import { REGIONS, BOSS_DEFS } from './config.js?v=21';
import { STAGE } from './ground.js?v=21';
import { createHorizon, FINISH } from './horizon.js?v=21';
import { createRun, LIMIT, WINGS } from './arcade.js?v=21';
import { solidOf, craftExtent, exitFrom } from './solids.js?v=21';

export const stops = [];
function flight(group, route, mode, branch, wing, places) {
  for (const [title, start, end] of places) {
    stops.push({ group, route, mode, branch, wing, title, start, end });
  }
}
const ocean = 'Ocean to Orbit', vesper = 'Vesper Run';
flight(ocean, 'dive', 'story', -1, 0, [
  ['Carrier launch', 0, 200], ['Coral Strait', 200, 815],
  ['Pearl Trench', 815, 1330], ['Prism Channel', 1330, 1660]
]);
flight(ocean, 'port', 'story', 1, 2, [
  ['Port Meridian', 815, 1700], ['Stormwall', 1700, 2200],
  ['Stratosphere', 2200, 2600], ['Orbital Belt', 2600, 3050],
  ['Inversion Arch', 3050, 3450], ['Helix Station', 3450, 3970],
  ['Helix Core', 3970, 4310], ['Reentry', 4310, 4800], ['Carrier landing', 4800, FINISH]
]);
flight(vesper, 'falls', 'vesper', -1, 1, [
  ['Aurelia Gorge', 0, 760], ['Thunder Falls', 760, 1740]
]);
flight(vesper, 'rift', 'vesper', 1, 0, [
  ['Ember Rift', 760, 1740], ['Vector Tunnel', 1740, 2250],
  ['Vesper City', 2250, 2620], ['Cloud Sea', 2620, 3170],
  ['Midnight Reach', 3170, 3540], ['Solaris Ark', 3540, 3820], ['Core Escape', 3820, LIMIT]
]);
const extra = 'Flight challenges';
flight(extra, 'free', 'free', -1, 2, [['Free flight · Trench flyby', 935, 1250]]);
flight(extra, 'trial', 'trial', 1, 1, [['Time trial · Coastal sprint', 220, 1100]]);
flight(extra, 'endless', 'endless', 1, 0, [['Endless · Island chains', 0, 860]]);
flight(extra, 'survival', 'survival', 1, 2, [['Survival · Fleet defense', 195, 780]]);

const stageName = { tunnel:'Transit Tunnel', hall:'Machine Hall', sky:'Above the Clouds', cave:'Deep Cavern' };
for (const r of REGIONS) {
  const group = 'Campaign · Act ' + r.act;
  const title = 'R' + String(r.id).padStart(2,'0') + ' · ' + r.name;
  stops.push({ group, title, region:r.id, duration:8 });
  STAGE[r.id].forEach((stage, index) => {
    stops.push({ group, title:title + ' / ' + stageName[stage], region:r.id, stage, index, duration:9 });
  });
  if (r.id % 3 === 0) {
    const boss = BOSS_DEFS.find(b => b?.act === r.act);
    stops.push({ group, title:boss.name, region:r.id, boss:r.act, duration:16 });
  }
}

// Fly the same controls as a player. Pick a lane before the fork, match the
// next ring's altitude, and acquire the exposed target during station fights.
export function pilot(a, stop) {
  const boss = a.phase === 'duel' || a.phase === 'boss';
  const next = boss ? a.targets.find(t => t.hp > 0) : a.hoops.find(o => !o.checked);
  const fork = a.horizon ? 815 : 760;
  const choose = !a.loop && a.s > fork - 60 && a.s <= fork;
  const bypass = stop.route === 'port' && next?.secret;
  const steer = (x, k=.33) => Math.max(-1, Math.min(1, x * k));
  // Aim for the next ring, then fly around anything solid on the way (v5.5: obstacles cannot be flown through).
  let tx = bypass ? -5 : next?.x ?? 0, ty = next?.y ?? 0, gain = .33, evade = false;
  // Plan with the wings level across and banked up and down, since dodging banks the craft.
  const width = WINGS[a.wing]?.width ?? 1;
  const level = { hx: craftExtent({ bank:0 }, width).hx, hy: craftExtent({ bank:.35 }, width).hy };
  const ahead = a.hazards.concat(a.enemies.filter(e => e.structure))
    .filter(h => h.s - a.s > -1 && h.s - a.s < a.speed * 1.25 + 10 && solidOf(h)).sort((p, q) => p.s - q.s);
  for (const h of ahead) {
    const o = solidOf(h), gap = h.s - a.s;
    const now = exitFrom(o, a.x, a.y, level, 1.1), aim = exitFrom(o, tx, ty, level, 1.1);
    if (!now && !aim) continue;
    [tx, ty] = now ? exitFrom(o, a.x, a.y, level, 1.6) : aim;
    gain = .75; evade = !!now && o.shape === 'col' && gap < a.speed * .4;
    break;
  }
  const mx = choose && !evade ? stop.branch : steer(tx - a.x, gain);
  const mz = steer(a.y - ty, gain);
  const special = a.pulse > 0 && !a.pulseCd && (a.hp < 4 || a.rear > 1 || a.mode === 'survival')
    && a.shots.some(b => b.foe && Math.abs(b.s-a.s) < 24);
  const boost = a.mode === 'trial' || (!boss && !choose && a.fuel > .35 &&
    (a.s % 420 < 85 || a.phase === 'escape') && a.s > 140);
  const roll = !a.rollCd && (evade || a.rear > 2.5);
  const intent = choose ? (stop.branch < 0 ? 'Banking left at the fork' : 'Banking right at the fork')
    : boss ? (next?.core ? 'Targeting the exposed core' : 'Breaking the outer locks')
    : a.rolling ? 'Rolling clear' : gain > .5 ? 'Steering around an obstacle' : a.sub > .25 ? 'Navigating the submerged ruins'
    : next?.rescue ? 'Recovering a pilot' : next?.secret && !bypass ? 'Entering the hidden channel'
    : a.horizon && !a.loop && a.s > 4930 ? 'Lining up for touchdown'
    : a.lock ? 'Tracking an interceptor' : a.thrust > .5 ? 'Afterburners engaged'
    : next ? 'Following the ring path' : 'Scanning the route';
  return {mx, mz, fire:true, special, boost, roll, intent};
}

export function demoFlight(stop, cycle=0) {
  const run = stop.mode === 'vesper' ? createRun(stop.wing, 'easy') :
    createHorizon({mode:stop.mode, wing:stop.wing, gear:2, seed:432 + (['endless','survival'].includes(stop.mode) ? cycle : 0), difficulty:'easy'});
  const a = run.a;
  a.isDemo = true;
  if (stop.mode === 'free') a.view = 'flyby';
  // Seek with the pilot so direct entries have the same terrain, formations
  // and boss state as a continuous flight. Suppress offscreen audio and FX.
  for (let i=0; a.s < stop.start && a.phase !== 'lost' && i<15000; i++) {
    run.step(1/60, pilot(a,stop));
    a.fx.length = 0;
  }
  return run;
}
