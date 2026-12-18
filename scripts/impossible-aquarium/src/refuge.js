import * as T from 'three';
import {v,TAU,put,rng,smooth} from './base.js';

// The animal has somewhere to go during the day. A thin remnant of a
// table coral has become part of the wall. Leave a real gap behind it.
// The same limestone shader and sun pass cover both faces and the rock.
export function refuge(w){
 const R=rng(84217),I=56,K=121;
 const g=new T.BufferGeometry(),points=[],indices=[],occlusion=[];
 const p=v();
 for(let i=0;i<I;i++){
   const theta=(i+.115)/(I-.77)*Math.PI;
   const rim=Math.sin(theta)**.86,top=Math.cos(theta);
   for(let j=0;j<K;j++){
     const a=TAU*j/K;
     const erosion=.062*Math.sin(4*a+.71)+.037*Math.sin(11*a+.38)+.016*Math.cos(23*a)+.017*Math.sin(19*a-.27)+R(-.012,.012);
     const rear=Math.cos(a);
     const length=rim*(1.+erosion);
     const b=.138*length*Math.sin(a),d=.15*length*rear-.017*b;
     const terrace=d+.139;
     // Roots plunge into the face of the rock. On the exposed edge a
     // narrow step and chipped lips cast small irregular shadows.
     const skirt=.0023*Math.sin(147*b-92*d)+.0027*Math.sin(93*b+4*theta)
       +.005*Math.sin(131*d+67*b)*smooth(.53,1,rim)+R(-.0013,.0013);
     const rise=.216*smooth(-.023,.139,terrace+.05*Math.sin(a)*rim);
     const thickness=.032*Math.sign(top)*Math.abs(top)**.51;
     const x=-1.388+rise+thickness+.107*b-.056*d+.007*Math.cos(44*b)+skirt;
     p.set(x,-3.491+.866*b+.5*d,2.542+.866*d-.5*b);
     points.push(...p.toArray());
     occlusion.push(.197+.553*smooth(-.43,.53,top)*smooth(.06,.16,terrace)+R(.0,.09));
     if(!i)continue;
     const k=(i-1)*K+j,l=(i-1)*K+(j+1)%K;
     indices.push(k,l,l+K,k,l+K,k+K);
   }
 }
 for(let j=1;j<K-1;j++){
    const b=(I-1)*K;
    indices.push(0,j+1,j,b,b+j,b+j+1);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);
 g.setAttribute('occ',new T.Float32BufferAttribute(occlusion,1));
 g.computeVertexNormals();
 g.setAttribute('colony',new T.BufferAttribute(new Uint8Array(g.attributes.position.count*4),4,true));
 g.setAttribute('rounded',new T.BufferAttribute(new Float32Array(points.length),3));
 g.setAttribute('refined',g.attributes.normal);
 const cap=put(w.land,g,w.reef.rock.material,'Lip of the fissure');
 return cap;
}

// Three broken lips of coralline limestone frame the slit in the roof.
// Roots extend behind the original rock. Tiny tubes grow from the
// exposed ridges, sharing a vertex with their support.
export function cleft(w,root,plant){
 const R=rng(7234),points=[],indices=[],occ=[];
 const K=197,L=42,p=v();
 const ridge=(t,center,s)=>Math.exp(-(((t-center)/s)**2));
 const fracture=[];
 for(let j=0;j<K;j++){
   const a=j*TAU/K;
   const grain=.0073*Math.sin(5.*a-.86)+.0031*Math.cos(12.7*a)+.00197*Math.sin(28.*a+.37)+R(-.0013,.0013);
   const long=.048+.008*Math.cos(4.*a)+.008*Math.cos(9*a+.639);
   const elevation=.031+.023*Math.cos(3.*a+.913)+.011*Math.cos(5.*a-1.17)+.008*Math.sin(11.*a)+grain;
   fracture.push([a,grain,long,elevation]);
 }
 for(let i=0;i<=L;i++){
   const t=i/L;
   for(let j=0;j<K;j++){
     const [a,grain,long,elevation]=fracture[j];
     const x=Math.cos(a),z=Math.sin(a);
     const r=.052+long*(.28+1.67*t)+grain+.0053*Math.cos(13.5*t+7*a)+.003*Math.cos(22*a+14.2*t);
     const boulder=ridge(t,.279,.22)*.69+.38*ridge(t,.51,.331)+.27*ridge(t,.714,.132);
     const ledge=grain*.792+.0021*Math.cos(19.*a+43.*t)+.00113*Math.sin(38.9*t+24.*a)+R(-.0019,.0019);
     let h=boulder*elevation+ledge-.046*(1.-smooth(.0,.146,t))-.084*smooth(.651,1.,t);
     const zspan=r*.787;
     if(z<-.33)h-=.014*smooth(.31,.76,-z);
     p.set(r*x,h,zspan*z-.0074*x);
     if(i===15||i===17||i===21){
       if((j>103&&j<121||j>7&&j<15||j>157&&j<165)&&(i===17||j%4===1)&&j%3)plant(p.clone(),.87*R(.69,1.21),R());
     }
     p.applyQuaternion(root.quaternion).add(root.position);
     points.push(p.x,p.y,p.z);
     occ.push(.318+.498*smooth(-.018,.05,h)+R(-.084,.091));
     if(!i)continue;
     const k=(i-1)*K+j,l=(i-1)*K+(j+1)%K;
     indices.push(k,l,l+K,k,l+K,k+K);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setIndex(indices);g.computeVertexNormals();
 g.setAttribute('occ',new T.Float32BufferAttribute(occ,1));
 g.setAttribute('colony',new T.BufferAttribute(new Uint8Array(g.attributes.position.count*4),4,true));
 g.setAttribute('rounded',new T.BufferAttribute(new Float32Array(points.length),3));
 g.setAttribute('refined',g.attributes.normal);
 return put(w.land,g,w.reef.rock.material,'Fracture over the vault');
}
