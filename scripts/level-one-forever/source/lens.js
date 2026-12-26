import {clamp,ease,smooth,lerp,terrain,SEA,SQUARE} from './world.js'
const {sin,cos,PI,abs,max,min,round}=Math
const varyDepth=(v,era)=>smooth(((v.compare?max(v.sideL,v.sideR):era)-2)/.78)
export class Lens{
  constructor(){
    this.x=3;this.y=2.13;this.z=0;this.subject=0;this.height=12.25;this.width=22;this.aspect=1;this.lead=2.9;this.zoom=1;this.base=0
    this.orbit=0;this.pitch=0;this.azimuth=.065;this.elevation=.142;this.peekX=0;this.peekY=0
    this.compare=false;this.sideL=0;this.sideR=4;this.divider=.45
    this.shake=0;this.reduce=false;this.focus=0;this.fixed=false;this.eye=false
  }
  reset(){this.zoom=1;this.subject=0;this.pitch=this.orbit=this.peekX=this.peekY=0}
  frame(s,aspect,dt,snap=false){
    this.aspect=aspect
    let h=s.hero,portrait=aspect<.88,end=s.phase==='end'||s.phase==='reveal',returning=s.phase==='return'
    const top=terrain(h.x,s.time,h.y+.35,s.mill)
    const floor=h.feet>=0?h.y:top<=SEA+.01?this.base:top
    if(snap)this.base=floor
    if(!end)this.base=ease(this.base,floor,5.3,dt)
    let targetH=clamp(21.7/aspect,10.9,13.5)
    if(portrait)targetH=13.55/aspect
    if(s.phase==='start')targetH=clamp(22.2/aspect,11,13.4/aspect+6)
    if(h.x>207&&h.x<268&&s.phase==='out')targetH=max(targetH,18.5/aspect)
    const ridge=s.phase==='out'?smooth((h.x-240)/6)*smooth((269-h.x)/6):0
    const lookout=s.phase==='out'?smooth((h.x-35)/5)*smooth((58-h.x)/6):0
    targetH=Math.max(targetH,lerp(10.9,14.11,ridge),lerp(10.9,13.18,lookout))
    const moving=h.vx>.01?1:h.vx<-.01?-1:h.face
    let lead=s.phase==='start'?2.66:(s.phase==='home'?-1.28:moving*min(3.52,targetH*aspect*.165))
    if(returning)lead=-3.8
    let targetY=this.base+min(2.13,targetH*.161)+max(0,h.y-this.base-1.46)*.58
    targetY+=.68*ridge+.52*lookout
    if(returning){targetY=h.y-.03;targetH=max(targetH,16.6,22/aspect)}
    if(s.phase==='start')targetY=targetH*(portrait?.136:.169)
    if(h.feet<0&&!end&&!returning)targetY=Math.max(targetY,h.y+(h.glide?1.72:.95)-targetH*.145)
    this.lead=snap?lead:ease(this.lead,lead,3.15,dt)
    let xx=h.x+this.lead
    let az=.09+sin(h.x*.13)*.067,el=.135+.024*cos(h.x*.19)
    let zz=0
    if(end){
      const q=smooth((s.t-.42)/6.92),t=s.time
      const far=max(25,50.5/aspect),curve=smooth((s.t-6.15)/4.6)
      targetH=lerp(9.1,far,q)
      targetY=s.carryHeight+lerp(2.55,-3.12,q)
      xx=lerp(SQUARE,-2.74,q)
      az=lerp(-.16,-.53,q)+.79*curve+sin(max(0,s.t-10.7)*.23)*.22
      el=lerp(.21,.116,q)+.058*sin(s.t*.42)
      if(this.reduce){az=-.17;el=.13}
    }
    if(this.reduce&&!end){az=.063;el=.11}
    let ft=clamp((this.zoom-1)*1.08,0,.982)
    if(this.eye)ft=1
    if(!end){xx=lerp(xx,h.x,ft);targetY=lerp(targetY,h.y+.83,ft)}
    if(end&&ft>0){
      // Orbit the near eye itself, not a point five metres behind it.
      const focus=[[6.91,-3.81,4.58],[5.5,6.54,0],[5.5,3.1,0],[-.78,1.15,-1.35]][this.subject||0]
      const zWeight=varyDepth(this,s.era)
      targetY=lerp(targetY,s.carryHeight+focus[1],ft)
      xx=lerp(xx,focus[0],ft)
      zz=focus[2]*ft*zWeight
      az=lerp(az,this.subject===0?.06:-.19,ft)
      el=lerp(el,this.subject===0?.075:.16,ft)
    }
    this.azimuth=snap?az+this.orbit:ease(this.azimuth,az+this.orbit,6.55,dt)
    this.elevation=snap?el+this.pitch:ease(this.elevation,el+this.pitch,6.55,dt)
    const newH=targetH/this.zoom
    this.height=snap?newH:ease(this.height,newH,6.3,dt)
    this.width=aspect*this.height
    if(!this.reduce&&s.hit>.1)targetY+=.089*sin(s.hit*62)*s.hit
    this.z=snap?zz:ease(this.z,zz,8.16,dt)
    this.x=snap?xx+this.peekX:ease(this.x,xx+this.peekX,returning?10:13.6,dt)
    this.y=snap?targetY+this.peekY:ease(this.y,targetY+this.peekY,snap?12:end?9:7.8,dt)
  }
}
