// The outermost bearing. These surfaces are in the same volume as the
// mechanical hierarchy. Both eyes of an XR viewer can look around the rim.
import {T,V,tau,pi,sin,cos,rng,smooth,rail,group,obj,shader,instances} from './atelier.js?v=70'
import {memory} from './witnesses.js?v=70'
import {reel} from './director.js?v=70'
const arc=`
 uniform float age,opening,pupil,life,shutter;
 uniform vec3 tarnish;
 float ring(float x,float r,float width){
  float aa=clamp(fwidth(x),.000001,.014);
  return 1.-smoothstep(width,width+aa,abs(x-r));
 }`
const folds=`
 float gather(float angle,float z){
  return sin(angle*53.+z*2.3+sin(17.*angle+z*3.))*.43+
   sin(angle*91.-z*5.3+cos(24.*angle-z*2.4))*.32+
   sin(angle*21.-z*2.+sin(10.*angle)*2.)*.19;
 }
 float widthAt(float a){
  return pupil+.006*sin(a*6.+age*.4)+.005*sin(a*22.-age*.16);
 }
 float surface(float r){return -1.45-2.9*r*r-.94*smoothstep(.9,1.4,r);}
`
const properties='uniform float age,opening,pupil,life,shutter;uniform vec3 tarnish;'
function radial(cols,strips){
 const d=new T.PlaneGeometry(1,1,cols,strips)
 // The shader re-parameterises this grid by polar angle and rest length.
 d.boundingSphere=new T.Sphere(new V(),64)
 return d
}
function ciliary(globe,u){
 const m=shader(u,properties+folds+`
 varying vec3 tile,p0;
 void main(){
  float a=uv.x*2.*PI,rest=uv.y;
  float r=mix(widthAt(a),1.161,rest);
  float rise=gather(a,rest);
  float edge=exp(-rest*16.);
  float wrinkle=.017*cos(113.*r+sin(19.*a)+rise);
  a+=sin(rest*PI)*(.014*rise+.028*cos(13.*a-3.*rest)+.009*sin(age*.27+rest*9.));
  float z=surface(r)+.51*rise*(1.-.85*rest)+.35*edge+wrinkle;
  vec3 p=vec3(12.6*r*vec2(cos(a),sin(a)),z);
  tile=vec3(a,rest,rise);p0=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,arc+`
 varying vec3 tile,p0;
 void main(){
 float a=tile.x,t=tile.y,f=tile.z,r=length(p0.xy)/12.6;
 vec2 axis=vec2(cos(a),sin(a));
 vec3 V=normalize(cameraPosition-p0);
 vec3 n=normalize(cross(dFdx(p0),dFdy(p0)));
 float lab=fb(vec3(axis*12.+.16*t,t*6.1+2.));
 float river=fb(vec3(axis*68.+vec2(t*1.14,lab*.91),t*9.+.35*f));
 float capillary=noise3(vec3(axis*236.,t*21.+lab*1.01));
 float granule=noise3(vec3(axis*391.,t*143.));
 float spoke=.5+.5*cos(a*263.+8.*lab-6.*river+2.7*sin(t*11.+a*37.));
 float fibre=.5+.5*sin(a*577.+f*6.+7.*river+3.*t);
 float fan=.5+.5*cos(a*67.+t*4.+f*2.);
 float tide=cos(a*2.-age*.147+sin(6.*a));
 vec3 amber=mix(vec3(1.12,.366,.037),tarnish,.18);
 vec3 cool=mix(vec3(.003,.048,.08),vec3(.022,.51,.497),pow(sat(.86*lab+.32*river),1.82));
 float exotic=smoothstep(.51,.88,.5*river+.28*lab+.23*capillary+.31*ramp(.48,0.,t));
 vec3 tissue=mix(cool,amber,exotic);
 float shadow=.19+.65*sat(dot(n,normalize(vec3(-.59,.38,.84))))+.21*tide;
 float internal=.16+1.13*river*river+.49*pow(spoke,3.)+.26*fibre+.37*capillary+.29*f;
 float inlay=pow(spoke,19.)*(.12+.88*fan)*(.35+.87*lab);
 float fire=sat(1.-abs(t-.14-.052*f-.22*lab)*54.);
 float breath=.59+.29*cos(age*.31+t*6.+f)+.121*sin(7.*a+age*.21);
 vec3 c=tissue*shadow*internal*sat(.5*f+.58)*(.5+.8*granule);
 c+=vec3(.08,.71,.78)*(inlay+.47*pow(fibre,7.))*(.2+.81*capillary)*(.38+.44*tide+.42*lab);
 c+=amber*breath*(fire*.72+.49*exp(-t*6.)+.28*pow(fan,13.)*ramp(.5,0.,t));
 c+=vec3(.43,.7,.86)*pow(sat(dot(n,normalize(vec3(-.4,.6,1.)+V))),51.)*.64;
 c+=amber*(1.08*ring(t,.012,.0021)+.35*ring(t,.027,.0015)+.68*pow(sat(1.-t),28.)*fan);
 c*=1.-.83*ramp(.72,1.,t);
 c+=vec3(.016,.13,.193)*ring(t,.769,.0032);
 c*=life*(.18+.96*opening)*(.50+.47*ramp(0.,.26,opening-abs(p0.y)*.040));
 gl_FragColor=vec4(c,1.);`,{side:T.DoubleSide})
 obj(globe,radial(864,89),m)
 // Filaments lift away from the folds. The transmission brightens from the
 // tooth outwards, not as a flat change of exposure across the disc.
 const tendons=shader(u,properties+folds+`
 varying vec3 emission;
 void main(){
  float seed=instanceMatrix[3].x,h=instanceMatrix[3].y;
  float a=seed*2.*PI,f=uv.y,l=mix(.43,.918,h);
  float rest=f*l;
  a+=.027*sin(f*4.+seed*138.)*sin(f*PI)+.007*sin(f*14.+age*.17+seed*37.);
  a+=(uv.x-.5)*(.002+.011*h*h)*(.86+.1*sin(f*57.));
  float r=mix(widthAt(a),1.161,rest);
  float z=surface(r)+.21+sin(f*PI)*(.16+h*.41)+.26*gather(a,rest);
  vec3 p=vec3(12.6*r*vec2(cos(a),sin(a)),z);
  float wave=exp(-29.*abs(rest-(age-49.-h*2.)*.24))+.81*exp(-19.*abs(rest-.82+(age-77.-h)*.38));
  float vein=pow(.5+.5*cos(19.*a+age*.29),3.);
  emission=mix(vec3(.055,.32,.41),vec3(.85,.42,.074),h*h);
  emission*=life*opening*(.144+.71*vein+2.6*wave)*sin(f*PI);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  'varying vec3 emission;void main(){gl_FragColor=vec4(emission,1.);',{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 const R=rng(771)
 const fibers=instances(globe,radial(1,34),tendons,407,(o,i)=>{o.position.set((i+.39*R())/407,R(),0)})
 fibers.frustumCulled=false;fibers.renderOrder=2
}
function mantle(globe,u){
 const root=shader(u,properties+`
  varying vec2 local;
  void main(){local=position.xy;vec3 p=position;p.z=-2.41-.029*dot(local,local);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
 `,arc+`
  varying vec2 local;
  void main(){
   vec2 p=local/12.6;
   float r=length(p),a=atan(p.y,p.x+.000001);
   vec2 w=p/max(.001,r);
   float vein=fb(vec3(w*9.76+sin(p.yx*6.)*.14,r*3.7));
   float cell=fb(vec3(w*38.,r*19.+vein*3.));
   float ridge=.5+.5*sin(r*99.+vein*13.+cos(31.*a));
   float lip=exp(-37.*abs(r-1.182));
   float cut=pow(.5+.5*cos(155.*a+sin(49.*a)*2.8),7.);
   float key=pow(max(0.,dot(w,vec2(-.7,.714))),2.);
   vec3 patina=mix(vec3(.007,.023,.048),vec3(.167,.064,.022),vein);
   vec3 c=patina*(.27+ridge*.44+.54*cell+cut*.7)*(.19+1.24*key);
   c+=vec3(.83,.29,.057)*lip*(.37*cut+1.11*key);
   c+=vec3(.08,.34,.37)*ring(r,1.204,.006);
   c+=vec3(.46,.19,.053)*ring(r,1.352,.005)*key;
   c*=ramp(2.,1.27,r);
   vec3 well=vec3(.001,.0018,.004)+vec3(.18,.046,.006)*exp(-r*9.)*(.43+.57*vein);
   c=mix(well,c,ramp(.86,1.155,r));
   gl_FragColor=vec4(c*life,1.);`,{side:T.DoubleSide})
 obj(globe,new T.PlaneGeometry(84,72,90,64),root)
 const lens=shader(u,properties+`
  varying vec3 sphere,vect;
  void main(){
   vec2 p=position.xy;
   float d=length(p);
   vec3 w=vec3(p,3.55-.0295*d*d);
   sphere=w;vect=(modelMatrix*vec4(w,1.)).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
  }`,arc+`
  varying vec3 sphere,vect;
  void main(){
   vec2 p=sphere.xy/12.6;
   float r=length(p),a=atan(p.y,p.x+.00001);
   vec3 n=normalize(vec3(sphere.xy*.059,1.));
   vec3 v=normalize(cameraPosition-vect),d=reflect(-v,n);
   float caustic=dot(d,normalize(vec3(-.69+.21*sin(age*.19),.83,1.)));
   float alt=dot(d,normalize(vec3(.58,-.31,.32)));
   float gleam=pow(sat(caustic),600.);
   float arc=exp(-abs(length(p+vec2(.11,-.092)+v.xy*.17)-.916)*146.)*ramp(-.15,.71,p.y);
   vec3 c=vec3(.193,.46,.53)*arc+vec3(.063,.129,.18)*(.41+.37*cos(a*9.))*ring(r,1.06,.001);
   c+=vec3(.66,.83,.934)*(.22*pow(sat(caustic),18.)+.62*pow(sat(caustic),113.)+1.67*gleam+1.8*pow(sat(caustic),1334.));
   c+=vec3(.95,.427,.093)*(.15*pow(sat(alt),113.)+.84*pow(sat(alt),1040.));
   vec2 q=d.xy-vec2(-.37,.45);
   float dist=length(q),a2=atan(q.y,q.x+.0001);
   c+=vec3(.19,.27,.33)*(.48+.52*cos(16.*a2))*ring(dist,.366,.0023)*sat(d.z);
   c+=vec3(.05,.09,.14)*ring(dist,.332,.0015)*sat(d.z);
   gl_FragColor=vec4(c*life*opening*ramp(1.31,.83,r),1.);`,{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const film=obj(globe,radial(114,114),lens);film.scale.setScalar(1)
 const p=film.geometry.attributes.position
 for(let i=0;i<p.count;i++){p.setX(i,36*p.getX(i));p.setY(i,36*p.getY(i))}
 p.needsUpdate=true
 film.frustumCulled=false;film.renderOrder=8
}
function lashes(group,u){
 for(const sign of [1,-1]){
  const m=shader({...u,signY:{value:sign}},properties+`
  uniform float signY;varying vec3 local;
  void main(){
   float x=position.x*112.,f=uv.y;
   float height=opening*max(-.21,1.-x*x/(24.6*24.6));
   float h=height*mix(11.4,13.9,.5+.5*signY);
   float y=signY*(h+61.*f-.011)+.81*sin(x*.129)*opening;
   float z=-.57+5.42*shutter-.012*dot(vec2(x,y),vec2(x,y))+.67*sin(f*7.7)*exp(-f*6.);
   local=vec3(x,f,y);gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,z,1.);
  }`,arc+`
  uniform float signY;varying vec3 local;
  void main(){
   float x=local.x,f=local.y;
   float edge=exp(-227.*f);
   float k=fb(vec3(x*.34,f*34.,signY));
   float scales=.5+.5*sin(7.7*x+129.*f+1.28*sin(x*.91)+2.6*k);
   float top=pow(max(0.,cos(.14*x+1.16+age*.054)),5.);
   float heat=ramp(23.6,13.,abs(x));
   vec3 c=vec3(.004,.007,.013)*(.3+k)*(.31+scales)*exp(-9.*f);
   c+=mix(vec3(.78,.285,.06),vec3(.14,.57,.67),.5+.5*signY)*edge*(.087+.65*top+.13*scales)*(.31+.77*k);
   c+=vec3(.42,.24,.076)*exp(-abs(f-.0063)*698.)*(.05+.26*scales);
   c+=vec3(.09,.121,.181)*exp(-35.*f)*(.082+pow(scales,7.)*.131)*k;
   c*=life*heat*ramp(0.,.26,opening);
   gl_FragColor=vec4(c,1.);`,{side:T.DoubleSide})
  const sheet=obj(group,radial(298,142),m)
  sheet.frustumCulled=false
 }
}
export function horizon(scene){
 const holder=group(scene),globe=group(holder)
 const age={value:0},shutter={value:0},opening={value:0},life={value:0},pupil={value:.37}
 const u={age,shutter,opening,life,pupil,tarnish:{value:memory.tone}}
 holder.visible=false
 mantle(globe,u);ciliary(globe,u);lashes(holder,u)
 return (e,aspect,works,lights,pose)=>{
  const live=reel.branch&&e>38.1
  holder.visible=live
  if(!live)return pose
  let w=Math.max(1,1.32/aspect)
  const appear=smooth(e,43.63,55.42),pin=smooth(e,55,57.71)
  const approach=smooth(e,61,80),lock=smooth(e,86.67,87.33)
  const still=smooth(e,38.1,42.2),blink=smooth(e,100.85,103.48)
  age.value=e;opening.value=(appear-.087*pin+.107*approach)*(1-blink)
  life.value=smooth(e,41.66,44.86)*(1-smooth(e,102.11,103.79))
  shutter.value=smooth(e,51,59.85)
  pupil.value=.426-.087*pin+.031*smooth(e,63,77)+.046*smooth(e,82.66,86.62)-.069*lock+.004*sin(e*.73)
  // At first the entire ciliary body is as stationary as the train.
  // The axis passes the viewer, hesitates, then seats itself on the lens.
  const search=smooth(e,57,78)
  let x=search*(-1.72+3.116*smooth(e,78,86.5)-1.396*lock)
  let y=search*(.45-.98*smooth(e,75,85)+.53*lock)
  globe.position.set(x,y,0)
  works.position.x=x;works.position.y=y
  const watt=1-.81*still+.53*appear-.24*approach
  lights[0].intensity=2.4*watt;lights[1].intensity=1.98*watt
  scene.environmentIntensity=.65*watt
  const path=rail(e,[
   [38,5*w,-.81,16*w,0,0,0,-.24],
   [41,2.36*w,.97,17.6*w,0,0,0,-.112],
   [44,2.01*w,1.02,17.7*w,0,0,0,-.082],
   [49,-1.67*w,1.34,16.92*w,-1.55,2.45,0,.075],
   [54,-4.65*w,2.17,14.69*w,-4.15,1.49,-1,.174],
   [60,-4.07*w,-.5,17.45*w,-2.22,.21,-1,.097],
   [68,3.21*w,-1.29,24.8*w,2.13,-.71,-.36,-.066],
   [75,6.9*w,1.93,38.3*w,.77,.15,0,-.088],
   [81,-.62*w,2.77,47.46*w,.3,0,0,.012],
   [86,.021*w,.86,51.1*w,0,0,.12,.004],
   [93,.066*w,.1,53.6*w,0,0,0,0],
   [100,.01*w,0,52.98*w,0,0,0,0],
   [106,0,0,52.54*w,0,0,0,0]])
  const blend=smooth(e,38.1,41.52)
  return pose.map((a,i)=>a+blend*(path[i]-a))
 }
}
