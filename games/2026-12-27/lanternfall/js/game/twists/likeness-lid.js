// A part of likeness.js: the way home. The hollow is being put away: behind you comes a straight wall of dark, and in it one yellow slit, the last of the daylight under a lid that is coming down. Clock, harm and falling stone are the ordinary ones of the fall.
// The great lid over the first room belongs to that room (world/landmarks/table-near-lid.js).
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp } from '../../core/noise.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), B = V(), F = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), ONE = V(1, 1, 1), UP = V(0, 1, 0), DAY = new THREE.Color(1, .74, .26), ROWS = 5, ROUND = 9;
// one draw: the wall (uv.x < 0) and in front of it rows of card that stood along the passage and fold flat against it
function geometry() {
  const P = [], N = [], U = [], C = [], I = []; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x * 30, y * 30, 0); N.push(0, 0, 1); U.push(-1, 0); C.push(0, 0, 0); } I.push(0, 1, 2, 0, 2, 3);
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < ROUND; i++) { const b = P.length / 3; for (const [x, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { P.push(x, y, 0); N.push(0, 0, 1); U.push(x + .5, y); C.push(r, i, ((r * 7 + i * 13) % 11) / 11); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const material = gfx => gfx.fxMaterial({
  name: 'like-lid', defines: { HAS_COLOR: 1 }, uniforms: { uSlit: new THREE.Vector4(6, 0, 11, 1), uGone: 0 }, uniformsGLSL: 'uniform vec4 uSlit; uniform float uGone;', varyings: 'vec3 vF;',
  vertex: /* glsl */`vF=vec3(0.); if(uv.x>=0.){ float R=uSlit.z,z=mod(color.x*4.4-uGone,22.),k=1.-smoothstep(1.,11.,z),a=(color.y+.5*mod(color.x,2.))*6.2831853/9.,len=R*(.62+.35*color.z),w=R*.80; float an=k*1.5708; vec3 rad=vec3(cos(a),sin(a),0.),tan_=vec3(-sin(a),cos(a),0.); vec3 up=rad*-sin(an)+vec3(0.,0.,cos(an)); pos=rad*R*1.02+vec3(0.,0.,z*.98+.25)+tan_*position.x*w*(1.-.35*k*position.y)+up*position.y*len; nrm=normalize(cross(tan_,up)); vF=vec3(k,z,1.); }`,
  fragment: /* glsl */`float gap=uSlit.x*.5,k=uSlit.w; vec3 day=vec3(1.,.70,.20);
if(vUv.x<0.){ vec2 p=vObj.xy; float e=1.-smoothstep(20.,30.,max(abs(p.x),abs(p.y))+3.*(vfbm(vec3(p*.12,uTime*.15))-.5)); float y=p.y+uSlit.y+.25*sin(p.x*.23)+.35*(vnoise(vec3(p.x*.8,3.,0.))-.5),d=abs(y)-gap; float in_=smoothstep(.18,-.12,d); float ends=smoothstep(27.,15.,abs(p.x));
 float glow=exp(-max(d,0.)*.55)*.55+exp(-max(d,0.)*3.)*1.2; vec3 c0=day*(in_*(9.+2.*sin(uTime*3.+p.x*.3))+glow*(.7+.3*vnoise(vec3(p.x*.6,y*.2,uTime*.5))))*ends; float ply=smoothstep(.10,.0,abs(fract(p.y*.25)-.5))*.016; c.rgb=c0*k+vec3(.9,.6,.3)*ply*e; c.a=e*soft(7.); c.rgb*=e*mix(.4,1.,soft(3.)); }
else{ float f=vF.x; vec3 n=normalize(vNrm); float lit=.10+.75*abs(dot(n,V))*.35; float ed=smoothstep(.035,.0,min(min(vUv.x,1.-vUv.x)*1.0,min(vUv.y,1.-vUv.y))); float fl=.86+.14*sin(vUv.x*70.); vec3 card=vec3(.42,.30,.17)*fl; float show=smoothstep(22.,18.,vF.y); vec3 col=card*(giAt(vPos)*1.2+day*(.10+.62*(1.-f)*exp(-vF.y*.10))*k)*(1.-.75*f)+day*ed*.5*(1.-f)*k; c=vec4(col*show,show); }` });
export function createLid(G, L) {
  const gfx = G.gfx; let level = null, mesh = null, on = false, t = 0, loop = null, out = false, was = 0, gone = 0, R = 11, far = 0; const at = V(), dir = V(0, 0, 1);
  const quietly = () => { loop?.stop?.(.5); loop = null; if (mesh) mesh.visible = false; on = false; };
  G.events.on('fall-start', () => { if (!level || G.level !== level || level.spec.home !== 'lid') return; on = true; t = 0; out = false; was = G.director.tide; gone = 0; G.director.tideShown = false; G.audio.play('string-cut', { gain: .9, rate: .55 }); G.audio.play('lid-shut', { gain: .35, rate: 1.5 }); });
  return {
    get on() { return on; }, at,
    load(l) { level = l; quietly(); out = false; if (l.spec.home !== 'lid') return; mesh = new THREE.Mesh(geometry(), material(gfx)); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.userData.keep = true; mesh.visible = false; mesh.renderOrder = 2; gfx.fScene.add(mesh); },
    update(dt) {
      if (!on || !level || G.level !== level) return; const D = G.director, P = G.player; t += dt;
      if (D.phase === 'done') { if (!out) { out = true; G.audio.play('lid-shut', { gain: 1.1 }); if (!G.demo) G.events.emit('toast', { text: 'The lid is shut', sub: 'You are on the outside.', tone: 'good', time: 5 }); P.shake?.(gfx && !G.save.settings.reducedFlash ? .5 : .2); quietly(); } return; }
      if (D.phase !== 'fall') { quietly(); return; } D.tideShown = false; const s = D.tide, k = clamp(1 - D.fallTime / Math.max(1, D.fallMax)); far = D.fallAlong(P.pos) - s; const show = s > -46;
      if (Math.abs(s - was) <= 20) gone += Math.max(0, s - was); was = s; mesh.visible = show && far < 190; if (show) {
        D.fallAt(Math.max(0, s), at); D.fallAt(Math.max(0, s) + 9, B); F.subVectors(B, at); if (F.lengthSq() > .5) { F.normalize(); dir.lerp(F, 1 - Math.exp(-3 * dt)).normalize(); } R = damp(R, clamp(G.world.sd(at.x, at.y, at.z) * 1.05, 8, 26), 3, dt);
        A.set(0, 0, 0); M.lookAt(dir, A, Math.abs(dir.y) > .95 ? F.set(1, 0, 0) : UP); Q.setFromRotationMatrix(M); mesh.matrix.compose(at, Q, ONE); mesh.matrixWorld.copy(mesh.matrix); const u = mesh.material.uniforms, gap = Math.max(.22, 7.5 * Math.pow(1 - k, 1.35)); u.uSlit.value.set(gap, -.8 + Math.sin(t * .7) * .3, R, .75 + .25 * clamp((60 - far) / 60)); u.uGone.value = gone;
        // the daylight in the slit runs ahead over the walls
        if (far < 170) { A.copy(at).addScaledVector(dir, 4); gfx.addLight(A, DAY, 260 + 90 * gap, 58, true); A.addScaledVector(dir, 16); gfx.addLight(A, DAY, 60 + 22 * gap, 34); }
        if (Math.random() < dt * 9 && far < 120) { const a = Math.random() * 6.28; A.set(Math.cos(a), Math.sin(a), 0).applyQuaternion(Q).multiplyScalar(R * .9).add(at).addScaledVector(dir, 5 + Math.random() * 8); G.fx.dust?.(A, F.copy(dir), 1.4, .7, 1); }
      }
      if (far < 95 && show) { loop ||= G.audio.loop('lid-close', { pos: at, gain: 1 }); loop?.set?.({ pos: at, gain: clamp(1.25 - far / 90), rate: .9 + .25 * k }); } else if (loop) { loop.stop?.(.6); loop = null; }
    },
    reset() { level = null; quietly(); if (mesh) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); mesh = null; } }
  };
}
