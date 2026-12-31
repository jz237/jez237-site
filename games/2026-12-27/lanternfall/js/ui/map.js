// The map: the cave itself, traced as thin shells of light from the same distance volume the renderer uses.
// Only what the lantern has shone on is drawn. Markers, route and names are inked on a 2D canvas above it.
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, FULLVERT } from '../render/glsl.js';
import { clamp, damp } from '../core/noise.js';
import { h, text, flag, bound, reducedMotion } from './dom.js';
import { capture } from './capture.js';
import { SITE_NAME, inkPath } from './lore.js';
const CELL = 6, FOV = 46 * Math.PI / 180, V = new THREE.Vector3(), D = new THREE.Vector3(), P = new THREE.Vector3();
const TRACE = COMMON + /* glsl */`
in vec2 vUv; layout(location=0) out vec4 o0; uniform sampler3D tSdf,tSeen; uniform vec3 uVolO,uVolN,uSeenN,uGlow,uGlow2,uCam,uShip; uniform sampler3D tSky; uniform vec4 uSkyN,uSunE; uniform float uLand; uniform float uVox,uCell,uAsp,uFoc,uOpen,uClock,uSteps,uLiqY; uniform mat3 uRot;
float sdf(vec3 p){return texture(tSdf,((p-uVolO)/uVox+.5)/uVolN).r;}
float seen(vec3 p){return texture(tSeen,((p-uVolO)/uCell)/uSeenN).r;}
vec3 grad(vec3 p){float e=uVox*1.1;return normalize(vec3(sdf(p+vec3(e,0,0))-sdf(p-vec3(e,0,0)),sdf(p+vec3(0,e,0))-sdf(p-vec3(0,e,0)),sdf(p+vec3(0,0,e))-sdf(p-vec3(0,0,e)))+1e-5);}
float line(float v,float w){float f=abs(fract(v)-.5);return smoothstep(w,0.,.5-f);}
void main(){vec2 q=(vUv*2.-1.)*vec2(uAsp,1.);vec3 d=normalize(uRot*vec3(q,-uFoc)),o=uCam;vec3 lo=uVolO+uVox*3.,hi=uVolO+(uVolN-4.)*uVox;vec3 a=(lo-o)/d,b=(hi-o)/d,mn=min(a,b),mx=max(a,b);float t=max(max(mn.x,mn.y),max(mn.z,0.)),end=min(mx.x,min(mx.y,mx.z));
 vec3 col=vec3(0.);float open=1.;vec3 g1=uGlow/max(max(uGlow.r,uGlow.g),uGlow.b),g2=uGlow2/max(max(uGlow2.r,uGlow2.g),uGlow2.b);
 if(end>t){t+=ign(gl_FragCoord.xy)*2.;float was=sdf(o+d*t),wt=t;
  for(float i=0.;i<uSteps;i++){t+=clamp(abs(was)*.82,1.35,16.);if(t>end||open<.04)break;float s=sdf(o+d*t);
   if(s*was<0.){float h=mix(wt,t,was/(was-s));vec3 p=o+d*h;float v=seen(p);v=smoothstep(.06,.6,v);if(uLand>.5&&s>0.)v=0.;
    if(v>.004){vec3 n=grad(p);float f=1.-abs(dot(n,d)),rim=pow(f,2.6);float px=h*.0011;float con=line(p.y/5.,.035+px*.05)*.55+line(p.y/25.,.012+px*.012)*.8;con*=smoothstep(.95,.35,abs(n.y));
     float far=length(p-uShip),ring=exp(-pow((far-mod(uClock*46.,260.))/3.2,2.))*exp(-far*.007);float hgt=sat(.5+(p.y-uShip.y)/110.);vec3 c=mix(g2*.75,mix(g1,vec3(1.,.8,.5),.25),hgt);
     float front=s<0.?1.:.55;float e=(rim*.95+con*.34+.022+ring*.9)*v*front;c=mix(c,vec3(1.,.9,.72),sat(ring*.7+rim*.25));
     float edge=smoothstep(.02,.35,v)*(1.-smoothstep(.35,.95,v));c+=vec3(1.,.66,.3)*edge*.25;
     if(uLand>.5){vec4 q4=texture(tSky,((p+n*3.-uVolO)/uSkyN.w+.5)/uSkyN.xyz);vec3 sn=smoothstep(q4.rgb-uSunE.y,q4.rgb+uSunE.y,uSunE.xxx);float lit=sat(sn.x-sn.y+sn.z)*step(.004,uSunE.x);float c5=line(p.y/5.,.05+px*.06)*smoothstep(1.,.985,abs(n.y))*.5+line(p.y/25.,.02+px*.02)*.6;float sh=sat(dot(n,vec3(-.30,.58,.75)));sh=.18+.95*sh*sh;e=(rim*.5+c5*(.75+.35*lit)+.03+(.05+lit*.17)*sh+ring*.6)*v;c=mix(vec3(.34,.42,.80),vec3(1.,.70,.40),lit);c=mix(c,vec3(1.,.9,.72),sat(ring*.7));}
     col+=c*e*open*mix(1.,uLand>.5?.85:.42,sat((h-90.)/420.));open*=1.-sat(e*.55+.10*v+uLand*v*.55);}}
   was=s;wt=t;}
  if(uLiqY>-900.&&abs(d.y)>1e-4){float h=(uLiqY-o.y)/d.y;vec3 p=o+d*h;if(h>0.&&h<end&&sdf(p)>0.){float v=smoothstep(.1,.7,seen(p));col+=g1*v*(.05+.12*line(length(p.xz)/9.-uClock*.15,.05));}}
 }
 o0=vec4(col*uOpen,1.);}`;
const INK = /* glsl */`precision highp float; in vec2 vUv; layout(location=0) out vec4 o0; uniform sampler2D tMap; uniform vec2 uPx; uniform float uOpen;
void main(){vec3 c=texture(tMap,vUv).rgb,g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.39996,r=1.5+float(i)*.95;g+=texture(tMap,vUv+vec2(cos(a),sin(a))*r*uPx).rgb;}c+=g/12.*.75;c=1.-exp(-c*1.5);vec2 q=vUv-.5;float a=uOpen*(.93+.05*smoothstep(.1,.6,length(q)));o0=vec4(c+vec3(.010,.008,.013)*uOpen*(1.-length(q)),a);}`;
export function createMap(G) {
  const gfx = G.gfx, cap = capture(G), cam = { yaw: .6, pitch: .62, dist: 190, tDist: 190, focus: new THREE.Vector3(), pos: new THREE.Vector3(), rot: new THREE.Matrix3() };
  let open = false, k = 0, seen = null, n = [1, 1, 1], tex = null, dirty = false, rt = null, spin = 0, route = [], routeT = 0, tick = 0, visited = new Set(), known = 0, clock = 0, loaded = false, ray = 0, third = 0; const lit = [0, 0, 0], free = [0, 0, 0];
  const dummy = new THREE.Data3DTexture(new Uint8Array(1), 1, 1, 1); dummy.format = THREE.RedFormat; dummy.needsUpdate = true; const u = v => ({ value: v }), U = gfx.U;
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: TRACE, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { tSdf: U.tSdf, uVolO: U.uVolO, uVolN: U.uVolN, uVox: U.uVox, uGlow: U.uGlow, uGlow2: U.uGlow2, tSeen: u(dummy), uLand: u(0), tSky: u(dummy), uSkyN: u(new THREE.Vector4(1, 1, 1, 1)), uSunE: u(new THREE.Vector4()), uSeenN: u(new THREE.Vector3(1, 1, 1)), uCam: u(cam.pos), uShip: u(G.player.pos), uCell: u(CELL), uAsp: u(1), uFoc: u(1 / Math.tan(FOV / 2)), uOpen: u(0), uClock: u(0), uSteps: u(110), uLiqY: u(-999), uRot: u(cam.rot) } });
  const ink = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: INK, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tMap: u(null), uPx: u(new THREE.Vector2()), uOpen: u(0) } });
  // Drawn after the finished picture, so the game's exposure and smoothing never touch the map
  const render = gfx.render; gfx.render = function (dt, world) { render.call(gfx, dt, world); if (k > .01 && loaded) draw(); };
  const canvas = h('canvas.map-ink', { 'aria-hidden': 'true' }), ctx = canvas.getContext('2d'), title = h('h2'), info = h('p'), legend = h('div.map-legend'), help = h('p.map-help');
  let pressed = false; const close = h('button.ghost.map-close', { type: 'button', onpointerdown: () => { pressed = true; }, onclick: e => { if (e.detail && !pressed) return; /* the end of the tap that opened the map: this button came up under the finger */ api.toggle(false); } }, 'Close map'), root = h('section.map', { hidden: true, 'aria-label': 'Map' }, canvas, h('header', {}, title, info), legend, help, close); document.getElementById('ui').append(root);
  function draw() {
    const c = gfx.canvas, s = Math.min(1, (gfx.quality === 'low' ? 760 : 1280) / Math.max(c.width, c.height)) * (gfx.forceScale || 1), w = Math.max(2, Math.round(c.width * s)), hh = Math.max(2, Math.round(c.height * s));
    if (!rt) rt = new THREE.WebGLRenderTarget(w, hh, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }); if (rt.width !== w || rt.height !== hh) rt.setSize(w, hh);
    if (dirty && tex) { tex.needsUpdate = true; dirty = false; } const m = mat.uniforms, op = G.open?.on ? G.open.passes.U : null; m.uLand.value = op ? 1 : 0; if (op) { m.tSky.value = op.tSky.value; m.uSkyN.value = op.uSkyN.value; m.uSunE.value = op.uSunE.value; } m.uAsp.value = c.width / c.height; m.uOpen.value = k; m.uClock.value = clock; m.uSteps.value = gfx.quality === 'low' ? 80 : 120; m.uLiqY.value = G.level?.liquid ? G.level.liquid.y : -999;
    gfx.run(mat, rt); ink.uniforms.tMap.value = rt.texture; ink.uniforms.uPx.value.set(1 / w, 1 / hh); ink.uniforms.uOpen.value = k; gfx.run(ink, null);
  }
  // ---- fog of war: a coarse grid lit by rays cast from the ship ----
  function stamp(x, y, z, r) {
    const o = G.level.origin, a = Math.floor((x - o[0] - r) / CELL), b = Math.floor((x - o[0] + r) / CELL), c = Math.floor((y - o[1] - r) / CELL), d = Math.floor((y - o[1] + r) / CELL), e = Math.floor((z - o[2] - r) / CELL), f = Math.floor((z - o[2] + r) / CELL), ir = 1 / r;
    for (let q = Math.max(0, e); q <= Math.min(n[2] - 1, f); q++) for (let j = Math.max(0, c); j <= Math.min(n[1] - 1, d); j++) for (let i = Math.max(0, a); i <= Math.min(n[0] - 1, b); i++) {
      const dx = (i + .5) * CELL + o[0] - x, dy = (j + .5) * CELL + o[1] - y, dz = (q + .5) * CELL + o[2] - z, l = Math.sqrt(dx * dx + dy * dy + dz * dz) * ir; if (l >= 1) continue; const v = Math.min(255, (1 - l) * 520) | 0, at = i + n[0] * (j + n[1] * q); if (v > seen[at]) { seen[at] = v; dirty = true; }
    }
  }
  function look(count, flat) {
    const p = G.player.pos, far = G.open?.on && G.open.skyAt(p) > .2 ? 300 : 95; if (far > 95 && !flat) count *= 7; for (let i = 0; i < count; i++) {
      ray++; const y = 1 - ((ray * .618034) % 1) * 2, a = ray * 2.399963, s = Math.sqrt(1 - y * y); D.set(Math.cos(a) * s, y, Math.sin(a) * s); if (ray % 3 === 0) D.multiplyScalar(.45).add(G.player.fwd).normalize();
      if (far > 95) D.set(D.x, D.y * .5 - .22, D.z).normalize(); let t = G.world.raycast(p, D, far); if (t < 0) t = far; if (far > 95) { if (D.y > .12) continue; stamp(p.x + D.x * t, p.y + D.y * t, p.z + D.z * t, 15 + t * .09); continue; } for (let q = 0; q <= t; q += 9) stamp(p.x + D.x * q, p.y + D.y * q, p.z + D.z * q, 11); stamp(p.x + D.x * t, p.y + D.y * t, p.z + D.z * t, 13);
    }
  }
  const project = (p, out) => { V.copy(p).sub(cam.pos); const e = cam.rot.elements, x = V.x * e[0] + V.y * e[1] + V.z * e[2], y = V.x * e[3] + V.y * e[4] + V.z * e[5], z = -(V.x * e[6] + V.y * e[7] + V.z * e[8]); const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, f = H * .5 / Math.tan(FOV / 2) / Math.max(z, .1); out.x = W / 2 + x * f; out.y = H / 2 - y * f; out.z = z; return out; };
  const A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, C = { x: 0, y: 0, z: 0 };
  function stroke(col, w) { ctx.strokeStyle = 'rgba(5,4,8,.7)'; ctx.lineWidth = w + 3; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  function label(s, x, y, col, size = 14, align = 'left', face = "Federo, 'Trebuchet MS', sans-serif") { ctx.font = size + 'px ' + face; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(5,4,8,.85)'; ctx.lineWidth = 4; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  // Each kind of place has its own small line drawing
  const MARK = {
    asleep(x, y) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); stroke('#ffc978', 1.4); }, waking(x, y) { MARK.asleep(x, y); ctx.beginPath(); ctx.arc(x, y, 11 + Math.sin(clock * 5) * 1.5, 0, 7); stroke('#ffc978', 1); },
    singing(x, y) { ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); stroke('#fff2d8', 1.4); ctx.fillStyle = '#ffd591'; ctx.fill(); for (let i = 0; i < 2; i++) { const t = (clock * .5 + i * .5) % 1; ctx.globalAlpha *= 1 - t; ctx.beginPath(); ctx.arc(x, y, 7 + t * 16, 0, 7); ctx.strokeStyle = '#ffd591'; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha /= Math.max(.001, 1 - t); } },
    well(x, y) { ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.bezierCurveTo(x + 7, y, x + 5, y + 6, x, y + 6); ctx.bezierCurveTo(x - 5, y + 6, x - 7, y, x, y - 8); stroke('#ffe2ad', 1.3); }, cache(x, y) { ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 6, y); ctx.closePath(); stroke('#cfe6df', 1.2); },
    goal(x, y) { ctx.beginPath(); ctx.arc(x, y, 9 + Math.sin(clock * 4), 0, 7); stroke('#ffe2ad', 1.4); const k = G.director.focus?.kind; if (k) { ctx.save(); ctx.translate(x - 6.5, y - 6.5); ctx.scale(.54, .54); ctx.strokeStyle = '#ffe2ad'; ctx.lineWidth = 2.4; ctx.stroke(inkPath(k)); ctx.restore(); } },
    gate(x, y) { ctx.beginPath(); ctx.moveTo(x - 6, y - 8); ctx.lineTo(x - 6, y + 8); ctx.moveTo(x + 6, y - 8); ctx.lineTo(x + 6, y + 8); if ((G.director.phase || 'chimes') === 'chimes') { ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); } stroke('#ffc978', 1.4); },
    warden(x, y) { ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.moveTo(x - 5, y + 4); ctx.lineTo(x, y - 6); ctx.lineTo(x + 5, y + 4); ctx.closePath(); stroke('#ff8d6b', 1.4); }, exit(x, y) { ctx.beginPath(); ctx.moveTo(x - 7, y + 3); ctx.lineTo(x, y - 6); ctx.lineTo(x + 7, y + 3); ctx.moveTo(x - 7, y + 9); ctx.lineTo(x, y); ctx.lineTo(x + 7, y + 9); stroke('#fff2d8', 1.5); }
  };
  // Names step down out of each other's way
  const taken = new Float32Array(48); let named = 0; const clear = (x, y) => { for (let tries = 0, i = 0; i < named && tries < 6; i++) if (Math.abs(taken[i * 2 + 1] - y) < 15 && Math.abs(taken[i * 2] - x) < 150) { y = taken[i * 2 + 1] + 16; i = -1; tries++; } if (named < 24) { taken[named * 2] = x; taken[named++ * 2 + 1] = y; } return y; };
  function mark(kind, pos, name, col, always) { P.set(pos.x ?? pos[0], pos.y ?? pos[1], pos.z ?? pos[2]); project(P, A); if (A.z < 4) return; const L = G.level, o = L.origin, i = Math.floor((P.x - o[0]) / CELL) + n[0] * (Math.floor((P.y - o[1]) / CELL) + n[1] * Math.floor((P.z - o[2]) / CELL)), found = seen[i] > 60; if (!found && !always) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * (found ? 1 : .55); MARK[kind](A.x, A.y); if (name && A.x > -8 && A.x < (canvas.clientWidth || innerWidth) + 8) { /* no half names for what lies outside */ const s = found ? name : name + ', unseen', W = canvas.clientWidth || innerWidth; ctx.font = "14px Federo, 'Trebuchet MS', sans-serif"; const w = ctx.measureText(s).width, left = A.x + 17 + w > W - 6 && A.x > W / 2; /* no room to the right of it: then its name stands to the left */ label(s, left ? A.x - 17 : A.x + 17, clear(left ? A.x - 17 - w : A.x + 17, A.y), col || '#f6ecd8', 14, left ? 'right' : 'left'); } ctx.globalAlpha = g; }
  function inkIt() {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, r = Math.min(2, devicePixelRatio || 1); if (canvas.width !== Math.round(W * r) || canvas.height !== Math.round(H * r)) { canvas.width = Math.round(W * r); canvas.height = Math.round(H * r); } ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalAlpha = clamp(k * 1.6 - .6); ctx.lineCap = 'round'; const L = G.level, dir = G.director; named = 0;
    if (route.length) { ctx.beginPath(); let pen = false; project(G.player.pos, A); if (A.z > 4) { ctx.moveTo(A.x, A.y); pen = true; } for (const p of route) { project(p, A); if (A.z < 4) { pen = false; continue; } pen ? ctx.lineTo(A.x, A.y) : ctx.moveTo(A.x, A.y); pen = true; } ctx.setLineDash([]); ctx.strokeStyle = 'rgba(5,4,8,.55)'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([2, 7]); ctx.lineDashOffset = -clock * 14; ctx.strokeStyle = '#ffcf85'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
    for (const w of L.wells) mark('well', w.pos, L.spec.wellBody === 'none' ? 'Resting place' : 'Well'); for (const c of L.caches) mark('cache', c.pos, 'Hidden place', '#cfe6df'); L.chimes.forEach((c, i) => { const st = dir.chimes?.[i]?.state || 'asleep'; mark(MARK[st] ? st : 'asleep', c.pos, st === 'singing' ? 'Chime, singing' : st === 'waking' ? 'Chime, waking' : SITE_NAME[dir.chimes?.[i]?.kind] || 'Chime', '#ffd591', true); });
    if (L.zones) for (const z of L.zones) if (z.name && G.rooms.seen.has(z.id) && !(L.land && z.role === 'chime')) { /* outside, what sings there has said the name */ P.set(z.pos[0], z.pos[1] + z.rad[1] * .8, z.pos[2]); project(P, A); if (A.z > 4 && A.x > 0 && A.x < W && A.y > (W < H ? 128 : 92)) { ctx.font = "12.5px Federo, 'Trebuchet MS', sans-serif"; const w = ctx.measureText(z.name).width / 2 + 10, x = clamp(A.x, w, W - w); label(z.name, x, clear(x - w + 10, A.y), z === G.rooms.here ? '#ffe2ad' : 'rgba(246,236,216,.72)', 12.5, 'center'); } } // rooms by name, once you have been there; never over the heading or off the edge
    const phase = dir.phase || 'chimes'; { const g = phase === 'chimes' && dir.focus && dir.objective?.pos; if (g && g.distanceTo(dir.focus.pos) > 14) mark('goal', g, 'Go here', '#ffe2ad', true); } if (L.gate && L.spec.gateBody !== 'none') mark('gate', L.gate.pos, phase === 'chimes' ? 'Gate, shut' : 'Gate', '#ffd591', phase !== 'chimes'); if (phase === 'gate' || phase === 'warden') mark('warden', L.warden.pos, G.wardens.name || 'Warden', '#ffae94', true); if (phase === 'fall' || phase === 'done') mark('exit', L.exit.pos, 'The way out', '#fff2d8', true);
    // the ship: a small dart that points where the nose points
    const p = G.player, s = cam.dist * .024; project(P.copy(p.pos).addScaledVector(p.fwd, s * 1.6), A); project(P.copy(p.pos).addScaledVector(p.fwd, -s).addScaledVector(p.right, s), B); project(P.copy(p.pos).addScaledVector(p.fwd, -s).addScaledVector(p.right, -s), C); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); project(P.copy(p.pos).addScaledVector(p.fwd, -s * .35), B); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath(); stroke('#fff', 1.6); ctx.fillStyle = '#ffb65c'; ctx.fill();
    project(P.copy(p.pos), A); const pr = (clock * .8) % 1; ctx.globalAlpha *= 1 - pr; ctx.beginPath(); ctx.arc(A.x, A.y, 12 + pr * 26, 0, 7); ctx.strokeStyle = '#ffd591'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  let drag = null, pinch = 0; const pts = new Map();
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = true; pinch = 0; }); const up = e => { pts.delete(e.pointerId); pinch = 0; drag = pts.size > 0; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 1) turn(dx * .006, dy * .006); else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; turn(dx * .003, dy * .003); } }); canvas.addEventListener('wheel', e => { e.preventDefault(); if (!G.input.locked) zoom(e.deltaY > 0 ? 1.14 : .88); }, { passive: false });
  const turn = (a, b) => { cam.yaw -= a; cam.pitch = clamp(cam.pitch + b, -1.35, 1.35); spin = 0; }, zoom = f => { cam.tDist = clamp(cam.tDist * f, 45, G.open?.on ? 820 : 460); };
  const api = { cam,
    get open() { return open; }, get amount() { return k; }, visited, get explored() { return known; },
    load(level) { n = level.size.map(s => Math.ceil(s / CELL)); seen = new Uint8Array(n[0] * n[1] * n[2]); tex?.dispose(); tex = new THREE.Data3DTexture(seen, ...n); tex.format = THREE.RedFormat; tex.type = THREE.UnsignedByteType; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true; mat.uniforms.tSeen.value = tex; mat.uniforms.uSeenN.value.set(...n); visited.clear(); known = 0; loaded = true; ray = 0; route = []; look(160); },
    reset() { api.toggle(false); k = 0; loaded = false; route = []; root.hidden = true; },
    toggle(on = !open) {
      if (on === open || on && (G.state !== 'play' || !loaded || G.demo)) return; open = cap.on = on; pressed = false; G.timeScale = on ? .15 : 1; if (on) { root.hidden = false; const f = G.player.fwd; cam.yaw = Math.atan2(-f.x, -f.z) + .35; cam.pitch = .6; cam.dist = 90; cam.tDist = innerWidth < innerHeight ? 300 : 225; cam.focus.copy(G.player.pos); spin = reducedMotion.matches ? 0 : 1; routeT = 0; text(title, G.level.name); third = -3; count(); const pad = G.input.device === 'pad', touch = G.input.touch.active; text(help, touch ? 'Drag to turn, pinch to come closer' : pad ? 'Right stick to turn, triggers to come closer' : `Move the mouse to turn, wheel to come closer, ${bound(G.save.settings, 'map')} to close`); }
      G.audio.play(on ? 'ui-pick' : 'ui-back'); G.events.emit('map', { open: on });
    },
    update(dt) {
      clock += dt; if (!loaded || !G.level) return; if (G.state === 'play') { if (G.input.pressed('map')) api.toggle(); if ((tick += dt) > .05) { tick = 0; look(3); const nd = G.level.nodeList.find(q => Math.hypot(q.pos[0] - G.player.pos.x, q.pos[1] - G.player.pos.y, q.pos[2] - G.player.pos.z) < q.r * .8 + 4); if (nd && !visited.has(nd.id)) { visited.add(nd.id); if (G.open?.on) look(25, true); /* you look round when you arrive */ } } } else if (open) api.toggle(false);
      const to = open ? 1 : 0; if (k === to && !open) return; k = clamp(k + (open ? dt * 3.2 : -dt * 5)); if (k <= 0) { root.hidden = true; return; } root.style.opacity = k;
      const I = G.input; turn2(cap.mx * .0032, cap.my * .0032); if (cap.wheel) zoom(cap.wheel > 0 ? 1.14 : .88); const kx = (cap.key('right') ? 1 : 0) - (cap.key('left') ? 1 : 0), ky = (cap.key('forward') ? 1 : 0) - (cap.key('back') ? 1 : 0); if (kx) turn(-kx * dt * 1.6, 0); if (ky) zoom(1 - ky * dt * 1.2);
      if (I.pad) { const a = I.pad.axes, z = v => Math.abs(v) < .16 ? 0 : v; turn2(z(a[2]) * dt * 2.4, z(a[3]) * dt * 2); const zz = (I.pad.buttons[6]?.value || 0) - (I.pad.buttons[7]?.value || 0) + z(a[1]); if (Math.abs(zz) > .1) zoom(1 + zz * dt * 1.4); if (open && I.pad.buttons[1]?.pressed) api.toggle(false); }
      cam.yaw += spin * dt * .10; cam.dist = damp(cam.dist, cam.tDist, 5, dt); cam.focus.lerp(P.copy(G.player.pos), 1 - Math.exp(-6 * dt)); const cp = Math.cos(cam.pitch), dx = Math.sin(cam.yaw) * cp, dy = Math.sin(cam.pitch), dz = Math.cos(cam.yaw) * cp; cam.pos.set(cam.focus.x + dx * cam.dist, cam.focus.y + dy * cam.dist, cam.focus.z + dz * cam.dist);
      const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw), ux = dy * rz, uy = dz * rx - dx * rz, uz = -dy * rx; cam.rot.set(rx, ux, dx, 0, uy, dy, rz, uz, dz);
      if ((routeT -= dt) <= 0) { routeT = 1.2; const o = G.director.objective?.pos; route = o ? G.world.route(G.player.pos, o) : []; if (open && third >= 0) count(); } if (open && third < 0) count(); inkIt();
    }
  };
  const turn2 = (a, b) => { if (Math.abs(a) + Math.abs(b) > 1e-5) turn(a, b); };
  // Under the open sky only what lies within 12 m of the ground counts, or a glance upward would light half the country, and only a third of the cells is asked at a time: there are a third of a million
  function count() { const land = !!G.open?.on, L = G.level, o = L.origin; let c = 0, all = 0; if (!land) third = 0; if (land) { if (third === -3) for (const i of [0, 1, 2]) lit[i] = free[i] = 0; const q3 = (third + 3) % 3; let a = 0, b = 0; for (let q = q3; q < n[2]; q += 3) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const s = G.world.sd((i + .5) * CELL + o[0], (j + .5) * CELL + o[1], (q + .5) * CELL + o[2]); if (s > 0 && s < 12) { a++; if (seen[i + n[0] * (j + n[1] * q)] > 60) b++; } } free[q3] = a; lit[q3] = b; third = third < 0 ? third + 1 : (third + 1) % 3; c = lit[0] + lit[1] + lit[2]; all = free[0] + free[1] + free[2]; }
    else for (let q = 0; q < n[2]; q++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) if (G.world.sd((i + .5) * CELL + o[0], (j + .5) * CELL + o[1], (q + .5) * CELL + o[2]) > 0) { all++; if (seen[i + n[0] * (j + n[1] * q)] > 60) c++; } known = all ? c / all : 0; text(info, (G.rooms.name ? G.rooms.name + '. ' : '') + Math.round(known * 100) + '% lit. ' + (G.director.objective?.text || '')); }
  return api;
}
