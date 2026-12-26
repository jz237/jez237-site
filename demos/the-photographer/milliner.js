import * as T from 'three';
import {bolts} from './silk.js';

const rot=[Math.PI*.328,.067,.223];
const {sin,cos,PI}=Math;
function straw(b,x,y,z,{parts}){
 const photo=bolts(1536,1536);
 const profile=[
  // radius and height in mm. Each row follows a ring of woven straw
  // in the photograph, including a separate profile for the ribbon.
  [0,113,0,367,313,1.04],[53,113,103,367,313,1.01],
  [88,111,169,367,313,1.05],[98,109,195,367,313,1.01],
  [104,104,212,367,313,.99],[108,96,219,367,313,.91],
  [109,88,222,367,313,.79],[111,44,224,368,315,.72],
  [112,34,224,368,321,.79],[114,33,225,370,327,.903],
  [114,31,226,372,332,.947],[115,24,227,374,341,.83],
  [116,12,230,377,354,.64],[117,8,232,379,363,.592],
  [115,6,233,379,366,.494],[119,3,243,379,369,.672],
  [141,2,284,381,375,.93],[166,1,334,383,378,1],
  [183,0,354,383,378,.963],[186,-1,358,383,378,.81],
  [187,-3,361,383,378,.551],[185,-4,357,383,378,.548],
  [172,-5,334,383,378,.49],[117,0,248,379,370,.367],
  [103,0,207,367,313,.122],[99,74,201,367,313,.03],[0,88,0,367,313,.02]
 ];
 photo.rows(82,profile,([r,h,a,u,v,shade],t)=>{
  const s=sin(t),c=cos(t);
  const k=Math.max(0,(r-117)/70);
  const flip=k*(3.8*sin(t*2-.83)+4*cos(t*3+1.16)-4*s);
  return [r*s*.001,(h+flip)*.001,r*c*.000989,u+a*s,v+a*c*.977,shade*(.963+.115*s)]
 });
 photo.use(b,x,y,z,parts,rot)
}
function hat(b,x,y,z,h){
 const {grain,gold,shadow}=h;
 const stem=(u,r,a,mat,c)=>{
  b.add(new T.CylinderGeometry(r,r*1.023,a,24),x,y+u,z,1,1,1,c,mat)
 };
 shadow(b,x,y,z,.413,.357);
 stem(.017,.107,.034,grain,0x522d1f);
 stem(.038,.099,.008,gold,0xb5793a);
 stem(.053,.072,.022,grain,0x8b4929);
 stem(.233,.015,.36,gold,0xb78243);
 for(let i=0;i<4;i++)stem(.07+i*.027,.038-.004*i,.016,grain,0x4c2a16);
 b.add(new T.SphereGeometry(1,19,11),x,y+.426,z,.067,.057,.067,0x653622,grain);
 straw(b,x,y+.44,z+.031,h)
}

// Kid gloves sit at a slant on the open gift box. A slight rise along
// each finger catches the light and the ivory edge has a darker return.
function gloves(b,x,y,z,h){
 const {parts,shadow,gold,grain}=h;
 shadow(b,x,y,z,.676,.644);
 b.box(x,y+.041,z,.441,.082,.434,0x653b24,grain);
 b.box(x,y+.086,z,.455,.011,.446,0x98623a,gold);
 b.box(x,y+.112,z,.434,.041,.402,0x533926,grain);
 b.box(x,y+.176,z-.069,.348,.112,.201,0x3d2717,grain);
 const lean=.487;
 b.box(x,y+.214,z,.423,.048,.421,0x2b3749,null,[lean,0,0]);
 b.box(x,y+.239,z+.013,.402,.012,.404,0x344552,null,[lean,0,0]);
 for(const side of [-1,1]){
  b.box(x+.203*side,y+.243,z+.015,.009,.019,.415,0xc19659,gold,[lean,0,0]);
  b.box(x,y+.243+side*.095,z+.015-side*.179,.416,.018,.009,0xc19659,gold,[lean,0,0])
 }
 const geo=new T.PlaneGeometry(.257,.383,22,32);
 const p=geo.attributes.position,ink=[];
 for(let i=0;i<p.count;i++){
  const u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i);
  const core=sin(PI*v)**.72;
  const ripple=.005*cos(10*u+3*v)+.003*sin(43*u+15*v);
  p.setZ(i,.004+core*(.015+ripple));
  ink.push(.923+11*ripple-.076*(1-v))
 }
 geo.setAttribute('dye',new T.Float32BufferAttribute(ink,1));geo.computeVertexNormals();
 for(const lift of [0,.003,.006]){
  const a=.249+lift;
  const rect=[.502,.503,.328,.493];
  b.add(geo,x,y+a,z+.022,1,1,1,lift===.006?0xfff6e6:0xb38a60,parts,[lean-PI/2,0,0],rect)
 }
}
export function finery(b,x,lo,h){
 hat(b,x-.81,lo+.102,-.34,h);
 gloves(b,x+.862,lo+.102,-.283,h)
}
