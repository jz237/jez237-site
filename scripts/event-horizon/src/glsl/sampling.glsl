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
    ivec2 p=ivec2(sensorPosition());
    vec4 sky=texelFetch(uSkyMap,p,0);
    float delay=sky.w;
    sky.w=dot(sky.xyz,sky.xyz)>.5 && j.E>0.?1./j.E:0.;
    dst=RayMap(sky,texelFetch(uHit1,p,0),texelFetch(uHit2,p,0),texelFetch(uHit3,p,0),vec4(0.),vec4(0.),delay,vec2(0.));
    if(ring || (uDetail>0 && dst.third.xy!=vec2(0.)))stepSize=ringInterval;
    return;
  }
  bool escape=escapeCone(j);
  bool refine=false;
  vec2 st=sensorUV()*(uTraceSize-1.);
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
