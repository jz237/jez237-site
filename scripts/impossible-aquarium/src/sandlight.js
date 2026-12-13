// A single, diffuse return from sunlit sand. The small irradiance map
// follows the actual channel, shadow maps, caustics and moving skylight.
// Successively broader footprints model patches of sand seen from above.
import * as T from 'three';
import {unit,smooth} from './base.js';
import {common,marine} from './light.js';
import {quad,mipTarget} from './water.js';

const bounce=common+marine+`
 varying vec2 tc;
 uniform sampler2D elevation;
 void main(){
   vec4 bed=texture2D(elevation,tc);
   vec2 xz=(tc-.5)*12.;
   vec3 p=vec3(xz.x,bed.x,xz.y);
   vec3 n=normalize(cross(dFdy(p),dFdx(p)));
   float direct=shadeAt(p,n)*max(.0,dot(sun,n));
   float concentration=textureLod(pool,(sunPlane(p)+.065*p.y)/17.+.5,1.81).r;
   float strength=.49+.577*clamp(concentration,.0,2.86);
   vec3 tone=mix(vec3(.814,.692,.451),vec3(1.,.923,.772),bed.z);
   float window=portLight(sunPlane(p));
   vec3 c=vec3(.038,.047,.058)+vec3(.707,.86,.936)*skylightTint()*strength*direct*(.313+.687*window);
   gl_FragColor=vec4(.533*c*tone*bed.y,clamp((bed.x+6.)*.25,.0,1.));
 }`;
export function upwelling(w){
 const {reef,U}=w;
 if(!reef)return null;
 const N=w.mobile?96:192;
 const positions=new Float32Array(4*N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const x=((i+.5)/N-.5)*12,z=((j+.5)/N-.5)*12;
   const y=reef.sandTop(x,z),k=(j*N+i)*4;
   const inside=1.-smooth(-.037,.0,reef.sandGap(x,y-.044,z));
   positions[k]=y;
   positions[k+1]=inside*smooth(-.012,.186,reef.distance(x,y+.033,z));
   positions[k+2]=.57+.23*Math.cos(z*4.4+x*3.7)+.15*Math.sin(z-5.3*x);
 }
 const field=new T.DataTexture(positions,N,N,T.RGBAFormat,T.FloatType);
 field.needsUpdate=true;
 const map=new T.WebGLRenderTarget(N,N,{depthBuffer:false,type:w.hdr?T.HalfFloatType:T.UnsignedByteType,
  minFilter:T.LinearMipmapLinearFilter});
 mipTarget(w.renderer,map);
 const run=quad({...U,elevation:unit(field),bounceMap:unit(null)},bounce);
 U.bounceMap.value=map.texture;
 return ()=>run(w.renderer,map);
}
