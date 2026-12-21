// One cropped copy per *direct* view, after opaque architecture and before
// the first of the seven bowls. Portal visitors and low tiers use the local
// radiance probe. No recursive transmission pass and no readback to the CPU.
import * as T from 'three';
import { V, clamp } from './math.js';
const declarations = /* glsl */ `
uniform vec4 uHarvest;
uniform sampler2D uUnderGlass;
uniform float uWindow,uFocalPx;
uniform float uRing[7];
`;
const glass = /* glsl */ `
 if(k==29.&&uWindow>.5){
   // A hollow, flared instrument transmits most light straight through
   // two thin walls. The thicker lip and foot have substantially more power.
   vec3 eyeN=normalize(mat3(viewMatrix)*N);
   float angle=1.-sat(dot(-v,N));
   float rim=pow(angle,2.8);
   float wall=.9+1.36*rim+1.1*sat(abs(vAxis.y))+.57*(1.-smoothstep(.14,.37,vAnchor.y));
   vec2 local=gl_FragCoord.xy-uHarvest.xy;
   float span=clamp(.047*uFocalPx/max(.26,dist),1.,67.);
   vec2 bend=-eyeN.xy*span*wall;
   vec2 edge=min(local,uHarvest.zw-local);
   bend*=smoothstep(.5,43.,min(edge.x,edge.y));
   vec2 uv1=clamp((local+bend)/uHarvest.zw,.001,.999);
   vec3 behind=texture2D(uUnderGlass,uv1).rgb;
   if(uQuality>1.){
     vec2 ca=bend/uHarvest.zw*.043;
     behind.r=texture2D(uUnderGlass,uv1+ca).r;
     behind.b=texture2D(uUnderGlass,uv1-ca).b;
   }
   vec3 optics=display(atmosphere(color,v,dist));
   vec3 transmission=behind*mix(vec3(.909,.981,.979),vec3(.397,.731,.711),sat(.15*wall+.4*rim));
   vec3 result=mix(transmission,optics,.176+.584*rim);
   vec3 R1=reflect(v,N);
   float wallFire=pow(sat(dot(R1,normalize(vec3(-.64,.76,-.13)))),94.);
   float lip=abs(vAxis.y);
   result+=vec3(1.,.934,.679)*(.32*wallFire+.031*lip);
   result+=vec3(.082,.119,.137)*rim;
   int key=int(clamp(floor((vP.x-3.54)/.443+3.5),0.,6.));
   float ring=uRing[key];
   float wave=pow(.5+.5*sin(36.*vAnchor.y+ring*24.),12.);
   result+=vec3(.697,.408,.098)*ring*(wave+.183+rim*.53);
   gl_FragColor=vec4(result,1.);return;
 }
`;
export class Prism {
  constructor(r, cast, cups, strength) {
    const source = cast.mat;
    const u = (this.u = {
      ...source.uniforms,
      uHarvest: { value: new T.Vector4(0, 0, 1, 1) },
      uUnderGlass: { value: null },
      uWindow: { value: 0 },
      uFocalPx: { value: 1 },
      uRing: { value: strength },
    });
    this.mat = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: source.vertexShader,
      fragmentShader:
        declarations + source.fragmentShader.replace(' color+=emission;', ' color+=emission;' + glass),
      side: T.DoubleSide,
      transparent: true,
      depthWrite: true,
      forceSinglePass: true,
    });
    this.corner = new T.Vector2();
    for (const mesh of cups) {
      mesh.material = this.mat;
      mesh.renderOrder = 81;
      mesh.onBeforeRender = (gl, scene, cam, geo, mat) => {
        if (mat === this.mat && this.take) {
          this.take = false;
          gl.copyFramebufferToTexture(this.buffer, this.corner);
          u.uWindow.value = 1;
        }
      };
    }
    r.prism = this;
  }
  free() {
    this.buffer?.dispose();
    this.buffer = null;
    this.u.uUnderGlass.value = null;
    this.stop();
  }
  stop() {
    this.take = false;
    this.u.uWindow.value = 0;
  }
  prepare(w, h, cam, quality) {
    this.stop();
    if (!quality) return;
    // Project the complete vibrating envelope. Fall back to a full
    // framebuffer if the eye cuts the hull, never sample beyond a crop.
    let x0 = 1,
      x1 = -1,
      y0 = 1,
      y1 = -1;
    const p = V();
    for (let i = 0; i < 8; i++) {
      p.set(i & 1 ? 5.153 : 1.934, i & 2 ? 2.124 : 1.087, i & 4 ? 2.48 : 1.991).applyMatrix4(
        cam.matrixWorldInverse
      );
      if (p.z >= -0.021) {
        x0 = y0 = -1;
        x1 = y1 = 1;
        break;
      }
      p.applyMatrix4(cam.projectionMatrix);
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y);
      y1 = Math.max(y1, p.y);
    }
    if (x0 >= 1 || x1 <= -1 || y0 >= 1 || y1 <= -1) return;
    const px = clamp((x0 + 1) * 0.5) * w,
      qx = clamp((x1 + 1) * 0.5) * w;
    const py = clamp((y0 + 1) * 0.5) * h,
      qy = clamp((y1 + 1) * 0.5) * h;
    const old = this.buffer?.image,
      bucket = (x) => Math.ceil((x + 146) / 256) * 256;
    const sw = Math.min(w, Math.max(old?.width || 0, bucket(qx - px)));
    const sh = Math.min(h, Math.max(old?.height || 0, bucket(qy - py)));
    if (sw !== old?.width || sh !== old?.height) {
      this.free();
      const box = (this.buffer = new T.FramebufferTexture(sw, sh));
      box.minFilter = box.magFilter = T.LinearFilter;
      this.u.uUnderGlass.value = box;
    }
    this.corner.set(
      Math.floor(clamp((px + qx - sw) * 0.5, 0, w - sw)),
      Math.floor(clamp((py + qy - sh) * 0.5, 0, h - sh))
    );
    this.u.uHarvest.value.set(this.corner.x, this.corner.y, sw, sh);
    this.u.uFocalPx.value = cam.projectionMatrix.elements[5] * h;
    this.take = true;
  }
}
