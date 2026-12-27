import * as T from './three.module.min.js';
import {moving,mobileGLSL} from './relight.js';
import {swatch} from './surfaces.js';
export const radiation={...moving,cloud:{value:null},carpet:{value:null},transfer:{value:1}};
export async function loadBounce(){
  if(radiation.cloud.value)return;
  const r=await fetch(new URL('bounce.bin?v=78bfcc039647',import.meta.url));
  if(!r.ok)throw Error('Missing light probes');
  const raw=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if(raw.length!==80*80*72*4)throw Error('Invalid light probes');
  const vol=new T.Data3DTexture(raw,80,80,72);
  vol.magFilter=vol.minFilter=T.LinearFilter;vol.unpackAlignment=1;
  vol.format=T.RGBAFormat;vol.type=T.UnsignedByteType;vol.needsUpdate=true;
  radiation.cloud.value=vol;
}
export function linkRug(){radiation.carpet.value=swatch('rug')}
export const exchangeGLSL=`
${mobileGLSL}
uniform highp sampler3D cloud;
uniform sampler2D carpet;
uniform float transfer;
// Directional irradiance, weighted by a cosine lobe facing the surface.
// Offset away from solid edges and clamp within each packed volume.
vec4 indirectAt(vec3 p,vec3 n,float hearthLevel){
  vec3 uv=(p+.078*n+vec3(8.2,0.,5.6))/vec3(12.,3.25,11.2);
  uv=clamp(uv,vec3(.00626,.02501,.00696),vec3(.99374,.97499,.99304));
  uv.y*=.25;
  vec4 ambient=texture(cloud,uv);
  vec4 a=texture(cloud,uv+vec3(0.,.25,0.));
  vec4 b=texture(cloud,uv+vec3(0.,.50,0.));
  vec4 c=texture(cloud,uv+vec3(0.,.75,0.));
  vec3 shading=ambient.rgb*ambient.rgb+
    ((a.rgb-.502)*n.x+(b.rgb-.502)*n.y+(c.rgb-.502)*n.z)*.578;
  vec3 glow=vec3(a.a,b.a,c.a);
  shading=max(vec3(.008),shading)+glow*glow*(hearthLevel-.58);
  vec4 shift=secondBounce(p,n);
  shading=shading*(1.-.42*shift.a)+shift.rgb*.32;
  shading+=vec3(.183,.151,.104)*headlights(p,n);
  return vec4(shading*transfer,mix(1.,ambient.a*(1.-.39*shift.a),transfer));
}
vec3 dyedWool(vec3 p,vec3 N){
  bool east=p.z>0.;
  vec2 q=p.xz-(east?vec2(.757,3.91):vec2(-.074,-2.647));
  vec2 t=east?vec2(.992809,.119712):vec2(.998648,-.051977);
  vec2 d=vec2(dot(q,vec2(t.x,-t.y)),dot(q,t.yx))/(east?vec2(2.678,-1.51):vec2(3.59,-3.105));
  float edge=1.-smoothstep(.442,.535,max(abs(d.x),abs(d.y)));
  float up=clamp(.23-.89*N.y,0.,1.)/(1.+p.y*p.y*13.);
  if(edge*up<=.001)return vec3(0.);
  vec3 wool=textureLod(carpet,d+.5,4.1+clamp(p.y*6.,0.,3.)).rgb;
  return wool*wool*edge*up*.44*transfer;
}`;
