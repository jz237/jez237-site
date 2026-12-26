import * as T from './three.module.min.js';
import {mesh,vec,PI} from './shapes.js';
import {channels,flowGLSL,footprints,spray} from './tracks.js';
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
    u.radius.value=radius;
    centre.applyMatrix4(camera.projectionMatrix);
    corner.set(Math.round((centre.x+1)*.5*size.x-w*.5),Math.round((centre.y+1)*.5*size.y-h*.5));
    corner.x=T.MathUtils.clamp(corner.x,0,size.x-w);
    corner.y=T.MathUtils.clamp(corner.y,0,size.y-h);
    renderer.copyFramebufferToTexture(frame,corner);
  };
}
const cupVS=`
varying vec3 wall,p,eye,place;
varying vec2 axis;
void main(){
  vec4 q=modelViewMatrix*vec4(position,1.);
  wall=normalMatrix*normal;
  place=(modelMatrix*vec4(position,1.)).xyz;
  p=position;eye=-q.xyz;
  vec2 a=modelViewMatrix[1].xy;
  axis=length(a)>.001?normalize(a):vec2(0.,1.);
  gl_Position=projectionMatrix*q;
}`;
const cupFS=`
uniform float embers,exposure;
${polishGLSL}
${printGLSL}
uniform sampler2D room;
uniform vec2 corner,span;
uniform float radius,pulse,age;
varying vec3 wall,p,eye,place;
varying vec2 axis;
float line(float d,float w){return 1.-smoothstep(0.,w+fwidth(d),abs(d));}
void main(){
  vec3 n=normalize(wall);
  float f=pow(1.-clamp(dot(n,normalize(eye)),0.,1.),2.56);
  vec2 across=vec2(axis.y,-axis.x);
  float x=dot(n.xy,across),y=p.y;
  float wobble=pulse*sin(age*31.+x*4.61);
  float level=.099+.0037*wobble;
  float wet=(1.-smoothstep(level-.001,level+.001,y))*smoothstep(.006,.017,y);
  float base=1.-smoothstep(.006,.016,y);
  // The water-filled part reverses the scene at a different focal length.
  vec2 bend=-across*x*(.472+wet*1.31+.245*x*x)
        +axis*(wet*(.22+wobble*.128)+base*.44-.14*f);
  vec2 uv=clamp((gl_FragCoord.xy-corner+bend*radius)/span,vec2(.001),vec2(.999));
  vec3 sampleRoom=texture2D(room,uv).rgb;
  vec3 glass=sampleRoom*vec3(.921,.988,1.)+vec3(.026,.041,.052);
  glass=mix(glass,glass*vec3(.708,.876,.953)+vec3(.032,.057,.083),wet);
  float band=line(y-level,.00135)+line(y-.15,.00153)+.56*line(y-.011,.002);
  vec3 cold=vec3(.49,.779,.98),warm=vec3(1.,.705,.358);
  float vertical=1.-abs(n.y*axis.y+n.x*axis.x);
  glass+=cold*(.397*f+vertical*(.54*line(x+.616,.047)+.223*line(x+.48,.029))+.123*base);
  glass+=warm*vertical*(.345*line(x-.756,.058)+.15*line(x-.425,.041));
  glass+=vec3(.67,.86,1.)*(.46+.21*x+.19*wobble)*band;
  vec3 ray=reflect(normalize(place-cameraPosition),normalize(vec3(vec4(n,0.)*viewMatrix)));
  vec3 glimmer=environmentAt(place,normalize(ray+vec3(wobble*.018,.022*sin(91.*y),0.)),1.13,true);
  float arc=atan(p.x,p.z)*.047;
  float mark=printAt(vec2(arc+.039,y-.083),.41)+.67*printAt(vec2(arc+.064,y-.061),-.27);
  glass=mix(glass,glimmer,.072+f*.265);
  glass+=vec3(.155,.161,.17)*mark*(.61+f+.26*vertical);
  gl_FragColor=vec4(glass,.937);
}`;
const topVS=`
varying vec2 q;
varying vec3 place,ax,ay,az;
uniform float age,pulse;
void main(){
  q=position.xy/.04355;
  vec3 p=position;
  p.z+=pulse*(.0027*cos(length(q)*15.-age*31.)+.0014*sin(21.*age)*q.x);
  place=(modelMatrix*vec4(p,1.)).xyz;
  ax=modelMatrix[0].xyz;ay=modelMatrix[1].xyz;az=modelMatrix[2].xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const topFS=`
uniform float embers,exposure;
${polishGLSL}
varying vec2 q;
varying vec3 place,ax,ay,az;
uniform float age,pulse;
void main(){
  float r=length(q);
  float rip=pulse*cos(r*15.-age*31.+q.x*.864+q.y*.33);
  float rim=smoothstep(.84,.999,r);
  float sky=smoothstep(.324,.66,q.y+.18*q.x+rip*.56);
  float line=pow(max(0.,rip),3.);
  vec3 color=mix(vec3(.131,.285,.402),vec3(.535,.784,.932),sky);
  vec2 slope=q/max(.001,r)*(.181*rim+.273*pulse*sin(r*15.-age*31.));
  vec3 n=normalize(az+ax*(slope.x+.032*pulse*sin(21.*age))+ay*slope.y);
  vec3 reflected=environmentAt(place,reflect(normalize(place-cameraPosition),n),.57,true);
  color=mix(color,reflected,.69);
  gl_FragColor=vec4(color+vec3(.56,.69,.81)*(rim+line*.7),.424+.345*rim+.451*line);
}`;
export function crystal(cup){
  const u={...lensFields(),age:{value:0},pulse:{value:0}};
  const profile=[[0,0],[.038,0],[.041,.002],[.05,.149],[.05,.151],[.046,.151],[.046,.147],[.037,.012],[0,.012]].map(p=>new T.Vector2(...p));
  const lens=mesh(cup,new T.LatheGeometry(profile,64),new T.ShaderMaterial({
    vertexShader:cupVS,fragmentShader:cupFS,uniforms:u,transparent:true,depthWrite:false
  }));
  lens.name='Tumbler';lens.renderOrder=2;
  capture(lens,u);
  const top=mesh(cup,new T.RingGeometry(.00001,.04355,56,18),new T.ShaderMaterial({
    vertexShader:topVS,fragmentShader:topFS,uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false
  }),0,.099,0);
  top.name='Meniscus';top.rotation.x=-PI/2;top.renderOrder=3;top.material.forceSinglePass=true;
  return t=>{
    const age=t-(t>=knocks[2]?knocks[2]:t>=knocks[1]?knocks[1]:knocks[0]);
    u.age.value=Math.max(0,age);u.pulse.value=age<0?0:Math.exp(-3.67*age);
  };
}

// View-dependent streaks break the orange reflection into little waves.
// The boundary is an imperfect sheet of water, rather than a blue disc.
export function spill(bits,fire){
  const age={value:0},extent={value:new T.Vector2(.53,.224)};
  const flow=channels(bits),beads=spray(bits),marks=footprints(bits,flow);
  const pool=mesh(bits,new T.PlaneGeometry(2.34,1.047),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{...reflectionFields,age,extent,tip:flow.tip,streams:flow.streams,dip:flow.ripple,fire:{value:vec(...fire)}},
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
      uniform float age,embers,exposure;
      ${polishGLSL}
      uniform vec3 fire,dip;
      uniform vec2 extent;
      ${flowGLSL}
      void main(){
        vec2 loc=q/extent;
        float r=length(loc);
        float a=atan(loc.y,loc.x);
        float edge=.893+.054*cos(3.*a+1.1)+.032*sin(6.*a-.8)+.023*cos(11.*a);
        float sheet=(r-edge)*extent.y;
        float river=channel(vec2(q.x,place.z));
        float sd=min(sheet,river);
        float aa=clamp(fwidth(sd)*.63,.00034,.0034);
        if(sd>=aa)discard;
        float ripple=sin(33.*r-18.*age)*exp(-1.65*age)*(1.-smoothstep(.82,1.,r));
        float dt=max(0.,age+${knocks[3].toFixed(3)}-dip.z);
        float wave=length(place.xz-dip.xy)-dt*.366;
        ripple+=sin(283.*wave)*exp(-520.*wave*wave-3.03*dt);
        vec2 toward=normalize(fire.xz-place.xz);
        vec2 fromEye=normalize(place.xz-cameraPosition.xz);
        float crossfire=fromEye.x*toward.y-fromEye.y*toward.x;
        float y=dot(place.xz,toward);
        float stripes=sin(y*111.+age*4.1+sin(place.z*67.))+.62*sin(y*221.-age*5.53+place.z*25.);
        float d=7.55*crossfire+.17*stripes+.274*ripple;
        float glow=exp(-d*d*1.44)*smoothstep(-1.3,1.4,stripes+.83);
        float ember=exp(-d*d*9.)*smoothstep(-.71,1.162,stripes+.31);
        float rim=smoothstep(-.0047-aa,-.001,sd);
        vec3 pool=vec3(.116,.266,.412)+.047*stripes+.093*ripple;
        vec2 bend=clamp(loc,-1.,1.)*(.065*ripple+.032*stripes)+.027*rim;
        vec3 n=normalize(vec3(bend.x,1.,bend.y));
        vec3 mirror=environmentAt(place,reflect(normalize(place-cameraPosition),n),1.14,true);
        pool=mix(pool,mirror,.677);
        pool=mix(pool,vec3(.941,.351,.072)*embers,glow);
        pool+=vec3(.47,.52,.239)*ember+rim*vec3(.232,.333,.41);
        float glaze=1.-smoothstep(-aa,aa,sd);
        float thin=smoothstep(-.01,.01,sheet);
        pool=mix(pool,vec3(.093,.163,.209),thin*.51);
        gl_FragColor=vec4(pool,(.295+.325*rim+.38*glow+.081*stripes+.057*thin)*glaze);
      }`
  }));
  pool.rotation.x=-PI/2;pool.name='Spill';pool.renderOrder=2;
  return {...marks,advance(t,w,d,quiet){
    age.value=t;extent.value.set(w,d);
    flow.advance(t);beads(t,quiet);
  }};
}
