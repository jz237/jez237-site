import {T,V,group,smooth,pi} from './atelier.js?v=70'
import {witness,mantle} from './witness.js?v=70'
import {reel} from './director.js?v=70'

// Reuse the same individual, with its mask, brocade, fork and moving iris.
// The screen hit area is tied to the actual eye in the active pose.
export function recognise(view,pos){
 const v=view?.scene.userData.visitor
 if(!v||reel.base>=592||!v.root.visible||!v.head.visible)return false
 const cam=view.camera
 for(let p=v.root;p;p=p.parent)if(!p.visible)return false
 const centre=v.pupil.getWorldPosition(new V()),unit=v.root.getWorldScale(new V()).x
 const r=centre.clone().sub(cam.position),l=r.length()
 if(unit/l<.028)return false
 const face=new V(0,0,1).applyQuaternion(v.eye.getWorldQuaternion(new T.Quaternion()))
 if(face.dot(r.normalize())>-.14)return false
 centre.project(cam)
 if(centre.z<-1||centre.z>1)return false
 const spread=Math.min(.59,Math.max(48/innerHeight,.129*unit/l/Math.tan(cam.fov*pi/360)))
 if(Math.hypot((pos.x-centre.x)*cam.aspect,pos.y-centre.y)>spread)return false
 reel.glint=reel.seconds;reel.signal=1;reel.answer=true
 return true
}
export function echo(scene,u,x,y,z,k,heading=0){
 const move=witness(scene,mantle(),u)
 const {root,light,head}=scene.userData.visitor
 const base=group(scene,x,y,z)
 base.add(root,light);base.scale.setScalar(k);base.rotation.y=heading
 root.position.set(0,0,0);light.position.set(-.11,.58,.34)
 light.distance=1.25
 return (phase,camera,visible=true)=>{
  base.visible=visible
  if(!visible)return
  const d=base.worldToLocal(new V().fromArray(camera,0))
  move(Math.max(0,Math.min(8.9,phase)),[.304+d.x,d.y,20+d.z])
  head.rotation.x-=Math.max(-.38,Math.min(.43,Math.atan2(d.y-.414,d.z)))*smooth(phase,5,7.4)
  light.intensity*=.56
 }
}
