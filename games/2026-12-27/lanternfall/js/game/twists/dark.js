// The Mirror Stair: the long dark. In slow tides the light goes out of the walls, far off first and then nearer, until there is only yours; then it comes back the same way.
// What you light stays lit for a while, like a photograph with the shutter left open: every light in the game, the ship's lamp too, is written into a small volume of memory that rides
// with the ship, and rock, things and mist all read it back. So each weapon paints in its own way without knowing it: bolts draw lines, a nova a globe, the lamp a wide soft stroke.
// How: the renderer keeps its passes. While this hollow is open three of them (bounce, light, mist) are swapped for copies made here, with the dark and the memory written in; gfx.other holds the
// swap and gfx.paint fills the memory. No other hollow compiles, binds or runs any of it.
// For others: G.twists.current.k is how dark it is round the ship (0 light, 1 dark); quiet(true) brings the light back and holds it, quiet(false) lets the dark come even in a warden's room,
// quiet() returns to the rule (light while a warden lives and in the fall); hold(k) sets it by hand, hold(null) lets go; lightAt(pos) how lit a place is, 0..1 and more; mark(pos, color, power, radius) leaves light there.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../../core/noise.js'; import { COMMON, VOLUME, LIGHTS, FULLVERT, flat } from '../../render/glsl.js'; import * as PASS from '../../render/passes.js';
const v3 = () => new THREE.Vector3(), V = v3(), W = v3(), TAU = Math.PI * 2;
const NEAR = -24, FAR = 175, LIGHT = [30, 25, 21], DARK = [14, 20, 24], FALL = 7, RISE = 5.5; // metres: where the edge of the dark stands when it is all there, and when it is gone; seconds, by difficulty
const N = 48, SIDE = 7, CELL = 2.5; // cells of memory each way, tiles across its sheet, metres to a cell

// ================================================================ a book of what has been lit, for the machines
// The picture's memory lives on the graphics card. The Watchers need to know the same thing about a point, so the brightest lights of each tenth of a second are noted here as well
const PAGES = 96, KEEP = 3.4;
class Book {
  constructor(G) { this.G = G; this.m = Array.from({ length: PAGES }, () => ({ x: 0, y: 0, z: 0, r: 0, p: 0, t: -99 })); this.t = 0; this.wait = 0; this.level = null; }
  clear() { for (const m of this.m) { m.p = 0; m.t = -99; } this.t = 0; }
  note(x, y, z, p, r) {
    let at = null, low = 1e9; for (const m of this.m) { if (m.p <= 0) { if (low > -1) { low = -1; at = m; } continue; } const d = (m.x - x) ** 2 + (m.y - y) ** 2 + (m.z - z) ** 2, now = m.p * this.age(m); if (d < 9) { if (now > p) return; at = m; low = -2; break; } if (now < low) { low = now; at = m; } }
    if (low > p) return; at.x = x; at.y = y; at.z = z; at.r = r; at.p = p; at.t = this.t;
  }
  age(m) { return Math.exp(-(this.t - m.t) / (this.fast ? .35 : KEEP)); }
  // Once a frame, whoever asks first. fast: where nothing keeps the light, it is forgotten at once
  step(dt, fast) {
    if (this.level !== this.G.level) { this.level = this.G.level; this.clear(); } this.fast = fast; this.t += dt; if ((this.wait -= dt) > 0) return; this.wait = .1; const L = this.G.gfx.lights, n = L.length;
    for (let i = Math.max(0, n - 90); i < n; i++) { const l = L[i], p = (l.r + l.g + l.b) / 3; if (l.own || p < 9) continue; this.note(l.x, l.y, l.z, p, l.rad); }
  }
  // How brightly lit a point is by lights and by what they left. The same falling off as in the shader
  at(p) { const w = this.G.world; let s = 0; for (const m of this.m) { if (m.p <= 0) continue; const k = this.age(m); if (k < .02) { m.p = 0; continue; } const d2 = (m.x - p.x) ** 2 + (m.y - p.y) ** 2 + (m.z - p.z) ** 2, r2 = m.r * m.r; if (d2 >= r2) continue; const q = 1 - (d2 / r2) ** 2, f = m.p * k * q * q / (d2 + 6); if (f > .06 && w.clear(V.set(m.x, m.y, m.z), p, 0)) s += f; } return s; }
}
export const bookOf = G => G.lightBook ||= new Book(G);
// Does the ship's own lamp fall on it? 0..1
export function lampOn(G, p) { const l = G.gfx.lamp; if (!(l.on > .08)) return 0; W.subVectors(p, l.pos); const d = W.length(); if (d > 85) return 0; const c = W.dot(l.dir) / Math.max(d, .1), k = smooth(l.cone - .02, .93, c) * smooth(85, 45, d) * l.on; return k > .05 && G.world.clear(l.pos, p, .1) ? k : 0; }

// ================================================================ the picture
const UNI = 'uniform sampler2D tMem;uniform vec3 uMemO;uniform vec4 uDark;uniform vec3 uDarkK;';
const READ = /* glsl */`
#define MN ${N}.
#define MT ${SIDE}.
#define MS ${CELL.toFixed(2)}
vec2 memUV(vec2 q,float y){return (vec2(mod(y,MT),floor(y/MT))*MN+clamp(q,vec2(0.),vec2(MN-1.))+.5)/(MT*MN);}
vec4 memAt4(vec3 p){vec3 u=(p-uMemO)/MS-.5;vec3 e=min(u,MN-1.-u);float k=sat(min(e.x,min(e.y,e.z))*.22);if(k<=0.)return vec4(0.);float y=floor(u.y);return mix(texture(tMem,memUV(u.xz,y)),texture(tMem,memUV(u.xz,min(y+1.,MN-1.))),u.y-y)*k;}
vec3 memAt(vec3 p){return memAt4(p).rgb;}
// metres past the edge of the dark, which is no clean line
float darkD(vec3 p){return distance(p,uDark.xyz)+(vnoise(p*.075+3.)-.5)*24.-uDark.w;}
float darkAt(vec3 p){return uDarkK.x*smoothstep(-8.,8.,darkD(p));}
`;
// The lamp's faint skirt, which lights whatever is beside the ship, goes out with the rest: the beam draws in, and what it does not touch is black
const SKIRT = ['+.02*smoothstep(-.2,.9,c);', '+.02*clamp((.915-uLampDir.w)*8.7+.08,0.,1.)*smoothstep(-.2,.9,c);'], beam = src => src.replaceAll(SKIRT[0], SKIRT[1]);
const MEMO = COMMON + VOLUME + beam(LIGHTS) + UNI + /* glsl */`
in vec2 vUv; layout(location=0) out vec4 o0; uniform vec3 uShift; uniform float uAge; uniform int uLightN;
void main(){vec2 px=floor(gl_FragCoord.xy),t=floor(px/${N}.);vec3 c=vec3(px.x-t.x*${N}.,t.x+t.y*${SIDE}.,px.y-t.y*${N}.);if(c.y>=${N}.){o0=vec4(0.);return;}
 vec3 q=c+uShift;vec4 m=vec4(0.);if(all(greaterThanEqual(q,vec3(0.)))&&all(lessThan(q,vec3(${N}.))))m=texelFetch(tMem,ivec2(vec2(mod(q.y,${SIDE}.),floor(q.y/${SIDE}.))*${N}.+q.xz),0);
 vec3 p=uMemO+(c+.5)*${CELL.toFixed(2)};float s=sdf(p);if(s<-3.6){o0=vec4(0.);return;}
 m=max(m*exp(-uAge*vec4(.36,.31,.235,.42))-uAge*vec4(.018,.018,.014,.03),0.); // warm light cools as it fades: gold, then rose, then violet
 vec3 I=vec3(0.);float air=0.;{vec3 l=uLampPos.xyz-p;float d2=dot(l,l),d=sqrt(d2);l/=max(d,.01);float lc=lampCone(l),at=falloff(d2,uLampPos.w)*lc*smoothstep(.10,.75,lc)*(d2+1.)/(d2*.6+130.);if(at>2e-5){float sh=1.,k=2.;for(int i=0;i<7;i++){if(k>d-1.)break;float h=sdf(p+l*k);if(h<-.3){sh=0.;break;}k+=max(h,2.);}I+=uLampCol*at*sh*.040;}}
 for(int i=0;i<uLightN;i++){vec4 a=texelFetch(tLights,ivec2(i,0),0);vec3 d=p-a.xyz;float d2=dot(d,d);if(d2>a.w*a.w)continue;vec4 b=texelFetch(tLights,ivec2(i,1),0);if(b.a<-.5||b.a>1.5)continue;float f=falloff(d2+3.,a.w);if(s<1.&&d2>9.&&sdf(p-d*.4)<-.5)continue;vec3 g=b.rgb*f*.80*smoothstep(2.5,13.,distance(a.xyz,uLampPos.xyz));I+=g;air=max(air,max(g.r,max(g.g,g.b)));}
 I/=1.+max(I.r,max(I.g,I.b))*.75;o0=sane(max(m,vec4(I,air/(1.+air*.75))));}`; // alpha: light that hung in the air itself, without the lamp's
const put = (src, pairs) => { for (const [a, b] of pairs) { if (!src.includes(a)) throw new Error('dark: the passes have changed at ' + a); src = src.replace(a, () => b); } return src; };
const head = src => put(beam(src), [['+uAmb;}', '+uAmb*uDarkK.y;}'], ['vec3 giAt(vec3 p){', UNI + '\nvec3 giAt(vec3 p){'], ['in vec2 vUv;', READ + 'in vec2 vUv;']]);
const SRC = {
  gi: () => put(head(PASS.GI), [['vec3 I=I4.rgb;', 'float dk=darkAt(p);vec3 I=I4.rgb*(1.-.96*dk)+memAt(p)*.006*dk;'], ['I+=uGlow*.0035', 'I+=(1.-dk)*uGlow*.0035']]),
  light: () => put(head(PASS.LIGHT), [
    ['vec3 col=c.rgb;', /* glsl */`float dd=darkD(P),far2=step(2.2,dist),dk=uDarkK.x*smoothstep(-8.,8.,dd)*far2,wall=smoothstep(1.3,.3,abs(sdf(P)));vec3 mem=memAt(P+N*1.1)*far2;float own=max(c.r,max(c.g,c.b));vec3 col=c.rgb*mix(1.,mix(mix(.07,.62,smoothstep(.35,2.6,own)),.03,wall),dk);`],
    ['vec3 gi=giN(P,N);', 'vec3 gi=giN(P,N)*(1.-.78*dk);'],
    ['vec3 F=f0+(max(', 'sp=sp*(1.-.4*dk)+memAt(P+rr*max(t-1.5,1.))*.55*mix(.2,1.,dk);vec3 F=f0+(max('],
    ['// caustics', /* glsl */`
 if(far2>.5){float ml=max(mem.r,max(mem.g,mem.b));if(ml>.004){float g=vnoise(P*1.7+5.)*.5+vnoise(P*6.3)*.32+mix(.5,vnoise(P*17.),smoothstep(34.,8.,dist))*.18;float k=smoothstep(g-.42,g+.10,ml*1.25+.02); // it goes out grain by grain
  mem=mix(vec3(.52,.38,1.)*ml,mem,smoothstep(.02,.42,ml));vec3 keep=(al*1.6+.065+.16*pow(1.-nv,2.5))*mix(.4,1.,ao);col+=mem*keep*k*mix(.18,1.45,dk);}
  float seam=uDarkK.z*exp(-dd*dd*.10)*wall;if(seam>.004){float v=vnoise(P*.9)*vnoise(P*3.7+9.);col+=vec3(.42,.26,1.)*seam*smoothstep(.16,.5,v)*.55;} // the edge itself, drawing the last light along the rock
  col+=vec3(.0075,.0085,.017)*dk*(.18+1.5*pow(1.-nv,2.)+al*1.2)*ao*smoothstep(75.,12.,dist);} // never quite nothing: a cold outline of what is near
 // caustics`]]),
  vol: () => put(head(PASS.VOL), [['float d=fd*(.25+', 'float dk=darkAt(p);haze*=1.-.90*dk;float d=fd*(.25+'], ['giAt(p)*.85*tint', 'giAt(p)*.85*(1.-.45*dk)*tint'], ['+waveAt(p)*.35;', '+waveAt(p)*.35+memAt(p)*mix(.03,.12,dk)*smoothstep(3.,16.,t);'], ['float a=exp(-d*dt);', 'vec4 hung=memAt4(p)*smoothstep(4.,18.,t);S+=T*hung.rgb/(max(hung.r,max(hung.g,hung.b))+.05)*hung.a*hung.a*dt*mix(.0012,.012,dk);float a=exp(-d*dt);']]),
  expose: () => put(PASS.EXPOSE, [['uniform float uDt,', 'uniform vec3 uDarkK;uniform float uDt,'], ['clamp(.20/(l+.05),.10,2.2)', 'clamp(.20*mix(.27,1.,(uDarkK.y-.3)/.7)/(l+.05),.05,2.2)']]) // the eye does not get used to it
};

export function createDark(G) {
  const gfx = G.gfx; let on = false, level = null, clock = 0, at = 'light', R = FAR, turn = 0, wait = 0, seed = null, free = false, loop = null, held = null, lampK = 1, was = 0, told = 0, pale = false, glim = 0;
  let P = null, mem = null, base = null, unwrap = null, shafts = null, shaft0 = null, lastT = 0, live = 0; const U = { tMem: { value: null }, uMemO: { value: v3() }, uDark: { value: new THREE.Vector4(0, 0, 0, FAR) }, uDarkK: { value: new THREE.Vector3(1, 1, 0) }, uShift: { value: v3() }, uAge: { value: 0 } };
  const book = bookOf(G), LV = [new THREE.Color(1, .82, .55)], O = v3(), ship = v3();
  const T = {
    k: 0, moving: 0, get phase() { return at; }, get radius() { return R; },
    quiet(q) { held = q ? 0 : null; free = q === false; }, hold(k) { held = k ?? null; },
    // How dark a place is, 0..1, and how lit: the hollow's own light, the ship's lamp, and what has been left there
    darkAt(p) { return on ? smooth(-14, 14, p.distanceTo(ship) - R) : 0; },
    lightAt(p) { return (1 - T.darkAt(p)) * .9 + lampOn(G, p) * .9 + book.at(p) * .55; },
    mark(p, color, power = 60, r = 16) { gfx.addLight(p, color, power, r); book.note(p.x, p.y, p.z, power * (color.r + color.g + color.b) / 3, r); }
  };
  // ---- the copies of the passes, made once and kept ----
  const build = () => {
    const mk = (fs, own) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: flat(fs), uniforms: { ...own, ...U }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }), of = k => mk(SRC[k](), gfx.P[k].uniforms);
    P = { map: new Map([[gfx.P.gi, of('gi')], [gfx.P.light, of('light')], [gfx.P.vol, of('vol')], [gfx.P.expose, of('expose')]]), memo: mk(MEMO, gfx.U) };
  };
  const sheet = () => new THREE.WebGLRenderTarget(N * SIDE, N * SIDE, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  function paint() {
    if (!on || G.level !== level) return; const E = gfx.camera.position, S = CELL, o = U.uMemO.value; V.set(Math.floor(E.x / S) - N / 2, Math.floor(E.y / S) - N / 2, Math.floor(E.z / S) - N / 2);
    if (!base) { base = v3().copy(V); U.uShift.value.set(999, 0, 0); } else { U.uShift.value.subVectors(V, base); base.copy(V); } o.copy(V).multiplyScalar(S); U.uAge.value = clamp(gfx.time - lastT, 0, 6); lastT = gfx.time; U.tMem.value = mem[0].texture; gfx.run(P.memo, mem[1]); mem.reverse(); U.tMem.value = mem[0].texture;
  }
  // Lights that belong to the place (great things, growing things, lamps in the rock) go down with it, but never out: what stands in a room can always be found
  function dimmed(o, keep) { const f = o.update, own = Object.prototype.hasOwnProperty.call(o, 'update'); o.update = function (dt) { const L = gfx.lights, n = L.length; f.call(o, dt); for (let i = n; i < L.length; i++) { const l = L[i]; l.own = true; l.s = l.s > .5 ? 3 : -1; /* what always burns is not remembered */ const k = 1 - (1 - keep) * smooth(-14, 14, Math.hypot(l.x - ship.x, l.y - ship.y, l.z - ship.z) - R); l.r *= k; l.g *= k; l.b *= k; } }; return () => { if (own) o.update = f; else delete o.update; }; }
  function rooms() { // lamps and shafts of the rooms
    const L = G.rooms.lamps; for (let i = 0; i < L.length; i++) { const l = L[i]; l.k0 ??= l.k; l.k = l.k0 * (1 - .86 * T.darkAt(l.p)); }
    if (!shafts) return; const a = shafts.geometry.attributes.aS, m = shafts.instanceMatrix.array; let moved = false; for (let i = 0; i < shafts.count; i++) { V.set(m[i * 16 + 12] + m[i * 16 + 4] * 14, m[i * 16 + 13] + m[i * 16 + 5] * 14, m[i * 16 + 14] + m[i * 16 + 6] * 14); const k = shaft0[i] * (1 - .93 * T.darkAt(V)); if (Math.abs(a.array[i * 4 + 3] - k) > 1e-4) { a.array[i * 4 + 3] = k; moved = true; } } if (moved) a.needsUpdate = true;
  }
  // ---- the tides ----
  const teach = (id, text, sub, tone = 'info') => { const Q = G.save.progress.seen ||= {}, k = 'dark-' + id; if (seed.has(id) || Q[k] || G.state !== 'play') return; seed.add(id); if (!G.demo) Q[k] = 1; G.events.emit('toast', { text, sub, tone, time: 6.5 }); };
  function go(name) {
    at = name; clock = 0; if (name === 'fall') { G.audio.play('dark-fall', { gain: 1 }); teach('fall', 'The light is going out', 'What you light stays lit for a while. Shoot the walls and rest your lamp on the way.', 'warn'); } if (name === 'rise') { G.audio.play('dark-rise', { gain: .9 }); teach('rise', 'The light comes back', 'It will go again. A glow-lamp keeps a place lit through the dark.'); }
    G.events.emit('long-dark', { on: name === 'fall' || name === 'dark', phase: name });
  }
  function tide(dt) {
    const d = clamp(Math.round(G.save.settings.difficulty ?? 1), 0, 2), ph = G.director?.phase, h = held ?? (G.director?.calm || !free && (ph === 'warden' || ph === 'fall' || ph === 'done') ? 0 : null); clock += dt;
    if (h !== null) { const to = h <= 0 ? FAR : h >= 1 ? NEAR : 20 - 40 * h, sp = to > R ? Math.max(30, R + 30) : Math.max(22, R - to); R += clamp(to - R, -dt * sp, dt * sp); at = h > .5 ? 'dark' : 'light'; clock = 0; }
    else if (at === 'light') { R = Math.min(FAR, R + dt * 40); if (clock > LIGHT[d] - was) { was = 0; go('fall'); } }
    else if (at === 'fall') { const q = clamp(clock / FALL); R = Math.min(R, NEAR + (FAR - NEAR) * (1 - q) ** 1.6); if (q >= 1) go('dark'); }
    else if (at === 'dark') { R = NEAR; if (clock > DARK[d]) go('rise'); }
    else { const q = clamp(clock / RISE); R = Math.max(R, NEAR + (FAR - NEAR) * q ** 1.7); if (q >= 1) { at = 'light'; clock = 0; } }
    T.moving = at === 'fall' ? 1 : at === 'rise' ? -1 : 0; T.k = smooth(20, -20, R);
  }
  return Object.assign(T, {
    load(l) {
      T.reset(); level = l; if (!P) build(); mem = [sheet(), sheet()]; for (const m of mem) { gfx.renderer.setRenderTarget(m); gfx.renderer.setClearColor(0, 0); gfx.renderer.clear(true, false, false); } gfx.renderer.setRenderTarget(null); U.tMem.value = mem[0].texture; base = null; lastT = gfx.time;
      seed = new Set(); held = null; free = false; at = 'light'; clock = 0; was = 5; R = FAR; T.k = 0; on = true; ship.copy(G.player.pos); gfx.other = P.map; gfx.paint = paint; U.uDark.value.set(ship.x, ship.y, ship.z, FAR); U.uDarkK.value.set(1, 1, 0);
      if (l.spec.evening) { at = 'dark'; clock = DARK[clamp(Math.round(G.save.settings.difficulty ?? 1), 0, 2)] - 10; R = NEAR; T.k = 1; U.uDark.value.w = R; U.uDarkK.value.set(1, .3, 0); } // a second verse begins in the dark: ten seconds with nothing but the lamp, then the first room comes up out of it
      pale = !!l.spec.night && l.id === 'rime'; glim = pale ? 1 : 0; const undo = [dimmed(G.props, .24), dimmed(G.landmarks, pale ? .42 : .15)]; unwrap = () => { for (const f of undo) f(); };
      // The rooms place their shafts of light after this, or before: whichever, they are looked up when first needed
      shafts = shaft0 = null; live = 0;
    },
    update(dt) {
      if (!on || !(dt > 0)) return; if (!live) { live = 1; shafts = gfx.fScene.children.find(m => m.material?.name === 'room-shaft' && m.count > 0) || null; shaft0 = shafts && Float32Array.from({ length: shafts.count }, (_, i) => shafts.geometry.attributes.aS.array[i * 4 + 3]); }
      ship.copy(G.player.pos); tide(dt); book.step(dt, false); rooms(); const k = T.k, calm = G.save.settings.reducedFlash; if (pale) glim = damp(glim, (G.rooms.here?.id || 'pipes') === 'pipes' ? 1 : 0, 1.2, dt); // as a guest in the Rime Organ: the great pipes are dark slate, and in their hall the dark is a little thinner, or nobody would know that they stand there
       U.uDark.value.set(ship.x, ship.y, ship.z, R); U.uDarkK.value.set(1 - .28 * glim, 1 - (.7 - .15 * glim) * k, damp(U.uDarkK.value.z, T.moving > 0 ? 1 : T.moving < 0 ? .5 : 0, 2.5, dt));
      // the lamp draws in: a narrower, quieter beam, so that what it leaves unlit is truly unlit
      gfx.lamp.cone = .80 + .115 * k; gfx.lamp.on *= 1 - .16 * k;
      if (T.moving > 0 && R < 60 && !calm) gfx.lamp.on *= 1 - .22 * smooth(60, 0, R) * Math.max(0, Math.sin(gfx.time * 23) * Math.sin(gfx.time * 7.7)); // the lamp gutters as the edge goes by
      if (k > .05 && !loop && G.state === 'play') loop = G.audio.loop?.('dark-loop', { gain: 0 }) || {}; loop?.set?.({ gain: .5 * k }); if (loop && k <= .05) { loop.stop?.(1.2); loop = null; }
    },
    reset() {
      on = false; level = null; gfx.lamp.cone = .80; if (gfx.other === P?.map) gfx.other = null; if (gfx.paint === paint) gfx.paint = null; unwrap?.(); unwrap = null; if (mem) for (const m of mem) m.dispose(); mem = null; U.tMem.value = null; if (shafts) for (let i = 0; i < shaft0.length; i++) shafts.geometry.attributes.aS.array[i * 4 + 3] = shaft0[i]; shafts = shaft0 = null; loop?.stop?.(.4); loop = null; held = null; free = false; R = FAR; T.k = T.moving = 0; at = 'light'; book.clear();
    }
  });
}
