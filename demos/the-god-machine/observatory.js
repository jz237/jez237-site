// A seated diorama rather than a forced roller coaster. Suspend both the
// timeline and the orchestra at the selected frame, not the XR compositor.
// Head tracking and controller navigation are *local* to this one visit.
import {T,V} from './atelier.js?v=70'
import * as sound from './music.js?v=70'
const clamp=T.MathUtils.clamp
function room(){
 // A separate quiet acoustic field keeps the score's AudioContext suspended
 // on its exact note. Only the headset sees this second, short-lived graph.
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return null
 const c=new AC(),g=c.createGain()
 g.gain.value=0;g.connect(c.destination)
 const chimes=[55,110.23,164.86,220,329.63].map((hz,i)=>{
  const osc=c.createOscillator(),v=c.createGain(),pan=c.createStereoPanner()
  osc.frequency.value=hz;osc.type=i?'sine':'triangle';osc.connect(v).connect(pan).connect(g)
  v.gain.value=0;osc.start()
  return {v,pan}
 })
 const fwd=new V(),right=new V(),rel=new V()
 return {
  draw(camera,anchor,scale){
   const at=c.currentTime
   g.gain.setTargetAtTime(sound.muted?0:.054,at,.17)
   fwd.set(0,0,-1).applyQuaternion(camera.quaternion);right.set(1,0,0).applyQuaternion(camera.quaternion)
   chimes.forEach(({v,pan},i)=>{
    rel.copy(anchor).sub(camera.position).multiplyScalar(1/scale)
    rel.x+=Math.sin(2.39*i)*1.56;rel.y+=Math.cos(i*1.38)*.64
    const r=rel.length();rel.normalize()
    pan.pan.setTargetAtTime(.88*right.dot(rel),at,.035)
    v.gain.setTargetAtTime((.34+.15*Math.sin(at*(.48+i*.081)+i*1.27))*(.68+.27*fwd.dot(rel))/(1+.16*r+i*.32),at,.05)
   })
  },
  close(){
   g.gain.setTargetAtTime(0,c.currentTime,.02)
   setTimeout(()=>c.close().catch(()=>{}),140)
  }
 }
}
export function observatory(renderer,getView,take,restore){
 const button=document.querySelector('#headset'),msg=document.querySelector('#xrNotice')
 let xr=renderer.xr,current=null,requesting=false,retry=0
 let origin=new V(),anchor=new V(),offset=new V(),steer=new V(),axis=new V(),direction=new V(),up=new V(0,1,0)
 const available=()=>navigator.xr?.isSessionSupported?.('immersive-vr').then(ok=>{button.hidden=!ok}).catch(()=>{button.hidden=true})
 if(isSecureContext&&navigator.xr){available();navigator.xr.addEventListener?.('devicechange',available)}
 function flash(s){
  clearTimeout(retry);msg.textContent=s;msg.hidden=false
  retry=setTimeout(()=>{msg.textContent='';msg.hidden=true},4700)
 }
 async function close(){
  const q=current
  if(q&&!q.ending){q.ending=true;try{await q.session.end()}catch{q.ending=false}}
 }
 function release(){
  const q=current;if(!q)return
  q.ambience?.close();current=null
  q.session.removeEventListener('select',nudge)
  q.session.removeEventListener('squeezestart',grip)
  q.session.removeEventListener('squeezeend',free)
  xr.enabled=false
  button.setAttribute('aria-pressed','false')
  restore(q.previous)
 }
 // The manager restores the default framebuffer before this handler runs.
 xr.addEventListener('sessionend',release)
 function grip(){if(current)current.grab=performance.now()}
 function free(){if(current)current.grab=0}
 function nudge(e){
  if(!current)return
  current.step=e.inputSource?.handedness==='left'?-.32:.32
 }
 async function enter(){
  if(requesting||button.hidden)return
  if(current)return close()
  if(!getView()){flash('Choose a scene to explore first.');return}
  requesting=true
  let session,ambience
  try{
   const pending=navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']})
   try{ambience=room()}catch{}
   session=await pending
   const v=getView()
   if(!v){await session.end();ambience?.close();return}
   const source=v.camera,scale=clamp((v.focus||source.position.length()||2)/3.6,.061,72)
   const rig=new T.Group(),camera=new T.PerspectiveCamera(68,1,.025,Math.max(190,source.far/scale))
   rig.add(camera);rig.scale.setScalar(scale)
   origin.copy(source.position);offset.setScalar(0)
   // Level the horizon in world space. No authored roll, no automatic drift.
   source.getWorldDirection(direction)
   anchor.copy(origin).addScaledVector(direction,3.6*scale)
   const bearing=Math.atan2(-direction.x,-direction.z)
   current={session,ambience,scene:v.scene,previous:take(),rig,camera,scale,
    start:null,stamp:0,next:0,step:0,grab:0,yaw:bearing,
    pitch:clamp(Math.asin(clamp(direction.y,-1,1)),-1.37,1.37),snap:false}
   xr.enabled=true
   xr.setReferenceSpaceType('local')
   xr.setFramebufferScaleFactor(.83)
   session.addEventListener('select',nudge)
   session.addEventListener('squeezestart',grip)
   session.addEventListener('squeezeend',free)
   await xr.setSession(session)
   if(current)button.setAttribute('aria-pressed','true')
  }catch(err){
   if(session)try{await session.end()}catch{}
   if(current)release()
   else if(!session)ambience?.close()
   flash(err.name==='NotAllowedError'?'Headset session cancelled. Your film is still here.':'Headset unavailable. Continuing on screen.')
  }finally{requesting=false}
 }
 button.onclick=()=>{button.blur();enter()}
 function draw(time,frame){
  const q=current
  if(!q)return false
  if(!frame||!xr.isPresenting||q.ending)return true
  if(q.grab&&performance.now()-q.grab>1090){close();return true}
  const pose=frame.getViewerPose(xr.getReferenceSpace())
  if(!pose)return true
  const {rig,camera,scale,scene}=q
  const seconds=clamp((time-q.stamp)*.001,0,.042);q.stamp=time
  let walk=0,strafe=0,turn=0,lift=0
  for(const device of q.session.inputSources){
   let a=device.gamepad?.axes
   if(!a||a.length<2)continue
   const x=a[a.length-2],y=a[a.length-1]
   if(device.handedness==='right'){turn=x;lift=-y}
   else {strafe=x;walk=-y}
  }
  if(Math.abs(turn)>.73&&!q.snap){q.snap=true;q.yaw-=Math.sign(turn)*Math.PI/7.2}
  if(Math.abs(turn)<.28)q.snap=false
  rig.rotation.set(q.pitch,q.yaw,0,'YXZ')
  const loc=pose.transform.position
  if(!q.start)q.start=new V(loc.x,loc.y,loc.z)
  const orient=pose.transform.orientation
  camera.quaternion.set(orient.x,orient.y,orient.z,orient.w).premultiply(rig.quaternion)
  direction.set(0,0,-1).applyQuaternion(camera.quaternion)
  axis.crossVectors(direction,up).normalize()
  const dead=x=>Math.sign(x)*Math.max(0,(Math.abs(x)-.18)/.82)
  steer.copy(direction).multiplyScalar(dead(walk)).addScaledVector(axis,dead(strafe)).addScaledVector(up,dead(lift))
  offset.addScaledVector(steer.clampLength(0,1),seconds*.83).addScaledVector(direction,q.step).clampLength(0,28)
  q.step=0
  rig.position.copy(q.start).applyQuaternion(rig.quaternion).multiplyScalar(-scale).add(origin).addScaledVector(offset,scale)
  rig.updateMatrixWorld(true)
  // Render both actual per-eye projections directly; never copy the desktop
  // colour/depth lens across both eyes. Three owns the XR framebuffer here.
  renderer.info.reset();renderer.render(scene,camera)
  const ears=xr.getCamera()
  ears.matrixWorld.decompose(steer,ears.quaternion,axis)
  q.ambience?.draw({position:steer,quaternion:ears.quaternion},anchor,scale)
  return true
 }
 return {get active(){return !!current},enter,close,draw}
}
