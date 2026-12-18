// A parallel pilot pose. The authored rail is evaluated even while detached,
// so rejoining it never snaps to the chapter origin or restarts the score.
import {T,V,smooth} from './atelier.js?v=70'
const hint=document.querySelector('aside'),stick=document.getElementById('stick')
const button=document.getElementById('pilot'),keys=new Set()
const pos=new V(),q=new T.Quaternion(),velocity=new V(),pointer=new V(),desired=new V(),fwd=new V(),up=new V(0,1,0)
let active=false,returning=0,begin=true,zone=-100,thrust=0,gain=1,timer,side=0,drive=0,token=null,origin
const speeds=[1.25,5.3,3.4,5.1,3.4,1.8,2.6,6,1.7,4.1,2.4,8,1.28,3.25,3.47]
function neutral(){
 keys.clear();side=drive=thrust=0;token=null;velocity.setScalar(0)
 stick.style.setProperty('--sx','0px');stick.style.setProperty('--sy','0px')
}
function toggle(enable=!active,immediate=false){
 if(enable!==active){
  returning=enable||immediate||begin?0:1
  begin=enable;active=enable;gain=1
  neutral();button.setAttribute('aria-pressed',String(active))
  document.body.classList.toggle('flying',active)
  clearTimeout(timer);hint.hidden=!active
  if(active)timer=setTimeout(()=>hint.hidden=true,5200)
 }
 if(immediate)returning=0
}
function look(dx,dy){
 if(begin)return
 const sensitivity=2.3/Math.max(440,Math.min(innerWidth,innerHeight))
 q.premultiply(new T.Quaternion().setFromAxisAngle(up,-dx*sensitivity))
 fwd.set(0,0,-1).applyQuaternion(q)
 let pitch=Math.asin(T.MathUtils.clamp(fwd.y,-1,1))
 q.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),T.MathUtils.clamp(-dy*sensitivity,-1.545-pitch,1.545-pitch))).normalize()
}
function pose(cam,index,dt){
 if(!active&&!returning)return
 if(zone!==index){
  zone=index;begin=true;returning=0;velocity.setScalar(0)
 }
 if(begin){
  pos.copy(cam.position);q.copy(cam.quaternion);begin=false
 }
 let base=speeds[index+1]||2
 if(index===12)base=Math.max(1.17,pos.length()*.17)
 if(active){
  const key=s=>Number(keys.has(s)),speed=(index===-1?T.MathUtils.clamp(Math.abs(pos.z)*.17,.34,3.8):base)*gain*(key("shift")?3.7:1)
  desired.set(key('d')-key('a')+side,0,key('s')-key('w')-drive-thrust).applyQuaternion(q)
  desired.y+=key('e')-key('q')
  desired.clampLength(0,1).multiplyScalar(speed)
  velocity.lerp(desired,1-Math.exp(-dt*8));pos.addScaledVector(velocity,dt)
  thrust*=Math.exp(-dt*5)
  // Keep within the local astronomical volume. Sky and wide coda have larger bounds.
  const limit=index===12?2150:index===9?174:90
  pos.clampLength(0,limit)
  cam.position.copy(pos);cam.quaternion.copy(q)
 }else{
  returning=Math.max(0,returning-dt/1.58)
  let k=smooth(returning)
  cam.position.lerp(pos,k);cam.quaternion.slerp(q,k)
 }
 cam.near=T.MathUtils.lerp(cam.near,index<0?.003:index===12?Math.max(.008,pos.length()*.0006):.012,active?1:smooth(returning))
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function key(e){
 let s=e.key.toLowerCase()
 if(s==='v'&&!e.repeat){toggle();return true}
 if(active&&s==='escape'){toggle(false);return true}
 if(active&&['w','a','s','d','q','e','shift'].includes(s)){keys.add(s);return true}
 return false
}
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',neutral);document.addEventListener('visibilitychange',neutral)
stick.onpointerdown=e=>{
 if(token!==null)return
 token=e.pointerId;stick.setPointerCapture(token)
 origin=pointer.set(e.clientX,e.clientY,0)
}
stick.onpointermove=e=>{
 if(e.pointerId!==token)return
 const v=new V(e.clientX,e.clientY,0).sub(origin).clampLength(0,36)
 side=v.x/36;drive=-v.y/36
 stick.style.setProperty('--sx',v.x+'px');stick.style.setProperty('--sy',v.y+'px')
}
stick.onlostpointercapture=()=>{neutral()}
export const flight={pose,toggle,key,look,get active(){return active},get detached(){return active||returning>0},push(f){thrust=T.MathUtils.clamp(thrust-4*Math.log(f),-2,2)}}
