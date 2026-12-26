import {bearing,step,wrap,sin,cos,damp,clamp,mix,PI} from './shapes.js';
import {compression} from './weight.js';
export const breeds={
  luca:{name:'Luca',tint:'#ffd283',sense:'Hearing',act:'Listen',slot:'Parlor',range:1.26,start:[-.254,-1.194,-.177,.106,.288],approach:[-1.262,-4.726]},
  cosmo:{name:'Cosmo',tint:'#91ecdc',sense:'Whiskers',act:'Feel',slot:'Bedroom',range:.68,start:[1.046,2.903,.417,.018,.314],approach:[2.133,.639]},
  taco:{name:'Taco',tint:'#ff9f85',sense:'Scent',act:'Sniff',slot:'Kitchen',range:.945,start:[-4.355,-2.707,-.474,.032,.264],approach:[-5.365,-4.807]}
};
export const roomAt=(x,z)=>x< -3.8?'Kitchen':z>0?'Bedroom':'Parlor';
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const spawn=id=>{
  const [x,z,yaw,pitch,eye]=breeds[id].start;
  return {x,z,yaw,pitch,eye,floor:0,ledge:null,back:null,speed:0};
};
function plan(from,tx,tz,allowed){
  const gap=.121,r=104,h=96,n=r*h;
  const key=(x,z)=>Math.round((z+5.73)/gap)*r+Math.round((x+8.39)/gap);
  const cell=id=>({x:id%r*gap-8.39,z:Math.floor(id/r)*gap-5.73});
  let first=key(from.x,from.z),last=first,best=1e4,seen=new Int32Array(n).fill(-1);
  let q=[first];seen[first]=first;
  for(let i=0;i<q.length;i++){
    let k=q[i],p=cell(k),score=Math.hypot(p.x-tx,p.z-tz);
    if(score<best){best=score;last=k}
    if(score<.11)break;
    for(let off of [1,-1,r,-r,r+1,r-1,1-r,-1-r]){
      let m=k+off;if(m<0||m>=n||seen[m]!==-1)continue;
      let b=cell(m);
      if(Math.abs(p.x-b.x)>.16||!allowed(b.x,b.z,.018))continue;
      if(!allowed(mix(p.x,b.x,.5),mix(p.z,b.z,.5),.013))continue;
      seen[m]=k;q.push(m);
    }
  }
  let route=[];
  for(let k=last;k!==first;k=seen[k])route.unshift(cell(k));
  if(best<.22&&allowed(tx,tz,.005))route.push({x:tx,z:tz});
  return route;
}
export function walker(props,lessMotion){
  const radius=.125;
  let feet=Object.fromEntries(Object.keys(breeds).map(id=>[id,spawn(id)])),mode='luca';
  let p=feet[mode],route=[],face=null,jump=null,sway=0,age=0,landed=1;
  function clear(x,z,extra=0){
    if(x< -8.14||x>3.74||z< -5.51||z>5.51||(z>0&&x< -3.7))return false;
    for(let [a,b,w,d] of props.blocks){
      let dx=Math.max(0,Math.abs(x-a)-w/2),dz=Math.max(0,Math.abs(z-b)-d/2);
      if(dx*dx+dz*dz<(radius+extra)**2)return false;
    }
    return true;
  }
  function cancel(){route=[];face=null;age=0}
  function select(id){if(jump)return false;cancel();landed=1;p.speed=0;mode=id;p=feet[id];return true}
  function recall(){
    cancel();jump=null;landed=1;Object.assign(p,spawn(mode));
  }
  function faceAt(target,once=false){face=target?{target,once}:null}
  function travel(x,z,target){
    if(jump||p.ledge)return false;
    cancel();route=plan(p,x,z,clear);
    if(target)faceAt(target,true);
    return route.length>0;
  }
  function look(x,y){
    if(jump)return;face=null;
    p.yaw=wrap(p.yaw+x);p.pitch=clamp(p.pitch+y,-1.296,1.383);
  }
  function available(){
    if(jump)return null;
    if(p.ledge)return {id:'Jump down'};
    // Stand outside the apron before climbing out from under the table.
    if(Math.abs(p.x+6.15)<.809&&Math.abs(p.z+2.18)<.571)return null;
    let best=1.65,result=null;
    for(let l of props.ledges){
      let [x,y,z]=l.p,d=Math.hypot(x-p.x,z-p.z);
      if(roomAt(x,z)!==roomAt(p.x,p.z)||d>best||Math.abs(wrap(bearing(x-p.x,z-p.z)-p.yaw))>1.5)continue;
      best=d;result=l;
    }
    return result;
  }
  function leap(){
    let dest=available();if(!dest)return false;cancel();
    const {x,z,floor,yaw,pitch}=p;
    let origin={x,z,floor,yaw,pitch};
    if(p.ledge){
      jump={origin,dest:p.back,t:0};p.ledge=null;p.back=null;
    }else{
      p.ledge=dest.id;p.back=origin;
      const yaw=dest.id==='Window ledge'?2.774:dest.id==='East window'?-1.895:dest.yaw;
      jump={origin,dest:{x:dest.p[0],floor:dest.p[1],z:dest.p[2],yaw,pitch:dest.pitch},t:0};
    }
    return true;
  }
  function move(dt,keys,stick){
    if(landed<1)landed+=dt;
    if(jump){
      let {origin:o,dest:q}=jump;
      jump.t=Math.min(1,jump.t+dt/(lessMotion?.17:.742));
      const launch=lessMotion?jump.t:clamp((jump.t-.171)/.829);
      const u=step(0,1,launch);
      const up=o.floor<q.floor,e=up?launch:1-launch;
      const travel=step(.188,1,e),height=Math.abs(q.floor-o.floor);
      for(let k of ['x','z'])p[k]=mix(o[k],q[k],up?travel:1-travel);
      p.pitch=mix(o.pitch,q.pitch,u);
      p.yaw=o.yaw+wrap(q.yaw-o.yaw)*u;
      p.floor=Math.max(q.floor,o.floor)-height*(1-e)**3+sin(PI*e)*(lessMotion?.028:.241+height*.104);
      p.speed=0;
      if(jump.t>=1){jump=null;landed=0}return;
    }
    let f=stick.y+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
    let l=stick.x+(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
    let raw=Math.hypot(f,l),strength=Math.min(1,raw);
    const turn=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),
      rise=(keys.has('KeyR')?1:0)-(keys.has('KeyF')?1:0);
    if(turn||rise)look(turn*dt*1.84,rise*dt*1.14);
    let dx=0,dz=0;
    if(raw>.045){
      cancel();
      if(p.ledge){leap();return}
      dx=(l*cos(p.yaw)+f*sin(p.yaw))/raw;dz=(l*sin(p.yaw)-f*cos(p.yaw))/raw;
    }else if(route.length){
      while(route.length&&distance(p,route[0])<.068)route.shift();
      if(route.length){
        let b=route[0],dist=distance(p,b);dx=(b.x-p.x)/dist;dz=(b.z-p.z)/dist;
        strength=clamp(distance(p,route.at(-1))*3,.42,1);
        if(!face&&!lessMotion){
          let lead=route[Math.min(6,route.length-1)];
          p.yaw+=wrap(bearing(lead.x-p.x,lead.z-p.z)-p.yaw)*(1-Math.exp(-3.8*dt));
        }
      }
    }
    if(face){
      const [x,y,z]=face.target;
      let a=bearing(x-p.x,z-p.z),off=wrap(a-p.yaw);
      p.yaw+=off*(1-Math.exp(-dt*7.3));
      let aim=Math.atan2(y-p.eye-p.floor,Math.hypot(x-p.x,z-p.z));
      p.pitch=damp(p.pitch,aim,6,dt);
      if(face.once&&!route.length&&Math.abs(off)<.024&&Math.abs(aim-p.pitch)<.018)face=null;
    }
    const v=(keys.has('ShiftLeft')?2.84:1.591)*strength*dt;
    let x=p.x,z=p.z;
    if(clear(x+dx*v,z))p.x+=dx*v;
    if(clear(p.x,z+dz*v))p.z+=dz*v;
    let moved=Math.hypot(x-p.x,z-p.z);
    if(route.length&&moved<.00032){age+=dt;if(age>.24)cancel()}else age=0;
    p.speed=damp(p.speed,clamp(moved/Math.max(dt,.001)*.59),14,dt);
    sway+=moved*10.2;
  }
  return {feet,move,look,travel,leap,available,select,recall,faceAt,cancel,clear,
    pathFor:(b,x,z)=>plan(b,x,z,clear),
    canSee(from,x,y,z){
      const steps=Math.ceil(Math.hypot(x-from.x,z-from.z)/.06);
      for(let i=1;i<steps;i++){
        const f=i/steps,X=mix(from.x,x,f),Z=mix(from.z,z,f),Y=mix(from.y,y,f);
        for(const [a,b,w,d,h] of props.blocks)if(Y<h&&Math.abs(X-a)<w*.5&&Math.abs(Z-b)<d*.5)return false;
      }
      return true;
    },
    get p(){return p},get jumping(){return !!jump},get goal(){return route.at(-1)},
    get landing(){return compression(landed)},
    get bob(){return lessMotion?0:p.speed*sin(sway)*.009-compression(landed)*.019-(jump&&jump.t<.171?.037*sin(PI*jump.t/.171)**2:0)}};
}
