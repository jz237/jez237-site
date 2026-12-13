import {T,V,TAU,PI,mesh,group,sin,cos,U,seed,clamp,smooth,mix,bell,gate,common,wrap} from './core.js'
import {Braid} from './water.js'
import {Veil} from './veil.js'
import {Larva} from './larva.js'

// Short, muscular acceleration followed by a long fluid glide. Tangents use
// physical time rather than the index of the control point.
const current=[
 [33,.026,.031,.269],[36.2,.128,.146,.334],[40,.219,.206,.361],[47,.3,.223,.351],
 [52.8,.332,.225,.361],[55.1,.298,.241,.389],[57.8,.313,.139,.45],[60,.213,-.103,.506],
 [62.7,.113,-.334,.427],[64.1,-.021,-.298,.444],[67,-.223,-.161,.522],
 [70,-.294,.022,.548],[71.4,-.262,.152,.573],[75,-.141,.232,.504],[80,.067,.236,.529],
 [86,.21,.125,.595],[89,.18,.072,.624],[94,.098,.11,.657],[101,.08,.114,.626],
 [105,.195,.166,.609],[108,.095,.11,.49],[113,-.087,.137,.445],[118,-.16,.106,.42],
 [126,-.218,.038,.401],[151,-.213,.102,.429],[163,-.184,.137,.467],
 [167,-.089,.189,.501],[169.6,.05,.068,.459],[173,.184,-.149,.442],[178,.318,-.103,.466],
 [181,.313,.104,.437],[185,.187,.176,.485],[190,.084,.121,.511],[194,.056,.109,.497],
 [204,.026,.114,.484],[209,.006,.049,.517],[213,.096,.012,.472],[217,.241,-.048,.449],
 [223,.215,.128,.443],[240,.189,.014,.398],[259,-.11,-.149,.512],[275,.081,.033,.479],
 [281,.099,.053,.518],[285,.067,.018,.621],[289,.008,.017,.7755],[293,.011,.019,.773],
 [295,.051,-.021,.587],[300,.224,-.122,.446],[307,.296,.056,.388]]
function sample(t,out){
 let i=Math.max(0,current.findLastIndex(k=>k[0]<=t)),a=current[Math.max(0,i-1)],b=current[i],c=current[i+1]||b,d=current[i+2]||c
 let dt=c[0]-b[0],p=clamp((t-b[0])/Math.max(.01,dt)),q=1-p
 for(let j=1;j<=3;j++){
  const slopeA=(c[j]-a[j])/(c[0]-a[0]),slopeB=(d[j]-b[j])/Math.max(.01,d[0]-b[0])
  out.setComponent(j-1,mix(b[j],c[j],p*p*(3-2*p))+p*q*dt*(q*slopeA-p*slopeB))
 }
 return out
}
function strand(u,tint,streak=false){
 return new T.ShaderMaterial({uniforms:{...u,...U({hue:new T.Color(tint),front:0,brightness:0})},side:T.DoubleSide,
 vertexShader:`varying vec3 P,N;attribute float lengthwise;varying float s;
 void main(){s=lengthwise;P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`${common}
 varying vec3 P,N;varying float s;uniform float front,brightness;uniform vec3 hue;uniform vec4 peel;
 void main(){
  if(peel.w<1.&&dot(P,peel.xyz)>peel.w)discard;
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  vec3 cells=texture2D(mapBio,vec2(s*2.,dot(n,vec3(.31,.37,.42)))).rgb;
  float bump=pow(.5+.5*sin(s*181.+cells.g*5.),4.);
  float light=peak((s-front)*13.)*brightness;
  float saturn=sat(.6+.46*dot(n,normalize(lamp-P)));
  vec3 c=hue*(.25+.74*saturn)*(.45+.39*cells.g+.18*bump+.08*white);
  c=mix(c,vec3(.057,.006,.004),sat(cells.r*1.64+cells.b*.69));
  c*=.41+.65*noise(vec2(s*23.,n.y*6.));
  c+=glint(P,n,v,.058)*.33;
  c+=vec3(.89,.28,.015)*light*.94;
  gl_FragColor=vec4(c,1.);
 }`})
}
function cord(parent,u,n,l,r,tint){
 const m=strand(u,tint),c=new Braid(parent,n,l,r,m)
 const axis=new Float32Array(c.pts.count)
 for(let i=0;i<axis.length;i++)axis[i]=(Math.floor(i/c.sides)%(l+1))/l
 c.obj.geometry.setAttribute('lengthwise',new T.BufferAttribute(axis,1));c.light=m.uniforms
 return c
}
function stain(g,u){
 const c=mesh(g,new T.PlaneGeometry(1,1,42,7),new T.ShaderMaterial({uniforms:{...u,...U({where:V(),stamp:0})},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 varying vec2 st;varying vec3 P,N;
 uniform vec3 where;
 void main(){
  st=uv;float a=asin(clamp(where.x/.883,-.66,.66))+.183*position.x;
  N=vec3(sin(a),0.,cos(a));P=N*.881+vec3(0.,where.y+.161*position.y,.0);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
 fragmentShader:`${common}
 varying vec2 st;varying vec3 P,N;uniform float stamp;
 void main(){
   vec2 q=st-.5;
   vec3 tex=texture2D(mapBio,st*.59).rgb;
   float a=atan(q.y,q.x),r=length(q)+.013*tex.g;
   float arc=cos(153.*r+3.*a+.73*sin(4.*a-10.*r)+2.*tex.g);
   float layer=pow(sat(.46+.54*arc),5.);
   float cover=stamp*(1.-smoothstep(.24,.43,r))*(.22+.74*layer)*(.33+.61*tex.g);
   vec3 v=normalize(cameraPosition-P);
   vec3 c=vec3(.53,.36,.211)+glint(P,normalize(N+.063*arc),v,.123)+vec3(.18,.29,.31)*tex.g;
   gl_FragColor=vec4(c,cover);
 }`}))
 c.frustumCulled=false;c.renderOrder=10
 return c
}
function plume(parent,u){
 let n=670,geo=new T.BufferGeometry(),rnd=seed(69),a=[]
 for(let i=0;i<n;i++)a.push(rnd(),rnd(),rnd(),rnd())
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(3*n),3))
 geo.setAttribute('orbit',new T.Float32BufferAttribute(a,4))
 const m=new T.ShaderMaterial({uniforms:{...u,...U({comet:V(),trail:V(),age:0,fx:0,amount:0,high:900})},depthWrite:false,transparent:true,
 vertexShader:`attribute vec4 orbit;uniform float time,age,fx,amount,high;uniform vec3 comet,trail;varying float opacity;
 void main(){
  float u=orbit.x,a=orbit.y*6.283+u*5.1-.98*time;
  float flood=clamp(age-orbit.w*.64,0.,4.);
  float r=(.021+.25*orbit.z)*(.11+.89*amount)*(.25+.56*u+.23*flood);
  vec3 p=comet+vec3(sin(a)*r,cos(a)*r+.046*flood,-.049*u-.063*flood)-trail*u;
  p.xz*=min(1.,.865/max(.01,length(p.xz)));
  vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;
  gl_PointSize=clamp((.41+2.36*pow(orbit.w,6.))*high/900./max(.26,-e.z),1.,7.);
  opacity=fx*(.14+.61*orbit.z)*sin(u*3.14159);
 }`,
 fragmentShader:`varying float opacity;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.71,.74,.61,opacity*(1.-smoothstep(.17,.5,d)));}`})
 let pts=new T.Points(geo,m);pts.frustumCulled=false;pts.renderOrder=11;parent.add(pts)
 return pts
}
export class Young extends Larva{
 constructor(w){
  super(w.scene,w.u)
  const g=this.lines=group(w.scene);g.visible=false;g.userData.inCube=true
  this.w=w;this.seedPoint=V();this.bridgePoint=V();this.base=V();this.navel=V()
  this.veil=new Veil(g,w.u)
  this.cradle=cord(g,w.u,15,43,.00037,0xc9806b)
  this.leash=cord(g,w.u,9,70,.00049,0xa74223)
  this.duct=cord(g,w.u,11,72,.00196,0xbe623f)
  this.wake=plume(g,w.u);this.stain=stain(g,w.u);this.secondPrint=stain(g,w.u)
  this.pos=V();this.was=V();this.temp=V();this.at=V();this.path=V()
  this.previous=null
 }
 updateStory(s,m){
  const {w,body,lines}=this,b=s.after
  const view=!!b&&s.incident==null
  lines.visible=body.visible=view
  if(!view){this.previous=null;this.rest=null;return}
  const {a,spread,kick,larva,childBeat,take,lodged,grown,stolen,accept,gift,age,call,target,print}=b
  const {t}=s,S=(l,h)=>smooth(l,h,a),G=(l,r,u,v)=>gate(l,r,u,v,a),B=(c,d)=>bell(a,c,d)
  const nest=w.eversion.replica
  // The point is the tip of the figure's raised finger, not the origin of
  // the miniature. The base remains a consistent reference through release.
  const tip=w.eversion.model?.arm
  const A=tip?this.seedPoint.set(.03,.016,.045).applyMatrix4(tip.matrixWorld):this.seedPoint.set(.017,.018,.051).applyMatrix4(nest.matrixWorld)
  this.veil.update(a,A,b.flash)
  const H=w.organs.hearts[1].position
  const P=body.position
  const power=accept?gate(0,1.,3.71,5.98,age):0
  const starting=this.pos.copy(A)
  const e=S(9,30)
  starting.x+=e*(.027*sin(.38*t)+.013)
  starting.y+=e*(.053+.01*sin(.63*t))
  starting.z+=.036*S(8,18)+.092*S(17,32)
  sample(a,P).lerp(starting,1-S(22.3,34))
  // Approach the chosen point on glass, then let the reaction trail the
  // observer. Untouched playback instead follows the travelling lamp.
  if(a>=75&&a<108){
   const aim=b.pull
   const lead=this.at.copy(target);lead.z-=.198*(1.-S(88.5,91.4))
   P.lerp(lead,Math.max(.74*aim,S(85,91))*(1-S(100,106)))
  }
  if(a>=111&&a<172){
   this.at.copy(H).add(this.temp.set(.233+.029*sin(.33*t),.008+.026*sin(.52*t),.367+.045*sin(.46*t)))
   P.lerp(this.at,.52*G(114,120,160,169))
  }
  if(accept)P.lerp(this.at.copy(H).add(this.temp.set(.137,-.055,.34)),.86*power)
  else P.x+=.165*G(204,209,211,216)
  const afterglow=s.afterlab||0
  // Keep her outside the parent's ribbon while following an invitation
  // from either side. Work in cylindrical coordinates so successive taps
  // cannot pull the new animal through the middle of the tank.
  let near=0,alert=0,idleYaw=0,drift=0
  if(afterglow>0&&m&&s.experiment){
    const dt=Math.min(.09,s.dt),o=this.rest??={target:.456,callHeight:0,last:-1,yaw:.456,height:P.y,r:.5,hold:0}
    if(m.last>=m.terminal&&m.last!==o.last&&Math.hypot(m.point.x,m.point.z)>.5){
      o.target=Math.atan2(m.point.x,m.point.z)
      o.callHeight=clamp(m.point.y,-.53,.53)
      o.last=m.last
    }
    const since=o.last<0?1e4:t-o.last
    alert=1.-smooth(4.73,9.83,since)
    drift=smooth(0,3.9,afterglow)
    const cruise=.456+.393*sin(afterglow*.143)+.79*sin(.051*afterglow)
    const goal=cruise+wrap(o.target-cruise)*alert
    o.yaw+=clamp(wrap(goal-o.yaw)*(1.-Math.exp(-dt*1.93)),-dt*.93,dt*.93)
    o.height+=clamp((mix(-.034+.207*sin(.283*afterglow),o.callHeight,alert)-o.height)*(1.-Math.exp(-dt*1.79)),-dt*.293,dt*.293)
    const ready=1.-smooth(.015,.27,Math.abs(wrap(o.target-o.yaw))+Math.abs(o.height-o.callHeight))
    o.hold+=(ready*alert-o.hold)*(1.-Math.exp(-dt*2.58))
    near=o.hold
    const rr=mix(.643+.054*sin(.61*afterglow),.777,near)
    o.r+=(rr-o.r)*(1.-Math.exp(-dt*3.48))
    idleYaw=o.yaw
    P.lerp(this.at.set(o.r*sin(o.yaw),o.height,o.r*cos(o.yaw)),drift)
  }else this.rest=null
  const current=S(29,42)*(1-G(88.1,92,99,104))*(1-G(285,288,294,296))*(1-near)
  P.x+=current*(.009*sin(.911*t)+.006*cos(.374*t))
  P.y+=current*(.012*sin(1.318*t)+.007*sin(.528*t))
  P.z+=current*.018*sin(.712*t)
  let wind=(.28*sin(1.12*t)+.71*sin(.32*t)+.49*B(63,1.67)-.88*B(70,1.39))*current
  let turn=G(35,44,52,56)*.58-G(61,69,71,75)*.51+G(112,117,161,167)*.63
  turn+=.44*G(175,179,184,190)-.7*power-.67*G(211,218,275,283)
  let roll=.176*sin(.57*t)-.46*G(18,34,39,51)+1.736*G(54,59,61,67)+.68*G(69,72,74,80)-.61*G(117,124,160,172)
  roll+=.26*wind-.68*B(164,2.74)+.36*power+.12*B(268.6,.7)
  const grip=G(90.4,92.7,99.1,102)+G(286,289,293,294.8)+near
  body.rotation.set((-.058+.131*cos(1.23*t)+.09*kick)*current,(-turn+.31*wind+drift*idleYaw)*(1-grip)+grip*Math.atan2(P.x,P.z),roll*(1.-grip*.81),'YXZ')
  const size=this.size=.169*larva*(1.+.026*childBeat-.07*kick)
  body.scale.setScalar(size);body.updateMatrixWorld(true)
  let fan=clamp(spread-.15*s.startle-.083*s.pressure-.22*G(197,200,203,206))
  let lids=smooth(13.2,22,a)*(1-.93*B(57,2.41)-.6*B(168.6,.57))*(1-.63*G(193,197,201,204))
  this.update(t*.91+1.4*S(35,37)+.92*S(63,65),fan,kick,grown,childBeat,.07+.84*lodged-.34*b.giveBack,wind,grip,lids,b.triad,take,b.giveBack)
  const C=this.navel.set(-.029,-.433,-.012).applyMatrix4(body.matrixWorld)
  const U=this.base.copy(H).add(this.temp.set(.025,.0,.046))
  const tube=this.bridgePoint.copy(U).lerp(C,.52);tube.y-=.026
  this.after=s.after
  const {cradle,leash,duct}=this
  cradle.obj.visible=a>3&&a<37.98
  if(cradle.obj.visible){
   const seed=S(3,13),split=S(13,26),fall=1.-S(23,38)
   cradle.update((p,k,v)=>{
    const phi=k*TAU/15+.18*cos(k*17.3)
    let r=seed*(.001+.015*sin(v*PI)+.00084*sin(phi*5.+t*.82)+.0016*cos(8.*phi+v*12.))
    const d=split*v*v*(.68+.24*sin(13*k))
    p.copy(A);p.z+=seed*(-.0008+(.039+.0035*sin(k*7.))*v)-d*.042
    p.x+=fall*(r+d*.059)*sin(phi+v*1.17+.111*sin(3.*t+phi))
    p.y+=fall*(r+d*.059)*cos(phi+v*1.17)-d*.023
   },(i,u)=>seed*fall*(.55+.86*sin(PI*u)+.13*cos(u*41)))
   cradle.light.front.value=(a*.22)%1;cradle.light.brightness.value=.15+.68*b.flash
  }
  leash.obj.visible=a>7&&a<61.5
  if(leash.obj.visible){
   const loose=(1.-S(42,54))*(.024+.976*S(14,38)),pull=S(54.73,56.44),dissolve=1-S(56,61.5)
   leash.update((p,k,v)=>{
    let q=v*(1.-pull*.93),f=sin(q*PI),radius=(.0008+q*.0009+.0013*f)*(.61+.37*sin(k*9.1))*(1.-.62*S(47,54))
    p.lerpVectors(A,C,q)
    p.x+=sin(7*v+k*TAU/9+t*.73)*radius+f*.026*loose*sin(t*.62+v*6)
    p.y+=cos(7*v+k*TAU/9+t*.73)*radius-f*(.063*loose+.031*pull)
    p.z+=f*loose*(.035*sin(t*.91+v*7)+.019)
   },(k,v)=>dissolve*(.46+.79*S(7,27))*(1-.41*S(49,54))*(1.+.32*cos(v*25-k)))
   leash.light.front.value=(a*.35)%1;leash.light.brightness.value=.37*loose
  }
  const exchange=G(118,126.5,167.4,169.02)
  const reverse=accept?gate(.13,1.26,3.67,5.2,age):0
  const reach=Math.max(exchange,reverse)
  duct.obj.visible=reach>.001
  if(duct.obj.visible){
   let front=-2
   for(let q of take)if(q>0&&q<1)front=q
   if(reverse>0)front=1.-smooth(1.35,3.65,age)
   const tension=S(162,167.3)
   duct.update((p,k,v)=>{
    let q=1-(1.-v)*reach,bow=sin(q*PI),theta=TAU*k/10+6*q+.46*sin(q*7.+t*.66)
    let r=(k===0?0:(.0041+.0067*bell(q,front,.091)+.014*bell(q,.0,.078))*(.77+.25*sin(k*9.)))*(1.-.58*tension*(1.-S(171,180)))
    p.lerpVectors(U,C,q)
    p.x+=r*sin(theta)+bow*(.021*sin(t*.784+q*6.)-.031)
    p.y+=r*cos(theta)-bow*((1.-.048*sin(q*11.+t))*(.046-.042*tension)+.012*sin(q*6.+t))
    p.z+=.027*bow+.004*cos(theta)
    if(k===0&&Math.abs(v-.5)<.003)tube.copy(p)
   },(k,v)=>reach*(k===0?2.14+2.77*bell(v,front,.08):.64+.38*bell(v,front,.074)+.27*cos(v*21+k))*mix(1.,.69,tension))
   duct.light.front.value=front;duct.light.brightness.value=1.58
  }
  const wake=this.wake.material.uniforms
  const delta=this.previous==null?1:Math.abs(a-this.previous)
  if(delta<.22&&s.dt>0&&kick>.12){
   w.water.push(P.x,P.y,P.z,Math.min(1.3,kick*size*2.37))
  }
  this.was.copy(P);this.previous=a
  let blast=0
  for(let start of [34.6,54.8,63.2,70.1,89.2,101,168.1,179,212,268.32,294.22])if(a>=start)blast=start
  let ageOf=a-blast
  wake.age.value=ageOf;wake.fx.value=blast?gate(.0,.17,.61,2.72,ageOf):0
  wake.amount.value=larva;wake.comet.value.copy(P)
  wake.high.value=w.renderer.domElement.height
  wake.trail.value.subVectors(P,sample(Math.max(33,a-.69),this.path)).clampLength(.0,.167)
  this.wake.visible=wake.fx.value>.001
  const stamp=this.stain.material.uniforms
  this.stain.visible=a>=91.72
  stamp.where.value.set(target.x*.881/.816,target.y,.881);stamp.stamp.value=.89*S(91.72,95)*(1.-.73*S(101,123))
  const again=this.secondPrint.material.uniforms
  this.secondPrint.visible=a>287.81
  again.where.value.set(.011,.021,.88)
  again.stamp.value=.73*S(287.81,290.12)*(1.-.51*S(294,300))
 }
}
