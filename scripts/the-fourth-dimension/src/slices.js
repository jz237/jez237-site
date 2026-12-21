// The west wing consists of three extrusions along W. Each object has a
// finite interval in W. Intersect the visitor's oblique 3-plane with those
// intervals; a rail, its shadow and its collision surface share one cut.
import * as T from 'three';
import { V, X, Z, PI, H, Q, sin, cos, clamp, mix } from './math.js';
import { Gate, link } from './gates.js';
import { rotate4 } from './polytope.js';
import { vertex, stone } from './shaders.js';
import { build } from './craft.js';
export const OXBLOOD = 24,
  PETROL = 25,
  WALNUT = 26,
  OLIVE = 27,
  FRUIT = 28,
  CRYSTAL = 29,
  VELLUM = 30,
  INDIGO = 31;
export const dialOrigin = V(-4.384, 0, -1.923),
  vestibule = V(0, 0, 15.57);
export const meridianWidth = 1.826,
  meridianHeight = 3.31;
export const turn = 0.0448;
export function bounds(index, h) {
  return [(index - 0.5 - h) / turn, (index + 0.5 - h) / turn];
}
export function cell(x, h) {
  return Math.floor(h + x * turn + 0.5);
}
// Restriction of a genuine rotation and 4D perspective to w=w0.
// Keep homogeneous w throughout the transformation. In particular the
// determinant of the screw's map at a half turn is negative.
export function projectLeaf(angles, d = 14, w0 = 0) {
  const cols = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, w0],
  ].map((v, i) => {
    const q = rotate4(v, angles);
    return [q[0], q[1], q[2], (i === 3 ? 1 : 0) - q[3] / d];
  });
  return new T.Matrix4().fromArray(cols.flat());
}
export const shift = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
export const scale = (s) => new T.Matrix4().makeScale(s, s, s);
export const pivot = (base, angles, d) =>
  shift(...base)
    .multiply(projectLeaf(angles, d))
    .multiply(shift(...base.map((x) => -x)));
// Resize an existing aperture in its own frame; do not allocate new targets.
export function fit(g, p, width = g.width, height = g.height) {
  g.base.copy(p);
  g.m.makeRotationFromQuaternion(g.q).setPosition(p);
  g.inv.copy(g.m).invert();
  g.plane.setFromNormalAndCoplanarPoint(g.n, p);
  g.center.copy(p).addScaledVector(g.up, height * 0.5);
  g.width = width;
  g.height = height;
  for (let i = 0; i < 4; i++)
    g.corners[i].set((i === 1 || i === 2 ? 0.5 : -0.5) * width, i > 1 ? height : 0, 0).applyMatrix4(g.m);
  if (g.plate) {
    g.plate.position.copy(g.center);
    g.plate.material.uniforms.uSize.value.x = 0.5 * width;
    g.plate.material.uniforms.uSize.value.y = height;
  }
}
export function pair(a, b) {
  link(a, b);
  for (const g of [a, b]) {
    g.ratio = g.out.width / g.width;
    if (Math.abs(g.ratio - 1) < 1e-9) {
      g.ratio = 1;
      continue;
    }
    // First compute the proper rotation, then multiply the metric.
    g.map.copy(g.out.m).multiply(scale(g.ratio)).multiply(new T.Matrix4().makeRotationY(PI)).multiply(g.inv);
  }
}
export function ports(rooms) {
  const { C, E, G } = rooms;
  const p = {};
  function make(r, id, b, w, h, a = 0) {
    const g = (p[id] = new Gate(r, id, b, w, h, a));
    g.enabled = false;
    g.addition = true;
    return g;
  }
  pair(
    make(C, 'meridian', dialOrigin, meridianWidth, meridianHeight),
    make(E, 'dialReturn', vestibule, meridianWidth, meridianHeight, PI)
  );
  pair(
    make(E, 'folio', [2.72, 0.01, 2.18], 2.14, 3.16),
    make(E, 'frontispiece', [2.72, 0.03, -13.64], 6.42, 9.48)
  );
  pair(make(E, 'chord', [3.54, 0, -13.88], 5.52, 7.32), make(G, 'echo', [0, 0, 11.38], 5.52, 7.32, PI));
  // The viewing instrument is deliberately one way, with a virtual
  // receiving plane. It never turns the ceiling into a second visible plate.
  const w = 0.234,
    h = 0.313,
    m = 62;
  const lens = make(C, 'inclusion', [-7.254, 1.238, -8.62 + h / 2], w, h, Q(X, -H));
  const virtual = new Gate(C, 'sectionEye', [0, 6.18, (h * m) / 2], w * m, h * m, Q(X, H).multiply(Q(Z, PI)));
  C.gates.pop();
  lens.optical = true;
  lens.passable = false;
  lens.maxDistance = 3.82;
  pair(lens, virtual);
  return p;
}
export function moving(m, contact = true) {
  m.userData.moving = true;
  m.userData.stonework = contact;
  m.matrixAutoUpdate = false;
  m.frustumCulled = false;
  return m;
}
export function placeMoving(m, t) {
  m.matrix.copy(t);
  m.matrixWorldNeedsUpdate = true;
}
export function next(x, y, speed, dt) {
  return x + clamp(y - x, -speed * dt, speed * dt);
}
const rangeGL = 'uniform vec2 uInterval;\n';
const trim = 'if(vP.x<uInterval.x||vP.x>=uInterval.y)discard;';
// Additional materials are isolated from the original seven rooms. The
// same micro maps feed rubbed calfskin, paper fore-edges and oiled timber.
const surface =
  rangeGL +
  stone
    .replace('if(outside(vP))discard;', 'if(outside(vP))discard;' + trim)
    .replace(
      'if(k==16.){',
      /* glsl */ `
 if(k>=24.&&k<=31.){
   float margin=sat(vStyle.w);
   if(k==24.||k==25.||k==31.){
     vec3 dye=k==24.?vec3(.236,.043,.019):k==25.?vec3(.016,.103,.113):vec3(.047,.048,.086);
     float rubbed=pow(sat(.37+.33*stone.b+grit*.42+.24*grain.g),3.);
     albedo=dye*(.63+seed*.62+grit*.31)+vec3(.154,.075,.018)*rubbed;
     h=.000082*grit+.000077*stone.r-.00009*voids;
     r=.461+grit*.089;spec=.064;
   }
   if(k==26.){
     vec2 st=vec2(uv.x*2.3,uv.y*.43);
     float knot=texture2D(uStrata,st).g;
     float curl=sin(123.*uv.x+21.*knot+7.*stone.r);
     albedo=mix(vec3(.043,.014,.006),vec3(.282,.087,.024),.36+.23*curl+.54*knot)*(.86+.25*grain.r);
     h=curl*.00017+grit*.00008;r=.362;
   }
   if(k==27.){
     float t=fract(seed*4.17);
     albedo=mix(vec3(.025,.080,.025),vec3(.202,.297,.056),sat(t*.82+.09*stone.r));
     emission=albedo*(.09+.49*max(.0,dot(uSun,-N)));
     albedo*=.83+.19*grain.g;
     r=.564;h=.000068*grit;
   }
   if(k==28.){
     albedo=vec3(.918,.243,.006)*(.754+.4*grain.g);
     emission=vec3(.197,.054,.006);
     h=(grain.b-.5)*.00014;r=.437;
   }
   if(k==29.){
     float fr=pow(1.-sat(dot(-v,N)),2.);
     vec3 outsideLight=reflected(vP,reflect(v,N),.022);
     vec3 insideLight=reflected(vP,refract(v,N,.66),.04);
     albedo=vec3(.044,.158,.139);r=.095;spec=.342;
     emission=vec3(.024,.09,.092)+(.57*outsideLight+.26*insideLight)*vec3(.39,.877,.983)+fr*vec3(.117,.266,.303);
     h=.000007*grit;
    if(uWorld==6.&&vP.y<.5){
       vec2 p=vP.xz;
       vec2 slope=vec2(0.);float glitter=0.;
       for(int i=0;i<4;i++){
         float a=1.57079633*float(i);
         vec2 q=p-vec2(sin(a),cos(a))*1.968;
         float d=length(q);
         float w=sin(d*47.-uTime*(4.691445+float(i)*.09424778))*exp(-d*2.82);
         slope+=q*w/(d+.002)*.146;
         glitter+=abs(w);
       }
       vec3 n=normalize(vec3(slope.x+.021*(grain.r-.5),1.,slope.y+.012*(grain.g-.5)));
       vec3 R=reflect(v,n);
       float fr=.104+.813*pow(1.-sat(dot(-v,n)),3.);
       vec3 green=vec3(.023,.137,.132)*(.781+.486*stone.g);
       float lit=sunShadow(vP,n);
       float line=pow(sat(.5+.5*sin(p.x*27.+sin(10.*p.y+uTime*.879646)*3.+sin(p.y*14.+uTime*.921534))),11.);
       vec3 b=green*(.4+.85*lit)+vec3(.121,.217,.159)*lit*(line*.39+glitter);
       vec3 z=mix(b,reflected(vP,R,.056),fr);
       gl_FragColor=vec4(display(z+vec3(.144,.111,.068)*glitter),1.);return;
    }
   }
   if(k==30.){
     float phase=uv.y*809.+11.*grain.g+1.3*sin(24.*uv.x);
     float leaves=sin(phase)*(1.-smoothstep(.37,3.5,fwidth(phase)));
     albedo=vec3(.759,.53,.262)*(.923+.096*stone.g+.14*grit+.095*leaves);
     h=.00012*(micro.r+grit)+.00012*leaves;r=.617;
   }
 }
 if(k==16.){
`
    )
    .replace(
      'vec3 color=albedo*indirect',
      /* glsl */ `
 if(uWorld==5.){
  float rib=.5+.5*cos(1.064*vP.z+.12*vP.y);
  float light=exp(-.097*max(vP.y,0.));
  indirect+=vec3(.124,.095,.068)*light*(1.+.61*rib)+vec3(.053,.079,.099)*(.67+.33*max(n.y,0.));
  float pool=1.-smoothstep(1.1,5.8,length(vP.xz-uSource.xz));
  indirect+=vec3(.322,.197,.098)*pool*(.37+.36*sat(n.y+.36));
 }
 if(uWorld==6.)indirect+=vec3(.133,.163,.131)*(.52+.48*sat(n.y+.29));
 vec3 color=albedo*indirect`
    );
const depthVert = /* glsl */ `
varying float xCoord;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 xCoord=p.x/p.w;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const depthFrag =
  rangeGL +
  'varying float xCoord; void main(){if(xCoord<uInterval.x||xCoord>=uInterval.y)discard;gl_FragColor=vec4(0.);}';
export function bedding(r, lo = -500, hi = 500) {
  const half = new T.Vector2(lo, hi);
  const uniforms = { ...r.u, uInterval: { value: half } };
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: surface,
    side: T.DoubleSide,
  });
  const depth = new T.ShaderMaterial({
    uniforms,
    vertexShader: depthVert,
    fragmentShader: depthFrag,
    side: T.DoubleSide,
    colorWrite: false,
  });
  return { mat, depth, half };
}
export class Course {
  constructor(r, index) {
    this.r = r;
    this.index = index;
    this.members = [];
    this.active = true;
    const m = bedding(r);
    Object.assign(this, m);
  }
  add(mesh, limit) {
    mesh.userData.interval = this.half;
    mesh.userData.section = this.index;
    mesh.userData.depth = this.depth;
    mesh.userData.part = true;
    if (limit) mesh.userData.xRange = limit;
    this.members.push(mesh);
    return mesh;
  }
  make(name, fn, opts = {}) {
    const m = build(this.r, name, fn, { ...opts, material: this.mat });
    if (!m) throw Error(name + ': empty masonry');
    let lim = null;
    if (!opts.motion) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox;
      lim = [bb.min.x, bb.max.x];
    } else moving(m, opts.contact !== false);
    if (opts.contact === false) m.userData.stonework = false;
    return this.add(m, lim);
  }
  window(h) {
    const [lo, hi] = this.index ? bounds(this.index, h) : [-500, 500];
    this.half.set(lo, hi);
    this.active = lo < 10.8 && hi > -10.8;
  }
  contains(x, w = 0) {
    return x - w >= this.half.x && x + w < this.half.y;
  }
  sync() {
    const { x: a, y: b } = this.half;
    for (const m of this.members) {
      const limits = m.userData.xRange;
      m.visible = this.active && m.userData.part && (!limits || (limits[0] < b && limits[1] >= a));
    }
  }
}
export function depthPass(gl, room, cam, standard) {
  if (!room.sectionDepth) {
    room.scene.overrideMaterial = standard;
    gl.render(room.scene, cam);
    room.scene.overrideMaterial = null;
    return;
  }
  const swaps = [];
  room.scene.traverseVisible((o) => {
    if (!o.isMesh) return;
    swaps.push([o, o.material]);
    o.material = o.userData.depth || standard;
  });
  gl.render(room.scene, cam);
  for (const [o, m] of swaps) o.material = m;
}
