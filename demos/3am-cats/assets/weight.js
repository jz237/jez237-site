import * as T from './three.module.min.js';
import {shadow,vec,step,sin,cos,clamp} from './shapes.js';

// The stitched surface in the bed mesh, in world coordinates. It is not
// flat: two paws on opposite seams can be eight centimetres apart in height.
function seam(X,Z){
  const x=3.322-Z,a=x/1.335,z=X+2.238,v=(z+.52-.033*cos(a*6))/2.273;
  return .772+.044*sin(14*a+v*3)*cos(12*v-a*3)+.021*sin(a*38+v*4)
    +Math.exp(-((x-.08)**2)*4-(z+.06)**2*1.86)*.155+.018*sin(z*19)*cos(x*7);
}
export function bedding(){
  const pads={value:Array.from({length:12},()=>new T.Vector3())};
  const count={value:0};
  function press(x,z,depth){
    if(count.value<pads.value.length)pads.value[count.value++].set(x,z,depth);
    return seam(x,z)-depth*.88;
  }
  function stand(p,pulse){
    const a=sin(p.yaw),b=-cos(p.yaw);
    for(let w of [-.064,.064])for(let l of [-.11,.172]){
      press(p.x+a*l-b*w,p.z+b*l+a*w,.014+.024*pulse);
    }
  }
  return {pads,count,press,stand,clear(){count.value=0}};
}
export const compression=t=>t<0?0:step(0,.083,t)*(1-step(.086,.341,t));

// All shadows share a local plane, but their centres, widths and densities
// follow the moving parts. The raised paw doesn't leave a footprint behind.
export function balance(root,hip,skull,legs,tail,shade){
  const pads=legs.map(()=>shadow(shade,.193,.251));
  const chest=shadow(shade,.577,.738),rump=shadow(shade,.52,.574),jaw=shadow(shade,.405,.421);
  const paw=vec(),tip=vec();
  const rest=legs.map(f=>f.position.clone());
  function reset(){
    hip.scale.set(1,1,1);
    for(let i=0;i<legs.length;i++){
      legs[i].position.copy(rest[i]);legs[i].scale.set(1,1,1);
    }
  }
  function plant(bed,impact,onBed,running){
    const turn=root.rotation.y,ct=cos(turn),st=sin(turn),S=sin(hip.rotation.x);
    const depth=.013+.028*impact;
    if(onBed)root.position.y=seam(root.position.x,root.position.z)+.013-.022*impact;
    const Y=root.scale.y,base=root.position.y;
    const low=hip.position.y;
    hip.scale.y=1-.084*impact;
    const X=root.position.x,Z=root.position.z;
    for(let i=0;i<legs.length;i++){
      const leg=legs[i],pad=pads[i],r=leg.rotation.x;
      const z=leg.position.z+.03*cos(r)-.146*sin(r);
      const x=leg.position.x;
      const dx=x*root.scale.x,dz=z*root.scale.z;
      const floor=onBed?(bed.press(X+dx*ct+dz*st,Z+dz*ct-dx*st,depth)-base)/Y:0;
      const stretch=clamp((low*(1-running*.84)-S*z-floor)/(.17*hip.scale.y),-.41,.49);
      leg.position.y-=impact*.017;
      leg.scale.set(1+.187*impact,1-.1*impact+stretch,1+.131*impact);
      const lift=Math.max(0,.17*(1-cos(r))-.027*sin(r));
      pad.position.set(x,floor+.002,z);
      pad.scale.set(.193+lift*.44+.023*impact,.251+.35*lift,1);
      pad.material.opacity=(onBed?.52:.89)*(1-step(.002,.049,lift));
    }
    const offset=.028*sin(tail.rotation.z);
    const spread=.051*running+.072*impact;
    chest.position.set(.008*sin(skull.rotation.y),.002,.003+.15*S);
    chest.scale.set(.539+spread,.815+spread,1);
    chest.material.opacity=(onBed?.04:.545)+.075*impact-running*.096;
    rump.position.set(offset,.002,-.166+.12*S);
    rump.scale.set(.481+spread,.485+spread,1);
    rump.material.opacity=onBed?.04:.452-.107*running;
    paw.set(0,-.024,.087).applyQuaternion(skull.quaternion).add(skull.position);
    tip.copy(paw).applyQuaternion(hip.quaternion);
    const hover=tip.y*hip.scale.y+low;
    jaw.position.set(tip.x,.002,tip.z);
    jaw.scale.set(.306+.56*hover,.334+.49*hover,1);
    jaw.material.opacity=onBed?.05:.705-.41*step(.044,.29,hover);
  }
  return {reset,plant};
}
