import {shader} from './atelier.js?v=70'
// Twelve outer pavilion facets and twenty-four inner facets. The red body
// is lit through the pavilion, rather than by making the cabochon emissive.
export function corundum(u){
 return shader(u,`
 varying vec3 p,eye;
 void main(){
  mat4 model=modelMatrix;
  #ifdef USE_INSTANCING
   model=model*instanceMatrix;
  #endif
  p=position;eye=(inverse(model)*vec4(cameraPosition,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*model*vec4(position,1.);
 }`,`
 varying vec3 p,eye;
 void main(){
  vec3 dir=normalize(p-eye);
  float rad=length(p.xy),theta=atan(p.y,p.x+.000001);
  float sectors=mix(12.,24.,step(.81,rad));
  float a=(floor((theta+PI)/6.283185*sectors)+.5)*6.283185/sectors-PI;
  float cut=.04+.44*ramp(.35,.39,rad)+.48*ramp(.72,.79,rad);
  vec3 n=normalize(vec3(cos(a)*cut,sin(a)*cut,1.)+.21*p);
  vec3 through=refract(dir,n,.56);
  float travel=max(.04,1.38*p.z),phase=t*.33;
  vec3 back=p+travel*through;
  float a2=atan(back.y,back.x+.0001),f=cos(floor(12.*a2/PI)*PI/6.-phase);
  float glimmer=.3+.7*pow(sat(f*.5+.5),5.);
  float cuts=pow(abs(cos(a2*12.+length(back)*3.)),7.);
  vec3 light=vec3(.91,.011,.057)*(.075+.51*glimmer+.37*cuts)*(.4+.6*rad);
  vec3 ref=reflect(dir,n);
  float edge=pow(1.-sat(dot(-dir,n)),3.);
  vec2 strip=vec2(.17+.136*sin(phase),-.08);
  float window=ramp(.078,.007,abs(ref.x+.43*ref.y-strip.x))*ramp(.63,.145,abs(ref.y-.34));
  vec3 shine=vec3(.51,.81,1.)*window+vec3(2.71,1.68,.86)*pow(sat(dot(ref,normalize(vec3(-.52,.46,1.)))),43.);
  vec3 facets=vec3(.68,.034,.036)*pow(sat(sin(3.*a2+.2*t)),9.)*ramp(.01,.87,rad);
  gl_FragColor=vec4(light+facets+shine+edge*vec3(.6,.15,.25),1.);`)
}
