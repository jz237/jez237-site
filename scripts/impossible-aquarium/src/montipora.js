// Tiered unifacial sheets. A wound truncates part of the margin. The
// growing edge curls around the cut, exposing the grooved underside.
import {v,rng,col,TAU,up,smooth,mix,clamp} from './base.js';
import {Growth,frame} from './growth.js';

const strains=[0xde421e,0xe97433,0xec5228,0xba2f4b,0x29967e,0x728e3f,0x984482,0x9f464f,0xd0491b,0xe87932];
const cream=col(0xffd895),rose=col(0xff9774),beige=col(0xad8155);
// Distance from the focus, depth into the plate and warmth of the growth band.
const layers=[
 [.001,0,0],[.073,0,0],[.15,0,0],[.219,0,0],[.291,0,0],[.36,0,0],
 [.428,0,0],[.493,0,0],[.555,0,0],[.612,0,0],[.673,0,0],[.737,0,0],
 [.792,0,0],[.838,0,.017],[.873,0,.038],[.902,0,.064],[.928,0,.117],
 [.947,0,.176],[.963,0,.258],[.976,0,.383],[.988,.016,.549],
 [.996,.104,.66],[1,.321,.77],[1.001,.664,.811],[.998,.883,.684],
 [.982,1,.419],[.957,1,.262],[.919,1,.141],[.873,1,.084],
 [.814,1,.027],[.73,1,0],[.643,1,0],[.539,1,0],[.422,1,0],
 [.304,1,0],[.189,1,0],[.071,1,0],[.001,1,0]
];
const medium=[0,2,4,6,8,10,12,14,16,18,20,22,23,25,26,28,30,32,34,36,37];
const low=[0,4,7,10,13,16,19,22,24,27,30,33,35,37];

// Project the undersides into a common growth plane. When a lower
// plate meets one above, its growing front rolls back underneath it.
// A distance transform spreads this change of slope beyond the contact.
function overlap(B,K,N,p,x,z,axis,S){
 const L=104,A=L*L,rate=L/3,origin=L/2,step=.642/rate;
 const ceil=new Float32Array(A).fill(10),bend=new Float32Array(A),blur=new Float32Array(A);
 const pos=B.p,count=K*layers.length,q=v(),local=new Float32Array(count*3);
 for(let i=N-1;i>=0;i--){
   const start=i*count;
   bend.fill(0);
   let clear=true;
   for(let k=0;k<count;k++){
     q.fromArray(pos,3*(start+k)).sub(p).divideScalar(S);
     const a=origin+q.dot(x)*rate,b=origin+q.dot(z)*rate,h=q.dot(axis);
     local[3*k]=a;local[3*k+1]=b;local[3*k+2]=h;
     if(k>23*K||i===N-1)continue;
     const key=Math.round(a)+Math.round(b)*L;
     const gap=h+.027-ceil[key];
     if(gap>0){bend[key]=Math.max(bend[key],gap);clear=false}
   }
   if(!clear){
     const d=1.4142*step;
     for(let j=L+1;j<A-L-1;j++)bend[j]=Math.max(bend[j],bend[j-1]-step,bend[j-L]-step,bend[j-L-1]-d,bend[j-L+1]-d);
     for(let j=A-L-2;j>=L+1;j--)bend[j]=Math.max(bend[j],bend[j+1]-step,bend[j+L]-step,bend[j+L-1]-d,bend[j+L+1]-d);
     for(let j=L+1;j<A-L-1;j++)blur[j]=.44*bend[j]+.14*(bend[j+1]+bend[j-1]+bend[j-L]+bend[j+L]);
   }
   for(let k=0;k<count;k++){
     const a=local[3*k],b=local[3*k+1],y=local[3*k+2];
     const u=a|0,w=b|0,t=w*L+u;
     let height=y;
     if(!clear){
       const lower=mix(blur[t],blur[t+1],a-u),upper=mix(blur[t+L],blur[t+L+1],a-u);
       const shift=Math.min(.341,mix(lower,upper,b-w));
       height-=shift;
       q.fromArray(pos,3*(start+k)).addScaledVector(axis,-shift*S).toArray(pos,3*(start+k));
     }
     if(k<22*K)continue;
     for(const j of [t,t+1,t+L,t+L+1])ceil[j]=Math.min(ceil[j],height);
   }
 }
}

export function plates(rock,R,p,n,S,id,patch){
 const axis=n.clone().lerp(up,.741).normalize(),[x,z]=frame(axis);
 const base=col(strains[id%strains.length]),seed=R(),N=S>.54?5:3;
 const draw=rng((seed*837184)|0),light=cream.clone().lerp(rose,draw(.01,.42));
 const around=S>.53?216:S>.35?151:S>.215?98:66;
 // The two west-wall plates also have a lens a few millimetres from
 // the feeding surface. Keep that surface identical on touch screens.
 const detailed=[101,140].includes(patch.neighbors.length);
 const budget=patch.mobile?Math.ceil(around*.619):around;
 const K=detailed?392:budget;
 const B=new Growth(K*layers.length*N,false,true);
 const q=v(),ink=col(0),tangent=v(),radial=v();
 const stems=[];
 const spin=draw(-.284,.282),arc=draw(-.09,.136),wave=draw(.619,1.08);
 for(let b=0;b<N;b++){
   const phase=R(0,TAU),scaler=R(.53,.82)*(1.-b*.059)*S,aspect=R(.62,.99);
   const center=p.clone().addScaledVector(x,Math.cos(phase)*S*.247).addScaledVector(z,Math.sin(phase)*S*.247).addScaledVector(n,S*(b*.153-.023));
   const split=draw(0,TAU),loss=draw(.023,.317),tear=draw(13.,31.);
   const warp=draw(-.043,.054),fold=draw(.024,.096),curl=draw(.213,.373),lip=draw(-.02,.044);
   const thickness=draw(.0139,.0281),width=draw(.692,1.037),ferric=draw(.04,.176);
   const seedling=draw(.051,.964),bowl=base.clone().lerp(rose,.18*ferric).multiplyScalar(draw(.713,1.04));
   const dry=base.clone().lerp(beige,.536).multiplyScalar(draw(.351,.482));
   const side=draw(-.097,.124);
   const ridges=Math.round(draw(41,62));
   const sectors=Array.from({length:K},(_,i)=>{
      const a=TAU*i/K;
      const gouge=Math.exp(-tear*(1.-Math.cos(a-split)));
      const f1=Math.sin(4*a+phase),f2=Math.cos(8*a-phase);
      const grain=Math.sin(ridges*a+phase),dent=Math.sin(21*a+phase);
      const delta=.083*f1+.058*f2+.018*dent+warp*Math.sin(6*a-1.34*phase)+.0091*Math.sin(31*a+phase)+.0058*grain;
      const tilt=.076*Math.sin(3*a+phase)+.089*Math.sin(a+phase)+arc*Math.sin(2*a+.49*phase)+.017*dent;
      const twist=fold*Math.sin(2*a+phase)+.036*Math.sin(6*a+1.713*phase)+gouge*.093;
      const front=width+.063*Math.sin(7*a+phase)+.112*grain-.18*gouge;
      const strength=.89+.18*Math.cos(4*a-phase)+.24*grain;
      return {a,tilt,twist,delta,gouge,cos:Math.cos(a),sin:Math.sin(a),front,strength};
   });
   const start=B.count;
   for(let j=0;j<layers.length;j++){
      const [r,depth,band]=layers[j];
      const margin=smooth(.81,1,r),underside=depth>.75;
      const inside=1.-smooth(.0,.839,r);
      const photo=underside?.76+.139*r:.563+.426*smooth(.0,.829,r);
      const along=depth>.43?2-r:r;
      for(const sector of sectors){
         const {a,tilt,twist,delta,gouge,cos,sin,front,strength}=sector;
         const wind=spin*(1.-r)**2+side*r*.39+.023*Math.sin(4*a-3.51*r);
         const ca=Math.cos(a+wind),sa=Math.sin(a+wind);
         const rad=scaler*r*(1.+delta*(.59+.41*r)-loss*gouge*r*r);
         const fan=.38*delta*r*r;
         // The narrow ribs run outwards. Successive years of growth
         // produce a much fainter change of slope across them.
         const rib=Math.cos(ridges*a+phase+.71*Math.sin(9.*r+4.91*a)+r*.57);
         let h=(curl*r*r*.91+wave*(tilt*r+twist*r*r+fan))+.076*gouge*r+.0124*Math.cos(13*a+phase)*r*r;
         h+=lip*margin+.0079*Math.sin(15.4*r+tilt*6.51+phase)*r;
         h+=(.00383+.00311*depth)*rib*r+.0016*Math.cos(r*62.64+5.1*delta)*r;
         h-=depth*(thickness*(.864+.176*strength)+.088*inside+.019*(1.-r)+.008*twist);
         radial.copy(x).multiplyScalar(ca).addScaledVector(z,aspect*sa);
         q.copy(center).addScaledVector(radial,rad).addScaledVector(axis,h*scaler);
         ink.copy(bowl).lerp(dry,depth).lerp(light,Math.min(.93,band*front));
         ink.multiplyScalar(photo*(.962+.041*rib+.229*delta)*(1.-.29*depth*inside));
         B.sample(q,ink,1,along,0,seedling,cos*r*.997,sin*r*.997,scaler);
      }
   }
   B.close(start,K,[Math.round(budget*(detailed?.843:.572)),medium],[Math.max(19,Math.ceil(budget*.246)),low]);
   stems.push([start,scaler,dry]);
 }
 overlap(B,K,N,p,x,z,axis,S);
 for(const [index,scaler,dry] of stems){
   const center=v().fromArray(B.p,index*3).addScaledVector(axis,-scaler*.042);
   const foot=center.clone().addScaledVector(axis,-scaler*.097);
   tangent.copy(p).lerp(foot,.437).addScaledVector(n,S*.012);
   rock.tube([p.clone().addScaledVector(n,-.116*S),tangent,foot,center],[S*.083,S*.067,scaler*.112,scaler*.026],dry,dry,9,0,11,seed);
 }
 const mesh=B.finish(patch.root,patch.shader,'Montipora · folded shelves',153,533,.016,patch.ringIndices);
 mesh.userData.sheet={K,N,layers,axis,strain:base,site:patch.neighbors.length};
 patch.stone.push(mesh);
}
