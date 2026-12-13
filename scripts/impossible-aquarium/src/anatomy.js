// Fish-local dimensions. All parts of the jaw share their edge vertices
// and the same displacement law, including the inside of the mouth.
import {v,mix,smooth,clamp,PI,TAU} from './base.js';
import {makeEye} from './eyes.js';

const sq=x=>x*x;
const bell=x=>Math.exp(-x*x);
const axes=v(1,0,0);
function normal(sample,s,t,flip=1){
 const a=sample(s+.00018,t).sub(sample(s-.00018,t));
 const b=sample(s,t+.00018).sub(sample(s,t-.00018));
 return a.cross(b).normalize().multiplyScalar(flip);
}

export function anatomy(kind,rows,eye,profile,skin,body){
 const copper=kind===1,silver=kind===0,goby=kind===3;
 const [ex,ey,er]=eye;
 const hinge=copper?.441:kind===7?.421:goby?.368:silver?.401:.39;
 const snout=rows.at(-1)[0];
 const mouthY=copper?-.024:kind===7?-.037:goby?.0015:silver?.006:-.038;
 const base=copper?.168:silver?.243:goby?.202:.206;
 const span=copper?.254:silver?.138:goby?.144:.235;
 const mid=copper?-.008:silver?.007:goby?.013:.014;
 function arc(f){
   return base+sq(f-.534)*(goby?.159:.188)-.007*Math.sin(f*5.1+.8);
 }
 function edge(f){return Math.pow(Math.max(0,Math.sin(PI*f)),.62)}
 // Lookup table sampled once per body. The lateral derivative stays
 // continuous at the scale of the finite-difference normals.
 const x0=rows[0][0];
 const sections=Array.from({length:1025},(_,i)=>profile(rows,i/1024));
 function rowAt(x){
   let a=0,b=1024;
   while(b>a+1){
     const k=(a+b)>>1;
     if(sections[k][0]<x)a=k;else b=k;
   }
   const A=sections[a],B=sections[b],t=clamp((x-A[0])/(B[0]-A[0]),0,1);
   return [clamp(x,x0,snout),mix(A[1],B[1],t),mix(A[2],B[2],t),mix(A[3],B[3],t)];
 }
 function width(row,y,shape=true){
   const [x,top,bot,half]=row;
   const c=clamp(2*(y-bot)/(top-bot)-1,-1,1);
   let z=half*Math.sqrt(1-c*c)*(1+.12*c);
   if(!shape)return z;
   z*=1.+.028*Math.sin((y-.028)*34)*smooth(.33,-.01,x);
   z*=1.-.097*bell((y-ey)/(1.31*er))*bell((x-ex)/(1.38*er));
   const k=(y-mid)/span+.51;
   if(k>0&&k<1)z-=.0034*bell((x-arc(k))/.018)*edge(k);
   if(goby)z*=1.+.057*bell((x-.287)/.096)*bell((y+.028)/.05);
   return Math.max(0,z);
 }
 function widthAt(x,y){return width(rowAt(x),y)}
 function plain(x,y){return width(rowAt(x),y,false)}
 function fit(x,y){
   const row=rowAt(x);
   y=clamp(y,row[2]+.0031,row[1]-.0021);
   return v(x,y,Math.max(.0005,width(row,y)-.0016));
 }
 const drive=x=>smooth(hinge,snout,x);
 const count=92,sides=36,mouthRise=goby?.014:silver?.0048:.0066;
 const tuck=1.+.072*bell(-.246/.191)-.041;
 function line(row){
   const [x,top,bot]=row,mid=(top+bot)*.5;
   const t=drive(x);
   return mix(mid,mouthY+(goby?-.005:.003)*Math.sin(t*PI),smooth(hinge-.028,snout-.019,x));
 }
 // Two hemi-ellipses meet at the oral commissure. The jaw influence is
 // exactly zero behind the corner of the mouth.
 for(const jaw of [1,-1]){
   const flank=(s,t)=>{
     const row=profile(rows,s),[x,top,bot]=row;
     const theta=t*PI;
     const c=Math.sin(theta),u=drive(x);
     let y=mix(line(row),jaw>0?top:bot,c);
     let z=width(row,y)*Math.sign(Math.cos(theta));
     z*=1.+u*(.072*bell((c-.246)/.191)-.041*bell(c/.122));
     // A soft transition from the shoulder to the median fin. The
     // cleithrum, lateral line and cleaner's contact patch stay put.
     if(!goby&&!silver&&c>.773){
       const blend=smooth(-.32,-.205,x)*smooth(jaw>0?.176:.068,jaw>0?.031:-.1,x);
       const lift=(copper?(jaw>0?.042:.031):kind===7?.059:jaw>0?.023:.011)*blend;
       y+=jaw*lift*smooth(.777,.998,c)**2;
       z*=1.-.146*blend*smooth(.841,1.,c);
     }
     return v(x,y,z);
   };
   skin(body,count,sides,0,(s,t)=>{
     const p=flank(s,t);
     const n=normal(flank,s,t,jaw);
     return [p,n,drive(p.x),Math.sin(PI*t),jaw];
   });
   // A rounded premaxilla and lower lip turn back toward the slit.
   const lip=(u,f)=>{
     const outer=flank(1,u),inner=flank(1,u>.5?1:0);
     const theta=PI*u,rad=Math.sin(theta);
     const h=outer.lerp(inner,1.-f);
     h.z=mix(inner.z*Math.abs(Math.cos(theta)),flank(1,u).z,f);
     h.x=snout+rad*((1-f*f)*mouthRise+.003* Math.sin(f*PI));
     h.x+=jaw*rad*(1.-f)*.00074;
     h.y+=jaw*(goby?.003:.0016)*rad*Math.sin(f*PI);
     return h;
   };
   skin(body,sides,10,3,(u,f)=>{
     const p=lip(u,f);
     const n=normal(lip,u,f,jaw);
     const base=normal(flank,1,u,jaw);
     n.lerp(base,Math.max(smooth(.48,.982,f),smooth(.18,.0,Math.sin(u*PI)))).normalize();
     return [p,n,f,f*Math.sin(u*PI),jaw];
   });
   // The caudal stalk is sealed against the translucent tail.
   skin(body,sides,2,0,(u,t)=>{
     const p=flank(0,u);
     const a=rows[0];p.y=mix(p.y,(a[1]+a[2])*.5,t);p.z*=1.-t;
     return [p,v(-1,0,0),0,1,jaw];
   });
 }
 // Use the very same section rings for the lips and the lining.
 let begin=count;
 while(begin>0&&profile(rows,begin/count)[0]>hinge)begin--;
 for(const sign of [-1,1]){
   skin(body,count-begin,8,12,(u,t)=>{
     const row=profile(rows,(begin+Math.round(u*(count-begin)))/count),x=row[0],y=line(row);
     const p=v(x,y,sign*(width(row,y)*mix(1,tuck,drive(x))-.002*drive(x)*Math.sin(PI*t)));
     return [p,v(0,0,sign),drive(x),1-Math.abs(2*t-1),2*t-1];
   });
 }
 const row=profile(rows,1),y=line(row);
 const lipW=width(row,y)*tuck;
 skin(body,sides,8,12,(u,t)=>{
   const a=u*PI,h=Math.sin(a),side=t*2-1;
   const bend=mouthRise+side*.00074-.004*Math.sin(t*PI);
   return [v(snout+h*bend,y,lipW*Math.cos(a)),axes,1,1-Math.abs(side),side];
 });
 const optic=makeEye(eye,kind,plain,skin,body,fit);

 for(const side of [-1,1]){
   // Free edge of the operculum with a thin rolled lip. The forward end
   // buries itself in the cheek so it can pivot without breaking the skin.
   function plate(u,f){
     const rear=arc(f),x=mix(rear,ex-.012-.013*edge(f),u);
     const y=mid+span*(f-.51);
     const base=widthAt(x,y);
     const lift=(.0036+.0048*bell((u-.127)/.173))*(1.-smooth(.107,.91,u));
     const height=base+lift*edge(f)-.0028*smooth(.55,.982,u)-.0014*(1.-edge(f));
     return v(x,y,side*Math.max(.0001,height));
   }
   skin(body,21,34,2,(u,f)=>{
     const p=plate(u,f);
     return [p,normal(plate,u,f,side),u,f,side];
   });
   // The underside folds into shadow just inside the gill slit.
   function fold(u,f){
     const p=plate(0,f);
     p.x+=.0045*u+.0013*Math.sin(u*PI);
     p.z-=side*(.0089*u+.003*Math.sin(u*PI));
     return p;
   }
   skin(body,7,34,14,(u,f)=>[fold(u,f),normal(fold,u,f,side),u,f,side]);

   // Small paired nares sunk into a raised, irregular rim.
   for(let i=0;i<2;i++){
     const h=copper?ex+.031+i*.0062:ex+er*(1.21+i*.24);
     const y=copper?ey-.027-i*.0043:ey-(goby?.027:.014)-.0042*i;
     const rr=(copper?.0024:.0029)*(i?.58:1);
     const nose=(u,j)=>{
       const a=TAU*u,r=j*1.9;
       const x=h+rr*r*Math.cos(a);
       const b=y+rr*r*(.72*Math.sin(a)-.16*Math.cos(a));
       const z=widthAt(x,b)+rr*(.174+.33*bell((r-.76)/.36)-.67*smooth(.97,1.68,r));
       return v(x,b,side*z);
     };
     skin(body,15,6,4,(u,f)=>[nose(u,f),normal(nose,u,f,-side),u,f,side]);
   }
 }
 return optic;
}

// Ventilation and sifting are separate movements. The mouth takes water
// in first, then an expansion travels through the cheek and the gill slit
// opens at the rear. Timing is individual and follows the free-running clock.
export const breathe=/*glsl*/`
 float cycle=time*(kind==3.?5.91:kind==0.?6.89:kind==1.?6.43:5.73)+
     7.36*variant+.526*sin(1.687*time+11.12*variant)+.24*sin(time*.713+kind);
 float draw=.5+.5*sin(cycle);
 float vent=.5+.5*sin(cycle-1.93);
 vent=vent*vent*(2.2-1.2*vent);
 float forage=kind==3.?pow(.5+.5*cos((time+.075)*2.36),2.26):0.;
 float gape=(kind==1.?.0041:kind==3.?.0068:kind==0.?.0034:.0046)*(.196+draw)+.0237*forage;
 if(feature.x==0.||feature.x==3.||feature.x==12.){
   float opens=(feature.x==3.?1.:feature.y)*gape;
   p.y+=opens*(.5*side-.26)*(1.-.47*feature.z*float(feature.x!=12.));
   p.x-=opens*(.177-.138*side);
   if(feature.x<=3.||feature.x==12.){
     float chin=smoothstep(.187,.35,p.x)*(1.-smoothstep(.404,.475,p.x));
     float cheek=chin*(1.-smoothstep(-.06,.061,p.y))*(1.-smoothstep(.422,.482,p.x));
     p.z+=sign(p.z)*.0021*cheek*(.18+draw)*(1.-smoothstep(.41,.47,p.x));
     p.y-=cheek*(.0021*draw+.0051*forage);
   }
 }else if(feature.x==2.||feature.x==14.){
   float lip=1.-feature.y;
   float sweep=pow(max(0.,sin(3.14159265*feature.z)),.73);
   float strength=kind==3.?.0128:kind==1.?.0106:kind==0.?.0081:.0139;
   float amount=(.0006+strength*vent+.0065*forage)*sweep;
   p.z+=side*amount*lip*lip;
   p.x+=amount*(.315+.17*vent)*lip;
   p.y-=.189*amount*lip;
   n.x+=amount*side*n.z*lip*17.;
 }
`;
