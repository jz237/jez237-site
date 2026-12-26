import * as THREE from 'three';

// Fit the silhouette to a safe area, allowing for perspective and the projecting battery.
// Each preset needs only a few cached poses, even when scrubbing the 308-piece view.
const directions = {drive:[5,6.8,4.75],plug:[6,5.3,-4.5],suspension:[6,3.4,4.8],airflow:[8,1.15,.35],hero:[6,2.55,6.8],side:[1,.045,0],front:[0,.075,1],top:[0,1,.0001],rear:[-5,2.45,-7.5],passenger:[-6,2.55,6.8],leftRear:[6,2.55,-6.8],rightRear:[-6,2.55,-6.8]};
const {Vector3,MathUtils}=THREE;

export function makeFraming(parts,camera){
 const samples=[], v=new Vector3();
 for(const p of parts){
  p.mesh.updateWorldMatrix(true,false);
  const pos=p.mesh.geometry.attributes.position,step=Math.max(1,Math.floor(pos.count/64));
  for(let i=0;i<pos.count;i+=step){
   v.fromBufferAttribute(pos,i).applyMatrix4(p.mesh.matrixWorld);
   samples.push(v.x,v.y,v.z,...p.offset.toArray(),...p.spread.toArray());
  }
 }
 const points=new Float32Array(samples),cache=new Map();
 let lastAspect;
 function compute(name,amount){
  const back=new Vector3(...directions[name]).normalize();
  const right=new Vector3().crossVectors(camera.up,back).normalize();
  const up=new Vector3().crossVectors(back,right);
  const spread=MathUtils.smoothstep(amount,.55,1);
  const tan=Math.tan(MathUtils.degToRad(camera.fov*.5));
  const xSlope=tan*camera.aspect*(camera.aspect<1.05?.88:.80);
  const ySlope=tan*(name==='hero'?.68:.71);
  // For a view axis u, the two limiting frustum planes give the minimum eye
  // distance and center exactly. This avoids a per-frame traversal or zoom jitter.
  let l=-Infinity,r=l,t=l,b=l,lo=Infinity,hi=-Infinity;
  for(let i=0;i<points.length;i+=9){
   v.set(points[i]+points[i+3]*amount+points[i+6]*spread,
         points[i+1]+points[i+4]*amount+points[i+7]*spread,
         points[i+2]+points[i+5]*amount+points[i+8]*spread);
   const x=v.dot(right),y=v.dot(up),z=v.dot(back);
   l=Math.max(l,-x+z*xSlope);r=Math.max(r,x+z*xSlope);
   t=Math.max(t,y+z*ySlope);b=Math.max(b,-y+z*ySlope);
   lo=Math.min(lo,z);hi=Math.max(hi,z);
  }
  const depth=(lo+hi)/2, distance=Math.max((l+r)/(2*xSlope),(t+b)/(2*ySlope))-depth;
  const target=right.multiplyScalar((r-l)/2).addScaledVector(up,(t-b)/2).addScaledVector(back,depth);
  return {target,to:target.clone().addScaledVector(back,distance)};
 }
 return (name,amount)=>{
  if(lastAspect!==camera.aspect){cache.clear();lastAspect=camera.aspect}
  function at(n){
   const key=name+n;
   if(!cache.has(key))cache.set(key,compute(name,n/10));
   return cache.get(key);
  }
  const x=amount*10,from=at(Math.floor(x)),end=at(Math.ceil(x));
  return {target:from.target.clone().lerp(end.target,x%1),to:from.to.clone().lerp(end.to,x%1)};
 };
}
