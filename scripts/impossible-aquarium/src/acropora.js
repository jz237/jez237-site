// A staghorn grows at the tip. Each branch has one central, terminal cup
// and a loose spiral of smaller projecting cups along its exposed sides.
import * as T from 'three';
import {v,col,TAU,up,mix,smooth,clamp,rng} from './base.js';
import {Growth,frame} from './growth.js';

const rot=(a,t,b)=>a.clone().multiplyScalar(1.-t).addScaledVector(b,t);
const chalk=col(0xffefda),ochre=col(0x673f28),algae=col(0x5e5942);
const h0=[0,.183,.352,.52,.687,.836,1.];
// Height past the tip measured in radii, width, mix of cream and exposure.
const bud=[
  [.191,.883,.061,.989], [.394,.738,.116,.961], [.579,.616,.271,.991],
  [.617,.477,.319,.953], [.531,.356,.241,.767], [.386,.259,.041,.438],[.13,.031,.013,.174]
];
const ends=[[.32,.61,.081,.87],[.49,.018,.17,.84]];
const raised=[0,2,4,6,8,10,11,13],lower=[0,3,6,8,10,13];
const rounded=[0,2,4,6,8],budlet=[0,3,6,8];
const rings=[
 // The bottom of the lower wall merges into the branch. Its outer lip
 // rises farther than its inner lip, even on the underside of a branch.
 [-.26,1.401,.54], [.127,1.326,.714], [.441,1.127,.881], [.729,.917,.954],
 [.887,.864,1.09], [.952,.763,1.24],[.951,.543,.963],[.88,.397,.514],
 [.761,.287,.241],[.664,.008,.149]
];
function calice(){
 const K=9;
 const B=new Growth(rings.length*K+12*4*4,false,true),q=v(),shade=col(0);
 for(let j=0;j<rings.length;j++){
   const [h,width,light]=rings[j];
   for(let i=0;i<K;i++){
     const a=TAU*i/K,dx=Math.cos(a),dz=-Math.sin(a),flute=Math.sin(4*a+2*h);
     const r=width*(1.+.071*flute);
     q.set(r*dx,h+(.107*dz+.038*flute)*smooth(.04,.676,h),r*dz);
     shade.setRGB(light,light,light);
     B.sample(q,shade,14,j/(rings.length-1),0,.44,dx,dz,h);
   }
 }
 B.close(0,K,[6,[0,2,4,6,9]],[4,[0,4,8]]);
 // The finest index buffer grows a translucent rosette from the cavity.
 // All its points stay in the parent cup's local frame.
 const draw=rng(143831);
 for(let k=0;k<12;k++){
   const start=B.count,az=TAU*(k+draw(-.17,.17))/12;
   const cs=Math.cos(az),sn=Math.sin(az),reach=draw(.319,.682),lift=draw(.216,.446);
   const side=draw(-.116,.107),seed=draw(.132,.957);
   for(let j=0;j<4;j++){
     let t=[0,.417,.812,1][j];
     let s=.202+reach*(t*t*.71+.29*t),h=.838+lift*t;
     let r=[.076,.101,.093,.017][j]*draw(.841,1.09);
     for(let f=0;f<4;f++){
       let a=f*TAU/4,u=r*Math.cos(a),w=r*Math.sin(a);
       let x=s+u*.67,y=side*t*t+w;
       q.set(cs*x+sn*y,h-.473*u,-sn*x+cs*y);
       shade.setRGB(.64+.73*t,.6+.713*t,.53+.87*t);
       B.sample(q,shade,15,t,0,seed,cs,sn,h*.667);
     }
   }
   B.close(start,4,[0],[0]);
 }
 const shape=B.finish(new T.Group(),null,'Radial corallite',0,0,0).geometry;
 return shape;
}
function radials(patch,list){
 if(!list.length)return;
 // Share the vertex streams and the index arrays. Geometry objects have
 // independent index choices to let neighbouring colonies change distance.
 const base=patch.calice||(patch.calice=calice());
 const geo=new T.BufferGeometry();
 for(const [name,a] of Object.entries(base.attributes))geo.setAttribute(name,a);
 for(const key of ['nearIndex','midIndex','farIndex','boundingSphere'])geo[key]=base[key];
 geo.setIndex(geo.farIndex);
 const cluster=new T.InstancedMesh(geo,patch.shader,list.length);
 cluster.name='Radial corallites';
 const o=new T.Object3D();
 for(let j=0;j<list.length;j++){
   const {point,direction,rise,radius,shade,angle}=list[j];
   o.quaternion.setFromUnitVectors(up,direction);
   o.rotateY(angle);
   o.position.copy(point);
   o.scale.set(radius,rise,radius);
   o.updateMatrix();
   cluster.setMatrixAt(j,o.matrix);
   cluster.setColorAt(j,shade);
 }
 cluster.computeBoundingSphere();
 cluster.visible=false;
 patch.root.add(cluster);
 return cluster;
}

export function antlers(patch,seed,S,habit){
 const R=rng((280761455*seed)|0),sections=[],sockets=[],release=[];
 const table=habit===1,clump=habit===2;
 let vertices=0;
 function axis(a,m,b,r,start,tip,order){
    const around=r[0]<.0059?7:r[0]<.009?9:r[0]<.019?12:16;
    const K=patch.mobile?Math.max(6,Math.round(.72*around)):around;
    const cap=order<=0?bud:ends;
    const bend=m.clone().sub(rot(a,.5,b));
    const angle=R(0,TAU),length=a.distanceTo(b);
    const roughness=R(.047,.154),winter=R(.0,.27);
    sections.push({a,m,b,bend,r,start,tip,order,K,cap,length,angle,roughness,winter});
    vertices+=K*(h0.length+cap.length);
 }
 function finish(){
    const B=new Growth(vertices,false,true);
    const tangent=v(),origin=v(),q=v(),direction=v(),normal=v(),ink=col(0),rim=col(0),old=col(0);
    for(const cell of sections){
      const {a,b,bend,r,start,tip,order,K,cap,length,angle,roughness,winter}=cell;
      const root=B.count,axial=order<=0;
      const stem=order>=2,pale=axial?R(.031,.148):0;
      const bound=b.clone().sub(a);
      const [i,z]=frame(bound.clone().normalize());
      const hue=start.clone().lerp(ochre,stem?R(.12,.34):R(.052,.19));
      const bloom=tip.clone().lerp(chalk,pale).multiplyScalar(axial?R(.777,1.196):1.);
      const colour=R(.827,1.173),grooves=Math.round(R(3,6)),flare=R(-.27,.31);
      const startLight=order===4?.013:order===3?.116:order===2?.192:order===1?.31:order===0?.432:.519;
      const source=R(.792,1.13);
      function centre(t){
         origin.copy(a).addScaledVector(bound,t).addScaledVector(bend,4.*t*(1.-t));
         tangent.copy(bound).addScaledVector(bend,4.-8.*t).normalize();
         i.addScaledVector(tangent,-i.dot(tangent)).normalize();
         z.crossVectors(tangent,i);
      }
      function radius(t){
         const s=t<.5?mix(r[0],r[1],t*2.):mix(r[1],r[2],t*2.-1.);
         return s*(1.+.049*Math.sin(11.4*t+angle)+roughness*Math.sin(21.7*t+angle)*.36);
      }
      function branch(t){
         const d=smooth(.147,1.042,t);
         ink.copy(hue).lerp(bloom,axial?d*d:d*.721);
         ink.lerp(algae,winter*(stem?.47:.141)*(1.-t));
         ink.multiplyScalar(colour*(.891+.272*t)*(stem?.87:1.));
      }
      for(let j=0;j<h0.length+cap.length;j++){
         const t=h0[j]??1,stub=j-h0.length;
         if(stub<0){
           centre(t);branch(t);
           old.copy(ink);
         }else{
           const [advance,scale,shade,light]=cap[stub];
           origin.copy(b).addScaledVector(tangent,advance*r[2]);
           ink.copy(old).lerp(chalk,shade).multiplyScalar(light);
         }
         const size=stub<0?radius(t):cap[stub][1]*r[2];
         const light=mix(startLight,axial?.941:startLight+.237,t);
         const capValue=stub<0?0:axial?(stub+1)/7:0;
         for(let k=0;k<K;k++){
           const az=TAU*k/K,ca=Math.cos(az),sa=Math.sin(az);
           const ripple=Math.sin(az*grooves+angle+t*2.61);
           const shift=1.+.087*Math.cos(az*2.+angle)+roughness*(.57*ripple+.32*Math.sin(7.*az-1.7*t+angle));
           normal.copy(i).multiplyScalar(ca).addScaledVector(z,sa);
           const height=stub<0?.059*size*Math.sin(t*11.27+az*3):size*(.053*ripple+flare*ca);
           q.copy(origin).addScaledVector(normal,size*shift).addScaledVector(tangent,height);
           rim.copy(ink).multiplyScalar((.919+.135*ripple+.067*ca)*source);
           B.sample(q,rim,0,light,0,seed,ca,sa,capValue);
         }
      }
      if(axial){
        B.close(root,K,[Math.min(K,8),raised],[4,lower]);
        const mouth=b.clone().addScaledVector(tangent,r[2]*.556);
        if(Math.cos(angle*11.13)>.051){
          const point=b.clone().addScaledVector(tangent,-.021*r[2]);
          sockets.push({point,direction:tangent.clone(),radius:.521*r[2],rise:.728*r[2],shade:bloom.clone(),angle});
        }
        release.push(mouth.x,mouth.y,mouth.z,tangent.x,tangent.y,tangent.z);
      }else B.close(root,K,[Math.min(K,8),rounded],[4,budlet]);

      // A young branch grows its lateral buds closer together. The
      // older joints stay bare in the shade of the branches above.
      const number=order===4?0:Math.round(clamp(length/(table?.0036:.0043)*(axial?1.04:order===1?.87:.645),2,56));
      const spirals=table?5:clump?4:3;
      for(let j=0;j<number;j++){
        const t=.092+.823*(j+R(.0,.941))/number;
        const az=angle+(TAU/spirals+.269)*j+R(-.303,.292);
        const ca=Math.cos(az),sa=Math.sin(az);
        centre(t);
        normal.copy(i).multiplyScalar(ca).addScaledVector(z,sa);
        direction.copy(normal).addScaledVector(tangent,R(.56,1.141)).addScaledVector(up,.216).normalize();
        if(direction.y<-.15&&R()<.76)continue;
        const w=radius(t),radius0=clamp(w*R(.193,.408),.0014,.0053);
        const rise=radius0*R(.957,1.76)*(table?.861:1.)+.211*w;
        const point=origin.clone().addScaledVector(normal,.738*w);
        branch(t);
        const shade=ink.clone().lerp(chalk,R(.021,.143)).multiplyScalar(R(.781,1.163));
        sockets.push({point,direction:direction.clone(),radius:radius0,rise,shade,angle:az});
        if(order<=1&&direction.y>.07&&j%4!==0){
          q.copy(point).addScaledVector(direction,.951*rise);
          release.push(q.x,q.y,q.z,direction.x,direction.y,direction.z);
        }
      }
    }
    const surface=B.finish(patch.root,patch.shader,'Acropora · axial cups',217,636,.018);
    surface.userData.buds=radials(patch,sockets);
    surface.userData.mouths=new Float32Array(release);
    surface.userData.seed=seed;
    patch.stone.push(surface);
 }
 return {axis,finish};
}
