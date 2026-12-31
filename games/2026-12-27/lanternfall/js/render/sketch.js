// The sketchbook's pencil. Look at the great thing of a room in peace for a moment, and a page is drawn from exactly where you were: one pass over the picture that has just been made, read back when it is ready, kept by ui/sketchbook.js. It never stops the game and takes no key.
// main.js calls update() after the picture has been drawn. hud.js shows the pencil frame and the page in the corner.
import * as THREE from '../../vendor/three.module.min.js';
import { FULLVERT, COMMON, flat } from './glsl.js';
import { clamp } from '../core/noise.js';
import { createPages } from '../ui/sketchbook.js';
import { outside } from '../world/zones.js';
// A page is W x H. It is drawn half as large again and scaled down, which is what makes the lines soft
const W = 640, H = 360, BIG = 1.5, LOOK = 2.2, WAIT = .4, CONE = Math.cos(14 * Math.PI / 180), NEAR = .8, FAR = 2.4, FAST = 9, TURN = 25 * Math.PI / 180, AWAY = 70;
const PAGE = COMMON + `
in vec2 vUv; out vec4 o0; uniform sampler2D tPic,tN,tD,tE; uniform mat4 uInv; uniform vec3 uEye; uniform vec4 uAt; uniform vec2 uRes,uCrop,uGres; uniform float uSeed,uBox; uniform vec4 uMoth[9];
float D(vec2 u){ float d=texture(tD,u).a; return d<=0.?400.:min(d,400.); }
float vn(vec2 p){ return vnoise(vec3(p,uSeed)); }
vec3 oct(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return normalize(n); }
vec3 place(vec2 u,float d){ vec4 a=uInv*vec4(u*2.-1.,1.,1.); return uEye+normalize(a.xyz/a.w-uEye)*d; }
vec3 pic(vec2 u){ vec3 c=texture(tPic,u).rgb*texture(tE,vec2(.5)).r; return c/(1.+c); }
// a contour: the second difference of the distance, and where the surface turns
float edge(vec2 u,vec2 q,float w){ float d=D(u); vec3 n=oct(texture(tN,u).xy); vec2 ex=vec2(q.x*w,0.),ey=vec2(0.,q.y*w); float dd=abs(D(u+ex)+D(u-ex)-2.*d)+abs(D(u+ey)+D(u-ey)-2.*d), nn=(1.-dot(n,oct(texture(tN,u+ex).xy)))+(1.-dot(n,oct(texture(tN,u+ey).xy))); return max(smoothstep(.018,.075,dd/d), smoothstep(.10,.55,nn)*.6*smoothstep(90.,25.,d)); }
void main(){
  vec2 vB=vec2((vUv.x-.5)/uBox+.5,vUv.y),bRes=uRes*vec2(uBox,1.),px=vUv*uRes,t=uCrop/bRes,q=max(t,1.2/uGres),vC=(vB-.5)*uCrop+vec2(.5,.535);   // upright, the drawing is as high as it is wide and stands in the middle of the page
  vec2 wob=(vec2(vn(px*.035),vn(px*.035+40.))-.5)*3.2+(vec2(vn(px*.16),vn(px*.16+9.))-.5)*1.1, u=vC+wob*t;
  float d=D(u); vec3 p=place(u,d); float ship=0.; for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*7.; ship=max(ship,step(D(vC+o*t),2.4)); }
  float moth=0.; if(d<2.4) for(int i=0;i<9;i++) moth=max(moth,step(length(p-uMoth[i].xyz),uMoth[i].w)); ship*=1.-moth;   // the ship is left out, but not a moth that sits on it
  float in1=max(moth,smoothstep(1.35,.80,length(p-uAt.xyz)/uAt.w));                    // how much of it belongs to the great thing
  float w=mix(1.,1.4,in1),line=0.; for(int i=0;i<5;i++){ vec2 o=i==0?vec2(0.):vec2(i<3?.42:-.42,i%2==0?.42:-.42); line+=edge(u+o*q,q,w); } line=smoothstep(.10,.62,line/5.)*(.55+.45*vn(px*.05+70.))*mix(.34,1.,in1);
  // what is only light (a window, a flame) has no edge in the distance: there the colours make the line
  vec2 e1=vec2(t.x*1.3,0.),e2=vec2(0.,t.y*1.3); float glow=length(pic(u+e1)-pic(u-e1))+length(pic(u+e2)-pic(u-e2)); line=max(line,smoothstep(.24,.75,glow)*.75*in1*(.6+.4*vn(px*.07+50.)));
  // colour, soft, from places at the same distance only
  vec3 c=vec3(0.); float k=0.; for(int i=0;i<13;i++){ float a=float(i)*2.4,r=sqrt(float(i))*1.3; vec2 s=u+vec2(cos(a),sin(a))*r*t+wob*t*.8; if(abs(D(s)-d)<d*.12+1.){ c+=pic(s); k+=1.; } } c/=max(k,1.);
  float l=dot(c,vec3(.3,.55,.15)),lum=smoothstep(.0,.50,l),hi=max(c.r,max(c.g,c.b)),sat0=(hi-min(c.r,min(c.g,c.b)))/max(hi,.02),has=smoothstep(.06,.16,sat0);
  // hatching: only on the great thing, only where it is really dark, in patches of strokes that begin and end, and crosswise only in the darkest places
  vec2 r1=mat2(.80,.60,-.60,.80)*px,r2=mat2(.95,-.31,.31,.95)*px; float j=(vn(px*.05)-.5)*7.,dark=1.-smoothstep(.015,.11,l+(vn(px*.022+20.)-.5)*.07),b1=smoothstep(.36,.60,vn(vec2(r1.x*.028,r1.y*.17)+3.)),b2=smoothstep(.42,.66,vn(vec2(r2.x*.034,r2.y*.16)+31.)),h1=smoothstep(.62,.95,sin((r1.y+j)*1.05)*.5+.5),h2=smoothstep(.62,.95,sin((r2.y+j)*.95)*.5+.5),grain=.72+.55*vnoise(vec3(px*.85,3.));
  float hatch=(h1*b1*smoothstep(.10,.55,dark)*.46+h2*b2*smoothstep(.62,.98,dark)*.38)*in1*grain;
  vec3 tint=c/max(hi,.03); tint=max(mix(vec3(dot(tint,vec3(.33))),tint,1.35+1.3*smoothstep(.25,.6,l)*in1),0.); tint/=max(max(tint.r,max(tint.g,tint.b)),.03); tint=mix(vec3(.93),tint,has);
  float step4=lum*4.+vn(px*.03)*.8,band=floor(step4)/4.,pool=smoothstep(.06,.0,abs(fract(step4)-.04))*.07*has;   // a wash dries darker at its edge
  vec3 paper=vec3(.955,.925,.855)*(.975+.05*vnoise(vec3(px*.6,1.))-.02*vn(px*.012));
  vec3 wash=mix(vec3(1.),mix(vec3(.60,.61,.66),tint*.92+.08,.85),max(mix(.50,.80,1.-band),.92*in1*smoothstep(.12,.34,sat0)*smoothstep(.2,.5,l))*mix(.45,1.,in1)*mix(.35,1.,has))-pool; wash=mix(wash,mix(vec3(1.),tint,.85),smoothstep(.55,.95,l*1.5)*mix(.7,.95,in1*has));
  // the page is left unfinished toward its edges
  float rim=min(min(vB.x,1.-vB.x)*bRes.x,min(vB.y,1.-vB.y)*bRes.y),leave=smoothstep(6.,52.,rim+(vn(px*.03+11.)-.5)*50.+in1*14.)*(1.-ship),leave2=smoothstep(2.,30.,rim+(vn(px*.05+5.)-.5)*24.)*(1.-ship);
  vec3 col=paper*mix(vec3(1.),wash,leave); col=mix(col,vec3(.16,.145,.16),sat(line*grain*leave2*.92)); col=mix(col,vec3(.20,.18,.20),sat(hatch*leave)); o0=vec4(col,1.);
}`;
export function createSketch(G) {
  const gfx = G.gfx, S = G.save.settings, pages = createPages(G), V = new THREE.Vector3(), last = new THREE.Vector3(0, 0, 1), again = new Set(), kinds = new Set(G.hollows.map(q => q.id)); let mat = null, rt = null, buf = null, ajar = 0, sure = null, sureT = 0, enough = false, busy = false, held = 0, on = null, shots = 0, quiet = 9, scan = 0, wakeful = false, told = false, ready = false;
  const PW = Math.round(W * BIG), PH = Math.round(H * BIG);
  function make() {
    rt = new THREE.WebGLRenderTarget(PW, PH, { depthBuffer: false, generateMipmaps: false }); buf = new Uint8Array(PW * PH * 4);
    mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: flat(PAGE), depthTest: false, depthWrite: false, uniforms: { tPic: { value: null }, tN: { value: null }, tD: { value: null }, tE: { value: null }, uInv: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uAt: { value: new THREE.Vector4(0, 0, 0, 1) }, uRes: { value: new THREE.Vector2(W, H) }, uCrop: { value: new THREE.Vector2(.73, .73) }, uGres: { value: new THREE.Vector2(1, 1) }, uSeed: { value: 1 }, uBox: { value: 1 }, uMoth: { value: Array.from({ length: 9 }, () => new THREE.Vector4(0, 0, 0, 0)) } } });
  }
  function draw(at, rad, seed) {
    if (!mat) make(); const u = mat.uniforms, cam = gfx.camera, asp = innerWidth / innerHeight, tall = asp < 1, page = tall ? 1 : W / H, w = asp > page ? .73 * page / asp : tall ? .96 : .73; cam.updateMatrixWorld();
    u.tPic.value = gfx.taa[0].texture; u.tN.value = gfx.g.textures[1]; u.tD.value = gfx.g.textures[2]; u.tE.value = gfx.expo[0].texture; u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); u.uEye.value.copy(cam.position); u.uAt.value.set(at.x, at.y, at.z, rad); u.uCrop.value.set(w, w * asp / page); u.uBox.value = tall ? H / W : 1; const moths = G.moths?.list || []; for (let i = 0; i < 9; i++) { const m = moths[i], on = m && (m.mode === 'sit' || m.mode === 'come'); u.uMoth.value[i].set(on ? m.pos.x : 0, on ? m.pos.y : 0, on ? m.pos.z : 0, on ? .15 : 0); } u.uGres.value.set(gfx.w, gfx.h); u.uSeed.value = seed; gfx.run(mat, rt); gfx.renderer.setRenderTarget(null);
  }
  // Its shader is a long one: handed to the driver with all the others, and drawn with once behind the loading screen when it is there, instead of being waited for on the spot
  gfx.ahead.push((r, there) => { if (!kinds.has(G.level?.id) || there && ready) return; if (there) { ready = true; return draw(V.set(0, 0, 0), 1, 1); } if (!mat) make(); r.setRenderTarget(rt); gfx.tri.material = mat; r.compile(gfx.triScene, gfx.triCam); });
  const idle = () => new Promise(f => (window.requestIdleCallback || (g => setTimeout(g, 30)))(() => f(), { timeout: 900 }));
  const blobOf = async c => { const make = (type, q) => new Promise(f => c.toBlob(f, type, q)), b = await make('image/webp', .7); return b && b.type === 'image/webp' ? b : make('image/jpeg', .75); };
  // Draws now, from the picture on the graphics card. Reading it back and pressing it into a file waits until there is time for it. at: what is looked at, rad: how large it is. -> { canvas, blob } or null
  async function take(at, rad, seed = 1) {
    if (busy) return null; busy = true; try {
      draw(at, rad, seed); await gfx.renderer.readRenderTargetPixelsAsync(rt, 0, 0, PW, PH, buf); await idle(); const big = document.createElement('canvas'); big.width = PW; big.height = PH; const x = big.getContext('2d'); x.putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), PW, PH), 0, 0);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const y = c.getContext('2d', { alpha: false }); y.imageSmoothingQuality = 'high'; y.translate(0, H); y.scale(1, -1); y.drawImage(big, 0, 0, W, H); await idle(); return { canvas: c, blob: await blobOf(c) };
    } catch (e) { console.warn('sketch', e); return null; } finally { busy = false; }
  }
  const keyOf = z => G.level.id + '/' + z.id, wants = key => (pages.listed?.(key) ?? true) && (again.has(key) || !pages.has(key));
  // Does the page show the room, or the wall and the doorway one stands before? Fifteen looks spread over the page: nine of them have to end inside the room, and not on the near side of it, where the walls of the way in still stand. Whoever is not in the room yet has to see deeper into it
  const E1 = new THREE.Vector3(), E2 = new THREE.Vector3(), E3 = new THREE.Vector3();
  function shows(L, eye, d) {
    if (sure === L && G.time < sureT) return enough; sure = L; sureT = G.time + .25; const Z = L.o?.seen ? { ...L.z, boxy: false, pos: [L.at.x, L.at.y, L.at.z], rad: L.o.seen, r: Math.max(...L.o.seen) } : L.z /* under an open sky the room is only a mark in the air: what stands there has a size of its own */, cam = gfx.camera, f = Math.tan(cam.fov * Math.PI / 360), far = d + L.rad, past = d - L.rad * (outside(Z, eye.x, eye.y, eye.z) > 0 ? .5 : .8); let n = 0; cam.getWorldDirection(E1); E2.set(1, 0, 0).applyQuaternion(cam.quaternion); E3.set(0, 1, 0).applyQuaternion(cam.quaternion);
    for (let i = 0; i < 15; i++) { V.copy(E1).addScaledVector(E2, (i % 5 - 2) * .31 * f * Math.min(cam.aspect, W / H)).addScaledVector(E3, (Math.floor(i / 5) - 1) * .55 * f).normalize(); const h = G.world.raycast(eye, V, far), t = h < 0 ? far : h; if (t > past && outside(Z, eye.x + V.x * t, eye.y + V.y * t, eye.z + V.z * t) < 5) n++; } return enough = n >= (L.o?.seen ? 2 : 9);
  }
  const within = eye => { const w = G.level.warden?.pos, g = G.level.gate?.pos; return !w || !g || Math.hypot(eye.x - w[0], eye.y - w[1], eye.z - w[2]) < Math.hypot(g[0] - w[0], g[1] - w[1], g[2] - w[2]); };
  // What is being looked at: the great thing of a room that has no page yet. A warden's room waits until its gate has swung open, for the gate is no rock, and until one is through it: hangings and hedges stand round some of these rooms, and they are no rock either. She wakes a good way further in. The last room of a hollow is only ever seen on the way home, clock or no clock
  function seen() {
    const cam = gfx.camera, eye = cam.position; cam.getWorldDirection(V); const fx = V.x, fy = V.y, fz = V.z; for (const L of G.landmarks.live) {
      if (L.o?.page === false) continue;
      const dx = L.at.x - eye.x, dy = L.at.y - eye.y, dz = L.at.z - eye.z, d = Math.hypot(dx, dy, dz); if (d < L.rad * NEAR || d > L.rad * FAR || !L.z?.name || L.z.role === 'warden' && (ajar < 1.5 || G.director.phase === 'gate' && !within(eye)) || G.director.phase === 'fall' && !G.director.calm && L.z.role !== 'exit' || (dx * fx + dy * fy + dz * fz) / d < CONE || !wants(keyOf(L.z))) continue;
      V.set(dx / d, dy / d, dz / d); const b = G.world.raycast(eye, V, d); if (b >= 0 && b < d - L.rad * .8 || !shows(L, eye, d)) continue; return L; } return null;
  }
  function peaceful(dt) {
    const P = G.player, D = G.director, turn = Math.acos(clamp(last.dot(P.fwd), -1, 1)) / Math.max(dt, .001); last.copy(P.fwd); const n = D.stats?.shots || 0; if (n !== shots || G.weapons.charge > 0 && G.weapons.charge < .995) { shots = n; quiet = 0; } quiet += dt;
    if ((scan -= dt) <= 0) { scan = .2; wakeful = (G.enemies.list || []).some(e => e.awake && !e.friend && e.alive !== false && e.pos.distanceToSquared(P.pos) < AWAY * AWAY); }
    return P.alive && P.speed < FAST && turn < TURN && quiet > 1 && !wakeful && (G.peace.calm || D.phase === 'fall' && P.sinceHit >= 5) && G.peace.owner === null && !G.map.open && (D.phase === 'chimes' || D.phase === 'gate' || D.phase === 'fall');
  }
  async function page(L) {
    const key = keyOf(L.z), name = L.z.name, far = Math.round(L.at.distanceTo(gfx.camera.position)), level = G.level, home = G.director.calm, night = G.mode === 'night'; again.delete(key); pages.hold(key); const p = await take(L.at, L.rad, 1 + (level.seed + L.z.i * 7) % 90); if (!p?.blob) { pages.drop(key); return; }
    if (G.level === level && G.state !== 'menu') { G.hud.corner?.(p.canvas, 3.5, name); G.audio.play('page-done', { gain: .7 }); } if (G.demo) return pages.drop(key); /* the autopilot's drawings are not yours */
    const how = await pages.put(key, { blob: p.blob, t: Date.now(), far, home, night }); G.events.emit('page', { hollow: level.id, room: L.z.id, name, kept: how }); if (G.state !== 'play') return;
    const seen = G.save.progress.seen; if (how !== 'kept' && !told) { told = true; G.events.emit('toast', { text: how === 'full' ? 'There is no room left for pictures' : 'This browser does not keep pictures', sub: how === 'full' ? 'The pages last until you close the browser.' : 'The pages last until you close it.', tone: 'info', time: 6 }); } else if (how === 'kept' && !seen.page) { seen.page = 1; G.save.write(); G.events.emit('toast', { text: 'You looked long enough. It is in the sketchbook', tone: 'good', time: 5 }); }
  }
  const api = {
    pages, take, get busy() { return busy; }, get looking() { return on; }, W, H,
    // For the doors of a night: one page of that hollow, or null
    get: (hollow, room) => pages.get(hollow + '/' + room).then(p => p?.blob || null),
    async of(hollow) { try { const p = await pages.any(hollow); return p ? await createImageBitmap(p.blob) : null; } catch { return null; } },
    // The next look at this room replaces its page
    redo(key) { again.add(key); }, redoing: key => again.has(key),
    load(level) { pages.look(level.id); shots = 0; held = ajar = 0; on = sure = null; quiet = 9; },
    reset() { held = 0; on = null; G.hud.pencil?.(0); },
    update(dt, drawn = true) {
      if (G.state !== 'play' || !G.level || !kinds.has(G.level.id) || G.mode === 'climb' || dt <= 0) { if (held && G.state !== 'paused' && G.state !== 'photo') { held = 0; G.hud.pencil(0); } return; }
      ajar = G.director.phase === 'chimes' ? 0 : ajar + dt; const ok = peaceful(dt); if (wakeful) G.hud.corner?.(null); /* no paper over a fight; it is kept all the same */ const L = ok && !busy ? seen() : null; if (L && L !== on && held <= 0) on = L; if (L && L === on) { const was = held; held += dt; if (was < WAIT && held >= WAIT) G.audio.play('page-circle', { gain: .5 }); } else held = Math.max(0, held - dt * (wakeful ? 12 : .5)); if (held <= 0) on = null;
      G.hud.pencil?.(clamp((held - WAIT) / (LOOK - WAIT))); if (held >= LOOK && drawn && L) { const it = on; held = 0; on = null; G.hud.pencil?.(0, true); page(it); }
    }
  };
  return api;
}
