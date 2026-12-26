import {V} from './forms.js'
import {clamp} from './world.js'

// The bearing and focus point are measured on the stopped skeleton. This
// works on the return journey, during a leap and with either foot forward.
export function aimAt(stage,key,direction){
  if(!stage)return null
  const {keeper:k,lookout:l}=stage,s=direction<0?-1:1
  const {arm,knee}=k.limbs.find(p=>p.s===s)
  function target(object,point,axis,height,width,distance,tilt=0){
    if(!object)return null
    object.updateWorldMatrix(true,false)
    const position=V(...point).applyMatrix4(object.matrixWorld)
    const u=axis?V(...axis).transformDirection(object.matrixWorld):V(-.097,0,.996)
    return {key,height,width,distance,x:position.x,y:position.y,z:position.z,
            az:Math.atan2(u.x,u.z),el:clamp(Math.asin(clamp(u.y,-1,1))*.61+tilt,-.197,.473)}
  }
  switch(key){
    case 'visor':return target(k.helm,[.574,.119,.016*s],[1,0,.31*s],.447,.831,.614,.07)
    case 'gauge':return target(k.helm,[-.052,.12,.534*s],[.15,0,s],.22,.213,.47,.043)
    case 'lamp':return target(k.helm,[.351,.454,0],[1,0,-.126*s],.226,.226,.457,.154)
    case 'scarf':return target(k.body,[.33,.828,.029*s],[1,0,.286*s],.223,.337,.475,-.164)
    case 'badge':return target(arm,[0,-.074,.129*s],[.146,0,s],.144,.15,.43,.09)
    case 'laces':return target(knee,[.129,-.109,.002*s],[1,0,.217*s],.305,.292,.586,.214)
    case 'iris':return target(l.cornea,[.025,-.018,.401],[0,0,1],.327,.377,.616,-.013)
    case 'plate':return target(l.prism,[0,.006,.531],[.09,0,1],.169,.233,.464,.103)
    case 'bee':return target(stage.visitor,[5.82,1.29,1.2],[-.414,0,.971],.0308,.034,.208,.117)
    default:return null
  }
}
