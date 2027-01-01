// How sound paints the Covered House. The hollow is a drawing in ink; a ring of sound runs over it and leaves the true colours standing behind it for twenty seconds.
// Everything happens where light meets surfaces, on the finished picture of the hollow: rock, furniture and machines are one there, and nobody has to know of it. gfx.other holds the copies of two passes (light, mist),
// gfx.paint fills the memory. The memory is one sheet over the whole hollow on the grid of the bounced light: rgb the hue of the sound, a how much of its life is left. Bolts, marks and warning lines are drawn later and keep their colours.
// createPaint(G) -> { load(), update(dt), reset(), back(i, now), backs, listen(), awake } . back(0 red | 1 blue | 2 yellow): that colour is there again for good. listen(): turns this frame's noise into rings.
// G.hear.ring/wipe/show/keep reach it by G.hear.sink. Limits for whoever builds a room: "How sound paints" in scripts/lanternfall/DESIGN-1.5.md.
import * as THREE from '../../../vendor/three.module.min.js';
import { COMMON, VOLUME, FULLVERT, flat } from '../../render/glsl.js'; import * as PASS from '../../render/passes.js'; import { createHear } from '../hear.js';
// rings drawn sharp, rings in the memory, balls that stay, balls that show themselves, balls wiped clean, seconds paint lives, seconds between two steps of the memory (half floats stand still under smaller ones)
const SHARP = 6, INK = 14, KEEP = 12, SEEN = 12, WIPE = 6, LIFE = 20, STEP = .1;
const UNI = `uniform sampler2D tPaint;uniform vec4 uHear[${SHARP}],uHearC[${SHARP}],uSeen[${SEEN}];uniform vec3 uBack;uniform vec4 uHearN;\n`; // uHearN: how many rings, how many balls, fine edges (0 on low), how strong a front is
const READ = UNI + /* glsl */`
const vec3 LUMA=vec3(.30,.59,.11);
vec4 paintMem(vec3 p){vec3 u=clamp((p-uVolO)/uGiS-.5,vec3(0.),uGiN-1.);float y=floor(u.y);return mix(texture(tPaint,giUV(u.xz,y)),texture(tPaint,giUV(u.xz,min(y+1.,uGiN.y-1.))),u.y-y);}
vec3 inkTone(float L){return mix(vec3(.94,.97,1.06),vec3(1.,.985,.95),smoothstep(.10,.30,L));}
vec3 inkOf(vec3 al){float L=dot(al,LUMA);L-=min(.25*sat(al.b-max(al.r,al.g))+.18*sat(al.g-max(al.r,al.b)),L*.4)/* blue and green paper are a darker wash, as the eye sees them */;return inkTone(L)*mix(.012+.22*L,.20+.62*L,smoothstep(.10,.30,L));}
// which of the three colours a surface wears: red, blue, yellow. Green needs the last two, violet the first two
float backOf(vec3 al){float mx=max(al.r,max(al.g,al.b)),mn=min(al.r,min(al.g,al.b));vec3 h=(al-mn)/max(mx-mn,1e-3);float ch=smoothstep(.12,.45,(mx-mn)/max(mx,1e-3)),gr=sat(h.g-max(h.r,h.b))*.5;vec3 w=vec3(sat(h.r-h.g),h.b*(1.-.5*h.r)+gr,min(h.r,h.g)+gr);w/=w.r+w.g+w.b+1e-3;return max(dot(w,uBack)*ch,uBack.r*uBack.g*uBack.b);}
`;
const put = (src, pairs) => { for (const [a, b] of pairs) { if (!src.includes(a)) throw new Error('hearing: the passes have changed at ' + a); src = src.replace(a, () => b); } return src; };
const light = () => put(PASS.LIGHT, [['in vec2 vUv;', READ + 'in vec2 vUv;'],
  ['vec3 al=a.rgb*a.rgb;', /* glsl */`vec3 al=a.rgb*a.rgb,front=vec3(0.);float far2=step(2.2,dist),pa=1.,Lt=dot(al,LUMA);
 if(far2>.5){float n1=vnoise(P*.55),n2=vnoise(P*1.9+3.),wob=(n1-.5)*2.6,g=n1*.60+n2*.40;if(uHearN.z>.5){wob+=(vnoise(P*2.3)-.5)*.9;g=g*.85+vnoise(P*7.)*.15;}
  vec4 pm=paintMem(P);vec3 hue=pm.rgb;pa=smoothstep(g*.55,g*.55+.16,pm.a);
  for(int i=0;i<${SHARP};i++){if(float(i)>=uHearN.x)break;float d=distance(P,uHear[i].xyz)-uHear[i].w+wob;pa=max(pa,smoothstep(.5,-.5,d)*smoothstep(g*.8,g*.8+.2,uHearC[i].a));front+=uHearC[i].rgb*(exp(-d*d*1.3)+.35*step(d,0.)*exp(min(d,0.)*.45));}
  for(int i=0;i<${SEEN};i++){if(float(i)>=uHearN.y)break;pa=max(pa,smoothstep(uSeen[i].w,uSeen[i].w*.8,distance(P,uSeen[i].xyz)));}
  float pb=backOf(al),wet=pa*(1.-pa)*4.*(1.-pb);pa=max(pa,pb);front*=.16+.85*max(al.r,max(al.g,al.b));al=mix(inkOf(al),al,pa);al*=mix(vec3(1.),hue*.55/max(dot(hue,LUMA),.12),wet*.45)*(1.-.30*wet);}`] /* the edge of the paint is wet: darker, and in the colour of the sound, but dry where the colour is back for good. min(d,0.): exp of a far distance is infinite, and that times nothing is white */,
  // light on what is not painted is grey too, unless it burns
  ['o0=vec4(min(sane(col),vec3(200.)),1.);}', /* glsl */`if(far2>.5){float own=max(c.r,max(c.g,c.b));col=mix(inkTone(Lt)*dot(col,LUMA),col,max(pa,smoothstep(1.2,1.6,own)));col+=front+vec3(.95,.98,1.05)*(1.-pa)*.016*pow(1.-nv,2.5);}o0=vec4(min(sane(col),vec3(200.)),1.);}`]]);
const mist = () => put(PASS.VOL, [['in vec2 vUv;', READ + 'in vec2 vUv;'], ['o0=vec4(min(sane(S),vec3(60.)),sane(T));}', /* glsl */`float air=max(dot(uBack,vec3(.3334)),max(paintMem(uEye+rd*min(mx*.5,7.)).a,paintMem(uEye+rd*min(mx*.8,26.)).a));S=mix(vec3(dot(S,LUMA)),S,max(.12,max(smoothstep(.15,.6,air),smoothstep(.5,1.2,max(S.r,max(S.g,S.b))))));o0=vec4(min(sane(S),vec3(60.)),sane(T));}`]]);
const MEMO = COMMON + VOLUME + /* glsl */`
in vec2 vUv; layout(location=0) out vec4 o0; uniform sampler2D tPaint; uniform vec4 uInk[${INK}],uKeep[${KEEP}],uWipe[${WIPE}]; uniform vec3 uInkC[${INK}]; uniform vec4 uMemN;
void main(){vec2 px=floor(gl_FragCoord.xy),t=floor(px/uGiN.xz);vec3 c=vec3(px.x-t.x*uGiN.x,t.x+t.y*uGiT.x,px.y-t.y*uGiN.z);if(c.y>=uGiN.y){o0=vec4(0.);return;}
 vec4 m=texelFetch(tPaint,ivec2(px),0);m.a=max(0.,m.a-uMemN.x);vec3 p=uVolO+(c+.5)*uGiS;
 for(int i=0;i<${WIPE};i++){if(float(i)>=uMemN.w)break;m.a=min(m.a,smoothstep(uWipe[i].w*.7,uWipe[i].w+2.8,distance(p,uWipe[i].xyz)));}
 for(int i=0;i<${INK};i++){if(float(i)>=uMemN.y)break;float k=smoothstep(2.8,-2.8,distance(p,uInk[i].xyz)-uInk[i].w);m.a=max(m.a,k);m.rgb=mix(m.rgb,uInkC[i],k*.4);}
 for(int i=0;i<${KEEP};i++){if(float(i)>=uMemN.z)break;m.a=max(m.a,smoothstep(2.8,-2.8,distance(p,uKeep[i].xyz)-uKeep[i].w));}
 o0=sane(m);}`;

// What each noise of the ship paints (G.noise): metres, colour, seconds until the same kind paints again
export const PAINT = { shot: [14, 'ivory', .35], hit: [16, 'ivory', .35], voice: [16, 'ivory', .35], boost: [12, 'green', .35], bump: [18, 'brown', .35], carve: [20, 'clay', .25], heavy: [26, 'blue', .1], comet: [24, 'gold', .35], blast: [45, 'vermilion', .12] };
export function createPaint(G) {
  G.hear ||= createHear(G); const gfx = G.gfx, vec = n => ({ value: Array.from({ length: n }, () => new THREE.Vector4()) });
  const U = { tPaint: { value: null }, uHear: vec(SHARP), uHearC: vec(SHARP), uSeen: vec(SEEN), uBack: { value: new THREE.Vector3() }, uHearN: { value: new THREE.Vector4(0, 0, 1, 1) } }, M = { uInk: vec(INK), uInkC: { value: Array.from({ length: INK }, () => new THREE.Vector3()) }, uKeep: vec(KEEP), uWipe: vec(WIPE), uMemN: { value: new THREE.Vector4() } };
  let P = null, mem = null, on = false, acc = 0, lastT = 0, cur = 0, shown = 0, wiped = 0; const goal = [0, 0, 0], kept = [], when = {}, at = {}, sharp = [], awake = Array.from({ length: SEEN }, () => ({ e: null, d: 0 })); let awakeN = 0;
  const mk = (fs, own, more) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: flat(fs), uniforms: { ...own, ...U, ...more }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const build = () => { P = { map: new Map([[gfx.P.light, mk(light(), gfx.P.light.uniforms)], [gfx.P.vol, mk(mist(), gfx.P.vol.uniforms)]]), memo: mk(MEMO, gfx.U, M) }; };
  const low = () => gfx.quality === 'low', sheet = () => new THREE.WebGLRenderTarget(gfx.gi[0].width, gfx.gi[0].height, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  // Small old rings give up their sharp edge first; the memory takes all of them
  const rank = o => (o.R > 16 ? 100 : 0) - o.t;
  function rings() {
    const all = G.hear.rings, max = low() ? 3 : SHARP; sharp.length = 0; for (const o of all) { if (!o.on) continue; let i = sharp.length; while (i > 0 && rank(sharp[i - 1]) < rank(o)) i--; if (i < max) { sharp.splice(i, 0, o); if (sharp.length > max) sharp.length = max; } }
    const k = U.uHearN.value.w = G.save.settings.reducedFlash ? .4 : 1; for (let i = 0; i < sharp.length; i++) { const o = sharp[i], f = Math.max(0, 1 - o.t * o.speed / o.R) ** .7 * 1.1 * k * Math.min(1, .25 + o.r / 5), over = Math.max(0, o.t - o.R / o.speed); U.uHear.value[i].set(o.pos.x, o.pos.y, o.pos.z, o.r); U.uHearC.value[i].set(o.color.r * f, o.color.g * f, o.color.b * f, 1 - over / .35); } U.uHearN.value.x = sharp.length; U.uHearN.value.z = low() ? 0 : 1;
  }
  function memory(dt) {
    acc += dt; const every = low() ? STEP * 2 : STEP; if (acc < every && !wiped) return; const steps = Math.floor(acc / STEP + 1e-6); acc -= steps * STEP; let n = 0; for (const o of G.hear.rings) { if (!o.on) continue; M.uInk.value[n].set(o.pos.x, o.pos.y, o.pos.z, o.r); M.uInkC.value[n].set(o.color.r, o.color.g, o.color.b); n++; }
    let k = kept.length; if (k > KEEP) { const E = gfx.camera.position; kept.sort((a, b) => a.pos.distanceToSquared(E) - b.pos.distanceToSquared(E)); k = KEEP; } for (let i = 0; i < k; i++) { const q = kept[i]; M.uKeep.value[i].set(q.pos.x, q.pos.y, q.pos.z, q.r); }
    M.uMemN.value.set(steps * STEP / LIFE, n, k, wiped); wiped = 0; U.tPaint.value = mem[0].texture; gfx.run(P.memo, mem[1]); mem.reverse(); U.tPaint.value = mem[0].texture;
  }
  // What is awake wears its own colours, and it is heard: when it gets up and when it strikes. The nearest ones; whoever has asked by show() comes first
  function machines() {
    const list = G.enemies?.list, E = gfx.camera.position; awakeN = 0; if (list) for (const e of list) {
      if (!e.alive || e.ghost || !e.awake) { if (e.inkUp && !e.awake) e.inkUp = false; continue; } const strikes = e.state === 'act'; if (!e.inkUp || strikes && !e.inkAct && G.time - (e.inkT ?? -9) > .8) { e.inkUp = true; e.inkT = G.time; if (e.pos.distanceTo(E) < 120) G.hear.ring(e.pos, 12, 'red', 40, 'machine'); } e.inkAct = strikes;
      const d = e.pos.distanceToSquared(E); if (d > 14400) continue; let i = awakeN; while (i > 0 && awake[i - 1].d > d) i--; if (i >= SEEN) continue; const last = awake[Math.min(awakeN, SEEN - 1)]; for (let j = Math.min(awakeN, SEEN - 1); j > i; j--) awake[j] = awake[j - 1]; awake[i] = last; last.e = e; last.d = d; awakeN = Math.min(SEEN, awakeN + 1);
    }
  }
  function paint() {
    if (!on || !mem) return; const dt = Math.min(1, Math.max(0, gfx.time - lastT)); lastT = gfx.time; G.hear.update(); rings(); const max = low() ? 6 : SEEN; let n = Math.min(shown, max); for (let i = 0; i < awakeN && n < max; i++) { const e = awake[i].e; U.uSeen.value[n++].set(e.pos.x, e.pos.y, e.pos.z, (e.r || e.radius) * 1.45); } U.uHearN.value.y = n; if (dt > 0) shown = 0;
    const b = U.uBack.value; for (let i = 0; i < 3; i++) { const v = b.getComponent(i); b.setComponent(i, goal[i] > v ? Math.min(goal[i], v + dt / 3) : goal[i]); } memory(dt);
  }
  const sink = { ring() { }, wipe(p, r) { if (wiped < WIPE) M.uWipe.value[wiped++].set(p.x, p.y, p.z, r); }, show(p, r) { if (shown < SEEN) U.uSeen.value[shown++].set(p.x, p.y, p.z, r); }, keep(p, r) { const q = { pos: new THREE.Vector3(p.x, p.y, p.z), r }; kept.push(q); return { off() { const i = kept.indexOf(q); if (i >= 0) kept.splice(i, 1); } }; } };
  const heard = e => { const k = PAINT[e.kind]; if (!k) return; const far = e.kind === 'hit' && at.hit && at.hit.distanceTo(e.pos) > 12; if (G.time - (when[e.kind] ?? -9) < (far ? .15 : k[2]) && G.time >= when[e.kind]) return; when[e.kind] = G.time; if (e.kind === 'hit') (at.hit ||= new THREE.Vector3()).copy(e.pos); G.hear.ring(e.pos, k[0], k[1], 40, e.kind); };
  const T = {
    awake, get backs() { return goal; }, get on() { return on; }, uniforms: U, PAINT,
    load() { T.reset(); if (!P) { build(); gfx.ahead.push(r => { if (!on) return; r.setRenderTarget(mem[1]); gfx.tri.material = P.memo; r.compile(gfx.triScene, gfx.triCam); }); } mem = [sheet(), sheet()]; for (const m of mem) { gfx.renderer.setRenderTarget(m); gfx.renderer.setClearColor(0, 0); gfx.renderer.clear(true, false, false); } gfx.renderer.setRenderTarget(null); U.tPaint.value = mem[0].texture; lastT = gfx.time; acc = 0; cur = G.noise?.n ?? 0; on = true; gfx.other = P.map; gfx.paint = paint; G.hear.sink = sink; },
    update(dt) { if (!on || !(dt > 0)) return; G.hear.update(); T.listen(); machines(); },
    listen() { if (G.noise) cur = G.noise.read(cur, heard); },
    back(i, now) { goal[i] = 1; if (now) U.uBack.value.setComponent(i, 1); },
    reset() { on = false; if (gfx.other === P?.map) gfx.other = null; if (gfx.paint === paint) gfx.paint = null; if (G.hear?.sink === sink) G.hear.sink = null; if (mem) for (const m of mem) m.dispose(); mem = null; U.tPaint.value = null; goal.fill(0); U.uBack.value.set(0, 0, 0); kept.length = 0; shown = wiped = awakeN = 0; for (const a of awake) a.e = null; for (const k in when) when[k] = -9; at.hit = null; }
  };
  return T;
}
