import * as T from 'three';
import {Batch,mat,paint} from './batch.js';
import {random} from './grain.js';
import {leaf,sitting,rect} from './evidence.js';

// A handful of soft contact prints, shared by the case, packet, coin,
// pin heads and debris. No real-time shadow atlas at millimetre scale.
function silhouette(kind){
 const map=paint(192,192,g=>{
  function cast(dx,dy,blur,opacity){
   const x=96+dx,y=96+dy;
   g.filter='blur('+blur+'px)';g.globalAlpha=opacity;g.fillStyle='#110904';
   if(kind==='card'){g.fillRect(x-64,y-64,128,128);return}
   g.beginPath();g.arc(x,y,65,0,Math.PI*2);g.fill();
  }
  const flat=kind==='card';
  cast(flat?6:17,flat?8:22,flat?7.5:9.5,.44);
  cast(flat?4:9,flat?4:13,4.5,.49);
  cast(-2,-2,3.7,.86);
  if(kind==='hoop'){
   g.globalAlpha=.86;g.globalCompositeOperation='destination-out';g.filter='blur(4px)';
   g.beginPath();g.arc(108,107,51,0,Math.PI*2);g.fill()
  }
 });
 // No polygon offset here. On a narrow screen its slope-dependent
 // displacement can place the shadow in front of the newspaper.
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}
export const shades=()=>({hoop:silhouette('hoop'),coin:silhouette('coin'),card:silhouette('card')});
const up=[-Math.PI/2,0,0];
// The free end of the exposed film curls back from where it has
// been caught under the W. Three actual negatives from this block.
function strip(b,bed,scraps,shade){
 const body=mat(scraps,{alphaTest:.44,side:T.DoubleSide});
 const g=new T.PlaneGeometry(.116,.052,31,7),{uv,position:p}=g.attributes;
 const a=-.57,x=-.069,z=-.059;
 for(let n=0;n<p.count;n++){
  const u=uv.getX(n),v=uv.getY(n);
  p.setZ(n,.00028+.0063*(1-u)**2+.00317*Math.sin(u*7.5)*Math.min(1,(1-u)*2)
        +.003*(v-.5)**2-.00076*u);
 }
 g.computeVertexNormals();
 b.add(g,x,bed,z,1,1,1,0xffeed2,body,[-Math.PI/2,0,a],[.003,.5055,.3273,.489]);
 b.plane(x,bed+.00012,z,.168,.071,0xffffff,shade.card,[-Math.PI/2,0,a])
}
const planes=new WeakMap();
function surface(map){
 if(!planes.has(map))planes.set(map,new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.00062,
  vertexColors:true,specular:0x30271b,shininess:17}));
 return planes.get(map)
}
function tile(i){
 const wide=i%2===1,x=wide?(i-1)*456:i*304;
 return [(x+6)/1824,(wide?6:614)/1216,(wide?900:596)/1824,596/1216]
}

// Fold the surface into a thin rim and wear down the high spots.
function frame(b,x,z,w,h,base,rise,rail,c,pale){
 for(let s of [-1,1]){
  const a=s*(w-rail)*.5,d=s*(h-rail)*.5;
  b.box(x+a,base+rise*.5,z,rail,rise,h,c);
  b.box(x,base+rise*.5,z+d,w-2*rail,rise,rail,c);
  b.box(x+a*.994,base+rise,z,rail*.38,rise*.087,h,pale);
  b.box(x,base+rise,z+d,w-2*rail,rail*.063,rail*.27,pale)
 }
}
function screw(b,x,y,z,r){
 const head=new T.CylinderGeometry(r,r*1.1,r*.4,12),alloy=0x986e36;
 b.add(head,x,y,z,1,1,1,alloy);
 b.box(x,y+r*.22,z,1.67*r,.04*r,r*.24,0x302314,null,[0,x*261,0])
}
function kerb(b,i,map,bed,r){
 // Aligned with the edge of the world, not the print. Leave a strip of
 // weathered concrete in sight between the end of the coping and drain.
 const a=-sitting[i].turn;
 b.basis=new T.Matrix4().makeRotationY(a);
 const width=i?.349:.269,h=i?.372:.488;
 b.box(0,bed*.37,0,width,bed*1.17,h,0x46403b);
 b.plane(0,bed,0,width,h,0xffffff,map,up,tile(i));
 if(i){
  const dark=0x35322e,metal=0x736652;
  b.box(0,bed+.001,-.069,.333,.002,.019,dark);
  b.box(0,bed+.0026,-.068,.323,.004,.0125,metal);
  b.rod([-.155,bed+.006,-.065],[.155,bed+.006,-.065],.00142,0xb5a58a);
  for(const x of [-.148,-.068,.077,.151])screw(b,x,bed+.0049,-.068,.0036)
 }
 const chip=new T.IcosahedronGeometry(1,0);
 for(let n=0;n<127;n++){
  const x=(.5-r())*width,z=(.5-r())*h;
  if(Math.hypot(x,z)<sitting[i].w*.533)continue;
  const k=.00023+r()**4*.00127;
  b.add(chip,x,bed+k*.28,z,k,k*.64,k*1.5,r()>.5?0x544734:0xa5926c,null,[0,x*75,0])
 }
 b.basis=null
}
function fallen(b,i,bed,shades,paper){
 // Natural outline: each station is a cross-section in the original
 // exposure, first the little seed pocket, then the thin maple wing.
 const wing=[[15,62,92],[19,58,101],[28,57,110],[39,57,119],[66,47,115],
   [85,42,111],[126,37,110],[161,40,105],[198,42,99],[226,46,90],
   [241,52,82],[245,59,72]];
 const petal=[[10,77,87],[15,63,91],[28,48,101],[53,37,104],[83,30,105],
   [99,33,102],[114,40,96],[132,50,92],[141,59,86],[147,64,74]];
 const x=i?-.0315:.066,z=i?.0165:.002,a=i?-1.088:.204;
 const w=i?.025:.016,h=i?.0071:.0083;
 const slices=i?wing:petal;
 b.basis=new T.Matrix4().makeRotationY(a).setPosition(x,bed,z);
 const geo=new T.PlaneGeometry(1,1,slices.length-1,9),{uv,position:p}=geo.attributes;
 const size=i?256:160;
 for(let j=0;j<p.count;j++){
  const [l,top,bottom]=slices[j%slices.length];
  const f=1-uv.getY(j),r=(top+(bottom-top)*f)/128;
  const m=l/size,y=1-Math.abs(f-.5)*2;
  const height=i?.00041+.0018*y*Math.exp(-((m-.142)**2)*214)+.00073*m*m+.00026*f:
    .00016+.0023*(.36+.23*Math.sin(m*9)+.58*Math.cos(m*4))*y+.00064*f;
  p.setXYZ(j,(m-.5)*w,height+(f-.5)**2*.0012,(r-.53)*h*1.66);
  uv.setXY(j,m,1-r)
 }
 geo.computeVertexNormals();
 b.add(geo,0,0,0,1,1,1,0xffffff,paper,null,rect(i?'seed':'bud'));
 b.plane(.0013,.00007,.0006,w*1.48,h*1.33,0xffffff,shades.coin,up);
 b.basis=null
}
// The tray and lid are left behind on the pavement when the loose
// memento is picked up. Registry slip is still readable on the blotter.
function plinth(b,i,map,shade,w,h,x=0,z=0){
 const {bed}=sitting[i],base=bed-.00002;
 b.plane(x+.0013,.00002,z+.00082,w*1.45,h*1.48,0xffffff,shade.card,up);
 b.box(x,base*.48,z,w,base,h,i===1?0x664325:i===3?0x273328:0x4d3627);
 b.plane(x,bed,z,w,h,0xffffff,map,up,tile(i))
}
function slats(b,map,shade){
 const a=-sitting[1].roll;
 b.basis=new T.Matrix4().makeRotationY(a);
 plinth(b,1,map,shade,.372,.278);
 for(let side of [-1,1])for(let y of [-.107,-.003,.091]){
  const x=.166*side;
  b.plane(x,.0161,y,.015,.012,0xffffff,shade.coin,up);
  screw(b,x,.01638,y,.0031)
 }
 b.basis=null
}
function gouges(b,shade,bed,paper){
 // Bone-handled and steel engraving points. Run the tooth, bolsters
 // and ferrules from the actual photograph around a turned profile.
 const metal=new T.MeshPhongMaterial({map:paper.map,vertexColors:true,specular:0xb19c76,shininess:27});
 function steel(key,x,z,a,radius,profile){
  const len=.068,base=radius+.00009;
  const shape=profile.map(([n,r])=>new T.Vector2(radius*r,n*len/624));
  const g=new T.LatheGeometry(shape,19).rotateZ(-Math.PI/2);
  const {position:p,uv}=g.attributes;
  for(let j=0;j<p.count;j++){
   const [n,r,mid,half]=profile[j%profile.length];
   const edge=(p.getZ(j)*.499-p.getY(j)*.866)/Math.max(.00005,radius*r);
   uv.setXY(j,n/624,1-(mid+edge*half)/128)
  }
  b.basis=new T.Matrix4().makeRotationY(a).setPosition(x,bed,z);
  b.add(g,0,base,0,1,1,1,0xffffff,metal,null,rect(key));
  b.plane(len*.5,.00009,.0017,len*1.39,radius*3.78,0xffffff,shade.coin,up);
  b.basis=null
 }
 steel('graver',-.004,-.027,-.135,.00362,
  [[5,0,65,0],[24,.234,65,9],[50,.45,64,15],[102,.614,64,24],[114,.62,63,24],
   [125,.98,67,37],[163,1,63,39],[182,.855,62,31],[202,.713,62,27],[382,.713,64,27],
   [427,.77,62,28],[438,.708,64,25],[621,.69,66,23],[621,0,66,0]]);
 steel('punch',.009,-.039,-.185,.00455,
  [[21,0,56,0],[31,.22,56,8],[68,.373,60,17],[159,.454,60,19],[176,.46,67,29],
   [196,.966,77,45],[211,.99,68,49],[231,.96,61,46],[304,.924,64,47],
   [433,.861,60,41],[470,.98,66,50],[620,.97,65,49],[620,0,65,0]])
}
function jewel(b,map,paper,shade,tools){
 const bed=sitting[2].bed,w=.169,h=.128;
 plinth(b,2,map,shade,w,h,.008,-.004);
 frame(b,.008,-.004,w,h,bed,.006,.0052,0x5d4934,0xc6a15e);
 frame(b,.008,-.004,w-.011,h-.011,bed,.00138,.0011,0x442e18,0xe5c991);
 gouges(b,shade,bed,tools);
 const a=.205;
 // Store the ticket for the engraving beside the waiting case.
 b.plane(-.159,.00008,.014,.199,.123,0xffffff,shade.card,[-Math.PI/2,0,a]);
 leaf(b,paper,'band',.137,.0822,-.159,.014,.0013,a);
 b.box(.014,.0131,.061,.021,.012,.0045,0x94784b);
 for(const x of [.007,.021])screw(b,x,.0192,.06,.00135)
}
function postOffice(b,map,shade){
 const bed=sitting[3].bed;
 plinth(b,3,map,shade,.328,.289,0,-.028);
 frame(b,0,-.011,.328,.289,bed,.01,.011,0x343b2f,0x726248);
 frame(b,0,-.011,.312,.274,bed,.003,.003,0x19201b,0x484e37);
 for(let x of [-.158,.158])for(let z of [-.155,.095])screw(b,x,bed+.0105,z,.00286);
 // The clipping lifts with the letter. Nothing is left in the tray.
}
export function setting(i,benches,paper,scraps,shade,tools){
 const r=random(1023+i),{bed}=sitting[i],map=surface(benches);
 const root=new T.Group(),b=new Batch();
 if(i===1)slats(b,map,shade);
 else if(i===2)jewel(b,map,paper,shade,tools);
 else if(i===3)postOffice(b,map,shade);
 else{kerb(b,i,map,bed,r);fallen(b,i,bed,shade,tools);if(!i)strip(b,bed,scraps,shade)}
 b.flush(root,false);
 return root
}
