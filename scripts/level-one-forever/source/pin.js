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
  const closer=(frame,label,detail)=>{
    if(frame&&detail)frame.detail={...detail,label}
    return frame
  }
  switch(key){
    case 'visor':return closer(
      target(k.helm,[.574,.119,.016*s],[1,0,.31*s],.447,.831,.614,.07),
      'Sea spray',target(k.helm,[.553,.203,.224*s],[1,.095,.231*s],.026,.027,.166,-.035))
    case 'gauge':return closer(
      target(k.helm,[-.052,.12,.534*s],[.15,0,s],.22,.213,.47,.043),
      'Clockwork',target(k.helm,[-.052,.095,.532*s],[.083,0,s],.0325,.037,.147,-.028))
    case 'lamp':return closer(
      target(k.helm,[.351,.454,0],[1,0,-.126*s],.226,.226,.457,.154),
      'Filament',target(k.helm,[.34,.4556,0],[1,0,(s>0?-.287:.24)*s],.0231,.0344,.145,.047))
    case 'scarf':return closer(
      target(k.body,[.33,.828,.029*s],[1,0,.286*s],.223,.337,.475,-.164),
      'Darning',target(stage.mending.piece,stage.mending.point,[1,-.09,.143],.041,.046,.147,-.037))
    case 'badge':return closer(
      target(arm,[0,-.074,.129*s],[.146,0,s],.144,.15,.43,.09),
      'Silk knot',target(arm,[0,-.074,.1337*s],[.216,0,s],.0228,.023,.156,.134))
    case 'laces':return closer(
      target(knee,[.129,-.109,.002*s],[1,0,.217*s],.305,.292,.586,.214),
      'Eyelet',target(knee,[.13,-.086,.0469*s],[.86,.62,.369*s],.0352,.04,.156,.226))
    case 'iris':return closer(
      target(l.cornea,[.025,-.018,.401],[0,0,1],.327,.377,.616,-.013),
      'Iris fibres',target(l.cornea,[.169,-.059,.389],[.097,.018,1],.082,.095,.238,-.038))
    case 'plate':return closer(
      target(l.prism,[0,.006,.531],[.09,0,1],.169,.233,.464,.103),
      'Enamel',target(l.prism,[0,.004,.5376],[.173,0,1],.0278,.0278,.134,.121))
    case 'barnacle':return closer(
      target(l.encrust,[0,0,.025],[.142,.217,1],.282,.316,.582,.034),
      'Shell plates',target(l.encrust,[.004,.003,.047],[.212,.17,1],.097,.116,.226,.031))
    case 'bee':return closer(
      target(stage.visitor,[5.82,1.29,1.2],[-.414,0,.971],.0308,.034,.208,.117),
      'Compound eye',target(stage.visitor,[-1.08,.352,2.623],[-.46,-.08,.96],.00476,.0054,.121,.113))
    default:return null
  }
}
