import {v,col,rng,TAU,mix,smooth} from './base.js';
import {Growth,frame} from './growth.js';

// Oral disc, column, shaft, vesicle, pigmented nematocyst cap.
const strains=[
 [0x39413a,0xb47256,0x368177,0x69e4be,0xffa68a],
 [0x4b3433,0xa4573f,0xb85540,0xfb846a,0xffdfb8],
 [0x45332e,0x9f5e40,0x949455,0xbeeb73,0xf9856b],
 [0x56322c,0xa44832,0xbd6244,0xf9a25a,0xf8535e],
 [0x302c3b,0x99595d,0x6c5e98,0xbfa6ec,0xe8ffaa],
 [0x543034,0xbe4942,0x914c53,0xe95b4d,0xffc594],
 [0x47412c,0xbb8547,0xc09038,0xf3d16a,0xe76391],
 [0x2a4447,0x914b45,0x4c988c,0x78cdf2,0xf5b3ae]
];
// Radius, height, exposure. Continue from the foot across the disc and lip.
const profile=[
 [.122,-.141,.193],[.178,-.009,.38],[.22,.025,.45],[.313,.067,.55],
 [.377,.111,.62],[.389,.13,.47],[.386,.151,.6],[.369,.166,.69],[.331,.163,.66],
 [.26,.148,.59],[.19,.145,.55],[.152,.141,.59],[.114,.14,.76],[.082,.146,.81],
 [.062,.154,.976],[.049,.171,.78],[.041,.165,.71],[.038,.151,.451],[.036,.107,.19],[0,.062,.037]
];
// Sample both the fold in the limestone and the band where the
// tentacles would lie. Offset the fleshy disc, keeping its foot fixed.
function foothold(stone,p,n,S){
 const q=v(),weight=v();
 const normal=stone.normal(p.x,p.y,p.z);
 let axis=n.clone().lerp(normal,.76).normalize();
 for(let i=0;i<4;i++){
   const [a,b]=frame(axis);
   weight.set(0,0,0);
   for(let k=0;k<26;k++){
     const theta=k*TAU/26;
     const outward=a.clone().multiplyScalar(Math.cos(theta)).addScaledVector(b,Math.sin(theta));
     q.copy(p).addScaledVector(axis,S*.268).addScaledVector(outward,S*.577);
     let d=stone.distance(q.x,q.y,q.z);
     if(d<.207*S)weight.addScaledVector(outward,d/S-.207);
   }
   axis.addScaledVector(weight,.183).normalize();
 }
 let lift=.0;
 const [a,b]=frame(axis);
 for(let i=0;i<3;i++){
   let danger=.0;
   for(let k=0;k<32;k++){
     const theta=k*TAU/32;
     const outward=a.clone().multiplyScalar(Math.cos(theta)).addScaledVector(b,Math.sin(theta));
     for(const [r,h] of [[.342,.107],[.55,.246],[.66,.279]]){
       q.copy(p).addScaledVector(axis,S*(h+lift)).addScaledVector(outward,S*r);
       let d=stone.distance(q.x,q.y,q.z)/S;
       danger=Math.max(danger,(r<.4?.038:.086)-d);
     }
   }
   lift=Math.min(.243,lift+danger);
 }
 return [axis,p.clone().addScaledVector(axis,S*lift),lift];
}
function disc(B,S,p,n,ex,ez,K,seed,inks,twist,lift){
 const [column,rust,stem,tip]=inks,pearl=col(0xffd6aa);
 const q=v(),ink=col(0);
 for(let j=0;j<profile.length;j++){
   let [r,h,light]=profile[j];
   const outer=smooth(1,6,j)*(1-smooth(8,12,j)),mouth=smooth(12,16,j);
   for(let i=0;i<K;i++){
     const angle=i*TAU/K,az=angle+twist,ca=Math.cos(az),sa=Math.sin(az);
     const fold=.052*Math.sin(3*az)+.026*Math.sin(5*angle)+.014*Math.cos(7*az);
     const warp=Math.cos(angle*34+5*r)+.27*Math.sin(angle*19-14*r);
     const rim=r*(1.+.53*outer*fold+.033*warp+.67*mouth);
     const height=h-lift*(1.-smooth(0,4,j))+fold*outer+.0032*warp*r/.24+.012*sa*sa*mouth;
     q.copy(p).addScaledVector(ex,S*rim*ca).addScaledVector(ez,S*rim*sa*(1.-.82*mouth)).addScaledVector(n,S*height);
     ink.copy(rust).lerp(column,smooth(1,6,j)).lerp(stem,.34*smooth(7,12,j))
        .lerp(tip,.21*smooth(11,14,j)).lerp(pearl,j===15?.42:.024)
        .multiplyScalar(light*(.85+.211*warp));
     B.sample(q,ink,13,j/19,0,seed,r*ca,r*sa,h);
   }
 }
 B.close(0,K,[Math.round(.64*K),[0,1,3,5,6,8,10,12,14,15,18,19]],[21,[0,3,5,7,11,15,19]]);
}
// Equal material coordinates wrap a thin and a fully inflated animal.
// Use denser rings where the shaft flares into the oval vesicle and folds
// into the small, rounded knob at its apex. Heights are along the spine.
const sections=[
 [0,1.11,1.22],[.076,1.09,1.11],[.154,1.024,1.0],[.229,.964,.943],[.31,.942,.887],
 [.39,.91,.841],[.47,.86,.812],[.55,.815,.782],[.618,.793,.789],[.666,.814,.794],
 [.706,1.01,.808],[.741,1.349,.816],[.771,1.624,.836],[.81,1.806,.871],
 [.844,1.841,.876],[.877,1.697,.822],[.903,1.392,.742],[.924,1.054,.669],
 [.941,.754,.609],[.956,.539,.566],[.976,.348,.47],[.989,.288,.359],[.997,.177,.204],[1,.012,.013]
];
const mid=[0,2,4,6,8,10,12,14,16,18,20,22,23],low=[0,3,6,9,11,14,16,19,23];

// Spread the inflated tips before forming the mesh. The shared current
// can still press neighbours together. Let a contact midway along a shaft
// bend the whole distal end so it does not introduce a pinched elbow.
const samples=[3,4,5,6,7,8,9,10,12,14,16,18,20,22];
const transfer=sections.map(([s])=>sections.map(([t])=>smooth(0,Math.max(s,.38),t)));
function settle(arms,stone,S){
 const pairs=[],delta=v();
 for(let i=0;i<arms.length;i++){
    const a=arms[i];
    for(let j=i+1;j<arms.length;j++){
      const b=arms[j];
      if(a.centre[7].distanceToSquared(b.centre[7])<.12*S*S)pairs.push(a,b);
    }
 }
 function displace(arm,section,f){
   const falloff=transfer[section];
   for(let k=1;k<arm.centre.length;k++)arm.centre[k].addScaledVector(delta,f*falloff[k]);
 }
 for(let iter=0;iter<6;iter++){
   for(let i=0;i<pairs.length;i+=2){
     const a=pairs[i],b=pairs[i+1];
     let x=-1,y=-1,depth=0;
     for(let h=0;h<samples.length;h++){
       const j=samples[h],u=a.centre[j];
       for(let l=0;l<samples.length;l++){
         const k=samples[l],gap=(a.radii[j]+b.radii[k])*1.068+S*.0031;
         let d2=u.distanceToSquared(b.centre[k]);
         if(d2>=gap*gap)continue;
         let need=gap-Math.sqrt(d2);
         if(need>depth){depth=need;x=j;y=k}
       }
     }
     if(x<0)continue;
     delta.subVectors(a.centre[x],b.centre[y]).normalize();
     // Two shafts already crossing should peel apart sideways.
     if(iter===0&&delta.dot(a.centre[0].clone().sub(b.centre[0]))<0)
       delta.subVectors(a.centre[0],b.centre[0]).normalize();
     displace(a,x,.474*depth);displace(b,y,-.474*depth);
   }
   for(const arm of arms){
     for(const j of [6,10,14,19]){
       const q=arm.centre[j];
       const d=arm.radii[j]+.53*arm.bend*sections[j][0]**2+.004-stone.distance(q.x,q.y,q.z);
       if(d>0){
         delta.copy(stone.normal(q.x,q.y,q.z));
         displace(arm,j,.91*d);
       }
     }
   }
 }
}

export function anemone(rock,R,p,n,S,id,patch){
 const seed=R(),stock=Array.from({length:S>.33?96:48},()=>[R(.314,.789),R(.014,.037),R(.65,1.21)]);
 const [axis0,base,lift]=foothold(patch.stoneField,p,n,S);
 p=base;n=axis0;
 const [ex,ez]=frame(n),inks=strains[id%strains.length].map(col);
 const knot=rng((seed*42918654)|0),twist=knot(0,TAU);
 const [,rust,stem,bud,apex]=inks,hue=(id%strains.length);
 const inflated=hue===4?.24:hue===7?.46:knot(.631,.873);
 const count=Math.round(stock.length*knot(1.21,1.37));
 const K=patch.mobile?(S>.33?12:8):(S>.33?22:14),D=patch.mobile?76:128;
 const B=new Growth(D*profile.length+count*K*sections.length,false,true);
 disc(B,S,p,n,ex,ez,D,seed,inks,twist,lift);
 const normal=v(),a=v(),b=v(),axis=v(),q=v(),ink=col(0),cap=col(0),tint=col(0);
 const basal=col(0),pink=col(0xf3b386);
 const arms=[];
 const sweep=knot(-.92,.92),gather=knot(.084,.194);
 for(let j=0;j<count;j++){
    const [height,girth,exposure]=stock[j%stock.length];
    const u=Math.sqrt((j+.89)/count),ang=twist+2.39996*j+knot(-.043,.043);
    const i=.285+.715*u,fold=.052*Math.sin(3*ang)+.026*Math.sin(5*(ang-twist))+.014*Math.cos(7*ang);
    const dr=ex.clone().multiplyScalar(Math.cos(ang)).addScaledVector(ez,Math.sin(ang));
    const side=v().crossVectors(n,dr);
    const anchor=p.clone().addScaledVector(dr,(.094+.268*u)*S).addScaledVector(n,(.104+.029*u+.889*fold*i)*S);
    const length=(.39+.371*(height-.54)-.168*u+.471*fold)*S;
    const reach=(.029+.25*u+knot(-.036,.03)+.039*Math.cos(ang*4))*S;
    const diameter=(.018+.462*(girth-.019)+knot(-.0014,.002))*S;
    const deflect=knot(-.024,.033)+sweep*.046,phase=knot(0,TAU);
    const twist0=knot(-.049,.044),hitch=knot(.016,.061);
    const drop=knot(.0,.092)*u;
    const bubble=knot()<inflated?knot(.572,1.29):knot(.0,.264);
    const stripe=knot(.039,.965),pale=knot(.0,.21);
    const vibrant=knot(.84,1.173);
    const bend=knot(.848,1.147)*(length+reach)*.189;
    const phaseSeed=seed*4.+j*.3857;
    // Constant material spacing along the thinner part. A small shift in
    // tip length gives some tentacles a pronounced nipple, others a low dome.
    const axial=knot(.913,1.029),relax=knot(-.088,.125);
    const centre=sections.map(([t])=>{
       const f=t*axial+relax*.261*Math.sin(t*3.14159),s=f*f*(3.-2.*f),sine=Math.sin(4.3*f+phase);
       const outward=reach*f*(.62+.38*f)+S*(twist0*f*sine+gather*.43*s*i);
       const slip=S*(deflect*f*f+hitch*f*Math.cos(4.6*f+phase));
       const rise=length*f+S*(hitch*.52*f*sine-drop*f*f*f);
       return anchor.clone().addScaledVector(dr,outward).addScaledVector(n,rise).addScaledVector(side,slip);
    });
    basal.copy(stem).lerp(rust,knot(.145,.548)).multiplyScalar(exposure);
    tint.copy(bud).lerp(pink,pale).multiplyScalar(vibrant);
    cap.copy(apex).lerp(tint,knot(.016,.368)).multiplyScalar(exposure);
    const radii=sections.map(([t,full,thin])=>diameter*mix(thin,full,bubble)*(1.+relax*3.5*smooth(.87,.963,t)));
    arms.push({centre,side,radii,basal:basal.clone(),tint:tint.clone(),cap:cap.clone(),phase,bend,phaseSeed,stripe});
 }
 settle(arms,patch.stoneField,S);
 for(const {centre,side,radii,basal,tint,cap,phase,bend,phaseSeed,stripe} of arms){
    a.copy(side);
    const offset=B.count;
    for(let l=0;l<centre.length;l++){
       const t=sections[l][0],pt=centre[l];
       axis.subVectors(centre[Math.min(l+1,centre.length-1)],centre[Math.max(l-1,0)]).normalize();
       a.addScaledVector(axis,-axis.dot(a)).normalize();
       b.crossVectors(axis,a);
       const radius=radii[l];
       const light=.34+.57*smooth(.037,.747,t)+.14*t;
       const shoulder=smooth(.56,.886,t),fleck=smooth(.899,.972,t);
       for(let k=0;k<K;k++){
         const az=TAU*k/K,ca=Math.cos(az),sa=Math.sin(az);
         const stria=Math.sin(3*az+2*t+phase),spiral=Math.cos(az+phase);
         const skew=1.+.031*stria+.029*Math.cos(2*az-phase)+.013*Math.cos(5*az+6.19*t);
         normal.copy(a).multiplyScalar(ca).addScaledVector(b,sa);
         q.copy(pt).addScaledVector(normal,radius*skew);
         ink.copy(basal).lerp(stem,.573*smooth(.05,.45,t)).lerp(tint,shoulder*.83+.137*smooth(.076,.46,t))
           .lerp(cap,fleck).multiplyScalar(light*(.9+.061*stria+.083*spiral));
         B.sample(q,ink,3,t,bend*t*t*(1.-.286*t),phaseSeed,ca,sa,stripe);
       }
    }
    B.close(offset,K,[K>15?11:8,mid],[5,low]);
 }
 patch.stone.push(B.finish(patch.root,patch.shader,'Anemone · oral disc and crown',115,495,.159));
}
