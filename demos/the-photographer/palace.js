// Palace, Market Street. Open behind the sign box for the blade's lower stay.
import * as T from 'three';
import {marqueeArt} from './palace-art.js';

const wine=0x972e25, ox=0x55201c, gilt=0xe8b868, brass=0xb3783c, seam=0x402823;
const nose=4.84, back=7.05, run=2.69, rise=back-nose, side=Math.hypot(run,rise);
// Offset each edge along its own normal; intersections give true miter joints.
function rim(k,y){
 const a=back+k*side/run, f=nose+k*run/(side+rise), z=2.72+k;
 return [[-a,y,.03],[-f,y,z],[f,y,z],[a,y,.03]]
}
export function palace(b){
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x764e30});
 const art=marqueeArt();
 shell(b,metal,art);
 const lens=opal();
 boards(b,metal,art,lens);
 fixtures(b,metal,art,lens);
}
function shell(b,metal,art){
 const face=new T.PlaneGeometry();
 // a -> d follows the rim; d-a crossed with the rise points out to the street.
 function quad(a,d,e,f,color,ceiling=false){
  [f,e,a,d].forEach(([x,y,z],i)=>{
   face.attributes.position.setXYZ(i,x,y,z);
   if(ceiling)face.attributes.uv.setXY(i,...art.soffit(x,z))
  });
  face.computeVertexNormals();
  b.add(face,0,0,0,1,1,1,color,ceiling?art.lit:metal)
 }
 const floor=rim(-.19,4.055);
 let ring=floor;
 for(const [k,y,c] of [
  [-.14,4.01,brass],[.04,4.01,ox],[.078,4.04,gilt],[.078,4.078,brass],
  [.036,4.09,seam],[.036,4.208,wine],[.074,4.216,ox],[.074,4.245,gilt],
  [.006,4.266,seam],[.006,4.93,seam],[.074,4.953,brass],[.074,4.978,gilt],
  [.036,4.99,ox],[.036,5.10,wine],[.094,5.12,brass],[.094,5.148,gilt],
  [.074,5.164,ox],[.074,5.21,wine],[.13,5.23,brass],[.13,5.25,gilt],
  [.09,5.26,brass],[-.19,5.26,seam],[-.19,4.245,0x392c28]
 ]){
  const next=rim(k,y);
  for(let i=0;i<3;i++)quad(ring[i],ring[i+1],next[i+1],next[i],c);
  ring=next
 }
 quad(...ring,0x483c36);
 quad(...floor.reverse(),0xffffff,true)
}

// Low-profile opal glass, shoulder and socket. Eight sectors, 24 triangles.
function opal(){
 const p=[0,0,.36], uv=[.5,.5], ix=[];
 for(const [r,z] of [[.345,.238],[.5,0]])for(let i=0;i<8;i++){
  const t=i*Math.PI/4, x=r*Math.cos(t), y=r*Math.sin(t);
  p.push(x,y,z);uv.push(.5+x,.5+y)
 }
 for(let i=1;i<=8;i++){
  const j=i%8+1;
  ix.push(0,i,j, i,i+8,j+8, i,j+8,j)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);g.computeVertexNormals();return g
}

function boards(b,metal,art,lens){
 const rail=rim(0,0);
 for(let i=0;i<3;i++){
  const [x,,z]=rail[i], [x1,,z1]=rail[i+1];
  const len=Math.hypot(x1-x,z1-z), u=(x1-x)/len, v=(z1-z)/len;
  const rot=[0,-Math.atan2(v,u),0];
  // Local +X goes from wall to corner, across the front, then back to wall.
  const at=(s,y,k)=>[x+u*s-v*k,y,z+v*s+u*k];
  const spans=i===1?[[.18,nose-.5,0],[nose+.5,len-.18,1]]:
   i===0?[[.43,len-.18,2]]:[[.18,len-.43,2]];
  for(const [a,d,copy] of spans){
   const w=d-a, n=Math.round(w/.165);
   b.plane(...at((a+d)/2,4.598,.018),w,.662,0xffffff,art.lit,rot,art.bill(copy));
   for(const [s,dir] of [[a,-1],[d,1]]){
    b.box(...at(s,4.598,.034),.031,.705,.056,gilt,metal,rot);
    const q=s+dir*.045;
    b.rod(at(q,4.23,.02),at(q,4.96,.02),.024,brass,metal)
   }
   for(const y of [4.149,5.045])for(let j=0;j<n;j++){
    const pos=at(a+w*(j+.5)/n,y,.034); // Seat the brass bezel 2 mm into the enamel.
    const tint=(j*7+copy*3+(y>5?6:0))%19;
    b.add(lens,...pos,.091,.091,.091,tint===0?0xe99750:tint<6?0xffd99d:0xffffff,art.lit,rot,art.glass)
   }
  }
 }
}

function fixtures(b,metal,art,lens){
 const drum=new T.CylinderGeometry(.5,.5,1,20);
 for(const side of [-1,1]){
  const x=side*nose;
  b.add(drum,x,4.63,2.72,.234,1.15,.234,wine,metal);
  for(const y of [4.08,4.23,4.97,5.14])
   b.add(drum,x,y,2.72,.278,.036,.278,gilt,metal);
  b.rod([x+side*.047,4.22,2.825],[x+side*.047,4.98,2.825],.018,gilt,metal);
  // Reeding steps down into the paired changeable-letter cases.
  for(const [u,h,z] of [[.407,1.038,2.745],[.279,1.223,2.762]]){
   b.box(side*u,4.642,z,.137,h,.146,ox,metal);
   b.box(side*u,4.642,z+.073,.054,h-.06,.029,gilt,metal)
  }
 }
 b.box(0,4.657,2.775,.43,1.4,.156,brass,metal);
 b.box(0,4.657,2.812,.379,1.346,.102,wine,metal);
 for(const x of [-.09,0,.09])b.box(x,4.657,2.863,.025,1.304-Math.abs(x),.018,gilt,metal);
 b.add(drum,0,4.598,2.866,.685,.046,.685,gilt,metal,[Math.PI/2,0,0]);
 b.add(new T.CircleGeometry(.5,32),0,4.598,2.895,.628,.628,1,0xffffff,art.lit,null,art.seal);

 for(const [z,w] of [[.39,12.86],[2.23,9.78]])b.box(0,4.044,z,w,.034,.061,brass,metal);
 for(const [x,z,d] of art.lamps){
  b.add(drum,x,4.036,z,d+.093,.05,d+.093,brass,metal);
  b.add(drum,x,4.009,z,d+.041,.03,d+.041,gilt,metal);
  b.add(lens,x,3.994,z,d,d,d*.5,0xffefd2,art.lit,[Math.PI/2,0,0],art.glass)
 }
}
