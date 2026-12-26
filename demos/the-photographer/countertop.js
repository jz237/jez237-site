import {basic} from './batch.js';

// The matte under each dish was made with its actual footprint. Grazing
// light reveals old scuffs but the high frequencies cannot survive at range.
export function counterFinish(map){
 const m=basic(map);
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 topAt;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntopAt=position;');
  s.fragmentShader=`
   varying vec3 topAt;
   float fleck(vec2 p){
    vec3 s=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    s+=dot(s,s.yzx+19.19);
    return fract((s.x+s.y)*s.z);
   }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 v=normalize(topAt-cameraPosition);
   vec3 r=reflect(v,vec3(0.,1.,0.));
   vec2 uv=topAt.zx;
   float far=length(fwidth(uv));
   float mote=fleck(floor(uv*2307.))-.5;
   float tooth=fleck(floor(uv*872.))-.5;
   outgoingLight*=1.+mote*.085*(1.-smoothstep(.00029,.00084,far))
       +tooth*.039*(1.-smoothstep(.00084,.0019,far));
   float window=smoothstep(.139,.727,-r.x);
   float glaze=pow(1.-max(r.y,.0),3.);
   float stripe=.831+.169*cos(9.9*r.z-.386);
   float sky=window*stripe*glaze;
   float dish=pow(max(0.,dot(r,normalize(vec3(-.316,.87,-.12)))),182.);
   outgoingLight+=(outgoingLight+.076)*(.026*dish+vec3(.085,.187,.267)*sky);
   #include <opaque_fragment>`)
 };
 return m
}
