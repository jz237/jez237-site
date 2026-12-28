// The wardens. One sleeps in the last chamber of each hollow; the director wakes it with begin().
import { Kit } from './warden-kit.js';
import { Carillon } from './warden-carillon.js';
import { Precentor } from './warden-precentor.js';
import { Auger } from './warden-auger.js';
import { Organ } from './warden-organ.js';
import { Unlit } from './warden-unlit.js';
import { Escapement } from './warden-escapement.js';
import { Gardener } from './warden-gardener.js';
import { Tempest } from './warden-tempest.js';
const KINDS = { escapement: Escapement, gardener: Gardener, tempest: Tempest, carillon: Carillon, precentor: Precentor, auger: Auger, organ: Organ, unlit: Unlit };
export function createWardens(G) {
  const made = {}; let kit = null, cur = null, announced = false, seen = true; const solid = (p, r, v) => { if (cur && cur.g.visible && cur.state !== 'dead' && cur.state !== 'gone') cur.solid?.(p, r, v); };
  G.events.on('warden-start', () => { announced = true; });
  const api = {
    get current() { return cur; }, get active() { return !!cur && (cur.state === 'enter' || cur.state === 'fight' || cur.state === 'dying'); }, get name() { return cur?.name || ''; }, get title() { return cur?.title || ''; }, get health() { return cur ? cur.health : 0; }, get phase() { return cur ? cur.phase : 0; }, get phases() { return 3; }, get pos() { return cur?.pos || null; },
    load(level) { kit ||= new Kit(G); announced = false; const k = level.warden?.kind; if (!KINDS[k]) { cur = null; return; } cur = made[k] ||= new KINDS[k](kit); cur.load(level); seen = true; if (!G.colliders.includes(solid)) G.colliders.push(solid); },
    begin() { if (!cur || cur.state !== 'sleep') return; if (!announced) G.events.emit('warden-start', { kind: cur.kind, name: cur.name, title: cur.title }); cur.show(true); cur.begin(); },
    update(dt) { if (!cur || dt <= 0) return; cur.update(dt); kit.update(dt); if (cur.state === 'sleep') { const on = G.world.sees(cur.C, Math.max(cur.rad.x, cur.rad.y, cur.rad.z)); if (!on) cur.show(false); else if (!seen) cur.show(true); seen = on; } }, // asleep behind rock, it is not drawn
    reset() { cur?.reset(); kit?.clear(); cur = null; }
  };
  return api;
}
