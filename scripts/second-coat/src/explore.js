import {cam,T,V,clamp,s,mix} from './stage.js'
import {locations,point,places} from './scoreboard.js'
export const focal=f=>12/Math.tan(f*Math.PI/360)
export const fov=f=>Math.atan(12/f)*360/Math.PI
const inset=(p,l,b,r,t)=>p.x>=l&&p.x<=r&&p.z>=b&&p.z<=t
function free(p,year){
 if(Math.abs(p.x)>53||p.z<-25.51||p.z>55)return false
 if(Math.abs(p.z)<7.53)return true
 if(p.x>-18.55&&p.x<-9.533)return true
 if(p.z<0){
  if(p.z> -20.044)return false
  if(year<1973&&p.z> -24.699&&p.x> -2.47&&p.x<10.47)return false
  return true
 }
 if(p.z>=20&&p.x>-18.97&&p.x< -6.912)return true
 if(!inset(p,-4.323,7.53,7.313,16.03))return false
 if(p.z<8.41&&p.x> -2.35)return false
 if(p.x< -3.479&&p.z>9.651)return false
 if(Math.abs(p.z-p.x-12)<.54&&Math.abs(p.x+p.z-5.65)>1.017)return false
 if(inset(p,-2.796,8.412,7.32,9.461))return false
 if(inset(p,-.197,12.127,4.193,14.211)||inset(p,-2.58,13.991,-.326,15.361))return false
 if(year>=2011&&inset(p,4.048,14.355,6.998,15.692))return false
 if(inset(p,6.1,11.73,7.21,13.31))return false
 return true
}
// The demolished annex occupied the middle of today's rear access lane.
// Keep a public exit open until the observer clears the returning masonry.
export function clearLane(state,year=state.year){
 const p=cam.position
 if(year>=1973||p.y>6.83||p.z> -19.4||p.z< -24.695||p.x< -2.481||p.x>10.482||state.evac)return
 const dest=V(p.x>4?11.612:-3.683,1.777,-25.17)
 state.evac={dest,origin:p.clone(),start:cam.quaternion.clone(),age:0}
 state.height=0
 if(state.reduced||state.quiet)evacuate(state,1.4)
}
export function evacuate(state,dt){
 let q=state.evac
 if(!q)return
 q.age+=dt
 const f=s(0,.67,q.age)
 cam.position.lerpVectors(q.origin,q.dest,f)
 cam.lookAt(3.94,2.38,-22.46)
 cam.quaternion.slerp(q.start,1-f)
 if(q.age>=1.18)state.evac=null
}
export function safe(state){
 state.evac=null

 let p=cam.position
 if(p.y>11.9&&state.height>0)return
 if(p.x> -2&&p.x<10&&p.z< -7.49&&p.z> -8.13&&p.y>2.09&&p.y<11.12){
  // Keep the macro subject at eye level. Leave room for the thickest panel.
  const dir=cam.getWorldDirection(V())
  let focus=p.clone().addScaledVector(dir,Math.max(.072,(-7.989-p.z)/Math.min(-.001,dir.z)))
  p.z=-7.361;p.x=focus.x-.064
  cam.lookAt(focus);state.height=p.y
  return
 }
 if(p.x>-4.947&&p.x< -3.907&&p.z>=8.14&&p.z<9.611&&p.y<1.325){
  p.set(-4.973,1.25,8.17);cam.lookAt(-4.015,.644,9.334);return
 }
 if(p.y<1.14){p.y=1.533;cam.lookAt(4,.073,-5.21)}
 clearLane(state)
 if(state.evac)return
 if(!free(p,state.year)){
  const last=p.clone(),old=cam.getWorldDirection(V()).multiplyScalar(4).add(p)
  let done=false
  for(let i=.38;i<19&&!done;i+=.27)for(let a=0;a<6.28;a+=.29){
   let q=V(p.x+i*Math.sin(a),clamp(p.y,1.52,10.9),p.z+i*Math.cos(a))
   if(free(q,state.year)){
    cam.position.copy(q);cam.lookAt(last.distanceTo(q)>1.4?last:old);done=true;break
   }
  }
  if(!done)point(locations.corner.slice(1))
 }
}
export function travel(state,keys,dt){
 const p=cam.position
 if(state.evac)return evacuate(state,dt)
 if(state.lock||state.mode==='loupe'||state.mode==='ride'||state.quiet)return
 let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),e=Number(keys.has('KeyE'))-Number(keys.has('KeyQ'))
 let v=V(x,0,-z).normalize().applyAxisAngle(V(0,1,0),cam.rotation.y).multiplyScalar(dt*(keys.has('ShiftLeft')?4.8:2.42))
 if(!x&&!z&&!e)return
 if(state.detail&&p.z< -7.5)safe(state)
 if(state.height>0&&e<0&&p.y>11.95&&p.y+dt*e*5<11.95&&!free(p,state.year)){point(locations.corner.slice(1));state.height=0;return}
 if(e)state.height=clamp(p.y+dt*e*5,1.68,59)
 if(e<0&&state.height<=1.73)state.height=0
 let flight=state.height>11.9
 if((x||z)&&!flight&&p.y>2.287&&e===0)state.height=0
 const attempt=axis=>{
  let q=p.clone();q[axis]+=v[axis]
  if(flight&&q.y>=19.8?inset(q,-80,-96,80,65):free(q,state.year))p.copy(q)
 }
 attempt('x');attempt('z')
 let rise=state.height||1.614+s(5.42,5.65,Math.abs(p.z))*.145+(p.z>8&&p.x>-4.4&&p.x<7.6?.161:0)
 if(!flight&&p.y>11.9&&!free(p,state.year)){point(locations.corner.slice(1));state.height=0;return}
 p.y=mix(p.y,rise,1-Math.exp(-dt*13))
 if(e)p.y=rise
}
export function look(dx,dy){
 cam.rotation.order='YXZ';cam.rotation.set(clamp(cam.rotation.x+dy,-1.512,1.512),cam.rotation.y+dx,0,'YXZ')
}
export function pick(x,y){
 let r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
 let best=-1,dist=Infinity
 for(let [i,[name,pt,radius]] of places.entries()){
  let v=V(...pt),l=cam.position.distanceTo(v),d=r.ray.distanceToPoint(v)
  if(d<radius+.02*l&&l<33){
   let a=l*.015+d/(radius+.02*l);if(a<dist){dist=a;best=i}
  }
 }
 if(best<0&&r.ray.direction.z<-.1){
  let hit=r.ray.intersectPlane(new T.Plane(V(0,0,1),8),V())
  if(hit&&hit.x>-2&&hit.x<10&&hit.y>=0&&hit.y<10)best=0
 }
 return best
}
