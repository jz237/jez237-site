import {smooth} from './grain.js';
// Winding forward from the corner of the original mount. The pale
// edges of the tear in the paper and the upper windows share this path.
export const crown=[[1595,22],[1643,57],[1713,64],[1762,125],[1794,119],
 [1835,171],[1871,181],[1914,241],[2007,266],[2094,310]];
// The lower corner is measured on the ground rather than the paper.
// Westing, far edge, near edge. The narrowest part passes between a
// litter basket and the foot of a trolley pole.
const lower=[[1.53,1.824,1.824],[1.621,1.518,1.949],[1.825,1.371,2.023],
 [2.046,1.311,2.262],[2.201,1.079,2.302],[2.45,1.041,2.578],
 [2.668,.908,2.61],[2.902,.836,2.799],[3.15,.82,2.731],[3.775,.761,2.983],
 [4.31,.725,3.013],[5.59,1.066,2.643],[6.516,1.589,2.289],
 [7.518,1.625,2.273],[8.376,1.55,2.64],[9.785,1.179,2.871],[11.55,.932,2.52]];
export function heel(project){
 return [[375,1483],...lower.slice(1,8).map(([x,z])=>project(-x,0,z)),[16,1241]]
}
export function notch(x){
 const s=-x;
 if(s<=lower[0][0])return {z:1.824+3.174*smooth(-1.53,.241,x),w:0,k:0};
 let i=1;
 while(i<lower.length-1&&lower[i][0]<s)i++;
 const [a,lo,hi]=lower[i-1],[b,m,n]=lower[i];
 const k=Math.min(1,(s-a)/(b-a));
 const p=s*21.1,r=.02*Math.sin(p)+.032*Math.sin(.486*p)+.013*Math.sin(p*2.87);
 const far=lo+k*(m-lo)+r;
 const near=hi+k*(n-hi)+.048*Math.sin(p*.82)+.031*Math.sin(.27*p);
 return {z:(far+near)*.5,w:Math.max(0,(near-far)*.5),k:0}
}
