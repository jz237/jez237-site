// What a season lays on things that are not rock: cushions of snow, drifts of blossom, straw, heaps of leaves, on the crystals of a room and between them. The rock there is out of sight behind them, so without this a turning season would only change the air.
// One mesh for all four seasons and all rooms, kept over replays. It reads the same uniforms as season-growth.js, so it changes on the same front.
import * as THREE from '../../../vendor/three.module.min.js';
import { rng, clamp } from '../../core/noise.js';
import { inView } from '../../world/props-batch.js';
const MOST = 760, UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), O = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4();
// whose crystals: the landmark, and the name of the material they are made of
const ON = { hollowgem: /^lm-gem$/ };
// A cushion: high in the middle, thin at a hem that is never round
function cushion() { const p = [0, 1, 0], n = 14, R = [.30, .58, .82, 1], H = [.93, .74, .40, -.16], ix = []; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) / n * Math.PI * 2, w = 1 + (j / 3) * (.13 * Math.sin(a * 3 + 1) + .09 * Math.sin(a * 5 + 2)); p.push(Math.cos(a) * R[j] * w, H[j] + .05 * Math.sin(a * 4 + j * 2), Math.sin(a) * R[j] * w); } for (let i = 0; i < n; i++) { const k = (i + 1) % n; ix.push(0, 1 + k, 1 + i); for (let j = 0; j < 3; j++) { const a = 1 + j * n + i, b = 1 + j * n + k, c = a + n, d = b + n; j % 2 ? ix.push(a, d, c, a, b, d) : ix.push(a, b, c, b, d, c); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
export function createCover(G, U) {
  const gfx = G.gfx; let mesh = null, inst = null, zone = null, rad = 0; const E = {};
  function build() {
    const g = cushion(); inst = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); g.setAttribute('aG', inst);
    const mat = gfx.gMaterial({ name: 'year-cover', side: THREE.DoubleSide, attributes: 'in vec4 aG;', varyings: 'vec4 vG;', uniformsGLSL: 'uniform vec4 uRing[14]; uniform vec4 uTurn[14];', uniforms: { uRing: U.uRing, uTurn: U.uTurn },
      vertex: /* glsl */`int rm=int(aG.x+.5);vec4 ring=uRing[rm],tr=uTurn[rm];vec3 at=(M*vec4(0.,0.,0.,1.)).xyz;float on=smoothstep(0.,7.,ring.w-distance(at,ring.xyz)-(aG.y-.5)*5.);float k=on<.5?tr.x:tr.y,f=tr.x==tr.y?1.:abs(on*2.-1.);float th=k<.5?1.:k<1.5?.62:k<2.5?.50:.78;pos*=vec3(f*(k<.5?1.:.93),f*th,f*(k<.5?1.:.93));if(f<.02||k<0.)pos=vec3(0.);vG=vec4(k,aG.y,aG.z,length(position.xz));`,
      surface: /* glsl */`
int k=int(vG.x+.5);vec3 p=vPos,n=normalize(s.normal);float rim=vG.w,f=vnoise(p*2.1),g=vnoise(p*7.);
if(k==0){vec3 a=mix(vec3(.60,.70,.86),vec3(.92,.95,1.),sat(n.y*.7+f*.4));s.albedo=a;s.rough=.7;s.sss=.7;s.normal=normalize(n+(vec3(f,g,vnoise(p*7.+5.))-.5)*.28);vec3 gl=h33(floor(p*13.));s.emissive+=vec3(.7,.85,1.)*step(.982,gl.x)*pow(sat(dot(normalize(gl-.5),V)),8.)*1.2;}
else{if(rim>.62+.55*vnoise(p*1.7+3.)+.12*(g-.5))discard;
 vec3 w=abs(n);vec2 q=w.y>.55?p.xz:w.x>w.z?p.zy:p.xy;vec3 a=k==1?mix(vec3(.05,.13,.035),vec3(.15,.27,.08),g):k==2?mix(vec3(.20,.12,.04),vec3(.34,.23,.09),f):mix(vec3(.10,.045,.02),vec3(.20,.09,.035),f);float lift=0.;
 if(k==2){for(int i=0;i<4;i++){float an=float(i)*.83+.6*vnoise(vec3(q*.35,float(i)*7.));vec2 e=mat2(cos(an),sin(an),-sin(an),cos(an))*q*vec2(1.3,9.)+float(i)*5.3;vec2 c=floor(e);e=fract(e)-.5;float h=h12(c+float(i)*17.);float m=smoothstep(.34,.16,abs(e.y))*smoothstep(.5,.42,abs(e.x))*step(.35,h);a=mix(a,mix(vec3(.52,.34,.10),vec3(.92,.70,.28),h12(c+3.)),m);lift=max(lift,m*h);}}
 else for(int i=0;i<4;i++){float an=float(i)*1.9+.4;vec2 e=mat2(cos(an),sin(an),-sin(an),cos(an))*q*(k==1?2.5:1.5)*(1.+.15*float(i))+float(i)*7.7,c=floor(e);float h=h12(c+float(i)*11.);if(h>(k==1?.80:.90))continue;e=fract(e)-.5-(vec2(h12(c+2.),h12(c+5.))-.5)*.35;float an2=h*50.,r=length(e),t=atan(e.y,e.x)+an2;if(k==1){float pe=.21+.17*sqrt(abs(cos(t*2.5)));float m=smoothstep(pe,pe-.05,r);vec3 co=mix(vec3(.93,.52,.68),vec3(.97,.88,.92),h12(c+9.));co=mix(co,vec3(.96,.76,.22),smoothstep(.09,.05,r));a=mix(a,co*(.72+.9*r),m);lift=max(lift,m*h);}
  else{e=mat2(cos(an2),sin(an2),-sin(an2),cos(an2))*e;float y=e.y+.42,wd=sin(clamp(y/.84,0.,1.)*3.1416)*.26*(.75+.25*abs(sin(y*16.)));float m=smoothstep(wd,wd-.04,abs(e.x))*step(0.,y)*step(y,.84);vec3 co=mix(vec3(.55,.09,.03),vec3(.92,.47,.09),h12(c+9.));a=mix(a,co*(.72+.5*smoothstep(.0,.04,abs(e.x))),m);lift=max(lift,m*h);}}
 s.albedo=a*mix(.65,1.05,lift);s.rough=.75;s.sss=k==2?.4:.75;s.normal=normalize(n+(vec3(g,lift,vnoise(p*7.+5.))-.5)*.5);}` });
    mesh = new THREE.InstancedMesh(g, mat, MOST); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.count = 0; mesh.visible = false; mesh.userData.keep = true; gfx.gScene.add(mesh);
  }
  let n = 0; const lay = (at, i, sx, sy, sz) => { if (n >= MOST) return; mesh.setMatrixAt(n, M.compose(at, Q, S.set(sx, sy, sz))); inst.setXYZW(n, i, (n * .618) % 1, 0, 0); n++; };
  // rooms: those of the engine. Only what looks up is covered, and never the way through
  E.load = (level, rooms) => {
    E.clear(); for (const R of rooms) {
      const use = [R.z.landmark || []].flat().map(o => o.use).find(u => ON[u]); if (!use) continue; if (!mesh) build(); const c = R.z.pos, rd = R.z.rad, r = rng((level.seed ^ 0x77e1) >>> 0), found = []; gfx.gScene.traverse(o => { if (o.isInstancedMesh && o !== mesh && ON[use].test(o.material?.name || '')) found.push(o); });
      for (const o of found) { const N = o.instanceMatrix.count, W = o.matrixWorld; o.updateWorldMatrix(true, false); for (let i = 0; i < N; i++) {
        o.getMatrixAt(i, M); M.premultiply(W); P.setFromMatrixPosition(M); A.setFromMatrixColumn(M, 1); const l = A.length(), w = B.setFromMatrixColumn(M, 0).length(); if (!(l > .5)) continue; A.multiplyScalar(1 / l); if (Math.abs(P.x - c[0]) > rd[0] * 1.3 || Math.abs(P.y - c[1]) > rd[1] * 1.3 || Math.abs(P.z - c[2]) > rd[2] * 1.3) continue;
        // between them, on the floor of the room: the hollows are filled halfway up the points
        if (A.y > .42) { if (r() < .55) { O.copy(P).addScaledVector(A, l * (.26 + .12 * r())); X.set(r() - .5, 0, r() - .5); O.addScaledVector(X, w * 2.2); B.copy(UP).lerp(A, .45).normalize(); Q.setFromUnitVectors(UP, B); const s = 1.7 + r() * 1.5; lay(O, R.i, s * 1.15, .55 + .5 * r(), s); } }
        // on them, where one leans out so far that its side is a shelf
        else if (A.y > -.30 && r() < .62) { X.copy(UP).addScaledVector(A, -A.y).normalize(); O.copy(P).addScaledVector(A, l * .52).addScaledVector(X, w * .78); Z.crossVectors(A, X); M.makeBasis(A, X, Z); Q.setFromRotationMatrix(M); lay(O, R.i, l * .33, .26 + .22 * r(), w * .86); }
      } } zone = R.z; rad = Math.max(...rd) * 1.2;
    }
    if (mesh) { mesh.count = n; mesh.instanceMatrix.needsUpdate = inst.needsUpdate = true; if (n) mesh.computeBoundingSphere(); mesh.visible = false; } return n;
  };
  E.draw = eye => { if (!mesh || !n) return; P.set(...zone.pos); mesh.visible = P.distanceTo(eye) < rad + 70 && inView(P, rad); };
  E.clear = () => { n = 0; zone = null; if (mesh) { mesh.count = 0; mesh.visible = false; } };
  Object.defineProperty(E, 'n', { get: () => n }); return E;
}
