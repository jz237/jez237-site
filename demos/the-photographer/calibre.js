import * as T from 'three';
import {basic,label} from './batch.js';
import {line,random} from './grain.js';

const {sin,cos,PI}=Math,tau=2*PI;
function diagram(){
 return basic(label('watch',624,724,(g,w,h)=>{
  const r=random(618),ink='#44392d',faded='#776347',rust='#862f1d';
  const tone=g.createLinearGradient(0,0,w,h*.55);
  for(const [a,c]of [[0,'#b99b71'],[.074,'#e6cea2'],[.61,'#f4e0b9'],[1,'#d6b887']])tone.addColorStop(a,c);
  g.fillStyle=tone;g.fillRect(0,0,w,h);
  for(const n of [13,19]){
   g.strokeStyle=ink;g.lineWidth=n===13?2.5:1;
   g.strokeRect(n,n,w-2*n,h-2*n)
  }
  for(let i=33;i<w-19;i+=16)line(g,'#a579523a',i,20,i,h-20);
  for(let i=32;i<h-19;i+=16)line(g,'#a579523a',20,i,w-20,i);
  function ring(x,y,r,color=ink,width=1.6){
   g.beginPath();g.lineWidth=width;g.strokeStyle=color;g.arc(x,y,r,0,tau);g.stroke()
  }
  function wheel(x,y,count,hubs,j=6){
   const r=count*1.59;
   ring(x,y,r,ink,1);ring(x,y,r-8,ink,2);
   g.save();g.translate(x,y);
   for(let i=0;i<count;i++){
    line(g,ink,0,r-2,0,r+4.3,3.6);g.rotate(tau/count)
   }
   for(let i=0;i<j;i++){
    for(const s of [-3,3])line(g,ink,s,hubs-1,s,r-8);
    g.rotate(tau/j)
   }
   ring(0,0,hubs,ink,1.5);ring(0,0,hubs-4,faded);
   line(g,rust,-r-9,0,r+9,0,.8);line(g,rust,0,-r-9,0,r+9,.8);
   ring(0,0,3,ink,3);g.restore()
  }
  g.fillStyle=ink;g.textAlign='center';g.font='38px Caslon,serif';
  g.fillText('MARKET   •   JEWELERS',312,68,529);
  g.font='21px Block,Arial,sans-serif';g.fillText('PLATE    IV.            CENTRE   &   TRAIN   WHEELS',312,99);
  line(g,ink,19,114,w-19,114,2.4);
  g.beginPath();g.moveTo(185,312);g.arc(296,346,183,-2.01,.57);g.strokeStyle=faded;g.stroke();
  ring(296,346,173,ink,3);ring(296,346,168);
  ring(296,346,159,faded,1);
  wheel(296,346,43,19);wheel(209,287,23,12,5);wheel(375,287,19,13,5);wheel(242,444,27,14);
  wheel(384,407,24,13,5);
  g.font='22px Caslon,serif';
  for(const [x,y,u,v,j] of [[296,346,67,433,1],[209,287,72,202,2],[375,287,560,206,3],[242,444,87,523,4],[384,407,551,488,5]]){
   line(g,faded,x,y,u,v,1.3);ring(u,v,16);
   g.fillStyle='#f0d5ac';g.beginPath();g.arc(u,v,14.5,0,tau);g.fill();
   g.fillStyle=ink;g.fillText(j,u,v+7)
  }
  line(g,ink,19,572,w-19,572,2);line(g,ink,19,629,w-19,629,2);
  line(g,ink,432,572,432,h-19,2);
  g.font='20px Block,Arial,sans-serif';
  g.fillText('CLEANING   AND   ADJUSTMENT',213,608);
  g.fillStyle=rust;g.fillText('18  JUN  1946',518,608);
  g.font='50px Hand,cursive';g.fillStyle='#343957';g.fillText('Check the balance',202,684,321);
  g.fillText('17 j.',520,686);
  for(let j=0;j<16397;j++){
   g.fillStyle=j%2?'#71431b20':'#ffffeb55';
   g.fillRect(r()*w,r()*h,2.7*r(),1.6*r())
  }
 }))
}
const gilt=0xcb8c2b,lite=0xf5c45d,steel=0x879299,iron=0x253142;
const flat=[-PI/2,0,0],table=new T.CylinderGeometry(1,1,1,36);
function rim(b,x,y,z,r,d,c,m){
 b.add(new T.TorusGeometry(r,d,5,41),x,y,z,1,1,1,c,m,flat)
}
function disk(b,x,y,z,r,t,c,m){b.add(table,x,y,z,r,t,r,c,m)}
function screw(b,x,y,z,r,{gold},a){
 disk(b,x,y,z,r,.0012,iron,gold);
 disk(b,x,y+.00077,z,r*.947,.00054,steel,gold);
 b.box(x,y+.001066,z,r*1.87,.00008,.00046,0x121e2c,null,[0,a,0])
}

// Two faces and two returning edges per tooth. The pitched tips
// catch a separate line of window light when the eye moves across.
function wheel(b,x,y,z,n,spokes,metal,h,phase=0,step=.00051){
 const r=n*step,k=n*4,t=.00068,rad=r*.768;
 const v=[],uv=[],index=[];
 for(let i=0;i<k;i++){
  const a=phase+i*tau/k,tip=i%4<2;
  const len=r+step*(tip?.95:-1.1);
  for(const [d,rise]of [[rad,0],[rad,t],[len,t],[len,0]]){
   v.push(d*sin(a),rise,d*cos(a));uv.push(0,0)
  }
  for(let edge=0;edge<4;edge++){
   const a=i*4+edge,c=i*4+(edge+1)%4;
   const d=(a+4)%(k*4),f=(c+4)%(k*4);
   index.push(a,c,d,d,c,f)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
 b.add(g,x,y,z,1,1,1,metal,h.gold);
 for(let j=0;j<spokes;j++){
  const a=phase+j*tau/spokes,e=rad*.543;
  b.box(x+e*sin(a),y+t*.47,z+e*cos(a),.00112,t,e*2,metal,h.gold,[0,a,0])
 }
 disk(b,x,y+t*.5,z,Math.min(.00364,r*.311),t*1.41,metal,h.gold);
 disk(b,x,y+t,z,.00152,.0011,iron,h.gold);
 disk(b,x,y+t+.00065,z,.00085,.00051,0xa3202b)
}
function movement(b,x,y,z,h){
 const {gold,shadow}=h;
 shadow(b,x,y,z,.118,.113);
 disk(b,x,y+.0039,z,.043,.007,0x4b4e54,gold);
 disk(b,x,y+.0072,z,.042,.0012,0x403825);
 rim(b,x,y+.0081,z,.041,.00153,gilt,gold);
 rim(b,x,y+.0082,z,.038,.0011,steel,gold);
 const base=y+.009;
 // Main barrel and the centre wheel; the winding pinion sits over
 // the ratchet. The spacings are in millimetres, not texture space.
 disk(b,x-.0147,base,z-.008,.0156,.00124,0x71604d,gold);
 rim(b,x-.0147,base+.00063,z-.008,.012,.00107,gilt,gold);
 wheel(b,x-.0147,base+.0011,z-.008,31,7,lite,h);
 wheel(b,x+.0096,base+.0011,z-.0154,19,5,gilt,h,.19);
 wheel(b,x+.0233,base+.0011,z-.0039,16,5,steel,h,.38);
 wheel(b,x+.0024,base+.0011,z+.0085,15,4,steel,h,.183);
 wheel(b,x+.0151,base+.002,z+.0162,23,5,lite,h,.182);
 const disc=x-.015,cz=z+.018;
 rim(b,disc,base+.0016,cz,.0122,.00111,0xda9e47,gold);
 const spine=[];
 for(let j=0;j<=78;j++){
  const a=8*PI*j/78,r=.0012+.00916*j/78;
  spine.push(new T.Vector3(r*sin(a),0,r*cos(a)))
 }
 b.add(new T.TubeGeometry(new T.CatmullRomCurve3(spine),126,.000278,4,false),disc,base+.002,cz,1,1,1,0x253749,gold);
 for(let j=0;j<3;j++){
  let a=2*PI*j/3+.14;
  b.box(disc+.006*sin(a),base+.0025,cz+.006*cos(a),.00091,.00077,.012,gilt,gold,[0,a,0])
 }
 disk(b,disc,base+.002,cz,.00187,.003,0x8d261e,gold);
 for(const [dx,dz,q,qz] of [[-.029,-.021,-.0147,-.008],[.027,-.023,.0096,-.0154],[-.033,.011,-.015,.018]]){
  const len=Math.hypot(dx-q,dz-qz),a=Math.atan2(dx-q,dz-qz);
  disk(b,x+dx,base+.002,z+dz,.00455,.004,0xc99244,gold);
  b.box(x+(dx+q)/2,base+.005,z+(dz+qz)/2,.0069,.0022,len,0xd3a257,gold,[0,a,0]);
  disk(b,x+dx,base+.005,z+dz,.00474,.0022,0xc19d6a,gold);
  disk(b,x+q,base+.005,z+qz,.00364,.0022,0xc19d6a,gold);
  screw(b,x+dx,base+.006,z+dz,.00272,h,a);
  disk(b,x+q,base+.0062,z+qz,.0021,.00082,iron,gold);
  disk(b,x+q,base+.0067,z+qz,.00169,.00057,0xb91430)
 }
}
function driver(b,x,y,z,{gold,shadow}){
 shadow(b,x,y,z,.027,.178);
 const rod=(s,e,r,c)=>b.rod([x,y+.0066,z+s],[x,y+.0066,z+e],r,c,gold,10);
 rod(-.073,-.067,.00791,steel);
 rod(-.068,-.011,.00545,0x53321e);
 for(const s of [-.068,-.065,-.025,-.021,-.017,-.012])rod(s,s+.00244,.00666,gilt);
 for(let j=1;j<14;j++)rod(-.063+j*.00276,-.0621+j*.00276,.00581,0x95643e);
 rod(-.011,.013,.0034,steel);rod(.013,.057,.00178,iron);
 b.box(x,y+.0066,z+.061,.00295,.001,.009,0xd3c7ab,gold)
}
function tweezers(b,x,y,z,h){
 h.shadow(b,x,y,z,.037,.154);
 for(const side of [-1,1]){
  const points=[[0,.062,.0021],[.00124,.035,.0041],[.0057,-.02,.0037],[.00557,-.031,.00262],[.00327,-.049,.00054],[.00302,-.061,.00023]];
  for(let j=0;j<points.length-1;j++){
   const [a,w,r]=points[j],[d,v,t]=points[j+1];
   const t0=(a+d)*.5;
   b.add(new T.CylinderGeometry(t,r,Math.hypot(w-v,d-a)+.00022,8),
    x+t0*side,y+.004,z+(v+w)/2,.38,1,1,0xb5ae95,h.gold,
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3((d-a)*side,0,v-w).normalize()))
  }
 }
}
export function calibre(b,x,y,z,h){
 const {grain,gold,shadow}=h,old=b.basis;
 shadow(b,x,y,z,.515,.343);
 b.basis=old.clone().multiply(new T.Matrix4().makeRotationY(-.048).setPosition(x,y,z));
 b.box(0,.0061,0,.367,.012,.251,0x663b24,grain);
 b.box(0,.0083,0,.369,.0017,.253,0x916138,gold);
 b.box(0,.012,0,.354,.003,.236,0x293b34);
 for(const s of [-1,1])for(const q of [-1,1]){
  screw(b,.171*s,.0132,.111*q,.00323,h,s*q*.647)
 }
 const board=b.basis;
 const pose=(a,u,v)=>board.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(u,0,v));
 b.basis=pose(-.117,-.078,-.003);
 shadow(b,.004,.0135,.002,.242,.262);
 b.box(0,.0147,0,.154,.00232,.179,0xb4a179);
 b.plane(0,.01595,0,.154,.179,0xf6ecdf,diagram(),flat);
 b.basis=board;
 movement(b,.057,.01367,-.023,h);
 b.basis=pose(.043,.147,-.009);tweezers(b,0,.014,0,h);
 b.basis=pose(-.077,.117,-.011);driver(b,0,.014,0,h);
 b.basis=board;
 for(const [u,v,n] of [[.016,.064,31],[.06,.058,24],[.094,.084,17],[.079,-.086,14]]){
  shadow(b,u,.01354,v,n*.00182,n*.00182);
  wheel(b,u,.0141,v,n,5,n%2?steel:lite,h,n*.762,.000624)
 }
 b.basis=old
}
