// A bounded surface memory. Each impression carries its own tangent frame,
// birth time, dose and porosity. The contact, rather than a screen image,
// stays on the stone when seen through a gate, a reflection or upside down.
import * as T from 'three';
import { V, clamp, mix, seed } from './math.js';
import { silverSampler } from './silver.js';
import { track, plumbAt, shoe, inclined, put, finish } from './course.js';
import { floorAt } from './walk.js';
import { gravityAt, turnPoint } from './nave.js';
const vertexShader = /* glsl */ `
attribute vec4 aPrint;
varying vec2 vUV;
varying vec3 vP,vN,vX;
varying vec4 vInk;
void main(){
 vec4 v=instanceMatrix*vec4(position,1.);
 vP=v.xyz;vUV=uv*2.-1.;vN=normalize(instanceMatrix[2].xyz);
 vX=normalize(instanceMatrix[0].xyz);vInk=aPrint;
 gl_Position=projectionMatrix*viewMatrix*v;
}`;
const fragmentShader = /* glsl */ `
uniform float uMoistTime,uHasEnv;
uniform samplerCube uEnv,uLive;
uniform sampler2D uGrit,uStrata,uMirror;
uniform mat4 uMirrorVP;
${silverSampler}
uniform vec4 uProbe;
uniform float uHasMirror;
uniform vec3 uSun;
uniform vec4 uCut,uCut2;
varying vec2 vUV;
varying vec3 vP,vN,vX;
varying vec4 vInk;
float oval(vec2 q,vec2 c,vec2 r){return length((q-c)/r)-1.;}
void main(){
 if(dot(uCut,vec4(vP,1.))<-.0001||dot(uCut2,vec4(vP,1.))<-.0001)discard;
 float age=uMoistTime-vInk.x;
 float t=age/vInk.y;
 if(t>=1.||t<0.)discard;
 vec2 p=vUV;
 vec2 st=vec2(vP.x+vP.y*.564,vP.z+vP.y*.891);
 vec3 grit=texture2D(uGrit,st*2.93).rgb;
 vec3 cell=texture2D(uStrata,st*1.61).rgb;
 float seed=cell.b*.48+grit.g*.52;
 float ink=abs(vInk.w);
 float cap=0.,shape,pressure=1.;
 bool sole=abs(vInk.z)>.5;
 if(vInk.z<-.15&&!sole){
   float distance=p.y;
   float furrow=.011*sin(distance*59.)+.053*sin(distance*8.17)+.026*cos(distance*19.74);
   float deficit=smoothstep(4.,22.,distance);
   float w=.461+.061*sin(distance*3.14)+.033*sin(distance*24.141)+.036*sin(distance*11.2);
   float bleed=.13*deficit*(1.+sin(distance*18.8+cell.r)+.59*cos(distance*46.2));
   shape=abs(p.x+furrow)-w+bleed;
   cap=.86+.123*sin(distance*5.3);
 }else if(sole){
   p.x*=sign(vInk.z);
   p.x+=.112*p.y+.109*sin(p.y*3.);
   float front=oval(p,vec2(-.019,.368),vec2(.765,.493));
   float heel=oval(p,vec2(.068,-.565),vec2(.576,.291));
   float bridge=oval(p,vec2(.317,-.181),vec2(.274,.374));
   shape=min(min(front,heel),bridge);
   // The sole is printed by pressure, with unloaded gaps in the waist.
   float band=sin(53.*p.y+4.7*abs(p.x)+.381*cell.g);
   float w=min(.76,fwidth(band)*.65);
   float grooves=smoothstep(.56-w,.76+w,band)*(1.-smoothstep(.25,.76,w));
   float outside=length((p-vec2(-.38,.29))*vec2(1.9,1.27));
   pressure=1.-(.44+.22*cell.r)*grooves;
   pressure*=.72+.21*smoothstep(-.77,-.14,shape)+.156*smoothstep(.27,1.06,outside);
   shape+=.017*cos(41.*p.x)+.014*sin(71.*p.y);
   // Gaps in the heel and the trailing edge dry first, not a uniform fade.
   shape+=t*.23*(1.-pressure)+.068*(grit.b-.48);
 }else{
   float tip=max(0.,abs(p.y)-.68);
   float edge=abs(p.x+.06*sin(st.y*54.)+.054*(cell.g-.5));
   shape=length(vec2(edge,tip*2.32))-.49;
   cap=pow(max(0.,1.-abs(p.y)),.69);
   if(vInk.z>.1)shape=length(p)-.758;
 }
 float gritBand=(seed-.49)*.228+(cell.r-.48)*.121;
 float porous=step(0.,vInk.w);
 // First the glossy film vanishes. A broader diffusing stain lingers
 // on porous cut faces long after the highlights have gone.
 float wick=porous*.135*(1.-exp(-age*.76));
 float s=shape+gritBand+.335*t*t+.22*t*(cell.g-.49);
 float aa=clamp(fwidth(s),.018,.34);
 float dark=(1.-smoothstep(wick-aa,wick+aa+.094,s))*(1.-smoothstep(.12,1.,t+.21*(seed-.5)));
 float liquid=(1.-smoothstep(-.033-aa,.023+aa,s+.16*t))*(1.-smoothstep(.025,.69,t+.14*(cell.g-.48)));
 float rim=exp(-abs(s+.141*t)*19.)*liquid;
 vec3 v=normalize(vP-cameraPosition);
 vec3 along=normalize(cross(vN,vX));
 float trace=vInk.z<-.15&&!sole?1.:0.;
 float groove=cos(23.5*p.x+1.727*cell.g+.41*sin(11.03*p.y));
 vec3 n=normalize(vN+vX*(.154*rim*sign(p.x)+.034*(grit.r-.5)+trace*.037*groove)
                 +along*(.016*(grit.g-.5)+.053*rim*(cell.g-.5)));
 float f=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.);
 vec3 R=reflect(v,n);
 vec3 refl=textureLod(uEnv,R,.81).rgb;
 if(uProbe.w>.001){
   float local=1.-smoothstep(1.1,7.7,distance(vP,uProbe.xyz));
   refl=mix(refl,textureLod(uLive,R,1.24).rgb,local*uProbe.w*.68);
 }
 if(uHasMirror>.5&&abs(vP.y)<.023&&vN.y>.987){
   vec4 q=uMirrorVP*vec4(vP,1.);
   vec2 uv=q.xy/q.w*.5+.5+n.xz*(.089+.076*rim);
   float trim=smoothstep(.002,.035,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
   refl=mix(refl,silverAt(uv,.36+.69*t),trim);
 }
 // This is a thin water film, not blue paint. Quench diffuse return
 // while leaving the stone grain visible. At grazing angles the rim
 // catches the exact specular image of the window on the other side.
 vec3 color=mix(vec3(.018,.027,.033),vec3(.098,.081,.058),porous);
 float gloss=(.37+.397*f+.133*trace)*liquid;
 color=mix(color,refl*vec3(.844,.964,1.025)+vec3(.04,.068,.076),gloss);
 color+=rim*(.126+.29*f+.28*refl.g)*vec3(.736,.872,.912);
 float key=pow(max(0.,dot(R,uSun)),149.);
 color+=vec3(.91,.789,.592)*liquid*key*(.61+.772*rim);
 if(trace>.5){
   float fine=pow(max(0.,groove),12.);
   color+=vec3(.086,.119,.131)*liquid*fine*(.58+.38*grit.b);
   color+=vec3(.169,.208,.216)*liquid*pow(max(0.,dot(R,normalize(vec3(-.44,.684,-.13)))),17.);
 }
 float a=ink*(.362*dark+.382*liquid+.217*rim)*(sole?pressure:.69+.31*cap);
 if(a<.005)discard;
 gl_FragColor=vec4(color,min(.895,a));
}`;

// Two vertices per measured section of the wetting front. Both banks of
// adjacent sections share positions, normals and deposited mass. Starting
// a fresh pair at each sill prevents overlaps and bright transverse bars.
const filmVertex = /* glsl */ `
attribute vec4 aPrint;
attribute vec3 aAcross;
varying vec2 vUV;
varying vec3 vP,vN,vX;
varying vec4 vInk;
void main(){
 vP=position;vUV=uv;vN=normal;vX=aAcross;vInk=aPrint;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
class Rill {
  constructor(room) {
    const g = (this.geometry = new T.BufferGeometry());
    for (const [name, n] of Object.entries({ position: 3, normal: 3, aAcross: 3, aPrint: 4, uv: 2 }))
      g.setAttribute(name, new T.BufferAttribute(new Float32Array(n * 1280), n).setUsage(T.DynamicDrawUsage));
    const index = [];
    for (let i = 0; i < 639; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
    g.setIndex(index);
    const m = new T.ShaderMaterial({
      uniforms: room.u,
      vertexShader: filmVertex,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.mesh = new T.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.userData.cast = false;
    this.mesh.renderOrder = 6;
    this.mesh.name = 'A shear film • one line on two floors';
    this.clear();
    room.scene.add(this.mesh);
  }
  clear() {
    this.index = this.mesh.count = 0;
    this.until = -1;
    this.mesh.visible = false;
    this.last = null;
    this.geometry.setDrawRange(0, 0);
  }
  vertex(f, s, width, t, life, weight) {
    if (this.index >= 640) this.clear();
    const idx = this.index++;
    const u = V().crossVectors(f.tangent, f.normal).normalize();
    const attr = this.geometry.attributes;
    for (let i = 0; i < 2; i++) {
      const j = idx * 2 + i;
      const p = f.p
        .clone()
        .addScaledVector(u, (i - 0.5) * width)
        .addScaledVector(f.normal, 0.00154);
      attr.position.setXYZ(j, p.x, p.y, p.z);
      attr.normal.setXYZ(j, ...f.normal.toArray());
      attr.aAcross.setXYZ(j, ...u.toArray());
      attr.aPrint.setXYZW(j, t, life, -0.287, weight);
      attr.uv.setXY(j, 2 * i - 1, s);
    }
    for (const a of Object.values(attr)) {
      a.addUpdateRange(idx * 2 * a.itemSize, 2 * a.itemSize);
      a.needsUpdate = true;
    }
    this.mesh.count = this.index;
    this.mesh.visible = true;
    this.until = Math.max(this.until, t + life);
    this.geometry.setDrawRange(0, Math.max(0, (this.index - 1) * 6));
    this.last = s;
  }
  add(f, s, width, t, life, weight) {
    if (this.last != null && this.last < 0 && s >= 0) {
      this.vertex(track(-0.00012), -0.00012, width, t, life, weight);
      const split = this.index - 1;
      // Six degenerate indices cut the continuous strip at the portal.
      this.geometry.index.array.fill(2 * split, 6 * split, 6 * split + 6);
      this.geometry.index.needsUpdate = true;
      this.vertex(track(0.00012), 0.00012, width, t, life, weight);
    }
    this.vertex(f, s, width, t, life, weight);
  }
}
class Pool {
  constructor(room, capacity, name) {
    this.capacity = capacity;
    const geom = new T.PlaneGeometry(1, 1);
    this.data = new T.InstancedBufferAttribute(new Float32Array(4 * capacity), 4).setUsage(T.DynamicDrawUsage);
    geom.setAttribute('aPrint', this.data);
    const m = new T.ShaderMaterial({
      uniforms: room.u,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const o = (this.mesh = new T.InstancedMesh(geom, m, capacity));
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    o.frustumCulled = false;
    o.renderOrder = 7;
    o.userData.cast = false;
    o.name = name;
    this.clear();
    room.scene.add(o);
  }
  add(p, normal, forward, width, length, time, life, type, weight) {
    const i = this.index++ % this.capacity;
    const right = V().crossVectors(forward, normal).normalize();
    if (right.lengthSq() < 0.5) return;
    // The xy plane faces the local vertical. A sole's toe is +v.
    const front = V().crossVectors(normal, right).normalize();
    const m = new T.Matrix4().makeBasis(right.multiplyScalar(width), front.multiplyScalar(length), normal);
    m.setPosition(p.clone().addScaledVector(normal, 0.00116));
    const o = this.mesh;
    o.setMatrixAt(i, m);
    this.data.setXYZW(i, time, life, type, weight);
    this.data.needsUpdate = o.instanceMatrix.needsUpdate = true;
    o.visible = true;
    o.count = Math.min(this.index, this.capacity);
    this.until = Math.max(this.until, time + life);
  }
  clear() {
    this.index = this.mesh.count = 0;
    this.until = -1;
    this.mesh.visible = false;
  }
}
export class Moisture {
  constructor(app) {
    this.app = app;
    this.prints = {};
    this.rand = seed(40423);
    this.clear();
  }
  clear() {
    for (const set of Object.values(this.prints)) set.clear();
    this.ribbon?.clear();
    this.spray?.clear();
    this.wet = 0;
    this.count = 0;
    this.previous = -100;
    this.side = -1;
    this.high = -0.115;
    this.shore = 0;
    this.app.rooms.C.u.uShore.value.set(-0.115, -0.115, 0);
  }
  update(dt) {
    const a = this.app,
      r = a.rooms.C;
    for (const room of Object.values(a.rooms)) room.u.uMoistTime.value = a.clock;
    for (const set of [...Object.values(this.prints), this.ribbon, this.spray])
      if (set?.mesh.visible && set.until < a.clock) set.clear();
    this.wet *= Math.exp(-dt / 29);
    if (r.flat > this.high - 0.000001 && r.flat > -0.083) {
      this.high = r.flat;
      this.shore = 1;
    } else {
      this.high = mix(this.high, r.flat, 1 - Math.exp(-dt * 0.026));
      this.shore = clamp(this.shore - dt / 68);
    }
    r.u.uShore.value.set(r.flat, this.high, this.shore);
  }
  // Split the impression at the identification. In particular, never
  // interpolate a long stroke across the intervening fifteen metres.
  line(s, dose) {
    const a = this.app;
    this.ribbon ??= new Rill(a.rooms.C);
    const negative = s < 0;
    const w = clamp((s - put) / (finish - put));
    const f = track(s);
    const thickness = (0.213 - 0.107 * w) * (0.961 + this.rand() * 0.038);
    if (!negative && s < 0.94) f.p.y += 0.0012;
    if (Math.abs(s + 0.09) < 0.21 || Math.abs(s - 0.86) < 0.089 || Math.abs(s + 2.11) < 0.025) f.p.y += 0.0051;
    const porous = s < -1.91 || (!negative && s < 0.971);
    const n = clamp(1.21 - w * 0.791) * dose;
    this.ribbon.add(f, s, thickness, a.clock, (porous ? 113 : 85) * (1 - 0.32 * w), (porous ? 1 : -1) * n);
    if (this.rand() < 0.338 * (1 - w * 0.39)) {
      const v = V().crossVectors(f.tangent, f.normal).normalize();
      const lateral = (this.rand() < 0.5 ? -1 : 1) * (0.039 + 0.061 * this.rand()) * (1 - w * 0.375);
      this.spot(
        f.p.clone().addScaledVector(v, lateral),
        f.normal,
        f.tangent,
        0.0026 + 0.0121 * this.rand() ** 1.84,
        n
      );
    }
  }
  spot(p, n, f, r, weight = 1) {
    const a = this.app;
    this.spray ??= new Pool(a.rooms.C, 160, 'Capillary run-off');
    this.spray.add(p, n, f, r * 2.31, r * 2.83, a.clock, 26 + 36 * this.rand(), 0.25, -weight);
  }
  step(k, walk) {
    const a = this.app,
      r = a.rooms[k.room],
      p = k.p.clone(),
      s = k.ribbon;
    let n = s != null ? plumbAt(s) : gravityAt(k.room, p);
    const forward = V(0, 0, -1).applyQuaternion(k.q).projectOnPlane(n).normalize();
    const v = walk.vel.clone().projectOnPlane(n);
    if (v.lengthSq() > 0.01 && v.dot(forward) > 0) forward.lerp(v.normalize(), 0.551).normalize();
    this.side *= -1;
    const right = V().crossVectors(forward, n).normalize();
    p.addScaledVector(right, this.side * 0.104);
    if (s != null) p.copy(shoe(s, p.x));
    else if (k.room === 'N' && n.z > 0.001) p.addScaledVector(n, -p.clone().sub(turnPoint(p.x, 0.012)).dot(n));
    else p.y = floorAt(k.room, p, k.p.y - walk.y + 0.137);
    const c = k.room === 'C';
    const water = c && s == null && Math.abs(p.x) < 3.345 && Math.abs(p.z) < 5.052 && Math.abs(p.y) < 0.16;
    if (water) {
      p.y = r.flat;
      this.wet = 1;
      a.water.strike(p, a.clock, 0.63 + 0.15 * this.rand());
      a.audio.fx('water', 'C', p, 0.145, { rate: 1.24 + this.rand() * 0.226 });
    } else {
      if (this.ribbon?.mesh.visible && c && Math.abs(p.x) < 0.167) {
        const u = s ?? -7.6 - p.z;
        if (u >= put && u <= (a.wing?.trail?.s ?? -10) && Math.abs(p.y - track(u).p.y) < 0.139)
          this.wet = Math.max(this.wet, 0.492 * clamp((this.ribbon.until - a.clock) / 56));
      }
      if (this.wet > 0.043 && k.room !== 'F' && !k.room.startsWith('R')) {
        // The stair can fold away without erasing footprints on the
        // permanent pavement or leaving airborne prints in its wake.
        const pool = (this.prints[s == null ? k.room : 'course'] ??= new Pool(
          r,
          86,
          'Water memory • heels and toes'
        ));
        const porous = !(c && Math.abs(p.x) < 4 && Math.abs(p.z) > 5.7 && p.y < 0.01);
        if (c && s != null && Math.abs(p.x) < 0.195) {
          const f = track(s);
          p.y = f.p.y;
          p.z = f.p.z;
          n = f.normal;
        } else if (c && s == null) {
          const inlay = p.x > 6.42 && p.x < 12.064 && Math.abs(p.z - 2.085) < 0.754;
          p.y += inlay ? 0.00622 : 0.0012;
        }
        const size = inclined(s ?? -1) ? 0.3 : 0.361;
        const toe = forward.clone().applyAxisAngle(n, -this.side * (0.066 + 0.057 * this.rand()));
        pool.add(
          p,
          n,
          toe,
          0.159,
          size,
          a.clock,
          (porous ? 82 : 57) * (0.48 + 0.52 * this.wet),
          this.side,
          (porous ? 1 : -1) * this.wet
        );
        if (this.wet > 0.24) {
          for (let j = 0; j < 3; j++) {
            const point = p
              .clone()
              .addScaledVector(right, (this.rand() - 0.5) * 0.171)
              .addScaledVector(toe, -0.143 + 0.342 * this.rand());
            const radius = 0.004 + 0.024 * this.rand() ** 2;
            pool.add(
              point,
              n,
              toe,
              radius,
              radius * 1.44,
              a.clock,
              16 + 26 * this.rand(),
              0.25,
              (porous ? 1 : -1) * this.wet
            );
          }
        }
        this.count++;
        this.wet *= 0.802;
      }
    }
    return { p, water, wet: this.wet };
  }
}
