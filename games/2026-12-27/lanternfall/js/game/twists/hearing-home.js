// The way home through the Covered House, on tiptoe. Nothing falls, nothing follows, nothing sings. The curtains of the bed have parted, and room by room, as one comes near, the sheets slide off without a sound, one after the other, the lamp in it lights, and it stands there as it was before they left.
// One moth flies ahead, never far, and shows the way: past the piano, under the chandelier, out at the door. Another sits on the glass for as long as nothing is heard of the ship. Noise makes it fly up and something turn over in its sleep; more than that never happens. Every room passed so is worth 400, all of them 2000 more.
// createHome(G, T) -> { on, rooms: [{ zone, k 0..1 how far it is uncovered, quiet }], door 0..1 (the front door, for whoever has built it), lead: where the moth is that flies ahead, load, update, reset }
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, smooth } from '../../core/noise.js';
import { outside } from '../../world/zones.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), NEAR = 38, WARM = new THREE.Color(1, .80, .50), PAST = { piano: [[31, -5, 37], [26.5, -9, 22], [21, -14, 6], [16.5, -17.5, -9], [14, -18, -22], [6, -15, -33], [-7, -11.5, -37], [-22, -7, -40], [-37, -3.6, -45]] } /* in this room the way leads round the great thing, not through the middle */, PERCH = [-.42, -.30, -.90, .3, .55] /* on the glass, low and to the left: x, y, z before the eye, turned, how large */, GREY = new THREE.Color(.62, .74, 1), DAWN = new THREE.Color(1, .80, .62), LOUD = new Set(['shot', 'heavy', 'blast', 'comet', 'carve', 'bump']); // a boost is only a sigh
export function createHome(G, T) {
  const gfx = G.gfx, H = { on: false, rooms: [], door: 0, quiet: 0 }; let level = null, cur = 0, way = [], wayL = [], lead = null, leadS = 0, pace = 0, was = null, upT = 0, moth = null, restT = 0, scored = false, t = 0;
  const kept = s => s.room && s.off < 0;
  function sit() { const L = G.moths?.list; if (!L?.length || moth) return; let b = null, bd = 1e9; for (const m of L) { if (m === lead) continue; const d = m.pos.y < -900 ? 1e6 : m.pos.distanceToSquared(G.player.pos); if (d < bd) { bd = d; b = m; } } if (!b) return; const P = G.player; if (bd > 900) { b.pos.copy(P.pos).addScaledVector(P.fwd, 16).addScaledVector(P.up, 4).addScaledVector(P.right, -5); b.was.copy(b.pos); b.age = 0; } b.home ||= { p: b.pos.clone(), r: 2, glow: 1 }; b.at = PERCH; b.mode = 'come'; b.from.copy(b.pos); b.t = 0; b.dur = clamp(b.pos.distanceTo(P.pos) / 7, 1.6, 4); moth = b; }
  function up() { if (!moth) return; const m = moth; moth = null; m.mode = 'away'; m.t = 0; m.from.copy(m.pos); m.dur = 2.6; }
  const heard = n => {
    if (!LOUD.has(n.kind)) return; restT = 0; up(); upT = 2.6; for (const r of H.rooms) if (r.here || r.near) r.quiet = false; let s = null, sd = 70; for (const q of T.cloth.list) if (q.off < 0 && !q.lamp) { const d = q.at.distanceTo(n.pos); if (d < sd) { sd = d; s = q; } } if (s && s.turn <= 0) { T.cloth.stir(s); G.audio.play('sheet-stir', { pos: s.at, gain: .5, rate: .85 }); }
  };
  G.events.on('fall-start', () => { if (!level || G.level !== level || level.spec.home !== 'tiptoe') return; H.on = true; t = 0; cur = G.noise?.n ?? 0; scored = false; restT = 1.5; H.door = 0; road(); first();
    const D = G.director, seen = new Map(); H.rooms = []; for (let s = 0; s <= D.fallLen; s += 3) { D.fallAt(s, V); for (const z of level.zones) { if (z.between || seen.has(z)) continue; if (outside(z, V.x, V.y, V.z) < -4) { const r = { zone: z, at: s, k: 0, open: false, quiet: true, here: false, near: false, done: false, t: 0, lamp: T.lamps.list.find(l => l.room === z) || null }; seen.set(z, r); H.rooms.push(r); } } }
    // the machines are gone to wherever they go; what they lay under stays, and somebody seems to lie there still
    for (let i = T.cloth.list.length - 1; i >= 0; i--) if (T.cloth.list[i].floorY < -900 && !T.cloth.list[i].lamp) T.cloth.list.splice(i, 1); /* a sheet that hung in the air over somebody has nothing left to hang on */
    for (const s of T.cloth.list) { if (s.e) { s.e.sheet = null; s.e = null; s.breath = .03; } s.slip = 0; s.stage = 0; } });
  // ---- the moth that leads ---- the way in even steps, bent round what is worth seeing, and somebody small and bright on it, some seconds ahead
  function road() {
    const D = G.director, P = []; let was = null; for (let s = 0; s <= D.fallLen; s += 4) { D.fallAt(s, V); let z = null; for (const q of level.zones) if (!q.between && PAST[q.id] && level.id === 'covered' && outside(q, V.x, V.y, V.z) < 4) z = q; if (z) { if (was !== z) for (const p of PAST[z.id]) P.push(new THREE.Vector3(...p)); was = z; } else P.push(V.clone()); } P.push(D.fallAt(D.fallLen, new THREE.Vector3()));
    const C = new THREE.CatmullRomCurve3(P, false, 'centripetal'); way = C.getSpacedPoints(Math.max(8, Math.round(C.getLength() / 3))); wayL = [0]; for (let i = 1; i < way.length; i++) wayL.push(wayL[i - 1] + way[i].distanceTo(way[i - 1])); leadS = 0; pace = 0; was = null;
  }
  const along = (s, out) => { let i = 1; while (i < way.length - 1 && wayL[i] < s) i++; return out.lerpVectors(way[i - 1], way[i], clamp((s - wayL[i - 1]) / Math.max(.01, wayL[i] - wayL[i - 1]))); };
  function first() { const L = G.moths?.list; if (!L?.length) return; const P = G.player; lead = L[L.length - 1]; if (lead === moth) moth = null; if (lead.pos.distanceToSquared(P.pos) > 900) { lead.pos.copy(P.pos).addScaledVector(P.fwd, 9).addScaledVector(P.up, 5); lead.was.copy(lead.pos); lead.age = 0; } lead.home = { p: lead.pos.clone(), r: 2, glow: 1 }; lead.size = 1.5; lead.mode = 'lead'; lead.lamp = 0; }
  function guide(dt) {
    if (!lead || way.length < 2) return; const P = G.player; let me = 0, bd = 1e9; for (let i = 0; i < way.length; i++) { const d = way[i].distanceToSquared(P.pos); if (d < bd) { bd = d; me = wayL[i]; } }
    // as far ahead as can be seen: it waits round the corner for nobody
    pace += (clamp((me - (was ?? me)) / dt, 0, 40) - pace) * Math.min(1, dt * 4); was = me; let gap = 18 + clamp(pace * .3, 0, 9); along(Math.min(wayL[wayL.length - 1], me + gap), W); if (!G.world.clear(P.pos, W, .6)) gap = 12; const to = Math.min(wayL[wayL.length - 1], me + gap); leadS += clamp((to - leadS) * 4 + pace, -14, pace + 20) * dt; along(leadS, W); H.lead ||= new THREE.Vector3(); H.lead.copy(W);
    // startled by a noise it goes up in a turn, dims, and comes down again as soon as it is quiet
    upT = Math.max(0, upT - dt); const u = smooth(0, .8, Math.min(upT, 1.6)), g = gfx.time; W.y += .7 * Math.sin(g * 2.1) + .35 * Math.sin(g * 5.3) + 3.4 * u; W.x += .9 * Math.sin(g * 1.3) + 1.6 * u * Math.sin(g * 9); W.z += .9 * Math.cos(g * 1.7) + 1.6 * u * Math.cos(g * 9);
    lead.mode = 'lead'; if (lead.pos.distanceToSquared(W) > 3600) { lead.pos.copy(W); lead.was.copy(W); lead.age = 0; } lead.pos.lerp(W, 1 - Math.exp(-4.5 * dt)); lead.lamp += ((u > .1 ? .35 : 1) - lead.lamp) * Math.min(1, dt * 3); lead.home.glow = 1 + 20 * lead.lamp; }
  function away() { if (!lead) return; lead.size = .36; lead.mode = 'away'; lead.t = 0; lead.dur = 3; lead.from.copy(lead.pos); lead.home.glow = 1; lead = null; H.lead = null; }
  function open(r) { // from the door one comes in by to the far end, and what is up at the ceiling last of all
    r.open = true; const P = G.player.pos, L = T.cloth.list.filter(s => s.room === r.zone && kept(s) && !s.lamp).sort((a, b) => a.at.distanceTo(P) - b.at.distanceTo(P)); L.forEach((s, i) => T.cloth.uncover(s, .3 + i * .6)); r.span = 1.2 + L.length * .6; if (r.lamp) r.lampT = r.span * .5; G.events.emit('room-uncovered', { room: r.zone.id });
  }
  Object.assign(H, {
    load(l) { H.reset(); level = l; },
    update(dt) {
      if (!H.on || !(dt > 0)) return; const D = G.director, P = G.player; if (D.phase !== 'fall') { H.finish(); return; } t += dt; guide(dt); P.invuln = Math.max(P.invuln, .4); if (G.noise) cur = G.noise.read(cur, heard); restT += dt; if (restT > 2.5) sit(); if (moth && moth.mode !== 'come' && moth.mode !== 'sit') moth = null;
      const me = D.fallAlong ? D.fallAlong(P.pos) : 0; for (const r of H.rooms) {
        const o = outside(r.zone, P.pos.x, P.pos.y, P.pos.z); r.here = o < 0; r.near = o < 12; if (!r.open && (o < NEAR && (r.at - me < NEAR + 25 || r.here))) open(r);
        if (r.open) { r.t += dt; /* the great thing of the room waits until somebody is there to see it */ if (r.near || r.shown || r === H.rooms[H.rooms.length - 1] && o < 34) { r.shown = (r.shown || 0) + dt; r.k = smooth(0, 6.5, r.shown); } if (r.lamp && !r.lamp.on && r.t > r.lampT) T.lamps.light(r.lamp, true); }
        if (r.here) r.been = true; if (r.been && !r.here && !r.done && o > 3) pass(r);
      }
      // the front door: the grey of the morning comes in, and it is not cold
      const first = H.rooms[H.rooms.length - 1]; if (first?.open) { H.door = Math.min(1, H.door + dt / 5); }
      { const x = level.exit.pos; if (P.pos.distanceToSquared(V.set(x[0], x[1], x[2])) < 260) H.pay(); }
    },
    // Paid a few metres before the way out, while the flight is still being counted
    pay() { if (scored) return; scored = true; for (const r of H.rooms) if (r.been && !r.done) pass(r); if (H.rooms.length && H.rooms.every(r => r.done && r.quiet)) G.director.addScore(2000, G.player.pos, 'Quiet now'); },
    finish() { if (!H.on) return; H.pay(); H.on = false; up(); away(); },
    reset() { H.on = false; H.rooms = []; H.door = 0; H.lead = null; if (lead) lead.size = .36; lead = null; way = []; wayL = []; upT = 0; level = null; moth = null; restT = 0; }
  });
  function pass(r) { r.done = true; if (r.zone.role === 'warden' || !r.quiet) return; H.quiet++; G.director.addScore(400, G.player.pos, r.zone.name || 'Quiet'); }
  gfx.preRender.push(() => { if (H.on && lead && level && G.level === level) gfx.addLight(lead.pos, WARM, 34 * lead.lamp, 17); });
  // light from the open door, down the last room and into the passage before it
  gfx.preRender.push(() => { if (H.door <= 0 || !level || G.level !== level) return; const x = level.exit.pos, k = smooth(0, 1, H.door); V.set(x[0], x[1], x[2]); const d = V.distanceTo(gfx.camera.position); if (d > 150) return; W.copy(V); W.y += 6; gfx.addLight(W, DAWN, 170 * k, 46); W.y -= 10; gfx.addLight(W, GREY, 90 * k, 40); });
  return H;
}
