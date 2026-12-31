// The edge of the caught cloud's shadow, where it walks over the wood: a bright line, as the edge of light is when one watches it move. It is asked of the picture's own depth and of the same curve that shades it (cloudK in render/outdoors.js, cloudAt in game/open.js), so it lies on the edge exactly, and it only strengthens light that is there. One draw. The thread is here too: a real cord, since a line of light is nothing against an evening sky.
import * as THREE from '../../../vendor/three.module.min.js';
const HEAD = `float edgeR(vec3 p){float y=uCl.w-p.y;if(y<0.)return 9.;vec2 d=p.xz+uSun3.xz/max(uSun3.y,.07)*y-uCl.xy,e=d/uClR.xy;float r=dot(e,e);return r*(1.+.16*sin(d.x*.13)*sin(d.y*.15)+.09*sin(d.x*.31-d.y*.22));}`;
const FRAG = `float t=sceneDist(suv); if(t>420.)discard; vec3 p=uEye-V*t; float r=edgeR(p); if(r>2.2)discard; float s=edgeR(p+vec3(.6,0.,0.))-r,q=edgeR(p+vec3(0.,0.,.6))-r,g=max(length(vec2(s,q))/.6,.004); float m=(r-1.02)/g,w=.45+t*.004; // metres from the edge, over the ground
float l=exp(-m*m/(w*w))+.30*exp(-abs(m)*.45)*step(0.,m); if(l<.01)discard; float fl=.75+.25*sin(m*1.3+vnoise(vec3(p.xz*.35,uTime*.6))*6.); vec3 b=sceneAt(suv); c=vec4((b*2.4+vec3(1.,.62,.24)*dot(b,vec3(.4)))*l*fl*uClR.z,0.);`;
let kit = null;
export function edgeLine(G) {
  const gfx = G.gfx;
  if (!kit) { const u = { uCl: { value: new THREE.Vector4() }, uClR: { value: new THREE.Vector4(38, 34, 0, 0) }, uSun3: { value: new THREE.Vector3(0, 1, 0) } }, m = new THREE.Mesh(new THREE.BoxGeometry(190, 130, 190), gfx.fxMaterial({ name: 'cloud-edge', side: THREE.BackSide, depthTest: false, uniforms: u, uniformsGLSL: 'uniform vec4 uCl,uClR; uniform vec3 uSun3;', head: HEAD, fragment: FRAG })); m.name = 'edge of the shadow'; m.renderOrder = -2; kit = { mesh: m, u }; }
  const { mesh, u } = kit; gfx.fScene.add(mesh); mesh.visible = true; let k = 0;
  return {
    set(cl, want, dt) { k += (want - k) * Math.min(1, dt * 3); u.uClR.value.set(cl.rx, cl.rz, k, 0); u.uCl.value.set(cl.x, cl.z, 0, cl.y); const s = G.open.sun, h = cl.y - 12, y = Math.max(s.y, .07); u.uSun3.value.copy(s); mesh.position.set(cl.x - s.x / y * h, 0, cl.z - s.z / y * h); mesh.visible = k > .02; },
    dispose() { mesh.removeFromParent(); }
  };
}

// ---- the thread: a spun cord from the belly of the cloud down to a loop that somebody threw over a peg. One draw
const CORD = `float t=aT.x;vec3 q;if(aT.y<.5){vec3 d=uB.xyz-uA.xyz;q=uA.xyz+d*t-vec3(0.,uA.w*4.*t*(1.-t),0.)+uWay.xyz*sin(t*3.14159)*sin(uTime*(6.+14.*uB.w)+t*9.)*.35*uB.w;
 vec3 T=normalize(d-vec3(0.,uA.w*4.*(1.-2.*t),0.)),u=normalize(cross(T,vec3(.13,.2,.97))),v=cross(T,u);float ds=distance(q,uEye),r=min(max(.17+.12*exp(-t*60.),ds*.0019),.012*ds+.012);nrm=u*cos(aT.z)+v*sin(aT.z);pos=q+nrm*r;vK=vec4(t*length(d),aT.z,0.,r);}
else{vec3 N=normalize(uN.xyz),u=normalize(cross(N,vec3(.05,1.,.03))),v=cross(u,N);float a=t*6.28318;vec3 o=u*cos(a)*.86+v*sin(a),C=uB.xyz-v*uN.w;float ds=distance(C,uEye),r=max(.20,ds*.0024);nrm=normalize(o)*cos(aT.z)+N*sin(aT.z);pos=C+o*uN.w+nrm*r;vK=vec4(t*uN.w*6.28318,aT.z,1.,r);}`;
let rope = null;
export function cord(G) {
  const gfx = G.gfx; if (!rope) {
    const p = [], ix = [], add = (n, m, part) => { const o = p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) p.push(i / n, part, j / m * 6.28318); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } }; add(44, 6, 0); add(40, 6, 1);
    const g = new THREE.BufferGeometry(), v = () => ({ value: new THREE.Vector4() }), u = { uA: v(), uB: v(), uN: v(), uWay: v() }; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(ix);
    rope = { u, mesh: new THREE.Mesh(g, gfx.gMaterial({ name: 'cloud-cord', side: THREE.DoubleSide, uniforms: u, uniformsGLSL: 'uniform vec4 uA,uB,uN,uWay;', varyings: 'vec4 vK', vertex: 'vec3 aT=position;' + CORD, surface: 'float w=.5+.5*sin(vK.x*16.+vK.y*1.),f=1.-smoothstep(40.,110.,vDepth);s.albedo=mix(vec3(.62,.44,.24),vec3(.92,.80,.60),mix(.5,w,f));s.rough=.62;s.sss=.6;s.normal=normalize(s.normal+vec3(0.,(w-.5)*.7*f,0.));s.emissive+=vec3(1.,.56,.20)*(uWay.w*(.55+1.1*vK.z)*(.55+.45*w)+vK.z*.10);' })) }; rope.mesh.frustumCulled = false; rope.mesh.matrixAutoUpdate = false; rope.mesh.name = 'thread of the cloud';
  }
  const { mesh, u } = rope; gfx.gScene.add(mesh); mesh.visible = false;
  return {
    // from a to b, sag metres deep, hum: how hard it is pulled 0..1, loop: how wide its loop is and where that looks, glow
    set(a, b, sag, hum, n, loop, glow, side) { mesh.visible = true; u.uA.value.set(a.x, a.y, a.z, sag); u.uB.value.set(b.x, b.y, b.z, hum); u.uN.value.set(n.x, n.y, n.z, loop); u.uWay.value.set(side.x, side.y, side.z, glow); },
    hide() { mesh.visible = false; }, dispose() { mesh.removeFromParent(); }
  };
}
