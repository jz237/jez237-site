import {horizon} from './horizon.js?v=70'
import {reel} from './director.js?v=70'
import {shoal} from './continuum.js?v=70'
// Every sky is a bearing.
//
// A 36-tooth sun drives six 27-tooth planets and a 90-tooth annulus.
// (36+90)/6 is integral, so each planet can engage both neighbours.
// The annulus drives the sun at the next order. We reduce ALL lengths by
// the same exponential at each instant, keeping the viewer near the origin.
import {T,V,tau,pi,cos,sin,rng,smooth,rail,group,obj,ring,material,glow,shader,instances,clouds} from './atelier.js?v=70'
import {memory} from './witnesses.js?v=70'
import {presence} from './presence.js?v=70'
const N=8, pitch=5.8
function cut(n,R,internal=false){
 const profile=new T.Shape(),bore=new T.Path(),sign=internal?-1:1
 const cutter=internal?bore:profile
 for(let i=0;i<n;i++){
  for(let [s,h] of [[-.5,-1.12],[-.34,-1.12],[-.27,.04],[-.139,.96],[.139,.96],[.27,.04],[.34,-1.12]]){
   let a=tau*(i+s)/n,r=R+sign*2*R/n*h
   if(i===0&&s===-.5)cutter.moveTo(r*cos(a),r*sin(a));else cutter.lineTo(r*cos(a),r*sin(a))
  }
 }
 let inner=R-sign*.112
 ;(internal?profile:bore).absarc(0,0,inner,0,tau,!internal)
 profile.holes.push(bore)
 const g=new T.ExtrudeGeometry(profile,{depth:.138,curveSegments:72,bevelEnabled:true,bevelSegments:1,bevelSize:.006,bevelThickness:.006})
 g.translate(0,0,-.07);return g
}
// At the limit, integrate the unresolved escapements in material space. Eight
// orders represent 7^8 bearings, not millions of separate JS scene nodes.
const dial=`
varying vec2 local;uniform float epoch,order;uniform vec3 tint;
mat2 r2(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float rim(float x,float w,float edge){return 1.-smoothstep(w,w+edge,abs(x));}
vec3 rosette(vec2 p,float k,float age,float px,float turn){
 float r=length(p),a=atan(p.y,p.x+.000001);
 vec3 light=mix(vec3(.67,.302,.088),vec3(.18,.32,.45),.5+.5*cos(k*11.71));
 float brass=.17+.83*pow(.5+.5*sin(a*2.+k*1.6),5.);
 float radial=rim(r-.819,.014,px)+.77*rim(r-.866,.006,px)+rim(r-.308,.021,px);
 float rays=pow(.5+.5*cos(a*6.+turn),86.)*ramp(.92,.84,r)*ramp(.26,.32,r);
 float mark=step(.53,fract(a*17.188+k))*rim(r-.782,.016,px);
 float star=rim(r-.08,.019,px)+.037/(.032+r*r*8.);
 // Winding filaments, retaining screws and six brushed planetary trains.
 float sector=floor((a+.52)*.9549296);
 vec2 q=p*r2(sector*PI/3.)-vec2(.542,0.);
 float d=length(q),tooth=atan(q.y,q.x+.00001)+turn;
 float cut=pow(.5+.5*cos(20.*tooth),5.);
 float dial=rim(d-.208,.012,px)+rim(d-.146,.012+.027*cut,px);
 float bolt=rim(d,.036,px)+rim(d-.087,.005,px);
 float scroll=pow(.5+.5*sin(a*3.+64.*r+sin(26.*r-age*.31)+age*.56),4.);
 float micro=pow(.5+.5*sin(r*128.+k),7.);
 float lap=pow(.5+.5*sin(2.*a+age*.37+sector*.47),4.);
 float teeth=radial+rays+.46*mark;
 vec3 col=vec3(.003,.006,.012)+light*brass*(teeth+.013)+tint*star*(.6+.5*cos(k+age));
 vec3 glint=mix(vec3(.81,.45,.21),vec3(.29,.68,.86),.5+.43*cos(k+sector));
 col+=glint*(dial*.49+bolt*.37+micro*.19+scroll*.116)*(.47+.94*lap);
 col+=glint*scroll*exp(-d*8.)*.63+vec3(.23,.37,.76)*scroll*exp(-r*4.1);
 col+=vec3(.96,.55,.19)*rim(r-.698,.004,px)*.47;
 return col;
}
void main(){
 vec2 p=local;float px=length(fwidth(local));
 float k=order*5.7621,turn=epoch*.074;
 vec3 col=vec3(0.);
 for(int i=0;i<8;i++){
  float r=length(p);
  float a=atan(p.y,p.x+.000001);
  vec3 c=rosette(p,k,epoch,px,turn);
  if(float(i)>=order-.1||r>.813||px>.141){col+=c;break;}
  col+=c*.143;
  r=length(p);p*=r2(k*.29+turn);
  if(r<.309){p*=3.1;px*=3.1;k+=1.8;}
  else{
   float face=floor(atan(p.y,p.x+.00001)*.95492966+.5);
   p*=r2(face*PI/3.);
   p=(p-vec2(.57,0.))/.24;px/=.24;
   if(length(p)>.996){col+=c*.61;break;}
   k+=face*24.59;
  }
  turn=-turn*1.33333;
 }
 col+=vec3(.09,.061,.038)*exp(-110.*abs(length(local)-.99));
 gl_FragColor=vec4(col,1.);
`
export function* infinity(scene,u){
 const R=rng(661),family=group(scene),levels=[]
 let epoch={value:0},tint={value:new T.Color()}
 const alloy=material(0xb47632,.82,.31),pale=material(0xead39c,.91,.21),coal=material(0x111628,.68,.33),steel=material(0x6582a7,.84,.32)
 const hub=cut(36,1),satellite=cut(27,.75),rim=cut(90,2.5,true)
 const bar=new T.BoxGeometry(),cuff=new T.TorusGeometry(1,.012,6,116),glass=new T.CircleGeometry(.643,96)
 const ruby=new T.SphereGeometry(1,10,6),lum=glow(0xffb355)

 const brace=new T.RingGeometry(2.58,2.92,120)
 for(let n=0;n<N;n++){
  if(n%2===0)yield
  let world=group(family),carrier=group(world),outer=group(world),sun=group(world),planets=[]
  const casing=n%2?steel:alloy
  obj(sun,hub,casing)
  for(let r of [.873,.91]){
   let arc=obj(sun,cuff,r<.89?pale:coal,0,0,.078)
   arc.scale.setScalar(r)
  }
  const clock=shader({...u,epoch,tint,order:{value:n}},`
   varying vec2 local;
   void main(){local=position.xy/.643;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,dial,{side:T.DoubleSide})
  for(let j=0;j<6;j++){
   let a=j*pi/3+n*.187
   let wheel=group(carrier,1.75*cos(a),1.75*sin(a),0)
   obj(wheel,satellite,j%3?casing:pale)
   obj(wheel,glass,clock,0,0,.022)
   for(let [r,z,m] of [[.632,.061,pale],[.584,.052,casing],[.221,.065,steel]]){
    obj(wheel,cuff,m,0,0,z).scale.setScalar(r)
   }
   let cage=group(wheel)
   for(let k=0;k<2;k++){
    let hoop=obj(cage,cuff,k?pale:steel)
    hoop.scale.setScalar(.587);hoop.rotation.x=k?.79:-.29;hoop.rotation.z=k*.59
   }
   planets.push([wheel,cage,a])
  }
  instances(carrier,bar,coal,12,(o,i)=>{
   let a=(i%6)*pi/3+n*.187
   o.rotation.z=a;o.position.set(1.79*cos(a),1.79*sin(a),-.25-.2*(i>5));o.scale.set(1.81,.16,.22)
  })
  obj(outer,rim,casing);obj(outer,brace,coal,0,0,-.068)
  for(let r of [2.63,2.77,2.87])obj(outer,cuff,r===2.77?casing:pale,0,0,.016).scale.setScalar(r)
  instances(outer,bar,casing,288,(o,i)=>{
   let a=tau*i/288;o.rotation.z=a;o.position.set(2.757*cos(a),2.757*sin(a),.024);o.scale.set(i%6?.071:.24,.027,.034)
  })
  instances(outer,ruby,lum,36,(o,i)=>{
   let a=(i+.5)*tau/36;o.position.set(2.723*cos(a),2.723*sin(a),.054);o.scale.setScalar(i%6?.013:.024)
  })
  // The indexing marks are brass inlay on an inclined outer race.
  const arc=group(world)
  obj(arc,cuff,casing).scale.setScalar(2.671)
  obj(arc,cuff,pale).scale.setScalar(2.725)
  instances(arc,bar,alloy,84,(o,i)=>{
   let a=i*tau/84;o.position.set(cos(a)*2.7,sin(a)*2.7,0);o.rotation.z=a;o.scale.set(.081,.029,.096)
  })
  levels.push({world,sun,outer,planets,arc})
 }
 yield
 const visit=presence(scene,u)
 yield
 const outermost=horizon(scene)
 yield
 const mass={value:0},band=shoal(scene,u,mass)
 yield
 const glints=clouds(scene,u,26000,(add,i)=>{
  let a=R()*tau,dist=7+R()**2*55
  add(cos(a)*dist,sin(a)*dist,R()*18-16,i%4?0xf5ab68:0x6ebbff,.12+R()*.61,.04+R()**5*.118,R())
 },`float age=max(0.,t-64.);
  b*=ramp(13.,19.,age)*ramp(50.,42.,age);
  p.xy*=rot(age*.057);
  p.z+=2.9*sin(age*.37+seed*12.);p.xy*=.39+.6*sin(seed*7.+age*.39)*sin(seed*7.+age*.39);`)
 return (e,turn,aspect,hero,pose,lights)=>{
  const wall=e
  mass.value=e
  if(reel.branch&&e>37){const x=Math.min(3.62,e-37);e=37+x-x*x/7.24}
  band(wall);family.visible=e>10.6;glints.visible=wall>11&&wall<51
  let seen=smooth(e,10.6,16.55),focus=.15*smooth(e,14.2,25.6)+.85*smooth(e,21.7,38.6)
  let flight=8.235*focus+.33*smooth(e,37,44),scale=Math.pow(3,-flight),w=Math.max(1,.94/aspect)
  hero.visible=hero.visible&&scale>.00125
  hero.scale.setScalar(.65*scale)
  tint.value.copy(memory.tone);epoch.value=e
  const fade=smooth(e,40,48)
  if(!family.visible){visit(e);return outermost(wall,aspect,family,lights,pose)}
  // Lock in the first driving teeth from behind the returning orrery.
  lum.color.copy(memory.tone).multiplyScalar(.62+.29*sin(e*2.))
  // Start the outer works fully occluded by the heart. Advance along its
  // sightline, never across the far clip plane, even on portrait screens.
  const depth=-96*(1-seen)**2
  family.position.set(depth*pose[0]/pose[2],depth*pose[1]/pose[2],depth)
  family.scale.setScalar(.003+.997*seen)
  for(let [i,o] of levels.entries()){
   let r=pitch*scale*3**i
   o.world.visible=r<38&&r>.004
   if(!o.world.visible)continue
   o.world.scale.setScalar(r)
   o.world.position.z=-.169*(r-pitch*scale)
   let s=turn*(-.4)**i
   // A 27-tooth planet presents a gap opposite every tooth. Compensate
   // the internal cut for each carrier’s arbitrary starting rotation.
   o.sun.rotation.z=s;o.outer.rotation.z=-.4*s+(pi+126*i*.187)/90
   for(let [g,c,a] of o.planets){
    g.rotation.z=a+36*(a-s)/27
    c.rotation.y=.52+.23*cos(e*.29+a);c.rotation.z=.17*e+a
   }
   o.arc.rotation.set(.24*sin(.34*e+i),.41*cos(.22*e+i),i*.57+.17*e)
  }
  // Grazing key tracks the edge revealed by each new order.
  lights[0].intensity=(1.94+.37*cos(e*.87))*(1-.93*fade);lights[1].intensity=2.26*(1-.94*fade)
  scene.environmentIntensity=.61*(1-.94*fade)
  visit(reel.branch?0:e)
  let route=rail(e,[
   [13,5.23*w,-2.93,15.96*w,0,0,0,-.085],
   [17,3.5*w,-3.2,16*w,0,0,0,-.09],
   [21,-4.2*w,5.2,16.3*w,.21,0,0,.27],
   [26,-9*w,5.9,11.8*w,1.18,-.7,0,.64],
   [32,1.9*w,-8,14*w,-.3,1.2,0,.13],
   [36,8*w,-4.3,14*w,0,0,0,-.34],[38,5*w,-.81,16*w,0,0,0,-.24],
   [41,2*w,1.1,16.9*w,0,0,0,-.12],
   [45,0,1.32,17*w,0,2.4,0,.024],
   [49,0,.88,17*w,0,4.6,0,.016],
   [53,0,.86,17*w,0,4.68,0,.01]])
  let k=smooth(e,12.99,16.18)
  return outermost(wall,aspect,family,lights,pose.map((x,i)=>x+(route[i]-x)*k))
 }
}
