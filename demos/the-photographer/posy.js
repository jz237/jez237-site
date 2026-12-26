import * as T from 'three';
import {paint,basic,vec} from './batch.js';
import {grid} from './focal.js';
import {random} from './grain.js';
const {sin,cos,PI}=Math;
const silk=0xb42f35;
export function pleat(a,v){
 return 1+.047*cos(13*a+v*.91)+.023*sin(9*a)
}
const wrap=(a,v,h=0)=>{
 const r=(.026+.06*v)*pleat(a,v)+h;
 return vec(-.278+.021*v+sin(a)*r,.9835+.175*v,-.636+.017*v+cos(a)*r)
};
function sweep(b,points,radii,c,n=6,steps=10){
 const curve=new T.CatmullRomCurve3(points);
 const g=new T.TubeGeometry(curve,steps,.001,n);
 const {position,normal}=g.attributes;
 for(let j=0;j<=steps;j++){
  const x=j/steps*(radii.length-1),k=Math.min(x|0,radii.length-2);
  const rad=.001*(radii[k]+(x-k)*(radii[k+1]-radii[k])-1);
  for(let i=0;i<=n;i++){
   const m=j*(n+1)+i;
   const v=vec().fromBufferAttribute(position,m).addScaledVector(vec().fromBufferAttribute(normal,m),rad);
   position.setXYZ(m,...v.toArray())
  }
 }
 const trace=[];grid(trace,0,n,steps,4,Math.ceil(steps/2),true);
 g.userData.pencil=trace;g.computeVertexNormals();
 b.add(g,0,0,0,1,1,1,c)
}
function visitingCard(){
 return paint(520,293,g=>{
  g.fillStyle='#f5e3be';g.fillRect(0,0,520,293);
  const r=random(1496);
  for(let j=0;j<24093;j++){
   g.fillStyle=r()<.5?'#63302613':'#fff9ec57';
   g.fillRect(r()*520,r()*293,.3+r()*2,.18+r()*1.61)
  }
  g.strokeStyle='#965440';g.lineWidth=4;g.strokeRect(10,10,500,273);
  g.lineWidth=1.4;g.strokeRect(17,17,486,259);
  g.textAlign='center';g.fillStyle='#723123';g.font='32px Block, sans-serif';
  g.fillText('M A R K E T   •   F L O R I S T',260,60,405);
  g.save();g.translate(254,145);g.rotate(-.041);
  g.font='italic 89px Georgia,serif';g.fillStyle='#293239';
  g.fillText('For Rose',0,11,421);
  g.restore();
  g.font='italic 40px Georgia,serif';g.fillText('City Hall  ·  Nine o’clock',260,220,445);
  g.fillStyle='#713d26';g.beginPath();g.arc(260,262,13,0,PI*2);g.fill()
 })
}
export function trim(b,face){
 // Use the identical 39 paper creases, not a circle passing under half of them.
 const ribbon=new T.CylinderGeometry(1,1,1,39,4,true);
 const p=ribbon.attributes.position;
 for(let i=0;i<p.count;i++){
  const a=i%40*PI*2/39,j=i/40|0;
  const h=.479+.008*sin(4*a)+(2-j)*.014;
  p.setXYZ(i,...wrap(a,h,.0009+.00039*sin(j*PI/4)).toArray())
 }
 ribbon.computeVertexNormals();b.add(ribbon,0,0,0,1,1,1,silk);
 const q=new T.Quaternion().setFromEuler(new T.Euler(.132,-1.403,-.137,'YXZ'));
 const tag=vec(-.346,1.111,-.612);
 const local=(x,y,z)=>vec(x,y,z).applyQuaternion(q).add(tag);
 const card=new T.PlaneGeometry(.083,.0468,5,4),v=card.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i);
  v.setZ(i,1.37*x*x);
  if(Math.abs(x)>.04&&Math.abs(v.getY(i))>.02)v.setX(i,x*.975)
 }
 card.computeVertexNormals();
 b.add(card,...tag.toArray(),1,1,1,0xfff3e6,face(basic(visitingCard(),{side:T.DoubleSide})),q);
 const hole=local(0,-.0184,.00031),knot=wrap(-1.217,.481,.006);
 b.add(new T.TorusGeometry(.00216,.000535,5,13),...hole.toArray(),1,1,1,0xb77b33,null,q);
 for(const s of [-1,1]){
  const pt=(z,y,x)=>knot.clone().add(vec(x,y,z*s));
  sweep(b,[hole,pt(.003,.012,-.016),pt(.002,.005,-.009),knot],[.7,.51,.65],0x9e2923,5,6);
  sweep(b,[knot,pt(.012,.006,-.008),pt(.021,.004,-.006),
   pt(.019,-.001,-.004),pt(.012,-.001,-.006),knot],[1.2,1.7,1.25,1.57],silk);
  sweep(b,[knot,pt(.009,-.004,-.002),pt(.011,-.02,-.004),pt(.021,-.035,.003)],
   [1.9,1.7,1.51,1.83],0xc03431)
 }
}

export function gloves(b,coat){
 const cream=0xf4e6cd,crease=0xcaae92,thread=0xfff3ef;
 for(const s of [-1,1]){
  const y=s<0?1.012:1.037;
  const elbow=[-.29+s*.17,.962,-.715+s*.038];
  const cuff=vec(-.277+s*.101,y-.014,-.659);
  coat(s,cuff,elbow);
  const heel=vec(-.273+s*.079,y-.009,-.641);
  const palm=vec(-.273+s*(s<0?.061:.064),y,-.611);
  const deck=vec(-.271+s*.046,y+.006,-.593);
  const main=[cuff,heel,palm,deck];
  sweep(b,main,[27,25,22,15],cream,12,11);
  const ct=heel.clone().lerp(palm,.41);
  b.add(new T.SphereGeometry(1,12,7),...ct.toArray(),.023,.031,.031,cream);
  for(let i=0;i<4;i++){
   const level=y+.026-i*.0138;
   const v=(level-.9835)/.175;
   const from=palm.clone().add(vec(.002*s,level-y,0));
   const rc=.007+(3-i)*.0002;
   const p=(a,y)=>wrap(s*a,v+y/.175,rc);
   sweep(b,[from,p(1.19,.001),p(.88,0),p(.58,-.002),p(.287,-.005),p(.145,-.006)],
    [8,7.65,7.29,6.67,6,.43],i===3?0xe4c8ae:cream,8,11)
  }
  const ridge=palm.clone().add(vec(.004*s,.02,-.013));
  const thumb=wrap(s*1.01,(y+.042-.9835)/.175,.01);
  sweep(b,[ct,ridge,wrap(s*1.47,(y+.036-.9835)/.175,.012),thumb],
   [13,12,10,8,.3],cream,9,12);
  // The three hand-sewn points on the guest's left glove.
  if(s<0){
   for(const i of [-1,0,1]){
    const a=heel.clone().add(vec(-.016,.011*i,.016));
    const e=ridge.clone().add(vec(-.014,.011*i-.021,.019));
    const v=a.clone().lerp(e,.46);v.x-=.003;
    sweep(b,[a,v,e],[.13,.584,.18],crease,4,5)
   }
   const button=heel.clone().add(vec(-.021,.019,.005));
   b.add(new T.SphereGeometry(1,10,6),...button.toArray(),.004,.005,.005,thread)
  }
 }
}
