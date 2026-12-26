// Two settings on the window counter. Metres, in the diner's local frame.
// The bowl and the coffee have separate silhouettes when seen from above.
import * as T from 'three';
import {dinerClock} from './diner-clock.js';
import {coffeeService} from './backbar.js';
import {reserve} from './reserved.js';
import {Batch} from './batch.js';
import {lunch,sample,bake,coffee as pour,check} from './lunch.js';
import {relish} from './relish.js';
import {meals,vase,slice} from './settings17.js';
import {spray} from './dianthus.js';

import {setting,counterwares,sample as tile} from './lunchroom.js';
import {dish,saucer} from './porcelain.js';
import {lipstick,fork,second} from './silver.js';
import {steam} from './steam.js';
const glaze=dish(.81,.035);
const china=0xf7f1d7,green=0x22504b;
function turned(b,x,y,z,profile,c,m=glaze,n=54){
 const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n);
 if(m.map){
  const {uv,position:p}=g.attributes;
  const r=Math.max(...profile.map(o=>o[0]));
  const height=Math.max(...profile.map(o=>o[1]));
  for(let i=0;i<p.count;i++){
   if(height<=.024)uv.setXY(i,.5+.49*p.getX(i)/r,.5-.49*p.getZ(i)/r);
   else uv.setY(i,.02+.946*p.getY(i)/height)
  }
 }
 b.add(g,x,y,z,1,1,1,c,m,null,m.map?tile.china:null)
}
function cup(b,x,y,z,dir,lip,menu){
 const disk=(r,h,c,t=0,v=0)=>turned(b,x+t,y+h,z+v,[[r,0],[0,0]],c);
 // Cast a warm contact shadow, then the outer foot, well and rolled rim.

 turned(b,x,y,z,[[.054,.002],[.066,.003],[.092,.011],[.096,.016],[.094,.019],
      [.087,.018],[.067,.012],[.047,.007],[.026,.006],[0,.006]],china,menu.ivory);
 turned(b,x,y,z,[[.084,.0176],[.081,.0168]],green);
 disk(.036,.008,0xab9078);
 y+=.008;
 turned(b,x,y,z,[[.033,0],[.038,.004],[.039,.008],[.045,.011],[.048,.017],
    [.049,.027],[.051,.047],[.054,.083],[.056,.089],[.055,.092],[.051,.093],
    [.049,.09],[.048,.082],[.045,.041],[.034,.024],[.011,.015],[0,.015]],china,menu.ivory);
 for(const [top,dh] of [[.074,.0038],[.0815,.001]])
  turned(b,x,y,z,[[.0516+.08*(top-.048),top],[.0518+.08*(top-.048),top+dh]],green);
 const coffee=lip?.069:.078;
 pour(b,x,y+coffee,z,menu,lip);
 turned(b,x,y+coffee,z,[[.047,.002],[.0464,.0016],[.0454,.0004]],0x85421c);
 for(let i=0;i<6;i++){
  const a=dir*(.15+i*.192);
  disk(.001+i%3*.0007,coffee+.0009,0xc99664,Math.sin(a)*.042,Math.cos(a)*.042)
 }
 const handle=new T.CatmullRomCurve3([[.048,.071],[.08,.072],[.083,.053],[.071,.034],[.043,.024]]
  .map(([u,v])=>new T.Vector3(dir*u,v,u*.21)));
 b.add(new T.TubeGeometry(handle,15,.0072,8,false),x,y,z,1,1,1,china,glaze);
 if(lip)lipstick(b,x,y,z)
}
function crumbPie(b,x,y,z,menu){
 // On a small ridged plate, translucent brown filling and puckered edges.
 turned(b,x,y,z,[[.073,0],[.116,.009],[.118,.012],[.114,.015],[.086,.009],[0,.009]],china,menu.plate);
 turned(b,x,y,z,[[.11,.0147],[.108,.0142]],green);
 bake(b,x,y,z,menu);
 // One slice, two forks.
 fork(b,x+.004,y,z+.071,-.152);
 second(b,x-.164,y,z+.161)
}
const milkGlass=dish(1.81,.053),coat=milkGlass.onBeforeCompile;
milkGlass.onBeforeCompile=s=>{
 coat(s);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float twist=atan(n.z,n.x)+.69*q.y;
  float waves=cos(twist*17.+.159*sin(63.*q.y));
  float heel=1.-smoothstep(1.25,1.281,q.y);
  float neck=smoothstep(1.33,1.385,q.y);
  outgoingLight*=.998-.265*heel-.156*neck+.033*waves;
  outgoingLight+=vec3(.073,.179,.148)*(.39+.61*height)*
    (pow(max(0.,-waves),14.)*.31+.94*pow(lip,2.1));
  #include <opaque_fragment>`)
};
function posy(b,x,y,z){
 const mint=0x57a8a0;
 turned(b,x,y,z,[[.03,0],[.041,.004],[.047,.01],[.052,.021],[.054,.036],[.051,.053],[.045,.068],[.032,.092],[.022,.111],[.017,.133],[.017,.15],
   [.021,.154],[.021,.16],[.016,.162],[.013,.159],[.013,.124]],mint,milkGlass,68);
 turned(b,x,y,z,[[.013,.124],[0,.12]],0x153833);
 for(const [r,h]of [[.045,.0084],[.0467,.01],[.0177,.1285],[.0173,.1362]]){
  turned(b,x,y,z,[[r,h],[r+.00056,h+.00086],[r+.00011,h+.00135]],0x558e80,milkGlass)
 }
 // A blown rim and a thin ring of pale glass at the foot.
 turned(b,x,y,z,[[.041,.004],[.044,.006],[.043,.007]],0xc6d8c4);
 turned(b,x,y,z,[[.0204,.155],[.0214,.158],[.0208,.16],[.018,.161]],0x97bab4);
 spray(b,x,y,z)
}
export function breakfast(scene,diner,map,chinaMap,back,across){
 const b=new Batch(undefined,2.83);b.basis=diner;
 const x=-1.12,y=1.098,menu=lunch(map);
 const ware=counterwares(chinaMap);
 menu.ivory=ware.ivory;
 menu.plate=saucer(chinaMap,new T.Vector3(x+slice[0],y,slice[1]).applyMatrix4(diner));
 setting(b,ware,menu,sample('table'));
 coffeeService(b,x,y,ware,back,across);
 relish(b,x,y,ware);
 const dial=dinerClock(b,x+.868,y+1.126,ware);
 reserve(b,x-.487,y,-.21,ware);
 posy(b,x+vase[0],y,vase[1]);
 for(const [u,z,dir,lip,a]of meals){
  b.basis=diner.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x+u,y,z));
  cup(b,0,0,0,dir,lip,menu)
 }
 b.basis=diner;
 crumbPie(b,x+slice[0],y,slice[1],menu);check(b,x,y,0,menu);
 const booth=b.flush(scene,false);booth.name='Two coffees • the window table';
 booth.traverse(o=>{
  // The wet road already has a printed street elevation, including its
  // window. Never send the full dinner service through it a second time.
  if(o.isMesh){o.userData.dry=true;if(!o.material.transparent)o.layers.enable(7)}
 });
 const breathe=steam(scene,diner),centre=new T.Vector3(x,y,-.157).applyMatrix4(diner);
 return (eye,t,heals,reduce,age)=>{
  dial(age);
  const d=eye.distanceTo(centre);
  booth.visible=d<36;breathe(d,t,heals,reduce)
 }
}
