import * as T from './three.module.min.js';
import {group,model,mesh,shadow,PI,sin,cos,vec,clamp} from './shapes.js';
import {knocks} from './sound.js';
export function wool(scene,props,walk,lowMotion){
  const anchor=props.anchors.wool;
  const root=group(scene),roll=group(root),shade=shadow(root,.338,.356);
  root.name='Scarlet wool';shade.position.y=.0155;
  model(roll,({add,ball})=>{
    ball('#82202a',0,0,0,.071,.071,.071);
    const hank=new T.TorusGeometry(.072,.0036,5,42);
    const shades=['#b02e39','#9e172b','#c62c31','#d6412c','#b62a24'];
    for(let i=0;i<54;i++){
      const angle=i*.95/54,r=.971+i*.00095;
      add(hank,shades[(i*7)%5],0,0,0,r,r,r,[.49*cos(i*.664)+angle,angle*6.22,.17]);
    }
  });
  const n=36,sling=new T.BufferGeometry(),idx=[],p=new Float32Array((n+1)*12);
  const queue=Array.from({length:n+1},()=>vec());
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    let a=4*i+j,b=4*i+(j+1)%4;
    idx.push(a,b,a+4,b,b+4,a+4);
  }
  sling.setIndex(idx);
  sling.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  const strand=mesh(scene,sling,new T.MeshBasicMaterial({side:T.DoubleSide,color:'#8a2d28'}));
  strand.frustumCulled=false;
  const loc=root.position,spin=vec(),vel=vec(),diff=vec(),side=vec(),hit=new T.Sphere(vec(),.101);
  const track=[0,.084,0];
  let hops=0,last=0,bounce=0,approaching=false,saved=null;
  function pull(){
    queue[0].set(loc.x,.024,loc.z);
    for(let i=1;i<=n;i++){
      let a=queue[i],b=queue[i-1];
      diff.subVectors(a,b);if(diff.lengthSq()>.037**2)a.copy(b).add(diff.setLength(.037));
    }
    thread();
  }
  function thread(){
    for(let i=0;i<=n;i++){
      let a=queue[i];
      diff.subVectors(queue[Math.min(n,i+1)],queue[Math.max(0,i-1)]);
      side.set(diff.z,0,-diff.x).normalize();
      const y=i?.017:.058;
      for(let k=0;k<4;k++){
        let r=.00425*cos(PI*.5*k),v=(i*4+k)*3;
        p[v]=a.x+side.x*r;p[v+1]=y+.0036*sin(PI*.5*k);p[v+2]=a.z+side.z*r;
      }
    }
    sling.attributes.position.needsUpdate=true;
  }
  function reset(){
    loc.set(anchor[0],0,anchor[2]);vel.set(0,0,0);roll.rotation.set(0,0,0);roll.position.y=anchor[1];
    let curve=new T.CatmullRomCurve3([[0,0],[.071,.05],[.116,.135],[.244,.09],[.228,-.022],
      [.088,-.12],[.179,-.27],[.354,-.249],[.444,-.121],[.593,-.233]].map(([x,z])=>vec(loc.x+x,.018,loc.z+z)));
    for(let i=0;i<=n;i++)curve.getPointAt(i/n,queue[i]);
    pull();last=hops=bounce=0;approaching=false;
  }
  reset();
  const range=()=>walk.p.ledge?100:Math.hypot(loc.x-walk.p.x,loc.z-walk.p.z);
  function follow(){
    track[0]=loc.x;track[2]=loc.z;
    walk.faceAt(track,true);
  }
  function bat(deliberate=true){
    if(last>0||walk.jumping||range()>.844)return false;
    const p=walk.p,d=Math.max(.001,range());
    const away=Math.atan2((loc.x-p.x)/d,(p.z-loc.z)/d)+(hops%2?-.11:.061);
    if(deliberate){walk.cancel();follow()}
    approaching=false;
    hops++;last=.397;bounce=lowMotion?0:.25;
    vel.set(sin(away),0,-cos(away)).multiplyScalar(lowMotion?1.41:2.535);
    return true;
  }
  function select(ray,dist){
    hit.center.set(loc.x,roll.position.y,loc.z);
    const on=ray.intersectSphere(hit,diff);
    if(!on||on.distanceTo(ray.origin)>dist+.022)return false;
    if(range()<=.844)bat();
    else if(walk.travel(loc.x,loc.z)){
      approaching=true;follow();
    }
    return true;
  }
  function clear(x,z){
    return x> -3.499&&x<3.494&&z<-.236&&z> -5.311&&walk.clear(x,z)
      &&Math.hypot(x+.611,z+3.287)>.292;
  }
  function tick(dt){
    last=Math.max(0,last-dt);
    if(walk.p.speed>.163&&range()<.217&&vel.lengthSq()<.43)bat(approaching&&!!walk.goal);
    if(!walk.goal)approaching=false;
    if(vel.lengthSq()<.00032&&bounce===0)return;
    const steps=Math.max(1,Math.ceil(dt/.012));
    for(let i=0;i<steps;i++){
      const t=dt/steps,x=loc.x,z=loc.z;
      if(clear(x+vel.x*t,z))loc.x+=vel.x*t;
      else vel.x*=-.63;
      if(clear(loc.x,z+vel.z*t))loc.z+=vel.z*t;
      else vel.z*=-.63;
      spin.set(loc.z-z,0,x-loc.x);let distance=spin.length();
      if(distance>0)roll.rotateOnWorldAxis(spin.normalize(),distance/.078);
      vel.multiplyScalar(Math.exp(-2.217*t));
    }
    bounce=Math.max(0,bounce-dt);
    track[0]=loc.x;track[2]=loc.z;
    roll.position.y=anchor[1]+.041*sin(bounce*4*PI);
    pull();
  }
  // Borrow the actual toy for the human's memory. The room and the loose
  // thread must be exactly as they were when the player comes back.
  function borrow(){
    if(!hops||saved)return;
    saved={here:loc.clone(),q:roll.quaternion.clone(),y:roll.position.y,thread:queue.map(v=>v.clone())};
    root.visible=strand.visible=false;
  }
  function restore(){
    if(!saved)return;
    loc.copy(saved.here);roll.position.y=saved.y;roll.quaternion.copy(saved.q);
    queue.forEach((v,i)=>v.copy(saved.thread[i]));
    thread();root.visible=strand.visible=true;saved=null;
  }
  function replay(t){
    if(!saved)return false;
    const u=clamp((t-knocks[0]-.664)/(knocks[1]-knocks[0]-1.208));
    const travel=1.57*(1-(1-u)**1.68);
    root.visible=strand.visible=true;
    for(let i=0;i<=n;i++){
      const k=travel-i*.033;
      queue[i].set(-1.945+.028*k+.028*sin(k*7.4)*i/n,.018,2.535-.9996*k);
    }
    loc.set(queue[0].x,0,queue[0].z);
    roll.position.y=.084;
    roll.quaternion.copy(saved.q);roll.rotateOnWorldAxis(spin.set(-.9996,0,-.028).normalize(),travel/.078);
    thread();
    return true;
  }
  return {tick,range,reset,bat,select,borrow,restore,replay,get state(){return {pos:loc.toArray(),speed:vel.length(),hits:hops,inStory:!!saved}}};
}
