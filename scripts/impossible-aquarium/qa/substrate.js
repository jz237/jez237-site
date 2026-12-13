// Read actual shell and rubble geometry on the sand bed. Each patch
// carries an independent phase so pieces of one shell stay together.
import {scatter} from './src/fragments.js';
w.mobile=!!process.env.MOBILE;
const clusters=scatter(w,r).filter(m=>m.name.endsWith('_0'));
const sites=[];
let pieces=0,points=0,skipped=0,invalid=0,miss=0,gapMax=0;
const z=v(),a=v();
let satellites=0,chipMiss=0,chipBuried=0,chipGap=-10;
const body=[];
function check(grains){
 const {position,life}=grains.attributes;
 let min=1,max=-1,active=false;
 const end=()=>{
   if(!active)return;
   satellites++;
   if(min>0)chipMiss++;
   if(max<0)chipBuried++;
   chipGap=Math.max(chipGap,min);
 };
 for(let i=0;i<position.count;i++){
   const small=life.getX(i)===9&&Math.abs(life.getZ(i)+2.16)<.00001;
   if(!small||(active&&life.getY(i)<life.getY(i-1))){
     end();min=1;max=-1;active=false;
   }
   if(!small)continue;
   active=true;
   z.fromBufferAttribute(position,i);
   const h=z.y-r.sandSkin(z.x,z.z);
   min=Math.min(min,h);max=Math.max(max,h);
 }
 end();
}
for(const {geometry} of clusters){
 check(geometry);
 const {position,normal,life}=geometry.attributes;
 let j=0;
 while(j<position.count){
   const start=j,phase=life.getW(j),block=life.getX(j);
   while(j<position.count&&phase===life.getW(j)&&block===life.getX(j))j++;
   if(block!==9||j-start<11)continue;
   const root=new T.Box3();
   let lowest=5,highest=-5;
   for(let k=start;k<j;k++){
     z.fromBufferAttribute(position,k);a.fromBufferAttribute(normal,k);
     if(!Number.isFinite(a.lengthSq()+z.lengthSq())||Math.abs(a.lengthSq()-1.)>.001)invalid++;
     points++;
     if(Math.abs(life.getZ(k)+2.16)<.00001)continue;
     root.expandByPoint(z);
     const h=z.y-r.sandSkin(z.x,z.z);
     lowest=Math.min(lowest,h);highest=Math.max(highest,h);
   }
   const aim=root.getCenter(v());
   const {x,y,z:depth}=aim;
   if(y>-3.24||y< -5.28||highest>.15||highest<.00011){skipped++;continue}
   pieces++;
   gapMax=Math.max(gapMax,lowest);
   if(lowest>0){miss++;body.push({aim,lowest,highest,phase})}
   const reach=Math.hypot(x+.04,depth-1.726);
   const size=root.getSize(v()).length();
   const pos=v(x-.36*size,y+.94*size,depth+1.391*size);
   const info={x,y,z:depth,reach,start,count:j-start,size,highest,lowest,phase,shot:[pos.toArray(),aim.toArray(),47,165,0]};
   sites.push(info);
 }
}
sites.sort((a,b)=>a.reach-b.reach);
const result={mobile:w.mobile,pieces,points,skipped,gapMax,miss,invalid,satellites,chipMiss,chipBuried,chipGap};
if(process.env.SHORT)console.log(result,body.slice(0,2));
else console.log(JSON.stringify({...result,sites}));
if(invalid||chipMiss||miss||!pieces||!satellites)process.exitCode=1;
