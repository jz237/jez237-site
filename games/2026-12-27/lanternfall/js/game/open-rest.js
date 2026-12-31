// Where the open country is kind: the round wind at its edge, the thin air over it, three places to sit a while, and the wall of dust a Comet leaves behind. G.rest, only under an open sky (twists/daylight.js makes it).
//   on: the ship sits in a resting place: nothing notices it, nothing hurts it, hull and lantern fill. at: its well. k: 0..1 how far it has settled · leave(): up again
//   pushed: seconds the wind has had hold of the ship in this flight (for tests) · wind: 0..1 how much of it can be heard · G.player.outside is set here, see player.js
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js';
import { reducedMotion } from '../ui/dom.js';
const v3 = () => new THREE.Vector3(), V = v3(), W = v3(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), DUST = [.62, .54, .47];
const NEAR = 8, SLOW = 2, WAIT = 1.5, HULL = 7, LIGHT = 16; // metres, m/s, seconds, a second, a second
const DEEP = 14, RIBBONS = 96, BALLS = 12, STEP = 9.6, LOW = 10; // metres behind the line where nobody gets any further; the wreath; the wall: how many balls, metres between them, how low one has to fly
export function createRest(G) {
  const gfx = G.gfx, R = { on: false, at: null, k: 0, pushed: 0, wind: 0, get still() { return still; } }; let level = null, still = 0, side = 1, push = 0, loop = null, thin = null, edge = null, mesh = null, balls = 0, seat = v3(), lift = 0, armed = false, back = false, rush = 0;
  const n2 = v3(); // the way out over the edge, level
  const out = (x, z) => edge.out(x, z), slope = p => { n2.set(out(p.x + 4, p.z) - out(p.x - 4, p.z), 0, out(p.x, p.z + 4) - out(p.x, p.z - 4)); const l = n2.length(); return l > .01 ? n2.multiplyScalar(1 / l) : n2.set(p.x, 0, p.z).normalize(); };
  // Asked by the ship in every step (player.js): what the air does to it here. -> true, and an acceleration in `o`
  function wind(p, o, vel, dt) {
    const d = out(p.x, p.z); if (d <= 0) { if (d < -14) back = false; if (!back) return false; o.copy(slope(p)).multiplyScalar(-15); return true; } /* it brings you the last piece home too */ back = true; const k = smooth(0, DEEP, d), n = slope(p); const cr = n.x * vel.z - n.z * vel.x; if (Math.abs(cr) > 2) side = cr > 0 ? 1 : -1;
    o.set(-n.z * side, 0, n.x * side).multiplyScalar(26 * k).addScaledVector(n, -(18 * k + 130 * k * k)); const over = vel.dot(n); if (over > 0) { const most = 60 * (1 - k); if (over > most) vel.addScaledVector(n, most - over); } if (d > DEEP) o.addScaledVector(n, -Math.min(120, (d - DEEP) * 9));
    if (k > .3 && G.powers?.cometT > .1) G.powers.cometT = .02; /* fire goes out in it */ R.pushed += dt; return true;
  }
  const outside = { fade: [88, 102], wind };
  function round(dt) {
    const P = G.player, p = P.pos, d = out(p.x, p.z), w = G.want, U = G.open.passes?.U?.uGust; R.wind = smooth(-34, 10, d); if (U) { if (R.wind > 0) { const n = slope(p); U.value.x = -n.z * side; U.value.y = n.x * side; } U.value.w = R.wind; }
    if (R.wind > .01 && !loop) loop = G.audio.loop('round-wind', { gain: 0 }); loop?.set?.({ gain: R.wind * .56 }); /* as loud as the ship, not louder */ if (R.wind <= .01 && loop) { loop.stop?.(.5); loop = null; }
    if (mesh) mesh.material.uniforms.uK.value = 1 - .88 * G.open.night; const high = smooth(78, 100, p.y); if (high > .01 && !thin) thin = G.audio.loop('climb-wind', { gain: 0 }); thin?.set?.({ gain: high * .5 }); if (high <= .01 && thin) { thin.stop?.(.8); thin = null; }
    if (d > 0) R.tell('wind', 'The wind goes round this country. It will bring you back'); if (p.y > 92 && P.thrust > .3 && w && P.up.y * w.y + P.fwd.y * w.z > .3) R.tell('thin', 'The air is too thin to carry you any higher');
    // whoever leans against it for three seconds is turned, slowly. A pilot who wants no such thing never is
    if (d > -2 && w) { const n = slope(p); V.set(0, 0, 0).addScaledVector(P.right, w.x).addScaledVector(P.fwd, w.z); push = V.dot(n) > .75 ? push + dt : Math.max(0, push - dt * 3); if (push > 3 && !reducedMotion.matches && !G.save.settings.reducedMotion) { const f = P.fwd, flat = Math.hypot(f.x, f.z); if (flat > .15) { let e = Math.atan2(n.x, n.z) - Math.atan2(-f.x, -f.z); e = Math.atan2(Math.sin(e), Math.cos(e)); if (Math.abs(e) > .3) { P.quat.premultiply(Q.setFromAxisAngle(Y, Math.sign(e) * Math.min(.349, Math.abs(e)) * clamp(push - 3) * dt)); P.axes(); } } } } else push = 0;
  }
  // Slower than a walk within 8 m of the middle of a well for a breath and a half: the ship settles on what is under it
  function sit(dt) {
    const P = G.player, w = G.want, moves = w && Math.abs(w.x) + Math.abs(w.y) + Math.abs(w.z) > .12; still = P.alive && P.vel.lengthSq() < SLOW * SLOW && !moves ? still + dt : 0; if (!moves) armed = true;
    if (R.on) {
      if (!P.alive || moves && armed || G.powers?.cometT > 0 || G.director.phase === 'warden') return R.leave(); R.k = Math.min(1, R.k + dt / 1.2); V.subVectors(seat, P.pos); const l = V.length(); P.vel.copy(V).multiplyScalar(Math.min(1.6, 5 / Math.max(l, .1))); P.heal(HULL * dt); P.refuel(LIGHT * dt); return;
    } R.k = damp(R.k, 0, 3, dt); if (!P.alive || still < WAIT || G.director.phase === 'warden' || G.arrive.waiting) return;
    let best = null, bd = NEAR; for (const q of level.wells) { const d = V.set(...q.pos).distanceTo(P.pos); if (d < bd) { bd = d; best = q; } } if (!best) return; const h = G.world.raycast(P.pos, DOWN, 26, 0); seat.copy(P.pos); if (h >= 0) { seat.y += 2.6 - h; while (seat.y < P.pos.y && G.world.sd(seat.x, seat.y, seat.z) < 2) seat.y += .5; seat.y = Math.min(seat.y, P.pos.y); }
    R.on = true; R.at = best; armed = false; lift = 0; G.audio.play('settle'); G.fx.dust?.(V.copy(seat).setY(seat.y - 2), Y, 2, 5, DUST); R.tell('rest', 'Sit a while'); G.events.emit('rest', { on: true, at: best });
  }
  R.leave = () => { if (!R.on) return; R.on = false; R.at = null; still = 0; lift = 1; G.events.emit('rest', { on: false }); };
  // The Comet, low over dust, tears up a wall of it behind the ship: 110 m long, 12 m high, and shade for eight seconds
  function wall() {
    if (G.powers?.cometT > 0) rush = 1.6; else if (!balls || (rush -= G.dt) <= 0 || G.player.vel.lengthSq() < 484) { balls = 0; return; } /* its swing carries on a little */ const p = G.player.pos; if (balls >= BALLS || balls > 0 && p.distanceTo(W) < STEP) return; const h = G.world.raycast(p, DOWN, LOW + 1, 0); if (h < 0 || h > LOW) return; V.copy(p); V.y -= h; if (!R.dusty(V)) return;
    W.copy(p); balls++; V.y += 5.5; R.dust(V, 7.5, 8); if (balls % 4 === 1) G.audio.play('dust-wall', { pos: V });
  }
  // Is that dust one could tear up? Wood, stone and paper are not
  R.dusty = p => { const c = level?.open?.core; return p.y < 12 && (!c || c(p.x, p.y - 1.5, p.z) > 0 || Math.max(Math.abs(p.x), Math.abs(p.z)) > 326); }; // what may be broken is dust or stone; close to the seam nothing may, and all of it is dust
  // A ball of dust: shade in the rule and in the light (G.open.dust)
  R.dust = (p, r, seconds) => { if (G.open.dust) return G.open.dust(p, r, seconds); own.push({ p: p.clone(), r, t: seconds }); G.fx.smoke(p, null, r, seconds * .8, DUST); };
  const A = v3(), own = []; // while G.open has no dust of its own yet
  R.shade = p => { let v = 1; for (const b of own) { const s = G.open.sun; A.subVectors(b.p, p); const t = Math.max(0, A.dot(s)), d = A.addScaledVector(s, -t).length(); v *= smooth(b.r * .6, b.r, d) * .95 + .05; } return v; };
  const told = new Set(); R.tell = (key, text) => { if (told.has(key)) return; told.add(key); if (G.words?.say) G.words.say(key, { sub: text }); else G.events.emit('toast', { text: '', sub: text, tone: 'info' }); };
  // The wreath: some ninety ribbons of dust that run along the edge of the country, so that one sees the wind before one is in it
  function wreath() {
    const T = 360, L = []; for (let i = 0; i < T; i++) { const a = i / T * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let r = 0; for (let q = 470; q > 60; q -= 6) if (out(c * q, s * q) < 2) { r = q; break; } if (r) L.push([c * r, s * r]); } if (L.length < 9) return null; const S = [0]; for (let i = 1; i <= L.length; i++) { const a = L[i - 1], b = L[i % L.length]; S.push(S[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const all = S[L.length], P = new Float32Array(RIBBONS * 4), F = new Float32Array(RIBBONS * 4); for (let i = 0; i < RIBBONS; i++) { const s = all * (i + .5) / RIBBONS; let j = 1; while (S[j] < s) j++; const a = L[j - 1], b = L[j % L.length], t = (s - S[j - 1]) / Math.max(.01, S[j] - S[j - 1]), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, q = L[(j + 5) % L.length], o = L[(j - 6 + L.length) % L.length], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, y = Math.max(G.open.land?.at(x, z) ?? -40, -60); P.set([x, y + 5 + 34 * ((i * .618) % 1), z, (i * .381) % 1], i * 4); F.set([(q[0] - o[0]) / l, (q[1] - o[1]) / l, 2.4 + 5 * ((i * .271) % 1), 0], i * 4); }
    const g = new THREE.InstancedBufferGeometry(), N = 14, p = [], ix = []; for (let i = 0; i <= N; i++) { p.push(i / N, -1, 0, i / N, 1, 0); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.setAttribute('iP', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iF', new THREE.InstancedBufferAttribute(F, 4)); g.instanceCount = RIBBONS;
    const m = new THREE.Mesh(g, gfx.fxMaterial({ name: 'round-wind', uniforms: { uK: { value: 1 } }, uniformsGLSL: 'uniform float uK;', attributes: 'in vec4 iP,iF;', varyings: 'vec3 vK;', vertex: /* glsl */`float t=position.x,go=fract(uTime*.11+iP.w),x=(t-.5)*62.+(go-.5)*80.;vec3 d=vec3(iF.x,0.,iF.y);vec3 q=iP.xyz+d*x;q.y+=3.*sin(x*.09+iP.w*40.+uTime*.7);q+=vec3(-iF.y,0.,iF.x)*2.6*sin(x*.06+iP.w*20.+uTime*.5);vec3 e=uEye-q;float dist=length(e);q+=normalize(cross(d,e))*position.y*iF.z*(.4+sin(t*3.1416));pos=q;nrm=e/dist;vK=vec3(t,position.y,sin(go*3.1416)*smoothstep(260.,120.,dist)*smoothstep(4.,18.,dist));M=mat4(1.);`,
      fragment: /* glsl */`float e=(1.-vK.y*vK.y),n=vnoise(vec3(vK.x*3.-uTime*.9,vK.y*5.,vSeed+vK.x))*.65+vnoise(vec3(vK.x*8.-uTime*2.2,vK.y*15.,3.))*.35;float a=e*e*sin(vK.x*3.1416)*smoothstep(.40,.70,n)*vK.z*.85*soft(4.);c=vec4(vec3(.92,.66,.50)*a*uK,a*.8);` })); m.name = 'round wind'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 2; gfx.fScene.add(m); return m;
  }
  R.load = l => { R.reset(); if (!l.open?.edge) return; level = l; edge = l.open.edge; if (edge.roof) outside.fade = edge.roof; G.player.outside = outside; told.clear(); mesh = wreath(); };
  R.update = dt => { if (!level || dt <= 0) return; if (lift > 0) { lift -= dt * 2; G.player.vel.y += 9 * dt; } for (let i = own.length - 1; i >= 0; i--) if ((own[i].t -= dt) <= 0) own.splice(i, 1); round(dt); if (G.director.phase !== 'done') sit(dt); wall(); };
  R.reset = () => { if (R.on) R.leave(); level = null; edge = null; still = push = lift = balls = 0; back = false; own.length = 0; R.pushed = 0; R.wind = 0; R.k = 0; if (G.player) G.player.outside = null; loop?.stop?.(.3); thin?.stop?.(.3); loop = thin = null; if (mesh) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); mesh = null; } };
  return R;
}
