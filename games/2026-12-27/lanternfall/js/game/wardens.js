// The wardens. One sleeps in the last chamber of each hollow; the director wakes it with begin().
import { Kit, NOT_HERE } from './warden-kit.js'; import { PLAIN } from './signs-say.js';
import { Carillon } from './warden-carillon.js';
import { Precentor } from './warden-precentor.js';
import { Auger } from './warden-auger.js';
import { Organ } from './warden-organ.js';
import { Unlit } from './warden-unlit.js';
import { Escapement } from './warden-escapement.js';
import { Gardener } from './warden-gardener.js';
import { Tempest } from './warden-tempest.js';
import { Other } from './warden-other.js';
import { FirstSinger } from './warden-firstsinger.js';
import { OldYear } from './warden-oldyear.js'; import { Engine } from './warden-engine.js'; import { LayFigure } from './warden-layfigure.js'; import { Housekeeper } from './warden-housekeeper.js'; import { Nocturne } from './warden-nocturne.js'; import { engrave } from './warden-nocturne-body-paper.js';
import * as THREE from '../../vendor/three.module.min.js'; import { inView } from '../world/props-batch.js';
const BOX = new THREE.Box3(), B1 = new THREE.Box3(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4();
const KINDS = { escapement: Escapement, gardener: Gardener, tempest: Tempest, other: Other, firstsinger: FirstSinger, carillon: Carillon, precentor: Precentor, auger: Auger, organ: Organ, unlit: Unlit, oldyear: OldYear, engine: Engine, layfigure: LayFigure, housekeeper: Housekeeper, nocturne: Nocturne };
export function createWardens(G) {
  const made = {}; let kit = null, cur = null, announced = false, hid = false, askT = 0; const ball = new THREE.Sphere(), still = new THREE.Vector3(), up = () => cur && cur.state !== 'dead' && cur.state !== 'gone', solid = (p, r, v) => { if (up()) cur.solid?.(p, r, v || still.set(0, 0, 0)); };
  solid.says = p => !up() || cur.state === 'dying' ? PLAIN : cur.hull?.(p) || NOT_HERE; // what a shot is told that met its body
  G.events.on('warden-start', () => { announced = true; });
  // The ball a sleeping warden fits in, with room to stir; never more than its chamber
  function measure() {
    BOX.makeEmpty(); for (const s of [cur.g, cur.f]) { s.updateMatrixWorld(); s.traverseVisible(o => { if (!o.isMesh) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M1); if (Math.abs(M1.determinant()) > 1e-9) BOX.union(B1.copy(g.boundingBox).applyMatrix4(M2.multiplyMatrices(o.matrixWorld, M1))); } else BOX.union(B1.copy(g.boundingBox).applyMatrix4(o.matrixWorld)); }); }
    const most = Math.max(cur.rad.x, cur.rad.y, cur.rad.z); if (BOX.isEmpty()) ball.set(cur.C, most); else { BOX.getBoundingSphere(ball); ball.radius = ball.radius * 1.15 + 3; if (!(ball.radius < most)) ball.set(cur.C, most); }
  }
  // Asleep behind rock or out of the picture, it is not drawn. Asked before every drawn frame, so photo mode finds it too
  const wake = () => { if (hid) { hid = false; cur?.show(true); } }; G.gfx.preRender.push(() => { wake(); if (cur?.state === 'sleep' && cur.g.visible && !inView(ball.center, ball.radius)) { cur.show(false); hid = true; } });
  const put = level => { kit ||= new Kit(G); announced = false; const k = level.warden?.kind; if (!KINDS[k]) { cur = null; return; } cur = made[k] ||= new KINDS[k](kit); cur.load(level); hid = false; askT = 0; measure(); if (!G.colliders.includes(solid)) G.colliders.push(solid); };
  // Its places whose time has not come, for the sights alone: to be looked at, never to be met. Gathered five times a second
  const asleep = []; let sleepT = 0;
  function rest(dt) {
    if ((sleepT -= dt) > 0) return; sleepT = .2; asleep.length = 0; if (!cur || cur.state !== 'enter' && cur.state !== 'fight' || cur.hidden) return;
    for (const p of cur.parts) { if (!cur.sleeps(p)) continue; let over = false; for (const q of cur.parts) if (q.armed && q.alive && q.pos.distanceToSquared(p.pos) < q.radius * q.radius) { over = true; break; } if (!over) asleep.push(p); } if (cur.cord) asleep.push(cur.cord);
  }
  const api = {
    asleep, get current() { return cur; }, get active() { return !!cur && (cur.state === 'enter' || cur.state === 'fight' || cur.state === 'dying'); }, get name() { return cur?.name || ''; }, get title() { return cur?.title || ''; }, get health() { return cur ? cur.health : 0; }, get phase() { return cur ? cur.phase : 0; }, get phases() { return 3; }, get pos() { return cur?.pos || null; },
    load(level, rest) { if (rest && level.warden?.kind === 'nocturne') return engrave(G.gfx, rest).then(rest).then(gone => { if (!gone) put(level); }); put(level); /* at once: a relight goes on from here in the same breath */ },
    begin() { if (!cur || cur.state !== 'sleep') return; if (!announced) G.events.emit('warden-start', { kind: cur.kind, name: cur.name, title: cur.title }); wake(); cur.begin(); },
    // After a relight: a warden that can go on from the part already won does so (only the First Singer, so far)
    resume(n) { if (cur?.resume && n > 1) cur.resume(n); },
    update(dt) { if (!cur || dt <= 0) return; wake(); cur.update(cur.state === 'dying' ? dt / G.pace.time : dt); /* an end is cut to its sound, and the last song to its bells: it takes as long at every pace */ kit.update(dt); rest(dt); if (cur.state === 'sleep' && (askT -= dt) < 0 && cur.g.visible) { askT = 3; measure(); } },
    reset() { hid = false; asleep.length = 0; sleepT = 0; cur?.reset(); kit?.clear(); cur = null; }
  };
  return api;
}
