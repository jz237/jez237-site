import * as T from './three.module.min.js';
import {copySight} from './lens.js';
import {mesh,vec,PI} from './shapes.js';
import {channels,flowGLSL,footprints} from './tracks.js';
import {impact} from './impact.js';
import {turbulence} from './cinders.js';
import {waxFields} from './resin.js';
import {knocks} from './sound.js';
import {polishGLSL,printGLSL,reflectionFields} from './polish.js';

// Copy only the pixels around a visible tumbler after the solid room has
// rendered. No duplicate room draw, uploaded photograph or readback.
export function lensFields(){
  return {...reflectionFields,room:{value:null},radius:{value:0},corner:{value:new T.Vector2()},span:{value:new T.Vector2()}};
}
export function capture(lens,u,r=.05,y=.076){
  const size=new T.Vector2(),corner=u.corner.value,span=u.span.value,centre=vec();
  let frame;
  lens.onBeforeRender=(renderer,scene,camera)=>{
    renderer.getDrawingBufferSize(size);
    centre.set(0,y,0).applyMatrix4(lens.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    const radius=.5*r*size.y*camera.projectionMatrix.elements[5]/Math.max(.048,-centre.z);
    const side=r>.1?(radius>231?1024:512):radius<47?256:radius<106?512:1024;
    const w=Math.min(size.x,side),h=Math.min(size.y,side);
    if(!frame||span.x!==w||span.y!==h){
      if(frame)frame.dispose();
      frame=new T.FramebufferTexture(w,h);
      frame.magFilter=frame.minFilter=T.LinearFilter;
      u.room.value=frame;span.set(w,h);
    }
    if(u.basis)u.basis.value.setFromMatrix4(lens.matrixWorld);
    u.radius.value=radius;
    centre.applyMatrix4(camera.projectionMatrix);
    corner.set(Math.round((centre.x+1)*.5*size.x-w*.5),Math.round((centre.y+1)*.5*size.y-h*.5));
    corner.x=T.MathUtils.clamp(corner.x,0,size.x-w);
    corner.y=T.MathUtils.clamp(corner.y,0,size.y-h);
    copySight(renderer,frame,corner);
  };
}
// The liquid is a separate surface. The same height field is used by
// rays coming through the wall, including the rise at the meniscus.
const liquid=`
uniform vec3 levelNormal;
uniform float pulse,age,surfaceY;
const float taper=.066225166, inner=.03632, foot=.011;
const float waterline=.099, topY=.151, ior=1.517, aqua=1.333;
float fill(vec2 x){
  vec2 q=x/.04288;
  float r=length(q),a=age*31.;
  float low=dot(levelNormal.xz,x)/levelNormal.y;
  float high=pulse*(.00184*cos(r*13.4-a+.71*q.x+.14*q.y)+.0021*sin(a*.67)*q.x);
  float lip=smoothstep(.91,1.02,r+taper*(low-high)/.04288);
  return surfaceY-low+high+.00128*lip*lip;
}
vec3 gradientAt(vec2 x){
  vec2 e=vec2(.00021,0.);
  return normalize(vec3(fill(x-e)-fill(x+e),2.*e.x,fill(x-e.yx)-fill(x+e.yx)));
}`;
const cupVS=`
varying vec3 wall,p,place;
void main(){
  wall=normal;p=position;place=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const topVS=`
varying vec3 wall,p,place;
${liquid}
void main(){
  vec2 x=vec2(position.x,-position.y),q=x;
  for(int i=0;i<2;i++)q=x*(inner+taper*fill(q))/.04288;
  float y=fill(q);
  p=vec3(q.x,y,q.y);wall=gradientAt(q);
  vec4 v=vec4(q.x,-q.y,y-waterline,1.);
  place=(modelMatrix*v).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*v;
}`;
// Intervals in real metres along the two capped cones of the vessel.
// Both walls bend the ray. A water/air crossing can reflect it back
// downwards, especially when looking up at the cup from the floor.
const cupFS=`
uniform float embers,exposure;
${polishGLSL}
${printGLSL}
${liquid}
uniform sampler2D room;
uniform vec2 corner,span;
uniform mat3 basis;
uniform float radius;
varying vec3 wall,p,place;
vec2 section(vec3 x,vec3 v,float r0,float floorY){
  float vy=abs(v.y)<.000001?.000001:v.y;
  vec2 t=(vec2(floorY,topY)-x.y)/vy;
  if(vy<0.)t=t.yx;
  float r=r0+taper*x.y,s=taper*vy;
  float a=dot(v.xz,v.xz)-s*s,b=dot(x.xz,v.xz)-r*s,c=dot(x.xz,x.xz)-r*r;
  float d=b*b-a*c;
  if(d<0.)return vec2(9.,-9.);
  float q=-b-(b<0.?-1.:1.)*sqrt(d);
  vec2 u=vec2(q/(abs(a)>.00000001?a:.00000001),c/(abs(q)>.00000001?q:.00000001));
  if(u.x>u.y)u=u.yx;
  if(a>=0.)return vec2(max(t.x,u.x),min(t.y,u.y));
  return vy>0.?vec2(max(t.x,u.y),t.y):vec2(t.x,min(t.y,u.x));
}
vec3 boundary(vec3 x,float floorY){
  if(x.y<floorY+.000008)return vec3(0.,-1.,0.);
  if(x.y>topY-.000008)return vec3(0.,1.,0.);
  return normalize(vec3(normalize(x.xz).x,-taper,normalize(x.xz).y));
}
// At the bottom both faces have a radius. Treating them as two flat
// planes sends a whole band of near-critical rays to the same ceiling
// texel. The foot ring surrounds a shallow (1.5 mm) recessed punt.
vec3 innerNormal(vec3 p0){
  vec3 n=boundary(p0,foot);
  if(p0.y<.0162){
    float r=length(p0.xz);
    vec2 v=vec2(max(r-.0321,0.),min(-.000001,p0.y-.0162));
    n=normalize(vec3(v.x*p0.x/max(r,.0001),v.y,v.x*p0.z/max(r,.0001)));
  }
  return n;
}
vec3 glassEnd(inout vec3 x,vec3 d,inout float thickness){
  float t=clamp(section(x,d,.04,0.).y,0.,.195);
  vec3 y=x+t*d,n=-boundary(y,0.);
  if(y.y<.000008&&d.y<-.012){
    float lo=max(0.,t+.0015/d.y),hi=t;
    // Solve for the point on the concave underside, rather than pulling
    // the ray vertically to the nominal glass/air interface.
    for(int j=0;j<7;j++){
      float a=.5*(lo+hi);
      vec3 z=x+d*a;
      float h=.0015*(1.-smoothstep(.026,.036,length(z.xz)));
      if(z.y>h)lo=a;else hi=a;
    }
    t=.5*(lo+hi);y=x+t*d;
    float r=length(y.xz),k=clamp((r-.026)*100.,0.,1.);
    vec2 tilt=.90*k*(1.-k)*y.xz/max(.0001,r);
    n=normalize(vec3(tilt.x,1.,tilt.y));
  }
  if(y.y<.00294&&length(y.xz)>.038){
    vec2 a=normalize(y.xz)*(length(y.xz)-.038);
    n=normalize(vec3(-a.x,.00294-y.y,-a.y));
  }
  x=y;thickness+=t;
  return n;
}
float fres(float d,float f){
  float q=1.-clamp(d,0.,1.);
  return f+(1.-f)*q*q*q*q*q;
}
vec3 bent(vec3 d,vec3 n,float ratio,inout float trapped){
  vec3 v=refract(d,n,ratio);
  if(dot(v,v)<.5){trapped+=1.;return reflect(d,n);}
  return v;
}
vec3 shine(vec3 hit,vec3 d,float softness){
  vec3 v=basis*d;
  vec3 light=environmentAt(hit,v,softness,true);
  // Restore a little of the range lost by the LDR local room probe.
  float lamp=max(0.,dot(v,normalize(vec3(-3.14,1.194,1.55)-hit)));
  float fire=max(0.,dot(v,normalize(vec3(3.1,.52,-2.55)-hit)));
  float moon=max(0.,dot(v,normalize(vec3(3.7,1.83,3.11)-hit)));
  light+=vec3(1.,.63,.291)*(pow(lamp,263.)*1.53+pow(fire,108.)*embers*.71);
  // The east window is the room's large soft source. Project the real
  // four-by-four frame, with increasingly blurred panes at grazing angles.
  vec2 uv=((hit.zy+(3.828-hit.x)*v.zy/max(.03,v.x))-vec2(3.11,1.875))/vec2(2.24,1.99);
  vec2 frame=1.-smoothstep(vec2(.39),vec2(.57),abs(uv));
  vec2 bars=1.-smoothstep(vec2(.363),vec2(.494),abs(fract(4.*uv)-.5));
  float window=frame.x*frame.y*step(.01,v.x)*(.34+.66*bars.x*bars.y);
  light+=vec3(.61,.793,1.)*(window*.745+pow(moon,84.)*.93+pow(moon,8.)*.196);
  // Soft sky bounced from the ceiling, including on the curved lip.
  light+=vec3(.136,.171,.223)*smoothstep(-.54,.6,v.y);
  return light;
}
vec3 transmitted(vec3 hit,vec3 d,vec3 incoming,float path,float trap){
  // Follow sharp changes of direction out of the viewport with the
  // table probe; keep the actual moving paw and wood in shallow rays.
  vec3 outAt=place+basis*(hit-p);
  vec3 reflected=shine(outAt,d,.34+min(1.,trap)*.59);
  vec3 src=(viewMatrix*vec4(place,1.)).xyz;
  vec3 delta=mat3(viewMatrix)*basis*(hit-p+d*(.123+.167*min(1.,path*31.)));
  vec2 shift=(delta.xy-src.xy*(delta.z/src.z))*radius*20.*(-src.z/max(.025,-src.z-delta.z));
  vec2 uv=(gl_FragCoord.xy-corner+shift)/span;
  float crop=1.-smoothstep(.417,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
  float keep=crop*smoothstep(.41,.984,dot(d,incoming))*(.955-.291*smoothstep(.0,.045,path));
  vec3 bg=texture2D(room,clamp(uv,.001,.999)).rgb;
  return mix(reflected,bg,keep);
}
void main(){
  vec3 D=normalize((place-cameraPosition)*basis);
  vec3 N=normalize(wall);
  if(dot(D,N)>0.)N=-N;
  float arc=atan(p.x,p.z);
  float mark=printAt(vec2(arc*.047+.039,p.y-.083),.41)+.67*printAt(vec2(arc*.047+.064,p.y-.061),-.27);
  float c=clamp(-dot(D,N),0.,1.);
  float trapped=0.,wetPath=0.,thickness=0.,line=0.;
  float surfaceWeight=0.;vec3 behind=vec3(0.);
  bool cavity=false,wet=false,exitAir=false;
  vec3 x=p,d;
  #ifdef SURFACE
    float fr=fres(c,.02037);
    d=refract(D,N,1./aqua);
    cavity=true;wet=true;mark=0.;
  #else
    // Slightly uneven blown glass, not fixed highlights painted on it.
    float broad=.0023*sin(17.*arc+p.y*13.)+.00157*sin(9.*arc-21.*p.y);
    N=normalize(N+vec3(N.z*broad,.00148*sin(87.*p.y+3.*arc),-N.x*broad));
    float fr=fres(c,.0421);
    d=refract(D,N,1./ior);
    vec2 core=section(x,d,inner,foot);
    if(core.x>.000001&&core.x<core.y-.000001&&core.x<section(x,d,.04,0.).y){
      x+=core.x*d;thickness+=core.x;
      vec3 n=innerNormal(x);
      float above=x.y-fill(x.xz);
      wet=above<0.;
      line=1.-smoothstep(.00005,.00081+min(.002,fwidth(above)),abs(above));
      d=bent(d,n,ior/(wet?aqua:1.),trapped);
      cavity=trapped==0.;
    }
  #endif
  if(cavity){
    float t=clamp(section(x,d,inner,foot).y,0.,.195);
    vec3 last=x+t*d;
    float a=x.y-fill(x.xz),b=last.y-fill(last.xz);
    if((wet&&b>.000017)||(!wet&&b<-.000017)){
      float z=clamp(t*a/(a-b),0.,t);
      vec3 y=x+d*z;
      float dist=y.y-fill(y.xz);
      float across=dot(levelNormal,d)/levelNormal.y;
      if(abs(across)>.035)z=clamp(z-dist/across,0.,t);
      x+=z*d;if(wet)wetPath+=z;
      vec3 n=gradientAt(x.xz)*(wet?-1.:1.);
      float prev=trapped;
      behind=shine(place+basis*(x-p),reflect(d,n),.53+.31*pulse);
      surfaceWeight=fres(-dot(d,n),.02037);
      line+=.63*max(0.,dot(n,normalize(vec3(.47,.87,.22))));
      d=bent(d,n,wet?aqua:1./aqua,trapped);
      if(prev==trapped)wet=!wet;else surfaceWeight=0.;
      t=clamp(section(x,d,inner,foot).y,0.,.195);
      line+=.07;
    }
    x+=t*d;if(wet)wetPath+=t;
    if(x.y>=topY-.000009)exitAir=true;
    else d=refract(d,-innerNormal(x),(wet?aqua:1.)/ior);
  }
  if(!exitAir){
    // Do not sample the room while a ray is still inside the foot.
    // Most pixels leave on the first pass. A critical-angle reflection
    // can return through the water or travel the length of the base.
    for(int pass=0;pass<4;pass++){
      vec3 n=glassEnd(x,d,thickness);
      float was=trapped;
      d=bent(d,n,ior,trapped);
      if(trapped==was)break;
      vec2 w=section(x,d,inner,foot);
      if(w.x<=.000002||w.x>=w.y-.000002||w.x>=section(x,d,.04,0.).y)continue;
      x+=w.x*d;thickness+=w.x;
      bool submerged=x.y<fill(x.xz);
      was=trapped;
      d=bent(d,innerNormal(x),ior/(submerged?aqua:1.),trapped);
      if(was!=trapped)continue;
      float reach=clamp(section(x,d,inner,foot).y,0.,.195);
      vec3 y=x+reach*d;
      float a=x.y-fill(x.xz),b=y.y-fill(y.xz);
      if(a*b<0.){
        float k=clamp(reach*a/(a-b),0.,reach);
        x+=k*d;if(submerged)wetPath+=k;
        was=trapped;
        d=bent(d,gradientAt(x.xz)*(submerged?-1.:1.),submerged?aqua:1./aqua,trapped);
        if(was==trapped)submerged=!submerged;
        reach=clamp(section(x,d,inner,foot).y,0.,.195);
      }
      x+=reach*d;if(submerged)wetPath+=reach;
      if(x.y>=topY-.000009)break;
      d=refract(d,-innerNormal(x),(submerged?aqua:1.)/ior);
    }
  }
  vec3 bg=transmitted(x,d,D,wetPath,trapped);
  vec3 refl=shine(place,reflect(D,N),.34+.48*mark);
  float heel=smoothstep(.009,.046,thickness);
  bg*=exp(-vec3(1.83,.62,.41)*wetPath-vec3(4.56,1.18,1.76)*thickness);
  bg+=vec3(.009,.017,.023)*min(1.,wetPath*16.);
  // Beer absorption and dielectric mixing, in approximate linear light.
  fr=clamp(fr+(.031+.137*heel+.165*line+.083*trapped)*(1.-fr),0.,1.);
  // Secondary reflections at the far face, and spectral return from
  // polished arcs at the rolled lip and the foot. Anti-alias the edge
  // when a complete profile is smaller than a display pixel.
  vec3 reverse=shine(place,reflect(-D,N),.86);
  float roll=smoothstep(.1478,.1506,p.y)+1.-smoothstep(.0001,.0033,p.y);
  float prism=roll*.58+.28*line+.063*heel+.039;
  float edge=(1.-c)*(1.-c);
  bg=mix(bg,behind,surfaceWeight);
  vec3 col=sqrt(mix(bg*bg,refl*refl,fr)+reverse*reverse*prism*.391);
  vec3 pale=vec3(.628,.783,.928);
  col+=pale*((.083+.097*edge)*roll+.092*line+.023*heel+.05*edge);
  col+=vec3(.16,.194,.203)*mark*.709;
  gl_FragColor=vec4(col,1.);
}`;
export function crystal(cup,frame=null){
  const up=vec(0,1,0),inv=new T.Quaternion();
  const u={...lensFields(),age:{value:0},pulse:{value:0},basis:{value:new T.Matrix3()},levelNormal:{value:up},surfaceY:{value:.099}};
  // Wall and heel dimensions match the eventual curved shards. Round
  // over the drinking edge, bottom punt and inside radius separately.
  const profile=[
    [.00001,.0015],[.026,.0015],[.031,.00137],[.035,.00035],[.036,0],[.038,0],
    [.03893,.00016],[.03966,.00071],[.04008,.00164],[.04019,.00294],
    [.0407,.01057],[.04657,.0993],[.04985,.14884],
    [.04979,.14963],[.04954,.15024],[.04904,.15071],[.0484,.15098],[.0479,.151],
    [.0473,.15088],[.04678,.15058],[.04641,.15011],[.04621,.14956],
    [.04616,.14858],[.04288,.099],[.03738,.0162],[.03718,.01476],
    [.03678,.01331],[.0359,.01213],[.03443,.01134],[.03241,.01104],[.029,.011],[.00001,.011]
  ].map(p=>new T.Vector2(...p));
  const lens=mesh(cup,new T.LatheGeometry(profile,112),new T.ShaderMaterial({
    vertexShader:cupVS,fragmentShader:cupFS,uniforms:u,transparent:true,depthWrite:true
  }));
  lens.name='Tumbler';lens.renderOrder=2;
  capture(lens,u);
  const top=mesh(cup,new T.RingGeometry(.000001,.04288,90,28),new T.ShaderMaterial({
    vertexShader:topVS,fragmentShader:cupFS,defines:{SURFACE:1},uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:true
  }),0,.099,0);
  top.name='Meniscus';top.rotation.x=-PI/2;top.renderOrder=3;top.material.forceSinglePass=true;
  const taper=.066225166,radius=.03632+taper*.099;
  const wave=Math.sqrt(9.81*1.841/radius*Math.tanh(1.841*.088/radius));
  return (t,contact=null,quiet=false,travel=null)=>{
    const age=t-(t>=knocks[2]?knocks[2]:t>=knocks[1]?knocks[1]:knocks[0]);
    u.age.value=Math.max(0,age);u.pulse.value=age<0?0:Math.exp(-3.67*age);
    up.set(0,1,0).applyQuaternion(inv.copy(cup.parent.quaternion).invert());
    // First lateral mode of a circular vessel. Inertia piles the water
    // up on the paw side, then sends a crest to the opposite wall.
    const k=contact===null?-1:t-contact;
    const impulse=dt=>dt<=0?0:Math.sin(wave*dt)*Math.exp(-4.47*dt);
    const side=k>0&&!quiet&&travel?(.488*impulse(k)-.214*impulse(k-.057))/travel.length():0;
    up.set(up.x*.689,.78+.22*Math.max(0,up.y),up.z*.689);
    if(side)up.addScaledVector(travel,side);
    up.normalize();
    // A tilted plane cuts a larger ellipse out of a taper. Preserve the
    // volume of the frustum rather than pinning its centre at 99 mm.
    const slope2=(up.x**2+up.z**2)/up.y**2;
    u.surfaceY.value=.099-radius*taper*slope2/(1+Math.sqrt(1-taper*taper*slope2));
    if(frame){frame.level=u.surfaceY.value;frame.normal.copy(up)}
    return u.pulse.value;
  };
}

// Thin cork round within the existing burnished brass edge. The pool
// of light is clipped to the upper tier, not pasted over the table lip.
export function coaster(scene,anchor){
  const [x,y,z]=anchor;
  const settings={...reflectionFields,rest:{value:1},wave:{value:0}};
  const pad=mesh(scene,new T.CylinderGeometry(.0438,.0438,.00161,66),new T.ShaderMaterial({
    uniforms:settings,vertexShader:`varying vec2 v;
      void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float rest,exposure;
      float grain(vec2 x){
        vec3 p=fract(vec3(floor(x).xyx)*vec3(.1031,.1169,.1231));
        p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
      }
      void main(){
        float r=length(v);
        float pores=grain(v*713.)*.28+grain(v*2091.)*.47+grain(v*271.)*.25;
        vec3 cork=vec3(.372,.243,.162)*(.607+.64*pores);
        cork*=1.-rest*(.42+.24*smoothstep(.031,.039,r))*(1.-smoothstep(.039,.043,r));
        cork*=.76+.24*smoothstep(.0,.002,abs(r-.036));
        gl_FragColor=vec4(cork*sqrt(exposure),1.);
      }`
  }),x,y-.000855,z);
  pad.name='Cork coaster';
  const glow=mesh(scene,new T.PlaneGeometry(.227,.224),new T.ShaderMaterial({
    uniforms:settings,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v; void main(){
      v=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 v;uniform float rest,wave,embers,exposure;
      float fold(vec2 p,float spread){
        float u=abs(p.y*.93+p.y*wave*.078)+p.x*.02;
        float near=p.x-.044;
        float ridge=spread*pow(smoothstep(-.013,.056,near),1.5);
        float drop=smoothstep(.037,.057,p.x)*(1.-smoothstep(.066,.111,p.x));
        return drop*(.173*exp(-4320.*u*u)+.68*exp(-128700.*(u-ridge)*(u-ridge)));
      }
      void main(){
        if(length(v-vec2(.231,.178))>.319||length(v)<.044)discard;
        vec2 p=mat2(.981,.191,-.191,.981)*v;
        vec2 q=mat2(-.931,.365,-.365,-.931)*v;
        vec3 light=vec3(.364,.213,.102)*fold(p,.016+.003*wave)+vec3(.236,.341,.421)*fold(q,.022);
        gl_FragColor=vec4(light*sqrt(exposure),rest);
      }`
  }),x,y-.00118,z);
  glow.rotation.x=-PI/2;glow.renderOrder=1;glow.name='Focused lamplight';
  return (pre,t,pulse)=>{
    settings.rest.value=1.-Math.min(1,pre*1.13);
    settings.wave.value=t>=0?Math.sin(31*t)*pulse:0;
    glow.visible=settings.rest.value>.008;
  };
}

// View-dependent streaks break the orange reflection into little waves.
// The boundary is an imperfect sheet of water, rather than a blue disc.
export function spill(bits,fire,frame){
  const motion={value:1},age={value:0},extent={value:new T.Vector2(.53,.224)};
  const flow=channels(bits),marks=footprints(bits,flow);
  const splash=impact(bits,frame,lensFields(),capture);
  const pool=mesh(bits,new T.PlaneGeometry(2.34,1.047),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{...reflectionFields,...waxFields(bits.parent),motion,age,extent,tip:flow.tip,streams:flow.streams,dip:flow.ripple,fire:{value:vec(...fire)}},
    vertexShader:`
      varying vec3 place;
      varying vec2 q;
      void main(){
        q=vec2(position.x,-position.y);
        place=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(place,1.);
      }`,
    fragmentShader:`
      varying vec3 place;
      varying vec2 q;
      uniform float age,embers,exposure,motion,polish;
      uniform mat4 across;
      uniform sampler2D wax;
      ${polishGLSL}
      uniform vec3 fire,dip;
      uniform vec2 extent;
      ${turbulence}
      ${flowGLSL}
      void main(){
        vec2 loc=q/extent;
        float r=length(loc);
        float a=atan(loc.y,loc.x);
        float edge=.893+.054*cos(3.*a+1.1)+.032*sin(6.*a-.8)+.023*cos(11.*a);
        float sheet=(r-edge)*extent.y;
        float river=channel(vec2(q.x,place.z));
        // Water advances around open pores in the oak, rather than a
        // solid outline. Pin the small disturbances in board coordinates.
        float grain=sin(q.y*563.+sin(q.x*57.13))+.48*cos(932.*q.y+89.*q.x);
        float sd=min(sheet,river)+grain*.00054+.00127*sin(111.*q.x+25.*q.y);
        vec2 dx=dFdx(q),dy=dFdy(q),ds=vec2(dFdx(sd),dFdy(sd));
        float det=dx.x*dy.y-dx.y*dy.x;
        vec2 g=vec2(dy.y*ds.x-dx.y*ds.y,dx.x*ds.y-dy.x*ds.x);
        vec2 outward=g*sign(det)/max(length(g),1.e-11);
        float aa=clamp(fwidth(sd)*.604,.00021,.0037);
        if(sd>=aa)discard;
        float activeTime=age*motion;
        float sweep=mix(1.,smoothstep(.005,.05,age),motion);
        float cover=(1.-smoothstep(-aa,aa,sd))*sweep;
        float rim=smoothstep(-.0031-aa,.00038,sd);
        float thin=smoothstep(-.012,.009,sheet);
        float ripple=sin(33.*r-20.*activeTime)*exp(-1.84*age)*(1.-smoothstep(.82,1.,r));
        float dt=max(0.,age+${knocks[3].toFixed(3)}-dip.z);
        vec2 toe=place.xz-dip.xy;
        float wave=length(toe)-dt*.381;
        float wake=sin(294.*wave)*exp(-514.*wave*wave-3.88*dt);
        vec2 toward=normalize(fire.xz-place.xz);
        vec2 zone=vec2(dot(q,toward),dot(q,vec2(-toward.y,toward.x)));
        float calm=.112+.888*exp(-1.447*age);
        vec2 locus=zone*vec2(14.,11.)+vec2(activeTime*.716,0.);
        float roll=field2(locus)-.5,swirl=field2(locus.yx*2.13-.268*activeTime)-.5;
        float crest=field2(vec2(zone.y*32.+.73*roll,zone.x*71.+swirl*2.1-activeTime*2.471))-.5;
        float capillary=sin(zone.x*156.+roll*8.46+activeTime*4.48+2.76*swirl);
        float stripes=1.51*roll+1.44*swirl+2.19*crest+(.166+.38*calm)*capillary;
        vec2 bend=clamp(loc,-1.,1.)*(.089*ripple+.045*calm*stripes)*motion;
        bend+=.092*wake*toe/max(.003,length(toe))*motion+.0026*grain;
        vec3 n=normalize(vec3(bend.x,1.,bend.y)+vec3(outward.x,0.,outward.y)*rim*.618);
        vec3 eye=normalize(cameraPosition-place),ray=reflect(-eye,n);
        float glancing=pow(1.-clamp(dot(n,eye),0.,1.),4.8);
        vec3 reflected=environmentAt(place,ray,.741,true);
        vec4 a0=across*vec4(place.x,.0,place.z,1.);
        vec2 uv=.5*(a0.xy/max(.0001,a0.w)+1.);
        vec2 tilt=(mat3(viewMatrix)*(ray-reflect(-eye,vec3(0.,1.,0.)))).xy;
        uv+=tilt*vec2(-.215,.278);
        float crop=1.-smoothstep(.44,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
        float lod=.27+1.32*calm+.43*rim;
        vec3 live=textureLod(wax,clamp(uv,.0,1.),lod).rgb;
        reflected=mix(reflected,live,polish*crop*step(.0001,a0.w));
        // The distant grate is through a doorway beyond the reflected
        // bedroom. Rolling facets pick up narrow tongues of orange.
        vec2 dir=ray.xz/max(.001,length(ray.xz));
        float off=dir.x*toward.y-dir.y*toward.x;
        float dist=9.41*off+.148*stripes*(.47+calm)+.15*roll;
        float falloff=exp(-3.1*pow(abs(ray.y-.102),2.))*smoothstep(.65,.96,dot(dir,toward));
        float fireline=exp(-dist*dist*1.82)*falloff*smoothstep(-1.36,1.36,stripes+.64);
        float flicker=exp(-dist*dist*8.1)*falloff*smoothstep(-.4,1.3,stripes+.34);
        float moon=pow(max(0.,dot(ray,normalize(vec3(3.77,1.87,3.11)-place))),73.);
        vec3 glints=vec3(.513,.74,1.)*moon+vec3(1.,.563,.182)*flicker*embers;
        vec3 pool=mix(.933*reflected,vec3(.962,.354,.082)*embers,fireline);
        pool+=.716*glints+vec3(.010,.017,.022);
        float opacity=.316+.53*glancing+.136*rim+.158*thin+.51*fireline+.18*length(glints);
        gl_FragColor=vec4(pool,clamp(opacity,.0,.97)*cover);
      }`
  }));
  pool.rotation.x=-PI/2;pool.name='Spill';pool.renderOrder=2;
  return {...marks,advance(t,w,d,quiet){
    motion.value=quiet?0:1;age.value=t;extent.value.set(w,d);
    flow.advance(t);splash(t,w,d,quiet);
  }};
}
