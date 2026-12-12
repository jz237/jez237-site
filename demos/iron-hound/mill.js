// Details in local bone space. Each casting is shared, including the open
// sleeves: a view straight down the intake should see successive rows of teeth.
import * as T from 'three';
import {V,bitmap,pi,tau,sin,cos,sides,group,part,rod,box,panel,cyl,hoop,plate,
 Z,hex,tube,cone,ball,iron,pewter,steel,dark,black,brass,copper,chrome,hot,lamp} from './forge.js?v=4';

const collar=new T.LatheGeometry([[.96,-.5],[1,-.46],[1,.46],[.96,.5],[.84,.5],[.8,.46],[.8,-.46],[.84,-.5],[.96,-.5]].map(p=>new T.Vector2(...p)),52);
const fang=plate([[-.47,.44],[.11,.53],[.41,.32],[.34,.049],[.063,-.32],[-.26,-.55],[-.142,-.14],[-.207,.16]],.018);
export function throat(hub,rotors){
 part(hub,collar,iron,0,0,-.073,.279,.34,.279,Z);
 part(hub,collar,black,0,0,-.119,.232,.256,.232,Z);
 cyl(hub,0x090807,0,0,-.24,.196,.016,Z);
 for(let i=0;i<5;i++){
  const z=.04-i*.062;
  hoop(hub,i%2?dark:brass,0,0,z,.204-i*.006,null,1.42);
 }
 for(let j=0;j<2;j++){
  const rotor=rotors[j];
  const z=j?-.083:-.058;
  const n=j?19:25;
  for(let i=0;i<n;i++){
   const b=group(rotor,0,0,z);b.rotation.z=i*tau/n;
   part(b,fang,j?iron:steel,.003,j?.144:.168,-.016,j?.046:.039,j?.081:.083,.026,[j?-.43:.59,j?.17:-.11,j?-.41:.38]);
   cyl(b,brass,0,j?.16:.194,.004,.008,.018,Z,hex);
  }
 }
 // Recessed furnace behind the final stage, never a solid glowing disk.
 for(let j=0;j<14;j++){
  const g=group(hub);g.rotation.z=j*tau/14;
  box(g,0xffffff,0,.052,-.214,.004,.042,.009,null,hot);
  rod(g,black,[0,.023,-.207],[.016,.078,-.175],.008);
 }
 cyl(hub,black,0,0,-.211,.025,.031,Z);
}
const talon=new T.LatheGeometry([[.32,0],[.87,.09],[1,.24],[.81,.47],[.53,.69],[.29,.84],[.05,1]].map(p=>new T.Vector2(...p)),12);
const p=talon.attributes.position;
for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.89*sin(p.getY(i)*pi));
talon.computeVertexNormals();
export function toe(t,l,len){
 const anchor=group(t,-l-.021,-.008,0);
 const dir=V(-len+.021,-.108,0);
 anchor.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());
 part(anchor,talon,pewter,0,0,0,.057,dir.length(),.047);
 for(const u of [.03,.21])cyl(anchor,u>.1?steel:black,0,u*dir.length(),0,.059,.018,null,hex);
 panel(t,brass,-.126,.091,0,.102,.014,.054,[0,0,.35]);
 for(const j of sides){
  cyl(t,black,-l*.775,-.028,j*.077,.025,.018,Z);
  cyl(t,chrome,-l*.775,-.028,j*.089,.017,.009,Z,hex);
  box(t,black,-l*.775,-.028,j*.094,.018,.004,.002,[0,0,.56]);
  rod(t,iron,[-l*.14,.041,j*.071],[-l*.82,-.064,j*.071],.013,hex);
 }
}
export function iris(eye,pupil,s){
 // The aperture moves behind a slotted, weatherproof cage.
 for(const i of sides){
  panel(eye,pewter,0,i*.042,s*.077,.331,.011,.024);
  cyl(eye,dark,i*.175,0,s*.069,.039,.035,Z,hex);
  cyl(eye,chrome,i*.175,0,s*.089,.023,.013,Z,hex);
  cyl(eye,black,i*.175,0,s*.096,.01,.003,Z,hex);
 }
 for(let i=-3;i<=3;i++)box(eye,black,i*.046,0,s*.082,.007,.075,.008,[0,0,-.12]);
 part(pupil,ball,0xffffff,0,0,s*.083,.037,.022,.014,null,hot);
 cyl(pupil,0xffffff,0,0,s*.099,.016,.009,Z,tube,lamp);
 hoop(pupil,brass,0,0,s*.096,.024);
}
export function races(g,x,y,z,r,s){
 if(r<.19)return;
 const axle=group(g,x,y,z+s*r*.71);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  box(axle,i%3?iron:brass,.445*r*cos(a),.445*r*sin(a),0,.106*r,.061*r,.03,[0,0,a]);
 }
 hoop(axle,black,0,0,0,r*.51,null,.5);
 part(axle,collar,pewter,0,0,s*.001,r*.314,.034,r*.314,Z);
 cyl(axle,black,0,0,s*.009,r*.191,.024,Z,hex);
 cyl(axle,copper,0,0,s*.026,r*.124,.017,Z,hex);
 box(axle,black,0,0,s*.036,r*.136,.009,.004,[0,0,.41]);
}
const enamel=bitmap(512,c=>{
 c.fillStyle='#c7af86';c.beginPath();c.arc(256,256,226,0,tau);c.fill();
 c.strokeStyle='#66442c';c.lineWidth=5;c.beginPath();c.arc(256,256,193,0,tau);c.stroke();
 c.fillStyle='#392e25';c.font='bold 38px monospace';c.textAlign='center';
 for(let i=0;i<=8;i++){
  const a=(i-4)*.561;
  c.fillText(String(i*5),256+145*sin(a),269-145*cos(a));
 }
 c.fillText('MPa',256,346);c.font='bold 22px monospace';c.fillText('IH • 037',256,378);
 c.strokeStyle='#91351f';c.lineWidth=11;c.beginPath();c.arc(256,256,187,-.13,.68);c.stroke();
});
enamel.colorSpace=T.SRGBColorSpace;
const face=new T.MeshStandardMaterial({map:enamel,alphaTest:.5,metalness:.17,roughness:.55});
const dial=new T.PlaneGeometry();
export function manifolds(body,s){
 const spine=group(body,.044,2.122,s*.632);spine.userData.zone=3;
 // Branch pipes, swaged compression nuts and a Bourdon gauge.
 for(let i=0;i<3;i++){
  const y=-.084+i*.048;
  rod(spine,i===1?brass:copper,[-.438,y,0],[.384,y,0],.014);
  for(const d of sides){
   const x=d>0?.384:-.438;
   rod(spine,steel,[x-.037,y,0],[x+.037,y,0],.026,hex);
   rod(spine,dark,[x,y,0],[x+d*.118,y+.089,-s*.176],.021);
  }
 }
 for(const x of [-.26,.23]){
  panel(spine,iron,x,-.037,0,.047,.233,.062);
  for(const y of [-.116,.051])cyl(spine,chrome,x,y,s*.035,.015,.018,Z,hex);
 }
 const g=group(spine,-.045,.041,s*.049);
 cyl(g,black,0,0,0,.118,.077,Z);
 hoop(g,brass,0,0,s*.043,.101);
 cyl(g,0xe7d3a2,0,0,s*.04,.093,.011,Z);
 part(g,dial,0xffffff,0,0,s*.046,.132,.132,1,[0,s<0?pi:0,0],face);
 for(let i=-12;i<=12;i++){
  const a=i*.187;
  box(g,i>8?0xb83915:black,.076*sin(a),.076*cos(a),s*.047,.005,i%3?.011:.025,.003,[0,0,-a]);
 }
 const hand=group(g,0,0,s*.052);
 box(hand,0xad2308,0,.029,0,.008,.086,.004);
 cyl(g,black,0,0,s*.054,.017,.014,Z);
 cyl(g,pewter,0,0,s*.066,.009,.012,Z,hex);
 return a=>hand.rotation.z=s*(1.64-a.heat*3.86+.055*sin(19*a.shaft)+.88*a.vent);
}

// Split brow housings bolted over the long snout; secured with a seam strip,
// safety wire and vented inset flanges. Keep the gap above the optical bank.
export function visor(g,s){
 const lid=group(g,-.56,.263,s*.139);
 lid.rotation.set(s*-.51,-s*.26,.36);
 panel(lid,black,-.034,.055,0,.508,.019,.138);
 for(let j=-4;j<=4;j++){
  panel(lid,j===4?brass:iron,-.029+j*.053,.069,0,.024,.021,.119,[0,0,-.44]);
 }
 for(let d of sides){
  rod(lid,pewter,[-.31,.054,d*.087],[.247,.054,d*.087],.012,hex);
  for(let j=0;j<3;j++){
   const x=-.315+j*.291;
   cyl(lid,black,x,.057,d*.081,.025,.017,null,hex);
   cyl(lid,steel,x,.068,d*.081,.016,.014,null,hex);
   cyl(lid,black,x,.076,d*.081,.008,.003,null,hex);
  }
 }
 const ridge=group(g,-.29,.358,s*.082);ridge.rotation.set(0,-s*.14,.266);
 panel(ridge,dark,.017,.006,0,.477,.023,.103);
 panel(ridge,steel,.019,.021,0,.421,.013,.066);
 for(let j=-2;j<=2;j++){
  cyl(ridge,iron,.093*j,.033,0,.019,.014,null,hex);
  box(ridge,black,.093*j,.041,0,.022,.003,.006,[0,.57,0]);
 }
}
export function mandible(jaw,s){
 const plate=group(jaw,-.512,-.207,s*.074);plate.rotation.z=.27;
 panel(plate,black,0,0,0,.58,.115,.039);
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.066;
  panel(plate,steel,x,-.003,.022*s,.032,.112,.034,[0,0,-.37]);
 }
 for(let d of sides){
  rod(plate,iron,[-.34,d*.063,0],[.327,d*.063,0],.017,hex);
  cyl(plate,pewter,d*.269,.002,s*.044,.033,.027,Z,hex);
  cyl(plate,black,d*.269,.002,s*.06,.017,.005,Z,hex);
 }
 for(let j=0;j<4;j++){
  cyl(jaw,j===1?brass:dark,-1.06-j*.043,-.341,s*(-.04-.017*j),.062,.017,[0,-s*.383,pi/2],tube);
 }
}
