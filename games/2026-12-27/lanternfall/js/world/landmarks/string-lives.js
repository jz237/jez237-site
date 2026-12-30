// Small lives: sixty birds folded from printed paper that sit on the strings, one as large as the ship, and the crickets.
// G.places.birds: rise(k) sends the sitting ones up (k: what share of them) · fly(path, seconds) lets the great one fly along [[x, y, z], ...] once, evenly in time from point to point, and gives back { pos, on } · bird is that thing · up: how many are in the air
// They go up by themselves when a string sounds, the nearest first, and when the ship comes within 25 m. They have weight: it takes hard beats to get off, between the beats they sink, and with height in hand they glide. They come back when it has been quiet and nobody is near.
// The crickets sit in the nearest shade and are silent where the sun is, so one hears where shade is. Bounds: on the strings, x -15..15 z -200..60, and 60 m about them; the great one goes where it is sent
import { THREE, M, stub, offer, V, hash, clamp, lerp, TAU } from './string-kit.js';
// ---- one sheet, folded. Forward is +z, a wing is 1 long; uv: where on the sheet; color: 1 on a wing, how far out the second fold is (0..1), how the pleats lie
function folded(rich) {
  const p = [], u = [], c = [], put = (a, b, d) => { for (const q of [a, b, d]) { p.push(q[0], q[1], q[2]); u.push(q[0] * 1.02 + q[1] * .8 + .5, q[2] * .5 + .5); c.push(q[3] || 0, clamp((Math.abs(q[0]) - .50) / .50), q[4] || 0); } };
  const N = [0, .17, .54], B = [0, .095, .98], C = [.05, .085, .52], H = [0, .0, .50], K = [0, -.15, .12], Wf = [.055, .10, .36], Wb = [.055, .075, -.24], R = [0, .075, -.36], T = [0, .10, -.80], Q = [.26, .05, -.90], Q2 = [.15, .02, -.74];
  const F = [[B, N, C], [B, C, H], [N, Wf, C], [C, Wf, K], [C, K, H], [Wf, Wb, K], [Wb, R, K], [N, Wb, Wf], [N, R, Wb], [R, T, Q2], [T, Q, Q2], [R, Q2, Wb]];
  // the wing: from the body to the fold, from the fold to the tip; the large one is pleated along its length
  const n = rich ? 6 : 3, m = rich ? 3 : 1, at = (i, j) => { const x = rich ? [.055, .20, .35, .50, .67, .84, 1][i] : [.055, .50, .78, 1][i], o = Math.max(0, x - .5) / .5, f = lerp(.36, .43, Math.min(1, x / .5)) - .37 * o ** 1.4, b = lerp(-.24, -.30, Math.min(1, x / .5)) + .33 * o ** 1.2, t = j / m; return [x, .10 + .03 * Math.sin(x * 3) - (rich ? .026 * (i % 2) * (1 - o * .6) : 0) + .035 * Math.sin(Math.PI * t), lerp(f, b, t), 1, i % 2]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1); if (i % 2) F.push([a, b, e], [a, e, d]); else F.push([a, b, d], [b, e, d]); }
  for (const s of [1, -1]) for (const f of F) { const q = f.map(v => [v[0] * s, v[1], v[2], v[3], v[4]]); s > 0 ? put(q[0], q[2], q[1]) : put(q[0], q[1], q[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
}
// vW: x how far the wings are raised at the body, y at the second fold (radians), z how far drawn back
const WING = /* glsl */`
if(color.r>.5){float s=sign(pos.x),x=abs(pos.x);vec2 q=vec2(x-.055,pos.y-.10),nq=vec2(abs(nrm.x)*sign(nrm.x*s),nrm.y);
 float o=max(0.,q.x-.445);vec2 e=vec2(cos(W.y),sin(W.y)),f=vec2(cos(W.x),sin(W.x));if(o>0.){q=vec2(.445,0.)+vec2(o*e.x-q.y*e.y,o*e.y+q.y*e.x);nq=vec2(nq.x*e.x-nq.y*e.y,nq.x*e.y+nq.y*e.x);}
 q=vec2(q.x*f.x-q.y*f.y,q.x*f.y+q.y*f.x);nq=vec2(nq.x*f.x-nq.y*f.y,nq.x*f.y+nq.y*f.x);pos=vec3(s*(q.x+.055),q.y+.10,pos.z-q.x*W.z);nrm=vec3(nq.x*s,nq.y,nrm.z);}`;
const PRINT = /* glsl */`
vec2 q=vUv*vec2(INK,INK*1.45);float fw=max(fwidth(q.y),1e-4),far=smoothstep(.55,.16,fw);float row=fract(q.y*.18+floor(vSeed*7.)*.13)*5.6; /* five lines and a gap */
float ln=row<4.6?smoothstep(.055+fw*.35,.03,abs(fract(row)-.3)):0.;vec2 nq=vec2(fract(q.x*.85),row);float col=floor(q.x*.85)+vSeed*50.,h=floor(h11(col*3.7+floor(q.y*.18)*11.)*4.)+.35;float nt=step(.3,h11(col*7.3+floor(q.y*.18)))*(1.-smoothstep(.34,.48,length((nq-vec2(.45,h))*vec2(1.25,1.))));nt=max(nt,step(.3,h11(col*7.3+floor(q.y*.18)))*step(abs(nq.x-.70),.045)*step(h,nq.y)*step(nq.y,h+2.6));
float ink=max(ln*.55,nt)*far+(1.-far)*.13;float g=vnoise(vec3(vUv*23.,vSeed*9.));vec3 paper=mix(vec3(.82,.76,.62),vec3(.95,.92,.82),g*.6+vCol.b*.35);paper=mix(paper,vec3(.62,.47,.29),smoothstep(.62,.95,vnoise(vec3(vUv*5.,vSeed*30.)))*.45);
s.albedo=mix(paper,vec3(.09,.065,.06),ink*.85);s.rough=.86;s.sss=.95;
{vec3 n=normalize(vNrm)*(gl_FrontFacing?1.:-1.);float back=sat(-dot(n,uSunD));s.normal=normalize(mix(n,uSunD,.58*back)); /* the light comes through the sheet */ s.albedo=mix(s.albedo,s.albedo*vec3(1.12,.86,.58),back);s.emissive=s.albedo*uSunC*vLit*(.055+.24*back);}`;
export const birds = stub('string-lives', [2, 2400], (K, o) => {
  const { G, gfx } = K, low = gfx.quality === 'low', n = low ? 30 : 60, U = G.open?.passes?.U, sunD = U?.uSunD || { value: V(0, 1, 0) }, sunC = U?.uSunC || { value: V(1, 1, 1) }, calm = !!G.save?.settings?.reducedMotion;
  const paint = (name, ink, uni, head, w, attributes) => gfx.gMaterial({ name, side: THREE.DoubleSide, defines: { HAS_COLOR: 1, INK: ink }, attributes, varyings: 'float vLit', uniforms: { uSunD: sunD, uSunC: sunC, ...uni }, uniformsGLSL: 'uniform vec3 uSunD,uSunC;' + head, vertex: `vec4 W=${w};vLit=W.w;` + WING, surface: PRINT });
  // ---- the flock
  const geo = folded(false), fold = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); fold.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aW', fold);
  const seat = i => { const s = i % 4, t = .05 + .62 * ((i >> 2) + .15 + .7 * hash(i, 7)) / Math.ceil(n / 4), p = M.string(s, t); return { s, t, at: V(p[0], p[1], p[2]), dir: hash(i, 8) > .22 ? 1 : -1, size: 1.55 + .55 * hash(i, 9) }; };
  const B = Array.from({ length: n }, (_, i) => { const q = seat(i); q.at.y += .16 * q.size + .20; return { ...q, i, st: 0, t: 0, wait: 0, pos: q.at.clone(), vel: V(), yaw: q.dir * 1.57 + .35 * (hash(i, 3) - .5), pitch: 0, bank: 0, up: 1.30 + .12 * hash(i, 4), out: .06, sweep: 0, ph: hash(i, 5) * TAU, beat: 0, long: 0, h: hash(i, 6), lit: 0, sun: 0 }; });
  const D = new THREE.Object3D(); D.rotation.order = 'YXZ'; const write = (b, y) => { D.position.set(b.pos.x - K.at.x, b.pos.y + y - K.at.y, b.pos.z - K.at.z); D.rotation.set(-b.pitch, b.yaw, b.bank); D.scale.setScalar(b.size); D.updateMatrix(); D.matrix.toArray(m.instanceMatrix.array, b.i * 16); const j = b.i * 4; fold.array[j] = b.up; fold.array[j + 1] = b.out; fold.array[j + 2] = b.sweep; fold.array[j + 3] = b.lit; };
  const m = K.many(geo, K.mat('birds', () => paint('string-birds', '17.', {}, '', 'aW', 'in vec4 aW;')), n, (i, d) => d.position.copy(B[i].at).sub(K.at), { keep: true, moves: true }); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (const b of B) write(b, 0); fold.needsUpdate = m.instanceMatrix.needsUpdate = true;
  let quiet = 9, flying = 0, turn = 0, look = 0, sang = -9, stir = 0; const A = V(), C = V(), E = V(), W = V(), O = V();
  // k of them go, those nearest to p first
  const send = (p, k, speed) => { let c = 0; for (const b of B) if (b.st === 0 && b.h <= k) { b.st = 1; b.wait = p ? b.at.distanceTo(p) / speed + .3 * hash(b.i, 11) : .5 * hash(b.i, 11) + .22 * b.s + .004 * Math.abs(b.at.z - 40); b.long = 9 + 6 * hash(b.i, 12); c++; } quiet = 0; return c; };
  const off0 = G.events.on('string', e => { const k = e?.k ?? 1, s = M.string(e?.i ?? 0, .3); if (send(A.set(s[0], s[1], s[2]), .35 + .65 * k, 48) > 5) call(A); quiet = 0; }), call = p => { if (G.time - sang < 5) return; sang = G.time; G.audio?.play?.('string-birds', { pos: p, gain: .9 }); };
  // where they circle: over the bridge, slowly round, each at its own place in the crowd
  const goal = (b, out) => { const a = stir * .30 + (b.h - .5) * 2.4, r = 21 + 11 * Math.sin(b.i * 1.7), c = stir * .05; return out.set(6 + Math.cos(a) * r + 14 * Math.cos(c), 97 + 12 * Math.sin(b.i * 2.3) + 5 * Math.sin(stir * .33 + b.i), 18 + Math.sin(a) * r * 1.3 + 14 * Math.sin(c)); };
  const lit = p => G.open.night > .5 ? 0 : G.open.sunAt(p);
  function flight(b, dt, ship) {
    b.t += dt; const lead = b.t < 1.6; let home = false, d = 0;
    if (b.st === 1) { goal(b, C); if (b.t > b.long && quiet > 4 && ship.distanceToSquared(b.at) > 1600) { b.st = 2; b.t = 9; } } else { d = b.pos.distanceTo(b.at); home = d < 16; C.copy(b.at); C.y += Math.min(7, d * .28); if (quiet < .5 || ship.distanceToSquared(b.at) < 900) { b.st = 1; b.t = 2; b.long = 7 + 5 * b.h; } }
    A.subVectors(C, b.pos); const l = A.length() || 1, want = home ? clamp(d * .8, 1.2, 9) : 9.5 + 2.5 * b.h; A.multiplyScalar(want / l); if (lead) A.set(b.dir * 5 * b.dir + b.vel.x * .3, 6.5 + 2 * b.h, 3 * (b.h - .5) - 3); A.sub(b.vel); // steer
    const most = lead ? 11 : home ? 14 : 5.5, a = A.length(); if (a > most) A.multiplyScalar(most / a); W.subVectors(b.pos, ship); const w = W.length(); if (w < 14) A.addScaledVector(W, (14 - w) * 1.6 / (w || 1)); // out of the ship's way
    b.vel.addScaledVector(A, dt); const climb = b.vel.y, sp = Math.hypot(b.vel.x, b.vel.z);
    // to beat or to glide: hard while it climbs or is slow, and a few beats now and then
    const hard = clamp(lead ? 1 : .32 + climb * .22 + (home ? .5 : 0) + (Math.sin(b.t * .9 + b.h * 40) > .1 ? .35 : -.35)); b.beat += (hard - b.beat) * Math.min(1, dt * 4); b.ph += dt * TAU * lerp(1.5, 3.1, b.beat); const s = Math.sin(b.ph), c = Math.cos(b.ph), g = b.beat;
    b.up += (lerp(.16, .16 + .72 * s, g) - b.up) * Math.min(1, dt * 22); b.out += (lerp(-.06, -.10 - .55 * c, g) - b.out) * Math.min(1, dt * 20); b.sweep = lerp(.05, .16, g);
    b.pos.addScaledVector(b.vel, dt); b.pos.y += -c * g * 1.35 * dt * b.size; // down between the beats, up on them
    if (sp > .6) { const y = Math.atan2(b.vel.x, b.vel.z); let q = y - b.yaw; q -= Math.round(q / TAU) * TAU; const r = clamp(q * 5, -2.6, 2.6); b.yaw += r * dt; b.bank += (clamp(-r * .42, -.8, .8) - b.bank) * Math.min(1, dt * 4); } b.pitch += (clamp(Math.atan2(climb, Math.max(3, sp)), -.55, .75) + (home ? .35 : 0) - b.pitch) * Math.min(1, dt * 5);
    if (b.st === 2 && d < .35) { b.st = 3; b.t = 0; }
  }
  // ---- the great one. It goes with the picture, not with the place: other parts send it to where they are
  const giant = new THREE.InstancedMesh(folded(true), gfx.gMaterial({ name: 'string-bird', side: THREE.DoubleSide, defines: { HAS_COLOR: 1, INK: '21.' }, varyings: 'float vLit', uniforms: { uSunD: sunD, uSunC: sunC, uWing: { value: new THREE.Vector4(.16, 0, .05, 0) } }, uniformsGLSL: 'uniform vec3 uSunD,uSunC; uniform vec4 uWing;', vertex: 'vec4 W=uWing;vLit=W.w;' + WING, surface: PRINT }), 1); giant.name = 'the great bird'; giant.frustumCulled = false; giant.visible = false; giant.userData.keep = true; giant.setMatrixAt(0, new THREE.Matrix4()); gfx.gScene.add(giant); const wing = giant.material.uniforms.uWing.value;
  const bird = { pos: V(), on: false, t: 0, secs: 1, path: null }, F = V(), F2 = V(); let ph = 0, gust = .5, bank = 0, big = 3.3;
  const fly = (path, seconds) => { if (!path || path.length < 2) return bird; bird.path = new THREE.CatmullRomCurve3(path.map(p => p.isVector3 ? p.clone() : V(...p)), false, 'centripetal'); bird.t = 0; bird.secs = Math.max(.5, seconds || 8); bird.on = giant.visible = true; bird.path.getPoint(0, bird.pos); bird.path.getPoint(.02, F2).sub(bird.pos); F.copy(F2).normalize(); bank = 0; gust = .8; return bird; };
  function great(dt) {
    bird.t += dt / bird.secs; if (bird.t >= 1) { bird.on = giant.visible = false; return; } E.copy(bird.pos); bird.path.getPoint(bird.t, bird.pos); F2.subVectors(bird.pos, E); const v = F2.length() / Math.max(dt, 1e-3), climb = F2.y / Math.max(dt, 1e-3);
    if (v > 1.5) { const q = clamp(dt * 3.2 * Math.min(1, v / 8)), x0 = F.x, z0 = F.z; F.lerp(F2.multiplyScalar(1 / (v * Math.max(dt, 1e-3))), q).normalize(); const r = (F.x * z0 - F.z * x0) / Math.max(dt, 1e-3); bank += (clamp(-r * .9, -.75, .75) - bank) * Math.min(1, dt * 2.5); }
    const slow = clamp((9 - v) / 7), hard = clamp(.30 + climb * .10 + slow * 1.2 + (Math.sin(bird.t * bird.secs * .75 + 1) > .15 ? .45 : -.4)); gust += (hard - gust) * Math.min(1, dt * 2.2); ph += dt * TAU * lerp(.75, slow > .4 ? 2.6 : 1.35, gust); const s = Math.sin(ph), c = Math.cos(ph);
    wing.set(lerp(.20, .14 + .68 * s, gust), lerp(-.10, -.08 - .50 * c, gust), lerp(.04, .15, gust), wing.w + (lit(bird.pos) - wing.w) * Math.min(1, dt * 5)); D.position.copy(bird.pos); D.position.y += -s * gust * .34; D.rotation.set(-Math.asin(clamp(F.y, -1, 1)) + slow * .4, Math.atan2(F.x, F.z), bank); D.scale.setScalar(big); D.updateMatrix(); giant.setMatrixAt(0, D.matrix); giant.instanceMatrix.needsUpdate = true;
    if (!G.shadows || G.twists?.current?.out?.held) return; G.shadows.cast('bird', bird.pos, big, 0, .8 * clamp(bird.t * 12) * clamp((1 - bird.t) * 12), .5 + .5 * s, .06);
  }
  // ---- crickets: five voices. One of them is looked after in each tenth of a second
  const choir = Array.from({ length: low ? 4 : 5 }, (_, i) => ({ pos: V(0, -200, 0), gain: 0, want: 0, loop: null, rate: .90 + .055 * i })), down = V(0, -1, 0); let next = 0, who = 0, cool = 1;
  const shady = p => G.open.sunAt(p) < .25 && (p.x < -112 || G.open.skyAt(p) > .25); /* the caves have none, the canyon has, under the rosin too */ const chirp = (dt, ship) => {
    if ((next -= dt) <= 0) { next = .1; who = (who + 1) % choir.length; const q = choir[who], far = q.pos.distanceTo(ship), here = shady(ship); cool += ((here ? 1 : 0) - cool) * .3; let ok = far < 48 && shady(q.pos); if (ok && who === choir.length - 1 && far > 30) ok = false;
      if (!ok) { q.want = 0; if (q.gain < .02) for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, r = 5 + 34 * Math.random() ** 1.3; O.set(ship.x + Math.cos(a) * r, ship.y + 8, ship.z + Math.sin(a) * r); if (G.world.sd(O.x, O.y, O.z) < .5) O.y = ship.y; const h = G.world.raycast(O, down, 60); if (h < 0) continue; O.y += .5 - h; if (!shady(O)) continue; q.pos.copy(O); ok = true; break; } }
      if (ok) q.want = (G.open.night > .5 ? .34 : .75) * (.12 + .88 * cool) * (.8 + .2 * hash(who, 5)); }
    for (const q of choir) { q.gain += (q.want - q.gain) * Math.min(1, dt * (q.want < q.gain ? 7 : 1.8)); if (q.gain > .012) { if (!q.loop) q.loop = G.audio?.loop?.('shade-crickets', { pos: q.pos, gain: 0, rate: q.rate }) || null; q.loop?.set?.(SET(q)); } else if (q.loop && q.want === 0) { q.loop.stop?.(.3); q.loop = null; } }
  }, set = { pos: null, gain: 0 }, SET = q => { set.pos = q.pos; set.gain = q.gain; return set; };
  const api = { bird, get up() { return flying; }, choir, rise(k = 1) { send(null, k, 0); }, fly }, off = offer(K, o.use, api); bird.fly = fly;
  return {
    update(dt) {
      const ship = G.player.pos; quiet += dt; stir += dt; flying = 0; turn++;
      for (let i = turn % 6; i < n; i += 6) { const b = B[i]; if (b.st === 0 && b.at.distanceToSquared(ship) < 625) { if (send(ship, 1, 26) > 5) call(b.at); break; } }
      for (let i = 0; i < 4; i++) { const b = B[look = (look + 1) % n]; b.sun = lit(b.pos); } // four of them in turn are asked whether they are in the sun
      for (const b of B) {
        b.lit += (b.sun - b.lit) * Math.min(1, dt * 5);
        if (b.st === 0) { const h = Math.sin(stir * .7 + b.h * 60); b.up = 1.30 + .10 * b.h + (calm ? 0 : .035 * Math.sin(stir * 3.1 + b.h * 90)) - .5 * Math.max(0, h - .985) * 30 * (calm ? 0 : 1) * .3; b.pitch = .05 * Math.sin(stir * .5 + b.h * 30); write(b, 0); continue; }
        if (b.st === 1 && b.wait > 0) { b.wait -= dt; const k = clamp(1 - b.wait / .3); b.up = lerp(1.35, .75, k); b.pitch = -.25 * k; write(b, -.12 * k); if (b.wait <= 0) { b.t = 0; b.vel.set(0, 3.5, 0); b.ph = 1.9; b.beat = 1; } continue; }
        if (b.st === 3) { b.t += dt * 1.6; const k = Math.min(1, dt * 7); b.pos.lerp(b.at, k); b.vel.set(0, 0, 0); b.pitch *= 1 - k; b.bank *= 1 - k; b.up += (1.3 - b.up) * k * .6; b.out += (.06 - b.out) * k; b.sweep *= 1 - k; if (b.t > 1) { b.st = 0; b.pos.copy(b.at); } write(b, 0); continue; }
        flying++; flight(b, dt, ship); write(b, 0);
      }
      m.instanceMatrix.needsUpdate = fold.needsUpdate = true;
      if (G.shadows && G.open.night < .5) { let c = low ? 4 : 9; for (let i = 0; i < n && c; i++) { const b = B[(i * 7) % n]; if (b.st && b.wait <= 0 && b.pos.distanceToSquared(ship) < 16000) { G.shadows.cast('bird', b.pos, b.size, b.yaw, .55, clamp(b.up * .7 + .3), .10); c--; } } }
      if (bird.on) great(dt); chirp(dt, ship);
    },
    dispose() { off(); off0(); bird.on = false; gfx.gScene.remove(giant); giant.geometry.dispose(); giant.material.dispose(); giant.dispose(); for (const q of choir) q.loop?.stop?.(.2); }
  };
});
