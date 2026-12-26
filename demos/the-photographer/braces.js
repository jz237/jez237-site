import * as T from 'three';
const forgings=new Map();
function forging(n){
 if(!forgings.has(n)){
  const part=new T.CylinderGeometry(1,1,1,n,1,false);
  const p=part.attributes.position;
  const dye=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
   const t=p.getX(i)*.28+p.getZ(i)*.31;
   dye[i]=(i<=2*n+1?.887+t:.848)+.042*Math.cos(31.8*i)
  }
  part.setAttribute('dye',new T.BufferAttribute(dye,1));
  forgings.set(n,part)
 }
 return forgings.get(n)
}
const iron=0x383b36,rust=0x513b2c,brass=0xb3864b;
export function stays(b,x,y,width,d,metal){
 const front=y-.981;
 const axle=(x,y,z,h,r,tone,n=12)=>b.add(forging(n),x,y,z,r,h,r,tone,metal,[0,0,-Math.PI*.5]);
 axle(x,y+.012,.089,width+.13,.063,rust);
 axle(x,front,d-.008,width+.057,.030,iron);
 b.box(x,y+.073,.056,width+.24,.037,.19,0x65503a);
 for(const side of [-1,1]){
  const a=x+side*(width*.5-.062);
  const z=d-.008,cap=x+side*(width*.5+.03);
  b.box(a,y-.75,.058,.092,1.51,.12,iron);
  b.box(a,y-1.517,.128,.121,.218,.093,rust);
  for(const u of [y-.387,y-1.515]){
   b.box(a,u,.163,.089,.117,.134,0x47433c);
   axle(a,u,.21,.126,.035,rust,8);
   axle(a+side*.065,u,.21,.024,.021,brass,6);
  }
  const elbow=[a,y-1.253,.463*d+.161],tip=[a,front-.012,z];
  b.rod([a,y-1.513,.206],elbow,.021,iron);
  b.rod(elbow,tip,.024,rust);
  axle(a,elbow[1],elbow[2],.057,.044,iron);
  axle(a+side*.033,elbow[1],elbow[2],.017,.026,brass,6);
  b.rod([a,y-.387,.21],[a,front-.009,z],.013,iron);
  for(const t of [.048,.853]){
   b.rod([a,y-.387-.603*t,.21+(z-.21)*t],[a,y-.387-.603*(t+.073),.21+(z-.21)*(t+.073)],.0184,brass)
  }
  axle(a,front,z,.063,.037,iron,16);
  axle(cap,front,z,.046,.038,brass,18);
  axle(cap+side*.019,front,z,.014,.0323,0x362b1d,14);
  axle(cap+side*.024,front,z,.018,.023,rust,6);
  axle(cap+side*.034,front,z,.005,.012,0xc49965,12);
  b.box(cap+side*.0367,front,z,.0007,.0176,.0028,0x22160e,null,[.879,0,0]);
  axle(cap,y+.012,.089,.085,.075,iron)
 }
}
