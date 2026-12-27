import {clamp,ease,smooth,lerp,terrain,SEA,SQUARE} from './world.js'
const {sin,cos,PI,abs,max,min,round}=Math
const varyDepth=(v,era)=>smooth(((v.compare?max(v.sideL,v.sideR):era)-2)/.78)
function baseHeight(aspect){return max(25,50.5/aspect)}
export function macroLimit(pin,aspect){
  return baseHeight(aspect)/max(pin.height,pin.width/aspect)
}
// Linearly easing the size of the frame made the small end of a zoom
// race away. Bound the change in apparent size, in either direction,
// and slow down near the target. The same fraction carries the bearing,
// working distance and focus point. A queued pose shares this allowance
// with every other update since the last submission.
export function opticalStep(from,to,dt,visible=from){
  if(!(dt>0&&from>0&&to>0))return 0
  const span=Math.log(to/from)
  if(abs(span)<1e-7)return 1-Math.exp(-8.8*dt)
  const budget=max(0,.217-abs(Math.log(from/visible)))
  // Exact flow of a smooth speed limit on log magnification.
  const tail=Math.asinh(Math.sinh(span*1.95)*Math.exp(-8.8*dt))/1.95
  return Math.expm1(clamp(span-tail,-budget,budget))/Math.expm1(span)
}
export class Lens{
  constructor(){
    this.x=3;this.y=2.13;this.z=0;this.subject=0;this.height=12.25;this.width=22;this.aspect=1;this.lead=2.9;this.zoom=1;this.base=0
    this.orbit=0;this.pitch=0;this.azimuth=.065;this.elevation=.142;this.peekX=0;this.peekY=0
    this.compare=false;this.sideL=0;this.sideR=4;this.divider=.45
    this.lighting=false;this.blur=true;this.manualFocus=false;this.focusX=this.focusY=.5
    this.shake=0;this.reduce=false;this.focus=0;this.fixed=false;this.settled=false;this.eye=false;this.pin=null
  }
  reset(){this.pin=null;this.zoom=1;this.manualFocus=false;this.subject=0;this.pitch=this.orbit=this.peekX=this.peekY=0}
  panBy(dx,dy,end){
    // The travel needed to reach a boot or a window sill stays constant
    // in world units. A limit based only on screen size shrinks on zoom.
    const x=end?[1.16,1.45,1.17,2.11][this.subject]:2.17
    const y=end?[.75,1.67,1.48,1.57][this.subject]:2.03
    // Allow a continuous drag back from the larger bounds of a wide shot.
    const mx=max(x,this.width*.69,abs(this.peekX))
    const my=max(y,this.height*.57,abs(this.peekY))
    this.peekX=clamp(this.peekX+dx*this.width,-mx,mx)
    this.peekY=clamp(this.peekY+dy*this.height,-my,my)
  }
  frame(s,aspect,dt,snap=false,visible=this.height){
    this.aspect=aspect
    let h=s.hero,portrait=aspect<.88,end=s.phase==='end'||s.phase==='reveal',returning=s.phase==='return'
    const top=terrain(h.x,s.time,h.y+.35,s.mill)
    const floor=h.feet>=0?h.y:top<=SEA+.01?this.base:top
    // Freeze the internal tracking targets while inspecting. The actual
    // camera still eases to the point. Residual drift in these targets
    // used to shift the first exposure by a fraction of a pixel.
    if(snap||this.fixed)this.base=floor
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
    this.lead=snap||this.fixed?lead:ease(this.lead,lead,3.15,dt)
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
    if(this.eye||end&&this.zoom>=2.13)ft=1
    if(!end){
      const macro=smooth((1.89-targetH/this.zoom)/.7)*varyDepth(this,s.era)
      const narrow=portrait?smooth((1.19-targetH*aspect/this.zoom)/.6):0
      const down=smooth((-.2-this.peekY)/.61)
      xx=lerp(xx,h.x+h.face*macro*(.111+.299*narrow*(1.-down)),ft)
      const deep=smooth((1.27-targetH/this.zoom)/.53)*varyDepth(this,s.era)
      targetY=lerp(targetY,h.y+.83+macro*(.256+.049*narrow)+.068*deep,ft)
      zz=.132*macro+.052*deep
    }
    if(end&&ft>0){
      // Orbit the near eye itself, not a point five metres behind it.
      const focus=[[6.846,-3.817,4.64],[5.5,6.54,0],[5.5,3.1,0],[-.78,1.15,-1.35]][this.subject||0]
      const zWeight=varyDepth(this,s.era)
      if(this.subject===0){
        const close=smooth((1.08-targetH/this.zoom)/.54)
        focus[2]+=close*.041
        focus[1]-=close*.012
        focus[0]+=close*.016
      }
      if(this.subject===3){
        const close=smooth((3.39-targetH/this.zoom)/2.38)
        const box=smooth((1.013-Math.min(targetH,targetH*aspect)/this.zoom)/.435)
        const sill=smooth((.7-Math.min(targetH,targetH*aspect)/this.zoom)/.296)
        focus[0]-=box*.177+sill*.101
        focus[1]-=close*.198-box*.022-sill*.044
        focus[2]+=close*.297+box*.089+sill*.013
      }
      if(this.subject===2){
        const close=smooth((5.87-targetH/this.zoom)/4.19)
        focus[1]+=close*.569-.038*smooth((1.319-targetH/this.zoom)/.53)
        focus[2]+=close*.384
      }
      if(this.subject===1){
        const close=smooth((2.53-targetH/this.zoom)/1.44)
        const fill=portrait?smooth((2.34-targetH*aspect/this.zoom)/1.49):0
        const visor=portrait?smooth((1.2-targetH*aspect/this.zoom)/.37):0
        focus[0]-=close*.085+(fill*.105+visor*.243)*(1.-smooth((-.2-this.peekY)/.61))
        const deep=smooth((1.082-targetH/this.zoom)/.36)
        focus[1]+=close*.273+fill*.187+visor*.071+.052*deep
        focus[2]+=close*.13+fill*.06+visor*.078
      }
      targetY=lerp(targetY,s.carryHeight+focus[1],ft)
      xx=lerp(xx,focus[0],ft)
      zz=focus[2]*ft*zWeight
      az=lerp(az,this.subject===0?.06:this.subject===2?-.038:-.19,ft)
      el=lerp(el,this.subject===0?.075:this.subject===2?.094:.16,ft)
    }
    const previous=this.distance
    let arm=0,match=false,key=null
    this.distance=0;this.filling=0
    if(this.pin&&this.fixed&&!this.compare&&s.era===4){
      const p=this.pin,detail=p.detail||p
      const base=macroLimit(p,aspect)
      key=p.key
      match=!snap&&p.detail&&previous>0&&this.closeKey===key&&this.zoom>=base*.99999&&
        this.height<=baseHeight(aspect)/base*1.02
      // Follow a feature in the original model through the second stop.
      // Re-centre it before it can move off screen. Use the short rotation
      // when the two bearings straddle the back of the compass.
      const part=this.filling=p.detail?smooth(Math.log(max(1,this.zoom/base))/
        max(.001,Math.log(min(2.68,macroLimit(detail,aspect)/base)))):0
      const turn=detail.az-p.az
      const angle=p.az+part*Math.atan2(sin(turn),cos(turn)),bearing=angle+this.orbit
      const length=arm=lerp(p.distance??0,detail.distance??p.distance??0,part)
      this.distance=snap||!previous||abs(previous-length)<.00001?length:ease(previous,length,7.9,dt)
      const weight=smooth((this.zoom-1.12)/5.14)
      // The crossing starts much closer than the final panorama. Interpolate
      // in log space so that each pinch always magnifies in one direction.
      const stops=min(1,Math.log(max(1,this.zoom))/Math.log(base))
      targetH*=Math.pow(baseHeight(aspect)/targetH,stops)
      // Horizontal pan follows the turned camera. A tiny detail can now
      // be placed on either side of the frame, even in side profile.
      xx=lerp(xx,lerp(p.x,detail.x,part)+(cos(bearing)-1.)*this.peekX,weight)
      zz=lerp(zz,lerp(p.z,detail.z,part)-sin(bearing)*this.peekX,weight)
      targetY=lerp(targetY,lerp(p.y,detail.y,part),weight)
      az=lerp(az,angle,weight);el=lerp(el,lerp(p.el,detail.el,part),weight)
    }
    this.closeKey=key
    const newH=targetH/this.zoom
    if(!this.reduce&&s.hit>.1)targetY+=.089*sin(s.hit*62)*s.hit
    if(match&&abs(this.height-newH)>newH*1.e-7){
      const f=opticalStep(this.height,newH,dt,visible)
      this.height=lerp(this.height,newH,f)
      this.distance=lerp(previous,arm,f)
      this.azimuth=lerp(this.azimuth,az+this.orbit,f)
      this.elevation=lerp(this.elevation,el+this.pitch,f)
      this.z=lerp(this.z,zz,f)
      this.x=lerp(this.x,xx+this.peekX,f)
      this.y=lerp(this.y,targetY+this.peekY,f)
    }else{
      this.azimuth=snap?az+this.orbit:ease(this.azimuth,az+this.orbit,6.55,dt)
      this.elevation=snap?el+this.pitch:ease(this.elevation,el+this.pitch,6.55,dt)
      this.height=snap?newH:ease(this.height,newH,6.3,dt)
      this.z=snap?zz:ease(this.z,zz,8.16,dt)
      this.x=snap?xx+this.peekX:ease(this.x,xx+this.peekX,returning?10:13.6,dt)
      this.y=snap?targetY+this.peekY:ease(this.y,targetY+this.peekY,snap?12:end?9:7.8,dt)
    }
    this.width=aspect*this.height
    this.settled=false
    if(this.fixed){
      const error=max(abs(this.distance-arm),abs(this.height-newH),abs(this.z-zz),abs(this.x-xx-this.peekX),abs(this.y-targetY-this.peekY))
      if(error<.00063*newH&&max(abs(this.elevation-el-this.pitch),abs(this.azimuth-az-this.orbit))<.00043){
        this.distance=arm;this.height=newH;this.width=aspect*newH;this.x=xx+this.peekX;this.y=targetY+this.peekY;this.z=zz
        this.azimuth=az+this.orbit;this.elevation=el+this.pitch
        this.settled=!this.lighting
      }
    }
  }
}
