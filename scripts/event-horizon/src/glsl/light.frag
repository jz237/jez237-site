uniform highp sampler2D uSkyMap,uHit1,uHit2,uHit3;
// A reduced map uses nodes on pixel boundaries. Reject interpolation
// across a capture boundary, a disk image boundary or rapid angular
// compression. Retrace these pixels at native resolution.
vec4 interpolateCell(sampler2D tex,ivec2 cell,vec2 f,bool sky,inout bool refine){
  vec4 a=texelFetch(tex,cell,0), b=texelFetch(tex,cell+ivec2(1,0),0);
  vec4 c=texelFetch(tex,cell+ivec2(0,1),0), e=texelFetch(tex,cell+ivec2(1),0);
  vec3 dq=a.xyz-e.xyz,dp=b.xyz-c.xyz;
  vec2 r2=vec2(dot(dq.xy,dq.xy),dot(dp.xy,dp.xy));
  if(sky){
    r2+=vec2(sq(dq.z),sq(dp.z));
    refine=refine||max(r2.x,r2.y)>sq(.011);
  }else{
    float r=dot(a.xy,a.xy);
    refine=refine||max(r2.x,r2.y)>sq(.022)*r||
      dot(a.xy-b.xy,a.xy-b.xy)>sq(.022)*r||max(abs(dq.z),abs(dp.z))>.41;
  }
  return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
}
void sampleRays(vec3 d,Constants j,out RayMap dst){
  dst=RayMap(vec4(0),vec4(0),vec4(0),vec4(0));
  if(uSize==uTraceSize){
    ivec2 p=ivec2(gl_FragCoord.xy);
    dst=RayMap(texelFetch(uSkyMap,p,0),texelFetch(uHit1,p,0),texelFetch(uHit2,p,0),texelFetch(uHit3,p,0));
    return;
  }
  bool escape=escapeCone(j);
  bool refine=false;
  vec2 st=uv*(uTraceSize-1.);
  ivec2 p=ivec2(st);
  vec2 f=fract(st);
  vec4 sky=interpolateCell(uSkyMap,p,f,true,refine);
  if(escape!=(sky.w>0.))refine=true;
  vec4 a=interpolateCell(uHit1,p,f,false,refine);
  vec4 b=interpolateCell(uHit2,p,f,false,refine);
  vec4 c=interpolateCell(uHit3,p,f,false,refine);
  sky.w=escape?1./j.E:0.;
  RayMap rays=RayMap(sky,a,b,c);
  if(refine)rays=traceKerr(d);
  dst=rays;
}
uniform vec4 uLamps[12];
uniform float uLampPower[12],uLampEmission[12];
uniform bool uLampsOn;
layout(location=0) out vec4 color;
float fp(vec4 h){
  return min(1.,1.85*max(length(dFdx(h.xy)),length(dFdy(h.xy)))/max(.001,length(h.xy)));
}
vec3 lamps(vec3 d,vec3 delay,vec3 transmission){
  if(!uLampsOn)return vec3(0.);
  vec3 xyz=vec3(0.);
  for(int i=0;i<12;i++){
    vec4 lamp=uLamps[i];
    if(lamp.w<.000001)continue;
    float px=uMode==0?2.*uSpan.y/uSize.y:PI/uSize.y;
    float w=px*.67;
    vec2 delta;
    if(uMode==0){
      vec3 local=lamp.xyz*uView;
      if(local.z<=0.)continue;
      delta=(local.xy/local.z-(uv*2.-1.)*uSpan)/w;
    }else delta=vec2(distance(d,lamp.xyz)/w,0.);
    float q=length(delta);
    if(q>68.)continue;
    float psf=exp2(-q*q*1.02);
    if(!uTrue){
      // A finite-aperture wing and weak diffraction from the aperture
      // supports. Normalized in detector pixels, even on the wide lens.
      float spike=exp2(-1.73*sq(min(abs(delta.x),abs(delta.y))));
      psf+=.0016*exp2(-q*1.31)+.000056*exp2(-q*.55)
          +.000091*spike*exp2(-q*.428);
    }
    vec3 occlusion=mix(vec3(1.),transmission,step(vec3(uLampEmission[i]),delay));
    float power=psf*sq(.00134/w)*uLampPower[i]*occlusion.x*occlusion.y*occlusion.z;
    vec3 source=uTrue?planck(lamp.w*2450.)*1.82e-18:
      planck(lamp.w*11300.)+.0025*planck(lamp.w*52000.)+.000045*planck(lamp.w*95000.)
      +84.*planck(lamp.w*3100.)+1.58e6*planck(lamp.w*1390.);
    xyz+=source*power;
  }
  return displayGamut(xyz)*2.8;
}
void main(){
  vec3 d=viewRay(uv);
  Constants j=invariants(d);
  RayMap map;
  sampleRays(d,j,map);
  vec3 dx=dFdx(map.sky.xyz),dy=dFdy(map.sky.xyz);
  vec3 widths=vec3(fp(map.front),fp(map.back),fp(map.third));
  // Stratify only pixels whose projection covers a large piece of the
  // source sky or crosses a lensed disk edge. Use the unperturbed
  // differential to filter the sky at *every* tap, including at the rim.
  float span=max(length(dx),length(dy));
  float steep=max(widths.x,max(widths.y,widths.z));
  int samples=(uDetail>0 && uMode==0 && (span>.068 || steep>.24)) ? 5 : 1;
  vec3 radiance=vec3(0.);
  vec3 delay=vec3(-1.e10), transparency=vec3(1.);
  const vec2 taps[4]=vec2[4](vec2(.3,.15),vec2(-.15,.3),vec2(-.3,-.15),vec2(.15,-.3));
  for(int tap=0;tap<samples;tap++){
    if(tap>0) {
      vec3 ray=viewRay(uv+taps[tap-1]/uSize);
      map=traceKerr(ray);
      j=invariants(ray);
    }
    vec4 sky=map.sky;
    vec3 bg=vec3(0.);
    if(sky.w>0.)bg=skyLight(normalize(sky.xyz),sky.w,dx,dy);
    float transmission=1.;
    for(int layer=0;layer<(uDetail>0?3:2);layer++){
      vec4 e=layer==0?map.front:layer==1?map.back:map.third;
      if(e.xy==vec2(0.)||transmission<.000002)break;
      #ifdef TIDAL
      vec4 gas=tdLight(e,j,widths[layer]);
      if(uBaseDisk)gas+=(1.-gas.a)*diskRadiance(e,j,widths[layer]);
      #else
      vec4 gas=diskRadiance(e,j,widths[layer]);
      #endif
      if(tap==0){delay[layer]=e.z;transparency[layer]=1.-gas.a;}
      radiance+=transmission*gas.rgb;
      transmission*=1.-gas.a;
    }
    radiance+=transmission*bg;
  }
  vec3 col=radiance/float(samples)+lamps(d,delay,transparency);
  color=vec4(clamp(col,0.,20000.),1.);
}
