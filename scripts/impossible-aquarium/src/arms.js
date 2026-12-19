import * as T from 'three';
import holds from './data/grasp.json';
import {v,TAU,up,clamp,sat,mix,smooth,meshData,put} from './base.js';

// Each arm has a resting path inside the fault and a separate set of
// holds outside it. Control knots are in centimetres in the den's frame.
// From the nearest right arm, over the back, around the left and forward.
const knotted=[
 [[-2,-17,-4],[-2,-21,0],[-4,-26,4],[-6,-31,8],[-7,-32,11],[-3,-31,9],[0,-28,7],[0,-26,4],[-2,-26,4]],
 [[3,-13,-6],[6,-11,-4],[9,-11,-2],[12,-14,-3],[14,-17,-7],[13,-16,-13],[11,-14,-14],[8,-14,-12]],
 [[2,-13,-14],[5,-15,-18],[7,-19,-22],[12,-21,-23],[15,-20,-21],[18,-21,-22],[19,-24,-26],[17,-25,-28]],
 [[-2,-14,-18],[-2,-20,-21],[1,-22,-24],[5,-23,-29],[4,-25,-34],[0,-24,-36],[-4,-25,-33],[-4,-25,-30]],
 [[-9,-15,-18],[-12,-19,-23],[-13,-24,-25],[-17,-28,-23],[-22,-28,-19],[-21,-28,-15],[-18,-29,-15],[-18,-29,-18]],
 [[-15,-14,-12],[-19,-15,-16],[-23,-16,-21],[-27,-14,-22],[-28,-9,-20],[-24,-6,-19],[-22,-5,-21]],
 [[-16,-15,-7],[-21,-19,-3],[-25,-25,-6],[-30,-29,-7],[-31,-34,-11],[-26,-34,-13],[-22,-32,-11],[-22,-32,-8]],
 [[-10,-16,-2],[-13,-20,0],[-17,-27,1],[-18,-32,3],[-14,-34,8],[-10,-34,12],[-9,-34,17],[-12,-32,20],[-16,-31,18]]
];
const stretched=[
 [[1,-20,22],[2,-26,29],[6,-29,37],[12,-28,42],[19,-25,46],[23,-24,47],[27,-24,45],[29,-27,44],[28,-29,43]],
 [[9,-20,17],[14,-26,14],[17,-34,12],[18,-41,14],[20,-49,18],[23,-53,23],[25,-51,28],[22,-48,29],[20,-48,26]],
 [[9,-15,10],[14,-18,5],[17,-24,-1],[18,-27,-6],[20,-35,-8],[23,-39,-13],[27,-41,-17],[31,-43,-16],[32,-45,-12]],
 [[4,-15,4],[7,-11,-2],[12,-12,-5],[16,-14,-10],[16,-15,-17],[16,-19,-21],[11,-21,-23],[9,-22,-22]],
 [[-7,-18,3],[-10,-22,-3],[-13,-26,-7],[-17,-29,-10],[-21,-29,-14],[-24,-26,-19],[-22,-22,-23],[-19,-20,-23]],
 [[-14,-16,8],[-19,-20,5],[-23,-26,2],[-30,-30,3],[-36,-34,7],[-40,-37,9],[-41,-35,12],[-38,-33,12]],
 [[-12,-18,18],[-18,-22,22],[-23,-26,26],[-29,-26,30],[-31,-23,36],[-31,-18,39],[-34,-14,41],[-37,-15,43],[-37,-17,43]],
 [[-6,-20,21],[-11,-27,21],[-15,-32,19],[-17,-38,17],[-13,-41,18],[-7,-45,21],[-5,-48,27],[-9,-49,30],[-12,-47,29]]
];
const ring=(i,k)=>TAU*(i+k)/8;
const mount=(i,out)=>{
 const a=ring(i,.5);
 return v(Math.sin(a)*.063-.063+.045*out,-.124-.041*out,Math.cos(a)*.065-.113+.235*out);
};
function span(points,i,end,N){
 const path=new T.CatmullRomCurve3([mount(i,end),...points.map(k=>v(...k).multiplyScalar(.01))],false,'centripetal');
 path.arcLengthDivisions=200;
 return path.getSpacedPoints(N);
}

// Hollow, thick-lipped cups with a smaller chamber inside. All rows use
// one instanced geometry. The transform at each mouth comes from its arm.
function cup(mobile){
 const p=[],meta=[],indices=[],n=mobile?12:18;
 const contour=[[-.49,.586,.13],[-.026,.67,.24],[.18,.656,.33],[.396,.822,.61],[.543,1.,.71],
    [.702,.99,.97],[.796,.803,1.],[.73,.642,.86],[.433,.537,.671],[.272,.27,.32],[.221,.003,.12]];
 for(let j=0;j<contour.length;j++){
   const [z,rad,f]=contour[j];
   for(let i=0;i<=n;i++){
     let a=i/n*TAU,r=rad*(1.+.02*Math.cos(a*6.));
     p.push(r*Math.cos(a),r*Math.sin(a),z);
     meta.push(4,rad,f,a);
     if(i&&j){
       const k=j*(n+1)+i;
       indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
     }
   }
 }
 return meshData(p,indices,null,null,{traits:[meta,4]});
}
function join(idx,k,N){
  idx.push(k-N-2,k-N-1,k,k-N-2,k,k-1);
}
function cloth(root,materials,count,indices,name,soft=false){
 const shape=new T.BufferGeometry();
 shape.setIndex(indices);
 const field=(key,len=3)=>{
   const a=new T.BufferAttribute(new Float32Array(count*len),len).setUsage(T.DynamicDrawUsage);
   shape.setAttribute(key,a);return a;
 };
 const p=field('position'),n=field('normal'),t=field('traits',4),q=field('anchor');
 const mesh=put(root,shape,materials.flex,name);
 mesh.frustumCulled=false;
 function wrote(first){
   p.needsUpdate=n.needsUpdate=true;
   if(first)q.needsUpdate=true;
   if(!soft||first)t.needsUpdate=true;
   if(soft)shape.computeVertexNormals();
 }
 return {p,n,t,q,mesh,wrote};
}
export function rig(root,materials,local,mobile){
 const N=mobile?51:87,K=mobile?16:28;
 const R=K+1,L=(N+1)*R;
 const stages=Array.from({length:8},(_,i)=>({
   inside:span(knotted[i],i,0,N),outside:span(stretched[i],i,1,N),
   path:Array.from({length:N+1},()=>v()),rad:new Float32Array(N+1),
   ventral:Array.from({length:N+1},()=>v()),across:Array.from({length:N+1},()=>v()),along:Array.from({length:N+1},()=>v())
 }));
 for(const arm of stages){
   arm.length=arm.outside.reduce((d,x,i,a)=>i?d+x.distanceTo(a[i-1]):d,0);
 }
 // Seven postures keep a tip from folding through its own arm while the
 // animal uncurls. Pre-sample the length direction at the active detail.
 function cubic(x,n,fn){
   let i=Math.min(n-2,Math.floor(x*(n-1)));
   const a=x*(n-1)-i,b=1-a;
   fn(Math.max(0,i-1),-.5*a*b*b);
   fn(i,1.+a*a*(1.5*a-2.5));
   fn(i+1,.5*a*(1.+a*(4.-3.*a)));
   fn(Math.min(n-1,i+2),-.5*a*a*b);
 }
 const curves=holds?.map(frame=>frame.map(tab=>Array.from({length:N+1},(_,j)=>{
   const t=j/N,p=v(),mask=smooth(.036,.26,t)*.0001;
   cubic(t,tab.length,(k,w)=>{
     const [x,y,z]=tab[k];
     p.x+=mask*w*x;p.y+=mask*w*y;p.z+=mask*w*z;
   });
   return p;
 })));
 function offsetPath(path,i,exposed){
   cubic(exposed,curves.length,(k,w)=>{
     const c=curves[k][i];
     for(let j=0;j<=N;j++)path[j].addScaledVector(c[j],w);
   });
 }
 const tris=[],webtris=[],webn=mobile?9:15,webm=mobile?10:16,sector=(webn+1)*(webm+1);
 for(let i=0;i<8;i++){
   for(let j=1;j<=N;j++)for(let k=1;k<=K;k++)join(tris,i*L+j*R+k,K);
   for(let j=1;j<=webm;j++)for(let k=1;k<=webn;k++)join(webtris,i*sector+j*(webn+1)+k,webn);
 }
 const skin=cloth(root,materials,L*8,tris,'Octopus · eight arms');
 const mantle=cloth(root,materials,sector*8,webtris,'Octopus · mantle web',true);
 const columns=mobile?22:31;
 const pads=new T.InstancedMesh(cup(mobile),materials.skin,16*columns);
 pads.name='Octopus · paired suckers';pads.frustumCulled=false;
 pads.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(pads);
 const axis=v(),prior=v(),rotation=new T.Quaternion(),n=v(),p=v(),u=v(),a=v(),b=v(),c=v(),d=v(),f=v();
 const mat=new T.Matrix4(),co=[],si=[];
 for(let k=0;k<=K;k++){co[k]=Math.cos(k/K*TAU);si[k]=Math.sin(k/K*TAU)}
 const sizes=[.049,.05,.042,.04,.04,.043,.045,.046];
 let first=true;
 function fit(point,radius){
    const {x,y,z}=point;
    const h=local.gap(x,y,z);
    if(h<radius){
      local.normal(x,y,z,n);
      if(n.lengthSq()<.2)n.set(0,1,0);
      point.addScaledVector(n,radius-h);
    }
 }
 function move(joint,i,time,rootPoint,exposed,inquire,reachTo,resting=false){
   const {path,inside,outside,rad}=joint;
   const seed=4.175*i+.561;
   const u=mix(exposed,smooth(.057*Math.sin(seed)+.094,.96+.1*Math.cos(seed),exposed),.58);
   const wave=time*(1.21+.15*Math.sin(seed))+seed;
   // One arm tests the water ahead of the head, with a delay along its length.
   const searching=i===0;
   for(let j=0;j<=N;j++){
     const s=j/N,tip=smooth(.49,.999,s),level=smooth(.0,.18,s),q=path[j];
     let k=u+(exposed-u)*(1.-level);
     if(searching)k=mix(k,smooth(.0,.65,exposed),level*.61);
     const r=sizes[i]*(.89+.11*exposed)*Math.pow(1.-.987*s,.935)*(.971+.028*Math.cos(19.*s-time*1.5+seed));
     rad[j]=r+.0007;
     if(resting)rad[j]=sizes[i]*(.89+.11*exposed)*Math.pow(1.-.987*s,.935)+.0007;
     q.lerpVectors(inside[j],outside[j],k);
     if(!resting)q.x+=(-.001-rootPoint.x*.05+.001*Math.sin(time*2.35+seed))*(1.-level);
     const f=.0023+.007*k+.012*tip;
     let g=wave-8.123*s;
     const flex=(resting?0:f)*(.044+level*.193+tip*.78)*(.34+.69*k);
     q.x+=Math.cos(g)*flex;
     q.y+=Math.sin(g*.77)*flex;
     if(i===1)q.z+=.108*4.*u*(1-u)*smooth(.18,.76,s);
     q.z+=Math.sin(g*.634+seed)*flex*.971;
     if(searching&&!resting){
       let t=tip*k*inquire;
       q.x+=t*(.161*reachTo.x-.065);
       q.y+=t*(.121*reachTo.y+.064);
       q.z+=t*.115;
       q.y+=k*s*.034*Math.sin(wave*.77+.98*s);
     }
   }
   // Grip the sloping shelf under the den. Most of the weight rests
   // on three arms. The outermost few centimetres can still lift and coil.
   const bias=[0,.038,.017,.012,.02,.093,.014,.01][i];
   if(bias>0){
     for(let j=1;j<=N;j++){
       const s=j/N;
       const grip=smooth(.187,.624,s)*(1.-.46*smooth(.814,1.,s));
       path[j].y-=bias*grip*(.36+.64*exposed);
     }
   }
   // The ring of roots moves as one. Medial sections keep an individual
   // grip. Carry displacement to neighbouring joints before the next solve.
   const angle=ring(i,.5);
   p.copy(rootPoint).addScaledVector(n.set(Math.sin(angle),0,Math.cos(angle)),.063);
   p.sub(path[0]);
   for(let j=0;j<N*.45;j++)path[j].addScaledVector(p,1-smooth(0,.449,j/N));
   if(resting)return;
   if(holds)offsetPath(path,i,exposed);
   for(let pass=0;pass<4;pass++){
     for(let j=1;j<N;j++){
       a.addVectors(path[j-1],path[j+1]).multiplyScalar(.5);
       path[j].lerp(a,.46);
     }
     for(let j=0;j<=N;j++)fit(path[j],rad[j]+.0014);
   }
 }
 function drawArm(joint,i,time,exposed,suckers){
   const {path,rad,ventral,across,along}=joint;
   // Parallel-transport a frame from root to tip, then roll the underside
   // toward the rock. At the end of the lifting arm the underside turns out.
   axis.set(0,-1,0);
   prior.set(Math.sin(ring(i,.5)),0,Math.cos(ring(i,.5)));
   for(let j=0;j<=N;j++){
     const l=j/N;
     const q=path[j],r=rad[j],A=ventral[j],B=across[j],C=along[j];
     C.subVectors(path[Math.min(N,j+2)],path[Math.max(0,j-2)]);
     C.addScaledVector(u.subVectors(path[Math.min(N,j+4)],path[Math.max(0,j-4)]),.32);
     if(C.lengthSq()<.000001)C.copy(prior);
     C.normalize();
     axis.applyQuaternion(rotation.setFromUnitVectors(prior,C)).normalize();
     prior.copy(C);
     const z=local.gap(q.x,q.y,q.z);
     if(z<.057){
       local.normal(q.x,q.y,q.z,n).negate();
       n.addScaledVector(C,-n.dot(C));
       const turn=C.dot(u.crossVectors(axis,n));
       axis.applyAxisAngle(C,turn*.034*smooth(.057,.018,z));
     }
     let roll=(i===0?-2.27:i===6?1.649:i===1?-1.46:i===7?1.204:.34*Math.cos(i*7.7))*smooth(.21,.86,l)*(.37+.63*exposed);
     roll+=.346*Math.sin(time*1.53+1.73*i-9.31*l)*l;
     A.copy(axis).applyAxisAngle(C,roll);
     B.crossVectors(C,A).normalize();
     for(let k=0;k<=K;k++){
       const o=i*L+j*R+k;
       const below=co[k],wide=si[k];
       // Flatter inner surface holds the muscular collars.
       n.copy(A).multiplyScalar(below*(below>0?.797:1.)).addScaledVector(B,wide);
       p.copy(q).addScaledVector(n,r);
       skin.p.setXYZ(o,p.x,p.y,p.z);
       n.addScaledVector(C,.071).normalize();
       skin.n.setXYZ(o,n.x,n.y,n.z);
       skin.t.setW(o,i+.384*(1.-smooth(.0,.043,z-r)));
       if(first){
         // Skin coordinates follow the transported frame and arc length
         // of each fully extended arm, even while folded into the lair.
         skin.q.setXYZ(o,wide*r+.078*i,joint.length*l-.094*i,below*r+.0367*i);
         skin.t.setXYZW(o,2,l,below,i);
       }
     }
   }
   if(!suckers)return;
   for(let col=0;col<columns;col++)for(let t=0;t<2;t++){
     const side=t?1:-1;
     const h=.103+.861*(1-Math.pow(1.-(col+.39*t)/columns,1.847)),k=h*N;
     const j=Math.floor(k),z=k-j,r=mix(rad[j],rad[j+1],z);
     a.lerpVectors(ventral[j],ventral[j+1],z).normalize();
     b.lerpVectors(across[j],across[j+1],z).normalize();
     c.lerpVectors(along[j],along[j+1],z).normalize();
     p.lerpVectors(path[j],path[j+1],z).addScaledVector(a,.701*r).addScaledVector(b,.336*side*r);
     d.copy(a).addScaledVector(b,.31*side).addScaledVector(c,.123).normalize();
     const sz=r*(.343+.012*Math.sin(t+col*11.2+i))*(.928+.11*Math.sin(col*.628-1.45*time+i));
     const touch=smooth(.0,r*.41,local.gap(p.x,p.y,p.z));
     f.crossVectors(d,c).normalize();c.crossVectors(f,d);
     // A spreading rim seats on rock. Adjacent cups break their seal
     // individually as the arm searches for a fresh hold.
     const seal=(1.-touch)*smooth(.04,.69,Math.cos(2.3*time-col*.78+i+.611*t));
     const lift=.46+.54*touch-.116*seal;
     const collar=1.+.144*seal;
     mat.makeBasis(c.multiplyScalar(sz*collar),f.multiplyScalar(sz*.97*collar),d.multiplyScalar(sz*lift));
     mat.setPosition(p);
     pads.setMatrixAt(2*(i*columns+col)+t,mat);
   }
 }
 function web(h,time,exposed){
   for(let i=0;i<8;i++){
     const left=stages[i],right=stages[(i+1)%8];
     const amount=(i===3?.412:i===7?.389:.485)+.041*Math.cos(i*3.47+time*.951);
     for(let j=0;j<=webm;j++)for(let k=0;k<=webn;k++){
       const s=j/webm,r=k/webn;
       const pinch=Math.sin(Math.PI*r),l=s*amount*(1.-.39*pinch);
       const x=l*N,a0=Math.floor(x),t=x-a0;
       a.lerpVectors(left.path[a0],left.path[a0+1],t);
       b.lerpVectors(right.path[a0],right.path[a0+1],t);
       p.lerpVectors(a,b,r);
       p.y+=(.032-.015*s)*(.87+pinch*.241);
       p.y+=.004*Math.sin(10.58*r+4.*s+time*1.47+i)*s*pinch;
       p.lerp(h,.22*(1.-s)*pinch);fit(p,.004);
       const o=i*sector+j*(webn+1)+k;
       mantle.p.setXYZ(o,p.x,p.y,p.z);
       if(first){
         const azimuth=ring(i,.5+r),reach=.06+l*.461;
         mantle.q.setXYZ(o,Math.sin(azimuth)*reach,.031*pinch,Math.cos(azimuth)*reach);
         mantle.t.setXYZW(o,3,s*amount,r,i);
       }
     }
   }
 }
 function pose(time,h,exposed,interest,reach,close){
   pads.visible=close;
   for(let i=0;i<8;i++){
     move(stages[i],i,time,h,exposed,interest,reach);
     drawArm(stages[i],i,time,exposed,close);
   }
   web(h,time,exposed);skin.wrote(first);mantle.wrote(first);first=false;
   if(close)pads.instanceMatrix.needsUpdate=true;
 }
 function rest(pos,k){
   for(let i=0;i<8;i++)move(stages[i],i,0,pos,k,0,null,true);
 }
 return {pose,rest,stages,mesh:skin.mesh,web:mantle.mesh,pads};
}
