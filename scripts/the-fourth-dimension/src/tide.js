import * as T from 'three';
import { V, X, TAU, sin, clamp, mix, smooth, at, poolY } from './math.js';

import { DriveTrain, Spring } from './inertia.js';
import { Capillary } from './capillary.js';
import { studies } from './relics.js';
import { placeMoving, moving, shift } from './slices.js';
import { waterVertex, water, common } from './shaders.js';
// Disassemble only on first use. Keep original ordering (and all tools and
// the stationary base) in the canonical mesh for film and still studies.
export class Drive {
  constructor(r, i, axis, y) {
    this.r = r;
    this.p = V(...studies[i].p);
    this.p.y = y;
    this.axis = axis;
    const src = r.scene.getObjectByName(studies[i].name),
      g = src.geometry;
    this.source = src;
    const [a, b] = src.userData.drive;
    const group = (name, idx) => {
      const shape = new T.BufferGeometry();
      for (const [key, attr] of Object.entries(g.attributes)) shape.setAttribute(key, attr);
      shape.setIndex(idx);
      const o = new T.Mesh(shape, src.material);
      o.name = name;
      o.visible = false;
      o.userData = { cast: true, stonework: true };
      r.scene.add(o);
      return o;
    };
    const indices = Array.from(g.index.array);
    this.rotor = moving(group('Rotor ' + i, indices.splice(a, b - a)));
    this.frame = group('Stator ' + i, indices);
    r.shell = null;
  }
  set(on, angle) {
    this.frame.visible = this.rotor.visible = on;
    this.source.visible = !on;
    if (on) {
      const p = this.p;
      placeMoving(
        this.rotor,
        shift(p.x, p.y, p.z)
          .multiply(new T.Matrix4().makeRotationAxis(this.axis, angle))
          .multiply(shift(-p.x, -p.y, -p.z))
      );
    }
  }
}
const upperVertex = waterVertex.replace('p.y+=delta+.0027', 'p.y-=delta+.0027');
const upperFragment =
  water
    .slice(0, water.indexOf(' // Refract through'))
    .replace('vec3(g.x,1.,g.y)', 'vec3(g.x,-1.,g.y)')
    .replace('g+=rim*.21;', 'g+=rim*.21; g+=.19*ripples(p);') +
  /* glsl */ `
 vec3 mirrorColor=uHasMirror>.5?mirrored:display(env*1.3);
 vec3 ray=refract(v,N,.7502);
 vec2 st=p+ray.xz*(.626/max(.15,abs(ray.y)));
 float glint=.5+.5*sin(7.039*st.x+3.*sin(3.46*st.y+uTime*.23)+1.41*sin(uTime*.37+st.y*1.83));
 float fire=.61*pow(glint,12.)+.28*pow(1.-glint,7.);
 vec3 cool=vec3(.023,.131,.149)+vec3(.055,.15,.16)*fire;
 vec3 under=display(cool*(.57+.84*map.b)+.33*reflected(vP,ray,.089));
 vec3 col=mix(under,mirrorColor,.308+.619*f);
 col+=vec3(.092,.136,.139)*min(1.,length(g)*11.);
 col+=vec3(.18,.192,.146)*max(abs(rim.x),abs(rim.y));
 gl_FragColor=vec4(col,1.);
}`;
const flankFragment =
  common +
  /* glsl */ `
varying vec3 point;
void main(){
 if(outside(point))discard;
 vec3 N=normalize(abs(point.x)>3.376?vec3(sign(point.x),0.,0.):vec3(0.,0.,sign(point.z)));
 vec3 ray=normalize(point-cameraPosition);if(dot(ray,N)>0.)N=-N;
 vec2 uv=vec2(dot(point.xz,abs(N.zx)),point.y);
 vec3 M=texture2D(uStrata,uv*.125+vec2(.134,.017)*uTime*.09).rgb;
 float edge=.5+.5*sin(17.*uv.x+4.*sin(uv.x*4.23+uv.y*2.25+uTime*.235)+uv.y*3.);
 vec3 c=vec3(.025,.13,.142)*(.59+.764*M.r)+vec3(.129,.332,.328)*pow(edge,10.);
 vec3 n=normalize(N+.029*vec3(M.y,FLOAT,M.x));
 vec3 env=reflected(point,reflect(ray,n),.146);
 gl_FragColor=vec4(display(mix(c,env,.196+.47*pow(1.-sat(abs(dot(ray,n))),3.))),.69);
}`.replace('FLOAT', 'M.g');
const flankVertex =
  'varying vec3 point;void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
function edges(r) {
  const mat = new T.ShaderMaterial({
    vertexShader: flankVertex,
    fragmentShader: flankFragment,
    uniforms: r.u,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
  });
  const g = new T.BoxGeometry(6.76, 1, 10.18),
    src = g.index.array;
  g.setIndex([...src.slice(0, 12), ...src.slice(24)]);
  g.clearGroups();
  const o = new T.Mesh(g, mat);
  o.name = 'Hanging water · edge';
  r.scene.add(o);
  o.userData.cast = false;
  return o;
}
export const overPool = (p) => Math.abs(p.x) < 3.352 && Math.abs(p.z) < 5.04;
export class Tides {
  constructor(host) {
    this.host = host;
    this.train = new DriveTrain();
    this.pawl = new Spring();
    const r = (this.r = host.app.rooms.C);
    const u = {
      ...r.u,
      uHasMirror: { value: 0 },
      uMirror: { value: r.u.uMirror.value },
      uMirrorVP: { value: new T.Matrix4() },
      uMirrorUV: { value: new T.Vector4(1, 1, 0, 0) },
      uMirrorFill: { value: new T.Vector2(1, 1) },
    };
    const mat = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: upperVertex,
      fragmentShader: upperFragment,
      side: T.DoubleSide,
    });
    const lake = (r.upper = new T.Mesh(r.lake.geometry, mat));
    r.scene.add(lake);
    lake.userData.cast = false;
    lake.name = 'Back of the sea';
    this.line1 = edges(r);
    this.line2 = edges(r);
    this.drive = new Drive(r, 1, X, 1.438);
    const w = this.host.app.water;
    w.counter = new Capillary(r, 15);
    w.counter.group.scale.y = -1;
    this.power(false);
  }
  power(on) {
    this.on = on;
    this.h = this.want = 0;
    this.shaft = this.side = 0;
    this.lost = 0;
    this.train.reset();
    this.pawl.reset();
    this.r.movingFloor = on ? (p) => (overPool(p) ? this.r.flat : undefined) : null;
    this.paint();
  }
  set(h) {
    if (Math.abs(this.want - h) > 0.009 && this.host.app.clock - (this.tock ?? -10) > 0.528) {
      this.tock = this.host.app.clock;
      this.host.fx('pivot', V(3.99, 1.438, 4.34), 0.184, { rate: 0.744 }, 'C');
    }
    this.want = clamp(h);
  }
  paint() {
    const r = this.r,
      s = this.h;
    r.lake.position.y = r.flat = poolY + 0.646 * s;
    const handle = Math.abs(this.shaft - s) < 0.014 ? this.shaft : s;
    this.drive.set(this.on, -handle * TAU * 2.73 + this.pawl.x);
    r.upper.position.y = mix(14.495, 3.092, smooth(0, 1, s));
    r.upper.visible = r.inverted = s > 0.001;
    this.line2.visible = r.inverted;
    this.line2.position.y = r.upper.position.y + 0.217;
    this.line2.scale.y = 0.434;
    this.line1.visible = r.flat > 0.001;
    this.line1.position.y = r.flat * 0.5;
    this.line1.scale.y = Math.max(0.001, r.flat);
    if (!r.inverted) this.host.app.water.counter.group.visible = false;
  }
  tick(dt) {
    const a = this.host.app,
      w = a.walk;
    if (!this.on) return;
    const p = a.pose.p,
      inside = a.pose.room === 'C' && overPool(p);
    const lash = 0.0064;
    const dir = Math.sign(this.want - this.h) || this.side;
    const target = this.want + dir * lash;
    if (
      this.h !== this.want ||
      Math.abs(target - this.shaft) > 0.0000001 ||
      this.pawl.x !== 0 ||
      this.pawl.v !== 0
    ) {
      const before = this.r.flat,
        old = this.h;
      if (this.side && dir !== this.side) {
        this.lost++;
        this.pawl.v += dir * 0.887;
        this.host.fx('strike', V(4.143, 1.421, 4.341), 0.092, { rate: 1.395 }, 'C');
      }
      this.side = dir;
      // A screw winch cannot pull on the far flank of the pawl until
      // the handle has traversed the actual dead band on reversal.
      this.shaft = clamp(this.train.advance(this.shaft, target, 0.359, dt, 7.2, 0.27), -lash, 1 + lash);
      this.h = clamp(clamp(this.h, this.shaft - lash, this.shaft + lash));
      if (this.shaft === target) this.h = this.want;
      if (this.h === this.want && old !== this.h) {
        this.pawl.v += dir * 0.897;
        this.host.fx('pivot', V(4.15, 1.42, 4.34), 0.152, { rate: 0.887 }, 'C');
      }
      this.pawl.sample(dt, 0, 26, 0.271);
      this.paint();
      if (inside && w?.walking) p.y += this.r.flat - before;
    }
    if (inside && this.r.inverted) p.y = clamp(p.y, this.r.flat + 0.054, this.r.upper.position.y - 0.056);
  }
  strike(p, upper = false) {
    const r = this.r,
      a = this.host.app;
    const v = V(
      clamp(p.x, -3.246, 3.246),
      upper && r.inverted ? r.upper.position.y : r.flat,
      clamp(p.z, -4.966, 4.966)
    );
    a.water.strike(v, a.clock, 2.764);
    this.host.fx('water', v, 0.676, { rate: upper ? 0.847 : 1.032, aloft: upper }, 'C');
    if (r.inverted) {
      const other = v.clone();
      other.y = upper ? r.flat : r.upper.position.y;
      this.host.fx('water', other, 0.419, { rate: upper ? 1.168 : 0.714, aloft: !upper }, 'C');
    }
    a.lastRipple = a.clock;
  }
  pick(ray) {
    const r = this.r;
    if (!this.on || !ray.direction.y) return;
    const up = ray.direction.y > 0;
    if (up && !r.inverted) return;
    const d = ((up ? r.upper.position.y : r.flat) - ray.origin.y) / ray.direction.y;
    if (d <= 0 || d > 32) return;
    const p = ray.at(d, V());
    if (overPool(p)) return { d, action: () => this.strike(p, up) };
  }
}
