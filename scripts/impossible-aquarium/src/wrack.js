// Small sections of shell and skeleton stranded along the sand channel.
// Coordinates here are local to one fragment. The survey of the sea bed
// supplies a normal, a burial depth and the direction it settled facing.
import {v,col,rng,TAU,clamp} from './base.js';
const bone=col(0xead9b2),umber=col(0x704932),blush=col(0xb75f43),pearl=col(0xeee1cf);
const a=v(),b=v(),p=v(),n=v(),tint=bone.clone();
const PI=Math.PI;
const sq=x=>x*x;

export function fluted(f){
 const {B,send,rich,hue,shade,seed,lean}=f;
 const R=rng(seed),m=rich?74:28,steps=rich?15:6;
 const arc=R(1.14,2.362),w=R(.83,1.123),edge=R(-.89,.7);
 const flank=R(3,7),ribs=Math.round(R(4,rich?11.3:6.73)),torn=R(.126,.37);
 const high=R(.091,.186);
 const side=R(-.073,.073),pattern=R(0,TAU),growth=R(11,23);
 const dab=blush.clone().lerp(umber,R()).lerp(hue,.386);
 // Each fan has its own intact ribs, growth stops, missing sections,
 // thickness and curled lip. The grooves vanish toward the hinge.
 function point(k,j,q){
   const u=2*k/(m-1)-1;
   const chip=Math.cos(j*1.09+pattern+u*2.23);
   const a=u*arc*.5+Math.pow(Math.abs(u),5)*(.031*chip+.092*Math.sin(.57*j+u*4.79+pattern));
   const broken=.982+.083*Math.sin(a*flank+pattern)+.028*Math.cos(9.71*a+pattern*.31)
       +.017*Math.cos(28.1*a)-torn*Math.exp(-sq(u-edge)*47);
   const h=clamp(j/steps,0,1);
   const f=h*broken,arch=(1.-u*u);
   const theta=(u+1.)*PI*ribs+.39*h*h+.093*Math.sin(4.*u+pattern);
   const rib=.5+.5*Math.sin(theta);
   const ring=Math.cos(growth*f+2.36*u*u+pattern);
   const r=.128+f*(.797+.045*sq(rib)+.026*ring);
   const rise=.098+high*h+.118*arch-.081*h*h;
   const height=-.073+rise*h+.217*h*(1.-h)+h*side*u+.093*rib*h*(.42+.58*h)+.009*h*ring;
   q.set(Math.sin(a)*w*r,height*lean,Math.cos(a)*1.31*r-.52);
   return {h,f,rib,ring,u};
 }
 // Roll from the worn face around the broken edge and back along
 // the hollow of the shell. Both tears join the very same two profiles.
 const bottom=(q,h,rib)=>{
   q.y-=.042+.021*(1.-h)+.019*h*rib;
   q.x*=.981;q.z=q.z*.982-.003;
 };
 for(let j=0;j<=steps*2+1;j++){
   const inner=j>steps,at=inner?steps*2+1-j:j;
   const row=B.count;
   for(let k=0;k<m;k++){
     const {h,rib,ring,u,f}=point(k,at,p);
     point(Math.min(k+1,m-1),at,a);point(Math.max(0,k-1),at,b);
     a.sub(b);
     point(k,Math.min(steps,at+1),b);
     point(k,Math.max(0,at-1),n);
     b.sub(n);
     n.crossVectors(b,a).normalize();
     if(n.lengthSq()<.04)n.set(0,1,0);
     if(n.y<0)n.negate();
     if(inner){
       bottom(p,h,rib);
       n.negate();
       tint.copy(pearl).lerp(bone,.64+.31*ring).multiplyScalar(.578+.161*rib);
     }else{
       const band=.5+.5*Math.sin(21.41*f+pattern+.5*Math.sin(u*7.1));
       const stain=band*band*(1.-.369*rib)*(.48+.52*Math.sin(u*3.21+pattern));
       tint.copy(hue).lerp(dab,.307+.64*stain).lerp(pearl,.086+.285*rib);
       tint.multiplyScalar(.512+.376*rib+.071*ring+.073*h);
     }
     if(at===steps){
       n.lerp(a.set(p.x,.086,p.z+.52).normalize(),.72).normalize();
       tint.lerp(bone,.42);
     }
     send(p,n,tint,inner?.493:.22+.78*h,-1.02-f*.269-.013*ring);
   }
   if(j)B.join(row-m,m,true);
 }
 for(const k of [0,m-1]){
   for(let j=0;j<=steps;j++){
     const row=B.count;
     const {h,rib}=point(k,j,p);
     n.set(k?.81:-.81,.204,-.513).normalize();
     send(p,n,bone,.66,-1.026);
     bottom(p,h,rib);
     send(p,n,shade,.313,-1.012);
     if(j)B.join(row-2,2,true);
   }
 }
}

// An offcut of a dead branch. Its fracture exposes a small axial cavity
// with an irregular lip, and side cups still protrude along the branch.
export function branch(f){
 const {B,send,rich,hue,shade,seed,lean}=f;
 const R=rng(seed),m=rich?29:13;
 const len=R(1.17,2.03),width=R(.212,.326),lift=R(.063,.231);
 const bend=R(-.22,.244),phase=R(0,TAU);
 const layers=[[-.36,.01,0],[-.317,.574,0],[-.19,.83,0],[.04,.937,0],[.253,1.06,0],[.524,1.,0],[.838,.9,0],
     [.945,.871,.39],[1.,.796,.92],[1.021,.653,1],[1.,.487,.729],[.96,.411,.203],[.838,.362,.04],[.777,0,.01]];
 const lip=Array.from({length:m},(_,i)=>{
   const a=TAU*i/m;
   return [.067*Math.sin(2.47+a*4)+.063*Math.sin(5.8+3*a)+R(-.058,.042),
     -.068+.054*Math.sin(3*a+phase)+.043*Math.cos(a*2.0)-.126*sq(Math.max(0,Math.cos(a+phase)))+R(-.022,.022)];
 });
 const centre=(u,k)=>k.set(bend*(u*u-.127),-.08+lift*(u+.23)+.044*Math.sin(u*2.817),len*(u-.466));
 const base=v();
 for(let j=0;j<layers.length;j++){
   const row=B.count;
   const [u,w,crest]=layers[j],inside=j>=11;
   centre(u,base);
   for(let k=0;k<m;k++){
     const theta=TAU*k/m,c=Math.cos(theta),s=Math.sin(theta);
     const [jagged,notch]=lip[k];
     const tooth=Math.sin(theta*12.+.16);
     const radius=w*width*(1.+jagged+.071*Math.sin(5*theta+2.81*u+phase)+(inside?.116:.032)*tooth);
     p.copy(base);
     p.x+=radius*c;p.y=(p.y+radius*s)*lean;
     p.z+=notch*clamp((u-.5)*2,0,1);
     const flip=inside?-1:1;
     n.set(c*flip,s*flip/lean,(j<2?-.83:.03)+.097*Math.cos(theta*7.)-s*lift-.155*c*bend);
     n.lerp(b.set(.0,.0,1.),crest*.917).normalize();
     tint.copy(hue).lerp(shade,inside?.74:.271-.14*u).lerp(pearl,crest*.81);
     tint.multiplyScalar((inside?.57+.15*tooth:.848+.11*tooth+.14*s)*(j===13?.21:1.));
     send(p,n,tint,inside?.17:.35+.53*clamp(u,0,1),-2.);
   }
   if(j)B.join(row-m,m);
 }
 const cups=rich?12:4;
 const normal=v(),rim=v(),ring=v();
 for(let j=0;j<cups;j++){
   const d=.09+.693*j/cups,t=j*2.384+phase;
   const c=Math.cos(t),s=Math.sin(t);
   if(s<-.497)continue;
   const width0=R(.067,.116),height=width0*R(1.286,1.861);
   const cnt=rich?12:7;
   centre(d,base);
   normal.set(c,s,.538).normalize();
   a.set(-s,c,.0);b.crossVectors(normal,a).normalize();
   base.x+=c*width*.804;base.y+=s*width*.804;
   base.z-=.024;
   const cup=[[-.426,.643,0],[0,1.298,0],[.816,1,.16],[1,.89,1],[.973,.637,.78],[.319,.54,0],[.18,0,0]];
   for(let r=0;r<cup.length;r++){
     const start=B.count;
     const [depth,size,h]=cup[r];
     for(let i=0;i<cnt;i++){
       const theta=TAU*i/cnt;
       ring.copy(a).multiplyScalar(Math.cos(theta)).addScaledVector(b,Math.sin(theta));
       rim.copy(base).addScaledVector(normal,height*depth).addScaledVector(ring,width0*size*(1.+.089*Math.sin(3*theta+t)));
       rim.y*=lean;
       n.copy(ring).multiplyScalar(r>4?-1.:1.).lerp(normal,.379+.54*h);
       n.y/=lean;n.normalize();
       tint.copy(r>=5?umber:hue).lerp(bone,.774*h);
       tint.multiplyScalar(r>=5?.21:r<2?.754:.769+.198*h);
       send(rim,n,tint,r>=5?.16:.846,-2.);
     }
     if(r)B.join(start-cnt,cnt);
   }
 }
}

// A few empty gastropod shells. Each turn grows out from the last one.
// Return along the inside of the lip to give the aperture real thickness.
export function spire(f){
 const {B,send,rich,hue,shade,seed,lean}=f;
 const R=rng(seed),m=rich?23:12,K=rich?104:54,phase=R(-1.3,.1);
 const turns=R(2.61,3.46),height=R(.54,.811),broad=R(.319,.389);
 const spiral=R(1.97,2.87),grooves=R(9,15);
 const ochre=blush.clone().lerp(umber,R(.12,.93));
 const shift=R(.094,.39);
 for(let j=0;j<K+6;j++){
   const start=B.count;
   const inner=j>K+1;
   const u=j<=K?j/K:1-[.0,.003,.011,.027,.036,.039][j-K];
   const angle=u*TAU*turns+phase,c=Math.cos(angle),s=Math.sin(angle);
   const k=Math.exp(spiral*(u-1)),crest=j===K||j===K+1;
   const roll=Math.sin(angle*7.+1.43);
   const h=height*(1.-k)-.082+.083*Math.exp(-u*24.);
   const radius=(.523+.016*roll)*k*clamp(28.*u,.0,1.);
   for(let i=0;i<m;i++){
     const theta=TAU*i/m,cs=Math.cos(theta),sn=Math.sin(theta);
     const angle1=grooves*theta+.4*Math.cos(1.5*angle);
     const ridge=.023*Math.cos(angle1)+.049*Math.sin(angle*9.16+.749*sn);
     const r=broad*k*[1.,.936,.852,.816,.723,.0][Math.max(0,j-K)]*(1.+ridge+(crest?.06:.0))*clamp(33.*u,0,1);
     const axis=radius+r*cs;
     p.set(axis*c-shift*.42,(h+r*sn*.87)*lean,axis*s);
     n.set(c*cs,sn,s*cs).multiplyScalar(inner?-1:1);
     if(crest)n.lerp(a.set(-s,0,c),.82);
     if(j===0)n.set(.0,1.,.0);
     n.normalize();
     const band=.5+.5*Math.cos(theta*4.21+angle*.34+Math.sin(angle*2.+theta)*.246);
     const pigment=Math.pow(band,5.)*clamp(.83+.33*roll,0,1);
     tint.copy(hue).lerp(pearl,.385).lerp(ochre,.127+.69*pigment);
     if(inner)tint.lerp(shade,.77).multiplyScalar(j>K+3?.146:.52);
     else if(crest)tint.lerp(bone,.81);
     tint.multiplyScalar(.82+.092*Math.cos(angle1)+.126*roll);
     send(p,n,tint,inner?.23:.73,-3.1-.268*u);
   }
   if(j)B.join(start-m,m);
 }
}

// Small rounded rubble. Broad planes survive, but there are no straight
// cut sides or isolated points at the top of the grains.
export function rubble(f){
 const {B,send,rich,hue,shade,seed,lean}=f,R=rng(seed);
 const m=rich?32:13,l=rich?15:7;
 const stretch=R(.707,1.143),width=R(.566,1.),height=R(.217,.537)*lean;
 const twist=R(0,TAU),line=R(-.153,.217),pore=R(0,TAU);
 const sample=(a,t,p)=>{
   const u=Math.cos(t),h=Math.sin(t);
   const e=.122*Math.sin(3*a+twist)+.073*Math.cos(5*a+t*.92)+.034*Math.sin(9*a-2.43*t);
   const r=u*(.919+u*e),c=Math.cos(a),s=Math.sin(a);
   const x=r*c,z=r*s,dy=h-.196+.071*Math.sin(4*x+5*z+pore)+.056*Math.cos(11*x-2*z+t)*u;
   p.set(width*x,height*dy+line*z*.315,stretch*z+.184*height*h);
 };
 for(let j=0;j<=l;j++){
   const start=B.count,y=j/l,t=-.801+(PI*.5+.801)*y;
   for(let k=0;k<m;k++){
      const theta=k*TAU/m;
      sample(theta,t,p);
      sample(theta+.07,t,a);sample(theta-.07,t,b);a.sub(b);
      sample(theta,t+.093,b);sample(theta,t-.093,n);b.sub(n);
      n.crossVectors(a,b);
      if(n.lengthSq()<1.e-12)n.set(0,1,0);else n.normalize().negate();
      tint.copy(hue).lerp(shade,.23+.109*Math.cos(4.3*t+theta+pore));
      send(p,n,tint,y,-2.09);
   }
   if(j)B.join(start-m,m);
 }
}
