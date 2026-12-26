import * as THREE from 'three';
import {groundHeight} from './Ground';
import {LEDGE} from './Layout';

const START=new THREE.Vector2(LEDGE.x+.06,LEDGE.z+.055),AXIS=new THREE.Vector2(.475,.175),RIGHT=new THREE.Vector2(-AXIS.y,AXIS.x).normalize();
/** Half its width, `u` of the way down. */
const halfWidth=(u:number)=>(.119-.021*u)*(1+.035*Math.sin(u*27)+.018*Math.sin(u*63));
/** How far it has come down from the ledge (0) to the sand (1). It leaves the
 * ledge over a long, worn crest, wide enough for all four paws to follow it at a
 * walk, runs straight, and eases out onto the sand. */
function descent(u:number){
  if(u>=.5)return u*u*(3-2*u);
  const past=u-1/6,round=.155;
  return 1.5*(past<=-round?0:past>=round?past:(past+round)**2/(4*round));
}
const topAt=(u:number,floor:number)=>THREE.MathUtils.lerp(.273,floor-.002,descent(u));

/** Where it runs out flush into the sand: the middle of its last edge, and half that edge as a vector. */
export const TOE={x:START.x+AXIS.x,z:START.y+AXIS.y,ax:RIGHT.x*halfWidth(1),az:RIGHT.y*halfWidth(1)};

/** The slabs of the ledge are worn down where the incline runs out over them:
 * how high they may still stand at this place. */
export function ledgeWear(x:number,z:number){
  const dx=x-START.x,dz=z-START.y,u=(dx*AXIS.x+dz*AXIS.y)/AXIS.lengthSq();
  if(u<=0)return Infinity;
  const beside=Math.max(0,Math.abs(dx*RIGHT.x+dz*RIGHT.y)-halfWidth(Math.min(u,1))*.86);
  return topAt(Math.min(u,1),groundHeight(x,z))-.0016+.005*(1-THREE.MathUtils.smoothstep(u,0,.09))+beside*.45;
}

/** A closed, worn sandstone incline joining the existing ledge to the sand. */
export function climbingStoneGeometry(){
  const along=64,across=20,positions:number[]=[],sandy:number[]=[],indices:number[]=[];
  for(let layer=0;layer<2;layer++)for(let i=0;i<=along;i++)for(let j=0;j<=across;j++){
    const u=i/along,v=j/across*2-1,width=halfWidth(u);
    const x=START.x+AXIS.x*u+RIGHT.x*v*width,z=START.y+AXIS.y*u+RIGHT.y*v*width;
    const floor=groundHeight(x,z),top=topAt(u,floor);
    const edge=Math.max(0,(Math.abs(v)-.82)/.18),wear=.00065*Math.sin(u*91+v*9)*Math.sin(u*35-v*7)*Math.sin(Math.PI*u);
    const surface=top+wear-edge*edge*Math.min(.008,(top-floor)*.35);
    positions.push(x,layer ? Math.max(.062,surface-.027) : surface,z);
    // Sand has blown over it where it hardly stands out any more.
    sandy.push(1-THREE.MathUtils.smoothstep(top-floor,.002,.021));
  }
  const row=across+1,layerSize=(along+1)*row;
  for(let i=0;i<along;i++)for(let j=0;j<across;j++){
    const a=i*row+j,b=a+row,c=b+1,d=a+1;
    indices.push(a,d,b,b,d,c,a+layerSize,b+layerSize,d+layerSize,b+layerSize,c+layerSize,d+layerSize);
  }
  const edge:number[]=[];
  for(let i=0;i<=along;i++)edge.push(i*row);
  for(let j=1;j<=across;j++)edge.push(along*row+j);
  for(let i=along-1;i>=0;i--)edge.push(i*row+across);
  for(let j=across-1;j>0;j--)edge.push(j);
  for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];indices.push(a,b,a+layerSize,b,b+layerSize,a+layerSize);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('sandy',new THREE.Float32BufferAttribute(sandy,1));g.setIndex(indices);g.computeVertexNormals();return g;
}
