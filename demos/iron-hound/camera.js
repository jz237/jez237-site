import {V,cos,sin} from './forge.js?v=4';
// Each cut uses a moving reference frame. Cut on the body, stay on the
// water for the release, then pull up past the horns.
export function shots(){
 const aim=V(),arm=V(),axis=V(0,1,0);
 let start=0;
 return {start(t){start=t;},frame(camera,a,h){
  const t=a.t-start,i=Math.floor(t/7)%6,u=(t%7)/7;
  const scale=Math.max(1,1.41/camera.aspect);
  const angle=a.yaw;
  const high=a.breach>.01||a.chase>.01;
  if(high){
   aim.set(0,1,a.breach?-2.3:2.2);arm.set(-5,8,a.breach?9:-9);
  }else if(i===0||i===4){
   aim.set(-.13,1.61+a.rear*1.29,0);
   const theta=i===0?.29+u*.87:2.78-u*1.04;
   arm.set(-cos(theta)*8.46,.28+2.5*u,sin(theta)*8.46);
  }else if(i===1||i===5){
   h.head.g.localToWorld(aim.set(-.585,.065,0));
   arm.set(-3.9+u*.91,i===1?-.58:.86,(i===1?1:-1)*(2.35-u*1.34));
  }else if(i===2){
   h.focus[2].getWorldPosition(aim);
   arm.set(-1.53+u*2.35,.35-.78*u,3.14);
  }else{
   aim.set(0,.82+u*1.26,0);
   arm.set(-2.6+u*4,.02+u*1.53,7.52);
  }
  if(!high)arm.applyAxisAngle(axis,angle);
  arm.multiplyScalar(scale*(1+h.batch.amount*.75+a.rear*.36));
  camera.position.copy(aim).add(arm);camera.position.y=Math.max(.22,camera.position.y);
  camera.lookAt(aim);
 }};
}
