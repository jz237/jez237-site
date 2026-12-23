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
// A ray through the centre can miss the entire fifth image while a
// corner of the same pixel crosses it. Test the radial minimum over
// the detector footprint before consulting the coarser direction map.
bool nearRing(Constants j){
  if(uMode!=0 || uDetail==0 || !uDisk)return false;
  float disc=9.*j.K*j.K+8.*j.C*j.B;
  float v=2.*j.B/max(1.e-18,3.*j.K+sqrt(max(0.,disc)));
  float f=sq(j.E)+sq(v)*(-j.B+v*(2.*j.K+v*j.C));
  float width=fwidth(f);
  return j.E>0. && v>0. && v*uHole.y<1. && disc>0. && (1.-uEye.x*v)*j.dv<=0.
      && abs(f)<.84*width+.00015*sq(j.E);
}
void sampleRays(Constants j,bool ring,out RayMap dst,out float stepSize){
  stepSize=0.;
  dst=RayMap(vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),0.,vec2(0.));
  if(uSize==uTraceSize){
    ivec2 p=ivec2(gl_FragCoord.xy);
    vec4 sky=texelFetch(uSkyMap,p,0);
    float delay=sky.w;
    sky.w=dot(sky.xyz,sky.xyz)>.5 && j.E>0.?1./j.E:0.;
    dst=RayMap(sky,texelFetch(uHit1,p,0),texelFetch(uHit2,p,0),texelFetch(uHit3,p,0),vec4(0.),vec4(0.),delay,vec2(0.));
    if(ring || (uDetail>0 && dst.third.xy!=vec2(0.)))stepSize=ringInterval;
    return;
  }
  bool escape=escapeCone(j);
  bool refine=false;
  vec2 st=uv*(uTraceSize-1.);
  ivec2 p=ivec2(st);
  vec2 f=fract(st);
  vec4 sky=interpolateCell(uSkyMap,p,f,true,refine);
  float delay=sky.w;
  if(escape!=(dot(sky.xyz,sky.xyz)>.5))refine=true;
  vec4 a=interpolateCell(uHit1,p,f,false,refine);
  vec4 b=interpolateCell(uHit2,p,f,false,refine);
  vec4 c=interpolateCell(uHit3,p,f,false,refine);
  sky.w=escape?1./j.E:0.;
  // The four guaranteed MRT slots hold the sky and the first three
  // crossings. More distant orders are sparse. Recover these in place
  // with a smaller step, keeping the full path lengths on the ray.
  dst=RayMap(sky,a,b,c,vec4(0.),vec4(0.),delay,vec2(0.));
  if(ring || (uDetail>0 && c.xy!=vec2(0.)))stepSize=ringInterval;
  else if(refine)stepSize=uDetail>0?.72:1.;
}
const vec2 taps[8]=vec2[8](vec2(.32,.112),vec2(-.112,.32),vec2(-.32,-.112),vec2(.112,-.32),
      vec2(.43,-.277),vec2(.277,.43),vec2(-.43,.277),vec2(-.277,-.43));
int sampleCount(bool ring,RayMap map,vec3 widths,vec3 dx,vec3 dy){
  // Subdivide only regions of strong angular compression and fine
  // disk images. Keep the two footprint axes for the source filters.
  float span=max(length(dx),length(dy));
  float steep=max(widths.x,max(widths.y,widths.z));
  int samples=1;
  if(uDetail>0 && uMode==0){
    if(span>.043 || steep>.15)samples=5;
    if(ring || span>.192 || steep>.55 || map.fourth.xy!=vec2(0.))samples=9;
  }
  return samples;
}
uniform vec4 uLamps[12];
uniform float uLampPower[12],uLampEmission[12];
uniform int uLampCount,uLayers;
layout(location=0) out vec4 color;
float fp(vec4 h){
  return min(1.,1.85*max(length(dFdx(h.xy)),length(dFdy(h.xy)))/max(.001,length(h.xy)));
}
// The narrow diameter of the projected foreground pixel. The area
// divided by the long diameter keeps vertical wisps visible on a
// grazing ray without aliasing them in an unresolved image.
float transverse(vec4 h){
  vec2 dx=dFdx(h.xy),dy=dFdy(h.xy);
  float span=length(h.xy)*max(length(dx),length(dy));
  return min(1.,1.85*abs(dx.x*dy.y-dx.y*dy.x)/max(1.e-15,span));
}
vec3 lamps(vec3 d,vec3 delay,vec3 transmission,vec2 farTime,vec2 farThrough){
  if(uLampCount==0)return vec3(0.);
  vec3 xyz=vec3(0.);
  for(int i=0;i<uLampCount;i++){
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
    vec2 rear=mix(vec2(1.),farThrough,step(vec2(uLampEmission[i]),farTime));
    float power=psf*sq(.00134/w)*uLampPower[i]*occlusion.x*occlusion.y*occlusion.z*rear.x*rear.y;
    vec3 source=uTrue?planck(lamp.w*2450.)*1.82e-18:
      planck(lamp.w*11300.)+.014*planck(lamp.w*33900.)
      +84.*planck(lamp.w*3100.)+1.58e6*planck(lamp.w*1390.);
    xyz+=source*power;
  }
  return displayGamut(xyz)*2.8;
}
void main(){
  vec3 d=viewRay(uv);
  Constants j=invariants(d);
  RayMap map;
  float retrace;
  bool ring=nearRing(j);
  sampleRays(j,ring,map,retrace);
  if(retrace>0.)traceKerr(d,retrace,vec2(0.),map);
  vec3 dx=dFdx(map.sky.xyz),dy=dFdy(map.sky.xyz);
  vec3 widths=vec3(fp(map.front),fp(map.back),fp(map.third));
  float shortAxis=transverse(map.front);
  vec2 rearWidth=vec2(fp(map.fourth),fp(map.fifth));
  int samples=sampleCount(ring,map,widths,dx,dy);
  float cone=inversesqrt(float(samples));
  vec3 radiance=vec3(0.);
  vec3 delay=vec3(-1.e10), transparency=vec3(1.);
  vec2 farTime=vec2(-1.e10), farThrough=vec2(1.);
  // The first column is already filtered over its own pixel. Keep
  // it stable when a much more distant image needs extra samples.
  // Only share a footprint on the same continuous piece of gas.
  vec4 primary=vec4(0.);
  vec2 centre=map.front.xy;
  float reuse=1.-smoothstep(.03,.052,widths.x);
  for(int tap=0;tap<samples;tap++){
    if(tap>0) {
      vec3 ray=viewRay(uv+taps[tap-1]/uSize);
      traceKerr(ray,samples==9?ringInterval:.72,taps[tap-1],map);
      j=invariants(ray);
    }
    refineTerminal(map,tap==0?vec2(0.):taps[tap-1]);
    vec4 sky=map.sky;
    vec3 bg=vec3(0.);
    if(sky.w>0.)bg=skyLight(normalize(sky.xyz),sky.w,cone*dx,cone*dy,uHole.w+map.skyTime);
    float transmission=1.;
    for(int layer=0;layer<uLayers;layer++){
      vec4 e=layer==0?map.front:layer==1?map.back:layer==2?map.third:layer==3?map.fourth:map.fifth;
      float footprint=layer<3?widths[layer]:rearWidth[layer-3];
      if(layer>=3)footprint=max(.021,footprint);
      // A highly wound background does not increase the resolving
      // power of the detector on a smooth foreground sheet.
      footprint*=mix(1.,max(.46,cone),smoothstep(.04,.15,footprint));
      if(e.xy==vec2(0.)||transmission<.000002)break;
      float angular=layer==0?shortAxis:footprint;
      #ifdef TIDAL
      vec4 gas=tdLight(e,j,footprint);
      if(uBaseDisk)gas+=(1.-gas.a)*diskRadiance(e,j,footprint,angular);
      #else
      float share=layer==0 && tap>0 && dot(e.xy-centre,e.xy-centre)<.0025*dot(centre,centre)?reuse:0.;
      vec4 gas=primary;
      if(share<1.)gas=mix(diskRadiance(e,j,footprint,angular),primary,share);
      if(layer==0 && tap==0)primary=gas;
      #endif
      if(tap==0){
        if(layer<3){delay[layer]=e.z;transparency[layer]=1.-gas.a;}
        else{farTime[layer-3]=e.z;farThrough[layer-3]=1.-gas.a;}
      }
      radiance+=transmission*gas.rgb;
      transmission*=1.-gas.a;
    }
    radiance+=transmission*bg;
  }
  vec3 col=radiance/float(samples)+lamps(d,delay,transparency,farTime,farThrough);
  color=vec4(clamp(col,0.,20000.),1.);
}
