// What the railway lets you hear: bells while a crossing is shut, the train that rolls over it, a whistle at departure and at the tunnel,
// and the toymaker's two remarks. The race clock is the one the gates and lamps follow, so ear and eye agree. How often a sound may
// come again is up to the receiver (decor in src/audio/audio.mjs); here it is only asked for, and only near a marble that is being played.
import { LINE, HIGH, HEADWAY, TABLE, CROSSINGS, WARN, crossing, sinceCall } from '../../courses/express.mjs';
const LOUDEST = 1.5, EARSHOT = 26, BESIDE = 9, LISTEN = { follow: 1, party: 1, replay: 1 }, STANDS = TABLE.calls[0].out - TABLE.calls[0].in; // rig modes that belong to a run: on the title a bell every nine seconds would be a plague
/** movers: index of each engine, of each flat wagon. */
export function sounds(locos, flats) {
  const rung = [false, false], came = [false, false], PORTAL = LINE.near([-1, HIGH, CROSSINGS[0].pos[2]]), mouth = LINE.at(PORTAL).p; let left = false, out = false, rode = 0;
  return (dt, t, stage, info) => {
    const say = stage.onDecor; if (!say || !LISTEN[stage.rig.mode]) { rode = 0; return; } const M = stage.pieces.movers, near = (p, r) => info.some((q) => q.alive && !q.home && Math.hypot(q.pos[0] - p[0], q.pos[2] - p[2]) < r);
    CROSSINGS.forEach((c, j) => {
      const x = crossing(c, t), on = x < WARN, close = near(c.pos, EARSHOT); if (on && close) say('train_bell', c.pos, j);
      if (!on) rung[j] = false; else if (!rung[j] && x > 0.2 && info.some((q) => q.alive && q.pos[2] < c.pos[2] - 1.5 && q.pos[2] > c.pos[2] - BESIDE && Math.abs(q.pos[0] - c.pos[0]) < 3.4 && Math.abs(q.pos[1] - c.pos[1]) < 3)) { rung[j] = true; say('train_mind', c.pos, j); } // on the way to it (both are crossed toward +z), while there is still time to mind it
      const pass = x < LOUDEST - c.len / 2; if (pass && !came[j] && close) say('train_pass', c.pos, j); came[j] = pass;
    });
    // the engine whistles when it leaves the Junction, and when it comes out of the mountain above the start
    const c = sinceCall(t), go = c > STANDS && c < HEADWAY - 0.5; if (go && !left) { let best = null, d = 1e9; for (const k of locos) { const p = M[k].object.position, e = Math.hypot(p.x - 34, p.z - 73); if (e < d) { d = e; best = p; } } if (best && near([best.x, 0, best.z], 34)) say('train_whistle', best.toArray()); } left = go;
    const here = locos.some((k) => { const p = M[k].object.position; return Math.abs(p.x - mouth[0]) < 2 && Math.abs(p.z - mouth[2]) < 2; }); if (here && !out && near(mouth, 34)) say('train_whistle', mouth); out = here;
    // taken over the viaduct by the night mail and set down at the Halt
    const q = info[0]; if (!q.alive) rode = 0; else if (q.pos[0] > 14 && q.pos[0] < 34 && flats.some((k) => { const p = M[k].object.position; return Math.abs(q.pos[0] - p.x) < 2.6 && Math.abs(q.pos[2] - p.z) < 1.7 && q.pos[1] > p.y && q.pos[1] < p.y + 2; })) rode += dt; else if (q.pos[0] < 13 && q.pos[2] > 75.2 && q.grounded) { if (rode > 0.8) say('train_ontime', q.pos); rode = 0; }
  };
}
