// The two lamellate rhinophores and the gill circle of a dorid.
// Everything here is swept geometry, including the fine blades along
// each plume. In the distance a single keeled profile stands in for
// opposing rows of pinnae.
import {v,PI,TAU,rng,mix,smooth,meshData} from './base.js';

function sweep(){
 const pos=[],inking=[],rib=[],tri=[];
 function skin(n,k,profile,cap=true){
   const first=pos.length/3;
   for(let i=0;i<=n;i++)for(let j=0;j<k;j++){
      const a=i*k+j+first,b=i*k+(j+1)%k+first;
      const [p,m,axis]=profile(i/n,j*TAU/k,i,j);
      pos.push(.001*p.x,.001*p.y,.001*p.z);inking.push(...m);rib.push(...axis);
      if(i<n)tri.push(a,a+k,b,b,a+k,b+k);
   }
   if(cap)for(let j=1;j<k-1;j++){
      const last=first+k*n;
      tri.push(first,first+j,first+j+1,last,last+j+1,last+j);
   }
 }
 function finish(){
   const g=meshData(pos,tri,null,null,{dye:[inking,4],axis:[rib,2]});
   g.computeBoundingSphere();g.boundingSphere.radius+=.008;
   return g;
 }
 return {skin,finish};
}
function pocket(B,sign,wide,near){
 const n=near?16:6,k=near?52:16,r=wide?2.15:1.118;
 B.skin(n,k,(u,t)=>{
    const a=TAU*u;
    const radius=r+Math.cos(a)*(wide?.426:.256);
    const y=.039+.352*Math.sin(a)+.078*Math.sin(t*4+.47);
    const p=v(radius*Math.cos(t),y,radius*Math.sin(t));
    return [p,[u,.5+.5*Math.cos(a),wide?1:0,4],[sign,0]];
 },false);
}
export function rhinophore(sign,near){
 const B=sweep();
 pocket(B,sign,false,near);
 const make=(x,y,z)=>v(x,y,z);
 const N=near?28:10,H=sign>0?10.8:11.34;
 const depth=(u)=>.871+.157*Math.sin(2.92*u)-.356*smooth(.621,1.,u)-.513*smooth(.904,1.009,u);
 const stem=(u,t,wing=0,sink=0)=>{
   const unfold=smooth(.151,.412,u)*smooth(.973,.664,u);
   const reach=(depth(u)+wing*unfold);
   const cos=Math.cos(t),sin=Math.sin(t);
   const fold=wing*unfold;
   const x=.43*u+2.448*u*u-1.725*u*u*u;
   const pitch=fold*(.398*cos+.162*Math.sin(t+.28))+.173*cos*unfold;
   // A little unpigmented tip above the stack of orange leaves.
   const y=-1.046+H*u+pitch+sink;
   return make(x+reach*cos,y,1.31*sign*u*u+reach*sin*.898);
 };
 B.skin(near?56:14,N,(u,t)=>{
   const q=stem(u,t,near?0:.528);
   return [q,[u,near?.26:.74,Math.cos(t),2],[sign,0]];
 });
 if(near){
   const count=sign>0?28:29;
   // Overlapping leaves are shallower on the front of each club.
   // Their rolled outer edge catches separate lines of light.
   for(let j=0;j<count;j++){
      const u=mix(.264,.914,j/(count-1));
      const spread=.779+.057*Math.sin(18.*u+sign);
      B.skin(5,N,(v,t,i)=>{
         const wing=[-.145,.186,.874,1,.817,-.14][i]*spread*(.736-.238*Math.cos(t));
         const down=[-.183,-.145,-.078,.02,.067,.087][i];
         const p=stem(u,t,wing,down+.061*Math.sin(2.*t+sign*u*3.2));
         return [p,[u,[.397,.586,.747,.924,.821,.553][i],Math.cos(t),2],[sign,.5+.5*Math.sin(j*3.19)]];
      },false);
   }
 }
 return B.finish();
}
export function rosette(near){
 const B=sweep(),R=rng(1883);
 pocket(B,0,true,near);
 const plumes=10;
 for(let j=0;j<plumes;j++){
    const th=j*TAU/plumes+R(-.084,.065)+.371;
    const h=R(11.1,15.623),bend=R(3.638,6.781);
    const curl=R(-1.99,1.047),sweep=R(-.507,.295),seed=R(1.36,5.271);
    const lean=R(-2.149,-.58),spread=R(.965,1.259);
    const count=25+Math.round(h*.664);
    const mark=[th,seed];
    function basis(u){
       const t=th+sweep*u+.136*Math.sin(u*3.94+seed);
       const d=1.613+.842*u+bend*u*u+.331*Math.sin(5.89*u);
       const y=-1.059+h*u+(curl-2.747)*u*u*u+.72*Math.sin(PI*u*.913);
       const n=v(Math.cos(t),0,Math.sin(t));
       const b=v(-n.z,0,n.x),a=n.clone().multiplyScalar(d);
       a.x+=lean*u*u;a.y=y;
       const tangent=n.clone().multiplyScalar(.842+2*bend*u+.331*5.89*Math.cos(5.89*u));
       tangent.x+=lean*2.*u;
       tangent.y=h+3*(curl-2.747)*u*u+.72*PI*.913*Math.cos(PI*.913*u);
       tangent.addScaledVector(b,d*(sweep+.136*3.94*Math.cos(u*3.94+seed))).normalize();
       b.projectOnPlane(tangent).normalize().applyAxisAngle(tangent,.477*Math.sin(seed+5.3*u));
       n.crossVectors(tangent,b).normalize();
       const width=spread*(.18+.83*Math.sin(PI*(.171+.82*u))**.718)*smooth(1.007,.861,u);
       return {a,n,b,tangent,width};
    }
    B.skin(near?43:10,near?11:6,(u,t)=>{
       const {a,n,b,width}=basis(u);
       const thickness=.911*(1.-u)**.66+.051;
       const w=near?thickness*1.18:thickness+1.371*width*smooth(.009,.213,u);
       const p=a.addScaledVector(n,Math.cos(t)*thickness).addScaledVector(b,Math.sin(t)*w);
       return [p,[u,near?.33:.665,.5+Math.cos(t)*.5,3],mark];
    });
    if(!near)continue;
    for(let side of [-1,1])for(let m=0;m<count;m++){
       const u=.128+.839*(m+.208*side)/count;
       const {a,n,b,tangent,width}=basis(u);
       const length=width*(1.23+.083*Math.sin(46*u+seed))+.489*(1-u);
       const twist=.587*Math.cos(seed+6.7*u)*side+.197;
       const base=.453*(1.-u)+.169;
       const h0=R(.627,.927),h1=R(.218,.452),vein=R(.0,1.);
       B.skin(5,6,(z,t)=>{
          const f=.087+.917*Math.sqrt(Math.max(.0,1.-z**2));
          // The edge curls towards the next plume and forks from
          // alternating sides of the soft midrib.
          const q=a.clone().addScaledVector(b,side*(base*.28+length*z));
          q.addScaledVector(n,z*(twist+.36*z)*width+.247*Math.cos(t)*f);
          q.addScaledVector(tangent,(h0*z+h1*z*z)*width+.263*Math.sin(t)*f);
          return [q,[u,.173+.342*z+.457*f*Math.cos(t)+.141*vein,.27+.673*z,3],mark];
       });
    }
 }
 return B.finish();
}
