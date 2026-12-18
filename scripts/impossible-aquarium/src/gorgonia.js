// The primary veins form a pleated sheet. Finer branches fuse with a
// neighbour where they touch. Both sides carry rows of feeding polyps.
import * as T from 'three';
import {exposed,count,skin,sub} from './sclerites.js';
import {fringe} from './pinnules.js';
import {v,col,TAU,up,mix,smooth,rng,PI} from './base.js';
import {Growth} from './growth.js';

const pigments=[0xcb3423,0xad1b58,0xf1581b,0x7e34a3,0xd98922,0xab2113,0xce223e];
const flame=[0xff7841,0xff69ac,0xffab4a,0xe2a0ff,0xfcb963,0xff552e,0xff6672];
const horn=col(0x523322),milk=col(0xffefcd);
const radial=(a)=>v(Math.cos(a),0,Math.sin(a));

// Reconstruct the triangle under the polyp at all three sampling
// distances. At a bend the chord across two rings can lie well below
// the original skin. Do not let the little mouths float above it.
function anchor(B,form,leaf,grade){
 const [first,K,N,width,rows]=form;
 const use=rows||null;
 const s=leaf.layer;
 let u0=Math.floor(s),u1=u0+1;
 if(use){
   let j=1;
   while(j<use.length-1&&s>use[j])j++;
   u0=use[j-1];u1=use[j];
 }
 const t=Math.max(.0,Math.min(1.,(s-u0)/(u1-u0)));
 const turn=leaf.turn*K;
 let l=0,h=1;
 for(let i=0;i<width;i++){
    h=Math.round((i+1)*K/width);
    if(turn<=h)break;
    l=h;
 }
 const x=(turn-l)/(h-l);
 const a=first+u0*K,b=first+u1*K;
 const left=a+l,right=b+h%K,mid=x>t?a+h%K:b+l;
 const wa=1.-Math.max(x,t),wc=Math.min(x,t),wb=1.-wa-wc;
 const p=B.p,src=B.life;
 const f=T.DataUtils.fromHalfFloat;
 const flex=f(src[4*left+2])*wa+f(src[4*mid+2])*wb+f(src[4*right+2])*wc;
 const q=leaf.point,hole=leaf.height*.212;
 q.set(
    p[3*left]*wa+p[3*mid]*wb+p[3*right]*wc,
    p[3*left+1]*wa+p[3*mid+1]*wb+p[3*right+1]*wc,
    p[3*left+2]*wa+p[3*mid+2]*wb+p[3*right+2]*wc
 ).addScaledVector(leaf.out,-hole);
 if(grade===0)leaf.flex=flex;
 else {
   const j=4*(grade-1);
   q.toArray(leaf.coarse,j);leaf.coarse[j+3]=flex;
 }
}

export function fan(rock,R,p,n,S,index,patch,yaw){
 const color=col(pigments[index%7]),tip=col(flame[index%7]);
 const seed=R(),u=radial(yaw),w=radial(yaw+PI*.5),rise=up.clone().lerp(n,.28).normalize();
 const bend=R(-.24,.24);
 const web=rng((seed*20713746)|0),tissue=rng((seed*318413)|0);
 const cap=tip.clone().lerp(milk,web(.25,.69));
 const flow=.112*S;
 const fineWeb=S>1.69;
 const position=(x,h)=>p.clone().addScaledVector(rise,h*S).addScaledVector(u,(x+h*h*bend)*S)
    .addScaledVector(w,S*(.062*Math.sin(x*8.+2.25*h)+.021*Math.sin(h*16.+x*9.))*h);
 const forks=[],strands=[],nodes=[],buds=[];
 let total=0;
 function stem(a,m,b,y,z,wide,narrow,order,c0,c1){
   const K=order>=5?11:order>=2?9:order>=0?8:fineWeb?8:5;
   const rows=order>=3||order<0&&fineWeb?9:5;
   const fine=fineWeb&&exposed(a,m,b);
   total+=fine?count(rows):K*(rows+(order>=0?4:2));
   strands.push({a,m,b,y,z,wide,narrow,order,c0,c1,K,rows,fine});
 }
 function arm(x,y,angle,len,width,k,shade,root){
   const a=angle*.91+R(-.11,.11);
   const X=x+len*Math.sin(a),Y=y+len*Math.cos(a);
   const last=position(X,Y);
   const mid=position(mix(x,X,.54)+len*R(-.11,.11),mix(y,Y,.55));
   const c=color.clone().lerp(tip,.296*(1.-k/6)*web(.21,1.36)).multiplyScalar(shade*web(.862,1.17));
   const tint=c.clone().lerp(tip,k<=0?.429:.122);
   const size=width*S*web(.561,.734);
   stem(root,mid,last,y,Y,size*1.049,size*(k<=0?.455:.852),k,c,tint);
   // New side shoots join the web with their proximal end exactly on
   // the mid or quarter ring of their parent.
   if(k<=4){
     const side=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(rise,-Math.sin(a)).normalize();
     const startSign=web()<.5?-1:1;
     for(let j=0;j<(k===0?2:k>=2?3:1);j++){
       const f=j===0?.5:j===1?.75:.25;
       const source=root.clone().multiplyScalar((1.-f)*(1.-2.*f)).addScaledVector(mid,4*f*(1.-f)).addScaledVector(last,f*(2.*f-1.));
       const high=mix(y,Y,f);
       const step=web(.013,.034)*(k>=2?1.274:.961)*S;
       const sign=j===0?startSign:-startSign;
       let end=source.clone().addScaledVector(last.clone().sub(root),web(.116,.392)).addScaledVector(side,sign*step)
          .addScaledVector(w,S*web(-.003,.004));
       let upper=high+end.clone().sub(source).dot(rise)/S;
       let sz=web(.00125,.00261)*S;
       const cross=source.clone().lerp(end,.514).addScaledVector(side,web(-.004,.004)*S).addScaledVector(rise,web(-.005,.005)*S);
       stem(source,cross,end,high,upper,sz,sz*web(.45,.839),-1,c,tint);
       nodes.push({pos:end,h:upper,c:tint});
     }
   }
   if(k>0){
     let turn=R(.27,.67);
     arm(X,Y,a-turn,len*R(.68,.87),width*.82,k-1,Math.min(1.,shade*1.25),last);
     arm(X,Y,a+turn,len*R(.68,.85),width*.81,k-1,Math.min(1.,shade*1.26),last);
     if(k>1&&R()<.18)arm(mix(x,X,.54),mix(y,Y,.55),a+(R()<.5?1:-1)*.89,len*.73,width*.48,k-2,shade*1.42,mid);
   }else forks.push({pos:last,h:Y,c:tint});
 }
 const top=position(0,.216),foot=position(0,.108);
 stem(p,foot,top,0,.216,.034*S,.012*S,7,horn,color);
 for(let i=-2;i<=2;i++){
   const y=.11+.04*(2-Math.abs(i));
   arm(0,y,i*.675,R(.162,.245),.014,S>.85?6:4,.643,position(0,y));
 }
 // Keep the same sequence of primary growth sites elsewhere on the reef.
 for(let i=1;i<forks.length;i++){
   const a=forks[i-1],b=forks[i];
   if(a.pos.distanceTo(b.pos)<.085*S&&R()<.59)
     stem(a.pos,a.pos.clone().lerp(b.pos,.5).addScaledVector(rise,web(-.01,.01)*S),b.pos,a.h,b.h,.00164*S,.00143*S,-2,a.c,b.c);
 }
 // Truncate some bridges to preserve irregular windows in the fan.
 const spacing=S*.082,cells=new Map(),cell=(x,y)=>x+113*y;
 const points=nodes.concat(forks);
 for(const a of points){
   const pos=a.pos.clone().sub(p);
   const i=Math.floor(pos.dot(u)/spacing),j=Math.floor(a.h*S/spacing);
   let left=null,right=null,dl=spacing**2,dr=dl;
   for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
     const c=cells.get(cell(i+x,j+y));
     if(c)for(const b of c){
       const d=a.pos.distanceToSquared(b.pos);
       if(d<S*S*.000192||d>spacing**2)continue;
       if(a.h>b.h){if(d<dl){dl=d;left=b}}
       else if(d<dr){dr=d;right=b}
     }
   }
   for(const b of [left,right])if(b&&web()<(.862-.26*smooth(.72,.93,a.h))){
     const k=web(.00103,.00192)*S;
     const m=a.pos.clone().lerp(b.pos,.516).addScaledVector(rise,web(-.007,.007)*S).addScaledVector(w,web(-.005,.005)*S);
     stem(a.pos,m,b.pos,a.h,b.h,k,k*web(.73,1.27),-2,a.c,b.c);
   }
   const key=cell(i,j);
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(a);
 }
 lay();
 function lay(){
   const B=new Growth(total),q=v(),point=v(),tangent=v(),lateral=v(),depth=v(),dye=col(0),surface=col(0);
   const across=v(),arc=v(),arch=v();
   for(const {a,m,b,y,z,wide,narrow,order,c0,c1,K,rows,fine} of strands){
     const base=buds.length;
     const begin=B.count,primary=order>=0,raised=order>2;
     const jitter=tissue(0,TAU);
     const span=a.distanceTo(b);
     across.subVectors(b,a).cross(w).normalize();
     const bend=wide*(primary?.361:1.35)+span*(primary?.016:.038);
     arc.copy(across).multiplyScalar(Math.sin(jitter)*bend).addScaledVector(w,.526*Math.cos(jitter)*bend);
     arch.copy(w).multiplyScalar(.67*wide*Math.sin(1.764*jitter)).addScaledVector(across,bend*.217*Math.cos(1.4*jitter));
     const caps=primary||fine?2:1;
     const first=-caps,end=rows+caps,profile=fine?[]:null;
     let last=v(),r0=0;
     for(let j=first;j<end;j++){
       const slot=Math.min(rows-1,Math.max(0,j));
       const s=slot/(rows-1),h=mix(y,z,s);
       point.copy(a).multiplyScalar((1.-s)*(1.-2*s)).addScaledVector(m,4*s*(1.-s)).addScaledVector(b,s*(2*s-1.));
       tangent.copy(a).multiplyScalar(4*s-3).addScaledVector(m,4-8*s).addScaledVector(b,4*s-1);
       if(!primary){
          // Shift the centre of a bridge with an analytic bend. Turn each
          // ring perpendicular to that same bent axis, including at the join.
          point.addScaledVector(arc,Math.sin(TAU*s)).addScaledVector(arch,Math.sin(PI*s));
          tangent.addScaledVector(arc,TAU*Math.cos(TAU*s)).addScaledVector(arch,PI*Math.cos(PI*s));
       }
       tangent.normalize();
       if(j===first)lateral.crossVectors(tangent,w).normalize();
       else lateral.addScaledVector(tangent,-lateral.dot(tangent)).normalize();
       depth.crossVectors(tangent,lateral);
       // Rounded, overlapping shoulders seal a junction even as adjacent
       // branches bend. Keep the lateral attachments on the growth rings.
       const ridge=.421+.38*Math.cos(3.*PI*s+jitter)+.163*Math.cos(8.*PI*s-jitter);
       const shoulder=Math.pow(Math.abs(2.*s-1.),3.);
       const size=mix(wide,narrow,s)*(primary?.934+.129*ridge:.583+.207*ridge+.358*shoulder);
       const distance=j-slot;
       const r=size*(Math.abs(distance)===caps?.009:distance?.78:tissue(.909,1.074));
       if(distance)point.addScaledVector(tangent,size*distance*(caps===2?.527:.756));
       if(!primary&&j<=0)point.addScaledVector(tangent,-size*.847);
       if(!primary&&j>=rows-1)point.addScaledVector(tangent,size*.816);
       if(j>0&&j<rows-1){
         if(order>2&&j%2===1){
           point.addScaledVector(depth,r*tissue(-.28,.28)).addScaledVector(lateral,r*tissue(-.18,.18));
         }
       }
       // Preserve the growth sequence on adjoining stems when adding
       // the small rounded ends to the lateral twigs.
       const closure=!primary&&distance!==0;
       dye.copy(c0).lerp(c1,s).lerp(horn,.049+.133*ridge).multiplyScalar((closure?.978:tissue(.833,1.034))*(.783+.296*ridge));
       if(fine)profile.push({p:point.clone(),u:lateral.clone(),z:depth.clone(),s,h,r,dye:dye.clone()});
       for(let i=0;i<K;i++){
         const phi=TAU*i/K;
         const thickness=r*(1.+.097*Math.sin(3*phi+4*s+jitter)+.049*Math.cos(5*phi-4*s));
         q.copy(point).addScaledVector(lateral,Math.cos(phi)*thickness*1.08).addScaledVector(depth,.813*Math.sin(phi)*thickness);
         surface.copy(dye).multiplyScalar(closure?1:tissue(.924,1.132));
         if(!fine)B.sample(q,surface,2,h,flow*h*h,seed);
       }
       if(j>0&&j<rows&&h>.133&&(primary||tissue()<(order===-1?.73:fineWeb?.51:.273))){
         const dist=last.distanceTo(point);
         let count=Math.floor(dist/(raised?.0067:primary?.0091:order===-1?.017:.0235)+tissue());
         for(let k=0;k<count;k++){
           const t=(k+tissue(.18,.82))/count,rad=mix(r0,r,t);
           const spin=raised?TAU*.381966*(j*count+k):((j+k)%2)*PI;
           const az=spin+tissue(-.64,.64)+(raised?jitter:0);
           const out=lateral.clone().multiplyScalar(Math.cos(az)).addScaledVector(depth,Math.sin(az)).addScaledVector(tangent,tissue(.06,.561)).normalize();
           const sz=Math.min(rad*(primary?1.2:1.178),tissue(.00162,.00334)*(primary?1.23:.883));
           const layer=(j-1+t-first)*(fine?sub:1);
           const turn=az/TAU-Math.floor(az/TAU);
           const hue=dye.clone().lerp(cap,tissue(.064,.348)).multiplyScalar(tissue(.726,1.119));
           buds.push({point:v(),out,radius:sz,height:sz*tissue(1.298,1.971),flex:0,color:hue,spin:jitter+az,layer,turn,coarse:new Array(8)});
         }
       }
       r0=r;last.copy(point);
     }
     if(fine)skin(B,profile,seed,jitter,flow);
     else{
       const lower=primary?(rows===9?[0,2,4,6,8,10,12]:[0,2,4,6,8]):(rows===9?[0,1,3,5,7,9,10]:[0,1,3,5,6]);
       B.close(begin,K,[raised?6:primary?5:fineWeb?4:3,lower],[raised?5:primary?4:3,primary?lower:[1,rows]]);
     }
     for(let level=2;level>=0;level--){
       const form=B.table[level].at(-1);
       for(let i=base;i<buds.length;i++)anchor(B,form,buds[i],level);
     }
   }
   const mesh=B.finish(patch.root,patch.shader,'Sea fan',317,1004,.237);
   mesh.userData.buds=fringe(patch,buds,seed);
   patch.stone.push(mesh);
 }
}
