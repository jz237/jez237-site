// Individual shop displays sit behind separate pieces of plate glass. Looking
// along a window brings its jamb and the little counter card in front of the stock.
import * as T from 'three';
import {Batch,paint,mat,texture,basic} from './batch.js';
import {finery} from './milliner.js';
import {workshop} from './watchmaker.js';
import {shelves} from './display.js';
import {dress} from './silk.js';
import {counter} from './inlay.js';
import {cameraStand} from './cameras.js';
import {optics} from './optical.js';
import {inside,roomDepth} from './recess.js';
import {line,random} from './grain.js';

const stock=[
 ['cameraBay','FILM DEVELOPED','Leave rolls before 8:00','PRINTS   •   3¢'],
 ['roseBay','READY ON TUESDAY','Silks finished by hand','No. 417'],
 ['watchBay','RINGS • WATCHES','Inscriptions while you wait','GOLD 14 K'],
 ['newsBay','U.S. MAIL','Last collection — 9 AM','AIR MAIL  8¢'],
 ['fareBay','CITY HALL • No. 17','Last morning car at nine','ONE FARE'],
 ['shelfBay','OLD & RARE BOOKS','Maps of the old city','FROM   10¢'],
 ['loafBay','FRESH CORN BREAD','First batch at seven','10¢   •   LOAF'],
 ['posyBay','WEDDING FLOWERS','Held until nine','R. BELL'],
 ['tonicBay','THE APOTHECARY','Orders delivered by bicycle','OPEN NIGHTS'],
 ['repairBay','FOR COLLECTION','A pair of wedding bands','W   +   R'],
 ['foyerBay','MARKET HOTEL','Rooms with bath','$2   •   NIGHT'],
 ['lunchBay','PIE AND COFFEE','Home baked every morning','15¢'],
 ['fruitBay','JUNE SPECIAL','Fresh from the orchard','2 LBS.  25¢'],
 ['bankBay','SAVINGS & LOAN','Passbook accounts','OPEN AT  9']
];
function cards(){
 const r=random(85);
 return mat(paint(1536,1792,(g,width,h)=>{
  const w=768;
  for(const [i,[key,name,line2,rate]] of stock.entries()){
   g.save();g.translate(i%2*w,Math.floor(i/2)*256);
   g.fillStyle=i===1?'#eae5ce':'#efe0bd';g.fillRect(0,0,w,256);
   g.lineWidth=3;
   g.strokeStyle=g.fillStyle=i%2?'#1c343c':'#422019';
   g.strokeRect(11,9,w-22,238);g.lineWidth=1;g.strokeRect(17,15,w-34,226);
   g.textAlign='center';g.font='67px Block';g.fillText(name,w/2,85,w-66);
   g.font='51px Caslon';g.fillText(line2,w/2,155,w-54);
   g.font='bold 45px Georgia';g.fillStyle='#972b22';g.fillText(rate,w/2,218,w-72);
   line(g,'#6f4a2e',46,108,w-46,108,1.9);
   g.restore()
  }
  for(let j=0;j<52654;j++){
   g.fillStyle=r()>.48?'#7e5f3b2f':'#fff6c93b';
   g.fillRect(r()*width,r()*h,r()*4,1+r())
  }
 }));
}
export async function cases(compact){
 const [displays,extra,kit]=await Promise.all([shelves([...stock,['bareRoom'],['jewelryRoom']],compact),
  texture('scene/benchRoom.webp',false,6),texture('scene/optical.webp',false,7)]);
 const fittings=counter();
 const lab=basic(kit);let shop;
 fittings.parts=basic(extra,{side:T.DoubleSide,alphaTest:.46});
 const card=cards(),brass=0xc39a5a,ebony=0x302017;
 let bench;
 const windows=[];
 function fit(b,i,x,y,w,h,frame,across){
  const light=0xfaffff,z=.259,lo=y-h*.5;
  // Velvet returns and an unlit strip at the top of each case.
  const deep=roomDepth(i);
  const inner=deep?w-.025:Math.min(w-.025,1.60*h),aw=inner*.5;
  const crop=Math.max(0,.5*(1-inner/h/1.25));
  const at=new T.Vector3(x,y,.033).applyMatrix4(b.basis);
  const photo=i===0?null:displays.place(i===16?0:i,at);
  if(i===0){
   inside(b,i,x,y,w,h,lab,optics.room);
   shop=[b.basis.clone(),x,lo,w,kit,across,compact]
  }else if(i===1){
   inside(b,i,x,y,w,h,displays.place(14,at));
   const display=new Batch(b.flat,6.93);display.basis=b.basis;windows.push([display,'Silk & millinery']);
   dress(display,x,lo,photo,fittings);finery(display,x,lo,fittings)
  }else if(i===9){
   inside(b,i,x,y,w,h,displays.place(15,at));
   const display=new Batch(b.flat,5.57);display.basis=b.basis;windows.push([display,'The ring counter']);
   bench=workshop(display,x,lo,w,h,photo,fittings)
  }else if(deep)inside(b,i,x,y,w,h,photo);
  else{
   b.box(x,y,.024,w,h,.012,ebony);
   b.plane(x,y,.033,inner,h,light,photo,null,[crop,0,1-2*crop,1]);
  }
  for(const s of [-1,1]){
   const u=x+s*aw;
   if(w>inner+.05){
    const gap=(w-inner)*.5;
    for(let j=0;j<9;j++){
     const c=[0x31231b,0x413127,0x3a2a20,0x553629][j%4];
     b.box(u+s*gap*(j+.5)/9,y,.055,gap/9,h,.044,c)
    }
    b.box(u+s*gap*.78,y,.095,.029,h,.024,brass);
   }
   b.box(u,y,z*.51,.06,h+.08,z,frame);
   b.box(u,y,z+.008,.028,h+.05,.019,brass);
   b.box(x,y+s*h*.5,z*.53,w+.05,.064,z,frame);
   b.box(x,y+s*(h*.5-.04),z,w,.017,.031,brass);
   b.box(x,y+s*(h*.5-.021),.141,w,.013,.21,ebony);
  }
  b.box(x,lo-.04,.199,w+.11,.086,.411,frame);
  b.box(x,lo-.069,.399,w+.126,.017,.023,brass);
  if(i===16)return z-.031;
  const cx=x+aw*(i===9?.314:i%2?.63:-.61),cy=lo+.176;
  const cw=Math.min(.568,inner*.269),ch=cw*.333;
  b.box(cx,lo+.046,.164,cw*.5,.048,.1,ebony);
  b.box(cx,cy-.09,.164,.02,.149,.021,brass);
  b.box(cx,cy,.164,cw+.024,ch+.024,.025,brass);
  b.plane(cx,cy,.18,cw,ch,0xfffaef,card,null,[.002+.5*(i%2),1-(1+Math.floor(i/2))/7+.001,.496,1/7-.002]);
  return z-.031
 }
 return {fit,...displays,shop:scene=>cameraStand(scene,...shop),mount:root=>{
  for(const [display,name]of windows)display.flush(root).name=name;
  return bench(root)
 }}
}
