uniform vec4 uLamps[12];
uniform float uLampPower[12],uLampEmission[12];
uniform int uLampCount,uLayers;
layout(location=0) out vec4 color;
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
      delta=(local.xy/local.z-(sensorUV()*2.-1.)*uSpan)/w;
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

struct Cover { vec3 delay; vec3 transparency; vec2 farTime; vec2 farThrough; };
Cover clearRay(){
  return Cover(vec3(-1.e10),vec3(1.),vec2(-1.e10),vec2(1.));
}
// Each pixel and all its taps share this foreground transfer. The first
// column is already filtered over its own pixel. Only share it on the
// same continuous piece of gas, even when the background is unresolved.
float layers(RayMap map,Constants j,int tap,float cone,vec3 widths,vec2 rearWidth,
             float shortAxis,vec2 centre,bool primaryOnly,bool usePrimary,
             inout vec4 primary,inout Cover cover,inout vec3 radiance){
  float reuse=1.-smoothstep(.03,.052,widths.x);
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
    if(usePrimary && layer==0)share=1.;
    vec4 gas=primary;
    if(share<1.)gas=mix(diskRadiance(e,j,footprint,angular),primary,share);
    if(layer==0 && tap==0)primary=gas;
    #endif
    if(primaryOnly)break;
    if(tap==0){
      if(layer<3){cover.delay[layer]=e.z;cover.transparency[layer]=1.-gas.a;}
      else{cover.farTime[layer-3]=e.z;cover.farThrough[layer-3]=1.-gas.a;}
    }
    radiance+=transmission*gas.rgb;
    transmission*=1.-gas.a;
  }
  return transmission;
}
