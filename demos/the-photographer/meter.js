import * as T from 'three';
import {basic,label} from './batch.js';
import {random} from './grain.js';
const {cos,sin,PI}=Math;
const gold=0xb38c50,chine=0xe3d3ac,gunmetal=0x282622;

function shell(b,x,y,w,h,back,front,r,tint,polish){
 const ring=(z,radius,gain)=>{
  const path=[];
  for(let j=0;j<4;j++){
   const a=w*.5-r,h1=h*.5-r;
   for(let k=0;k<5;k++){
    const t=PI*(j+k*.25)/2;
    path.push([x+(j===0||j===3?a:-a)+cos(t)*radius,
      y+(j<2?h1:-h1)+sin(t)*radius,z,gain])
   }
  }
  return path
 };
 const rows=[ring(back,r*.582,.422),ring(back-r*.4,r,.64),
  ring(front+r*.451,r,.88),ring(front+.0012,r*.84,1),ring(front,r*.65,.85)];
 b.surface(rows,tint,polish,true,0,[[0,4,5,9,10,14,15,19],[0,2,4]]);
 b.face(rows.at(-1),tint,polish);
 b.face(rows[0].slice().reverse(),tint,polish)
}
function fastener(b,x,y,z,r,s=1){
 b.turn('z',x,y,z,[[.002,r],[0,r],[-.001,r*.76]],chine,.69,11);
 b.rod([x-r*.51,y-r*.30*s,z-.001],[x+r*.51,y+r*.30*s,z-.001],r*.11,gunmetal,.08,4)
}
export function receiver(b){
 const milk=0xd8c39a,bakelite=0x4f3422;
 shell(b,0,1.099,.317,.063,.584,.469,.009,bakelite,.132);
 b.box(0,1.099,.462,.223,.045,.005,gold,.74);
 b.box(0,1.062,.454,.188,.022,.021,0x282321,.196);
 for(let i=-2;i<=2;i++){
  const z=.437+(i===-1?.006:0);
  shell(b,i*.035,1.065,.031,.013,.464,z,.0024,milk,.368);
  b.box(i*.035,1.066,z-.00041,.019,.00078,.00046,0x6a4321,.36)
 }
 for(const x of [-.132,.132]){
  b.turn('z',x,1.099,.453,[[.018,.019],[.012,.02],[.01,.018]],gold,.721,18);
  b.turn('z',x,1.099,.453,[[.011,.012],[.008,.017],[.005,.018],[-.006,.018],
   [-.009,.016],[-.01,.013],[-.011,.0001]],milk,.426,18);
  for(let j=0;j<22;j++){
   const a=2*PI*j/22,u=x+.0179*cos(a),y=1.099+.0179*sin(a);
   b.rod([u,y,.446],[u,y,.457],.00063,0xbda778,.21,4)
  }
  fastener(b,x,1.099,.441,.0031)
 }
}
export function farebox(b){
 const casing=0x17211e;
 b.box(-.104,1.154,.541,.112,.092,.044,0x4d4231);
 shell(b,-.108,1.205,.239,.081,.566,.455,.013,casing,.178);
 shell(b,-.108,1.204,.243,.081,.548,.539,.011,0x414233,.543);
 shell(b,-.108,1.206,.228,.064,.461,.451,.006,gold,.76);
 shell(b,-.108,1.206,.214,.051,.453,.4487,.0028,0x372c20,.353);
 for(const s of [-1,1]){
  const x=-.108+s*.1061;
  for(const d of [-1,1])fastener(b,x,1.206+d*.024,.4498,.00261,s*d);
  b.box(-.108,1.206+s*.024,.4473,.205,.00165,.0028,0xc99c5a,.735)
 }
 for(const x of [-.081,-.116,-.152,-.187])
  b.rod([x,1.186,.4467],[x,1.227,.4467],.00112,gold,.581);
 b.box(-.11,1.169,.486,.207,.006,.084,0x75604e,.791);
 b.turn('x',-.228,1.205,.494,[[.007,.02],[.001,.02],[-.002,.021],
  [-.003,.017],[-.012,.014],[-.016,.015]],gold,.612,20);
 b.turn('x',-.242,1.205,.494,[[.001,.014],[-.011,.016],
  [-.017,.014],[-.018,.001]],0x363833,.676,18);
 const scarlet=0x8d1812;
 b.rod([-.246,1.207,.494],[-.246,1.129,.484],.012,scarlet,.233,13,.008,true);
 for(const u of [-.246,-.28]){
  b.turn('x',u,1.129,.484,[[.006,.006],[.004,.011],[-.006,.01],[-.007,.0001]],
   gold,.527,16)
 }
 b.turn('x',-.249,1.129,.484,[[0,.009],[-.009,.012],[-.016,.011],
    [-.024,.012],[-.029,.009]],scarlet,.294,16);
 for(let i=-4;i<=4;i++)b.box(-.108+.021*i,1.206,.567,.01,.044,.004,0x2a2927,.14)
}

function instruments(){
 return label('car',896,448,g=>{
  g.textAlign='center';g.fillStyle='#181713';g.fillRect(0,0,896,448);
  const fill=(ink,txt,x,y,w,size,bold=true)=>{
   g.fillStyle=ink;g.font=(bold?'bold ':'')+size+'px Georgia, serif';
   g.fillText(txt,x,y,w)
  };
  const shade=(x,y,w,h,stops)=>{
   const stripe=g.createLinearGradient(0,y,0,y+h);
   for(const [stop,c] of stops)stripe.addColorStop(stop,c);
   g.fillStyle=stripe;g.fillRect(x,y,w,h)
  };
  shade(8,10,298,165,[[0,'#55180c'],[.68,'#97391e'],[1,'#752514']]);
  g.strokeStyle='#b87b41';g.lineWidth=4;g.strokeRect(16,18,282,149);
  fill('#ffe9b6','FARE',157,116,216,74);
  for(const [j,n] of [...'025'].entries()){
   const x=321+157*j;
   shade(x,9,147,167,[[0,'#110f0c'],[.333,'#292524'],[.683,'#342b28'],[1,'#160f0a']]);
   fill('#ffedce',n,x+73,137,117,141,false);
   shade(x,9,147,167,[[0,'#0c0403da'],[.27,'#0c040300'],[.68,'#ffe1ad12'],[1,'#000105c1']])
  }
  fill('#edd09c','¢',840,122,88,92,false);
  fill('#d1ab76','CITY CAB     •     METER   205',448,212,587,27);
  shade(3,236,890,204,[[0,'#614529'],[.05,'#987044'],[.25,'#d9b574'],[.71,'#ffdf9c'],[1,'#bc9252']]);
  g.strokeStyle='#704f2e';g.lineWidth=5;g.strokeRect(17,249,862,174);
  for(let j=0;j<=35;j++){
   if(j%5===0)fill('#372313',['55','60','70','80','100','120','140','160'][j/5],72+j*21.4,322,98,48);
   g.fillStyle='#49301f';g.fillRect(71+21.4*j,338,j%5===0?6:4,j%5===0?34:17)
  }
  fill('#704827','B R O A D C A S T     •     K C    ×    1 0',448,405,635,23);
  g.fillStyle='#a70e07';g.fillRect(362,246,7,184);
  const r=random(244);
  for(let i=0;i<38610;i++){
   g.fillStyle=i%2?'#ffedd824':'#623c221f';
   g.fillRect(r()*896,r()*448,.285+r()*2,.71+r())
  }
 })
}
export function luminous(b,fade){
 const mat=fade(basic(instruments()));
 b.plane(-.108,1.206,.44745,.204,.043,0x120d0a,null,[0,PI,0]);
 const range=(x,y,w,h)=>[x/896,1-(y+h)/448,w/896,h/448];
 const plate=(a,w,region)=>b.plane(a,1.206,.4466,w,.041,0xeddfc6,mat,[0,PI,0],region);
 plate(-.046,.066,range(7,8,302,170));
 plate(-.197,.018,range(794,8,96,170));
 for(let i=0;i<3;i++){
  const roll=new T.PlaneGeometry(.034,.041,1,12);
  const p=roll.attributes.position;
  for(let j=0;j<p.count;j++){
   const h=p.getY(j);
   p.setZ(j,.0032*(1-(h/.0205)**2))
  }
  b.add(roll,-.0988-.0353*i,1.206,.447,1,1,1,0xffefd6,mat,[0,PI,0],range(321+157*i,8,147,169))
 }
 const face=(x,y,z,w,h,t)=>b.plane(x,y,z,w,h,0xf6e0bf,mat,[0,PI,0],t);
 face(-.108,1.178,.4493,.132,.008,range(118,182,660,39));
 face(0,1.099,.4584,.208,.038,range(2,236,892,207))
}
