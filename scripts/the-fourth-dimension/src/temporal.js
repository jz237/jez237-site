// Reprojection for the main eye only. Every portal still has a *live*
// independently transformed eye. A portal's depth is the mask, not that
// of the world behind it, so it never borrows that mask's motion vector.
import * as T from 'three';
import { V } from './math.js';
const seq = [
  [1, -3],
  [-1, 3],
  [5, 1],
  [-3, -5],
  [-5, 5],
  [-7, -1],
  [3, 7],
  [7, -7],
];
const fixed = [
  [1, 1],
  [-1, -3],
  [-3, 2],
  [4, -1],
  [-5, -2],
  [2, 5],
  [5, 3],
  [3, -5],
  [-2, 6],
  [0, -7],
  [-4, -6],
  [-6, 4],
  [-8, 0],
  [7, -4],
  [6, 7],
  [-7, -8],
];
export const reconstruction = `
uniform mat4 oldClip;
uniform sampler2D previous;
uniform float contribution,refine;
float encodeZ(float z){return log2(max(.011,z))*.0625+.426;}
// Catmull-Rom reconstruction. Combine the four inner taps using hardware
// filtering. Drop the four tiny corner lobes, then renormalise.
vec4 history(vec2 p){
 vec2 f=fract(p/px-.5),a=1.-f;
 vec2 m=-.5*f*a*a,n=-.5*a*f*f;
 vec2 core=1.-m-n,offset=f*(.5+f*(2.-1.5*f))/core;
 vec2 mid=p-px*f,uv=mid+offset*px;
 vec4 h=texture2D(previous,uv)*core.x*core.y;
 h+=texture2D(previous,vec2(mid.x-px.x,uv.y))*m.x*core.y;
 h+=texture2D(previous,vec2(mid.x+2.*px.x,uv.y))*n.x*core.y;
 h+=texture2D(previous,vec2(uv.x,mid.y-px.y))*core.x*m.y;
 h+=texture2D(previous,vec2(uv.x,mid.y+2.*px.y))*core.x*n.y;
 return h/(core.x+core.y-core.x*core.y);
}
vec3 stabilise(vec3 now,vec3 raw,float mask,float z){
 if(contribution<.001)return now;
 if(refine>.5)return mix(now,texture2D(previous,vUV).rgb,contribution);
 if(mask<.5)return now;
 float d=texture2D(depth,vUV).x;
 vec4 prev=oldClip*vec4(vUV*2.-1.,d*2.-1.,1.);
 if(prev.w<=.0)return now;
 vec2 coord=prev.xy/prev.w*.5+.5;
 if(any(greaterThan(abs(coord-.5),vec2(.4999))))return now;
 vec4 prior=history(coord);
 float speed=length((coord-vUV)/px);
 float error=abs(encodeZ(z*prev.w)-prior.a);
 // Clip history against the current neighbourhood. The motion path
 // resets on a disocclusion; no trails behind a column or a moving ball.
 vec3 u=fc(vUV+vec2(0.,px.y)),v=fc(vUV-vec2(0.,px.y));
 vec3 a=fc(vUV+vec2(px.x,0.)),b=fc(vUV-vec2(px.x,0.));
 vec3 lo=min(raw,min(min(u,v),min(a,b))),hi=max(raw,max(max(u,v),max(a,b)));
 vec3 span=(hi-lo)*.534+.011;
 vec3 centre=now+(.5*(lo+hi)-raw);
 vec3 relative=prior.rgb-centre;
 vec3 unit=abs(relative)/span;
 vec3 safe=centre+relative/max(1.,max(unit.x,max(unit.y,unit.z)));
 float change=abs(luma(now)-luma(prior.rgb));
 float w=contribution*(1.-smoothstep(.0028,.019,error));
 w*=1.-.61*smoothstep(.06,.43,change);
 w*=1.-.48*smoothstep(1.2,17.,speed);
 return mix(now,clamp(safe,0.,1.),w);
}
`;
export class Temporal {
  constructor(vs, u) {
    this.uniforms = u;
    u.contribution = { value: 0 };
    u.refine = { value: 0 };
    u.previous = { value: null };
    u.oldClip = { value: new T.Matrix4() };
    this.prev = new T.Matrix4();
    this.current = new T.Matrix4();
    this.lastQ = new T.Quaternion();
    this.lastP = V();
    this.targets = [0, 1].map(
      () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false })
    );
    this.source = { value: null };
    this.present = new T.ShaderMaterial({
      vertexShader: vs,
      uniforms: { source: this.source },
      depthTest: false,
      depthWrite: false,
      fragmentShader:
        'varying vec2 vUV; uniform sampler2D source; void main(){gl_FragColor=vec4(texture2D(source,vUV).rgb,1.);}',
    });
    this.forget();
  }
  forget() {
    this.steps = 0;
    this.kind = 'centre';
    this.chart = null;
    this.jx = 0;
    this.jy = 0;
  }
  jitter(cam, w, h, kind = 'centre') {
    if (this.kind !== kind || kind === 'centre') this.forget();
    this.kind = kind;
    if (kind === 'centre') return;
    const fine = kind === 'still',
      set = fine ? fixed : seq;
    const [x, y] = set[this.steps % set.length];
    this.jx = (x + (fine ? 0.5 : 0)) / (8 * w);
    this.jy = (y + (fine ? 0.5 : 0)) / (8 * h);
    cam.projectionMatrix.elements[8] += this.jx;
    cam.projectionMatrix.elements[9] += this.jy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  accumulate(cam, key, hd) {
    const u = this.uniforms;
    u.contribution.value = 0;
    u.refine.value = 0;
    u.previous.value = hd.texture;
    if (this.kind === 'centre') return null;
    const i = this.steps % 2,
      next = this.targets[i],
      prev = this.targets[1 - i];
    next.setSize(hd.width, hd.height);
    const m = this.current.copy(cam.projectionMatrix);
    m.elements[8] -= this.jx;
    m.elements[9] -= this.jy;
    m.multiply(cam.matrixWorldInverse);
    const still = this.kind === 'still';
    u.refine.value = +still;
    if (
      this.steps &&
      key === this.chart &&
      prev.width === hd.width &&
      prev.height === hd.height &&
      cam.position.distanceToSquared(this.lastP) < 1.6 &&
      cam.quaternion.angleTo(this.lastQ) < 0.27
    ) {
      u.oldClip.value.copy(this.prev).multiply(new T.Matrix4().copy(m).invert());
      u.contribution.value = still
        ? this.steps / (1 + this.steps)
        : Math.min(0.847, this.steps / (1 + this.steps));
      u.previous.value = prev.texture;
    }
    this.prev.copy(m);
    this.lastP.copy(cam.position);
    this.lastQ.copy(cam.quaternion);
    this.chart = key;
    this.steps++;
    this.source.value = next.texture;
    return next;
  }
}
