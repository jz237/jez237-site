import * as T from 'three';

// Fine milled rings, tarnish, a glint on the outer lip. Borrow the coarse
// grain already in memory rather than loading another map for four bolts.
export function collars(map){
 const part=new T.MeshPhongMaterial({vertexColors:true,map,specular:0x413520,shininess:26});
 part.customProgramCacheKey=()=>'weatheredBrass';
 part.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   vec2 pos=vMapUv-.5;
   float r=length(pos);
   float broad=texture2D(map,vMapUv*.34).r-.5;
   float grit=texture2D(map,vMapUv*.081).r-.5;
   float facing=1.-smoothstep(.002,.017,length(dFdx(normalize(vNormal)))+length(dFdy(normalize(vNormal))));
   float cut=mix(abs(pos.y),r,facing);
   float m=max(.001,fwidth(cut));
   float ring=smoothstep(.465-m,.465+m,cut);
   float h=(sin(cut*141.)*.14+sin(cut*56.)*.08)*(1.-smoothstep(.013,.06,m));
   diffuseColor.rgb*=max(.184,.925+ring*.64+h+broad*.91+grit*1.17);
   diffuseColor.rgb+=vec3(.049,.045,.036)*ring;
  `)
 };
 return part
}
