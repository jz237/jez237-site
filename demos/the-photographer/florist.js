import * as T from 'three';
import {Batch,paint,mat,basic} from './batch.js';
import {stem} from './carnations.js';
import {dish} from './porcelain.js';
import {random,line} from './grain.js';
const green=0x244438,wood=0x834628,wire=0x4b433b,brass=0xd1ac67;
const enamel=dish(1.08,.18);
const cone=new T.CylinderGeometry(1,1,1,22);
function metal(b,x,y,z,profile,c){
 const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),24);
 b.add(g,x,y,z,1,1,1,c,enamel)
}
function cart(b){
 for(const s of [-1,1]){
  // Wheels with two iron tires, metal axles and sixteen turned spokes.
  const z=s*.255,x=-.21;
  const ring=new T.TorusGeometry(.255,.017,6,36);
  b.add(ring,x,.272,z,1,1,1,wire);
  b.add(ring,x,.272,z,.92,.92,.8,0x875231);
  b.add(cone,x,.272,z,.052,.073,.052,0x744127,null,[Math.PI/2,0,0]);
  b.add(cone,x,.272,z+.04*s,.028,.017,.028,brass,enamel,[Math.PI/2,0,0]);
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8;
   b.rod([x,.272,z],[x+Math.cos(a)*.24,.272+Math.sin(a)*.24,z],.009,j%2?wood:green,null,6)
  }
  b.box(.47,.26,s*.165,.056,.52,.054,green);
  b.box(.48,.029,s*.165,.059,.058,.061,wire);
  b.box(0,.482,s*.194,1.16,.12,.067,wood);
 }
 b.rod([-.21,.272,-.27],[-.21,.272,.27],.029,wire);
 for(let j=0;j<8;j++)b.box((j-3.5)*.141,.546,0,.139,.034,.55,j%2?0x895735:0x76442b);
 for(const s of [-1,1]){
  b.box(0,.592,s*.274,1.13,.112,.039,green);
  b.box(.557*s,.592,0,.035,.112,.539,green);
  for(const y of [.548,.635])b.box(0,y,.297,1.124,.005,.006,brass);
  for(let j=0;j<3;j++)b.box(.441*s+j*.044*s,.595,.297,.022,.059,.006,0x946637)
 }
}
function bucket(b,x,y,z,h,tint){
 const r=.127;
 metal(b,x,y,z,[[.081,0],[.083,.021],[r,h],[r-.005,h],[.079,.021]],tint);
 b.add(cone,x,y+h-.043,z,.118,.006,.118,0x152a23);
 for(const a of [.022,.061,.91,.965]){
  const t=a*h,d=.082+.046*a;
  metal(b,x,y+t,z,[[d-.003,0],[d+.003,.002],[d+.003,.005],[d-.002,.007]],0xaba999)
 }
 const arcs=new T.TorusGeometry(.132,.0036,5,16,Math.PI);
 b.add(arcs,x,y+h*.88,z,1,1,1,wire,enamel,[1.97,0,0]);
 b.box(x,y+.127,z+.108,.093,.041,.006,green,null,[-.13,0,0])
}
function price(){
 return mat(paint(512,242,(g,w,h)=>{
  g.fillStyle='#f3dba4';g.fillRect(0,0,w,h);g.textAlign='center';
  g.strokeStyle='#9f3925';g.lineWidth=5;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#2d4132';g.font='83px Block';g.fillText('CARNATIONS',256,90,449);
  g.fillStyle='#9f3021';g.font='italic bold 91px Caslon';g.fillText('3 for 15¢',256,194,410);
  const r=random(67);
  for(let i=0;i<5021;i++)g.fillStyle=r()<.5?'#84583233':'#ffffdf3f',g.fillRect(r()*w,r()*h,3,2)
 }))
}
function flowers(b,x,y,z,k,r){
 const palette=[[0xed7689,0xdc5967,0xf0698a,0xf5a9a6],[0xfff5dc,0xffefd6,0xf6dccf,0xf7f6d4],
  [0xb21f38,0xe34845,0xe9744a,0x96252e]][k];
 const h=[.281,.348,.303][k];
 bucket(b,x,y,z,h,k===1?0x9da19e:0x787f79);
 for(let j=0;j<23;j++){
  const a=j*2.39996+2.17*k;
  const d=Math.sqrt((j+.3)/23),u=Math.sin(a)*d,v=Math.cos(a)*d;
  const rad=.036+r()*.018;
  const head=[x+u*.184,y+h+.212-.124*d*d+r()*.061,z+v*.175];
  const base=[x+u*.035,y+h-.077,z+v*.055];
  stem(b,base,head,rad,palette[j%4],a*.376,j<4?0:1+j%2)
 }
}
export function florist(street){
 const b=new Batch(dish(.055,.21),6.95),r=random(5514);
 b.basis=new T.Matrix4().makeRotationY(Math.PI/2+.017).setPosition(-10.52,.15,-56.82);
 cart(b);
 for(let k=0;k<3;k++)flowers(b,(k-1)*.343,.565,k===1?-.094:.065,k,r);
 b.box(-.106,.576,.317,.472,.211,.019,wood);
 b.plane(-.106,.576,.329,.459,.201,0xffffff,price());
 for(const x of [-.313,.103])b.add(cone,x,.648,.333,.009,.006,.009,brass,enamel,[Math.PI/2,0,0]);
 const g=b.flush(street,false);g.name='Bell • a morning cart of carnations';
 return (eye,field)=>{g.visible=Math.abs(eye.z+56.82)<Math.max(37,29/Math.tan(field*Math.PI/360))}
}
