// The glass choir. A shallow ray with paired translucent sails, an articulated
// axial column and thirty-one flagella. All body surfaces share one travelling wave.
import {T,V,rail,group,obj,instances,material,shader,sky,cos,sin,pi,tau,clouds,rng,smooth,lamp} from './atelier.js?v=60'
import {memory} from './witnesses.js?v=60'
const wave=`
vec3 swim(vec3 P){
 float a=1.61*t+P.z*1.64;
 float y=sin(a+.8*abs(P.x))*.147+sin(a*.68+.67*abs(P.x))*P.x*P.x*.143;
 P.y+=y;P.x+=.185*sin(a*.77)+.025*P.z*P.z*sin(a*.7);
 return P;
}`
function choir(parent,u){
 let fish=group(parent)
 // Coordinates run from nose (s=0,z=2.9) to tail (s=1).
 let membrane=shader(u,wave+`
 varying vec3 w;varying vec2 tissue;
 void main(){
  float s=uv.y,x=2.*uv.x-1.;
  float width=(.63+3.53*pow(max(0.,sin(s*PI)),1.54))*(1.-.52*s);
  float angle=abs(x)*width;
  vec3 p=vec3(x*width,(.47-.55*x*x)*sin(s*PI)+.095*sin(56.*s+angle*2.)*x*x,
      2.9-s*5.78-angle*.49+.21*sin(7.*s));
  tissue=vec2(x,s);
  w=(modelMatrix*vec4(swim(p),1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,`
 varying vec3 w;varying vec2 tissue;uniform vec3 hue;
 void main(){
 vec3 n=normalize(cross(dFdx(w),dFdy(w)));
 vec3 view=normalize(cameraPosition-w);
 float edge=pow(sat(1.-abs(dot(view,n))),2.);
 float s=tissue.y,x=abs(tissue.x);
 float ribs=s*19.5+1.17*x+.62*x*x;
 float arch=exp(-abs(fract(ribs)-.5)*47.);
 float fringe=exp(-abs(fract(3.*ribs+sin(27.*x)*.04)-.5)*34.);
 float cap=pow(max(0.,1.-x),7.)+exp(-abs(x-.98)*45.);
 float flash=exp(-38.*abs(s-fract(.18*t)*1.3+.13));
 float stria=noise3(vec3(s*142.,x*24.,.87*t));
 vec3 c=mix(hue,vec3(.11,.56,.88),x)*(.083+.41*edge+.62*arch+.088*fringe+.18*stria+.71*cap);
 float vessels=exp(-abs(fract(7.*ribs+.19*sin(ribs*2.+x*8.)+.17*cos(x*29.))-.5)*14.);
 float tear=pow(sat(1.-abs(2.*fract(s*25.)-1.)),3.)*exp(-88.*abs(x-.89));
 c+=hue*(vessels*.11+.125*pow(stria,3.))+vec3(.9,.62,.17)*tear*(.4+flash*3.);
 c+=vec3(1.,.61,.28)*flash*(.2+arch+cap);
 gl_FragColor=vec4(c*1.6,.25+.22*edge+.26*cap+.22*arch+.13*flash);`,{transparent:true,side:T.DoubleSide,depthWrite:false})
 let foil=obj(fish,new T.PlaneGeometry(1,1,86,126),membrane)
 foil.frustumCulled=false;foil.renderOrder=3
 let skeleton=shader(u,wave+`
 varying vec3 n;varying vec3 w;
 void main(){
  vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
  n=normal;w=(modelMatrix*vec4(swim(p),1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,`
 varying vec3 n;varying vec3 w;uniform vec3 hue;
 void main(){
 float f=sat(dot(n,normalize(vec3(.7,.75,.1))));
 vec3 c=mix(vec3(.004,.033,.058),vec3(.084,.27,.38),f*f)+hue*pow(f,9.)*(.61+.34*sin(w.z*5.-t*2.));
 gl_FragColor=vec4(c,1.);`)
 const R=rng(450)
 let bones=instances(fish,new T.SphereGeometry(1,18,12),skeleton,35,(o,i)=>{
  let s=i/34,r=.06+.47*(1.-s)*Math.pow(sin(s*pi),.43)
  o.position.set(0,.29*sin(s*pi),2.84-6*s);o.scale.set(r,.77*r,.21)
 })
 const crown=shader(u,wave+`
 varying vec3 n;varying float serial;
 void main(){
 vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
 serial=instanceMatrix[3].w-1.+instanceMatrix[3].z;n=normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(swim(p),1.);
 }`,`varying vec3 n;varying float serial;uniform vec3 hue;
 void main(){
 vec3 c=vec3(.003,.032,.073);
 if(serial>1.5)c=mix(c,vec3(.13,.37,.51),pow(sat(n.y),2.));
 if(serial>2.445)c=hue*.43+vec3(1.5,.74,.11)*pow(sat(n.y),.6);
 if(serial<1.5)c=hue*(.53+.47*cos(2.3*t-2.*serial));
 gl_FragColor=vec4(c,1.);`)
 let head=instances(fish,new T.SphereGeometry(1,26,16),crown,30,(o,i)=>{
  if(i===0){o.position.set(0,.044,2.29);o.scale.set(.512,.236,.661)}
  else if(i<3){o.position.set(i===1?.453:-.453,.087,2.49);o.scale.set(.09,.072,.129)}
  else {let z=1.4-4.9*(i-3)/27;o.position.set(.08,.63-.41*smooth(i,9,28),z);o.scale.set(.048,.038,.053)}
 })
 head.frustumCulled=false
 let tassel=shader(u,wave+`
 varying float v;varying float nu;
 void main(){
  float f=uv.y,side=instanceMatrix[3].x;
  float k=instanceMatrix[3].z;
  vec3 p=vec3(side*(.49+f*.53)+sin(t*2.1+f*12.+k)*f*.19+(uv.x-.5)*.021,.12*cos(17.*side)+f*(sin(9.*f-t+side*5.)*.32+.29*side),-.48-1.02*abs(side)-k*f);
  v=f;nu=k;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(swim(p),1.);
 }`,`varying float v,nu;uniform vec3 hue;void main(){
 float w=pow(.5+.5*cos(21.*v-t*3.+2.*nu),6.);
 gl_FragColor=vec4(hue*(.71+w),(.4+.42*w)*(1.-v));`,{transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
 let threads=instances(fish,new T.PlaneGeometry(1,1,1,78),tassel,31,(o,i)=>{o.position.set((i-15)/5,0,2.6+R()*4.6)})
 bones.frustumCulled=threads.frustumCulled=false
 return fish
}
export function soundings(scene,u){
 let hue=new T.Color(0x68eef6)
 const sea={...u,hue:{value:hue}},r=rng(430)
 sky(scene,u,`void main(){
 vec3 v=normalize(ray);
 float a=sat(v.y*.59+.49);
 vec2 uv=v.xz/max(.18,v.y+.33);
 float ripple=fb(vec3(uv*.84,t*.083));
 float beam=pow(sat(dot(v,normalize(vec3(.84,.53,-.23)))),5.);
 vec3 c=mix(vec3(.001,.012,.027),vec3(.013,.19,.29),a*a)*(.46+ripple);
 c+=vec3(.071,.34,.36)*beam*(.4+ripple);
 gl_FragColor=vec4(c,1.);`)
 let creature=choir(scene,sea)
 const pod=[creature,creature.clone(),creature.clone()]
 for(let m of pod)scene.add(m)
 let trail=lamp(scene,0x56f4e4,15,6,1,-11,17)
 let dust=clouds(scene,u,12300,(add,i)=>add(r()*19-4,r()*14-7,r()*20-20,i%4?0x92dbf3:0xfbd796,.18+.31*r(),.009+.061*r()**5,r()),`
 float jet=smoothstep(9.,13.,t)*(1.-smoothstep(20.,26.,t));
 p.y+=sin(2.*seed+t*.51)*.71;
 p.x+=sin(p.z*.47+t*.3)*.64;
 p.z+=sin(p.x*.88+seed*3.+t*1.04)*jet*1.58;
 p.xy*=rot(jet*.34*cos(.53*p.z+t*.45));b*=ramp(4.,11.,t)*ramp(34.,25.,t);`)
 let shafts=instances(scene,new T.PlaneGeometry(1,1),shader(u,`
 varying vec2 p;varying float k;
 void main(){
 p=uv;k=instanceMatrix[3].x;
 vec3 w=(instanceMatrix*vec4(position,1.)).xyz;w.x+=w.y*.48+sin(k*1.61+t*.36);
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,`varying vec2 p;varying float k;
 void main(){
 float fog=pow(max(0.,sin(p.x*PI)),1.72)*p.y*p.y*(.27+.73*noise3(vec3(p.x*7.,k,t*.25)));
 gl_FragColor=vec4(.15,.74,.89,fog*.083*ramp(6.,12.,t)*ramp(28.,23.,t));`,{transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),24,o=>{
 o.position.set(10+r()*10,1,-21+23*r());o.rotation.y=1.29;o.scale.set(1+r()*4,19,1)})
 return t=>{
  let live=t>3&&t<34,choice=memory.last
  hue.set(0x64efff);if(choice>=0)hue.lerp(memory.tone,.77)
  for(let [i,m] of pod.entries()){
   m.visible=live
   let s=i===0?1.21:i===1?.52:.34
   m.scale.setScalar(s)
   m.position.set(13.4+i*2.53-3.4*sin((t-9)*.28)+.81*sin(t*.56),i===0?.6*cos(t*.86):i===1?2.24:-1.76,-10+(t-18.77)*1.39-(i?i*2.3:0)+(choice>0?.82:0))
   m.rotation.set(.16*sin(t*.51+i),-.18+.24*cos(t*.43+i),.64+i*.17+sin(.64*t+i)*.19)
   if(i===2&&(memory.seen&1)){
    // One juvenile circles back. It meets the camera from the side before
    // wheeling away down the aisle, rather than disappearing in the shoal.
    const x=smooth(t,12,18)
    const path=rail(t,[[12,14,-2,-10,-.71,.6],[16,11,-1.8,-8,-1.12,.36],
     [19,7.21,-1.19,-7.27,-1.38,.24],[22,5.63,-.49,-10.64,-1.91,-.43],
     [24,3.65,-.68,-14.18,-2.48,-.64],[26,1.46,-.1,-17.4,-2.94,-.18],
     [29,.41,.71,-23.63,-3.31,.2],[32,3.1,1.5,-31,-3.77,.86],[34,9.8,4.2,-38,-4.41,1.3]])
    m.position.lerp(new V().fromArray(path),x)
    m.rotation.y+=(path[3]-m.rotation.y)*x
    m.rotation.z+=(path[4]-m.rotation.z)*x
    m.scale.multiplyScalar((1+x*.24)*(1-smooth(t,31,34)))
   }
  }
  trail.color.copy(hue);trail.position.copy(creature.position);trail.intensity=23*smooth(t,9,15)*(1-smooth(t,21,27))
  shafts.visible=dust.visible=live
 }
}
