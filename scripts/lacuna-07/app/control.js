import {T,V,TAU,PI,sin,cos,smooth,mix,clamp,wrap,gate,RAIL,POST,SPARS} from './core.js'
import {SEAM,BROW} from './rig.js'
function positionCamera(camera){
 let eye=camera.position.clone(),aim=camera.getWorldDirection(V()).multiplyScalar(1.75).add(eye)
 return {eye,aim,fov:camera.fov,focus:1.75,aperture:1}
}
export function cloneView(v){return {...v,eye:v.eye.clone(),aim:v.aim.clone()}}
function safe(p){
 let r=Math.hypot(p.x,p.z),radius=clamp(r,1.022,4.213)
 if(r<.0001){p.z=1.03;p.x=0}
 else {p.x*=radius/r;p.z*=radius/r}
 p.y=clamp(p.y,-1.278,1.6)
 return p
}
// A small swept camera envelope on the accessible side of the glass. The
// fixture stays visible as the observer moves past it. Collision at walking
// speed slides along the column instead of teleporting the camera through it.
export function furniture(p){
 // Stay on the working side of the bench. Approach the expanded bounds
 // along the orbit ray so the camera slides instead of flipping sides.
 const r=Math.max(.02,Math.hypot(p.x,p.z)),ux=p.x/r,uz=p.z/r
 const c=cos(.79),s=sin(.79),dz=-s*ux+c*uz
 if(dz<-.15&&p.y<.84){
   const wall=(s*2.65+c*2.13-.548)/(-dz)
   const x=c*(-2.65+wall*ux)+s*(2.13+wall*uz)
   const half=1.565-.889*smooth(-.376,-.106,p.y)
   const ease=Math.max(smooth(half,half+.755,Math.abs(x)),smooth(.578,.84,p.y))
   const scale=Math.min(1,mix(wall,4.24,ease)/r)
   p.x*=scale;p.z*=scale
 }
 // The rail pivots up in the last chapter; the bundle lifts off the deck.
 // Reserve their full range. A low approach rises above the rail, while a
 // high inspection passes under the insulated cable.
 if(p.z>1.061){
   const x=Math.abs(p.x)
   const rail=smooth(2.316,2.657,p.z)*(1.-smooth(.187,.544,Math.abs(x-1.226)))
   p.y=Math.max(p.y,mix(-1.278,.086,rail))
   const wires=smooth(1.09,1.58,p.z)*smooth(.91,1.33,x)*(1.-smooth(2.232,2.612,x))
   p.y=Math.min(p.y,mix(1.6,.464,wires))
 }
 return p
}
export function avoidHardware(p,light,previous){
  furniture(safe(p))
  const separate=(a,r,clear)=>{
    const x=r*sin(a),z=r*cos(a)
    let dx=p.x-x,dz=p.z-z,n=dx*dx+dz*dz
    if(n>=clear*clear)return false
    if(previous&&n<.0016){
      dx=previous.x-x;dz=previous.z-z;n=dx*dx+dz*dz
    }
    if(n<.00001){dx=-sin(a);dz=-cos(a);n=1}
    const t=clear/Math.sqrt(n)
    p.x=x+dx*t;p.z=z+dz*t
    return true
  }
  const lampRadius=Math.abs(p.y)>1.135?.194:.137
  const px=p.x,pz=p.z
  for(let j=0;j<3;j++){
    let contact=separate(light,RAIL,lampRadius)
    for(let k=0;k<3;k++)if(separate(POST+k*TAU/3,SPARS,.181))contact=true
    let r=Math.hypot(p.x,p.z),delta=r-RAIL
    let high=Math.abs(p.y)-1.346
    if(Math.hypot(delta,high)<.098){
      let side=previous?(Math.hypot(previous.x,previous.z)>RAIL?1:-1):Math.sign(delta)||1
      let scale=(RAIL+side*Math.sqrt(.098**2-high*high))/r
      p.x*=scale;p.z*=scale;contact=true
    }
    if(!contact)break
  }
  // A carriage passing a column closes the passage between them. The two
  // exclusion circles then overlap, and naive iterative projection oscillates.
  // Try their common tangencies and choose the reachable side in one step.
  const lx=RAIL*sin(light),lz=RAIL*cos(light),dy=Math.abs(p.y)-1.346
  const ring=dy*dy<.098**2?Math.sqrt(.098**2-dy*dy):0
  const a=POST+Math.round((Math.atan2(p.x,p.z)-POST)*3/TAU)*TAU/3
  const sx=SPARS*sin(a),sz=SPARS*cos(a)
  const clear=(x,z)=>Math.hypot(x-lx,z-lz)>=lampRadius-.00001&&Math.hypot(x-sx,z-sz)>=.18099&&Math.abs(Math.hypot(x,z)-RAIL)>=ring-.00001
  if(!clear(p.x,p.z)){
    let best=Infinity
    const candidate=(x,z)=>{
      if(!clear(x,z))return
      const score=(x-px)**2+(z-pz)**2+(previous ? .35*((x-previous.x)**2+(z-previous.z)**2):0)
      if(score<best){best=score;p.x=x;p.z=z}
    }
    const join=(x,z,r,u,v,d)=>{
      let dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
      if(l>r+d||l<Math.abs(r-d)||!l)return
      let along=(l*l+r*r-d*d)/(2*l),side=Math.sqrt(Math.max(0,r*r-along*along))
      for(let dir of [-1,1])candidate(x+(along*dx+dir*side*dz)/l,z+(along*dz-dir*side*dx)/l)
    }
    join(lx,lz,lampRadius,sx,sz,.181)
    if(ring)for(let sign of [-1,1]){
      join(0,0,RAIL+sign*ring,lx,lz,lampRadius)
      join(0,0,RAIL+sign*ring,sx,sz,.181)
    }
    for(let r of [SPARS-.184,RAIL+lampRadius+.003]){
      const az=Math.atan2(px,pz)
      candidate(r*sin(az),r*cos(az))
    }
  }
  return p
}
export function bridge(a,b,k,route){
 const eye=a.eye.clone().lerp(b.eye,k)
 // Ease only the part of a long chord which would enter the vessel. For an
 // opposite-side return choose one continuous polar arc, including the ends.
 const start=Math.atan2(a.eye.x,a.eye.z)
 let turn=wrap(Math.atan2(b.eye.x,b.eye.z)-start)
 if(route){
   if(route.angle!=null)turn=route.angle+wrap(turn-route.angle)
   route.angle=turn
 }
 const amount=smooth(.54,1.62,Math.abs(turn))
 const ra=Math.hypot(a.eye.x,a.eye.z),rb=Math.hypot(b.eye.x,b.eye.z),r=mix(ra,rb,k)
 const az=start+k*turn
 eye.x=mix(eye.x,r*sin(az),amount);eye.z=mix(eye.z,r*cos(az),amount)
 safe(eye)
 return {eye,aim:a.aim.clone().lerp(b.aim,k),fov:mix(a.fov,b.fov,k),focus:mix(a.focus||2,b.focus||2,k),aperture:mix(a.aperture||1,b.aperture||1,k)}
}
export class Pilot{
 constructor(world){
  this.world=world;this.keys=new Set();this.manual=null;this.walk=false;this.drawing=false;this.lens=null
  this.points=new Map();this.lastInteraction=0
 }
 reset(){this.manual=null;this.walk=false;this.drawing=false;this.lens=null;this.offset=null;this.saved=null;this.restore=null;this.keys.clear();this.release=null;this.transition=null}
 fromNow(){return this.world.view?cloneView(this.world.view):positionCamera(this.world.camera)}
 blend(t,length=1.7){this.transition={start:t,view:this.fromNow(),length}}
 orbit(t,focus=false){
  const {eye,aim,fov}=this.fromNow()
  let a=Math.atan2(eye.x,eye.z),r=Math.hypot(eye.x,eye.z)
  let v=aim.clone()
  if(focus)v.set(0,0,0)
  // A short sideways inspection is a pedestal/arc move around the
  // current subject, not a whip-pan back to the centre of the tank.
  const film=this.storyAt??-1
  const pin=focus?null:film>=127&&film<=171?'seam':
    film>=0&&film<=43?'trace':fov<25&&Math.hypot(v.x,v.z)<.85?'local':null
  let bias
  if(pin==='seam'){
   const e=this.world.eyes.hero
   bias=v.clone().sub(e.p).addScaledVector(e.z,-.05)
  }
  this.manual={a,r,y:eye.y,aim:v,fov,origin:a,pin,bias,travel:0}
  this.lastInteraction=t;this.walk=false;this.release=null;this.restore=null
 }
 turn(t,on){
  if(on){
   const {eye,aim,fov}=this.fromNow(),dir=aim.clone().sub(eye).normalize()
   this.walk=true;this.manual={eye,yaw:Math.atan2(dir.x,dir.z),pitch:Math.asin(dir.y),fov:clamp(fov,37,60)}
  }else this.orbit(t,true)
  this.lastInteraction=t
 }
 back(t,reduce=false){
  if(!reduce)this.blend(t,1.56)
  this.lens=null;this.saved=null;this.restore=null;this.manual=null;this.walk=false;this.release=null
 }
 useLens(t,lens,reduce=false){
  if(!reduce)this.blend(t,.93)
  if(lens){
   if(!this.lens)this.saved={view:this.fromNow(),manual:this.manual,walk:this.walk}
   this.lens=lens;this.manual=null;this.walk=false;this.offset={a:0,y:0,q:1}
  }else if(this.saved){
   this.lens=null;this.walk=this.saved.walk;this.manual=this.saved.manual
   if(!this.manual)this.restore=this.saved.view
   this.saved=null
  }
  this.lastInteraction=t
 }
 drag(dx,dy,t){
  if(this.transition)this.transition=null
  if(this.lens){
    this.offset.a+=dx*.004;this.offset.y=clamp(this.offset.y+dy*.002,-.67,.67)
  }else{
    if(!this.manual)this.orbit(t,false)
    if(this.walk){
     this.manual.yaw+=dx*.004;this.manual.pitch=clamp(this.manual.pitch+dy*.004,-1.46,1.46)
    }else{
     this.manual.a-=dx*.0052;this.manual.y=clamp(this.manual.y+dy*.0041,-1.27,1.59)
     this.manual.travel+=Math.hypot(dx*.0052,dy*.0041)
     if(!this.manual.pin)this.manual.aim.lerp(V(),1.-Math.exp(-Math.hypot(dx,dy)*.005))
    }
  }
  this.lastInteraction=t;this.restore=null
 }
 zoom(delta,t){
  if(this.lens)this.offset.q=clamp(this.offset.q*Math.exp(delta*.0011),.24,2.7)
  else{
   if(!this.manual)this.orbit(t,false)
   let v=this.manual
   if(this.walk)v.fov=clamp(v.fov*Math.exp(delta*.00088),9,68)
   else{
    let target=v.r*Math.exp(delta*.0011)
    if(target<1.04||target>4.207||v.fov<26&&delta>0)v.fov=clamp(v.fov*Math.exp(delta*.001),3.8,60)
    if(v.fov>=25||delta<0)v.r=clamp(target,1.024,4.21)
   }
  }
  this.lastInteraction=t;this.restore=null
 }
 keysStep(dt,t){
  const keys=this.keys
  if(!keys.size)return
  let d=(a,b)=>(keys.has(a)?1:0)-(keys.has(b)?1:0)
  let dx=d('ArrowRight','ArrowLeft'),dy=d('ArrowDown','ArrowUp')
  let z=d('KeyW','KeyS'),x=d('KeyD','KeyA'),y=d('KeyR','KeyC'),zoom=d('Minus','Equal')
  if(z||x||y){
   if(this.lens)this.useLens(t,null)
   if(!this.walk)this.turn(t,true)
   let {eye,yaw}=this.manual
   safe(eye.addScaledVector(V(z*sin(yaw)-x*cos(yaw),y,z*cos(yaw)+x*sin(yaw)),dt*.98))
  }
  if(dx||dy)this.drag(-dx*dt*230,-dy*dt*230,t)
  if(zoom)this.zoom(zoom*dt*720,t)
  this.lastInteraction=t
 }
 view(frame,s,m,lab){
  const {t}=s;this.storyAt=s.f
  if(!lab&&!this.lens&&this.manual&&t-this.lastInteraction>(this.walk?9:6.15))this.back(t,m.reduced)
  let view=frame
  if(this.restore){
   view=this.restore
   if(!lab&&t-this.lastInteraction>1.9){this.blend(t);this.restore=null}
  }
  if(this.lens){
   let {rig,eyes}=this.world,a=eyes.hero
   let e=this.lens==='seam'?a:this.lens==='vessel'?rig.basis(2.7,1.44,1):rig.basis(3.6,2.9,1.33)
   if(this.lens==='model')e={p:V(-.029,.0,.03),z:V(0,0,1)}
   if(this.lens==='young')e={p:this.world.young.body.position.clone(),z:V(0,0,1)}
   const o=this.offset
   let eye=e.p.clone().addScaledVector(e.z,1.21)
   if(this.lens==='fringe')eye.set(-.36,.13,1.31)
   if(this.lens==='vessel')eye.set(-.57,.32,1.24)
   if(this.lens==='young')eye.set(.12+e.p.x*.61,e.p.y*.79,1.393)
   if(this.lens==='model')eye.set(.268,.058,1.386)
   eye.applyAxisAngle(V(0,1,0),o.a);eye.y+=o.y;safe(eye)
   let aim=e.p.clone().addScaledVector(e.z,this.lens==='seam'?.042:.0)
   view={eye,aim,fov:({seam:10,vessel:11,fringe:9,model:15,young:clamp(this.world.young.size*196/eye.distanceTo(aim),3.4,48)})[this.lens]*o.q,aperture:7.8,focus:eye.distanceTo(aim)}
  }else if(this.manual){
   let v=this.manual
   if(this.walk){
    let {eye,yaw,pitch}=v
    let aim=eye.clone().addScaledVector(V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)),2.)
    view={eye:eye.clone(),aim,fov:v.fov,aperture:.56,focus:2.}
   }else{
    let p=V(sin(v.a)*v.r,v.y,cos(v.a)*v.r),target=v.aim.clone(),fov=v.fov
    if(v.pin){
      if(v.pin==='seam'){
        let e=this.world.eyes.hero
        target.copy(e.p).addScaledVector(e.z,.05).addScaledVector(v.bias,1.-smooth(0,.35,v.travel))
      }
      const sweep=smooth(v.pin==='trace'?.33:.72,v.pin==='trace'?1.13:1.81,v.travel)
      target.multiplyScalar(1.-sweep)
      fov=mix(fov,Math.max(fov,32),sweep)
      if(sweep===1){v.fov=fov;v.aim.set(0,0,0);v.pin=null}
    }else target.applyAxisAngle(V(0,1,0),v.a-v.origin)
    view={eye:p,aim:target,fov,aperture:1.,focus:p.distanceTo(target)}
   }
  }else if(m.reduced){
   if(s.f>=186&&s.f<=201)view={eye:V(-.04,.11,2.52),aim:V(),fov:35,aperture:1}
   if(s.f>=439&&s.f<482)view={eye:V(0,.09,2.9),aim:V(),fov:37,aperture:1}
   if(s.f>=527&&s.f<590)view={eye:V(.09,0,2.31),aim:V(0,-.23,5.2),fov:42,aperture:1}
   if(s.f>=590&&s.f<596)view={eye:V(.05,.07,2.7),aim:V(),fov:34,aperture:1}
   if(s.after){
    // Two tripod reverses instead of sweeping past four supports in
    // reduced motion. Neither the 3-D event nor the time window changes.
    const age=s.after.a,child=this.world.young.body.position
    if(age>=33&&age<109)view={eye:V(.02,.041,2.16),aim:child.clone().multiplyScalar(.22),fov:33,aperture:1}
    if(age>=109&&age<176)view={eye:V(-.483,.068,1.471),aim:V(-.134,.071,.276),fov:35,aperture:1}
    if(age>=176&&age<218)view={eye:V(.065,.06,1.939),aim:V(.081,.048,.215),fov:31,aperture:1}
    if(age>=218&&age<280)view={eye:V(.045,.022,2.831),aim:V(.022,-.098,5.19),fov:43,aperture:1}
    if(age>=280&&age<296)view={eye:V(.06,.07,2.146),aim:V(.004,.03,.34),fov:30,aperture:1}
   }
  }
  if(m.held)this.transition=null
  if(this.transition){
   let k=smooth(0,this.transition.length,t-this.transition.start)
   const a=this.transition.view
   view=bridge(a,view,k,this.transition)
   if(k===1)this.transition=null
  }
  if(this.manual||this.lens||this.transition){
    const old=view.eye.clone()
    avoidHardware(view.eye,s.light,this.world.view?.eye)
    if(this.walk&&!this.lens&&!this.transition&&this.manual){
      view.aim.add(view.eye).sub(old);this.manual.eye.copy(view.eye)
    }else if(!this.transition)view.focus=view.eye.distanceTo(view.aim)
  }
  return view
 }
 // Choose the nearest material arc along the line of the tap, with a
 // modest preference for the front face. Screen atan2 is wrong from the side.
 contactArc(hit){
  if(!hit||!this.world.rig)return 1.21
  const eye=this.world.camera.position
  const ray=hit.clone().sub(eye).normalize(),p=V(),rig=this.world.rig
  let arc=0,best=Infinity
  for(let i=0;i<128;i++){
    const a=i*TAU/128
    rig.at(a,0,0,p).sub(hit)
    const t=Math.max(0,p.dot(ray))
    const dist=p.addScaledVector(ray,-t).lengthSq()+.013*t*t
    if(dist<best){best=dist;arc=a}
  }
  return arc
 }
 hit(x,y){
  const c=this.world.camera
  let d=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(c).sub(c.position).normalize(),p=c.position,a=d.x*d.x+d.z*d.z,b=d.x*p.x+d.z*p.z
  let disc=b*b-a*(p.x*p.x+p.z*p.z-.922**2)
  if(disc<0||a<.0001)return null
  let q=(-b-Math.sqrt(disc))/a
  if(q<0)return null
  let hit=p.clone().addScaledVector(d,q)
  return Math.abs(hit.y)<1?hit:null
 }
}
export class Pigment{
 constructor(optics){this.optics=optics;this.key=null}
 rememberWipe(m,p,t){
  if(!p)return
  const path=m.wipePath
  if(path.length&&t-path.at(-1)[2]<.009)return
  path.push([Math.atan2(p.x,p.z),p.y,t]);if(path.length>154)path.shift()
  this.key=null
 }
 add(m,p,t,newLine){
  if(!p)return
  m.drewAt=t
  if(newLine||!m.paths.length){m.paths.push([]);if(m.paths.length>4)m.paths.shift()}
  let path=m.paths.at(-1)
  if(!path.length||t-path.at(-1)[2]>.023){
   path.push([Math.atan2(p.x,p.z),p.y,t]);if(path.length>154)path.shift()
   this.key=null
  }
 }
 render(m,s){
  let replay=s.f<524?clamp((s.f-498)/14):0
  const extra=smooth(512,518,s.f)
  let key=m.paths.length+'|'+s.act+'|'+Math.floor(replay*400)+'|'+Math.floor(extra*145)+'|'+m.pattern
  if(this.key===key)return
  const c=this.optics.ctx,w=c.canvas.width,h=c.canvas.height
  c.clearRect(0,0,w,h)
  const draw=(ps,color,width,play)=>{
   if(!ps.length)return
   let duration=Math.max(.01,ps.at(-1)[2]-ps[0][2]),last=null
   c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.beginPath()
   for(let [a,y,t] of ps){
    if((t-ps[0][2])/duration>play)break
    if(last===null||Math.abs(a-last)>PI)c.moveTo((.5+a/TAU)*w,(.5-y*.425)*h)
    else c.lineTo((.5+a/TAU)*w,(.5-y*.425)*h)
    last=a
   }
   c.stroke()
  }
  const sample=Array.from({length:94},(_,i)=>{let a=i/94*PI*3.94;return [.024*a*sin(a),.023*a*cos(a),i]})
  for(let path of m.paths){draw(path,'#fc3800',7,1);draw(path,'#fa0600',4.8,1)}
  // Separate colour channels: the liquid can return the exact line without
  // overwriting the material memory of the original. Width encodes diffusion.
  if(m.wipePath.length>2)draw(m.wipePath,'#ff0000',3.8,1)
  if(replay>0){
   c.globalCompositeOperation='lighter'
   const spread=(p,t)=>{
    draw(p,'#000017',14,t);draw(p,'#000033',8.5,t)
    draw(p,'#000057',4.6,t);draw(p,'#000067',2.25,t)
   }
   const trace=m.paths.at(-1)?.length>2?m.paths.at(-1):m.wipePath.length>2?m.wipePath:sample
   spread(trace,replay)
   const [x,y]=trace.at(-1)
   if(extra>0)spread(Array.from({length:70},(_,i)=>[x+.088*sin(i*.101)+.033*sin(i*.261),y-(y+1.02)*i/69,i]),extra)
   c.globalCompositeOperation='source-over'
  }
  if(m.pattern){
   for(let j=0;j<3;j++)draw(Array.from({length:51},(_,i)=>[.18+j*.05+.013*sin(i*.127),.3+.013*cos(i*.127),i]),'#0085ff',3,1)
  }
  this.optics.ink.needsUpdate=true;this.key=key
 }
}
