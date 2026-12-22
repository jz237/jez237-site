// Reconstruct a point on the visible surface from the same depth texture
// used for contact shading. No second camera or readback during motion.
export const optics = `
uniform mat4 worldFromNdc,ndcFromWorld;
uniform vec3 eyePosition;
uniform float shutter,spool,polish;
uniform bool hasTurbo,hasBlower,rayPhoto;
uniform sampler2D indirect;
vec3 worldAt(vec2 uv) {
  vec4 p=worldFromNdc*vec4(uv*2.-1.,textureLod(tDepth,uv,0.).x*2.-1.,1.);
  return p.xyz/p.w;
}
vec2 projectUV(vec3 p){
  vec4 clipPos=ndcFromWorld*vec4(p,1.);
  return .5+.5*clipPos.xy/clipPos.w;
}
vec2 rotor(vec2 r,float ratio){return vec2(r.y,-r.x)*ratio;}
vec3 exposure(vec2 uv,vec3 world,vec3 base,float depth){
  vec2 p=world.xy;
  vec2 v=vec2(.0);
  if(abs(world.z-3.55)<.16){
    if(length(p)<.47)v=rotor(p,1.);
    else if(length(p-vec2(0.,1.85))<.335)v=rotor(p-vec2(0.,1.85),1.40625);
    else if(length(p-vec2(-1.35,1.1))<.27)v=rotor(p-vec2(-1.35,1.1),1.8);
    else if(p.x<.48&&p.x>-1.61&&p.y<2.2&&p.y>-.47)
      v=p.x>.0?vec2(-.037,-.45):p.y>1.3?vec2(.4,.215):vec2(-.339,.306);
  }else if(abs(world.z+3.035)<.142 && length(p)<.83) v=rotor(p,1.);
  else if(abs(world.z-2.884)<.109 && length(p-vec2(0.,.95))<.434)v=rotor(p-vec2(0.,.95),.5);
  else if(hasTurbo&&abs(world.z-2.69)<.159){
    vec2 center=vec2(sign(p.x)*3.04,.49);
    if(length(p-center)<.29)v=rotor(p-center,sign(p.x)*spool);
  }else if(hasBlower&&abs(world.z-3.93)<.14&&abs(p.x)<.352){
    if(p.y>3.78)v=rotor(p-vec2(0.,3.78),1.);
    else if(p.y<0.)v=rotor(p,1.);
    else if(abs(p.x)>.28)v=vec2(0.,-.317*sign(p.x));
  }
  if(dot(v,v)<.000001)return base;
  // Short finite shutter, bounded in screen space to preserve edges.
  vec2 speed=projectUV(world+vec3(v*shutter,0.))-uv;
  speed*=min(1.,.017/max(.00001,length(speed)));
  vec3 sum=base;
  float count=1.;
  for(int k=1;k<=4;k++){
    vec2 shift=speed*(float(k)*.125);
    for(int signum=-1;signum<=1;signum+=2){
      vec2 sampleUV=uv+float(signum)*shift;
      float w=1.-smoothstep(.024,.136,abs(depth-zAt(sampleUV)));
      sum+=w*textureLod(tDiffuse,sampleUV,0.).rgb;
      count+=w;
    }
  }
  return sum/count;
}

// Short glossy reflections when moving. The still pass replaces these
// with full three-dimensional triangle tests, including offscreen parts.
vec3 nearby(vec2 uv,vec3 world,vec3 n,vec3 base) {
  vec3 incident=normalize(world-eyePosition);
  vec3 reflected=reflect(incident,n);
  float angle=clamp(-dot(n,incident),.0,1.);
  float spec=(.12+.29*pow(1.-angle,3.))*polish;
  float last=-1.;
  vec3 start=world+n*.016;
  for(int i=1;i<=14;i++){
    float stepLen=.012*float(i*i);
    vec4 checkPoint=ndcFromWorld*vec4(start+stepLen*reflected,1.);
    if(checkPoint.w<.0)break;
    vec2 q=checkPoint.xy/checkPoint.w*.5+.5;
    if(min(q.x,q.y)<.001||max(q.x,q.y)>.999)break;
    float delta=checkPoint.w-zAt(q);
    if(delta>.002 && last<0. && delta<.026+.015*float(i) && i>1){
      vec2 edge=min(q,1.-q);
      float weight=spec*smoothstep(0.,.08,min(edge.x,edge.y))*(1.-.25*stepLen);
      vec3 objectColor=textureLod(tDiffuse,q,.0).rgb;
      return mix(base,min(objectColor,vec3(2.2)),clamp(weight,.0,.47));
    }
    last=delta;
  }
  return base;
}
`;
