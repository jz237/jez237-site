// Sundered chime: two bells that must ring in the same moment, hung too far apart for one ship. Shoot the engraved plate and your next eight seconds are kept; then a ghost of you flies them again, and again, while you go and strike the other bell.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { PARTS, rigUniforms } from '../ship-mat.js';
import { siteKit, GOLD, WHITE, UP } from './kit.js';
import { threads } from './constellation.js';
import { createChime } from './chime.js'; import { say, none, shut, task, SHUT, STAY, PLAIN } from './say.js';
const TWO = none('Ring two bells together'), FIRST = shut('Shoot the plate first'), NEAR = shut('The near bell first'), NEXT = shut('Now the far bell'), RING = task('Shoot it now'), GHOST = shut('Wait for your ghost'), LATER = shut('When its ring closes'), HIS = shut('Your ghost rings it'), CLOSER = shut('Come closer'), PLATE = task('Shoot it'), AGAIN = say('spare', 'Starts it over');
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), A = v3(), FACE = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), PALE = new THREE.Color(.62, .86, 1), WARM = new THREE.Color(1, .58, .20), COLD = new THREE.Color(.36, .66, 1), { sin, cos, PI, min, max, abs } = Math;
const HZ = 30, LONG = 8, N = HZ * LONG + 1, HEAR = 32, BOLTS = 20;

// The plate: an arched tablet of dark slate in a brass edge. Cut in it are a small ship, a groove round it like a spoken word, eight marks, one for each second, and under them two bells on one thread
// uSay: what it does (0 waiting, 1 listening, 2 giving back), how far along 0..1, just struck, how awake
const plateMaterial = gfx => gfx.gMaterial({
  name: 'site-plate', side: THREE.DoubleSide, uniforms: { uSay: new THREE.Vector4() }, uniformsGLSL: 'uniform vec4 uSay;',
  head: /* glsl */`float ln(float d,float w,float a){return 1.-smoothstep(w,w+a,abs(d));}
float bellCut(vec2 p,float w,float a){float y=(p.y+.30)/.60,h=(.16+.20*pow(sat(1.-y),3.))*sqrt(sat(1.-pow(sat(y),5.)));float side=ln(abs(p.x)-h,w,a)*step(0.,y)*step(y,1.),lip=ln(p.y+.30,w*1.4,a)*step(abs(p.x),.41),top=ln(length(p-vec2(0.,.36))-.07,w,a),tongue=1.-smoothstep(.05,.05+a,length(p+vec2(0.,.39)));return max(max(side,lip),max(top,tongue));}`,
  surface: /* glsl */`vec2 q=vObj.xy,o=q-vec2(0.,.52);float r=length(o),turn=fract(atan(o.x,o.y)/6.2832+1.),front=smoothstep(.6,.9,abs(normalize(cross(dFdx(vObj),dFdy(vObj))).z)),n=vnoise(vObj*2.3),m=vnoise(vObj*19.),aa=max(fwidth(q.x),fwidth(q.y))*1.3+.008;
float bd=q.y>.5?length(q-vec2(0.,.5))-1.75:max(abs(q.x)-1.75,-q.y-2.3),frame=smoothstep(-.17,-.17+aa,bd),line=ln(bd+.26,.012,aa)*front;
float g=abs(fract((r+.014*sin(turn*113.+r*9.)*sin(turn*41.))*7.-turn)-.5)/7.;float groove=(1.-smoothstep(.012,.012+aa,g))*smoothstep(.70,.74,r)*smoothstep(1.16,1.10,r);
float sec=turn*8.,k=floor(sec);vec2 mq=vec2((fract(sec)-.5)*r*.785,r-1.31);float mark=1.-smoothstep(.0,aa,max(abs(mq.x)*1.6+abs(mq.y)-.13,-1.));
vec2 w=vec2(abs(o.x),o.y)/1.3;float body=ln(length(w*vec2(1.3,.9)+vec2(0.,.02))-.21,.014,aa),wing=ln(w.y-.05-.45*(w.x-.18),.014,aa)*step(.17,w.x)*step(w.x,.50),wing2=ln(w.y+.09+.5*(w.x-.17),.014,aa)*step(.16,w.x)*step(w.x,.40),shut=ln(w.x-.50+abs(w.y-.13)*1.6,.014,aa)*step(.05,w.y)*step(w.y,.21),fl=1.-smoothstep(.055,.055+aa,length(vec2(w.x*1.7,w.y+.03-.05*step(-.03,w.y))));
vec2 b=vec2(abs(q.x)-1.02,q.y+1.66);float bells=bellCut(b,.014,aa),thread=ln(q.y+1.56-.16*cos(q.x*2.2),.010,aa)*step(abs(q.x),.62);
float past=smoothstep(uSay.y*8.+.02,uSay.y*8.-.02,k+.5),live=step(.5,uSay.x),needle=smoothstep(.012,.0,abs(fract(turn-uSay.y+.5)-.5))*live*step(.68,r)*step(r,1.22);
s.albedo=mix(vec3(.030,.034,.046),vec3(.085,.085,.10),n*.7+m*.3);s.metal=.15;s.rough=.42+.3*m;vec3 br=mix(vec3(.30,.18,.08),vec3(.80,.53,.24),smoothstep(.3,.8,n*.7+m*.4));float edge=max(frame,1.-front);s.albedo=mix(s.albedo,br,edge);s.metal=mix(s.metal,1.,edge);s.rough=mix(s.rough,.24+.2*m,edge);float cut=sat(max(max(groove,line),max(max(body,wing),max(max(wing2,shut),max(bells,thread)))))*(1.-edge);s.albedo*=1.-.8*cut;s.normal=normalize(s.normal+(vec3(m,vnoise(vObj*19.+5.),0.)-.5)*.14);
vec3 warm=vec3(1.,.44,.10),pale=vec3(.42,.74,1.),hue=mix(warm,pale,step(1.5,uSay.x));float run=pow(.5+.5*sin(r*7.-uTime*2.2),5.),f1=1.-edge;
s.emissive=hue*f1*1.9*(groove*mix(.7+1.5*run,mix(.25,3.4,smoothstep(uSay.y+.004,uSay.y-.004,turn)),live)+(body+wing+wing2+shut)*(2.2+uBeat)+fl*(6.+3.*uBeat)+mark*mix(1.3,mix(.5,7.,past),live)+needle*6.+line*.9+(bells+thread)*(1.3+.5*uBeat))*uSay.w+mix(hue,vec3(1.),.4)*uSay.z*f1*(.25+cut*5.);`
});
const plateGeo = () => { const s = new THREE.Shape(); s.moveTo(-1.69, -2.24); s.lineTo(1.69, -2.24); s.lineTo(1.69, .5); s.absarc(0, .5, 1.69, 0, PI, false); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .20, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 2, curveSegments: 28 }); g.translate(0, 0, -.10); return g; };
// The ghost: the ship's own glass and brass, but only the light that would lie along its edges
const RIG = `uniform mat4 uPart[${PARTS}]; uniform vec4 uFlex[${PARTS}]; uniform vec2 uSee;`, BEND = 'int pi=int(aPart.x+.5); vec4 fx=uFlex[pi]; float fw=aPart.y*aPart.y; pos.y+=fw*(fx.x+fx.z*sin(uTime*(9.+fx.z*60.)+fx.w-aPart.y*5.)); pos.z+=fw*fx.y; pos=(uPart[pi]*vec4(pos,1.)).xyz; nrm=mat3(uPart[pi])*nrm; vPan=aPan;';
const ghostMaterial = (gfx, rig, see, glass) => gfx.fxMaterial({
  name: glass ? 'ghost-vane' : 'ghost-hull', side: glass ? THREE.DoubleSide : THREE.FrontSide, defines: { HAS_COLOR: 1 }, uniforms: { ...rig, uSee: see }, uniformsGLSL: RIG, attributes: 'in vec2 aPart; in vec2 aPan;', varyings: 'vec2 vPan', vertex: BEND,
  fragment: /* glsl */`vec3 n=normalize(vNrm);if(dot(n,V)<0.)n=-n;float nv=sat(dot(n,V)),f=pow(1.-nv,${glass ? '1.6' : '2.2'});float band=.6+.4*sin(vPos.y*7.-uTime*3.+vnoise(vPos*1.4)*5.),fade=smoothstep(uSee.x*1.35-.35,uSee.x*1.35,vnoise(vObj*3.1)*.6+.2+vObj.z*.06);fade=1.-fade;float run=pow(.5+.5*sin(vObj.z*2.6+uTime*4.),8.);vec3 hue=mix(vec3(.34,.66,1.),vec3(.92,.97,1.),f*.8);
c.rgb=hue*(${glass ? '.10+f*1.1+.16*smoothstep(.10,.0,abs(fract(vUv.x*6.)-.5))' : '.05+f*1.7+vCol.g*.14'})*band*(1.+run*.8+uSee.y*2.5)*fade*soft(.5)*3.2;c.rgb+=hue*4.*smoothstep(.2,.0,abs(fade-.5))*step(.01,uSee.x)*step(uSee.x,.99)*f;c.a=(${glass ? '.26+.22*f' : '.42+.40*f'})*fade;`
});
// One body of each kind for the whole game, lent to whichever chime needs it
function bodies(G) {
  if (G._twinArt) return G._twinArt; const gfx = G.gfx, M = G.ship.model, rig = rigUniforms(), see = { value: new THREE.Vector2(0, 0) }, group = new THREE.Group(), mk = (g, m, o) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = o; group.add(q); }; mk(M.hull.geometry, ghostMaterial(gfx, rig, see, false), 9); mk(M.panes.geometry, ghostMaterial(gfx, rig, see, true), 10); group.visible = false; gfx.fScene.add(group);
  const plate = new THREE.Mesh(plateGeo(), plateMaterial(gfx)); plate.visible = false; plate.frustumCulled = false; gfx.gScene.add(plate); let warm = 0; gfx.preRender.push(() => { if (warm > 0) { warm--; group.visible = true; plate.visible = true; if (!warm) { group.visible = false; plate.visible = !!A0.owner; } } });
  const A0 = G._twinArt = { group, see, plate, say: plate.material.uniforms.uSay.value, owner: null, warm() { warm = 3; }, stance() { for (let k = 0; k < PARTS; k++) { rig.uPart.value[k].copy(M.rig.uPart.value[k]); rig.uFlex.value[k].copy(M.rig.uFlex.value[k]); } }, free(o) { if (A0.owner !== o) return; A0.owner = null; group.visible = plate.visible = false; } }; return A0;
}

export function createTwin(G, D, c, i, { rnd, threat, level }) {
  const K = siteKit(G), R = threads(G), P = G.player, world = G.world, Lq = level.liquid, melt = Lq?.kind === 'melt', hard = G.save.settings.difficulty ?? 1, WIN = [1.7, 1.3, 1.05][hard] ?? 1.3; K.warm(); R.warm(); const body = bodies(G); if (body.owner) { c.kind = 'chime'; return createChime(G, D, c, i); }
  // ---- where things hang. The near bell and the plate share a clear place by the chime, both in view from one stand; the far bell is a room away by any road
  const near = { pos: v3(), mid: v3(), stand: v3() }, far = { pos: v3(), mid: v3(), stand: v3() }, plate = { pos: v3(), n: v3() }, good = (p, r) => world.air(p.x, p.y, p.z) > r && (!melt || p.y > Lq.y + 8), roadTo = [], roadFar = []; let ok = false;
  {
    const way = e => e.kind === 'way', path = world.route(v3(...level.start.pos), c.pos, way), came = path[max(0, path.length - 5)] || P.pos, turn = Math.atan2(came.z - c.pos.z, came.x - c.pos.x), a = v3(), b = v3(), st = v3(), d = v3(); let best = -1e9;
    for (let k = 0; k < 500; k++) {
      const q = turn + (rnd() - .5) * (k < 200 ? 2.4 : 6.28), r = 13 + rnd() * 16; a.set(c.pos.x + cos(q) * r, c.pos.y + (rnd() - .45) * 14, c.pos.z + sin(q) * r); if (!good(a, 5)) continue; const h = rnd() * 6.28, w = 10 + rnd() * 5; d.set(cos(h), 0, sin(h)); b.copy(a).addScaledVector(d, w); b.y += (rnd() - .6) * 4; if (!good(b, 3.8)) continue;
      const s = rnd() < .5 ? -1 : 1, back = 13 + rnd() * 7; st.lerpVectors(a, b, .5); st.x += -d.z * s * back; st.z += d.x * s * back; if (!good(st, 3.2) || !world.clear(st, a, 1.2, true) || !world.clear(st, b, 1.2, true)) continue; const sc = min(world.air(a.x, a.y, a.z), 9) + min(world.air(b.x, b.y, b.z), 6) - abs(back - 16) * .2 + (st.distanceTo(c.pos) < 11 ? -9 : 0) + (b.distanceTo(c.pos) < 10 ? -9 : 0) + (st.distanceTo(came) < c.pos.distanceTo(came) ? 2 : 0) + rnd();
      if (sc > best && K.free(a, 2.4) && K.free(b, 2.4)) { best = sc; near.mid.copy(a); plate.pos.copy(b); near.stand.copy(st); }
    }
    if (best > -1e8) {
      const others = D.chimes.filter(q => q !== c); let bs = 1e9; for (const n of level.nodeList) { if (n.id === c.node || /^(warden|exit)$/.test(n.role)) continue; const at = v3(...n.pos), flat = at.distanceTo(near.mid); if (flat < 40 || flat > 190) continue; const rt = world.route(near.mid, at, way); let L = 0; for (let k = 1; k < rt.length; k++) L += rt[k].distanceTo(rt[k - 1]); if (rt.length < 2 || rt[rt.length - 1].distanceTo(at) > 14 || L < 62 || L > 260) continue;
        for (let k = 0; k < 26; k++) { const R1 = n.r * .62; a.set(at.x + (rnd() - .5) * 2 * R1, at.y + (rnd() - .5) * 1.3 * R1, at.z + (rnd() - .5) * 2 * R1); const all = L + a.distanceTo(rt[max(0, rt.length - 3)]) - at.distanceTo(rt[max(0, rt.length - 3)]), sc = abs(all - 108) + (all < 82 ? 40 : 0) + (a.distanceTo(near.mid) < 78 ? 30 : 0) + others.reduce((s, q) => s + max(0, 30 - q.pos.distanceTo(a)) * 2, 0) - min(world.air(a.x, a.y, a.z), 9) * 2 + (n.role === 'start' ? 25 : 0); if (sc > bs || !good(a, 5) || !world.clear(at, a, 1.6, true) || !K.free(a, 2.4)) continue;
          V.copy(rt[max(0, rt.length - 3)]).sub(a).setY(0).normalize(); let st2 = false; for (let j = 0; j < 12 && !st2; j++) { const q = Math.atan2(V.z, V.x) + (j + 1 >> 1) * (j & 1 ? .4 : -.4); b.set(a.x + cos(q) * 15, a.y - 1, a.z + sin(q) * 15); st2 = good(b, 2.8) && world.clear(b, a, 1.2, true); } if (!st2) continue; bs = sc; far.mid.copy(a); far.stand.copy(b); ok = true; roadTo.splice(0, 999, ...world.route(near.mid, c.pos, way)); roadFar.splice(0, 999, ...world.route(a, c.pos, way)); } }
    }
  }
  if (!ok) { c.kind = 'chime'; return createChime(G, D, c, i); }
  c.kind = 'sundered'; // under this name the songbook knows it: a machine of the choir is already called the twin
  body.owner = c; body.warm(); body.see.value.set(0, 0); plate.n.subVectors(near.stand, plate.pos).setY((near.stand.y - plate.pos.y) * .4).normalize(); const plateQ = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), plate.n);
  // ---- the memory: thirty places a second for eight seconds, and the moments at which the near bell rang. Made once
  const pos = new Float32Array(N * 3), quat = new Float32Array(N * 4), fire = new Uint8Array(N), hits = new Float32Array(8), bolts = Array.from({ length: BOLTS }, () => ({ on: false, p: v3(), d: v3(), life: 0 })), gp = v3(), gq = new THREE.Quaternion(), gv = v3(); let kept = 0, nh = 0;
  // idle: the plate waits. keep: it listens. give: the ghost flies. both: the two bells have met
  let state = 'idle', t = 0, rt = 0, pass = 0, told = 0, seen = 0, cadence = 0, melted = 1, firstA = true, firstB = true, best = 9, plateHit = 0, tick = 0, ghostK = 0, hushT = 0, solo = false, show = 0; const swing = () => ({ sw: v3(), sv: v3() });
  const bell = (o, color, size, note) => { const B = Object.assign(o, swing(), { color, size, note, last: -99, by: null, lit: 0, rung: 9, wrong: 0, seed: rnd(), top: 0 }); B.pos.copy(B.mid); B.pos.y += .85 * size; const h = world.raycast(B.pos, UP, 46, 0, true); B.top = h < 0 ? 46 : h; B.target = { pos: B.mid, radius: 1.05 * size + .5, alive: true, kind: 'prop', site: c, byHand: true, says: () => bellSays(B), get instead() { return state === 'idle' ? T : B === far ? state === 'keep' && !nh ? near.target : null : nh ? far.target : null; }, get weak() { return B === near ? !nh : true; }, hit: (n, p, d, kind) => { if (d) B.sv.addScaledVector(d, .7); return struck(B); }, push: v => B.sv.addScaledVector(v, .02) }; G.targets.push(B.target); return B; };
  bell(near, WARM, 2.7, -12); bell(far, COLD, 2.7, -5); const T = { pos: plate.pos, radius: 2.7, alive: true, kind: 'prop', site: c, byHand: true, says: () => c.state !== 'asleep' || state === 'both' ? PLAIN : state === 'keep' ? nh ? NEXT : NEAR : state === 'give' ? AGAIN : PLATE, get instead() { return state === 'keep' ? (nh ? far : near).target : null; }, get weak() { return state === 'idle'; }, hit: () => { const lost = state === 'give'; return press() ? lost ? 'wrong' : 'worked' : 'absorb'; } }; G.targets.push(T);
  const sing = (B, ghost) => { B.last = G.time; B.by = ghost ? 'ghost' : 'ship'; B.lit = 1; B.rung = 0; B.sv.addScaledVector(V.set(rnd() - .5, 0, rnd() - .5), 2.4); G.audio.play('sunder-bell', { pos: B.mid, rate: B === near ? .8 : 1.2 }); G.audio.play('echo-right', { pos: B.mid, rate: Math.pow(2, B.note / 12), gain: 1 }); FACE.subVectors(G.gfx.camera.position, B.mid).normalize(); G.fx.ring(B.mid, FACE, B.color, 13, .8); G.fx.ring(B.mid, UP, B.color, 20, 1.1); G.fx.burst(B.mid, B.color, 26, 11, { radius: 1.6 }); G.gfx.wave(B.mid, B.color, { speed: 36, life: 1.8, strength: .7 }); };
  function bellSays(B) {
    if (c.state !== 'asleep' || state === 'both' || G.time - B.last < WIN + .5) return PLAIN; const still = G.time - (B === near ? far : near).last < WIN - .05; // the other one still sounds: whoever is that quick needs no ghost
    const s = state === 'idle' ? still ? RING : FIRST : state === 'keep' ? B === near ? nh ? NEXT : RING : still ? RING : nh ? GHOST : NEAR : B === near ? HIS : until() < WIN * .7 || G.time - near.last < WIN - .15 ? RING : LATER;
    return (s === RING || s === GHOST || s === LATER) && P.pos.distanceTo(B.mid) > HEAR + 6 ? CLOSER : s;
  }
  // A bell that is still ringing does not hear the next shot, so a held trigger is no answer
  function struck(B) {
    const asked = bellSays(B).s === 'fire'; if (c.state !== 'asleep' || state === 'both') return 'absorb'; if (P.pos.distanceTo(B.mid) > HEAR + 6) { if (G.time > hushT) { hushT = G.time + 7; K.say('Too far away to ring it', 'Come closer to the bell, then shoot it.', 'info', 3); } B.lit = max(B.lit, .2); return 'absorb'; } if (G.time - B.last < WIN + .5) return 'absorb';
    if (state === 'keep' && B === near && nh < 8) { hits[nh++] = t; if (nh === 1) K.say('It will remember that', 'Now fly to the far bell. Your ghost will ring this one for you.', 'good', 5); }
    sing(B, false); if (state === 'idle' && !(told & 2)) { told |= 2; K.say('One bell alone is not enough', 'Shoot the engraved plate. It remembers what you do next.', 'info', 5.5); } meet(B); return asked || state === 'both' ? 'worked' : 'absorb';
  }
  function meet(B) {
    const O = B === near ? far : near, gap = G.time - O.last; if (gap <= WIN) { solo = B.by === 'ship' && O.by === 'ship'; state = 'both'; t = 0; G.audio.play('sunder-both', { pos: B.mid }); G.audio.play('chime-ring', { pos: c.pos }); D.addScore(solo ? 2500 : best > 8 ? 1400 : 800, B.mid, solo ? 'One pair of hands' : 'Together'); K.say('They heard each other', 'The two notes are on their way to the chime.', 'good', 4); G.gfx.shock(B.mid, 40, .05 * G.weapons.kit.calm(), .8); return; }
    if (gap < 5) { best = min(best, gap); near.wrong = far.wrong = 1; K.say(gap < WIN + .9 ? 'Almost together' : 'Not yet together', `The bells rang ${gap.toFixed(1)} seconds apart. Shoot yours as the ring round it closes.`, 'info', 4.5); G.audio.play('echo-wrong', { pos: B.mid, gain: .5 }); }
  }
  function press() { if (c.state !== 'asleep' || state === 'both' || state === 'keep') return false; state = 'keep'; t = 0; kept = 0; nh = 0; rt = 0; tick = 0; plateHit = 1; S.busy = true; body.group.visible = false; for (const b of bolts) b.on = false; G.audio.play('sunder-mark', { pos: plate.pos }); G.audio.play('switch', { pos: plate.pos, rate: .7 }); G.fx.ring(plate.pos, plate.n, WARM, 9, .6); G.fx.burst(plate.pos, WARM, 30, 9, { radius: 1.8 }); K.say('Your next eight seconds are kept', 'Shoot the bell beside the plate.', 'info', 4.5); if (firstA) { firstA = false; D.muster(near.mid, 18, 1.2 * threat, true); } return true; }
  const S = {
    kind: 'twin', busy: false, progress: 0, lines: [[near.stand.toArray(), near.mid.toArray()], [near.stand.toArray(), plate.pos.toArray()], [far.stand.toArray(), far.mid.toArray()]],
    goal: () => c.state !== 'asleep' || state === 'both' ? c.pos : state === 'idle' ? plate.pos : state === 'keep' && !nh ? near.mid : far.mid,
    text() { if (c.state === 'waking') return 'Hold until the note settles'; const s = max(1, Math.ceil(LONG - t)); return state === 'both' ? 'The two notes run to the chime' : state === 'idle' ? 'Shoot the engraved plate' : state === 'keep' ? nh ? 'Now fly to the far bell' : `Shoot the bell by the plate, ${s} ${s === 1 ? 'second' : 'seconds'} left` : P.pos.distanceTo(far.mid) > HEAR ? 'Fly to the far bell. Your ghost rings the near one' : 'Shoot the far bell as its ring closes'; },
    shot: () => c.state !== 'asleep' ? STAY : state === 'both' ? SHUT : TWO, instead: () => c.state !== 'asleep' || state === 'both' ? null : state === 'idle' ? T : state === 'keep' && !nh ? near.target : far.target,
    hit() { if (c.state === 'asleep' && !(told & 4)) { told |= 4; K.say('This chime has two voices', 'Two bells must ring in the same moment. Look for the engraved plate.', 'info', 5); } return 'nothing'; },
    update(dt) {
      t += dt; const dn = P.pos.distanceTo(near.mid), df = P.pos.distanceTo(far.mid), d = min(dn, df, P.pos.distanceTo(c.pos)); show = damp(show, d < 190 ? 1 : 0, 2, dt); plateHit = damp(plateHit, 0, 2.5, dt);
      if ((melted -= dt) <= 0 && d < 90 && c.state === 'asleep') { melted = 1.1; for (const p of [near.mid, far.mid, plate.pos]) if (world.sd(p.x, p.y, p.z) < 3) world.carve(p, 5.5, { heat: .5 }); for (const p of [near.stand, far.stand]) if (world.sd(p.x, p.y, p.z) < 1.8) world.carve(p, 4.5, { heat: .4 }); }
      if (c.state === 'asleep') {
        if (!(told & 1) && P.alive && dn < 56 && (world.clear(P.pos, plate.pos, .3) || world.clear(P.pos, near.mid, .3))) { told |= 3; K.say('Two bells, one moment', 'They must ring together, and one ship cannot be in two places. Shoot the engraved plate.', 'info', 7); }
        if (state === 'keep') keep(dt); else if (state === 'give') give(dt); else if (state === 'both' && t > 2.5) D.wake(c, i, { budget: .85 });
        if (state !== 'idle' && firstB && df < 62) { firstB = false; D.muster(far.mid, 18, 1.4 * threat, true); }
        S.progress = state === 'keep' ? clamp(t / LONG) : state === 'give' ? 1 - clamp(until() / (LONG + .8)) : 0; G.props.setChime?.(i, { charge: state === 'both' ? smooth(1.4, 2.5, t) : 0, state: c.state === 'asleep' ? 'asleep' : undefined });
      } else if (c.state === 'waking') { S.progress = undefined; D.outlast(c, i); }
      shots(dt); draw(dt, 1); if (c.state === 'singing') bye();
    },
    // A ghost already made goes on flying; only a half-kept memory is lost
    retry() { if (state === 'keep') { state = 'idle'; t = 0; } for (const b of bolts) b.on = false; },
    dispose() { unhook(); K.drop(S); R.clear(); body.free(c); },
    bot() {
      if (c.state !== 'asleep' || state === 'both') return null; const foe = K.foe(46);
      if (state === 'idle') return { goal: near.stand, target: P.pos.distanceTo(near.stand) < 26 && world.clear(P.pos, plate.pos, .3, true) ? T : null, first: !foe, peace: !foe && P.pos.distanceTo(near.stand) > 26, hold: true };
      if (state === 'keep' && !nh) return { goal: near.stand, target: near.target, first: true, hold: true, only: true }; // it drifts in a small circle while it waits: the autopilot takes standing still for being stuck
      const near1 = P.pos.distanceTo(far.stand) < 22 && world.clear(P.pos, far.mid, .3, true), u = until(), now = near1 && state === 'give' && (u < .5 || G.time - near.last < WIN * .7), a = G.time * 1.5; WAIT.copy(far.stand); if (near1) { WAIT.x += cos(a) * 3; WAIT.z += sin(a) * 3; } return { goal: WAIT, target: now ? far.target : near1 ? AIMER : null, first: now || near1 && (!foe || u < 1.6), peace: !foe && !near1, hold: true, only: true };
    }
  }, WAIT = v3(), AIMER = { pos: far.mid, radius: -1, alive: true, kind: 'prop' };
  // Seconds until the ghost next strikes the near bell
  function until() { let u = 99; for (let k = 0; k < nh; k++) if (hits[k] >= rt - .02) u = min(u, hits[k] - rt); return u < 99 ? u : nh ? LONG + .8 - rt + hits[0] : 99; }
  function keep(dt) {
    const want = min(N, Math.floor(min(t, LONG) * HZ) + 1); if (!kept) { kept = 1; P.pos.toArray(pos, 0); P.quat.toArray(quat, 0); fire[0] = 0; } const from = kept - 1; for (let k = kept; k < want; k++) { const f = (k - from) / max(1, want - 1 - from); V.fromArray(pos, from * 3).lerp(P.pos, f).toArray(pos, k * 3); Q.fromArray(quat, from * 4).slerp(P.quat, f).toArray(quat, k * 4); fire[k] = G.weapons.firing && P.alive ? 1 : 0; } kept = max(kept, want);
    if (t > tick) { tick++; plateHit = max(plateHit, .22); G.audio.play('sunder-tick', { pos: P.pos, gain: .6, rate: tick > 5 ? 1.25 : 1 }); }
    if (t < LONG || kept < N) return; t = 0; rt = 0; pass = 0; if (!nh) { state = 'idle'; best = min(best, 8); K.say('The bell did not ring', 'Shoot the plate again, then the bell beside it.', 'info', 5); G.audio.play('echo-wrong', { pos: plate.pos, gain: .6 }); return; }
    state = 'give'; body.stance(); appear();
  }
  function appear() { ghostK = 0; gp.fromArray(pos, 0); G.audio.play('sunder-ghost', { pos: gp }); G.audio.play('wisp', { pos: gp, rate: .8, gain: .7 }); G.fx.burst(gp, PALE, 26, 7, { radius: 1.5 }); if (!pass) K.say('There you go again', 'Your ghost will ring the near bell. Shoot the far one in the same moment.', 'good', 5.5); }
  function give(dt) {
    const was = rt; rt += dt; for (let k = 0; k < nh; k++) if (hits[k] >= was && hits[k] < rt) { if (G.time - near.last > .9) { sing(near, true); G.fx.arc(gp, near.mid, PALE, .12, .25); meet(near); if (state === 'both') return; } }
    if (rt > LONG + .8) { rt = 0; pass++; for (const b of bolts) b.on = false; appear(); }
    const f = clamp(rt / LONG) * (N - 1), k = min(N - 2, Math.floor(f)), q = f - k; V.fromArray(pos, k * 3); W.fromArray(pos, k * 3 + 3); gp.lerpVectors(V, W, q); gv.subVectors(W, V).multiplyScalar(HZ); gq.fromArray(quat, k * 4).slerp(Q.fromArray(quat, k * 4 + 4), q);
    // It fires as you fired. Its bolts are light as breath, but machines feel them
    cadence -= dt; if (rt < LONG && fire[k] && cadence <= 0) { cadence = .13; for (const b of bolts) if (!b.on) { b.on = true; b.life = .5; b.d.set(0, 0, -1).applyQuaternion(gq); b.p.copy(gp).addScaledVector(V.set(rnd() < .5 ? -.7 : .7, -.35, 0).applyQuaternion(gq), 1).addScaledVector(b.d, 2.6); break; } if ((seen = (seen + 1) % 3) === 0) G.audio.play('pulse', { pos: gp, gain: .22, rate: 1.35 }); }
  }
  function shots(dt) {
    if (dt <= 0) return; for (const b of bolts) { if (!b.on) continue; const L = 190 * dt; b.life -= dt; let hit = null, hd = L; for (const e of G.enemies.list) { if (!e.alive || e.ghost) continue; W.subVectors(e.pos, b.p); const a = W.dot(b.d); if (a < -e.radius || a > L + e.radius) continue; if (W.lengthSq() - a * a < (e.radius + .5) ** 2 && a < hd + e.radius) { hd = max(0, a - e.radius); hit = e; } } const r = world.raycast(b.p, b.d, hd, .05); if (r >= 0) { hd = r; hit = null; } b.p.addScaledVector(b.d, hd); if (hit) { hit.hit(4, b.p, b.d, 'pulse'); G.weapons.pop?.(b.p, PALE, 1.4, .8); b.on = false; } else if (r >= 0 || b.life <= 0) { if (r >= 0) G.fx.sparks(b.p, V.copy(b.d).negate(), 4, { color: PALE, speed: 7, spread: 1, life: .3 }); b.on = false; } }
  }
  function unhook() { for (const q of [near.target, far.target, T]) { q.alive = false; const n = G.targets.indexOf(q); if (n >= 0) G.targets.splice(n, 1); } }
  const along = (road, f, o) => { let L = 0; for (let k = 1; k < road.length; k++) L += road[k].distanceTo(road[k - 1]); let g = f * L; for (let k = 1; k < road.length; k++) { const s = road[k].distanceTo(road[k - 1]); if (g <= s) return o.lerpVectors(road[k - 1], road[k], s ? g / s : 0); g -= s; } return o.copy(road[road.length - 1]); };
  function drawBell(B, dt, k, up = 0) {
    const kk = G.weapons.kit, since = G.time - B.last, live = since < WIN && state !== 'both'; B.rung += dt; B.lit = damp(B.lit, state === 'both' || c.state === 'waking' ? .55 : 0, 1.8, dt); B.wrong = damp(B.wrong, 0, 1.4, dt); B.sv.addScaledVector(B.sw, -16 * dt).multiplyScalar(Math.exp(-.8 * dt)); B.sw.addScaledVector(B.sv, dt).clampLength(0, .42); Q.setFromEuler(E.set(B.sw.z + sin(G.time * .7 + B.seed * 6) * .025, B.seed * 6, -B.sw.x + cos(G.time * .6 + B.seed * 9) * .025));
    V.copy(B.pos); V.y += up; W.copy(V).y -= .85 * B.size; const s = B.size * k; K.bell(V, Q, s, B.color, B.lit * 1.3 + .05, B.rung, .08, B.wrong * .45, B.seed); K.bellBrass(V, Q, s, B.color, 1.4 + 5 * B.lit); FACE.subVectors(G.gfx.camera.position, W).normalize(); if (up) return;
    A.copy(V).y += .2 * s; C.copy(B.color); if (B.top > 2) { W.copy(A).y += B.top - .2 * s; K.string(A, W, .03, C, (.45 + 1.6 * B.lit) * show, { swing: .02 + .2 * B.lit, waves: 3, at: B.rung < 1.2 ? B.rung : -1, pk: 1.4 }); }
    W.copy(B.mid); kk.glow.put(kk.GLOW.soft, W, W, s * (1.7 + 1.6 * B.lit), B.color, .45 + 1.5 * B.lit); if (W.distanceTo(G.gfx.camera.position) < 130) G.gfx.addLight(W, B.color, (60 + 420 * B.lit) * show, 22 + 18 * B.lit);
    // the moment in which it can still be answered, running out
    if (live) { R.ring(W, FACE, 4.3, .16, WHITE, 6, 1 - since / WIN); K.hoop(W, FACE, 4.75, .04, B.color, 1.4, { ticks: 24, turn: G.time }); }
  }
  function draw(dt, k) {
    const kk = G.weapons.kit, cam = G.gfx.camera.position, calm = kk.calm(), asleep = c.state === 'asleep', M = body.plate; if (body.owner === c) { M.visible = show > .02; M.position.copy(plate.pos); M.position.y += sin(G.time * .8) * .10; M.quaternion.copy(plateQ); body.say.set(state === 'keep' ? 1 : state === 'give' ? 2 : 0, state === 'keep' ? clamp(t / LONG) : state === 'give' ? clamp(rt / LONG) : 0, plateHit, asleep ? 1 : .35); }
    drawBell(near, dt, 1); drawBell(far, dt, 1); const keepK = state === 'keep', give1 = state === 'give', col = give1 ? PALE : WARM;
    // the plate asks to be shot: rings of light close on it, and three claws of brass light hold it in the air
    V.copy(plate.pos).addScaledVector(plate.n, .3); if (asleep) { const nearBy = P.pos.distanceTo(plate.pos) < 110; if (nearBy) G.gfx.addLight(V, col, 70 + 160 * plateHit, 20); if (state === 'idle') { const g = (G.time * .55) % 1; R.ring(plate.pos, plate.n, lerp(6.4, 2.95, smooth(0, 1, g)), .08, WARM, 5 * sin(g * PI) * show); } R.ring(plate.pos, plate.n, 2.95, keepK ? .13 : .08, col, (keepK ? 7 : 3.6) * show, keepK ? 1 - clamp(t / LONG) : 1); kk.glow.put(kk.GLOW.soft, V, V, 3.6, col, .10 + .6 * plateHit); }
    for (let j = 0; j < 3; j++) { const a = j * 2.094 + PI / 2, x = cos(a), y = sin(a); A.set(x * (j ? 1.8 : 2.3), y * (j ? 2.6 : 2.3) - (j ? .9 : 0), 0).applyQuaternion(plateQ).add(plate.pos); W.set(x * (j ? 7 : 9), y * (j ? 7 : 9), 0).applyQuaternion(plateQ).add(plate.pos); K.string(A, W, .022, GOLD, .5 * show, { sag: .2, swing: .03 + .2 * plateHit, waves: 3 + j }); }
    if (keepK && !nh) { FACE.subVectors(cam, near.mid).normalize(); const g = (G.time * 1.1) % 1; R.ring(near.mid, FACE, lerp(7, 3.8, smooth(0, 1, g)), .11, WARM, 7 * sin(g * PI)); R.ring(near.mid, FACE, 3.8, .08, WARM, 4); }
    // the kept road: warm while it is being written, pale when it is flown again, brightest just behind the ghost
    if (keepK && kept > 1) { for (let j = 0; j < kept; j += 3) { const o = j * 3; R.p(pos[o], pos[o + 1] - .5, pos[o + 2], .08, WARM, 1 + 3.4 * (j / kept)); } A.copy(P.pos).addScaledVector(P.fwd, -1.6).addScaledVector(P.up, -.6); R.p(A.x, A.y, A.z, .08, GOLD, 4.5); R.end(); }
    const flying = give1 && rt < LONG + .3; ghostK = damp(ghostK, flying ? 1 : 0, 4, dt);
    if (give1) { const f = clamp(rt / LONG) * (N - 1); for (let j = 0; j < N; j += 4) { const o = j * 3, back = f - j; R.p(pos[o], pos[o + 1] - .3, pos[o + 2], back > 0 ? .07 + .09 * Math.exp(-back * .03) : .05, back > 0 ? PALE : COLD, back > 0 ? .8 + 5 * Math.exp(-back * .028) : .55); } R.end(); }
    const g = body.group; if (body.owner === c) { g.visible = (give1 || state === 'both') && ghostK > .02; if (g.visible) { g.position.copy(gp); g.quaternion.copy(gq); g.scale.setScalar(1.35); body.see.value.set(ghostK, give1 ? .35 * (.5 + .5 * sin(G.time * 5)) * calm : 1); G.gfx.addLight(gp, PALE, 210 * ghostK, 30); A.set(0, -.05, 0).applyQuaternion(gq).add(gp); const w = clamp(A.distanceTo(cam) / 24, 1, 2.6); kk.glow.put(kk.GLOW.soft, A, A, 2.4 * w, PALE, (.5 + .5 * w) * ghostK); kk.glow.put(kk.GLOW.star, A, A, 1.3 * w, WHITE, .45 * ghostK, 0, .3); } }
    for (const b of bolts) if (b.on) { A.copy(b.p).addScaledVector(b.d, -2.6); kk.glow.put(kk.GLOW.bolt, A, b.p, .28, PALE, .8); }
    // the far bell: a ring closes on it, and it closes when the ghost strikes
    if (give1) { const u = until(), a = u > 6 ? 0 : 1; FACE.subVectors(cam, far.mid).normalize(); if (a) { const r = lerp(3.7, 13, smooth(0, 1, clamp(u / 3.2)) * .999), h = clamp((3.4 - u) / .5); R.ring(far.mid, FACE, r, .13 + .08 * (1 - clamp(u)), u < .5 ? WHITE : PALE, (3.5 + 5 * (1 - clamp(u / 2))) * h); } R.ring(far.mid, FACE, 3.7, .07, PALE, 2.2); V.copy(near.mid); FACE.subVectors(cam, V).normalize(); if (a) K.hoop(V, FACE, 3.7, .04, PALE, .9, { fill: 1 - clamp(u / 6), empty: .2 }); }
    // the two notes run home by the roads through the rock
    if (state === 'both' && asleep) { const f = smooth(.15, 2.3, t); for (let n = 0; n < 2; n++) { const B = n ? far : near, road = n ? roadFar : roadTo; for (let j = 0; j < 14; j++) { along(road, max(0, f - j * .012), A); R.p(A.x, A.y + sin(G.time * 9 + j * .9) * .25, A.z, .10 * (1 - j / 16), j ? B.color : WHITE, 4 * (1 - j / 14)); } R.end(); along(road, f, A); kk.glow.put(kk.GLOW.star, A, A, 5, B.color, 1.2, 0, .5 * n); kk.glow.put(kk.GLOW.soft, A, A, 3, B.color, 2); G.gfx.addLight(A, B.color, 320, 32); } }
  }
  // Farewell: both bells rise, ringing, and go out in light; the plate has nothing more to remember
  function bye() { unhook(); const was = [false, false]; G.fx.shards(plate.pos, 22, WARM, 10); G.fx.burst(plate.pos, WARM, 30, 12); body.free(c); K.after(S, 2, (f, dt) => { [near, far].forEach((B, n) => { const g = clamp(f * 1.25 - n * .2); if (g >= 1) { if (!was[n]) { was[n] = true; A.copy(B.mid).y += 7; G.fx.shards(A, 22, B.color, 11); G.fx.burst(A, B.color, 34, 13); G.audio.play('echo-right', { pos: A, rate: 2, gain: .6 }); } return; } B.lit = .5 + g; drawBell(B, dt, 1, g * g * 7 + .001); A.copy(B.mid).y += g * g * 7; G.gfx.addLight(A, B.color, 200 + 240 * g, 28); }); }); }
  return S;
}
