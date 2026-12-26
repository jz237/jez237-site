import {DEG,SPIN,MASS,M_SEC,THETA,clamp,plus,unit,angles,angle,fromEvent,makeFall,toDir,dot,scale,frame,photon,landmarks,position} from './kerr.js'
import {lookup,solveFall} from './tables.js'
import {changeFrameImage,station,skyFactor,flightStep,push,predict,drop,observeDrop,liveRoot} from './dynamics.js'
import {lamp,shoot} from './lantern-paths.js'
import {smooth,mix,rad,wrap,blend,curve,gentle} from './composition.js'
export {smooth,mix,rad,wrap,blend,curve}
import {filmTime,cinemaAim,cinematicFrame,framing,witness} from './cinema.js'
import {splitAspect} from './experiments.js'
import {guidedFilm,tourData,preshow,departureOffset} from './film.js'
import {observerSource} from './station.js'
import {encounter,watch} from './encounter.js'
import {pulsar,findStar} from './sight.js'
import {isTrial,dualLength,dualView,launchWindow,Alignment,escapeRadius,escapeData} from './experiments.js'
export const crossing=[
  [360,-3,1,109,-6],[365,-17,2,96,-5],[373,-68,6,69,-3],[380,-87,6,44,0],
  [383,-86,4,35,0],[388,-56,4,53,2],[392,-28,.4,37,1],[395,-20,-1.1,17,0],
  [398,-19.04,-1.44,6.05,0],[400,-18.81,-1.43,2.81,0],
  [402,-18.62,-1.428,1.83,0],[406,-18.236,-1.419,1.83,0],
  // Let the seven close and open at one magnification for 28 seconds.
  // Only the optical axis moves. Image formation is independent of the guide.
  [410,-17.842,-1.411,1.83,0],[415,-17.352,-1.394,1.83,0],
  [419,-16.95,-1.382,1.83,0],[421,-16.748,-1.376,1.83,0],
  [425,-16.34,-1.366,1.83,0],[430,-15.816,-1.345,1.83,0],
  [433,-15.5,-1.31,3.7,0],[436,-15,-1.1,9.5,0],[440,-9,-.6,29,0],
  [445,13,2,69,-1],[450,61,5,85,-3],[458,125,7,77,-3],[468,176,2,68,0],[480,181,2,59,0]
]
export const chapterNames=['The Bent Star','The Far Side','Skimming','The Seven','Letting Go','One Minute','Four Minutes','From the Station']
export const starts=[0,70,150,220,290,360,420,660]
export const chapterFor=t=>starts.findLastIndex(s=>t>=s)
export function timeText(seconds,decimals=0){
  const units=10**decimals
  const ticks=decimals?Math.round(Math.abs(seconds)*units):Math.floor(Math.abs(seconds)+1e-7)
  const m=Math.floor(ticks/(60*units))
  const cs=(ticks%(60*units))/units
  return String(m).padStart(2,'0')+':'+cs.toFixed(decimals).padStart(decimals?decimals+3:2,'0')
}
export function pointAt(images,fov){
  if(!images?.length)return rad(0,0,76)
  const d=unit(images.reduce((s,p)=>plus(s,p.d),[0,0,0]))
  const [yaw,pitch]=angles(d)
  const gap=Math.max(...images.map(p=>angle(p.d,d)))/DEG
  return {yaw,pitch,fov:fov??clamp(3.2*gap,5.3,104),roll:0}
}
export function titleScene(fall,aspect,seconds){
  const narrow=aspect<1.08, r=47
  const event={...fall.atRadius(r),psi:(112+.42*Math.sin(seconds*.043))*DEG,theta:(87.3+.16*Math.cos(seconds*.076))*DEG}
  const F=fromEvent(event)
  F.t+=seconds*.024
  const camera=narrow?rad(-.4,-5.5,Math.max(31,22/aspect),-12):
    rad(-Math.min(9.12,3.76*aspect),1.59,18.35,-13)
  return {F,camera,exposure:1.67,time:seconds,disk:true,lamps:[],pulse:.1,fade:1}
}
const linearPhase=(pg,phase)=>({pg,beat:phase*1.125+.18,pulse:.014+Math.pow(.5+.5*Math.cos(2*Math.PI*(1.125*phase+.18)),34)})
export class Voyage {
  constructor(rows,tables={}){
    this.tables=tables
    this.defaultRows=rows
    this.rows=rows
    this.fall=makeFall()
    this.t=360
    this.mass=MASS
    this.spin=SPIN
    this.mode='crossing'
    this.playing=false
    this.speed=1
    this.look=null
    this.turn=null
    this.free=null
    this.trueLight=false
    this.glow=true
    this.grid=false
    this.disk=true
    this.comfort=false
    this.paired=null
    this.inspecting=false
    this.readout=false
    this.engine=1
    this.customDrops=[]
    this.serial=9
    this.camera=rad(0,0,90)
    this.aspect=16/9
    this.elapsed=0
  }
  get scale(){return this.mass/MASS}
  get special(){return this.mode==='tide'||isTrial(this.mode)}
  get film(){return this.mode==='film'||this.mode==='descent'||this.mode==='station'}
  get filmClock(){
    // 240 s of watch time is rounded to the nearest frame. Never cut to
    // the station at the endpoint of the independent interior ending.
    if(this.mode==='descent')return Math.min(this.t,420+this.fall.duration*M_SEC)
    return this.mode==='cinema'?filmTime(this.t):this.t
  }
  get dualEnabled(){return this.paired??(this.mode==='cinema')}
  get splitStart(){
    if(this.free||this.look||this.inspecting||!this.dualEnabled)return Infinity
    if(this.mode==='cinema')return 111
    return this.mode==='film'||this.mode==='crossing'?411:Infinity
  }
  get split(){
    const age=this.t-this.splitStart
    return age>=0&&age<18
  }
  get range(){
    if(this.mode==='descent')return [480,660]
    if(this.mode==='station')return [660,720]
    if(this.mode==='cinema')return [0,180]
    if(this.mode==='dual')return [0,dualLength]
    if(this.mode==='alignment')return [420-launchWindow,420+launchWindow]
    if(this.mode==='escape')return [this.escapeStart??(420+this.fall.atRadius(escapeRadius).tau*M_SEC),420+this.fall.duration*M_SEC]
    if(this.mode==='tide')return [0,watch]
    if(this.mode==='crossing')return [360,480]
    if(this.mode==='lab')return [420+this.fall.atRadius(54).tau*M_SEC,420+this.fall.atRadius(Math.max(this.fall.marks.inner,.05)).tau*M_SEC]
    return [0,720]
  }
  fraction(t){
    const [a,b]=this.range
    if(this.mode!=='lab')return clamp((t-a)/(b-a),0,1)
    // Give the last seconds enough room even on an hours-long fall.
    const x=Math.asinh((t-420)/45)
    return clamp(.61+(x<0?.61*x/Math.asinh((420-a)/45):.39*x/Math.asinh((b-420)/45)),0,1)
  }
  scrubTime(x){
    const [a,b]=this.range
    if(this.mode!=='lab')return a+x*(b-a)
    return 420+45*Math.sinh((x-.61)*(x<.61?Math.asinh((420-a)/45)/.61:Math.asinh((b-420)/45)/.39))
  }
  get progress(){return this.fraction(this.t)}
  setSpin(a){
    const F=this.scene().F
    if(!this.spinTables)this.spinTables=new Map([[SPIN,this.defaultRows]])
    if(a!==SPIN&&!this.spinTables.has(a))this.spinTables.set(a,solveFall(a,true))
    if(this.spinTables.size>5)this.spinTables.delete(this.spinTables.keys().next().value)
    this.spin=a
    this.fall=makeFall(a)
    this.rows=a===SPIN?this.defaultRows:this.spinTables.get(a)
    this.setRadius(Math.max(this.fall.marks.inner+.003,F.r))
  }
  setRadius(r){
    if(this.special)this.closeEncounter()
    if(this.mode!=='lab')this.anchor={mode:this.mode,t:this.t,playing:this.playing,speed:this.speed}
    const E=this.fall.atRadius(clamp(r,Math.max(.05,this.fall.marks.inner+.0001),54))
    if(!this.look)this.look={...this.camera}
    this.turn=null
    this.mode='lab'
    this.follow=null
    this.ended=false
    this.free=null
    this.customDrops=[]
    this.t=420+E.tau*M_SEC
    this.playing=false
  }
  setMass(m){
    this.mass=m
  }
  get proper(){
    return (this.filmClock-420)/M_SEC
  }
  get nominal(){
    return this.fall.atTime(this.proper)
  }
  get inFlight(){return this.free?.mode==='ship'}
  start(mode,t){
    if(mode==='tide'||isTrial(mode)){
      if(!this.special)this.beforeStar={...this}
      if(mode!==this.mode)this.disk=mode!=='tide'
    }else{
      if(this.beforeStar){
        this.disk=this.beforeStar.disk
        this.engine=this.beforeStar.engine
      }
      this.beforeStar=null
    }
    this.test=mode==='alignment'?(this.mode===mode?this.test:new Alignment()):{}
    this.anchor=null
    this.escapeStart=mode==='escape'&&t===480?480:null
    this.mode=mode
    this.free=null
    this.look=this.turn=this.follow=null
    this.customDrops=[]
    if(mode!=='lab'){
      this.spin=SPIN
      this.mass=MASS
      this.fall=makeFall()
      this.rows=this.defaultRows
    }
    this.t=clamp(t??(mode==='lab'||mode==='alignment'?420:this.range[0]),...this.range)
    this.playing=true
    this.speed=1
    this.ended=false
    if(mode==='escape'){
      this.t=this.range[0]
      this.camera=this.guide()
      this.engine=5
      this.fork('ship')
      const f=this.free
      this.test={baseline:(this.fall.duration-this.proper)*M_SEC,peak:0,
        firing:false,burnTime:0,trace:[[0,f.F.r]],initial:f.F.r}
    }
  }
  closeEncounter(){
    const saved=this.beforeStar
    this.test=null
    if(saved){
      const {aspect,trueLight,grid,glow,comfort,readout,paired,inspecting}=this
      Object.assign(this,saved,{aspect,trueLight,grid,glow,comfort,readout,paired,inspecting,beforeStar:null})
      this.updateLook(0)
    }
    else this.start('crossing',420)
  }
  seek(t){
    if(this.mode==='escape')return
    this.free=null
    this.customDrops=[]
    this.ended=false
    this.t=clamp(t,...this.range)
  }
  guide(){
    if(this.mode==='dual')return dualView(this).camera
    if(this.mode==='alignment')return this.test.view(this).camera
    if(this.mode==='escape')return rad(180,0,this.aspect<1?82:68)
    if(this.mode==='tide'){
      const g=encounter(this.t).camera
      if(this.comfort)g.roll=0
      if(this.aspect<1)g.fov=Math.min(122,2*Math.atan(Math.tan(g.fov*.5*DEG)/this.aspect)/DEG)
      return g
    }
    if(this.mode==='cinema'){
      const eye=cinemaAim(this.t,crossing,guidedFilm,this.comfort)
      return cinematicFrame(eye,this.split?splitAspect(this.aspect):this.aspect,this.t)
    }
    const sample=t=>this.film?guidedFilm(t,crossing):rad(...curve(crossing,t))
    const t=this.filmClock
    const g=this.comfort?gentle(sample,t,this.film?t>=660?660:0:360,this.film?t>=660?720:659.999:480):sample(t)
    return framing(g,this.split?splitAspect(this.aspect):this.aspect)
  }
  view(id){
    if(this.mode==='alignment'&&id==='seven'||this.mode==='dual'&&id==='lamp'||this.mode==='escape'&&(id==='lamp'||id==='out')){this.target();return}
    if(this.mode==='tide'&&(id==='lamp'||id==='seven')){this.target();return}
    const scene=this.scene(),F=scene.F
    const targets={
      in:rad(0,0,clamp(2*Math.atan(3.65/F.r)/DEG*1.17,16,108)),
      around:rad(-71,5,69),out:rad(180,2.8,64),lamp:rad(-86,3.4,47),
      rim:rad(-40,6,47),seven:pointAt(scene.lamps?.filter(l=>l.index<7)),
      hinge:rad(-92.7,-1,10),plate:rad(-85,-6.7,9)
    }
    if(id==='in'&&F.r>4)targets.in.fov=clamp(2*Math.atan(6.2/F.r)/DEG,14,95)
    if(id==='lamp'&&scene.companion===false)targets.lamp=pointAt(scene.lamps.filter(l=>l.index===7),20)
    const cam=targets[id]
    if(cam){
      if(['lamp','plate','hinge'].includes(id))cam.yaw+=scene.companionYaw||0
      if(this.aspect<1 && ['lamp','around','out'].includes(id))cam.fov*=1.18
      if(this.aspect<1 && id==='seven')cam.fov=Math.min(124,2*Math.atan(Math.tan(.5*cam.fov*DEG)/this.aspect)/DEG)
      this.target(cam)
      if(id==='seven'||id==='lamp')this.follow=id
    }
  }
  followTarget(){
    const scene=this.scene()
    if(this.follow==='lamp'){
      return scene.companion===false?pointAt(scene.lamps.filter(l=>l.index===7),20)
        :rad(-86+(scene.companionYaw??0)/DEG,3.4,this.aspect<1?55.46:47)
    }
    const cam=pointAt(scene.lamps.filter(l=>l.index<7))
    if(this.aspect<1)cam.fov=Math.min(124,2*Math.atan(Math.tan(.5*cam.fov*DEG)/this.aspect)/DEG)
    return cam
  }
  target(cam=null,instant=false){
    this.follow=null
    const from={...this.camera},to=cam||this.guide()
    if(instant){this.look=cam;this.turn=null;this.camera={...to};return}
    const arc=angle(toDir(from.yaw,from.pitch),toDir(to.yaw,to.pitch))
    this.look={...from}
    this.turn={from,to,guide:!cam,yaw:from.yaw+wrap(to.yaw-from.yaw),elapsed:0,
      duration:this.comfort?1.1+arc*2.27:.74+arc*.48}
  }
  move(yaw,pitch,zoom=1){
    this.follow=this.turn=null
    if(!this.look)this.look={...this.camera}
    this.look.yaw+=yaw
    this.look.pitch=clamp(this.look.pitch+pitch,-1.569,1.569)
    this.look.fov=clamp(this.look.fov*zoom,.12,125)
  }
  updateLook(dt){
    const turn=this.turn
    if(this.follow){
      const to=this.followTarget()
      if(turn)turn.to=to
      else this.look=to
    }
    if(turn){
      turn.elapsed+=dt
      const q=smooth(turn.elapsed/turn.duration)
      const to=turn.guide?this.guide():turn.to
      turn.yaw+=wrap(to.yaw-turn.yaw)
      this.look=blend(turn.from,to,q)
      this.look.yaw=mix(turn.from.yaw,turn.yaw,q)
      this.look.fov=Math.exp(mix(Math.log(turn.from.fov),Math.log(to.fov),q))
      if(q>=1){
        if(turn.guide)this.look=null
        this.turn=null
      }
    }
    this.camera=this.look?{...this.look}:this.guide()
  }
  fork(mode){
    if(this.special&&!(this.mode==='escape'&&mode==='ship'&&!this.free))throw Error('Leave this experiment first.')
    const start=this.scene()
    let F=start.F
    const {outer,isco}=this.fall.marks
    if(mode==='orbit'&&F.r<isco)throw Error('A stable circular orbit starts at r = '+isco.toFixed(3)+'.')
    if(mode==='hover'||mode==='orbit')F=station(fromEvent(F),mode)
    if(mode==='fall')F=fromEvent(F)
    if(!this.look)this.look={...this.camera}
    const images=start.lamps.filter(l=>!l.n).map((l,i)=>({
      ...changeFrameImage(start.F,F,l),index:l.index??i
    }))
    const sources=images.map(l=>{
      if(l.index<7)return lamp(F.a,l.index)
      const x=observerSource()
      if(l.previous)x.t-=departureOffset
      return x
    })
    const seed=this.free?.star?.seed??[Math.PI,0]
    // Persist dropped sources across frame switches. Their seeds
    // always refer to the same local rain tetrad at the event.
    const O=mode==='ship'||mode==='fall'?fromEvent(F):F
    const initial=images.map(l=>[...angles(changeFrameImage(F,O,l).d),l.em])
    for(const [i,source] of sources.entries())source.lastRoot={F:O,t:O.t,seed:initial[i]}
    const star=findStar(F,pulsar,seed,.039)
    const left=F.r<=outer?predict(F)*M_SEC:null
    this.follow=null
    const departure=this.free?.departure??{r:F.r,camera:{...this.camera}}
    this.free={F,mode,departure,elapsed:0,left,at:0,images,sources,initial,star,
      phase:(start.beat-.18)/1.125,pg:star?.g??start.pg,starAt:0,start:start.time}
    this.ended=false
  }
  release(){
    this.customDrops=[]
    this.free=null
    this.target()
    this.ended=false
  }
  addDrop(){
    if(this.special)throw Error('Leave this experiment to release lanterns.')
    if(this.scene().F.r<=this.fall.marks.outer)throw Error('Drop a lantern outside the outer horizon.')
    if(!this.free)this.fork('fall')
    const F=this.free.F
    const source=drop(F,this.serial++)
    this.customDrops.push(source)
    if(this.customDrops.length>4)this.customDrops.shift()
    this.playing=true
    return source.n
  }
  advance(dt,burn){
    this.updateLook(dt)
    if(!this.playing)return
    let amount=dt*this.speed/this.scale
    if(!this.free){
      const [a,b]=this.range
      this.t+=amount
      if(this.t>=b||this.t<a){
        this.t=clamp(this.t,a,b)
        this.playing=false;this.ended=true
      }
      return
    }
    const f=this.free,F=f.F,step=amount/M_SEC
    if(f.mode==='orbit'||f.mode==='hover'){
      const t=F.t+step*F.u[3]
      f.F=station(fromEvent({...F,t,psi:F.psi+(t-F.t)*F.omega}),f.mode)
    }else{
      const result=flightStep(F,step,burn?{dir:burn,rate:this.engine*24}:null)
      f.F=result.F
      amount=result.elapsed*M_SEC
      if(result.ended||f.F.r>63){this.playing=false;this.ended=true}
    }
    f.elapsed+=amount
    if(this.mode==='escape'){
      const trial=this.test
      trial.firing=!!burn&&!this.ended
      if(burn)trial.burnTime+=amount
      trial.peak=Math.max(trial.peak,f.F.speed??0)
      const last=trial.trace.at(-1)
      if(this.ended||f.elapsed-last[0]>.25||Math.abs(f.F.r-last[1])>.018)trial.trace.push([f.elapsed,f.F.r])
    }
    const old=f.pg
    if(f.elapsed-f.starAt>.18||burn){
      const star=findStar(f.F,pulsar,f.star?.seed??[Math.PI,0],.039)
      if(star){f.star=star;f.pg=star.g}
      f.starAt=f.elapsed
    }
    f.phase+=.5*(old+f.pg)*amount
    if(this.ended&&f.F.r<=this.fall.marks.outer){
      f.left=0;f.at=f.elapsed
    }else if(f.F.r<=this.fall.marks.outer && (burn||f.elapsed-f.at>.25||f.left==null)){
      f.left=predict(f.F)*M_SEC
      f.at=f.elapsed
    }
  }
  scene(){
    const cinema=this.mode==='cinema',film=this.film||cinema,t=this.free?this.t:this.filmClock
    if(this.mode==='tide')return this.stellarScene(t)
    if(this.mode==='dual')return this.comparison()
    if(this.mode==='alignment')return this.constellation()
    const tour=film&&!this.free?tourData(this.rows,this.tables,t):null
    const E=this.free?.F??tour?.F??this.nominal,reference=this.free?.F??tour?.F??fromEvent(E)
    const free=this.free
    const F=free?.F??reference
    const light=free?null:tour??lookup(this.rows,E.tau)
    let lamps=light?.lamps||[]
    if(free){
      if(free.elapsed<.00001)lamps=free.images.slice()
      else lamps=this.liveLamps(F)
      for(const drop of this.customDrops){
        const obs=observeDrop(F,drop)
        if(obs)lamps.push(obs)
      }
    }
    const time=free?free.start+free.elapsed:t
    const pg=free?.pg??light?.pg??skyFactor(F,[0,0,-1])
    const phase=free?.phase??tour?.phase??((light?.phase??E.tau)*M_SEC)
    const left=free?free.left===null?NaN:(free.left-(free.elapsed-free.at))*this.scale:(tour?.left??(this.fall.duration-E.tau)*M_SEC)*this.scale
    const scene={F,lamps,time,left,camera:this.camera,exposure:film?1.02+1.15*smooth((t-81)/22)*(1-smooth((t-135)/21)):1.02,bloom:this.glow?1:0,
      trueLight:this.trueLight,disk:this.disk,grid:this.grid,fade:1,...linearPhase(pg,phase),
      ...(film?{...preshow(t),clock:tour?.clock,beat8:tour?.beat8}:{}),
      ...(free?{focus:0,defocus:0,clock:null,fade:this.ended&&F.r<=this.fall.marks.outer?0:1}:{}),
      ...(this.mode==='escape'&&free?{companion:false,flight:escapeData(F,this.test.baseline)}:{}),
      behind:skyFactor(F,[0,0,-1])}
    if(this.mode==='descent'&&!free)scene.fade=1-smooth((t-658.2)/1.79)
    if(this.mode==='station'&&!free)scene.fade=1-smooth((t-717.5)/2.5)
    if(cinema&&!free){
      // Keep the score in one take across cuts in the exterior montage.
      scene.scoreTime=300+this.t
      if(this.t<60)scene.beat=(this.t-60)*1.125+lookup(this.rows,-60/M_SEC).phase*M_SEC*1.125+.18
    }
    return this.split?witness({...scene,comfort:this.comfort},this.tables.station,this.aspect):scene
  }
  constellation(){
    const s=this.test.view(this)
    return {F:s.F,lamps:s.lamps,time:this.t,camera:this.camera,angles:s,companion:true,
      left:(this.fall.duration-s.F.tau)*M_SEC,exposure:.98,bloom:this.glow?1:0,fade:1,
      trueLight:this.trueLight,disk:this.disk,grid:this.grid,...linearPhase(s.base.pg,s.base.phase*M_SEC),
      behind:skyFactor(s.F,[0,0,-1])}
  }
  comparison(){
    const {F,station,clock,camera,remote}=dualView(this)
    const {light,ended}=clock
    const common={time:560+this.t,bloom:this.glow?1:0,trueLight:this.trueLight,
      disk:this.disk,grid:this.grid,lamps:[],pulse:.106}
    // Project a long exposure of the pulsar's rapid beat in this time
    // lapse. The slow code on lantern 8 uses the retarded watch.
    return {...common,F,compare:clock,camera:this.camera,exposure:1.02,companion:!ended,
      pg:1,beat:0,beat8:light.proper*4.75,left:Math.max(0,(this.fall.duration-F.tau)*M_SEC),
      behind:skyFactor(F,[0,0,-1]),fade:ended?0:1,
      remote:{...common,F:station,camera:remote,companion:false,lamps:[light],fade:1,exposure:1.06}}

  }
  stellarScene(t){
    const {F,hours}=encounter(t)
    return {F,camera:this.camera,lamps:[],time:t,companion:false,tidal:this.star,
      exposure:1.05,bloom:this.glow?1:0,fade:1,disk:this.disk,grid:this.grid,
      trueLight:this.trueLight,clock:'TO END',left:watch-t,hours,
      ...linearPhase(F.u[3],t*F.u[3]),behind:skyFactor(F,[0,0,-1])}
  }
  liveLamps(F){
    const f=this.free,lamps=f.images
    if(!lamps.length)return []
    if(f.snaps&&f.snaps.frame===F)return f.snaps.list.slice()
    const list=[]
    const seeds=f.snaps?.seeds||f.initial
    const O=f.mode==='ship'||f.mode==='fall'?fromEvent(F):F
    for(let i=0;i<lamps.length;i++){
      const l=lamps[i]
      const res=liveRoot(O,f.sources[i],seeds[i],{h:.029,limit:12,tol:1e-7},F)
      if(res){
        seeds[i]=res.seed
        if(res.em<f.sources[i].launch)continue
        const amp=l.previous?.28+(.5+.5*Math.cos(2*Math.PI*res.proper*4.75))**8:1
        list.push({...changeFrameImage(O,F,res),index:l.index,previous:l.previous,area:l.area,amp})
      }
    }
    f.snaps={frame:F,list,seeds}
    return list.slice()
  }
}
