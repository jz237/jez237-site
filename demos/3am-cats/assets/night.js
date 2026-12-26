import * as T from './three.module.min.js';
import {group,mesh,model,vec,glow,gradient,PI,sin,cos,step,clamp,smooth} from './shapes.js';
import {hearth} from './embers.js';
import {supper,winter} from './keepsakes.js';
export function inhabit(scene,props,lowMotion,clock){
  const embers=hearth(scene,clock),snow=winter(scene),bowls=supper(scene,clock);
  embers(1.35);snow(.57);
  const a=props.anchors;
  scene.add(new T.HemisphereLight(0xe4ecff,0xb17c55,1.29));
  let key=new T.DirectionalLight(0xffd3a4,1.51);key.position.set(1,4,2);scene.add(key);
  let rim=new T.DirectionalLight(0x88c8ff,2.85);rim.position.set(.6,1.9,-4);scene.add(rim);
  for(let [p,c,s,v] of props.glows)glow(scene,p,'#'+c,s,v);
  const pend=group(scene,...a.pendulum);
  model(pend,({ball,box,add})=>{
    box('#ba8532',0,-.368,0,.013,.75,.012);
    ball('#b87825',0,-.726,0,.096,.097,.02);
    ball('#dba751',0,-.726,.01,.078,.079,.023);
    add(new T.TorusGeometry(.082,.005,5,32),'#815326',0,-.726,.028);
  });
  const hands=[.133,.191,.205].map((r,i)=>{
    let p=group(scene,...a.dial);p.position.z+=i*.006;
    model(p,({ball,box})=>{
      let color=i===2?'#752c19':'#18141a';
      box(color,0,r*.4,0,i===2?.003:.008,r*1.15,.006);
      ball(color,0,.739*r,0,i===2?.005:.014,.029,.005);ball('#edb854',0,0,0,.014,.014,.008);
    });return p;
  });
  let motes=[],tint=[];
  for(let j=0;j<685;j++){
    const extent=j%3===0?[.4,-3.88,2.96,2.91]:j%3===1?[2.43,2.95,2.03,2.31]:[-6.25,-2.86,2.96,2.755];
    motes.push(extent[0]+extent[2]*(Math.random()-.5),.39+Math.random()*2.44,extent[1]+extent[3]*(Math.random()-.5));
  }
  const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(motes,3));
  const m=new T.Points(dust,new T.PointsMaterial({size:.011,map:gradient(),color:0xffe6b8,transparent:true,depthWrite:false,opacity:.34,blending:T.AdditiveBlending}));
  scene.add(m);
  const flares=Array.from({length:10},(_,i)=>{
    let s=glow(scene,a.coals,i%2?'#ff7c10':'#ff410d',.257,.42);
    s.scale.set(.15,.325,.23);s.position.z+=.359*sin(i*7.59);s.position.x-=.087;
    return s;
  });
  const haze=glow(scene,[.38,1.8,-5.231],'#7abaff',3.87,.132);
  // One soft bloom per window; all visibility remains depth-tested in the scene.
  glow(scene,[3.52,1.77,3.11],'#70b9df',3.8,.124);
  glow(scene,[-7.94,1.92,-2.94],'#81bde1',3.6,.091);
  return t=>{
    pend.rotation.z=sin(t*PI)*.128;
    hands[0].rotation.z=-PI/2-t*PI/21600;
    hands[1].rotation.z=-t*PI/1800;
    hands[2].rotation.z=-Math.floor(t)*PI/30;
    if(lowMotion)return;
    embers(t);snow(t);
    m.position.set(.155*sin(t*.097),.136*cos(t*.166),.119*sin(t*.207));
    for(let [i,s] of flares.entries()){
      s.position.y=.354+.043*sin(t*3.145+i*1.51);
      s.scale.y=.309+.136*cos(t*3.15+i*.8)+.088*sin(t*4.6+i*3);
    }
    haze.material.opacity=.125+.012*sin(t*.649);
  };
}
