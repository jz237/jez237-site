import * as T from 'three';
import {Batch,basic,vec} from './batch.js';
const {PI,sin,cos,abs,pow}=Math;
const leather=0x936141,ink=0x412419,brass=0xc69a4f,wear=0xe2bc76;
const rect=([x,y,w,h],W=2048)=>[(x+.5)/W,1-(y+h-.5)/W,(w-1)/W,(h-1)/W];

// Local stations on a curved hide. The flap and gusset keep their own
// grain direction. Multiply the sampled leather by the crease shading.
function bent(batch,mat,tile,width,height,point,col=0xffffff){
 const skin=new T.BufferGeometry(),p=[],u=[],c=[],ix=[];
 for(let j=0;j<=height;j++)for(let i=0;i<=width;i++){
  const a=i/width,b=j/height,[x,y,z,tint]=point(a,b,i,j);
  p.push(x,y,z);u.push(a,1-b);c.push(tint);
  if(!i||!j)continue;
  const d=j*(width+1)+i,e=d-width-1;
  ix.push(e-1,d-1,e,d-1,d,e)
 }
 for(const [key,bag,n] of [['position',p,3],['uv',u,2],['dye',c,1]])
  skin.setAttribute(key,new T.Float32BufferAttribute(bag,n));
 skin.setIndex(ix);skin.computeVertexNormals();
 batch.add(skin,0,0,0,1,1,1,col,mat,null,tile)
}
function join(g,list,r,col){
 for(let i=1;i<list.length;i++)g.rod(list[i-1],list[i],r,col,null,6)
}
function strap(base,close,m,tile,body){
 const curve=new T.CatmullRomCurve3([
  [.044,1.024,.239],[.079,1.082,.198],[.106,1.148,.132],
  [.116,1.218,.074],[.117,1.302,-.012],[.086,1.37,-.059],
  [.054,1.435,-.101],[.033,1.471,-.121],[.005,1.493,-.132],
  [-.061,1.503,-.136],[-.114,1.482,-.128],[-.144,1.418,-.1],
  [-.159,1.326,-.046],[-.169,1.228,.022],[-.199,1.168,.082],
  [-.245,1.083,.177],[-.272,1.026,.236]
 ].map(q=>vec(...q)));
 const front=vec(0,0,1),dir=vec(0,0,0),across=dir.clone(),pt=dir.clone();
 const station=(u,v,off=0)=>{
  curve.getPointAt(v,pt);curve.getTangentAt(v,dir);
  across.copy(front).addScaledVector(dir,-front.dot(dir)).normalize();
  pt.addScaledVector(across,(u-.5)*.042);
  // Touch each section of the shirt, including the off-centre seam.
  const y=pt.y*1000,z=pt.z*1000;
  if(y>1076&&y<1487)for(let i=1;i<body.length;i++){
   const a=body[i-1],b=body[i];
   if(y>a[0]||y<b[0])continue;
   const r=(y-a[0])/(b[0]-a[0]),fit=k=>a[k]+(b[k]-a[k])*r;
   const x=fit(1)*.001;
   const depth=.005+.001*fit(3)*Math.sqrt(Math.max(0,1-(z/fit(4))**2));
   pt.x=pt.x>x?Math.max(x+depth,pt.x):Math.min(x-depth,pt.x);break
  }
  pt.addScaledVector(dir.cross(across),off);
  return pt.toArray()
 };
 bent(base,m,tile,4,48,(a,b)=>[...station(a,b),.31+.69*sin(a*PI)**.4],0xdebd97);
 const along=(u,k)=>Array.from({length:37},(_,i)=>station(u,i/36,k));
 for(const u of [.027,.973]){
  join(close,along(u,0),.00153,ink);
  for(let i=0;i<81;i++){
   const v=i/81,r=u<.5?.135:.865;
   close.rod(station(r,v,.001),station(r,v+.0076,.001),.00058,0xd6b379,null,4)
  }
 }
 for(const [x,z] of [[.044,.239],[-.272,.236]]){
  close.add(new T.TorusGeometry(.021,.0035,7,20),x,1.017,z,1,1,1,brass,null,[0,PI/2,0]);
  base.box(x,.985,z,.009,.075,.031,leather);
  close.box(x,.989,z,.011,.068,.021,ink)
 }
}
function brasswork(close){
 const disc=new T.CylinderGeometry(1,1,1,20),shadow=new T.Color(0x382016);
 function stud(x,y,z,r=.0048){
  close.add(disc,x,y,z,r,.003,r,ink,null,[PI/2,0,0]);
  close.add(disc,x,y,z+.0017,r*.918,.0027,r*.918,brass,null,[PI/2,0,0]);
  close.add(disc,x-.0002,y+.001,z+.00313,r*.557,.00032,r*.437,wear,null,[PI/2,0,0])
 }
 for(const x of [-.162,.158])for(const y of [.114,-.023])stud(x,y,y>.1?.0716:.0739);
 // Loose end through the keeper, with a rubbed brass tongue.
 const x=.075,y=-.068;
 close.box(x,-.052,.077,.041,.154,.014,ink);
 close.box(x,-.054,.083,.038,.155,.008,0x89512c);
 for(const i of [-1,1]){
  close.box(x+i*.016,-.052,.0877,.0018,.14,.0016,0xad7046);
  close.rod([x-.024,y+i*.016,.092],[x+.024,y+i*.016,.092],.0036,brass);
  close.rod([x+i*.024,y-.017,.092],[x+i*.024,y+.017,.092],.0039,brass);
  stud(x+i*.009,.006,.0876,.0046)
 }
 close.rod([x,y-.018,.095],[x,y+.005,.089],.0022,wear);
 for(let i=0;i<3;i++)close.add(disc,x,y+i*.016-.035,.0875,.0026,.001,.0026,shadow,null,[PI/2,0,0])
}
function pouch(base,close,m,tile,paper){
 const shape=new T.BoxGeometry(.336,.273,.132,10,10,6);
 const p=shape.attributes.position,pt=vec(),at=vec(),size=vec(.145,.115,.041);
 const mi=size.clone().negate();
 for(let i=0;i<p.count;i++){
  pt.fromBufferAttribute(p,i);at.copy(pt).clamp(mi,size);
  pt.sub(at).normalize().multiplyScalar(.022).add(at);
  pt.x+=.003*sin(34*pt.y);
  pt.z+=.0034*cos(27*pt.y+12*pt.x);
  p.setXYZ(i,...pt.toArray())
 }
 p.needsUpdate=true;shape.computeVertexNormals();
 base.add(shape,0,0,0,1,1,1,0xcd9c79,m,null,tile);
 const fold=[
  [.052,-.067,.42],[.113,-.068,.55],[.131,-.059,.85],[.141,-.038,1.16],
  [.144,.011,1.04],[.147,.038,1.17],[.138,.064,1.26],[.127,.072,.87],
  [.053,.076,.96],[.002,.077,1],[-.029,.078,1.1],[-.047,.079,1.22],[-.051,.079,.6],[-.053,.068,.39]
 ];
 function flap(a,j,delta=0){
  const [y,z,t]=fold[j],h=2*a-1,w=h*.172;
  const edge=pow(abs(h),5);
  const value=.0045*sin(w*47)+.0031*cos(w*85);
  return [w,y+.018*h*h*(j>9?1:j>7?.45:0)-.007*edge+value*.143,
   z+value*(j>8?.389:.115)+delta-.006*edge,t*(1-.09*edge)]
 }
 bent(base,m,tile,23,fold.length-1,(a,b,i,j)=>flap(a,j),0xfff4dd);
 const seam=(a,j,d)=>flap(a,j,d).slice(0,3);
 for(const a of [.006,.994]){
  join(close,fold.map((q,j)=>seam(a,j,0)),.00191,ink);
  join(close,fold.map((q,j)=>seam(a,j,.00064)),.00112,leather)
 }
 const rim=Array.from({length:26},(_,i)=>seam(i/25,12,.0005));
 join(close,rim,.00254,ink);
 for(let k=0;k<47;k++){
  const a=k/47,b=a+.0131;
  close.rod(seam(a,11,.0011),seam(b,11,.0011),.00056,0xd3a276,null,4)
 }
 for(const s of [-1,1]){
  const rim=[[-.044,.109],[-.047,-.097],[-.027,-.125],[.026,-.128],[.046,-.095],[.051,.101]];
  join(close,rim.map(([z,y])=>[s*.169,y,z]),.00238,leather);
  join(close,[[-.113,-.024],[-.067,-.009],[-.029,-.012],[.02,.003],[.092,-.012]].map(([y,z])=>[s*.17,y,z]),.0021,ink)
 }
 // Recessed route pocket. Each edge has two distinct stitches.
 const x=-.063,y=.033;
 base.box(x,y,.082,.158,.136,.006,ink);
 close.box(x,y,.085,.157,.135,.002,leather);
 close.plane(x,y,.0864,.143,.118,0xe8cfb5,paper,null,rect([904,1008,624,514],1536));
 for(const s of [-1,1]){
  for(let k=0;k<18;k++){
   close.box(x+s*.075,y-.059+.00691*k,.08621,.0007,.0043,.0006,0xebbc82);
   close.box(x-.068+.008*k,y+s*.063,.08621,.0054,.0008,.0006,0xebbc82)
  }
 }
 brasswork(close)
}
export function satchel(back,map,spec,news){
 const {leather:tile}=spec;
 const m=basic(map,{side:T.DoubleSide}),slip=basic(news);
 const flat=basic(null);
 const base=new Batch(flat),close=new Batch(flat);
 const frame=new T.Group();back.add(frame);
 frame.position.copy(back.userData.origin).negate();
 strap(base,close,m,rect(tile),spec.panels.find(p=>p[1][0]==='back')[4]);
 const body=new T.Matrix4().makeTranslation(-.114,.866,.236);
 base.basis=close.basis=body;
 pouch(base,close,m,rect(tile),slip);
 base.flush(frame,false);
 const fittings=close.flush(frame,false);
 return range=>{fittings.visible=range<7.6}
}
