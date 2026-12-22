import {DEG,SPIN,MASS,M_SEC,THETA,clamp,plus,unit,angles,angle,fromEvent,makeFall,toDir,dot,scale,frame,photon,landmarks,position} from './kerr.js'
import {lookup,solveFall} from './tables.js'
import {changeFrameImage,station,skyFactor,flightStep,push,predict,drop,observeDrop} from './dynamics.js'
import {lamp,shoot} from './lantern-paths.js'
import {smooth,mix,rad,wrap,blend,curve} from './composition.js'
export {smooth,mix,rad,wrap,blend,curve}
import {guidedFilm,tourData,preshow,departureOffset} from './film.js'
import {observerSource} from './station.js'
import {pulsar,findStar} from './sight.js'
export const crossing=[
  [360,-3,1,109,-6],[365,-17,2,96,-5],[373,-68,6,69,-3],[380,-87,6,44,0],
  [385,-86,4,35,0],[392,-53,4,53,2],[398,-26,.6,34,2],[402,-22,0,24,1],
  [407,-18.3,-1.25,9.4,0],[411,-17.745,-1.41,4.1,0],[415,-17.352,-1.394,2.18,0],
  [419,-16.95,-1.382,1.83,0],[421,-16.748,-1.376,1.83,0],[425,-16.34,-1.366,2.6,0],
  [429,-15.92,-1.35,5.1,0],[434,-15,-1.4,17,0],[440,-7,-1,61,-1],[450,61,5,85,-3],[458,125,7,77,-3],[468,176,2,68,0],[480,181,2,59,0]
]
export const chapterNames=['The Bent Star','The Far Side','Skimming','The Seven','Letting Go','One Minute','Four Minutes','From the Station']
export const starts=[0,70,150,220,290,360,420,660]
export const chapterFor=t=>starts.findLastIndex(s=>t>=s)
export function timeText(seconds,decimals=0){
  const m=Math.floor(Math.abs(seconds)/60)
  const cs=Math.floor((Math.abs(seconds)-60*m)*10**decimals+1e-6)/10**decimals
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
    this.readout=false
    this.engine=1
    this.customDrops=[]
    this.serial=9
    this.camera=rad(0,0,90)
    this.aspect=16/9
    this.elapsed=0
  }
  get scale(){return this.mass/MASS}
  get range(){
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
    this.mode='lab'
    this.free=null
    this.spin=a
    this.fall=makeFall(a)
    this.rows=a===SPIN?this.defaultRows:solveFall(a,true)
    this.setRadius(Math.max(this.fall.marks.inner+.003,F.r))
  }
  setRadius(r){
    const E=this.fall.atRadius(Math.max(.05,this.fall.marks.inner+.0001,r))
    if(!this.look)this.look={...this.camera}
    this.turn=null
    this.mode='lab'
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
    return (this.t-420)/M_SEC
  }
  get nominal(){
    return this.fall.atTime(this.proper)
  }
  get inFlight(){return this.free?.mode==='ship'}
  start(mode,t){
    this.mode=mode
    this.free=null
    this.look=this.turn=null
    this.customDrops=[]
    if(mode!=='lab'){
      this.spin=SPIN
      this.mass=MASS
      this.fall=makeFall()
      this.rows=this.defaultRows
    }
    this.t=t??(mode==='lab'?420:this.range[0])
    this.playing=true
    this.speed=1
    this.ended=false
  }
  seek(t){
    this.free=null
    this.customDrops=[]
    this.ended=false
    this.t=clamp(t,...this.range)
  }
  guide(){
    const g=this.mode==='film'?guidedFilm(this.t,crossing):rad(...curve(crossing,this.t))
    if(this.aspect<1.24)g.fov=clamp(g.fov*(1+.38*(1.24-this.aspect)),27,118)
    if(this.comfort)g.roll=0
    return g
  }
  view(id){
    const F=this.scene().F
    const targets={
      in:rad(0,0,clamp(2*Math.atan(3.65/F.r)/DEG*1.17,16,108)),
      around:rad(-71,5,69),out:rad(180,2.8,64),lamp:rad(-86,3.4,47),
      rim:rad(-40,6,47),seven:pointAt(this.scene().lamps?.slice(0,7)),
      hinge:rad(-92.7,-1,10),plate:rad(-85,-6.7,9)
    }
    if(id==='in'&&F.r>4)targets.in.fov=clamp(2*Math.atan(6.2/F.r)/DEG,14,95)
    const cam=targets[id]
    if(cam){
      if(this.mode==='film'&&['lamp','plate','hinge'].includes(id))cam.yaw+=preshow(this.t).companionYaw
      if(this.aspect<1 && ['lamp','around','out'].includes(id))cam.fov*=1.18
      this.target(cam)
    }
  }
  target(cam=null,instant=false){
    const from={...this.camera},to=cam||this.guide()
    if(instant){this.look=cam;this.turn=null;return}
    const arc=angle(toDir(from.yaw,from.pitch),toDir(to.yaw,to.pitch))
    this.look={...from}
    this.turn={from,to,guide:!cam,elapsed:0,duration:(.74+arc*.48)*(this.comfort?2.6:1)}
  }
  move(yaw,pitch,zoom=1){
    this.turn=null
    if(!this.look)this.look={...this.camera}
    this.look.yaw+=yaw
    this.look.pitch=clamp(this.look.pitch+pitch,-1.569,1.569)
    this.look.fov=clamp(this.look.fov*zoom,.7,125)
  }
  updateLook(dt){
    const turn=this.turn
    if(turn){
      turn.elapsed+=dt
      const q=smooth(turn.elapsed/turn.duration)
      this.look=blend(turn.from,turn.guide?this.guide():turn.to,q)
      if(q>=1){
        if(turn.guide)this.look=null
        this.turn=null
      }
    }
    this.camera=this.look?{...this.look}:this.guide()
  }
  fork(mode){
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
    const star=findStar(F,pulsar,seed,.039)
    const left=F.r<=outer?predict(F)*M_SEC:null
    this.free={F,mode,elapsed:0,left,at:0,images,sources,star,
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
    if(!this.free)this.fork('fall')
    const F=this.free.F
    if(F.r<=this.fall.marks.outer)throw Error('Drop a lantern outside the outer horizon.')
    const source=drop(F,this.serial++)
    this.customDrops.push(source)
    if(this.customDrops.length>4)this.customDrops.shift()
    this.playing=true
    return source.n
  }
  advance(dt,burn){
    this.updateLook(dt)
    if(!this.playing)return
    const amount=dt*this.speed/this.scale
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
      if(result.ended||f.F.r>63){this.playing=false;this.ended=true}
    }
    f.elapsed+=amount
    const old=f.pg
    if(f.elapsed-f.starAt>.18||burn){
      const star=findStar(f.F,pulsar,f.star?.seed??[Math.PI,0],.039)
      if(star){f.star=star;f.pg=star.g}
      f.starAt=f.elapsed
    }
    f.phase+=.5*(old+f.pg)*amount
    if(f.F.r<=this.fall.marks.outer && (f.elapsed-f.at>.25||f.left==null)){
      f.left=predict(f.F)*M_SEC
      f.at=f.elapsed
    }
  }
  scene(){
    const film=this.mode==='film', t=this.t
    const tour=film?tourData(this.rows,this.tables,t):null
    const E=tour?.F??this.nominal,reference=tour?.F??fromEvent(E)
    const free=this.free
    const F=free?.F??reference
    const light=tour??lookup(this.rows,E.tau)
    let lamps=light?.lamps||[]
    if(free){
      if(free.elapsed<.00001)lamps=free.images.slice()
      else lamps=this.liveLamps(F)
      for(const drop of this.customDrops){
        const obs=observeDrop(F,drop)
        if(obs)lamps.push(obs)
      }
    }
    const time=free?free.start+free.elapsed:this.t
    const pg=free?.pg??light?.pg??skyFactor(F,[0,0,-1])
    const phase=free?.phase??tour?.phase??((light?.phase??E.tau)*M_SEC)
    const left=free?free.left===null?NaN:(free.left-(free.elapsed-free.at))*this.scale:(tour?.left??(this.fall.duration-E.tau)*M_SEC)*this.scale
    return {F,lamps,time,left,camera:this.camera,exposure:film?1.02+1.15*smooth((t-81)/22)*(1-smooth((t-135)/21)):1.02,bloom:this.glow?1:0,
      trueLight:this.trueLight,disk:this.disk,grid:this.grid,fade:1,...linearPhase(pg,phase),
      ...(film?{...preshow(t),clock:tour.clock,beat8:tour.beat8}:{}),
      ...(free?{focus:0,defocus:0,clock:null,fade:1}:{}),behind:skyFactor(F,[0,0,-1])}
  }
  liveLamps(F){
    const f=this.free,lamps=f.images
    if(!lamps.length)return []
    if(f.snaps&&f.snaps.frame===F)return f.snaps.list.slice()
    const list=[]
    const seeds=f.snaps?.seeds||lamps.map(l=>[...angles(l.d),l.em])
    for(let i=0;i<lamps.length;i++){
      const l=lamps[i]
      const res=shoot(F,f.sources[i],seeds[i],{h:.029,limit:8,tol:1e-7})
      if(res){
        seeds[i]=res.seed
        const amp=l.previous?.28+(.5+.5*Math.cos(2*Math.PI*res.proper*4.75))**8:1
        list.push({...res,index:l.index,previous:l.previous,area:l.area,amp})
      }
    }
    f.snaps={frame:F,list,seeds}
    return list.slice()
  }
}
