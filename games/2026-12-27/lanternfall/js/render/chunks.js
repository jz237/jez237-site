// Solid bits flung about by blasts: rock that tumbles, bounces and settles, and splinters of clear glass that bend the view behind them.
import * as THREE from '../../vendor/three.module.min.js';
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), N = new THREE.Vector3();
const rnd = Math.random;
class Chunks {
  constructor(mesh, max, o) { this.mesh = mesh; this.max = max; this.o = o; this.n = 0; this.f = new Float32Array(max * 16); this.col = new Float32Array(max * 4); this.warm = 0; const a = this.attr = new THREE.InstancedBufferAttribute(this.col, 4); a.setUsage(THREE.DynamicDrawUsage); mesh.geometry.setAttribute('aCol', a); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; }
  // f: 0-2 position, 3-5 velocity, 6-9 rotation, 10-12 spin axis * rate, 13 size, 14 life left, 15 resting
  add(x, y, z, vx, vy, vz, size, life, r, g, b, a) { let i = this.n; if (i >= this.max) { i = 0; for (let k = 1; k < this.max; k++) if (this.f[k * 16 + 14] < this.f[i * 16 + 14]) i = k; } else this.n++; const f = this.f, o = i * 16, w = 14; f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = vx; f[o + 4] = vy; f[o + 5] = vz; Q.set(rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5).normalize(); f[o + 6] = Q.x; f[o + 7] = Q.y; f[o + 8] = Q.z; f[o + 9] = Q.w; f[o + 10] = (rnd() - .5) * w; f[o + 11] = (rnd() - .5) * w; f[o + 12] = (rnd() - .5) * w; f[o + 13] = size; f[o + 14] = life; f[o + 15] = 0; const c = i * 4; this.col[c] = r; this.col[c + 1] = g; this.col[c + 2] = b; this.col[c + 3] = a; this.attr.needsUpdate = true; }
  update(dt, world, liquid, splash) {
    const f = this.f, o = this.o; if (dt > 0) for (let i = 0; i < this.n; i++) {
      const k = i * 16; f[k + 14] -= dt; if (f[k + 14] <= 0) { this.n--; const l = this.n * 16; if (l !== k) { f.copyWithin(k, l, l + 16); this.col.copyWithin(i * 4, this.n * 4, this.n * 4 + 4); } this.attr.needsUpdate = true; i--; continue; }
      if (f[k + 15] > .4) { if (!(rnd() < .03 && world.sd(f[k], f[k + 1], f[k + 2]) > f[k + 13] * 1.6)) continue; f[k + 15] = 0; } // the floor under it was blown away
      const y0 = f[k + 1], wet = liquid && y0 < liquid.y; f[k + 4] -= (wet ? 5 : o.gravity) * dt; const dr = Math.exp(-(wet ? 2.8 : o.drag) * dt); f[k + 3] *= dr; f[k + 4] *= dr; f[k + 5] *= dr; f[k] += f[k + 3] * dt; f[k + 1] += f[k + 4] * dt; f[k + 2] += f[k + 5] * dt;
      if (liquid && y0 >= liquid.y && f[k + 1] < liquid.y) { splash(f[k], liquid.y, f[k + 2], f[k + 13]); if (liquid.kind === 'melt') { f[k + 14] = 0; continue; } }
      const w = Math.hypot(f[k + 10], f[k + 11], f[k + 12]); if (w > .01) { Q.set(f[k + 6], f[k + 7], f[k + 8], f[k + 9]); const a = w * dt * .5, s = Math.sin(a) / w, bx = f[k + 10] * s, by = f[k + 11] * s, bz = f[k + 12] * s, bw = Math.cos(a), ax = Q.x, ay = Q.y, az = Q.z, aw = Q.w; Q.set(bw * ax + bx * aw + by * az - bz * ay, bw * ay - bx * az + by * aw + bz * ax, bw * az + bx * ay - by * ax + bz * aw, bw * aw - bx * ax - by * ay - bz * az).normalize(); f[k + 6] = Q.x; f[k + 7] = Q.y; f[k + 8] = Q.z; f[k + 9] = Q.w; }
      const r = f[k + 13] * .55, d = world.sd(f[k], f[k + 1], f[k + 2]); if (d < r) {
        P.set(f[k], f[k + 1], f[k + 2]); world.normal(P, N); const push = Math.min(r - d, 1.5); f[k] += N.x * push; f[k + 1] += N.y * push; f[k + 2] += N.z * push; const v = f[k + 3] * N.x + f[k + 4] * N.y + f[k + 5] * N.z;
        if (v < 0) { const b = o.bounce * (.7 + .6 * rnd()), g = o.grip; f[k + 3] = (f[k + 3] - N.x * v) * g - N.x * v * b; f[k + 4] = (f[k + 4] - N.y * v) * g - N.y * v * b; f[k + 5] = (f[k + 5] - N.z * v) * g - N.z * v * b; const sp = Math.min(16, -v * .8 + 1); f[k + 10] = f[k + 10] * .4 + (rnd() - .5) * sp; f[k + 11] = f[k + 11] * .4 + (rnd() - .5) * sp; f[k + 12] = f[k + 12] * .4 + (rnd() - .5) * sp; if (-v > 7 && o.hit) o.hit(P, N, f[k + 13], -v); }
        if (N.y > .35 && Math.hypot(f[k + 3], f[k + 4], f[k + 5]) < 1.6) { f[k + 15] += dt; f[k + 3] = f[k + 5] = 0; f[k + 10] *= .6; f[k + 11] *= .6; f[k + 12] *= .6; } } else f[k + 15] = 0;
    }
    const m = this.mesh; for (let i = 0; i < this.n; i++) { const k = i * 16; P.set(f[k], f[k + 1], f[k + 2]); Q.set(f[k + 6], f[k + 7], f[k + 8], f[k + 9]); const s = f[k + 13] * Math.min(1, f[k + 14] * 1.4), j = i % 5; S.set(s * o.shape[j][0], s * o.shape[j][1], s * o.shape[j][2]); m.setMatrixAt(i, M.compose(P, Q, S)); }
    if (this.n) m.instanceMatrix.needsUpdate = true; const w = this.warm > 0; if (w) { this.warm--; if (!this.n) m.setMatrixAt(0, M.makeScale(0, 0, 0)); } m.count = w ? Math.max(1, this.n) : this.n; m.visible = w || this.n > 0;
  }
  clear() { this.n = 0; this.mesh.count = 0; this.mesh.visible = false; }
}
export function rockChunks(gfx, max, hit) {
  let g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.sin(v.x * 3.1 + 1) * Math.cos(v.y * 2.7 + 2) + Math.sin(v.z * 4.3 + v.x * 2); v.multiplyScalar(.82 + a * .16); // cut a few flat faces, as split stone has
    for (const [x, y, z, d] of [[.8, .5, .33, .62], [-.6, .3, .74, .66], [.1, -.95, .3, .55], [-.35, .75, -.56, .7], [.55, -.2, -.81, .6]]) { const h = v.x * x + v.y * y + v.z * z - d; if (h > 0) v.addScaledVector(N.set(x, y, z), -h); } p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  const mat = gfx.gMaterial({ name: 'fx-debris', attributes: 'in vec4 aCol;', varyings: 'vec4 vHot;', vertex: 'vHot=vec4(aCol.rgb,aCol.w);', uniforms: { uRock: new THREE.Color(.2, .2, .2), uCutC: new THREE.Color(.4, .4, .4) }, uniformsGLSL: 'uniform vec3 uRock,uCutC;', surface: /* glsl */`
float n=vnoise(vObj*3.1+vSeed*40.),n2=vnoise(vObj*13.+vSeed*17.);float cut=smoothstep(.5,.62,vnoise(vObj*1.3+vSeed*90.));s.albedo=mix(uRock,uCutC*.8,cut)*(.45+.8*n)*(.7+.5*n2);s.rough=mix(.85,.45,cut);s.normal=normalize(s.normal+(vec3(n,n2,vnoise(vObj*7.+3.))-.5)*.5);
float age=uTime-vHot.w,h=exp(-age*1.1)*(.25+1.3*n2*n2)*(1.15-n);s.emissive=pow(max(vHot.rgb,0.),vec3(1.+age*.7))*h*h*6.;` });
  const m = new THREE.InstancedMesh(g, mat, max); gfx.gScene.add(m); return new Chunks(m, max, { gravity: 15, drag: .12, bounce: .36, grip: .72, hit, shape: [[1, .8, .9], [1.25, .6, .8], [.8, 1.1, .7], [1, .5, 1.2], [.9, .9, .9]] });
}
export function glassChunks(gfx, max) {
  const v = [[0, 1.5, 0], [.34, .1, .08], [-.12, -.05, .30], [-.26, .22, -.16], [.10, -1.1, -.04]], f = [[0, 2, 1], [0, 3, 2], [0, 1, 3], [4, 1, 2], [4, 2, 3], [4, 3, 1]], a = []; for (const t of f) for (const i of t) a.push(...v[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3)); g.computeVertexNormals();
  const mat = gfx.fxMaterial({ name: 'fx-glass', attributes: 'in vec4 aCol;', varyings: 'vec4 vG;', vertex: 'vG=aCol;', uniforms: { uLampDir: gfx.U.uLampDir, uLampCol: gfx.U.uLampCol, uLampPos: gfx.U.uLampPos, uLiquid: gfx.U.uLiquid }, uniformsGLSL: 'uniform vec4 uLampDir,uLampPos,uLiquid; uniform vec3 uLampCol; uniform float uFogD;', side: THREE.DoubleSide, depthWrite: true, fragment: /* glsl */`
vec3 N=normalize(vNrm);if(dot(N,V)<0.)N=-N;float age=uTime-vG.w,nv=sat(dot(N,V)),F=.06+.94*pow(1.-nv,4.);vec2 o=(viewMatrix*vec4(N,0.)).xy*.055/(1.+vDepth*.04);vec3 hue=vG.rgb/(max(vG.r,max(vG.g,vG.b))+1e-4);
vec3 bg=vec3(sceneAt(suv-o*.85).r,sceneAt(suv-o).g,sceneAt(suv-o*1.18).b);vec3 R=reflect(-V,N);vec3 sky=giAt(vPos+R*7.);vec3 L=normalize(uLampPos.xyz-vPos);float sp=pow(sat(dot(R,L)),90.);
float fl=pow(sat(dot(R,normalize(vec3(.5,.7,.3)))),40.)+pow(sat(dot(R,normalize(vec3(-.6,-.2,.7)))),40.)+pow(sat(dot(R,normalize(vec3(.1,-.6,-.8)))),40.);
c.rgb=bg*mix(vec3(1.),hue,.45)*.95*(1.-F)+sky*F*2.2+uLampCol*sp*.016/(1.+vDepth*.02)+vG.rgb*(fl*3.5+F*.5)*(.12+exp(-age*1.6))+hue*.02;c.a=.92;c*=exp(-vDepth*(uFogD*1.2+(uLiquid.z>.5&&uLiquid.z<1.5&&uEye.y<uLiquid.x?.05:0.))); // murk hides glass too` });
  const m = new THREE.InstancedMesh(g, mat, max); m.renderOrder = 3; gfx.fScene.add(m); return new Chunks(m, max, { gravity: 13, drag: .35, bounce: .42, grip: .8, shape: [[1, 1, 1], [1.5, .7, 1], [.8, 1.4, .8], [1.8, .5, 1.6], [1, .85, 1.3]] });
}
