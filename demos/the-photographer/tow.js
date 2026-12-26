// The pull separates plies unevenly. Along most of the bank the
// fibers snap; occasionally a knot of tow still connects both lips.
import {random} from './grain.js';
const ink=['#fff0cd','#f3e2bf','#dcb688','#c39e77','#a27b5d','#7f5641','#603a2c','#382416'];
const sin=Math.sin;
export function tow(rag,points,side,tear){
 const rnd=random(1219+41*side+tear*52+Math.floor(Math.abs(points.at(-1).x)*100));
 function shade(level){
  const step=Math.max(0,Math.min(7,Math.floor(1.14-level*7.76+rnd()*.91)));
  return ink[step]
 }
 function fiber(j,l,whole,turn,weight,base,loose){
  const a=points[j],b=points[Math.min(points.length-1,Math.max(0,l))];
  const length=a.w*(.27+rnd()*.6)+.02;
  const dip=whole?.17+.61*rnd():length*(.27+rnd()*.89);
  const bend=(rnd()-.5)*(whole?.48:.172),N=whole?10:6;
  let top=[],edge=[];
  for(let n=0;n<=N;n++){
   const u=n/N,theta=Math.PI*u,k=sin(theta);
   const x=a.x+u*(b.x-a.x)+bend*k;
   const z=a.z+(b.z-a.z)*u;
   const w=a.w*(1-u)+b.w*u;
   const pull=(whole?w*2:length)*u;
   const noise=sin(u*8+turn)*(.012+.045*loose)+rnd()*.014;
   const harmonic=sin(u*12+turn)*.044*loose;
   const h=base+(noise+harmonic)*k-dip*(whole?k:u*u)+(!whole?.12*k*loose:0);
   const thick=(tear===5?.53:1)*weight*(whole?.86:1-u*.963)*(.64+rnd()*.62);
   const node={x,y:a.y-.023,z,k:a.k,dy:h+.023,
    dz:side*(w-pull-.007+noise*k*loose),u:x*.77,v:.79-u*.26,c:shade(h)};
   top.push(node);
   edge.push({...node,x:x+thick,dy:h+.023+thick*sin(turn+theta*3),dz:node.dz+thick*.42,
    v:node.v+.012,c:shade(h-.085)});
  }
  rag.strip(top,edge)
 }
 for(let j=2;j<points.length-4;j++){
  const p=points[j];if(p.w<.14)continue;
  const seed=rnd(),angle=rnd()*6.28;
  // Bundles of nearly parallel strands at a damaged stretch.
  if(tear!==5&&side>0&&seed<.039&&p.w>.23){
   const inc=Math.round((rnd()-.5)*9),g=-.29+rnd()*.381;
   const count=rnd()<.8?2:4;
   for(let t=0;t<count;t++)
    fiber(j+t,j+inc+t,true,angle+.13*t,.004+rnd()*.013,g+.031*t,.051);
  }
  if(seed>.52)continue;
  const bottom=.126-rnd()**2*.59,u=Math.round((rnd()-.5)*11);
  fiber(j,j+u,false,angle,.004+rnd()**3*.034,bottom,.24+rnd()*.7);
  if(rnd()<.29)fiber(j,j-u,false,angle-1.2,.003+rnd()*.012,bottom+.017,.2)
 }
}
