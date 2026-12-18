// Short, hierarchical view-space rays. Hit confidence decays at disocclusions;
// below the horizon, retain the prefiltered studio reflection instead.
export const opticsSource=`
uniform vec3 beacon;
uniform vec2 lensSize;
uniform float moment;
float distanceAt(vec2 coord){
 return near*far/max(.00001,far-texture2D(depth,coord).r*(far-near));
}
vec3 locate(vec2 coord){
 float d=distanceAt(coord);return vec3((coord-.5)*lensSize*d,-d);
}
vec3 mirrors(vec3 hdr,vec2 uv,float z){
 vec3 P=vec3((uv-.5)*lensSize*z,-z);
 vec3 r=locate(uv+vec2(pixel.x,0.))-P,l=P-locate(uv-vec2(pixel.x,0.));
 vec3 a=locate(uv+vec2(0.,pixel.y))-P,b=P-locate(uv-vec2(0.,pixel.y));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(a.z)<abs(b.z)?a:b));
 vec3 I=normalize(P),R=reflect(I,N);
 float visibility=smoothstep(.06,.34,-dot(I,N));
 float fres=.081+.37*pow(1.-clamp(dot(-I,N),.0,1.),3.);
 float occlusion=0.,credit=0.;
 vec2 hitUV=vec2(.5);
 float previous=.003;
 for(int i=1;i<=24;i++){
  float t=float(i)/24.;
  vec2 s=uv+pixel*vec2(-.71,.61)*(1.+t*t*61.);
  float rel=1.-distanceAt(s)/z;
  occlusion+=smoothstep(.001,.015,rel)*(1.-smoothstep(.035,.21,rel))*(1.-t);
  float u=.004+t*t*.65;
  vec3 X=P+R*z*u;
  vec2 p=.5+X.xy/(-X.z*lensSize);
  float diff=(-X.z-distanceAt(p))/z;
  if(credit==0. && diff>.0008 && diff<(.011+.056*t) && R.z<.46 && max(abs(p.x-.5),abs(p.y-.5))<.494){
   float lo=previous,hi=u;
   for(int j=0;j<4;j++){
    float m=(lo+hi)*.5;
    vec3 y=P+R*z*m;
    hitUV=.5+y.xy/(-y.z*lensSize);
    if(-y.z>distanceAt(hitUV))hi=m;else lo=m;
   }
   float edge=1.-smoothstep(.39,.495,max(abs(hitUV.x-.5),abs(hitUV.y-.5)));
   credit=edge*(1.-t)*smoothstep(.002,.019,length(hitUV-uv))*fres;
  }
  previous=u;
 }
 vec3 reflected=min(vec3(3.),texture2D(color,hitUV).rgb);
 return (hdr+visibility*credit*reflected)*(1.-.045*min(occlusion,9.));
}
vec3 shafts(vec2 uv){
 vec2 delta=beacon.xy-uv;
 float radius=length(delta*vec2(pixel.y/pixel.x,1.));
 float veil=0.,sum=0.;
 // The projecting apertures are actual holes in the live depth field.
 for(int i=0;i<18;i++){
  float t=(float(i)+.33)/18.;
  vec2 s=uv+delta*(t*.74);
  float open=smoothstep(.978,.99999,texture2D(depth,s).x);
  float x=max(abs(s.x-.5),abs(s.y-.5));
  float lum=dot(texture2D(color,s).rgb,vec3(.2126,.7152,.0722));
  veil+=open*(1.-smoothstep(.47,.5,x))*(.4+.6*t);
  sum+=min(3.,max(0.,lum-1.3))*(1.-t)*(1.-smoothstep(.475,.5,x));
 }
 float f=exp(-radius*4.2);
 vec3 shade=mix(vec3(.44,.67,1.),vec3(1.,.55,.21),smoothstep(2.,4.,moment)*(1.-smoothstep(9.,14.,moment)));
 return (min(veil,7.)*.014+sum*.009)*f*shade*beacon.z;
}
`
