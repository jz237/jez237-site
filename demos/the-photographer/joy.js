// Her captain is six. A half sheet from Monday's classifieds folded
// twice down the keel, the blue stripe running around both sides.
import * as T from 'three';
import {grid,wool,wood} from './tram-shapes.js';
const {abs,cos,sin,PI}=Math;
const blue=0x2c6093;
export function lost(b,paper){
 const x=-.039,y=1.6466,z=-5.784;
 function place(g,c,m,uv=wool){b.add(g,x,y,z,.001,.001,.001,c,m,null,uv)}
 function hull(u,v,s,puff=0){
  const t=abs(u),a=t*t;
  const w=u*(78+55*v);
  const lift=v*(41+22*a)+1.37*sin(4*u)*v;
  const d=(13+26*v)*(1-t)+6*(1-v)*Math.sin(t*PI);
  return [w,lift,s*(d+puff+.7*v*sin(8*u)),.66+.31*v+.09*u-.121*Math.pow(t,7)]
 }
 // Allow the folded sides to throw a short, soft umbra on the varnish.
 for(const [W,D,H,c] of [[.127,.041,.0007,0x695039],[.107,.029,.0011,0x473323],[.085,.021,.0014,0x30211a]]){
  const g=grid(26,1,(u,v)=>{
   const a=u*PI*2;
   return [v*W*cos(a),H,v*D*sin(a)*(1-.48*abs(cos(a))),.761]
  });
  b.add(g,x,y-.0005,z,1,1,1,c,null,null,wood)
 }
 for(const s of [-1,1]){
  for(const j of [-1,1]){
   const wing=grid(14,6,(u,v)=>{
    const X=j*u*(1-v);
    const Y=v*(106-7*(s===1?1:0))+4+7*u*(1-v);
    return [X*66+2*v,Y,s*(1.6+11.5*(1-u))*(1-v)-3*v,.516+.55*v+.163*u]
   });
   const ink=j*s===1;
   place(wing,ink?0xfbf4e7:0xdcd0b7,ink?paper:null,
    ink?[.087,.125,.289,.343]:wool)
  }
  place(grid(24,9,(u,v)=>hull(2*u-1,v,s)),s<0?0xe4ddc7:0xfff1cb);
  // A single cut edge; the folded newsprint peeks over the lip.
  place(grid(24,1,(u,v)=>hull(2*u-1,.971+.029*v,s,.55)),0xe5d7b6);
  place(grid(24,2,(u,v)=>hull(2*u-1,.778+.084*v,s,.58)),blue);
  place(grid(24,1,(u,v)=>hull(2*u-1,.683+.021*v,s,.48)),0x224573);
  place(grid(24,6,(u,v)=>hull(2*u-1,v,s,-1.2)),0xa18971,paper,[.063,.335,.294,.048]);
  const corner=grid(12,4,(u,v)=>{
   const q=-u-v*(1-u);
   return hull(q,v,s,1.12)
  });
  place(corner,0xfff4df,paper,[.083,.211,.254,.141])
 }
 // Grease pencil, following the starboard side, including the bend.
 function ink(pts){
  let last;
  for(const [u,v] of pts){
   const [a,d,c]=hull(u,v+.061,1,1.01);
   const p=[x+a/1000,y+d/1000,z+c/1000];
   if(last)b.rod(last,p,.00127,0x213f61,null,7);
   last=p
  }
 }
 ink([[.285,.526],[.34,.514],[.411,.502]]);
 ink([[.341,.513],[.362,.288],[.365,.226],[.341,.171],[.31,.146],[.239,.166],[.206,.213],[.194,.265]]);
 ink([[.545,.489],[.481,.473],[.456,.412],[.473,.25],[.52,.177],[.584,.164],
  [.626,.207],[.621,.326],[.589,.442],[.545,.489]]);
 ink([[.641,.484],[.738,.332],[.768,.476]]);
 ink([[.738,.332],[.799,.164]])
}
