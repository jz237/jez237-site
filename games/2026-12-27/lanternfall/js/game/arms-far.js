// The arms from behind the side doors. DRAWSTRING: a thread paid out behind the ship; fly round them, cross it, and the loop draws tight.
// COUPLET: a bead on one, a bead on another, and a cord that shares every blow. The PARASOL has a file of its own (arms-far-parasol.js).
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, spare } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
import { createParasol, parasolRelic, parasolDef } from './arms-far-parasol.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), FWD = new THREE.Vector3(0, 0, -1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), S = v3(), U = v3(), W2 = v3(), M = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
// A machine has a body that moves by itself (a) and a kind (T). A part of a warden may carry fields of the same names that mean something else, so ask this and never for the field alone
const machine = t => !t.boss && !!t.T && !!t.a && typeof t.a === 'object';
const DECOR = /prop|crystal|lamp/, CLOSED = t => /^(mirror|lithic)$/.test(t.type) && (!machine(t) || (t.a.open ?? 0) <= .45); // shut behind its plates just now
// Ways in that armour does not cover: from the side, a hair from behind
const seep = (t, s, o) => { if (t.fwd) o.crossVectors(t.fwd, Math.abs(t.fwd.y) < .9 ? Y : X).normalize().multiplyScalar(s).addScaledVector(t.fwd, .22).normalize(); else o.set(s, 0, 0); return o; };

export const lamps = [
  { id: 'drawstring', name: 'Drawstring', short: 'DRW', color: col(1, .42, .46), cost: 5, bot: (t, d, near) => t.boss ? 0 : near > 1 && d < 34 ? Math.min(4, near) : 0 }, parasolDef];
export const heavies = [{ id: 'couplet', name: 'Couplet', short: 'CPL', color: col(.40, .95, .95), start: 4, max: 8, wait: .3, bot: (t, d, near) => d < 75 && (near > 1 || t.boss) ? 1 : 0 }];
const HINT = { drawstring: ['Hold, and fly round them', 'Cross your own thread and the loop draws tight. The arc at your sights shows how much is left.'], parasol: ['Hold to catch, let go to throw', 'Open it a moment before a shot lands for a gold petal and some light back.'], couplet: ['Tie one to another', 'Fire at one, then at a second. Shoot the soft one and the hard one feels it.'] };

// ---------------------------------------------------------------- the relics
const torus = (R, r, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc), cone = (r, h, n = 6) => flat(new THREE.ConeGeometry(r, h, n)), ico = (r, d = 0) => flat(new THREE.IcosahedronGeometry(r, d)), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i));
const wire = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 5, false);
export const relics = {
  // a spindle wound with light, and one loop of it flown off and come back
  drawstring: () => build([[cyl(.05, .05, 1.5, 8), MIX.steel], [cyl(.34, .20, .10, 12), MIX.brass, [0, .52, 0]], [cyl(.20, .34, .10, 12), MIX.brass, [0, -.52, 0]], [cone(.09, .26, 6), MIX.brass, [0, .86, 0]], [cone(.09, .26, 6), MIX.brass, [0, -.86, 0], [Math.PI, 0, 0]], ...Array.from({ length: 9 }, (_, i) => [torus(.17 + .07 * Math.sin((i + .5) / 9 * Math.PI), .032, 5, 20), i % 3 ? MIX.glow : MIX.glint, [0, -.40 + i * .10, 0], [H + .10 * (i & 1 ? 1 : -1), 0, 0]]),
    [wire([[.20, .30, .1], [.55, .42, .42], [.98, .16, .20], [.86, -.18, -.48], [.20, -.10, -.86], [-.62, .16, -.70], [-.98, .20, .02], [-.62, -.02, .66], [.05, -.20, .84], [.60, -.02, .56]], .022, 80), MIX.glow], ...around(7, a => [ico(.05), MIX.glint, [Math.cos(a) * .92, .12 * Math.sin(a * 2 + 1), Math.sin(a) * .80]])]),
  parasol: parasolRelic,
  // two ringed beads and the cord between them
  couplet: () => build([...[-1, 1].flatMap(s => { const p = [s * .62, s * .30, 0]; return [[ico(.25, 2), MIX.glow, p], [torus(.36, .045, 6, 26), MIX.brass, p, [H * .7, s * .5, 0]], [torus(.42, .016, 5, 26), MIX.glint, p, [H * 1.2, -s * .6, 0]], ...around(3, a => [cone(.06, .20, 4), MIX.steel, [p[0] + Math.cos(a) * .44, p[1] + Math.sin(a) * .44, 0], [0, 0, a - H]])]; }), [wire([[-.42, -.22, 0], [-.22, .10, .16], [0, 0, 0], [.22, -.10, -.16], [.42, .22, 0]], .028), MIX.glow], [wire([[-.42, -.22, 0], [-.22, -.02, -.16], [0, 0, 0], [.22, .02, .16], [.42, .22, 0]], .020), MIX.glint], [ico(.085, 1), MIX.brass]])
};
const beadShape = () => build([[ico(.30, 2), MIX.glow], [torus(.44, .055, 6, 26), MIX.brass, [0, 0, 0], [H, 0, 0]], [torus(.44, .030, 5, 26), MIX.glint, [0, 0, 0], [0, H, 0]], ...around(3, a => [cone(.075, .34, 4), MIX.steel, [Math.cos(a) * .50, 0, Math.sin(a) * .50], [0, -a, -H]])]);

// ---------------------------------------------------------------- strands: spun light. Smooth curves through any number of points, drawn as one draw call
// Each piece runs from its second point to its third; the outer two bend it. u is the length along the thread in metres, so the twist never jumps
export const ST = { thread: 0, cord: 1 };
export function strands(kit, cap = 340) {
  const mat = kit.gfx.fxMaterial({
    name: 'strand', ink: .6, attributes: 'in vec4 iA,iB,iC,iD,iE,iF;', varyings: 'vec4 vL;vec4 vC;vec4 vF;', head: kit.HEAD,
    // the air moves it: offsets hang on u alone, so neighbours agree
    vertexHead: 'vec3 cr(float t){vec3 a=iA.xyz,b=iB.xyz,c=iC.xyz,d=iD.xyz;float u=mix(iB.w,iC.w,t),w=iF.w;return .5*((2.*b)+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t)+vec3(sin(u*.31+uTime*1.1),.9*sin(u*.23-uTime*.9+iF.z*6.)+.45*sin(u*.71+uTime*1.7),cos(u*.27+uTime*1.3))*w;}',
    vertex: 'float t=position.x;vec3 p=cr(t),q=cr(t+.03),T=normalize(q-p+1e-6),e=uEye-p;float dl=length(e);vec3 sd=cross(T,e);sd/=max(length(sd),1e-4);float hw=max(iA.w,dl*.0095*step(1e-4,iA.w));pos=p+sd*position.y*hw;vL=vec4(mix(iB.w,iC.w,t),position.y,hw,iA.w/max(hw,1e-4));vC=vec4(iE.rgb,mix(iD.w,iE.w,t));vF=iF;',
    fragment: /* glsl */`float u=vL.x,y=vL.y,yy=y*y,k=vC.a,ht=vF.y,px=max(fwidth(y),.004);int K=int(vF.x+.5);vec3 C=vC.rgb,G=vec3(1.,.70,.30),W=vec3(.78,.88,1.);float ed=1.-smoothstep(.72,1.,abs(y));
float fr=K==0?2.3:3.4,am=K==0?.46:.40,sp=K==0?-1.6:5.;vec3 s=vec3(0.);float n=K==0?3.:2.;
for(float i=0.;i<n;i++){float a=u*fr+i*6.2832/n+uTime*sp,y0=am*sin(a)*(1.+.25*sin(u*.37+i));float w=.075+px*.8,l=smoothstep(w,w*.25,abs(y-y0))*(.45+.55*smoothstep(-1.,1.,cos(a)));vec3 h=K==0?(i<.5?C*C*1.5:i<1.5?mix(C,G,.85)*1.05:mix(C,W,.80)*.85):(i<.5?C:mix(C,vec3(1.),.75));s+=h*l;}
float far=smoothstep(.10,.42,px);s=mix(s,(C*1.25+vec3(.10,.08,.06))*exp(-yy*6.)*1.25,far);
float cell=K==0?2.7:1.9,q=u/cell,id=floor(q),bx=(fract(q)-.5)*cell/max(vL.z,.02),tw=pow(.5+.5*sin(uTime*2.3+id*2.4),8.);float bead=exp(-(bx*bx+yy)*mix(26.,9.,far)),gl=exp(-(pow(bx+.07,2.)+pow(y-.08,2.))*150.);
float run=exp(-pow((fract(u*.021-uTime*(K==0?.55:1.1))-.5)*15.,2.));
c.rgb=(s*(1.1+2.2*run+1.7*ht)+C*C*exp(-yy*3.)*(.30+.75*ht+.35*run)+mix(C,vec3(1.),.40)*bead*(.8+3.4*tw+1.2*ht)+vec3(1.)*gl*(1.5+6.*tw)*(1.-far)+vec3(1.,.90,.80)*exp(-yy*60.)*ht*1.6)*k;
c.rgb*=mix(1.,.62,far*(1.-vL.w));c*=ed*soft(.4)*smoothstep(1.2,4.5,vDepth);c.rgb*=exp(-vDepth*uFogD*.35);`
  }), p = kit.pool(new kit.Pool(kit.G, kit.strip(7), mat, cap, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4], ['iE', 4], ['iF', 4]], kit.gfx.fScene, 7));
  const put = (o, i, a, j, w) => { o[i] = a[j]; o[i + 1] = a[j + 1]; o[i + 2] = a[j + 2]; o[i + 3] = w; };
  // pts: x y z in a row, n of them; us and ks: the length and the brightness at each
  p.run = (pts, us, ks, n, ring, w, c, style, heat, seed, sway) => {
    const [a, b, d, e, f, g] = p.d, m = ring ? n : n - 1; for (let i = 0; i < m; i++) {
      if (p.n >= p.cap) return; const i2 = ring ? (i + 1) % n : i + 1, i0 = ring ? (i + n - 1) % n : Math.max(0, i - 1), i3 = ring ? (i + 2) % n : Math.min(n - 1, i + 2); if (ks[i] < .003 && ks[i2] < .003) continue; const o = p.n++ * 4;
      put(a, o, pts, i0 * 3, w); put(b, o, pts, i * 3, us[i]); put(d, o, pts, i2 * 3, ring && !i2 ? us[n - 1] + us[1] - us[0] : us[i2]); put(e, o, pts, i3 * 3, ks[i]); f[o] = c.r; f[o + 1] = c.g; f[o + 2] = c.b; f[o + 3] = ks[i2]; g[o] = style; g[o + 1] = heat; g[o + 2] = seed; g[o + 3] = sway;
    }
  }; return p;
}
// The film that stands in a closed loop for the half second it needs to draw tight: slices from the middle to two neighbours on the rim
function films(kit) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); g.setIndex([0, 1, 2]);
  const mat = kit.gfx.fxMaterial({
    name: 'loopfilm', ink: .35, attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vL;vec4 vC;', vertex: 'float b=position.x,c=position.y;pos=iA.xyz*(1.-b-c)+iB.xyz*b+iC.xyz*c;vL=vec4(b+c,iB.w*b+iC.w*c+(1.-b-c)*.5*(iB.w+iC.w),iA.w,0.);vC=iD;',
    fragment: /* glsl */`float r=vL.x,u=vL.y,t=vL.z,k=vC.a;float n=vfbm(vPos*.32+vec3(0.,uTime*1.3,0.));vec3 film=.55+.45*cos(6.2832*(r*1.3+n*1.4-t*1.2+vec3(0.,.33,.67)));float f=abs(dot(normalize(cross(dFdx(vPos),dFdy(vPos))),V));
float hair=pow(abs(sin(u*2.6+n*3.)),14.)*smoothstep(.12,.55,r);float rim=pow(r,9.);float wave=exp(-pow((r-(1.-t))/.10,2.));
c.rgb=(mix(vC.rgb,film,.55)*(.045+.10*pow(1.-f,2.)+.20*rim)+vC.rgb*hair*.22+mix(vC.rgb,vec3(1.),.5)*wave*.30)*k;c.a=.03*k*r;c*=soft(1.)*smoothstep(1.,5.,vDepth);`
  }), p = kit.pool(new kit.Pool(kit.G, g, mat, 100, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4]], kit.gfx.fScene, 5));
  p.fan = (o, pts, us, n, c, t, k) => { const [a, b, d, e] = p.d; for (let i = 0; i < n && p.n < p.cap; i++) { const j = p.n++ * 4, i2 = (i + 1) % n; a[j] = o.x; a[j + 1] = o.y; a[j + 2] = o.z; a[j + 3] = t; b[j] = pts[i * 3]; b[j + 1] = pts[i * 3 + 1]; b[j + 2] = pts[i * 3 + 2]; b[j + 3] = us[i]; d[j] = pts[i2 * 3]; d[j + 1] = pts[i2 * 3 + 1]; d[j + 2] = pts[i2 * 3 + 2]; d[j + 3] = i2 ? us[i2] : us[n - 1] + us[1] - us[0]; e[j] = c.r; e[j + 1] = c.g; e[j + 2] = c.b; e[j + 3] = k; } }; return p;
}

export function create(kit) {
  const { G, gfx, P, W, AIM, GLOW, RIB, WHITE, glow, rib, spark, strike, muzzle } = kit, world = G.world, strand = strands(kit), film = films(kit), mBead = kit.model(beadShape(), 8);
  const snd = (n, o) => G.audio.play(n, o), live = () => G.state === 'play' && P.alive && P.control, landed = n => { const s = G.director.stats; if (s) s.hits += n; };
  const still = ticked => { const s = G.director.stats; if (s && ticked) s.shots--; }, count = n => { const s = G.director.stats; if (s) s.shots += n; }; // the core counts a shot for every tick; a thread throws nothing until it closes
  let hintT = 0, hint = null; G.events.on('unlock', e => { if (HINT[e.id] && !G.demo) { hint = HINT[e.id]; hintT = 1.6; } });
  const tell = dt => { if (hint && (hintT -= dt) <= 0) { G.events.emit('toast', { text: hint[0], sub: hint[1], tone: 'info', time: 6 }); hint = null; } };

  // ================================================================ DRAWSTRING
  // The thread is measured where the ship was, not where its nose pointed. LIFE is told in ship lengths, so a slower pace may fly the same circle
  const DC = kit.def('drawstring').color, CAP = 256, MASK = CAP - 1, STEP = 1.15, LEN = 185, LIFE = 8, SMALL = 22, NEAR = 8, SLACK = 16, ROUND = .24, BASE = 90, MORE = 20, MOST = 220, PART = 90, DRAW = .5;
  const px = new Float64Array(CAP * 3), vx = new Float32Array(CAP * 3), sx = new Float64Array(CAP * 3), born = new Float64Array(CAP), len = new Float64Array(CAP); // where it lies, where it is drawn, the running sum of the swept area, when, how far along
  let head = 0, tail = 0, on = false, grace = 0, paid = 0, clock = 0, fill = 0, fillJ = -1, turn = 1, peekT = 0, inside = 0, loopS = null, spool = 0; // nodes tail..head-1, by running number
  const pull = { x: 0, y: 0, z: 0, area: 0, round: 0, chord: 0 }, shipAt = v3(), axX = v3(), axY = v3(), mid = v3(), nrm = v3(); let R0 = 1;
  const P2 = new Float64Array(CAP * 2 + 4); let nP = 0;
  const wipe = () => { head = tail = 0; paid = 0; fill = 0; fillJ = -1; inside = 0; };
  function node(p, q) { // q: where it is drawn
    const i = (head & MASK) * 3, j = ((head - 1) & MASK) * 3; px[i] = p.x; px[i + 1] = p.y; px[i + 2] = p.z; vx[i] = q.x; vx[i + 1] = q.y; vx[i + 2] = q.z; if (head > tail) { const x = px[j], y = px[j + 1], z = px[j + 2]; paid += Math.hypot(p.x - x, p.y - y, p.z - z); sx[i] = sx[j] + y * p.z - z * p.y; sx[i + 1] = sx[j + 1] + z * p.x - x * p.z; sx[i + 2] = sx[j + 2] + x * p.y - y * p.x; } else sx[i] = sx[i + 1] = sx[i + 2] = 0;
    len[head & MASK] = paid; born[head & MASK] = clock; head++; if (head - tail > CAP - 2) tail++;
  }
  function lay() {
    A.copy(P.pos).addScaledVector(P.up, -1.05); if (head === tail) return node(P.pos, A); const i = ((head - 1) & MASK) * 3; B.set(px[i], px[i + 1], px[i + 2]); C.set(vx[i], vx[i + 1], vx[i + 2]); const d = B.distanceTo(P.pos), n = Math.min(8, Math.floor(d / STEP)); for (let k = 1; k <= n; k++) { const f = k * STEP / d; node(D.lerpVectors(B, P.pos, f), E.lerpVectors(C, A, f)); }
    const life = LIFE / G.pace.cruise; while (tail < head - 2 && (clock - born[tail & MASK] > life || paid - len[tail & MASK] > LEN)) tail++;
  }
  // The loop that would run from node j to the ship: its area, how round it is, and how far the ends lie apart
  function span(j) {
    const i = (j & MASK) * 3, l = ((head - 1) & MASK) * 3, p = P.pos, ax = px[i], ay = px[i + 1], az = px[i + 2], lx = px[l], ly = px[l + 1], lz = px[l + 2]; pull.x = .5 * (sx[l] - sx[i] + ly * p.z - lz * p.y + p.y * az - p.z * ay); pull.y = .5 * (sx[l + 1] - sx[i + 1] + lz * p.x - lx * p.z + p.z * ax - p.x * az); pull.z = .5 * (sx[l + 2] - sx[i + 2] + lx * p.y - ly * p.x + p.x * ay - p.y * ax);
    pull.chord = Math.hypot(p.x - ax, p.y - ay, p.z - az); const arc = paid - len[j & MASK] + Math.hypot(p.x - lx, p.y - ly, p.z - lz) + pull.chord; pull.area = Math.hypot(pull.x, pull.y, pull.z); pull.round = 4 * Math.PI * pull.area / Math.max(arc * arc, 1); return arc - pull.chord;
  }
  // Lays the loop from j flat on the plane that fits it best
  function flatten(j) {
    span(j); nrm.set(pull.x, pull.y, pull.z).normalize(); R0 = Math.sqrt(pull.area / Math.PI); axX.crossVectors(nrm, Math.abs(nrm.y) < .9 ? Y : X).normalize(); axY.crossVectors(nrm, axX); mid.copy(P.pos); let n = 1; for (let i = j; i < head; i++) { const k = (i & MASK) * 3; mid.x += px[k]; mid.y += px[k + 1]; mid.z += px[k + 2]; n++; } mid.divideScalar(n); nP = 0;
    const lay2 = (x, y, z) => { x -= mid.x; y -= mid.y; z -= mid.z; P2[nP++] = x * axX.x + y * axX.y + z * axX.z; P2[nP++] = x * axY.x + y * axY.y + z * axY.z; }; for (let i = j; i < head; i++) { const k = (i & MASK) * 3; lay2(px[k], px[k + 1], px[k + 2]); } lay2(P.pos.x, P.pos.y, P.pos.z);
  }
  // Is it inside? A body that hangs over the edge counts: nobody should have to argue with a thread
  function holds(t) {
    A.subVectors(t.pos, mid); if (Math.abs(A.dot(nrm)) > .6 * R0 + t.radius + 1.5) return false; const x = A.dot(axX), y = A.dot(axY), n = nP / 2, m = t.radius * .7 + .6; let c = false, near = 1e9; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = P2[i * 2], ay = P2[i * 2 + 1], bx = P2[j * 2], by = P2[j * 2 + 1]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; const dx = bx - ax, dy = by - ay, f = clamp(((x - ax) * dx + (y - ay) * dy) / Math.max(dx * dx + dy * dy, 1e-6)); near = Math.min(near, (x - ax - dx * f) ** 2 + (y - ay - dy * f) ** 2); } return c || near < m * m;
  }
  const worth = t => t.alive && !t.friend?.P && !t.ghost && !spare(t) && !(DECOR.test(t.kind || '') && t.kind !== 'crystal'), prey = t => worth(t) && !/crystal|mine|chime/.test(t.kind || '');
  const caught = () => { let n = 0; for (const t of G.targets) if (prey(t) && holds(t)) n++; return n; };
  // Every place where the thread could close now. Somebody inside: a wide reach. Nobody: only where the ship truly crosses it
  function tryClose(reach) {
    let best = -1, bs = -1; for (let j = tail; j < head; j += 2) { const arc = span(j); if (arc < SMALL) break; if (pull.round < ROUND || pull.chord > reach + clamp((Math.sqrt(pull.area / Math.PI) - 14) * .35, 0, 6)) continue; /* a great loop may be closed from a little further off */ const c = pull.chord, a = pull.area; flatten(j); const n = caught(); if (!n && (c > 3.2 || reach > NEAR)) continue; const s = n * 1000 - c * 4 + Math.sqrt(a); if (s > bs) { bs = s; best = j; } } if (best < 0) return false; shut(best); return true;
  }
  function measure(dt) {
    let b = 0, bj = -1; for (let j = tail; j < head; j += 3) { const arc = span(j); if (arc < SMALL * .5) break; const f = Math.pow(clamp(1 - Math.max(0, pull.chord - NEAR) / arc), .66) * smooth(.10, .30, pull.round); if (f > b) { b = f; bj = j; } } fill = damp(fill, b, 16, dt); fillJ = b > .3 ? bj : -1;
    if (fillJ >= 0 && (peekT -= dt) <= 0) { peekT = .1; flatten(fillJ); inside = caught(); turn = nrm.dot(P.up) < 0 ? 1 : -1; } else if (fillJ < 0) inside = 0;
  }
  // ---- a closed loop: MP points that run to the middle, and whoever stood inside
  const MP = 44, loops = Array.from({ length: 3 }, () => ({ on: false, t: 0, c: v3(), n: v3(), u: v3(), v: v3(), R: 1, p: new Float32Array(MP * 3), now: new Float32Array(MP * 3), was: new Float32Array(MP * 3), us: new Float32Array(MP), ks: new Float32Array(MP), got: [], n0: 0, cross: 0, seed: 0, done: 0 })); let loopI = 0;
  function shut(j) {
    flatten(j); const L = loops[loopI++ % loops.length]; if (L.on && !L.done) finish(L); L.on = true; L.t = 0; L.done = 0; L.seed = rnd(); L.R = R0; L.n.copy(nrm); L.u.copy(axX); L.v.copy(axY); L.got.length = 0; L.c.copy(mid);
    // drawn points, evenly along it: node j .. head-1, then the ship, then home
    const n = head - j; for (let i = 0; i < MP; i++) { const f = i / MP * (n + Math.min(8, pull.chord / STEP)), a = Math.min(n - 1, Math.floor(f)), b = Math.min(n - 1, a + 1), g = f > n - 1 ? (f - n + 1) / (1 + Math.min(8, pull.chord / STEP)) : f - a, ia = ((j + a) & MASK) * 3, ib = (f > n - 1 ? j & MASK : (j + b) & MASK) * 3; for (let k = 0; k < 3; k++) L.p[i * 3 + k] = lerp(vx[ia + k], vx[ib + k], g); L.us[i] = i * 2 * Math.PI * R0 / MP; }
    let near = 1e9; for (let i = 0; i < MP; i++) { const d = Math.hypot(L.p[i * 3] - P.pos.x, L.p[i * 3 + 1] - P.pos.y, L.p[i * 3 + 2] - P.pos.z); if (d < near) { near = d; L.cross = i; } } L.now.set(L.p); L.was.set(L.p);
    let sum = 0; S.set(0, 0, 0); for (const t of G.targets) if (worth(t) && L.got.length < 24 && holds(t)) { const mv = machine(t) && !!t.vel ? (t.T.mass > 3.5 ? .4 : 1) : 0, g = { t, p: t.pos.clone(), mv, plate: CLOSED(t), foe: prey(t) }; L.got.push(g); if (g.foe && machine(t)) { kit.hold(t).stun = Math.max(kit.hold(t).stun, DRAW + .1); G.enemies.release?.(t); t.charge = 0; S.add(t.pos); sum++; } }
    L.n0 = L.got.reduce((n, g) => n + (g.foe ? 1 : 0), 0); if (sum) L.c.lerp(S.divideScalar(sum), .5); // it draws towards the middle of whom it holds
    count(1); snd('string-close', { gain: L.n0 ? 1 : .55, rate: L.n0 ? 1 : 1.12 }); if (L.n0) snd('lock', { gain: .4, rate: 1.5 }); P.shake(.05); spark(GLOW.star, M.set(L.p[L.cross * 3], L.p[L.cross * 3 + 1], L.p[L.cross * 3 + 2]), DC, 4, .25, 1.2);
    fray(tail, j); wipe(); fill = 0; if (G.demo) grace = 0;
  }
  function stepLoop(L, dt) {
    L.t += dt; const k = clamp(L.t / DRAW), s = 1 - (k < .16 ? .03 * k / .16 : .03 + .97 * Math.pow((k - .16) / .84, 2.2)), end = Math.min(3.2, 1.1 + L.n0 * .22), n = MP; if (L.done) { L.done += dt; const u = L.done / .5; if (u >= 1) { L.on = false; L.got.length = 0; return; } /* the last pull, and the ring it lets go */ const q = Math.max(.04, 1 - u * 3.4), big = 1 + 2.6 * (1 - Math.pow(1 - u, 2.5)); for (let i = 0; i < n * 3; i++) { const c = i % 3 === 0 ? L.c.x : i % 3 === 1 ? L.c.y : L.c.z, d = L.now[i] - c; L.was[i] = c + d * q; } if (q > .05) { L.ks.fill(3.2 * kit.calm()); strand.run(L.was, L.us, L.ks, n, true, .46, DC, ST.thread, 1, L.seed, 0); } for (let i = 0; i < n * 3; i++) { const c = i % 3 === 0 ? L.c.x : i % 3 === 1 ? L.c.y : L.c.z; L.was[i] = c + (L.now[i] - c) * big; } L.ks.fill(1.8 * (1 - u) * (1 - u) * (L.n0 ? 1 : .5)); strand.run(L.was, L.us, L.ks, n, true, .22, DC, ST.thread, .2, L.seed, .1 * u); gfx.addLight(L.c, DC, 200 * (1 - u) * (L.n0 ? 1 : .4), 26); return; }
    // Seen from inside its own plane a ring is only a line. So it billows: a saddle that rises as the loop lets go of the rock and lies down as it closes
    const wave = Math.min(5, L.R * .30) * smooth(0, .3, k) * (1 - .55 * k); L.was.set(L.now); for (let i = 0; i < n; i++) { const a = i / n * TAU, o = i * 3, x = L.p[o] - L.c.x, y = L.p[o + 1] - L.c.y, z = L.p[o + 2] - L.c.z, r = Math.hypot(x, y, z) || 1, q = Math.max(s, Math.min(1, end / r)), h = wave * Math.sin(a * 2 + L.seed * 6 + k * 3) * (.5 + .5 * s) + .4 * Math.sin(a * 7 - L.t * 40) * k * (1 - k) * 4; L.now[o] = L.c.x + x * q + L.n.x * h; L.now[o + 1] = L.c.y + y * q + L.n.y * h; L.now[o + 2] = L.c.z + z * q + L.n.z * h; let da = Math.abs(i - L.cross); da = Math.min(da, n - da) / (n / 2); /* light runs both ways round from where it closed */ L.ks[i] = 1.15 + 5 * Math.exp(-(((da - k * 2.6) / .16) ** 2)) * kit.calm() + 2.4 * k * k; }
    strand.run(L.now, L.us, L.ks, n, true, .34 + .16 * k, DC, ST.thread, .35 + .65 * k, L.seed, 0); if (k > .2 && dt > 0) { for (let i = 0; i < n; i++) L.ks[i] *= .28; strand.run(L.was, L.us, L.ks, n, true, .5, DC, ST.thread, 0, L.seed, 0); }
    film.fan(L.c, L.now, L.us, n, DC, k, smooth(0, .12, k) * (.5 + 1.1 * k) * kit.calm()); for (let i = 0; i < 3; i++) { const o = ((L.cross + i * 15) % n) * 3; gfx.addLight(M.set(L.now[o], L.now[o + 1], L.now[o + 2]), DC, 60 + 60 * k, 20); } if (rnd() < dt * 60) { const o = Math.floor(rnd() * n) * 3; G.fx.sparks(M.set(L.now[o], L.now[o + 1], L.now[o + 2]), D.subVectors(L.c, M).normalize(), 2, { color: DC, speed: 12, spread: .5, life: .4, size: .04 }); }
    if (dt > 0) for (const g of L.got) { const t = g.t; if (!t.alive || !g.mv || t.ghost) continue; E.subVectors(g.p, L.c); const r = E.length() || 1, q = Math.max(s, Math.min(1, (end * .7 + t.radius * .5) / r)); A.copy(L.c).addScaledVector(E, q).sub(t.pos).multiplyScalar(g.mv); A.clampLength(0, 90 * dt); t.pos.add(A); world.collide(t.pos, t.radius * .8, N); G.solid(t.pos, t.radius * .8, t.vel); t.vel.set(0, 0, 0); t.wp?.copy(t.pos); }
    if (k >= 1) finish(L);
  }
  function finish(L) {
    L.done = 1e-3; const full = Math.min(MOST, BASE + MORE * Math.max(0, L.n0 - 1)); if (L.n0) { landed(1); snd('snarl-cut', { pos: L.c, gain: .5, rate: 1.3 }); }
    for (const g of L.got) { const t = g.t; if (!t.alive || t.ghost) continue; if (!g.foe) { strike(t, 60, t.pos, A.subVectors(L.c, t.pos).normalize(), 'drawstring', true); continue; } seep(t, rnd() < .5 ? 1 : -1, D); B.copy(t.pos).addScaledVector(D, -t.radius * .8); const n = t.boss ? PART : full * (g.plate ? .3 : 1); /* yanked open it takes more, so this comes to about two fifths */ strike(t, n, B, D, 'drawstring'); if (t.alive && machine(t)) kit.hold(t).stun = 1.2; spark(GLOW.star, t.pos, DC, 2 + t.radius, .2, .8); }
    const n = L.n0; if (n) { spark(GLOW.star, L.c, WHITE, 4 + n, .24, 1.2); G.fx.ring(L.c, null, DC, 7 + n, .5); G.fx.ring?.(L.c, L.n, DC, 9 + n, .5); G.fx.flash?.(L.c, DC, 260 + 40 * n, 30, .3); gfx.shock(L.c, 22 + n * 2, .03 * kit.calm(), .4); G.fx.sparks(L.c, null, 26 + n * 6, { color: DC, speed: 22, spread: 1, life: .7, size: .05 }); P.shake(clamp(.28 - L.c.distanceTo(P.pos) / 200)); if (n > 2) W.bloom(L.c, DC, 8, .4, 1.1); if (n > 3) G.slowmo = Math.max(G.slowmo, .12); } else { G.fx.ring(L.c, null, DC, 4, .4); G.fx.burst(L.c, DC, 14, 5, { life: .8 }); }
    for (let i = 0; i < MP; i += 3) G.fx.burst(M.set(L.now[i * 3], L.now[i * 3 + 1], L.now[i * 3 + 2]), DC, 2, 3, { life: .8, grav: .15 });
  }
  // ---- what is left of a thread that was let go: it loosens, sinks and goes out from the ends
  const GN = 130, frayP = new Float32Array(GN * 3), frayU = new Float32Array(GN), frayK = new Float32Array(GN), frayS = new Float32Array(GN); let frayN = 0, frayT = 9;
  function fray(a, b) { frayN = 0; for (let i = a; i < b && frayN < GN; i += 2) { const o = (i & MASK) * 3; frayP[frayN * 3] = vx[o]; frayP[frayN * 3 + 1] = vx[o + 1]; frayP[frayN * 3 + 2] = vx[o + 2]; frayU[frayN] = len[i & MASK]; frayS[frayN] = rnd(); frayN++; } frayT = frayN > 1 ? 0 : 9; }
  function stepFray(dt) { if (frayT > 1.3) return; frayT += dt; const f = frayT / 1.3; for (let i = 0; i < frayN; i++) { frayP[i * 3 + 1] -= dt * (1.2 + 2.6 * frayS[i]) * f * 2; frayK[i] = Math.max(0, 1 - f * (1 + frayS[i] * .9)) * .8; if (dt > 0 && rnd() < dt * .8) G.fx.burst(M.set(frayP[i * 3], frayP[i * 3 + 1], frayP[i * 3 + 2]), DC, 1, 1.2, { life: .9, grav: .3 }); } strand.run(frayP, frayU, frayK, frayN, false, .24, DC, ST.thread, 0, .3, .10 + f * .5); }
  // ---- drawing the live thread
  const dp = new Float32Array(150 * 3), du = new Float32Array(150), dk = new Float32Array(150);
  function drawThread() {
    const life = LIFE / G.pace.cruise, hot = smooth(.62, 1, fill); let n = 0; for (let i = tail + (tail & 1); i < head && n < 146; i += 2) { const k = i & MASK, o = k * 3, left = Math.min((life - (clock - born[k])) / 1.1, (LEN - (paid - len[k])) / 14, 1); dp[n * 3] = vx[o]; dp[n * 3 + 1] = vx[o + 1]; dp[n * 3 + 2] = vx[o + 2]; du[n] = len[k]; dk[n] = Math.max(.02, left) * (.85 + .5 * hot); n++; } if (!n) return;
    muzzle(0, -.98, .7, A); dp[n * 3] = A.x; dp[n * 3 + 1] = A.y; dp[n * 3 + 2] = A.z; du[n] = paid + Math.hypot(A.x - dp[n * 3 - 3], A.y - dp[n * 3 - 2], A.z - dp[n * 3 - 1]) * .5; dk[n] = .9; n++; strand.run(dp, du, dk, n, false, .27, DC, ST.thread, hot * .5, .3, .13);
    for (let i = 0; i < 4; i++) { const o = Math.floor((i + .5) / 4 * (n - 1)) * 3; if (P.pos.distanceToSquared(M.set(dp[o], dp[o + 1], dp[o + 2])) > 16) gfx.addLight(M, DC, 26 + 40 * hot, 17); }
    // the end you are flying for, and the thread that already reaches out for it
    const j = fillJ >= 0 && fillJ < head ? fillJ : -1; if (j >= 0) { const o = (j & MASK) * 3; M.set(vx[o], vx[o + 1], vx[o + 2]); const d = M.distanceTo(P.pos), w = smooth(.5, .8, fill), pu = .8 + .2 * Math.sin(gfx.time * 9); if (d > 3) { glow.put(GLOW.star, M, M, (1.3 + 1.6 * hot) * pu * (1 + d * .012), DC, w * 1.1 * kit.calm(), 0, .1); glow.put(GLOW.soft, M, M, 2.2 + hot, DC, w * .9); }
      if (d < 34 && w > .02 && d > 3) { const r = Math.min(1, (34 - d) / 22); for (let i = 0; i < 6; i++) { const f = i / 5 * r; B.copy(A).lerp(M, f); dp[i * 3] = B.x; dp[i * 3 + 1] = B.y - Math.sin(f * Math.PI) * .6; dp[i * 3 + 2] = B.z; du[i] = paid + f * d; dk[i] = w * .55 * (1 - .5 * f); } strand.run(dp, du, dk, 6, false, .16, DC, ST.thread, .2, .7, .05); } }
  }
  // The thread swings the ship: what turns with the nose is its way, too. Flown sideways with an eye on the middle, that makes a circle, where thrust alone would drift outward.
  // Under a thumb or a stick it also keeps the nose on whoever was before it, so one hand is enough
  const wasQ = new THREE.Quaternion(), dq = new THREE.Quaternion(); let eye = null, eyeT = 0, ring = 0;
  function swing(dt) {
    dq.copy(P.quat).multiply(Q.copy(wasQ).invert()); wasQ.copy(P.quat); if (dq.w < 0) dq.set(-dq.x, -dq.y, -dq.z, -dq.w); if (dq.w > .9) P.vel.applyQuaternion(dq); // (a jump is no turn)
    const I = G.input; if (G.demo || I.device !== 'pad' && !I.touch.active) return; const side = P.vel.dot(P.right); if ((eyeT -= dt) <= 0 || eye && !eye.alive) { eyeT = .3; let bs = eye?.alive ? 1.25 : .75; const keep = eye; eye = null; for (const t of G.targets) { if (!prey(t) || !fair(t)) continue; A.subVectors(t.pos, P.pos); const d = A.length(); if (d < 6 || d > 48) continue; const an = Math.acos(clamp(A.dot(P.fwd) / d, -1, 1)) + d * .006 - (t === keep ? .5 : 0); if (an < bs && an + (t === keep ? .5 : 0) < 1.3) { bs = an; eye = t; } } if (eye !== keep) ring = 0; }
    if (!eye || Math.abs(side) < 7) return; A.subVectors(eye.pos, P.pos); const d = A.length(), away = -P.vel.dot(A) / d; if (!ring || d < ring || (G.want?.z ?? 0) < -.35) ring = Math.min(d, 30); else { const f = Math.min(1, dt * 9); P.vel.addScaledVector(A, (Math.max(0, away) * f + Math.min(6, d - ring) * f * .6) / d); } A.applyQuaternion(Q.copy(P.quat).invert()); const err = Math.atan2(-A.x, -A.z), up = Math.atan2(A.y, Math.hypot(A.x, A.z)), k = smooth(7, 16, Math.abs(side)); // no quicker than the circle asks for, and a hand on the glass always wins
    const max = Math.min(2.2, Math.abs(side) / Math.max(d, 8) * 1.4 + .4) * dt * k; P.quat.multiply(Q.setFromAxisAngle(Y, clamp((side / Math.max(d, 8) + err * 4) * dt, -max, max))).multiply(Q.setFromAxisAngle(X, clamp(up * 2 * dt, -max * .5, max * .5))).normalize(); P.axes();
  }
  // The choir's shots break on it, and what was light in them comes back
  function cut() {
    if (head - tail < 4 || !W.shotCount()) return; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = tail; i < head; i += 4) { const o = (i & MASK) * 3; x0 = Math.min(x0, px[o]); x1 = Math.max(x1, px[o]); y0 = Math.min(y0, px[o + 1]); y1 = Math.max(y1, px[o + 1]); z0 = Math.min(z0, px[o + 2]); z1 = Math.max(z1, px[o + 2]); }
    kit.eachShot(s => { if (s.friend || s.kind > 1) return false; const p = s.pos; if (p.x < x0 - 7 || p.x > x1 + 7 || p.y < y0 - 7 || p.y > y1 + 7 || p.z < z0 - 7 || p.z > z1 + 7) return false; const step = s.speed * G.dt, r = 1.15 + s.size; for (let i = tail; i < head - 3; i++) { const o = (i & MASK) * 3, x = px[o] - p.x, y = px[o + 1] - p.y, z = px[o + 2] - p.z, b = clamp(x * s.dir.x + y * s.dir.y + z * s.dir.z, 0, step), q = x * x + y * y + z * z - 2 * b * (x * s.dir.x + y * s.dir.y + z * s.dir.z) + b * b; if (q < r * r) { P.refuel(2); snd('string-cut', { pos: p, gain: .7, rate: .95 + rnd() * .2 }); spark(GLOW.star, p, DC, 1.9, .16); G.fx.burst(p, DC, 8, 7, { life: .5 }); return true; } } return false; });
  }
  const drawstring = {
    fire(dt, ticked, first) { still(ticked); grace = G.demo ? .5 : 0; if (!on) { on = true; eye = null; eyeT = 0; wasQ.copy(P.quat); wipe(); snd('string-cut', { gain: .35, rate: .7 }); loopS = G.audio.loop?.('string-pay', { gain: .5 }) || null; } },
    release() { if (grace > 0) return; letDown(true); }, cancel() { letDown(false); },
    step(dt) {
      tell(dt); clock += dt; for (const L of loops) if (L.on) stepLoop(L, dt); stepFray(dt); if (!on) { spool = damp(spool, 0, 8, dt); fill = damp(fill, 0, 12, dt); return; } if (grace > 0 && !W.firing && (grace -= dt) <= 0) { letDown(true); return; }
      if (dt > 0) { swing(dt); lay(); measure(dt); if (!tryClose(NEAR)) cut(); } spool = damp(spool, 1, 8, dt); loopS?.set?.({ gain: .35 + .35 * fill, rate: .9 + .35 * fill }); drawThread();
    },
    reticle(pen) { // the arc fills the way the loop does; a bead for everyone who stands inside
      const { x, y, K, c } = pen, r = 36 * K, hot = fill > .8, a0 = -H; if (!on) { pen.arc(x, y, pen.gap + 5 * K, -H + .5, -H + TAU - .1); pen.stroke(pen.color, 1.4, .9); pen.arc(x + 2 * K, y - pen.gap - 5 * K, 1.6 * K, 0, TAU); c.fillStyle = pen.color; c.fill(); return true; }
      pen.arc(x, y, r, 0, TAU); c.strokeStyle = 'rgba(255,214,210,.16)'; c.lineWidth = 1; c.stroke(); if (fill > .02) { const e = a0 + turn * TAU * Math.min(fill, .999); pen.arc(x, y, r, a0, e); pen.stroke(hot ? '#fff' : pen.color, hot ? 2.8 : 2, .95); pen.arc(x + Math.cos(e) * r, y + Math.sin(e) * r, (hot ? 3.4 : 2.4) * K, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
      const n = Math.min(9, inside); for (let i = 0; i < n; i++) { const a = H + (i - (n - 1) / 2) * .26; pen.arc(x + Math.cos(a) * (r + 9 * K), y + Math.sin(a) * (r + 9 * K), 2.5 * K, 0, TAU); c.fillStyle = pen.color; c.lineWidth = 2; c.strokeStyle = 'rgba(8,6,10,.7)'; c.stroke(); c.fill(); } return true;
    },
    clear() { on = false; grace = 0; loopS?.stop?.(.1); loopS = null; wipe(); frayT = 9; for (const L of loops) { L.on = false; L.got.length = 0; } hint = null; },
    // for tests: how full, how long, who is inside
    get tell() { return { on, fill, inside, len: head > tail ? paid - len[tail & MASK] : 0, loops: loops.filter(L => L.on).length }; }
  };
  function letDown(may) { if (!on) return; on = false; grace = 0; loopS?.stop?.(.25); loopS = null; if (may && live() && head > tail && tryClose(SLACK)) return; if (head - tail > 3) { fray(tail, head); snd('string-cut', { gain: .4, rate: .75 }); } wipe(); }

  // ================================================================ COUPLET
  // A cord has two ends. Each is a machine (or a part of a warden), or a place on the rock. What one loses the other loses, once
  const CC = kit.def('couplet').color, beads = [], cords = [], WAIT = 8, SING = 14, LONG = 60, LEASH = 8, BEAR = 500 /* what one cord can carry over before it has sung itself out */, HEAVY = .45; let first = null, due = [], noteI = 0; const NOTES = [0, 3, 5, 7, 10, 12];
  const end = (t, p, d) => ({ t, at: p.clone(), off: v3(), was: null, wrap: null, stamp: -1, kind: '', n: v3().copy(d || Y) }), tie = t => !!t && t.alive && (t.boss || machine(t)) && !t.friend?.P;
  const place = (e, o) => { if (!e.t) return o.copy(e.at); o.copy(e.off); if (e.t.quat) o.applyQuaternion(e.t.quat); return o.add(e.t.pos); };
  function pin(t, p, d) { const e = end(t, p, d); if (t) { e.off.copy(p).sub(t.pos).setLength(t.radius * .82); if (t.quat) e.off.applyQuaternion(Q.copy(t.quat).invert()); } return e; }
  // The blow is felt where it lands first. The other end feels it a moment later, and only once: both struck by the same blast is not twice the blast
  // Some parts of a warden only pass on what they get (`via`: the part that really loses it). Tied to that very part, there is nothing to share
  const same = (a, b) => a.via === b || b.via === a;
  function listen(cord, e, o) { const t = e.t; if (!t) return; e.was = t.hit; e.wrap = t.hit = (n, p, d, kind) => { const h0 = t.hp, res = e.was.call(t, n, p, d, kind); if (cord.on && kind !== 'couplet' && o.t && !same(t, o.t)) { const lost = h0 === undefined ? (res === 'hurt' ? n : 0) : Math.max(0, h0 - (t.hp ?? 0)); e.stamp = G.time; e.kind = kind; if (lost > 0) due.push({ cord, from: e, to: o, n: lost, kind }); } return res; }; }
  function hush(c) { if (!c.on) return; c.on = false; for (const e of [c.a, c.b]) if (e.t && e.t.hit === e.wrap) e.t.hit = e.was; }
  function share() {
    for (let i = 0; i < due.length; i++) { const q = due[i], t = q.to.t; if (!q.cord.on || !t?.alive || t.ghost) continue; if (q.to.stamp === G.time && q.to.kind === q.kind && /nova|singularity|dart|drawstring|parasol/.test(q.kind)) continue; const n = Math.min(q.n * (t.boss ? HEAVY : 1), BEAR - q.cord.load); if (n <= 0) continue; q.cord.load += n; place(q.to, A); seep(t, rnd() < .5 ? 1 : -1, D); q.to.was.call(t, n, A, D, 'couplet'); q.cord.pluck = Math.min(1.4, q.cord.pluck + .25 + n / 60); q.cord.run = 0; q.cord.way = q.from === q.cord.a ? 1 : -1; if ((q.cord.sayT || 0) <= G.time) { q.cord.sayT = G.time + .09; snd('couplet-share', { pos: A, gain: clamp(.35 + n / 90), rate: Math.pow(2, NOTES[noteI++ % NOTES.length] / 12) }); spark(GLOW.star, A, CC, 1.8 + Math.min(2.5, n * .02), .16, .9); G.fx.sparks(A, D, 4, { color: CC, speed: 12, spread: .9, life: .4, size: .045 }); } if (!t.alive) landed(0); }
    due.length = 0;
  }
  function join(a, b) {
    const c = { on: true, a, b, t: 0, pluck: 1.2, run: 0, way: 1, len: Math.max(LEASH, place(a, A).distanceTo(place(b, B))), leash: !a.t !== !b.t, seed: rnd(), sayT: 0, out: 0, load: 0 }; if (cords.filter(q => !q.out).length >= 3) part(cords.find(q => !q.out)); listen(c, a, b); listen(c, b, a); cords.push(c); snd('couplet-tie', { pos: A.lerp(B, .5), gain: 1 }); for (const e of [a, b]) { place(e, M); spark(GLOW.ring, M, CC, 3.4, .4, 1); spark(GLOW.star, M, CC, 3, .2, 1); } G.fx.flash?.(A, CC, 160, 24, .3); return c;
  }
  function part(c) { if (c.out) return; hush(c); c.out = 1e-3; snd('string-cut', { pos: place(c.a, A), gain: .5, rate: .8 }); }
  function fireBead(to) {
    const b = { pos: v3(), dir: v3(), age: 0, q: new THREE.Quaternion(), trail: G.fx.trail?.(CC, .13, 14, .3) }; muzzle(.45, -.72, 1.9, b.pos); b.dir.subVectors(to || AIM, b.pos).normalize(); beads.push(b); count(1); snd('couplet-bead', { gain: .85, rate: first ? 1.25 : 1 }); P.recoil = Math.min(1, P.recoil + .25); P.kick.addScaledVector(P.fwd, -.05); spark(GLOW.star, M.set(.45, -.7, 1.8), CC, .8, .1, .8, true);
  }
  // What a bead has met: the first waits, the second ties. Returns the charge when it met nothing worth tying
  const back = p => { const w = kit.def('couplet'); w.ammo = Math.min(Math.round(w.max * G.mods.get('ammo')), w.ammo + 1); spark(GLOW.ring, p, CC, 1.6, .3, .6); };
  function land(t, p, d) {
    const e = pin(t, p, d); spark(GLOW.star, p, CC, 2.4, .16, 1); G.fx.sparks(p, A.copy(d).negate(), 9, { color: CC, speed: 13, spread: .8, life: .4, size: .05 }); if (first && first.e.t && !first.e.t.alive) first = null;
    if (first && (t && first.e.t === t || !t && !first.e.t || place(first.e, A).distanceTo(p) > LONG + 6)) { back(place(first.e, A)); first = null; } if (first) { const a = first.e; first = null; join(a, e); landed(1); return; } first = { e, t: 0 }; if (t) landed(1); snd('couplet-bead', { pos: p, gain: .7, rate: .7 });
  }
  function stepBeads(dt) {
    for (let i = beads.length - 1; i >= 0; i--) {
      const b = beads[i]; let gone = false; if (dt > 0) { b.age += dt; W.bend?.(b, dt); const step = 90 * dt; let { t, d } = kit.sweep(b.pos, b.dir, step, .55), met = t ? 1 : 0; const r = world.raycast(b.pos, b.dir, d, .08); if (r >= 0) { d = r; met = 2; } const q = kit.props(b.pos, b.dir, d, .3, 1.4); if (q.d >= 0) { d = q.d; met = 2; } const y0 = b.pos.y; b.pos.addScaledVector(b.dir, d); b.trail?.push(b.pos);
        if (met === 1) { gone = true; if (tie(t)) { strike(t, 6, b.pos, b.dir, 'couplet', true); if (t.alive) land(t, b.pos, b.dir); else back(b.pos); } else { strike(t, 6, b.pos, b.dir, 'couplet', true); back(b.pos); } } else if (met === 2) { gone = true; land(null, b.pos, b.dir); } else if (kit.liquid(y0, b.pos, b.dir.y * step) || b.age > 1.4) { gone = true; back(b.pos); } }
      if (gone) { b.trail?.end?.(); beads.splice(i, 1); continue; } b.q.setFromAxisAngle(A.set(.4, .8, .45).normalize(), b.age * 11); mBead.put(b.pos, b.q, .55, CC, 1.6); A.copy(b.pos).addScaledVector(b.dir, -2.6); glow.put(GLOW.bolt, A, b.pos, .22, CC, .9); glow.put(GLOW.soft, b.pos, b.pos, 1.3, CC, .7); gfx.addLight(b.pos, CC, 40, 14);
    }
  }
  // ---- the cord itself: two strands wound against each other, swinging in its own chord. It sings louder when it carries something
  const CN = 15, cp = new Float32Array(CN * 3), cu = new Float32Array(CN), ck = new Float32Array(CN);
  const drawEnd = (e, k, i) => { place(e, M); Q2.setFromAxisAngle(N.set(.3, .9, .2).normalize(), gfx.time * 2.2 + i * 2); mBead.put(M, Q2, .62 * Math.min(1, k + .2), CC, 1.5 * k); glow.put(GLOW.soft, M, M, 1.7, CC, .75 * k); gfx.addLight(A.copy(M).addScaledVector(e.t ? N.subVectors(M, e.t.pos).normalize() : N.copy(e.n).negate(), .8), CC, 34 * k, 13); };
  function drawCord(c) {
    const k = c.out ? Math.max(0, 1 - c.out / .4) : Math.min(1, c.t * 6), a = place(c.a, S), b = place(c.b, U), L = a.distanceTo(b); D.subVectors(b, a).normalize(); W2.crossVectors(D, Math.abs(D.y) < .95 ? Y : X).normalize(); E.crossVectors(W2, D); const am = (.10 + .75 * c.pluck) * Math.min(1, L / 12) * (c.out ? 1 + c.out * 5 : 1), T = gfx.time, sag = c.leash ? Math.min(2, Math.max(0, LEASH - L)) : Math.min(1.6, L * .035);
    for (let i = 0; i < CN; i++) { const f = i / (CN - 1), w1 = Math.sin(f * Math.PI) * Math.cos(T * 21), w2 = Math.sin(f * TAU) * Math.cos(T * 34 + 1) * .7, w3 = Math.sin(f * Math.PI * 3) * Math.sin(T * 47) * .5; M.lerpVectors(a, b, f).addScaledVector(W2, am * (w1 + w3)).addScaledVector(E, am * (w2 + w1 * .3)); M.y -= Math.sin(f * Math.PI) * sag; cp[i * 3] = M.x; cp[i * 3 + 1] = M.y; cp[i * 3 + 2] = M.z; cu[i] = f * Math.max(6, L); const at = c.way > 0 ? f : 1 - f; ck[i] = k * (1 + (c.t > SING - 2.5 ? -.5 + .5 * Math.sin(c.t * 16) : 0) + 4.5 * Math.exp(-(((at - c.run * 5) / .14) ** 2)) * kit.calm()); if (i === 7) gfx.addLight(M, CC, (24 + 60 * c.pluck) * k, 16); }
    strand.run(cp, cu, ck, CN, false, .20, CC, ST.cord, .12 + Math.min(.6, c.pluck * .5) + .5 * c.load / BEAR, c.seed, 0); drawEnd(c.a, k, 0); drawEnd(c.b, k, 1);
  }
  function stepCords(dt) {
    share(); if (first) { first.t += dt; const e = first.e; if (first.t > WAIT || e.t && !e.t.alive) { spark(GLOW.ring, place(e, A), CC, 2.4, .4, .6); if (first.t > WAIT) snd('string-cut', { pos: A, gain: .35, rate: 1.2 }); first = null; } else { const left = 1 - first.t / WAIT; drawEnd(e, .75 + .25 * Math.sin(first.t * (7 + 10 * (1 - left))), 0); place(e, A); B.copy(P.fwd).negate(); rib.put(RIB.orbit, A, B, .05, CC, .9 * left + .2, 1.1 + .15 * Math.sin(first.t * 5), .2, (gfx.time * .8) % 1); if (G.demo && first.t > .9 && W.currentAlt().id === 'couplet' && kit.def('couplet').ammo > 0 && !beads.length) { let q = null, bd = LONG; for (const t of G.targets) if (tie(t) && t !== e.t && fair(t)) { const d = t.pos.distanceTo(A); if (d < bd && world.clear(P.pos, t.pos, .1)) { bd = d; q = t; } } if (q) { kit.def('couplet').ammo--; fireBead(q.pos); } else first.t = Math.max(first.t, WAIT - 3); } } }
    for (let i = cords.length - 1; i >= 0; i--) {
      const c = cords[i]; c.t += dt; c.run += dt; c.pluck = damp(c.pluck, 0, 2.6, dt); if (c.out) { if ((c.out += dt) > .4) { cords.splice(i, 1); continue; } drawCord(c); continue; } const da = c.a.t && !c.a.t.alive, db = c.b.t && !c.b.t.alive; if (da || db || c.t > SING || c.load >= BEAR) { part(c); drawCord(c); continue; }
      // a leash, or two who may not part by more than the cord: the lighter one gives way
      place(c.a, A); place(c.b, B); const L = A.distanceTo(B), most = c.leash ? LEASH : c.a.t.boss || c.b.t.boss ? 16 : Math.max(c.len + 4, 18), over = L - most; if (dt > 0 && over > 0) { D.subVectors(B, A).divideScalar(L); const ma = weight(c.a), mb = weight(c.b), s = Math.min(over, 60 * dt); haul(c.a, D, s * mb / (ma + mb), dt); haul(c.b, D.negate(), s * ma / (ma + mb), dt); c.pluck = Math.max(c.pluck, Math.min(.5, over * .1)); }
      drawCord(c);
    }
  }
  const weight = e => !e.t || e.t.boss || !e.t.vel ? 1e6 : (e.t.T?.mass ?? 3) * (e.t.elite ? 1.4 : 1);
  function haul(e, d, s, dt) { if (weight(e) > 1e5 || s <= 0) return; const t = e.t; t.pos.addScaledVector(d, s); const v = t.vel.dot(d); if (v < 0) t.vel.addScaledVector(d, -v * .9); if (world.collide(t.pos, t.radius * .8, N) > 0) G.solid(t.pos, t.radius * .8, t.vel); }
  const couplet = {
    fire() { fireBead(); return true; }, step(dt) { stepBeads(dt); stepCords(dt); },
    reticle(pen) { // two rings below the sights: which of the pair is set
      const { x, y, K, c } = pen, r = 3.6 * K, dy = pen.gap + 17 * K, s = 8 * K; if (first) { pen.arc(x, y + dy, 13 * K, -H, -H + TAU * (1 - first.t / WAIT)); c.strokeStyle = pen.color; c.lineWidth = 1.2; c.stroke(); } for (const q of [-1, 1]) { pen.arc(x + q * s, y + dy, r, 0, TAU); pen.stroke(pen.color, 1.4, .95); if (first && q < 0) { c.fillStyle = pen.color; c.fill(); } } pen.seg(x - s + r, y + dy, x + s - r, y + dy); pen.stroke(pen.color, 1.1, first ? .9 : .4);
    },
    clear() { for (const b of beads) b.trail?.end?.(); beads.length = 0; for (const c of cords) hush(c); cords.length = 0; due.length = 0; first = null; },
    get tell() { return { first: !!first, cords: cords.filter(c => !c.out).length, beads: beads.length }; }
  };
  return { drawstring, parasol: createParasol(kit), couplet };
}
