import * as T from 'three';
import {vec} from './batch.js';
import {grid} from './focal.js';
const {PI,sin,cos}=Math;

// Local axes: out across the rim, along it, toward the driver.
// The crease at the base of a finger belongs to the palm. The end of
// each finger disappears behind the rim; the thumbs come up inside.
export function hold(b,side,person,at,end,cloth){
 const {p:ring,dye:tone,uv:map,path}=end;
 const pos=[],uv=[],ink=[],ix=[],outline=[];
 const n=16;
 function sew(k,j,m){
  if(j&&k){
   const d=pos.length/3-1,c=d-1,a=c-m-1,h=a+1;
   ix.push(a,h,d,a,d,c)
  }
 }
 function grain(p,normal,t,k,weight){
  pos.push(p.x,p.y,p.z);
  const roll=.892+.078*cos(t+.63*sin(k*5.2));
  uv.push(roll,1-(8+560*(.826+.062*sin(k*4.1+cos(t)*.8)))/1728);
  const edge=.612+normal.y*.222+.098*side*normal.x;
  ink.push(weight*(person?1:edge))
 }
 const wrist=path.getPoint(1);
 const radius=pos=>vec(...pos).sub(wrist).normalize();
 const start=ring.length/3-n-1;
 for(let l=0;l<=n;l++){
  const a=start+l;
  pos.push(...ring.slice(3*a,3*a+3));uv.push(...map.slice(2*a,2*a+2));
  ink.push(person?.78:tone[a])
 }
 const palm=[
  // u, v, depth; transverse & vertical radii; ambient
  [17,-60,43,25,24,.986],[15,-55,41,26,23,.992],
  [12,-48,39,29,20,1.032],[9,-41,35,30.8,19,1.039],
  [7,-33,32,32,17.5,1.052],[6,-25,31,32,17,.991],
  [5,-18,29,30.9,16,1],[4,-11,28,30,15,1.021],
  [4,-4,27,29,14.3,1.043],[4,4,26,28,13.7,1.03],
  [4,11,26,26.2,13.1,1.021],[4,18,25,25,12.7,1.067],
  [5,24,25,22.2,11,1.052],[5,29,25,16.1,8,.981],
  [5,32,25,8.4,5,.98],[5,33,25,.4,.4,.86]
 ];
 for(const [i,[x,y,z,rx,rz,a]] of palm.entries()){
  const base=at(x*.001,y*.001,z*.001);
  for(let l=0;l<=n;l++){
   const t=l*2*PI/n;
   const crest=Math.max(cos(t),0)**3;
   const ridge=(.52+.42*sin((y+2)*.42))*Math.sin(t*5+.34)*crest;
   const p=at((x-side*rx*sin(t))*.001,y*.001,(z+rz*cos(t)+ridge)*.001);
   const normal=p.clone().sub(base).normalize();
   if(i<3){
    const a=start+l;
    const source=vec(...ring.slice(3*a,3*a+3));
    const delta=source.clone().sub(wrist).add(base);
    p.lerp(delta,.85-.33*i);
    normal.lerp(radius(source.toArray()),.85-.33*i)
   }
   grain(p,normal,t,i/16,a);
   sew(i+1,l,n)
  }
 }
 grid(outline,0,n,palm.length,7,7,true);
 const nail=new T.SphereGeometry(1,10,5);
 const lacquer=person?0xc58563:0xe8ae90;
 function digit(rows,r,finger){
  const hull=rows.map(([x,y,z])=>at(.001*x,.001*y,.001*z));
  const path=new T.CatmullRomCurve3(hull);
  const m=10,start=pos.length/3,len=rows.length-1;
  const count=2*len;
  const axis=at(0,1,0).sub(at(0,0,0)).normalize();
  if(finger===4)axis.copy(at(-.38,.72,-.11).sub(at(0,0,0))).normalize();
  for(let j=0;j<=count;j++){
   const k=j/count;
   const [,, ,u,v=1]=rows[j>>1];
   const mid=!!(j%2);
   const w=(mid?(u+rows[(j+1)>>1][3])*.5:u)*r*.001;
   const h=(mid?(v+(rows[(j+1)>>1][4]||1))*.5:v);
   const a=path.getPoint(k),t=path.getTangent(k);
   const f=t.clone().cross(axis).normalize(),l=f.clone().cross(t).normalize();
   for(let b=0;b<=m;b++){
    const phi=b*2*PI/m;
    const normal=f.clone().multiplyScalar(cos(phi)).addScaledVector(l,sin(phi));
    const p=a.clone().addScaledVector(normal,w);
    grain(p,normal,phi,k+.173*finger,h*(1-.117*sin(phi)**6));
    sew(j,b,m)
   }
   if(j===count-3){
    const out=f.clone().multiplyScalar(finger===4?side:-side);
    const q=new T.Quaternion().setFromRotationMatrix(
     new T.Matrix4().makeBasis(t.clone().cross(out),t,out));
    b.add(nail,...a.clone().addScaledVector(out,w*.83).toArray(),
     .0043,.00537,.00147,lacquer,null,q)
   }
  }
  grid(outline,start,m,count,4,6,true)
 }
 for(let j=0;j<4;j++){
  const y=22-j*14.6,w=8.29-Math.max(0,j-1)*.57;
  const y2=y-1.5+.85*j;
  digit([
   [8,y,27,1.17,.981],[14,y,24,1.09,1.057],[18,y,20,1.04,1.02],
   [21,y,15,.978,1],[22.4,y2,11,1.03,1.081],[22.9,y2,8,.966,.94],
   [23.2,y2,5,.93,1],[22.5,y2,1,.904,.98],[21.3,y2,-4,.96,.978],
   [19,y2,-8,.922,.96],[16,y2,-12,.858,.836],[11,y,-15,.86,.86],
   [5,y,-17,.827,.915],[.7*j,y,-16,.7,.842],[-3+j,y,-15,.416,.788],
   [-4.1+j,y,-14.6,.025,.725]
  ],w,j)
 }
 digit([[-9,-30,32,1.18],[-14,-25,26,1.09],[-18,-18,19,.979],
  [-20,-12,14,.924],[-21,-6,10,1.026],[-21,.1,7,.942],
  [-20,6,5,.88],[-18,10,4,.63],[-17,12,4,.08]],10.4,4);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('dye',new T.Float32BufferAttribute(ink,1));g.setIndex(ix);
 g.userData.pencil=outline;g.computeVertexNormals();
 b.add(g,0,0,0,1,1,1,person?0x995d41:0xf9efea,person?null:cloth)
}
