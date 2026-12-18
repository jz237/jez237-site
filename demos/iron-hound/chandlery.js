// Dock furniture and watchman's hut. All parts ride the same 24 m section
// of pier as the pilings, so detail stays registered in both camera systems.
import * as T from 'three';
import {pi,sin,cos,tau,bitmap,box,panel,part,rod,group,glow,cyl,hoop,
 tube,hex,cone,iron,steel,dark,black,pewter,brass,Z,sides} from './forge.js?v=4';
const sign=new T.PlaneGeometry();
const rubber=new T.TorusGeometry(1,.32,12,44);
const paint=new T.MeshStandardMaterial({roughness:.58,metalness:.33,map:label()});
function label(){
 const src=bitmap(512,c=>{
  let n=1337;const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  c.fillStyle='#15242d';c.fillRect(0,0,512,512);
  c.strokeStyle=c.fillStyle='#e6d6b4';c.lineWidth=9;c.strokeRect(16,16,480,480);
  c.font='900 67px Arial';c.textAlign='center';c.fillText('BLACKWATER',256,101,435);
  c.fillRect(41,125,430,5);c.font='900 265px Arial';c.fillText('37',256,367,391);
  c.fillStyle='#c78239';c.fillRect(38,393,436,83);
  c.font='bold 53px monospace';c.fillStyle='#12191c';c.fillText('PIER ACCESS',256,454,406);
  for(let j=0;j<5400;j++){
   c.fillStyle=rand()<.5?'#c7966959':'#0a1218a6';
   c.fillRect(512*rand(),512*rand(),1+rand()*5,rand()**8*18+1);
  }
 });
 src.colorSpace=T.SRGBColorSpace;return src;
}
// Baked local surface: pale corrugated metal stained below each seam and bolt.
function tin(){
 const tex=bitmap(1024,(c,n)=>{
  let k=5321;const rnd=()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296);
  c.fillStyle='#757b7a';c.fillRect(0,0,n,n);
  for(let j=0;j<24;j++){
   const x=j*n/24;
   const ridge=c.createLinearGradient(x,0,x+n/24,0);
   for(const [f,col] of [[0,'#696663'],[.21,'#3f4144'],[.29,'#b7bab7'],[.5,'#97918b'],[1,'#85878c']])ridge.addColorStop(f,col);
   c.fillStyle=ridge;c.fillRect(x,0,44,n);
   for(const y of [17,348,731,1004]){
    const length=26+rnd()**2*198;
    for(let i=0;i<11;i++){
     const g=c.createLinearGradient(0,y,0,y+length);g.addColorStop(0,'#642907a7');g.addColorStop(1,'#70190a00');
     c.fillStyle=g;c.fillRect(x+6+rnd()*11,y,1+rnd()*2,rnd()*length);
    }
    c.fillStyle='#342d2b';c.beginPath();c.arc(x+10,y,3.6,0,tau);c.fill();
   }
  }
  for(let j=0;j<24000;j++){
   c.fillStyle=j%2?'#22111036':'#e2dbcb20';c.fillRect(rnd()*n,rnd()*n,1+2*rnd(),1+rnd()**9*32);
  }
  for(const y of [0,1024]){
   const f=c.createLinearGradient(0,y,0,y===0?135:770);
   f.addColorStop(0,'#441c11ef');f.addColorStop(1,'#6d412400');
   c.fillStyle=f;c.fillRect(0,0,n,n);
  }
 });
 tex.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.018,roughness:.67,metalness:.27});
}
const siding=tin();
const glass=new T.MeshPhysicalMaterial({color:0x566a7c,metalness:.24,transparent:true,opacity:.35,roughness:.17,depthWrite:false});
const interior=new T.MeshBasicMaterial({color:0xffbc68,toneMapped:false});
export function hut(g){
 const end=group(g,-1.859,1.36,0);end.rotation.y=-pi/2;
 part(end,sign,0xffffff,0,0,0,2.53,2.95,1,null,siding);
 box(end,dark,-.75,.43,.034,.818,.983,.056);
 part(end,sign,0xffffff,-.75,.43,.065,.788,.946,1,null,paint);
 for(const s of sides){
  for(const d of sides)cyl(end,steel,-.75+s*.364,.43+d*.434,.076,.019,.022,Z,hex);
  part(g,sign,0xffffff,0,1.405,s*1.314,3.55,2.86,1,[0,s<0?pi:0,0],siding);
  for(let i=-4;i<5;i++)box(g,iron,.4*i,2.78,s*1.363,.027,.282,.037,[s*.45,0,0]);
  for(let j=0;j<7;j++)cyl(g,iron,s*1.85,2.932,-1.28+j*.396,.019,.06,null,hex);
 }
 const entrance=group(g,1.859,1.35,0);entrance.rotation.y=pi/2;
 part(entrance,sign,0xffffff,0,0,0,2.53,2.95,1,null,siding);
 box(entrance,black,0,.31,.074,.732,.596,.065);
 box(entrance,0x504538,0,.31,.109,.687,.55,.012);
 for(let i=-2;i<=2;i++)cyl(entrance,steel,.134*i,.31,.142,.012,.64,null,tube);
 box(entrance,brass,0,-.105,.094,.341,.076,.025);
 for(const y of [-1.01,.69])box(entrance,black,.46,y,.092,.15,.064,.098);
 rod(entrance,iron,[-1.05,-1.35,.061],[-1.05,1.43,.061],.055);
 for(let j=0;j<3;j++)box(entrance,brass,-1.05,j-.97,.045,.16,.041,.186);
 // Armoured wiring, fuse panel with rain cap and a slatted intake.
 for(let i=0;i<2;i++){
  const x=.78+i*.086;
  cyl(end,iron,x,.45,.077,.026,1.92,null,tube);
  for(const y of [.036,.96])box(end,brass,x,y,.077,.117,.029,.087);
 }
 box(end,steel,.814,-.43,.094,.49,.631,.183);
 box(end,black,.814,-.43,.188,.43,.54,.015);
 box(end,iron,.814,-.43,.204,.404,.52,.023);
 box(end,dark,.814,-.094,.136,.561,.047,.33,[.17,0,0]);
 for(let j=0;j<6;j++)box(end,black,.814,-.32-j*.048,.224,.272,.022,.031,[.51,0,0]);
 for(let j=0;j<3;j++)cyl(end,black,.72+j*.094,-1.05,.076,.026,.703,null,tube);
 // Faded life ring on a wall bracket.
 const buoy=group(end,.863,.58,.141);
 part(buoy,rubber,0xb44212,0,0,0,.256,.256,.227);
 hoop(buoy,brass,0,0,0,.37);
 for(let k=0;k<4;k++){
  const strap=group(buoy);strap.rotation.z=(k+.5)*pi/2;
  panel(strap,0xefe0bf,.26,0,0,.177,.082,.161);
  rod(strap,pewter,[.32,0,0],[.381,0,0],.02);
 }
 // Through the windows: enamel desk lamp, mullions, filing shelves and radio.
 for(let s of sides){
  const inside=group(g,0,1.8,s*1.336);if(s<0)inside.rotation.y=pi;
  for(let j=-2;j<=2;j++){
   const x=j*.513;
   box(inside,j===-1?0x63442e:0x1d2429,x,0,.002,.483,1.078,.008);
   part(inside,sign,0xffffff,x,0,.088,.481,1.064,1,null,glass);
   for(const y of [-.478,.264])box(inside,iron,x,y,.086,.486,.027,.025);
   if(j===-1){
    cyl(inside,black,x,.31,.034,.014,.462);
    cyl(inside,0xffffff,x,.113,.044,.086,.098,null,hex,interior);
    cyl(inside,brass,x,.177,.046,.146,.154,null,cone);
    glow(inside,x,.047,.095,.97,0xff942f,1.53);
   }else{
    box(inside,iron,x,-.15,.042,.464,.036,.063);
    for(let i=0;i<5;i++){
     const h=.119+.14*sin(i+j)**2;
     box(inside,i%3?steel:brass,x-.165+.074*i,-.13+h*.5,.036,.058,h,.036);
    }
   }
   if(j===0||j===2){
    box(inside,dark,x,-.354,.038,.38,.205,.057);
    for(let i=0;i<5;i++)box(inside,black,x-.09,-.29-i*.027,.071,.16,.013,.009);
    cyl(inside,pewter,x+.107,-.344,.075,.042,.018,Z,hex);
   }
  }
 }
}
export function fender(g,x,s){
 const tire=group(g,x,-.254,s*3.985);tire.rotation.y=s<0?pi:0;
 part(tire,rubber,0x191a1c,0,-.036,0,.291,.291,.438);
 for(let j=0;j<22;j++){
  const t=j*tau/22;
  box(tire,dark,.382*cos(t),-.036+.382*sin(t),0,.024,.056,.154,[.29,0,t]);
 }
 hoop(tire,black,0,-.036,.113,.24);
 for(const d of sides){
  const eye=group(tire,d*.185,.216,.016);
  for(let j=0;j<5;j++)part(eye,link,iron,d*.012*j,.022*j,-.052*j,.049,.074,.048,[1.17,j%2?1.57:0,0]);
 }
}
const link=new T.TorusGeometry(1,.22,6,13);
export function bollard(g,x,z){
 const b=group(g,x,0,z);
 panel(b,iron,0,.037,0,.571,.066,.336);
 for(const s of sides){
  cyl(b,black,s*.137,.15,0,.078,.266,null,tube);
  cyl(b,brass,s*.137,.259,0,.107,.049,null,tube);
  for(const d of sides)cyl(b,steel,s*.229,.08,d*.121,.023,.044,null,hex);
 }
 for(let i=0;i<4;i++)part(b,link,0x927256,0,.107+i*.037,0,.238,.107,.089,[pi/2,0,0]);
}
