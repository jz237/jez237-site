// Paper moths, five to nine, cut from old music. They dance round lamps and wells. Hold the ship still for two seconds in peace and up to three of them come and settle on the struts at the edge of the glass; in the night they mend a little while they sit.
// They are gone at once when the ship moves or fires, or when something wakes, and none that is near is ever drawn over the ring, its numbers or the words. One draw. In the House they are white and make no sound; under the open sky they are white too, but their notes are still on them.
// createMoths(G): load(level), update(dt), reset(); sitting: how many are on the ship; list: [{ pos, mode: 'dance' | 'come' | 'sit' | 'away', at }]
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth, rng } from '../core/noise.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), B = V(), C = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), E = new THREE.Euler(), TAU = Math.PI * 2, UP = V(0, 1, 0), MOST = 9, REACH = 46, MEND = 2 /* hull a second while any sits */, ROOM = 20, SMALL = .6, GONE = .24;
// Places on the ship, as the pilot sees them: [x, y, z, turned, leaning]: low on the left, and on the two struts. Under fingers only the first, the others lie behind the buttons
const PERCH = [[-.86, -.575, -.78, .5, .5], [.89, -.02, -.755, -.9, 1.0], [-.90, .03, -.755, .8, 1.0]];
function shape() { // a wing is two sheets, fore and hind, each creased once; the body a slip of rolled paper
  const p = [], n = [], u = [], c = [], ix = [], sheet = (nx, ny, f, id) => { const k0 = p.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = f(i / nx, j / ny); p.push(...q); n.push(0, 1, 0); u.push(i / nx, j / ny); c.push(...id); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = k0 + j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } };
  for (const s of [-1, 1]) {
    sheet(9, 6, (a, b) => { const x = .06 + a * .94, lead = -.18 - .52 * Math.sin(a * 1.45) + .10 * a * a, trail = .10 - .34 * a * a + .03 * Math.sin(a * 13); return [s * x, .05 * Math.sin(a * 3.1) * (1 - Math.abs(b * 2 - 1)), lead + (trail - lead) * b * (1 - .25 * a ** 6)]; }, [s * .5 + .5, 0, 0]);
    sheet(7, 6, (a, b) => { const w = -.15 + b * 1.25, r = (.70 + .05 * Math.sin(b * 16)) * (1 - .35 * (b * 2 - 1) ** 4); return [s * (.05 + a * r * Math.cos(w)), -.012 + .03 * Math.sin(a * 3.1), .06 + a * r * Math.sin(w) * .95]; }, [s * .5 + .5, 1, 0]);
    sheet(6, 1, (a, b) => [s * (.03 + a * .20), .05 + a * .10, -.30 - a * .22 + (b - .5) * .055 * Math.sin(a * 3.0 + .15)], [.5, 2, 0]);
  }
  sheet(6, 7, (a, b) => { const w = a * TAU, r = .062 * Math.sin(Math.min(1, b * 1.12 + .08) * 2.9) ** .7 * (1 - .3 * b) || 0; return [Math.cos(w) * r, Math.sin(w) * r + .01, -.34 + b * .74]; }, [.5, 2, 1]);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
export function createMoths(G) {
  const gfx = G.gfx, geo = shape(), aP = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), aQ = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), aS = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); for (const a of [aP, aQ, aS]) a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aP', aP); geo.setAttribute('aQ', aQ); geo.setAttribute('aS', aS); geo.instanceCount = 0;
  const mat = gfx.gMaterial({ name: 'paper-moth', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aP,aQ,aS;', varyings: 'vec4 vS', uniforms: { uWhite: 0, uPale: 0 }, uniformsGLSL: 'uniform float uWhite,uPale;', vertexHead: 'vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}',
    // aS: how far the wings are up, seed, size of the tremble, brightness
    vertex: `{float s=color.r*2.-1.,w=abs(s)>.5?1.:0.;float a=aS.x-(color.g>.5&&color.g<1.5?.16:0.),r=abs(pos.x);if(w>0.){float bend=a+.22*r*sin(aS.x*2.);float ca=cos(bend),sa=sin(bend);nrm=normalize(vec3(-s*sa,ca,0.)+vec3(0.,0.,.25*sin(uv.y*6.28)));pos=vec3(s*r*ca-0.*pos.y,r*sa+pos.y,pos.z);}else nrm=color.b>.5?normalize(vec3(pos.x,pos.y,.0)+1e-4):vec3(0.,1.,0.);pos=qr(aQ,pos*aP.w)+aP.xyz;nrm=qr(aQ,nrm);vS=aS;}`,
    surface: `float wing=step(vCol.g,1.5),f=step(vCol.g,.5);vec2 q=vObj.xz;float n=vnoise(vec3(q*9.,vS.y*9.)),fib=vnoise(vec3(q*vec2(70.,24.),vS.y*5.));vec3 pap=mix(vec3(.58,.49,.34),vec3(.74,.67,.53),n)*(.90+.16*fib);
float d=q.y*.8+q.x*.18*sign(q.x)+vS.y;float st=fract(d*1.9),ln=0.;if(st<.62){float g=fract(st/.62*5.);ln=smoothstep(.30,.12,abs(g-.5));vec2 no=vec2(floor(abs(q.x)*13.)+vS.y*37.,floor(d*1.9));float h=h13(vec3(no,vS.y*7.));vec2 c=vec2(fract(abs(q.x)*13.)-.5,(st/.62-.15-.7*fract(h*7.))*5.);float nt=step(.45,h)*smoothstep(.34,.24,length(c*vec2(1.,.75)));float stem=step(.45,h)*smoothstep(.10,.04,abs(c.x-.27))*step(0.,c.y)*step(c.y,2.2);ln=max(ln*.75,max(nt,stem));}
float r=length((vUv-vec2(.62,.45))*vec2(1.,.8)),eye=f*smoothstep(.17,.15,r)*(1.-smoothstep(.10,.085,r)*.9),edge=smoothstep(.90,1.,vUv.x)+smoothstep(.06,.0,min(vUv.y,1.-vUv.y))*.6;
vec3 ink=mix(vec3(.10,.075,.06),vec3(.45,.15,.07),step(.7,fract(vS.y*5.)));pap=mix(pap,ink,wing*ln*.92*(1.-uWhite));pap=mix(pap,vec3(.62,.24,.08),(eye*.9+edge*.35)*wing*(1.-uWhite*.92));if(wing<.5)pap*=vec3(.62,.50,.38)*mix(1.,1.5,uWhite);pap=mix(pap,vec3(.80,.80,.79),uWhite*.8);if(uPale>0.){float g=wing*ln*(.55+.45*n);pap=mix(vec3(.86,.85,.82)*(.90+.14*fib),vec3(.13,.115,.11),g*.86)*mix(.80,1.,wing);pap=mix(pap,vec3(.40,.33,.28),(eye*.75+edge*.12)*wing);}
s.albedo=pap;s.rough=.86;s.sss=.75;s.emissive=pap*vec3(1.,.72,.42)*.05*vS.w;s.normal=normalize(s.normal+(vec3(n,fib,vnoise(vec3(q*30.,3.)))-.5)*.25);` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false; gfx.gScene.add(mesh);
  const homes = [], list = []; let level = null, lookT = 0, quiet = false, lift = 0, mended = new Map(), told = 0, r = Math.random, k0 = 0; const cam = gfx.camera;
  const danger = () => { const P = G.player; for (const e of G.enemies.list || []) if (!e.friend && e.alive) { const d = e.pos.distanceToSquared(P.pos); if (e.awake ? d < 9000 : e.aware > .3 && d < 4900) return true; } return false; };
  const N = {
    list, get sitting() { let n = 0; for (const m of list) if (m.mode === 'sit') n++; return n; },
    load(l) {
      N.reset(); if (l.spec.noMoths || G.mode === 'climb' || G.mode === 'title') return; level = l; r = rng((l.seed ^ 0x3107) >>> 0); mat.uniforms.uWhite.value = l.id === 'covered' ? 1 : 0; mat.uniforms.uPale.value = l.id === 'string' ? 1 : 0;
      for (const w of l.wells || []) homes.push({ p: V(...w.pos), r: Math.min(3.4, (w.r || 5) * .55), glow: 1 }); for (const id of l.spec.still || []) { const n = l.nodes[id]; if (n) homes.push({ p: V(...n.pos), r: 3.6, glow: .6 }); }
      const n = (5 + Math.floor(r() * 5)) * (gfx.quality === 'low' ? .5 : 1); for (let i = 0; i < Math.max(3, Math.round(n)); i++) list.push({ i, pos: V(0, -999, 0), was: V(), q: new THREE.Quaternion(), home: null, mode: 'dance', seed: r(), age: 9, t: 0, dur: 2, from: V(), wing: .4, flap: r() * 9, size: .30 + r() * .12, at: PERCH[i % PERCH.length], loc: V(), pace: .7 + r() * .6 }); mesh.visible = list.length > 0;
    },
    reset() { homes.length = list.length = 0; level = null; mesh.visible = false; geo.instanceCount = 0; mended.clear(); quiet = false; lift = 0; },
    update(dt) {
      if (!level || dt <= 0) return; const P = G.player, eye = P.pos, t = gfx.time;
      // The lamps come after the first look round: they are placed by the props
      if ((lookT -= dt) <= 0) {
        lookT = .3; k0 = G.props?.scatter?.lamps?.length || 0; const L = []; for (const h of homes) { const d = h.p.distanceTo(eye); if (d < REACH) L.push([d, h]); } for (const l of G.props?.scatter?.lamps || []) { if (l.dead || !l.lp || l.size < 2) continue; const d = Math.hypot(l.lp.x - eye.x, l.lp.y - eye.y, l.lp.z - eye.z); if (d < REACH && d > 1) L.push([d + 6, l.moth ||= { p: V(l.lp.x, l.lp.y, l.lp.z), r: clamp(l.size * .55, 1.1, 2.6), glow: 1 }]); } L.sort((a, b) => a[0] - b[0]);
        // two places at the most, and nobody is moved where it can be seen
        for (const m of list) if (m.mode === 'dance' && L.length) { const h = L[Math.min(L.length - 1, m.i % 3 === 2 ? 1 : 0)][1], d = m.home ? m.home.p.distanceTo(eye) : 1e9; if (!m.home || d > REACH + 8 && m.home !== h) { m.home = h; m.pos.copy(h.p); m.was.copy(m.pos); m.age = 0; } }
        const still = G.peace?.still?.(2) && G.peace.calm && P.alive && G.state === 'play' && !G.map?.open && P.sinceHit > 5; if (danger()) { lift = 3; } const ok = still && lift <= 0; if (ok && !quiet) { let k = 0; for (const m of list.filter(m => m.home && m.home.p.distanceTo(eye) < REACH).sort((a, b) => a.pos.distanceToSquared(eye) - b.pos.distanceToSquared(eye)).slice(0, G.input.touch.active ? 1 : PERCH.length)) { m.mode = 'come'; m.from.copy(m.pos); m.t = -.28 * k; m.dur = clamp(m.pos.distanceTo(eye) / 11, 1.2, 4); m.at = PERCH[k++]; } quiet = k > 0; }
      }
      lift = Math.max(0, lift - dt); const w = G.want, push = w && w.x * w.x + w.y * w.y + w.z * w.z > .04; if (quiet && (P.speed > 3 || push || G.weapons.firing || lift > 0 || !P.alive || G.state !== 'play' || P.sinceHit < 1 || danger())) { quiet = false; lift = Math.max(lift, .4); let any = false; for (const m of list) if (m.mode === 'come' || m.mode === 'sit') { any ||= m.mode === 'sit'; m.mode = 'away'; m.t = 0; } if (any && !mat.uniforms.uWhite.value) G.audio.play('moth-land', { pos: eye, gain: .5, rate: 1.3 }); }
      // Mending: only in the night, and only so much a room
      const sit = N.sitting; if (sit && G.mode === 'night' && P.hull < P.hullMax) { const id = G.world.nearestNode(eye)?.id, had = mended.get(id) || 0, h = Math.min(MEND * dt, ROOM - had, P.hullMax - P.hull); if (h > 0) { mended.set(id, had + h); P.heal(h); } }
      for (const m of list) {
        m.age += dt; m.was.copy(m.pos); m.flap += dt * (m.mode === 'sit' ? 0 : 17 + 5 * Math.sin(t * 1.7 + m.seed * 20)); if (!m.home) continue; const s = m.seed * 40, h = m.home;
        // round the light: loops that never quite close, with small falls and starts
        const a = t * m.pace * 1.5 + s, d = h.r * (.75 + .45 * Math.sin(t * .9 * m.pace + s * 2)); C.set(h.p.x + Math.cos(a) * d, h.p.y + Math.sin(a * 1.7 + s) * h.r * .55 + .25 * Math.sin(t * 5.1 + s), h.p.z + Math.sin(a) * d);
        if (m.mode === 'dance') m.pos.lerp(C, 1 - Math.exp(-5 * dt)); else if (m.mode === 'away') { if ((m.t += dt) >= GONE) { m.mode = 'dance'; m.pos.copy(C); m.was.copy(C); m.age = 0; } } // off past the edge of the glass, and round its lamp again. On the ship they are placed when the picture is, since the ship moves with the eye
        else m.t += dt;
      }
    }
  };
  gfx.preRender.push(dt => {
    if (!level || !mesh.visible) return; const P = G.player, out = P.chaseK > .06, white = mat.uniforms.uWhite.value; let n = 0; cam.updateMatrixWorld(); const eye = cam.position, half = innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / (138 * clamp(Math.min(innerWidth * 1.15, innerHeight) / 760, .62, 1.3)); /* one metre across at one metre off, in rings of the sight (hud.js) */ Q0.copy(cam.quaternion).invert(); for (const m of list) {
      if (!m.home) continue; let lit = 1, size = m.size, up = .15 + .95 * (.5 + .5 * Math.sin(m.flap)), sat = 0;
      if (m.mode === 'come' || m.mode === 'sit') {
        const p = m.at, asp = Math.min(1, cam.aspect / 1.6), k = m.mode === 'sit' ? 1 : clamp(m.t / m.dur), e = smooth(0, 1, k); if (out) { const a = gfx.time * .8 + m.seed * 9; A.copy(P.pos).add(B.set(Math.cos(a) * 2.6, .9 + .5 * Math.sin(a * 2.1), Math.sin(a) * 2.6)); } else A.set(p[0] * asp, p[1], p[2]).applyQuaternion(cam.quaternion).add(eye);
        const way = m.from.distanceTo(A); B.set(Math.sin(gfx.time * 3.1 + m.seed * 30), Math.sin(gfx.time * 4.3 + m.seed * 50), Math.cos(gfx.time * 2.7 + m.seed * 70)).multiplyScalar(Math.min(1.4, way * .1) * (1 - e) * Math.min(1, k * 6)); m.pos.copy(m.from).lerp(A, e).add(B); if (m.mode === 'come' && k >= 1) { m.mode = 'sit'; m.t = 0; if (!white) G.audio.play('moth-land', { pos: A, gain: .35, rate: .9 + m.seed * .25 }); G.events.emit('moth', { n: N.sitting }); }
        size *= SMALL * .36 + (1 - SMALL * .36) * smooth(1.5, 7, m.pos.distanceTo(eye)); size = Math.min(size, out ? .3 : 9);
        if (m.mode === 'sit' && !out) { sat = smooth(0, .5, m.t); const breath = Math.sin(gfx.time * (1.1 + m.seed) + m.seed * 9); up = up * (1 - sat) + sat * (.62 + .50 * breath * breath * (.6 + .4 * Math.sin(gfx.time * .31 + m.seed * 20))); lit = 1.3; }
        m.loc.copy(m.pos).sub(eye).applyQuaternion(Q0);
      } else if (m.mode === 'away') { const k = clamp(m.t / GONE); A.copy(m.loc); A.x *= 1 + k; A.y *= 1 + k * .5; m.pos.copy(A).applyQuaternion(cam.quaternion).add(eye); size *= SMALL * .36 * (1 - k * k); m.was.copy(m.pos); }
      // it looks where it goes; at rest it looks where its place says
      A.subVectors(m.pos, m.was); if (m.mode === 'sit' && !out) { const p = m.at; Q.copy(cam.quaternion).multiply(M0.setFromEuler(E.set(p[4], p[3] + .05 * Math.sin(gfx.time * .7 + m.seed * 9), 0, 'YXZ'))); m.q.slerp(Q, 1 - Math.exp(-9 * Math.max(dt || 0, .016))); } else if (A.lengthSq() > 1e-7) { A.normalize(); A.y = clamp(A.y, -.6, .6) + .15; M.lookAt(A.negate(), B.set(0, 0, 0), UP); Q.setFromRotationMatrix(M); Q.multiply(M0.setFromEuler(E.set(0, Math.PI, 0))); m.q.slerp(Q, 1 - Math.exp(-6 * Math.max(dt || 0, .016))); }
      const far = m.pos.distanceTo(eye); if (far > 75) continue; if (far < 9 && !out) { A.copy(m.pos).sub(eye).applyQuaternion(Q0); const z = Math.max(-A.z, .05), x = Math.abs(A.x) / z * half; size *= Math.max(smooth(5, 9, far), smooth(1.35, 1.65, x) * smooth(2, 1.6, A.y / z * half)); if (size < .004) continue; } /* whatever is near keeps out of the middle and from under the words */ size *= clamp(m.age * 1.5); if (m.mode === 'dance') size *= smooth(75, 58, far) * (1 + .5 * smooth(8, 40, far)); aP.setXYZW(n, m.pos.x, m.pos.y, m.pos.z, size); aQ.setXYZW(n, m.q.x, m.q.y, m.q.z, m.q.w); aS.setXYZW(n, up, m.seed, sat, lit * (m.home.glow || 1)); n++;
    }
    geo.instanceCount = n; aP.needsUpdate = aQ.needsUpdate = aS.needsUpdate = true;
  });
  return N;
}
const M0 = new THREE.Quaternion(), Q0 = new THREE.Quaternion();
