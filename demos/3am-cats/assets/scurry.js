// Author the footprints in room space, not on a treadmill under the
// moving mouse. Contact centres can be reconstructed at any replay time.
import * as T from './three.module.min.js';
import {vec,step,clamp,mix,sin,cos,PI,wrap} from './shapes.js';
const stillAt=12,endAt=31,look=.387;
const offset=[-.231,.231,.139,-.139];
export function floorRun(){
  const path=new T.CatmullRomCurve3([
    [2.241,.116,.121],[2.24,.106,.235],[2.235,.009,.368],
    [2.02,.003,.644],[2.122,.003,.743],[2.345,.003,.737],
    [2.656,.004,.641],[3.235,.001,.65]
  ].map(v=>vec(...v)));
  path.arcLengthDivisions=460;path.updateArcLengths();
  const fwd=vec(),aft=vec(),centre=vec();
  function position(at,out){
    const k=clamp(at,0,endAt);
    const u=k<stillAt?look*k/stillAt:look+(1.-look)*(k-stillAt)/(endAt-stillAt);
    path.getPointAt(u,out);
    path.getPointAt(clamp(u+.013),fwd);
    path.getPointAt(clamp(u-.013),aft);
    const rest=1.-step(.0,1.7,Math.min(k,Math.abs(k-stillAt),endAt-k));
    const bearing=Math.atan2(fwd.x-aft.x,fwd.z-aft.z)-.353*rest;
    // Hind legs push off the bent lip. The forepaws touch first, then
    // the haunches settle. The bare boards' top is at y=0.
    const leap=clamp((out.z-.208)*7.24);
    const fall=leap*leap;
    out.y=.000085+.11227*(1.-fall)+.0157*leap*(1.-leap);
    return bearing;
  }
  const anchors=offset.map((lag,i)=>{
    const s=i%2?1:-1;
    const x=(i<2?.014:.019)*s,z=i<2?.022:-.044;
    return Array.from({length:endAt+3},(_,j)=>{
      const n=j-1,at=n===0||n===stillAt||n===endAt?n:n+lag;
      const angle=position(at,centre),c=cos(angle),b=sin(angle);
      return {x:centre.x+c*x+b*z,z:centre.z-b*x+c*z,angle};
    });
  });
  const feet=offset.map((_,i)=>({x:0,y:0,z:0,yaw:0,swing:0,stance:0,land:0,
    left:i%2===0,front:i<2,world:vec()}));
  const state={u:0,k:0,yaw:0,at:vec(),move:0,feet,landing:0};
  return t=>{
    const near=step(.43,2.86,t),far=step(4.567,6.718,t);
    const k=state.k=stillAt*near+(endAt-stillAt)*far;
    state.u=look*near+(1-look)*far;
    const move=state.move=step(.44,.92,t)*(1-step(2.27,2.847,t))+step(4.545,4.848,t)*(1-step(6.544,6.751,t));
    const yaw=state.yaw=position(k,state.at);
    const c=cos(yaw),b=sin(yaw),{x,y,z}=state.at;
    const jump=step(.181,.229,z)*(1.-step(.344,.399,z));
    state.landing=step(.319,.347,z)*(1.-step(.347,.41,z));
    for(let i=0;i<4;i++){
      const leg=feet[i],h=k-offset[i],n=Math.floor(h),u=h-n;
      const a=anchors[i][n+1],d=anchors[i][n+2];
      const f=step(.287,.713,u);
      const rot=wrap(a.angle+f*wrap(d.angle-a.angle)-yaw);
      const dx=mix(a.x,d.x,f)-x,dz=mix(a.z,d.z,f)-z;
      const air=Math.max(0,sin(f*PI));
      const lift=air*(leg.front?.0084:.0108);
      const tuck=jump*(leg.front?.0043:.0065);
      const rel=leg.front?.022:-.044;
      const fore=step(.288,.347,z);
      // Shortens the reach in flight without moving any planted foot.
      leg.x=mix(dx*c-dz*b,(leg.left?-1:1)*(leg.front?.014:.018),jump);
      leg.z=mix(dx*b+dz*c,rel+(leg.front?.013:-.008)*sin(PI*jump),jump);
      leg.y=lift*(1.-jump)+tuck-.000248;
      if(leg.front)leg.y-=jump*fore*.0017;
      leg.yaw=mix(rot,0,jump);
      leg.swing=Math.max(air*(1-jump),jump*.62);
      leg.land=f;
      leg.stance=jump>.00001||air>.00001?null:(n+(u>.5?1:0));
      leg.world.set(x+c*leg.x+b*leg.z,y+leg.y,z-b*leg.x+c*leg.z);
    }
    return state;
  };
}
