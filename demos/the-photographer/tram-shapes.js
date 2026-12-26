// Profiles shared by the rolling stock. UV coordinates stay attached
// to the local cloth or wood when the car moves, turns or is visited.
import * as T from 'three';
export const wood=[.006,.506,.488,.488],hide=[.506,.506,.488,.488],
 wool=[.006,.006,.488,.488],steps=[.506,.006,.488,.488];
export const PI=Math.PI,h=PI/2;
export const box=new T.BoxGeometry();
export function grid(cols,rows,point){
 const p=[],uv=[],strength=[],faces=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const [x,y,z,c=1,a=j/cols,b=i/rows]=point(j/cols,i/rows,j,i);
  p.push(x,y,z);strength.push(c);uv.push(a,b);
  if(i&&j){
   const end=i*(cols+1)+j,start=end-cols-2;
   faces.push(start,start+1,end,start,end,end-1)
  }
 }
 const geo=new T.BufferGeometry();
 for(const [key,v,n]of [['position',p,3],['dye',strength,1],['uv',uv,2]]){
  geo.setAttribute(key,new T.Float32BufferAttribute(v,n))
 }
 geo.setIndex(faces);geo.computeVertexNormals();return geo
}

// Pillow, dished face with an inset welt running all the way around it.
export function cushion(width,height,depth,r=.043,back=false){
 const w=width*.5,l=height*.5;
 const section=back?[[1,-.58,.421],[1,-.38,.617],[.998,.294,.74],[.987,.42,1.09],
  [.969,.55,1.26],[.957,.55,.81],[.94,.5,.95],[.78,.48,1],[.002,.462,.825]]:
  [[.973,-.493,.21],[1,-.367,.514],[.998,.182,.637],[.989,.341,.811],
   [.981,.389,1.43],[.977,.402,.48],[.971,.401,.62],[.946,.484,1.08],
   [.804,.501,1.059],[.517,.456,.976],[.004,.437,.834]];
 return grid(20,section.length-1,(a,t,j,i)=>{
  const [s,z,c]=section[i];
  const phase=Math.floor((j%20)/5);
  const angle=phase*h+j%5*h/4;
  const x=((phase===0||phase===3?w-r:r-w)+r*Math.cos(angle))*s;
  const y=((phase<2?l-r:r-l)+r*Math.sin(angle))*s;
  const polish=.878+.17*Math.cos(x*23+y*8+z*4);
  return [x,y,depth*z,c*(back?1:polish),.5+x/width,.5+y/height]
 })
}

// A sequence of [height,half width,half depth,lean,forward,occlusion] rows.
export function drape(profile,n=14,flutes=0){
 return grid(n,profile.length-1,(a,t,j,i)=>{
  const [y,w,d,x=0,z=0,c=1,crease=flutes]=profile[i];
  const arc=a*2*PI;
  const k=1+.032*Math.sin(arc*8+y*2.214)*crease;
  return [x+w*Math.sin(arc)*k,y,z+d*Math.cos(arc)*k,c*(1+(k-1)*2.15)]
 })
}

// Beyond the atlas: polished fittings are lit from the car windows instead.
export const alloy=[2,0,0,0];
export const hanger=(s,i)=>(i-3.5)*1.102+(i===5&&s===1?.426:0);
