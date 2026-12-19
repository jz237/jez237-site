// Fish-local dimensions. All parts of the jaw share their edge vertices
// and the same displacement law, including the inside of the mouth.
import {v,mix,smooth,clamp,PI,TAU} from './base.js';
import {plan,arcAt,muscle} from './profiles.js';
import {makeEye} from './eyes.js';

const sq=x=>x*x;
const bell=x=>Math.exp(-x*x);
const axes=v(1,0,0);
function normal(sample,s,t,flip=1){
 const a=sample(s+.00018,t).sub(sample(s-.00018,t));
 const b=sample(s,t+.00018).sub(sample(s,t-.00018));
 return a.cross(b).normalize().multiplyScalar(flip);
}

export function seatTail(p,rows,kind){
 const [end,upper,lower]=rows[0];
 const edge=1.-smooth(end,end+.062,p.x);
 const y=clamp(2*(p.y-lower)/(upper-lower)-1,-1,1);
 const fringe=.0018*Math.cos(y*17.3)+.0014*Math.sin(y*8.7);
 const taper=kind===0?.0118:kind===3?.016:kind===2?.013:.015;
 p.x-=edge*(.002+taper*(1.-y*y)+fringe);
 p.z*=1.-edge*(kind===1?.86:.814);
 return edge;
}
export function anatomy(kind,rows,eye,profile,skin,body,small=false){
 const copper=kind===1,silver=kind===0,goby=kind===3;
 const [ex,ey,er]=eye;
 const chart=plan(kind);
 const [hinge,mouthY,corner,mouthRise]=chart.muzzle;
 const snout=rows.at(-1)[0];
 const {span,mid}=chart.tissue;
 function arc(f){
   return arcAt(kind,f);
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
   let z=muscle(kind,x,y,top,bot,half);
   if(!shape)return z;
   z*=1.-.097*bell((y-ey)/(1.31*er))*bell((x-ex)/(1.38*er));
   const k=(y-mid)/span+.51;
   // Continue the groove only while there is enough tissue for it.
   // Pinching both sides to the midline leaves no surface normal.
   if(k>0&&k<1)z-=Math.min(.694*z,.0034*bell((x-arc(k))/.018)*edge(k));
   return Math.max(0,z);
 }
 function widthAt(x,y){return width(rowAt(x),y)}
 function plain(x,y){return width(rowAt(x),y,false)}
 function brow(x,z,t){
   const bridge=.0092*bell((x-ex)/.047)*bell(z/.027);
   const orbit=.0098*bell((x-ex)/.034)*bell((Math.abs(z)-.032)/.021);
   return (bridge-orbit)*smooth(.38,.893,t);
 }
 function fit(x,y,origin){
   const row=rowAt(x);
   y=clamp(y,row[2]+.0031,row[1]-.0021);
   let z=Math.max(.0005,width(row,y)-.0016);
   // The bridge on a high-set eye falls between the two sockets.
   // Seat the outside of the lid in this same depressed surface.
   if(goby){
     const base=line(row);
     const crown=smooth(ey-.007,ey+.019,origin.y);
     z=mix(z,Math.max(.007,.88*origin.z),crown);
     y-=brow(x,z,(y-base)/(row[1]-base))+.0033*smooth(ey-.03,ey,y);
   }
   return v(x,y,z);
 }
 const drive=x=>smooth(hinge,snout,x);
 const count=small?39:128,sides=small?16:48;
 const tuck=1.+.072*bell(-.246/.191)-.041;
 function line(row){
   const [x,top,bot]=row,mid=(top+bot)*.5;
   const t=drive(x);
   const level=mix(corner,mouthY,t)+(goby?-.003:.0027)*Math.sin(t*PI);
   const h=(top-bot)*.14;
   return clamp(mix(mid,level,smooth(hinge-.043,hinge,x)),bot+h,top-h);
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
     if(goby&&jaw>0)y-=brow(x,z,c);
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
     if(goby)h.x+=.0049*rad*rad*(1-f);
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
   const bend=mouthRise+side*.00074+(goby?.0049*h:0)-(goby?.0147:.004)*Math.sin(t*PI);
   return [v(snout+h*bend,y,lipW*Math.cos(a)),axes,1,1-Math.abs(side),side];
 });
 const optic=makeEye(eye,kind,plain,skin,body,fit);

 for(const side of [-1,1]){
   // Free edge of the operculum with a thin rolled lip. The forward end
   // buries itself in the cheek so it can pivot without breaking the skin.
   function plate(u,f){
     const rear=arc(f),x=mix(rear,ex-(silver?.044:.012)-.013*edge(f),u);
     const row=rowAt(x);
     const y=clamp(mid+span*(f-.51),row[2]+.0056,row[1]-.0056);
     const base=width(row,y);
     const lift=(kind===2?1.:silver?.538:.687)*(.0036+.0048*bell((u-.127)/.173))*(1.-smooth(.107,.91,u));
     const height=base+lift*edge(f)-.0028*smooth(.55,.982,u)-.0014*(1.-edge(f));
     return v(x,y,side*Math.max(.0001,height));
   }
   skin(body,31,42,2,(u,f)=>{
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
   skin(body,7,42,14,(u,f)=>[fold(u,f),normal(fold,u,f,side),u,f,side]);

   // The small folded spine lies in a groove on either side of a
   // tang’s tail stalk. The narrow white sheath on the yellow tang
   // and the fold inside the regal tang’s yellow wedge have their own
   // volume, including a broad foot and a fine edge facing the head.
   if(kind===7||kind===2||kind===10){
     const lemon=kind===7,black=kind===10;
     const fold=(u,f)=>{
       const span=Math.max(.001,Math.sin(PI*clamp(u,0,1)))**.726;
       const t=2*f-1;
       const x=black?248+77*u:lemon?304+70*u:336+101*u;
       const line=black?580.7-1.47*span+.44*u:lemon?570.6-1.16*span+.45*u:471.6+.91*span-1.67*u;
       const extent=(black?11.47:lemon?9.61:8.79)*(.09+.91*span)*(1.18-.34*u);
       const [a,b]=chart.at(x,line-t*extent);
       const band=.5+.5*Math.cos(PI*t);
       const rim=bell((t+.091-.126*u)/.224);
       const height=(lemon?.0027:.00194)*(band+.411*rim)*span;
       const tuck=.00076*smooth(.746,1,Math.max(Math.abs(t),Math.abs(2*u-1)));
       const z=widthAt(a,b);
       const point=v(a,b,side*z);
       seatTail(point,rows,kind);
       point.z+=side*(height-.00063-tuck);
       return point;
     };
     skin(body,small?10:34,small?6:15,16,(u,f)=>[fold(u,f),normal(fold,u,f,side),u,f,side]);
   }
   // Small paired nares sunk into a raised, irregular rim.
   for(let i=0;i<2;i++){
     const h=copper?ex+.034+i*.0062:ex+er*(kind===2?1.402+i*.174:1.308+i*.207);
     const y=copper?ey-.024-i*.004:ey-(goby?.028:kind===10?.036:kind===2?.019:silver?-.005:.014)-.0032*i;
     const rr=(copper?.0017:silver?.00184:.00225)*(i?.61:1);
     const nose=(u,j)=>{
       const a=TAU*u,r=j*1.9;
       const x=h+rr*r*Math.cos(a);
       const b=y+rr*r*(.72*Math.sin(a)-.16*Math.cos(a));
       const z=widthAt(x,b)+rr*(.174+.33*bell((r-.76)/.36)-.67*smooth(.97,1.68,r));
       return v(x,b,side*z);
     };
     skin(body,15,6,4,(u,f)=>[nose(u,f),normal(nose,u,Math.max(.002,f),-side),u,f,side]);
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
 #ifndef SCHOOL
 cycle+=respiration.x;
 #endif
 float draw=.5+.5*sin(cycle);
 float vent=.5+.5*sin(cycle-1.93);
 vent=vent*vent*(2.2-1.2*vent);
 #ifndef SCHOOL
 // Keep the cleaner's physical contact patch in sync with flank().
 if(kind!=2.){
   vent*=1.+.156*respiration.y;
   draw*=1.+.12*respiration.y;
 }
 #endif
 if(kind!=2.)vent*=1.12+.088*sin(.84*time+variant*19.);
 float forage=0.,fill=0.,flow=0.;
 #ifndef SCHOOL
 if(kind==3.){
   forage=scoop.x;fill=scoop.y;flow=scoop.z;
 }
 #endif
 #ifdef SCHOOL
 vent*=.94+.21*speed;
 #endif
 float gape=(kind==1.?.0041:kind==3.?.0068:kind==0.?.0034:.0046)*(.196+draw)+.0397*forage;
 #ifndef SCHOOL
 gape=mix(gape,nibble.y,nibble.x);
 #endif
 if(feature.x==0.||feature.x==3.||feature.x==12.){
   float influence=feature.x==3.?1.:feature.y;
   float opens=influence*gape;
   #ifndef SCHOOL
   p.x+=influence*nibble.x*nibble.z;
   #endif
   // The jaw is most mobile at the centre. Skin, oral lining and both
   // lips all gather towards the corners of the same aperture.
   if(kind==3.)opens*=1.-.693*smoothstep(.402,.488,p.x)*smoothstep(.003,.043,abs(p.z));
   p.y+=opens*(.5*side-.26)*(1.-.47*feature.z*float(feature.x!=12.));
   p.x-=opens*(.177-.138*side);
   if(feature.x<=3.||feature.x==12.){
     float chin=smoothstep(.187,.35,p.x)*(1.-smoothstep(.404,.475,p.x));
     float cheek=chin*(1.-smoothstep(-.06,.061,p.y))*(1.-smoothstep(.422,.482,p.x));
     p.z+=sign(p.z)*.0021*cheek*(.18+draw)*(1.-smoothstep(.41,.47,p.x));
     p.y-=cheek*(.0021*draw+.0051*forage);
     p.z+=sign(p.z)*.0061*cheek*fill;
   }
 }else if(feature.x==2.||feature.x==14.){
   float lip=1.-feature.y;
   float sweep=pow(max(0.,sin(3.14159265*feature.z)),.73);
   float strength=kind==3.?.0128:kind==1.?.0106:kind==0.?.0081:.0139;
   float amount=(.0006+strength*vent+.0032*fill+.0136*flow)*sweep;
   p.z+=side*.0061*fill*lip*sweep;
   p.z+=side*amount*lip*lip;
   p.x+=amount*(.315+.17*vent)*lip;
   p.y-=.189*amount*lip;
   n.x+=amount*side*n.z*lip*17.;
 }
`;
