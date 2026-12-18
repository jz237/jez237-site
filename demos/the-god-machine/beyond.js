import {reel} from './director.js?v=70'
import {echo} from './echo.js?v=70'
import {memory} from './witnesses.js?v=70'
import {infinity} from './eternity.js?v=70'
import {build} from './machine.js?v=70'
import {T,V,staged,tau,pi,sin,cos,rng,group,obj,shader,sky,rail,clouds,instances,ring,glow,lamp,material,smooth,wire} from './atelier.js?v=70'
// Adaptive ray bending, disc crossings and asymmetric emission; artistic metric, not a GR solver.
export function umbra(scene,u){
 sky(scene,u,`
 vec3 disk(vec3 hit,vec3 v){
 float r=length(hit.xz);vec2 h=normalize(hit.xz);
 float a=atan(h.x,h.y);float dop=dot(v.xz,vec2(h.y,-h.x));
 float delta=max(0.,t-42.);
 float localTime=t-delta+.043*delta+4.785*(1.-exp(-delta*.2));
 float age=mix(localTime,t,ramp(2.,7.,r));
 vec2 spiral=h*rot(-age*.6/pow(r,.67)+r*.69);
 float wisps=fb(vec3(spiral*6.,r*14.));
 float striae=.6+noise3(vec3(r*39.,spiral*2.))*.64;
 float hot=ramp(7.,1.61,r);
 vec3 c=mix(vec3(1.,.12,.013),vec3(1.18,.69,.26),hot);
 c=mix(c,vec3(.48,.68,1.),ramp(.3,1.,dop)*hot);
 float resonance=ramp(33.,42.,t)*ramp(56.,46.,t);
 float pattern=pow(.5+.5*cos(a*6.+age*.69),21.);
 c*=1.-resonance*(.72*pattern+.39*pow(.5+.5*cos(r*27.),12.));
 return c*(.34+wisps*wisps*3.)*striae*ramp(1.48,1.83,r)*hot*hot*(1.19+dop*1.11)*2.;
 }
 void main(){
 vec3 p=cameraPosition,v=normalize(ray),c=vec3(0.);float minR=100.,tr=1.,halo=0.;
 for(int i=0;i<86;i++){
 float r=length(p);minR=min(minR,r);if(r<.848){tr=0.;break;}
 if(r>25.&&dot(p,v)>0.)break;
 float ds=r*.089;
 vec3 old=p;
 vec3 radial=p/r;
 v=normalize(v-(radial-dot(v,radial)*v)*(.91*ds/(r*r)));
 p+=v*ds;
 if(p.y*old.y<0.){
 vec3 hit=mix(old,p,old.y/(old.y-p.y));
 vec3 energy=disk(hit,v);c+=tr*energy;
 tr*=1.-sat(length(energy)*.79);
 }
 halo+=tr*exp(-abs(p.y)*6.)*ds*exp(-abs(r-2.31)*.86)*.099;
 if(tr<.006)break;
 }
 vec3 space=v;space.xy*=rot(.36);
 space.xz*=rot(.013*max(0.,t-47.)*max(0.,t-47.));
 float neb=fb(space*5.+.02*t);
 vec3 bg=stars(space)*1.35+vec3(.14,.27,.59)*pow(neb,2.1)*exp(-abs(space.y+.25)*5.);

 c+=tr*bg+vec3(.98,.34,.103)*halo*.65;
 gl_FragColor=vec4(c,1.);`)
 return t=>rail(t,[[0,2,8,22,0,0,0,-.36],[15,-3,.72,13,0,0,0,-.09],[26,-7,-1.8,7,0,0,0,.35],[37,-4,-7,1,0,0,0,1.16],[49,5,.62,5,0,0,0,2.76],[59,1,.5,2.45,0,0,.01,3.88],[64,.2,.16,.94,0,0,0,4.6]])
}
// The violet bearing reveals the other way through the fold. Four
// shutter assemblies address the side passage and retract as we approach.
function meridian(scene){
 const steel=material(0x403450,.94,.22),brass=material(0xe6b671,.81,.26)
 const opal=glow(0xb395ff),pill=new T.BoxGeometry(),boss=new T.TorusGeometry(.035,.008,6,24),pearl=new T.SphereGeometry(.026,12,7),cores=[]
 for(let [z,r] of [[-3.15,.63],[-5.56,.85],[-8.92,.74],[-12.61,.61]]){
  const world=group(scene,0,0,z),blades=group(world)
  for(const [radius,size,m] of [[.90,.063,steel],[.836,.024,brass],[.873,.006,opal],[.97,.009,brass]]){
   ring(world,radius,size,m)
  }
  instances(world,pill,brass,144,(o,i)=>{
   const a=i*pi/72;o.position.set(cos(a)*.926,sin(a)*.926,.058)
   o.rotation.z=a;o.scale.set(i%6?.045:.15,.009,.023)
  })
  for(let i=0;i<12;i++){
   const wing=group(blades),hinge=group(wing,.83)
   wing.rotation.z=i*pi/6
   obj(hinge,pill,steel,-.213,0,.06).scale.set(.411,.12,.044)
   for(let side of [-1,1])obj(hinge,pill,brass,-.199,.059*side,.077).scale.set(.411,.012,.015)
   obj(hinge,boss,brass,-.374,0,.09)
   obj(hinge,pearl,opal,-.374,0,.091)
   obj(hinge,pill,brass,-.17,0,.087).scale.set(.29,.009,.007)
  }
  cores.push([world,blades,r])
 }
 return (view,t)=>{
  for(const [world,blades,r] of cores){
   const d=view[2]-world.position.z
   const open=1-smooth(d,.26,1.97)
   world.visible=d>-.94&&d<6.9
   world.rotation.z=t*.17+world.position.z
   blades.rotation.z=-t*.46
   for(const wing of blades.children)wing.children[0].rotation.y=1.46*open
   const k=smooth(d,6.9,4.3)
   world.scale.setScalar(Math.max(.0001,k)*(.71+r+.057*sin(world.position.z)))
  }
 }
}
export function fold(scene,u){
 const branch=!!(memory.seen&4),arms=branch?meridian(scene):null
 sky(scene,{...u,way:{value:branch?1:0}},`
 uniform float way;
 vec3 trap;
 float map(vec3 p){
 p.z=mod(p.z+3.,6.)-3.;
 p.xy*=rot(p.z*.23+.086*t+way*.93*sin(t*.31+p.z*.43));
 float voidD=.71+.18*sin(1.7*p.z+t*.23)-length(p.xy);float scale=1.;
 trap=vec3(100.);
 for(int i=0;i<4;i++){
 p=abs(p);p.xy*=rot(.48+.35*sin(t*.086));
 p=abs(p);
 if(p.x<p.y)p.xy=p.yx;
 if(p.x<p.z)p.xz=p.zx;
 if(p.y<p.z)p.yz=p.zy;
 p=p*1.89-vec3(2.38,1.18,.49);
 p.yz*=rot(.48+.34*cos(t*.17));
 trap=min(trap,abs(p));scale*=1.89;
 }
 return max(voidD,(dot(abs(p),vec3(.577))-.73)/scale);
 }
 void main(){
 vec3 rd=normalize(ray),ro=cameraPosition;
 float path=0.,fire=0.,d=1.;
 vec3 point=ro;
 for(int i=0;i<62;i++){
 point=ro+rd*path;d=map(point);
 fire+=.0042/(.025+abs(d));
 if(d<.0014||path>16.)break;
 path+=max(.001,d*.81);
 }
 vec3 palette=mix(vec3(.055,.43,1.),vec3(1.,.15,.046),.5+.5*sin(t*.13+point.z*.61));
 vec3 c=palette*fire*.038;
 if(d<.0014){
 vec3 id=trap;vec2 e=vec2(.0012,0.);
 vec3 N=normalize(vec3(map(point+e.xyy),map(point+e.yxy),map(point+e.yyx))-d);
 vec3 R=reflect(rd,N);
 float spec=pow(max(0.,dot(R,normalize(vec3(.53,.54,-.33)))),22.);
 vec3 tint=mix(palette,vec3(.8,.79,.77),ramp(0.,.41,id.y));
 c+=tint*(.025+.52*max(0.,dot(N,normalize(vec3(.52,.8,.25)))))*(.065+id.z*.48);
 c+=vec3(1.,.82,.59)*spec*.69;
 c+=palette*pow(1.-abs(dot(rd,N)),4.)*.6;
 c+=palette*exp(-abs(id.x)*63.)*(.5+.5*sin(point.z*3.-t*3.))*2.;
 }
 gl_FragColor=vec4(c*exp(-path*.11),1.);`)
 return t=>{
 let view=rail(t,[[0,.19,.1,1,0,0,-2,0],[14,0,.07,-2,.06,.16,-6,.87],[22,.4,-.31,-3.6,.71,.35,-5.9,1.41],[35,.01,.13,-5,0,0,-6,-.22],[49,0,0,-10,.21,.34,-13,-1.19],[64,.22,.19,-17,0,0,-21,1.42]])
 if(arms){
  let k=smooth(t,4,18)*(1-smooth(t,52,62))
  view[0]=view[0]*(1-k)-.23*k*cos(t*.41)
  view[1]=view[1]*(1-k)+.19*k*sin(t*.27)
  view[3]=view[3]*(1-k)-.38*k*cos(t*.41+.72)
  view[4]=view[4]*(1-k)+.24*k*sin(t*.27+.59)
  view[6]-=k*1.36;arms(view,t)
 }
 return view
 }
}
// Build the canopy and machinery in the approach to this act. Keep one
// random stream across all steps, including when a seek drains them at once.
export const arbor=staged(sprout)
function* sprout(scene,u,sets){
 let r=rng(72),branches=[],leaves=[]
 function fork(a,v,n,start){
 let end=a.clone().add(v),len=v.length()
 branches.push([a,end,len,n,start])
 if(n<1){leaves.push(end);return}
 let count=n>6?4:n>3?3:2
 for(let j=0;j<count;j++){
 let theta=tau*j/count+r()*.7+start*1.72
 let direction=new V(cos(theta),r()*.96-.31,sin(theta)).multiplyScalar(.72+r()*.5)
 direction.addScaledVector(v,1.09/len).normalize().multiplyScalar(len*(.64+.2*r()))
 fork(end,direction,n-1,start+1.8+r()*1.86)
 }}
 fork(new V(0,-4,0),new V(0,2.26,0),8,0)
 let roots=branches.filter(q=>q[3]>2)
 for(let [a,b,l,n,start] of roots){
 let flip=p=>new V(p.x*1.42,-4-(p.y+4)*.42,p.z*1.42)
 branches.push([flip(a),flip(b),l*.53,n*.74,start*.59])
 }
 sky(scene,u,`void main(){vec3 p=normalize(ray);float f=fb(p*3.+vec3(.01*t,0.,0.));
 float aurora=pow(sat(1.-abs(p.y+.14+.51*(f-.5))),6.);
 vec3 col=mix(vec3(.035,.16,.23),vec3(.29,.067,.13),f)*aurora*f;
 gl_FragColor=vec4(stars(p)*.7+col*(1.-ramp(39.,52.,t)),1.);`)
 for(let i=0;i<33;i++){
 let a=i*2.399,previous=new V(0,-2.05-.81*r(),0)
 for(let j=1;j<14;j++){
 let rad=.16*j*(.45+r()*.21);a+=.12*sin(j+i)
 let dest=new V(rad*cos(a),previous.y-.073-.13*r(),rad*sin(a))
 branches.push([previous,dest,.1,5.4-j*.36,.22*j]);previous=dest
 }}
 yield
 let wood=instances(scene,new T.CylinderGeometry(.67,1,1,6),shader(u,`
 varying vec3 hue;
 void main(){float s=smoothstep(instanceColor.x,instanceColor.x+3.9,t);
 vec3 p=position;p.y=(p.y+.5)*s-.5;p.xz*=s;
 p*=1.-smoothstep(31.+instanceColor.y,43.+instanceColor.y,t);
 vec3 N=normalize(mat3(instanceMatrix)*normal);
 hue=vec3(.38,.16,.031)*(.24+abs(N.z)*.71+1.8*pow(.5+.5*sin(instanceColor.x-t*2.),8.))*s;
 hue*=1.-smoothstep(30.+instanceColor.y,41.+instanceColor.y,t);
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);}`,
 `varying vec3 hue;void main(){gl_FragColor=vec4(hue,1.);`),branches.length,(o,i)=>{
 let [a,b,l,n,start]=branches[i];o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize());let w=.005+.0018*n*n
 o.scale.set(w,a.distanceTo(b),w)
 })
 const starts=new Float32Array(branches.length*3)
 branches.forEach((b,i)=>{starts[3*i]=b[4];starts[3*i+1]=b[3]*.61})
 wood.instanceColor=new T.InstancedBufferAttribute(starts,3)
 yield
 let tmp=new T.Matrix4,point=new V
 let bins=sets.filter(m=>m.geometry.attributes.position&&m.count>1)
 let sparks=clouds(scene,u,98000,(add,i)=>{
 let [a,b,l,n,start]=branches[Math.floor(r()*branches.length)]
 point.lerpVectors(a,b,r())
 let spread=.028+.096*r()
 add(point.x+spread*(r()-.5),point.y+spread*(r()-.5),point.z+spread*(r()-.5),i%7?0xffaf44:0x70fcff,.31+r()*.86,.023+r()**6*.091,start/30)
 },`
 float on=smoothstep(seed*30.,seed*30.+2.,t);b*=on;
 float fly=smoothstep(29.+seed*5.,48.+seed*6.,t);
 p+=sin(p*3.+t*.57)*.054;
 vec3 drift=vec3(sin(position.y*7.+seed),cos(position.x*4.),cos(position.y*6.))*sin(fly*PI)*3.4;
 p.xz*=rot(fly*7.);p=mix(p,target,fly)+drift;
 p.xy*=rot(fly*.1+max(0.,t-53.)*.063);p.xz*=rot(fly*.41);
 b*=(.4+.3*sin(seed*465.+t*2.)+.3*fly)*(1.-smoothstep(53.,56.,t));r*=1.-.55*fly;`)
 yield
 const target=new Float32Array(98000*3)
 for(let i=0;i<98000;i++){
 if(i&&i%12250===0)yield
 let m=bins[Math.floor(r()*bins.length)],pos=m.geometry.attributes.position
 m.getMatrixAt(Math.floor(r()*m.count),tmp);point.fromBufferAttribute(pos,Math.floor(r()*pos.count)).applyMatrix4(tmp).multiplyScalar(.65)
 point.toArray(target,i*3)
 }
 sparks.geometry.setAttribute('target',new T.BufferAttribute(target,3));sparks.material.vertexShader='attribute vec3 target;\n'+sparks.material.vertexShader
 // The last beat passes through all the branches before the mechanism reforms.
 yield
 let embers=clouds(scene,u,9000,(add,i)=>{
 let a=r()*tau,y=r()*2-1,d=Math.sqrt(1-y*y)
 add(d*cos(a),y,d*sin(a),i%4?0xffd5a1:0x93ccff,.26+r(),.013+.054*r(),r())
 },`float tick=smoothstep(24.,35.,t);p*=tick*(4.+6.*seed);p.y+=1.;p.xz*=rot(t*.16);
 b*=sin(tick*3.14159)*.64;`)
 let flame=clouds(scene,u,17000,(add,i)=>{let d=r()**2*.42,a=r()*tau;add(d*cos(a),d*sin(a),r()*.43,0xffbf65,r(),.082*r(),r())},'b*=(1.-smoothstep(54.,57.,t))*smoothstep(46.,54.,t)*(.61+.39*cos(6.283*t));p*=1.+.12*sin(t*6.283);')
 const traveller=echo(scene,u,-.544,-3.96,.251,.67,-.064)
 yield
 const returner=group(scene),instrument=build(returner)
 for(let m of instrument.sets){m.userData.shared=true;m.userData.original=true}
 yield
 const orders=yield* infinity(scene,u)
 // Measure stroke progress from the same 66 ms catch as the brass sample.
 // A short impulse and the flywheel's coast add up to one half-tooth.
 // Evaluate from the clock, never from frame count.
 let firstCatch=null
 const clutch={hub:0,banks:new Float64Array(6)}
 function shaft(strokes,lag,coast,ramp){
 const x=Math.max(0,strokes-lag),whole=Math.floor(x),u=x-whole
 const travel=whole+coast*u+(1-coast)*smooth(u,0,.4)
 return pi/16*(travel<ramp?travel*travel/(2*ramp):travel-ramp*.5)
 }
 // Start next to the pallet, then close the clutches around the rim.
 const delays=[8,12,10,6,4,2]
 const low=lamp(scene,0xffba74,0,-.33,-.74,1.08,1.55)
 const high=lamp(scene,0xaecfff,0,.76,-1.08,.94,1.4)
 const keylights=scene.children.filter(o=>o.isDirectionalLight)
 // The witness and the vault change the active lights after the chapter
 // takes the screen. Prepare the actual PBR variants before any teeth land.
 const pieces=[...new Map(instrument.sets.map(m=>[m.material.id,m])).values()]
 scene.userData.preroll=()=>u.t.value>16&&u.t.value<54?pieces.pop():null
 return (t,motion,phase,aspect,elapsed)=>{
 if(elapsed>0)traveller(0,null,false)
 if(elapsed<=0)firstCatch=null
 else if(firstCatch===null)firstCatch=Math.ceil((phase-elapsed-.066)*2)
 const brake=reel.branch?Math.max(0,elapsed-37):0
 const trim=brake-Math.min(3.62,brake)+Math.min(3.62,brake)**2/7.24
 const strokes=firstCatch===null?0:Math.max(0,(phase-trim-.066)*2-firstCatch)
 const retreat=smooth(elapsed,1,14.5)
 clutch.hub=shaft(strokes,0,.37,5)
 for(let j=0;j<6;j++)clutch.banks[j]=shaft(strokes,delays[j],.58,6)
 const turn=-shaft(strokes,3,.89,16)/6
 let close=smooth(t,54,62),metal=smooth(t,52.1,55.4)
 returner.visible=t>=52
 if(returner.visible&&elapsed<36){
 returner.rotation.set(0,0,0);returner.scale.setScalar(1);returner.updateMatrixWorld(true)
 instrument.drive(.59,-1,0,phase,null,clutch)
 returner.scale.setScalar(.65)
 returner.rotation.set(0,.41*(1-close),(-.1-Math.max(0,t-53)*.063)*(1-close)+turn,'YXZ')
 }
 low.intensity=.48*close*(1-retreat);high.intensity=.41*close*(1-retreat)+39*retreat
 high.position.set(.76-4.48*retreat,-1.08+4.7*retreat,.94+.14*retreat)
 high.intensity*=1-smooth(elapsed,17,24);high.distance=1.4+4.8*retreat
 // A raking reflection follows the first pinion out from the escapement.
 const lead=smooth(elapsed,.3,5.1)
 low.position.set(-.33+1.82*lead,-.74-1.51*lead,1.08)
 low.intensity+=.72*lead*(1-retreat)
 scene.environmentIntensity=.92*metal
 keylights[0].intensity=2.33*metal;keylights[1].intensity=2.21*metal
 sparks.visible=flame.visible=t<57
 let w=Math.max(1,1.28/aspect)
 if(elapsed<=0)orders(elapsed,turn,aspect,returner,[],keylights)
 if(elapsed>0){
 // Follow the near gear, then reveal the unbroken rotation against the stars.
 const a=smooth(elapsed,.36,4.8),b=smooth(elapsed,2.3,8.7),c=smooth(elapsed,4.2,15)
 const wide=Math.max(1,1/aspect)
 return orders(elapsed,turn,aspect,returner,[
 .247+.77*a+1.21*b+c*(5.23*wide-2.227),
 -1.19-.58*a-1.31*b+c*(.25-3.18*(wide-1)),
 .5135+.63*w+.57*a*w+1.63*b*w+c*(15.96*wide-.5135-2.83*w),
 (.06175+.71*a+.48*b)*(1-c),(-.884-.485*a-.71*b)*(1-c),
 (.517-.33*a)*(1-c),-.1+.085*a-.165*b+.095*c],keylights)
 }
 const sight=rail(t,[[0,0,-2.7,5,0,-2.9,0,0],[9,3,-.7,8,0,-1,0,.1],[21,9,3,8,0,.1,0,.07],[30,3,5,12,0,0,0,0],[40,-6,3,15,0,0,0,-.18],[51,0,0,12,0,0,0,.01],[54,.4,-.28,11.5,0,0,0,.03],[57,1.28,-1.08,6.45,.06,-.49,.3,-.11],[60,.45,-1.19,1.97,.06,-.87,.511,-.08],[62,.247,-1.19,.5135+.63*w,.06175,-.884,.517,-.1],[64,.247,-1.19,.5135+.63*w,.06175,-.884,.517,-.1]])
 traveller(t*.72+2.9,sight,t<23)
 const ghost=scene.userData.visitor
 ghost.root.scale.multiplyScalar(1-smooth(t,13.5,21.5))
 ghost.light.intensity*=1-smooth(t,13.5,19)
 return sight
 }
}
