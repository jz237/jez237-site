// The transmitted branch uses analytic Snell rays through both glass shells
// and reprojects against the current frame's depth. Fade to the conservative
// thin-shell approximation near silhouettes and out-of-frame samples.
export const spectra=`
 uniform highp sampler3D currents;
 uniform sampler2D condensate;
 uniform float spectral,phantom,spill,afterlight;
 uniform vec4 heatSource[4];
 vec3 wallNormal(vec3 p){return normalize(vec3(p.x,0.,p.z));}
 vec2 projectRay(vec3 p,float aspect){
   vec3 v=transpose(axes)*(p-eye);
   return vec2(.5,.5+gateShift)-v.xy/(min(-.0001,v.z)*2.*tanF*vec2(aspect,1.));
 }
 vec2 snell(vec3 hit,vec3 incoming,vec3 N,float z,float aspect,float rear){
   vec3 d=refract(incoming,N,1./1.506);
   float d1=cyl(hit.xz,d.xz,.885,-1.);
   if(d1<.0)return vec2(0.);
   vec3 a=hit+d*d1;
   vec3 w=refract(d,wallNormal(a),1.506/1.334);
   if(dot(w,w)<.9)return vec2(0.);
   float d2=cyl(a.xz,w.xz,.885,1.);
   vec3 b=a+w*max(0.,d2);
   vec3 u=refract(w,-wallNormal(b),1.334/1.506);
   vec3 c=b+u*max(0.,cyl(b.xz,u.xz,.922,1.));
   vec3 o=refract(u,-wallNormal(c),1.506);
   if(dot(o,o)<.9)rear=0.;
   vec3 start=mix(a,c,rear),v=normalize(mix(w,o,rear));
   vec3 pos=start+v*max(0.,(z+dot(start-eye,axes[2]))/max(.38,-dot(v,axes[2])));
   vec2 shift=projectRay(pos,aspect)-st;
   return shift*min(1.,.058/max(.0001,length(shift)));
 }
 vec3 shafts(vec3 a,vec3 b,float len,vec3 D){
   vec3 beam=normalize(-vec3(lamp.x,.06,lamp.z));
   float phase=.49+.53*pow(sat(dot(-beam,D)),4.);
   float total=0.;
   for(int i=0;i<7;i++){
    vec3 q=mix(a,b,(float(i)+.5)/7.);
    vec3 from=q-lamp;
    float slope=dot(from,beam);
    vec3 dist=from-slope*beam;
    vec2 cells=dist.xy*.84+q.z*.28;
    float wob=texture(currents,clamp(q*.5+.5,.0,1.)).w-.502;
    float curtain=texture2D(mapBio,cells*.31+vec2(time*.016,wob*.04)).g;
    float ray=peak(length(dist.xz)/(.082+.131*slope+.064*curtain));
    total+=(.015+ray*(.177+.45*curtain+.043*abs(wob)))*peak(dist.y*1.34)*sat((slope-.68)*1.2);
   }
   return vec3(.57,.85,.96)*min(len,2.)*(total/7.)*lit*phase;
 }
 vec3 iron(float t){
   vec3 c=mix(vec3(.008,.006,.024),vec3(.07,.018,.25),smoothstep(.05,.29,t));
   c=mix(c,vec3(.58,.037,.074),smoothstep(.27,.55,t));
   c=mix(c,vec3(1.,.28,.027),smoothstep(.51,.76,t));
   c=mix(c,vec3(1.,.93,.52),smoothstep(.69,.93,t));
   return mix(c,vec3(1.44,1.45,1.23),smoothstep(.93,1.21,t));
 }
 vec3 instrument(vec3 col,vec3 coord,float glass,float body,float z){
   float lum=dot(col,vec3(.226,.656,.118));
   if(spectral<1.5){
    float thermal=.071+.162*sqrt(max(0.,lum))+.063*max(0.,-coord.y);
    if(body>.5){
     thermal+=.148+min(.34,max(0.,col.r-col.b)*.57);
     for(int i=0;i<3;i++){
      vec3 d=coord-heatSource[i].xyz;
      float sep2=max(.0,dot(d,d)-.89*sq(dot(d,axes[2])));
      thermal+=(.43+.34*heatSource[i].w)*exp(-sep2*43.);
     }
     if(heatSource[3].w>.001){
       vec3 offset=coord-heatSource[3].xyz;
       float radius2=max(.0,dot(offset,offset)-.85*sq(dot(offset,axes[2])));
       thermal+=heatSource[3].w*exp(-radius2*169.);
     }
     thermal+=.086*texture2D(mapBio,coord.xy*3.+coord.z*.3).r;
     thermal+=.074*abs(texture(currents,coord*.5+.5).w-.502);
    }
    float lampHeat=peak(length((coord-lamp)*vec3(5.,.89,5.)));
    return iron(thermal+.34*lampHeat+.18*sat(lum-1.));
   }
   vec3 baseline=vec3(.082,.043,.262)*sqrt(max(0.,lum));
   float glow=max(0.,col.g-.78*col.r)+.67*max(0.,col.b-col.r);
   return baseline+body*(col*vec3(.16,.32,.36)+vec3(.21,1.13,.68)*glow+vec3(.54,.153,.121)*sat(col.r-col.g));
 }
 // A short depth-buffer ray march along the wet steel floor. The sleeve
 // and overhead work strips move in the reflection, not just the cube.
 vec3 floorRay(vec3 color,vec3 p,vec3 dir,float ar){
  vec2 grain=texture2D(mapBio,p.xz*2.).gb-.17;
  vec3 rd=reflect(dir,normalize(vec3(.026*grain.x,1.,.032*grain.y)));
  vec3 result=color;float stride=.086;
  for(int i=0;i<16;i++){
    vec3 q=p+rd*stride;
    vec2 uv=projectRay(q,ar);
    if(any(lessThan(uv,vec2(.005)))||any(greaterThan(uv,vec2(.995))))break;
    float d=-dot(q-eye,axes[2])-depth(uv);
    if(d>0.&&d<.027+stride*.124){
     float vis=smoothstep(.0,.18,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)))*(1.-smoothstep(2.5,6.,stride));
     vec3 refl=texture2D(sceneMap,fieldUV(uv)).rgb;
     result=mix(result,min(refl,vec3(.98)),vis*(.073+.22*pow(1.-abs(dir.y),3.))*(1.-sat(grain.x)));
     break;
    }
    stride=stride*1.19+.046;
  }
  return result;
 }
`
