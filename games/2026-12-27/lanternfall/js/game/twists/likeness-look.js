// A part of likeness.js: what stands on the table and over it. The small hollow, the washes of colour that run down its rooms, table, paper sky, pins and the small ship.
// For the other parts, on L: rooms [{ id, node, pos, r, been }], roof (0 cut open .. 1 shut), turn (where the model is drawn while somebody goes in), pins (of light), cups (machines no comet may reach), lit(i), blow(p, k), hole(x, z).
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../../core/noise.js';
import { likenessOf, PAINT, cutOf } from '../../world/likeness-mesh.js'; import { toysOf } from '../../world/table-toys.js';
import { tableGeometry, tableMaterial, tableSolid, sheetGeometry, sheetMaterial, TOP } from './likeness-look-table.js'; import { createPins, createFew, PART } from './likeness-look-marks.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), B = V(), D = V(), Q0 = new THREE.Quaternion(), Q = new THREE.Quaternion(), GOLD = new THREE.Color(1, .66, .24), GLOWS = new THREE.Color(1, .70, .38), ROSE = new THREE.Color(1, .55, .85), SOFT = new THREE.Color(1, .72, .36), ROOMS = 12;
const modelMaterial = (gfx, u, roof) => gfx.gMaterial({
  name: roof ? 'likeness-roof' : 'likeness', side: THREE.DoubleSide, defines: { HAS_COLOR: 1, ...(roof && { ROOF: 1 }) }, uniforms: u, uniformsGLSL: 'uniform vec4 uRoom[12],uBlow[4]; uniform vec3 uPaint[12]; uniform vec3 uOpen;', attributes: 'in vec4 aCut;', varyings: 'vec4 vCut;', vertex: 'vCut=aCut;',
  surface: /* glsl */`float near=uOpen.y; if(vDepth<near&&h12(gl_FragCoord.xy+fract(uTime)*7.)>vDepth/near)discard; vec3 q=vObj; int R=clamp(int(vCut.y+.5),0,11); vec4 M=uRoom[R]; float over=q.y-vCut.x,lip=vCut.w;
#ifdef ROOF
if(over>uOpen.x*85.)discard;
#endif
float gone=0.; if(uOpen.z>0.){float n=vfbm(vPos*.16)*.75+.25*vnoise(vPos*.9);gone=n-uOpen.z*1.25+.12;if(gone<0.)discard;}
bool outer=!gl_FrontFacing; float grain=vfbm(q*vec3(.5,1.6,.5)),nv=sat(dot(s.normal,V));
if(lip>.2){ // the cut edge: two sheets with the wave of the filling between them
 float fl=.5+.5*sin((q.x+q.z)*2.4)*sin((q.x-q.z)*2.4); s.albedo=mix(vec3(.60,.47,.30),vec3(.93,.82,.62),sat(lip*1.2)*(.75+.25*fl)); s.rough=.8; s.emissive=vec3(1.,.44,.10)*(lip>.8?mix(1.9,3.6,smoothstep(12.,58.,vDepth)):.30*lip)*(1.-uOpen.x); // from the door it is a line of light, near by a lit edge
}else if(outer){ // bare card from outside: sheet upon sheet, each a little further in than the last
 float ly=fract(q.y/2.),k=smoothstep(.0,.16,ly)*smoothstep(1.,.90,ly); s.albedo=mix(vec3(.105,.058,.028),vec3(.335,.215,.110),k)*(.72+.5*grain); s.albedo*=.86+.28*vnoise(vec3(q.x*.5,floor(q.y/2.)*3.7,q.z*.5)); s.rough=.88; s.normal=normalize(s.normal+vec3(0.,(ly-.5)*.55*step(.01,k),0.)); s.emissive=s.albedo*.012;
}else{ float w=vCut.z+(vfbm(q*.21)-.5)*.42,paint=smoothstep(.46,.54,w); float drip=vnoise(vec3(q.x*.42,1.,q.z*.42))*9.+vnoise(vec3(q.x*1.3,4.,q.z*1.3))*3.,front=mix(M.x+3.,M.y-14.,M.z)+drip*(1.-M.z),wash=smoothstep(front-.4,front+.4,q.y); wash=M.z>=1.?1.:M.z<=0.?0.:wash; float wet=M.z<1.&&M.z>0.?smoothstep(front+5.,front,q.y)*wash:0.;
 vec3 bare=vec3(.36,.245,.132)*(.78+.42*grain),col=uPaint[R]; float str=vfbm(vec3(q.x*.9,q.y*.16,q.z*.9)); col*=.74+.52*str; float pool=smoothstep(.4,-.4,q.y-mix(M.y,M.x,.52)-drip*.45)*paint; /* nobody has been here yet: a little paint has run together on its floor */ vec3 c=mix(bare,col,max(paint*wash,pool*.85));
 float ln=q.y/4.,fr=fract(ln),flat_=smoothstep(.93,.99,abs(vNrm.y)); float groove=smoothstep(.16,.03,min(fr,1.-fr))*(1.-flat_),ledge=smoothstep(.10,.20,fr)*smoothstep(.42,.20,fr)*(1.-flat_);
 c*=1.-.62*groove; c+=c*ledge*.45; s.albedo=c; s.rough=mix(.82,.46,paint*wash*(.5+.5*wet)); s.normal=normalize(s.normal+vec3(0.,(ledge-groove)*.5,0.)); s.sss=.12; s.emissive=c*(.030+.030*paint*wash)+col*wet*.8; { float dp=sat((M.x-q.y)/max(M.x-M.y,1.)); s.emissive+=uPaint[R]*paint*mix(.16,.95,smoothstep(16.,60.,vDepth))*(.18+dp*dp)*(1.-uOpen.x); } // every small room keeps a little light of its own on its floor: from far off eleven lit bowls
 s.emissive+=mix(uPaint[R],vec3(1.,.30,.05),.7)*(M.w*.6+M.w*M.w*2.6)*sat(vCut.z+.25); // a comet has come down in here: the whole small room is a lamp for a moment
 for(int i=0;i<4;i++){vec4 b=uBlow[i];if(b.w<=0.)continue;float d=length(q-b.xyz)+(vnoise(q*.9)-.5)*3.;s.albedo*=1.-.8*smoothstep(9.,3.,d)*min(1.,b.w*4.);s.emissive+=vec3(1.,.55,.16)*smoothstep(9.*b.w+1.,0.,d)*b.w*b.w*14.;}
}
#ifdef ROOF
s.emissive+=vec3(1.,.72,.36)*smoothstep(3.2,.0,uOpen.x*85.-over)*step(uOpen.x,.99)*1.6;
#endif
if(gone>0.&&uOpen.z>0.)s.emissive+=vec3(1.,.70,.32)*smoothstep(.05,.0,gone)*1.2;` });
// the light of the lamp in the dust over the table
const coneMaterial = gfx => gfx.fxMaterial({ name: 'like-cone', uniforms: { uK: 1 }, uniformsGLSL: 'uniform float uK;', fragment: /* glsl */`float h=sat((vPos.y+59.)/84.),fr=abs(dot(vNrm,V)),f=pow(fr,1.7)+.55*smoothstep(.0,.16,fr)*smoothstep(.42,.14,fr); float n=.6+.55*vfbm(vec3(vPos.xz*.07,vPos.y*.03-uTime*.05)); c.rgb=vec3(1.,.64,.27)*.30*uK*f*n*(.03+.97*h*sqrt(h))*smoothstep(0.,.10,h)*soft(9.)*smoothstep(6.,34.,vDepth);` });
export function createLook(G, L) {
  const gfx = G.gfx; let level = null, on = false, S = null, token = 0, solid = null, turnT = 0; const trail = [], blows = Array.from({ length: 4 }, () => V()), heat = [0, 0, 0, 0]; let blowI = 0, burnI = 0;
  L.rooms = []; L.roof = 0; L.turn = null; L.pins = 3; L.cups = new Set(); L.pop = new Map(); L.goal = null; L.fold = 0; L.bells = [null, null, null];
  // a flash in a small room, and the mark it leaves. p in great metres
  L.blow = (p, k = 1) => { const i = blowI++ % 4; blows[i].copy(p); heat[i] = Math.min(1, k); if (S) S.u.uBlow.value[i].set(p.x, p.y, p.z, heat[i]); };
  // a dry mark on the wood of the table
  L.scorch = (x, z, r = 1.6) => { if (S) S.table.material.uniforms.uBurn.value[burnI++ % 6].set(x, z, r, 1); };
  L.hole = (x, z, r) => { if (S) S.sheet.material.uniforms.uHole.value.set(x, z, r, 1); };
  L.lit = (i, k = 1) => { const r = L.rooms[i]; if (r) r.flash = Math.max(r.flash, k * (G.save.settings.reducedFlash ? .5 : 1)); };
  const mesh = (g, m, scene = gfx.gScene) => { const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; o.userData.keep = true; scene.add(o); return o; };
  function make() {
    const u = { uRoom: { value: Array.from({ length: ROOMS }, () => new THREE.Vector4()) }, uBlow: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uPaint: { value: Array.from({ length: ROOMS }, () => V(.42, .31, .19)) }, uOpen: { value: V(0, 1.6, 0) } };
    const none = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['aCut', 4]]) none.setAttribute(k, new THREE.BufferAttribute(new Float32Array(3 * n), n)); // stands in until the small hollow is cut, so that the shaders are ready before the flight
    const low = gfx.quality === 'low', pins = createPins(gfx, low ? 24 : 48), few = createFew(gfx), cone = new THREE.CylinderGeometry(2.2, 31, 84, 40, 1, true).translate(0, -17, 0);
    S = { u, none, pins, few, body: mesh(none, modelMaterial(gfx, u, false)), roof: mesh(none, modelMaterial(gfx, u, true)), table: mesh(tableGeometry([]), tableMaterial(gfx)), sheet: mesh(sheetGeometry(), sheetMaterial(gfx)), cone: mesh(cone, coneMaterial(gfx), gfx.fScene), toys: null, geo: null }; S.cone.renderOrder = 4; S.roof.visible = false; gfx.gScene.add(pins.mesh, few.mesh);
  }
  function drop() {
    token++; if (!S) return; for (const o of [S.body, S.roof, S.table, S.sheet, S.cone, S.toys]) if (o) { o.removeFromParent(); o.material.dispose(); if (o !== S.body && o !== S.roof) o.geometry.dispose(); } S.none.dispose(); S.geo?.userData.roof.dispose(); S.geo?.dispose(); S.pins.mesh.removeFromParent(); S.few.mesh.removeFromParent(); S.pins.dispose(); S.few.dispose(); S = null; if (solid) { const i = G.colliders.indexOf(solid); if (i >= 0) G.colliders.splice(i, 1); solid = null; }
  }
  async function cut(l) {
    const mine = ++token, gone = () => mine !== token || G.level !== l, rest = () => new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(gone()); }; c.port2.postMessage(0); });
    const geo = await likenessOf(G.world.field, l, gfx.quality === 'low' ? 4 : 3, rest); if (!geo || gone() || !S) { geo?.userData.roof.dispose(); geo?.dispose(); return; }
    S.geo = geo; S.body.geometry = geo; S.roof.geometry = geo.userData.roof; const p = geo.attributes.position.array, c = geo.attributes.aCut.array, posts = [];
    for (const [i, r] of L.rooms.entries()) { let low = 1e9; for (let k = 0; k < p.length; k += 3) if (c[k / 3 * 4 + 1] === i && Math.abs(p[k] - r.node.pos[0]) < 5 && Math.abs(p[k + 2] - r.node.pos[2]) < 5) low = Math.min(low, p[k + 1]); if (low < 1e8) posts.push(L.toSmall(A.set(r.node.pos[0], low, r.node.pos[2]), B).toArray()); r.floor = low < 1e8 ? low : r.node.pos[1] - r.node.rad[1]; }
    const more = []; for (const e of l.edges) { const q = e.pts[e.pts.length >> 1]; if (e.kind === 'exit') continue; L.toSmall(A.set(q[0], q[1] - e.r * .72, q[2]), B); if (B.y - TOP > 3) more.push(B.toArray()); } const t = S.table.geometry; S.table.geometry = tableGeometry(posts.concat(more)); t.dispose();
  }
  const see = v => { if (!S) return; S.body.visible = S.table.visible = S.sheet.visible = S.cone.visible = v; if (S.toys) S.toys.visible = v; if (!v) S.pins.mesh.visible = S.few.mesh.visible = S.roof.visible = false; };
  // where a thing of the great hollow lies on the table, with the model turned or grown
  L.draw = (m, k, at) => { m.matrix.makeScale(k, k, k).setPosition(at); m.matrixWorld.copy(m.matrix); m.matrixWorldNeedsUpdate = false; };
  return {
    L, get parts() { return S; },
    load(l) {
      drop(); level = l; on = true; make(); trail.length = 0; L.roof = 0; L.turn = null; L.cups.clear(); L.pop.clear(); L.fold = 0; L.bells.fill(null); L.spark = V(); heat.fill(0);
      L.rooms = l.nodeList.map((n, i) => ({ i, id: n.id, node: n, pos: L.toSmall(A.set(...n.pos), V()), r: (n.rad[0] + n.rad[1] + n.rad[2]) / 3 * L.scale, cut: cutOf(n), floor: n.pos[1] - n.rad[1], been: false, wash: 0, flash: 0 })); L.rooms.forEach((r, i) => { const c = PAINT[r.id]; if (c && i < ROOMS) S.u.uPaint.value[i].set(...c); });
      L.draw(S.body, L.scale, L.pos); L.draw(S.roof, L.scale, L.pos); const toys = toysOf(l, L.toSmall); if (toys) { const mat = toys.userData.material || gfx.gMaterial({ name: 'like-toys', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, surface: 's.albedo=vCol*(.8+.4*vnoise(vPos*9.));s.rough=.6;s.emissive=vCol*.03;' }); S.toys = mesh(toys, mat); }
      solid = tableSolid; G.colliders.push(solid); see(true); return cut(l).catch(e => console.error('likeness', e));
    },
    update(dt) {
      if (!on || !S || G.level !== level) return; const P = G.player, kit = G.weapons.kit, u = S.u, near = P.pos.distanceTo(L.pos), here = near < 150; see(here || !!L.turn); L.toSmall(P.pos, L.spark); if (!here && !L.turn) { trail.length = 0; for (const r of L.rooms) if (r.been) r.wash = 1; return; }
      // ---- rooms take their colour
      for (const r of L.rooms) { if (r.i >= ROOMS) break; if (r.been && r.wash < 1) r.wash = Math.min(1, r.wash + dt / 1.3); r.flash = Math.max(0, r.flash - dt * 1.7); u.uRoom.value[r.i].set(r.cut, r.floor, r.wash, r.flash); }
      for (let i = 0; i < 4; i++) if (heat[i] > 0) { heat[i] = Math.max(.001, heat[i] - dt * .9); u.uBlow.value[i].w = Math.max(.12, heat[i]); }
      const burn = S.table.material.uniforms.uBurn.value; for (const b of burn) if (b.w > .02) b.w = Math.max(.02, b.w - dt * .8);
      if (near < 110 && !L.turn) gfx.addLight(A.set(3, -22, 5), GLOWS, 600, 46); u.uOpen.value.x = L.roof; S.roof.visible = L.roof > .001; const T = L.turn, k = T ? T.k : L.scale; L.draw(S.body, k, T ? T.at : L.pos); L.draw(S.roof, k, T ? T.at : L.pos); u.uOpen.value.y = T ? .25 : 1.6; u.uOpen.value.z = T?.gone || 0; const hid = !!T; if (S.toys) S.toys.visible = !hid; S.table.visible = S.sheet.visible = S.cone.visible = !hid; S.few.mesh.visible = !hid; if (hid) { S.pins.mesh.visible = false; return; }
      // ---- the shadow of something very large with a lamp
      A.copy(P.pos).sub(L.pos); const h = clamp((P.pos.y + 45) / 62), d = Math.hypot(A.x, A.z), m = d * 1.0 > 15 ? 15 / d : 1; D.set(0, 0, -1).applyQuaternion(P.quat); const f = Math.hypot(D.x, D.z) || 1, U = S.sheet.material.uniforms; U.uG.value.set(A.x * m, A.z * m, 1.55 - .45 * h, .45 + 2.6 * h * h); U.uFw.value.set(D.x / f, D.z / f, 0, damp(U.uFw.value.w, G.rooms?.here?.id === 'table' || near < 75 ? 1 : 0, 2, dt)); if (U.uHole.value.z > 0) U.uHole.value.w = Math.max(.10, U.uHole.value.w - dt * .12);
      // ---- the pins
      const far = 1 + .55 * clamp((near - 16) / 40), pins = S.pins; /* from the door they stand a little larger, or nobody would see them */ pins.begin(); const list = G.enemies.list; for (let i = 0; i < list.length && !pins.full; i++) { const e = list[i]; if (!e.alive || e.friend || e.ghost) continue; L.toSmall(e.pos, A); const big = Math.min(1.35, .75 + (e.radius || 1.5) * .12) * far; pins.put(A, big, e.awake ? 1 : 0, L.cups.has(e) ? 1 : 0); }
      for (const [p, t] of L.pop) { if (t > 1) { L.pop.delete(p); continue; } pins.put(p, 1.1 - t * t * .9, 0, 0, t); L.pop.set(p, t + dt * 2.2); } pins.end();
      // ---- the few
      const F = S.few, time = G.time, C = G.director.chimes || []; F.mesh.visible = true; for (let i = 0; i < 3; i++) { const c = C[i], own = L.bells[i]; if (!c) { F.hide(PART.bell + i); continue; } if (own) { F.put(PART.bell + i, own.pos, own.scale ?? 1.5, own.quat || Q0, own.color || SOFT, own.k ?? 3); continue; } const t = G.props.chimeTargets?.[i]; const sings = c.state === 'singing'; Q.setFromAxisAngle(B.set(0, 0, 1), sings ? Math.sin(time * 5 + i) * .16 : .0); F.put(PART.bell + i, L.toSmall(A.copy(t?.pos || c.pos), D), 1.5, Q, SOFT, sings ? 7 : 1.2); }
      const g = level.gate, open = ['gate', 'warden', 'fall'].includes(G.director.phase); L.fold = damp(L.fold, open ? 1 : 0, 1.5, dt); if (g) { Q.setFromUnitVectors(B.set(0, 0, 1), D.set(g.dir[0], g.dir[1], g.dir[2]).normalize()); F.fold(L.fold); F.put(PART.gate, L.toSmall(A.set(...g.pos), D), g.r * L.scale * .95, Q, SOFT, 1 + 2 * L.fold); } else F.hide(PART.gate);
      const goal = L.goal || G.director.objective?.pos; if (goal && G.director.phase !== 'done' && L.toSmall(goal, A).distanceTo(P.pos) > 7) { A.y += .55 + .22 * Math.sin(time * 2.6); Q.setFromAxisAngle(B.set(0, 1, 0), time * .8); F.put(PART.goal, A, 1.25, Q, GOLD, 2.6); } else F.hide(PART.goal);
      const most = L.most || 3; for (let i = 0; i < 4; i++) { if (i >= most) { F.hide(PART.light + i); continue; } const v = clamp(L.pins - i); A.set(-29.4, TOP, (i - (most - 1) / 2) * 5.2 + 3); F.put(PART.light + i, A, 1.5, Q0, GOLD, v >= 1 ? 6.5 : .15 + v * .8); if (v >= 1) { A.y += 3.65; kit.glow.put(kit.GLOW.soft, A, A, 2.2, GOLD, .55); gfx.addLight(A, GOLD, 10, 9); } }
      // ---- you
      const p = L.spark, held = L.holder ? ROSE : GOLD, beat = 1 + .10 * Math.sin(time * 6); const size = 1.3 * (1 + .9 * clamp((p.distanceTo(P.pos) - 12) / 34)); F.put(PART.ship, p, size, P.quat, held, 8 * beat); kit.glow.put(kit.GLOW.soft, p, p, 1.35 * size * beat, held, .8); const ping = time * .42 % 1; /* a quiet ring that says where you are */ kit.glow.put(kit.GLOW.ring, p, p, size * (1 + 2.2 * ping), held, 1.1 * (1 - ping) ** 2, ping); gfx.addLight(p, held, 26 * beat, 10); if ((turnT += dt) > .045) { turnT = 0; trail.unshift((trail.length > 14 ? trail.pop() : V()).copy(p)); }
      let len = 0; for (let i = 0; i < trail.length; i++) { const a = i ? trail[i - 1] : p, b = trail[i], l = a.distanceTo(b); if (l > 6) break; len += l; if (l > .02) kit.glow.put(kit.GLOW.wisp, b, a, .34 * (1 - len / 3.4), held, .9 * (1 - len / 3.2)); if (len > 3) break; }
    },
    reset() { on = false; level = null; drop(); L.rooms = []; L.turn = null; L.roof = 0; }
  };
}
