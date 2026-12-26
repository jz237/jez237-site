// The sun in three pieces of metal. A reflection only plays once
// when the walker can see the surface; never shine through a passer-by.
import * as T from 'three';
import {paint} from './batch.js';
import {smooth} from './grain.js';

function dazzle(){
 return paint(256,256,g=>{
  g.translate(128,128);
  function spill(x,y,a,t) {
   g.save();g.rotate(t);g.scale(x,y);
   const tint=g.createRadialGradient(0,0,0,0,0,1);
   for(const [u,c]of [[0,1],[.042,.824],[.12,.477],[.28,.254],[.52,.121],[1,0]]){
    tint.addColorStop(u,'rgba(255,'+Math.floor(253-u*48)+','+Math.floor(232-u*111)+','+a*c+')')
   }
   g.fillStyle=tint;g.fillRect(-1,-1,2,2);g.restore()
  }
  spill(125,125,.594,0);spill(32,32,1,0);
  for(let i=0;i<3;i++)spill(i?81:125,4.55,i?.571:.908,i*Math.PI/3-.12);
  spill(10,10,.938,0)
 })
}

export function inPassing(scene,reduce){
 if(reduce)return ()=>{};
 const map=dazzle(),root=new T.Group(),pos=new T.Vector3();
 root.name='One glance of light';scene.add(root);
 function on(x,y,z,d,t,peak){
  const m=new T.MeshBasicMaterial({map,transparent:true,fog:false,opacity:0,
   depthWrite:false,blending:T.AdditiveBlending});
  const mark=new T.Mesh(new T.PlaneGeometry(d,d),m);
  root.add(mark);mark.renderOrder=6;
  mark.position.set(x,y,z);mark.visible=false;
  return {mark,t,peak,at:-1}
 }
 // Wing mirror on S7-310, the silver bowl of the flash gun, the
 // scuffed rim of the cap by the gutter.
 const mirror=on(-4.244,1.208,-7.479,1.576,1.571,1.17);
 const bowl=on(-11.554,1.77,-6.027,1.636,.979,1.25);
 const edge=on(-6.604,.1766,-6.814,.297,.693,1.143);
 let now=0;
 function strike(o,here,cam,lag){
  const {mark,t,peak}=o;
  mark.visible=false;
  if(!here||o.at>=0&&now>o.at+t)return;
  pos.copy(mark.position).project(cam);
  if(Math.abs(pos.x)>.966||Math.abs(pos.y)>.883||pos.z>1||pos.z<0)return;
  if(o.at<0)o.at=now+lag;
  const u=(now-o.at)/t;
  if(u<=0)return;
  const a=smooth(0,.465,u)*(1-smooth(.479,1,u));
  mark.material.opacity=peak*a*(.806+.194*Math.cos(6.94*(u-.46)));
  mark.scale.setScalar(.462+.538*a);
  mark.quaternion.copy(cam.quaternion);
  mark.rotateZ(.126*(u-.4));mark.visible=a>.002
 }
 return (cam,s)=>{
  root.visible=false;
  if(!cam||s.phase!=='walk'||s.found?.size!==0||s.seenEnd||s.zoom>3)return;
  const eye=cam.position;
  if(eye.z< -5.37||eye.z>7||eye.x>3.12||eye.x< -9.41)return;
  root.visible=true;now=s.time;
  strike(mirror,s.clock>=1.128&&eye.z>.58&&eye.x> -1.48,cam,0);
  strike(bowl,eye.z> -3.41&&(s.clock>.847||eye.x<-.47),cam,.067);
  if(edge.at<0&&eye.distanceToSquared(edge.mark.position)>27.67)return;
  strike(edge,eye.distanceToSquared(edge.mark.position)>5.28,cam,.014)
 }
}
