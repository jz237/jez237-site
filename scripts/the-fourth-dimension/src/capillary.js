// The first 740 ms. A water film has almost no bulk absorption. Its two
// interfaces restore the incident direction, so transmit the current pixel
// (including its reflected eye) and add the angular return of the room.
import * as T from 'three';
import { V, PI, TAU, sin, cos, fade, smooth, clamp, seed, mix } from './math.js';
const vs = `
varying vec3 point,normalIn;
varying float crest;
attribute float edge;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 point=p.xyz;normalIn=mat3(modelMatrix)*normal;
 crest=edge;gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fs = `
uniform vec4 uCut,uCut2;
uniform vec3 uSun;
uniform samplerCube uLens;
varying vec3 point,normalIn;
varying float crest;
float sat(float v){return clamp(v,0.,1.);}
void main(){
 if(min(dot(uCut,vec4(point,1.)),dot(uCut2,vec4(point,1.)))<-.0005)discard;
 vec3 v=normalize(point-cameraPosition),N=normalize(normalIn);
 if(dot(N,v)>0.)N=-N;
 vec3 R=reflect(v,N);
 float cosI=sat(dot(-v,N));
 float f=.046+.954*pow(1.-cosI,3.33);
 vec3 room=textureLod(uLens,R,.48).rgb;
 float blue=smoothstep(-.51,.6,R.y);
 vec3 wet=mix(vec3(.104,.237,.278),vec3(.604,.739,.769),blue);
 float win=smoothstep(.247,.315,R.y)*(1.-smoothstep(.67,.748,R.y));
 win*=smoothstep(.015,.137,abs(fract(3.12*R.z/(abs(R.x)+.23))-.5));
 float glint=pow(sat(dot(R,normalize(vec3(-.281,.779,.691)))),81.);
 glint+=pow(sat(dot(R,uSun)),38.)+.488*win;
 vec3 c=room*(.88+f*.47)+wet*.225;
 c+=vec3(1.,.958,.887)*(glint+.294*crest);
 float a=.167+.65*f+.36*crest+glint*.55;
 float foot=smoothstep(-.119,-.103,point.y);
 gl_FragColor=vec4(c,sat(a+.063)*foot);
}`;
function patch(around, rings, mat, group, name, order) {
  const g = new T.BufferGeometry(),
    pos = new Float32Array(around * rings * 3),
    edge = new Float32Array(around * rings),
    index = [];
  const attr = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', attr);
  g.setAttribute('edge', new T.BufferAttribute(edge, 1));
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < around; i++) {
      const a = around * j + i,
        b = around * j + ((i + 1) % around);
      edge[a] = smooth(0.69, 0.975, j / (rings - 1));
      if (j + 1 < rings) index.push(a, b, a + around, a + around, b, b + around);
    }
  g.setIndex(index);
  const mesh = new T.Mesh(g, mat);
  mesh.userData.cast = false;
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  group.add(mesh);
  const update = () => {
    attr.needsUpdate = true;
    g.computeVertexNormals();
  };
  return { mesh, around, rings, attr, update };
}
export class Capillary {
  constructor(r, waterY) {
    this.group = new T.Group();
    r.scene.add(this.group);
    this.group.visible = false;
    this.y = waterY;
    const mat = new T.ShaderMaterial({
      uniforms: r.u,
      vertexShader: vs,
      fragmentShader: fs,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      forceSinglePass: true,
    });
    this.mantle = patch(212, 19, mat, this.group, 'Leading sheet', 93);
    this.spout = patch(47, 24, mat, this.group, 'Rebound', 94);
    this.stem = patch(50, 23, mat, this.group, 'Meniscus', 95);
    this.sites = Array.from({ length: 212 }, (_, i) => {
      const a = (i * TAU) / 212;
      return {
        x: sin(a),
        z: cos(a),
        a,
        rough: 0.005 * sin(7 * a + 0.35) + 0.003 * sin(13 * a + 1.12) + 0.002 * cos(22 * a),
      };
    });
    const random = seed(7847);
    this.arcs = Array.from({ length: 42 }, (_, i) => {
      const q = (TAU * (i + 0.41 * random())) / 42;
      return {
        q,
        r: 0.00151 + 0.0044 * random(),
        delay: 0.055 + random() * 0.081,
        life: 0.131 + random() * 0.341,
        h: 0.016 + random() ** 1.45 * 0.143,
        travel: random() * 0.166 + 0.051,
        veer: (random() - 0.5) * 0.94,
      };
    });
    const sphere = new T.SphereGeometry(1, 12, 8);
    sphere.setAttribute(
      'edge',
      new T.BufferAttribute(new Float32Array(sphere.attributes.position.count).fill(0.36), 1)
    );
    this.spray = new T.InstancedMesh(
      sphere,
      new T.ShaderMaterial({
        vertexShader: vs.replace('vec4 p=modelMatrix', 'vec4 p=modelMatrix*instanceMatrix'),
        fragmentShader: fs,
        uniforms: r.u,
        transparent: true,
        depthWrite: false,
      }),
      44
    );
    this.spray.name = 'Aerosol';
    this.spray.frustumCulled = false;
    this.spray.userData.cast = false;
    this.spray.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.spray.renderOrder = 96;
    this.group.add(this.spray);
    this.matrix = new T.Matrix4();
  }
  // A surface of revolution, not stretched triangles: recompute the normals
  // after every change in the contact angle at the root.
  column(patch, peak, sideways, amplitude, release) {
    const { around, rings, attr } = patch;
    for (let j = 0; j < rings; j++) {
      const f = j / (rings - 1),
        s = f * f * (3 - 2 * f);
      let r = amplitude * (0.0096 + 0.043 * Math.exp(-8 * f) + 0.018 * Math.exp(-12 * (1 - f)));
      if (!release) r *= Math.sqrt(1 - f * f);
      r *= 1 + 0.026 * sin(f * 16 + peak * 40);
      for (let i = 0; i < around; i++) {
        const a = (TAU * i) / around;
        attr.setXYZ(
          j * around + i,
          r * sin(a) + sideways * s,
          -0.005 + (peak + 0.005) * s,
          r * cos(a) + sideways * f * 0.23
        );
      }
    }
    patch.update();
  }
  step(w, bead, p, release) {
    const G = this.group,
      M = this.mantle,
      S = this.stem,
      J = this.spout;
    const a = w?.age ?? 1,
      active = !!w && a >= 0 && a < 0.74;
    G.visible = active || !!release;
    if (!G.visible) return;
    G.position.copy(active ? w.p : p);
    G.position.y = this.y;
    S.mesh.visible = !!release;
    M.mesh.visible = active && a < 0.376;
    J.mesh.visible = active && a > 0.08 && a < 0.562;
    this.spray.visible = active;
    if (release) {
      const s = smooth(556.19, 556.678, release) * (1 - smooth(556.85, 557.103, release));
      this.column(
        S,
        Math.max(0.004, bead - this.y - 0.025) * (1 - smooth(556.923, 557.161, release)),
        0,
        s + 0.001,
        true
      );
    }
    if (!active) return;
    const energy = clamp(w.strength * 0.78, 0.42, 1.32);
    if (M.mesh.visible) {
      const t = clamp(a / 0.376),
        rim = 0.031 + 0.159 * (1 - (1 - t) ** 1.64),
        rise = sin(PI * t) ** 0.885 * (1 - 0.6 * t);
      for (let i = 0; i < M.around; i++) {
        const { x, z, a: q, rough } = this.sites[i];
        const teeth = 0.5 + 0.5 * sin(11 * q + 0.92 * sin(4 * q) + 1.13 * t);
        const fan = teeth ** 3.31 * (0.53 + 0.29 * sin(5 * q) + 0.13 * sin(8 * q - 0.34) + 0.17 * cos(2 * q));
        const height =
          (0.042 + 0.014 * cos(7 * q - 0.85 * t) + 0.009 * sin(19 * q - 2 * t) + 0.077 * fan) * rise * energy;
        for (let j = 0; j < M.rings; j++) {
          const u = j / (M.rings - 1),
            b = u * u,
            lip = smooth(0.78, 1, u);
          // Rolled lip, scalloped inner edge and continuously widening skirt.
          const bulge =
            0.036 * Math.exp(-7 * u) - 0.008 * sin(PI * u) + (0.018 + 0.042 * t) * b + 0.008 * lip;
          const r = rim + rough + bulge * (0.89 + 0.23 * fan) + b * 0.003 * sin(q * 18 - u * 3);
          const y =
            -0.007 +
            (height + 0.007) * (b * (2 - u) + 0.115 * sin(PI * u)) -
            0.007 * lip * lip -
            0.017 * smooth(0.76, 1, t);
          M.attr.setXYZ(j * M.around + i, r * x, y, r * z);
        }
      }
      M.update();
    }
    if (J.mesh.visible) {
      const h = 0.123 * fade(a, 0.098, 0.296, 0.31, 0.562) * energy;
      this.column(J, h, 0.008 * sin(a * 9), 0.151 + 0.811 * fade(a, 0.08, 0.19, 0.28, 0.562), false);
    }
    let count = 0;
    const dot = (x, y, z, r, stretch) => {
      this.matrix.makeScale(r, r * stretch, r).setPosition(x, y, z);
      this.spray.setMatrixAt(count++, this.matrix);
    };
    for (const b of this.arcs) {
      const t = (a - b.delay) / b.life;
      if (t < 0 || t >= 1) continue;
      const h = (0.018 + 0.031 * sin(5 * b.q) ** 2) * (1 - t) + 4 * t * (1 - t) * b.h * energy;
      const rad = 0.071 + b.delay * 0.48 + b.travel * t,
        q = b.q + b.veer * t;
      dot(rad * sin(q), h, rad * cos(q), b.r * fade(t, 0, 0.069, 0.83, 1), 1.02 + 0.71 * Math.abs(t - 0.5));
    }
    const u = (a - 0.261) / 0.467;
    if (u > 0 && u < 1)
      dot(
        0.006 - 0.015 * u,
        energy * ((1 - u) * 0.109 + 0.488 * u * (1 - u)),
        0.004 * u,
        0.0131 * fade(u, 0, 0.12, 0.864, 1),
        1.081
      );
    this.spray.count = count;
    this.spray.instanceMatrix.needsUpdate = true;
  }
}
