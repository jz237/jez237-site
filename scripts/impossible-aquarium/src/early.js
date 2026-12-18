// Start the expensive material variants before the corresponding
// colonies and fish arrive. Include the position attribute: Three uses
// its presence in the program key. No proxy is drawn or uploaded.
import * as T from 'three';
import {swim,guestColor,colorFish,clientColor,schoolColor} from './fish.js';
import {stoneV,stoneF} from './geology.js';
import {tissueV,tissueF} from './tissue.js';
import {coralV,coralF} from './night.js';
import {feedingVertex,feedingFragment} from './symbiosis.js';
export function earlyLinks(mobile){
 const scene=new T.Scene(),g=new T.BufferGeometry();
 g.setAttribute('normal',new T.BufferAttribute(new Float32Array(3),3));
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(3),3));
 function add(vertexShader,fragmentShader,defines={},transparent=false,instances=false){
   const m=new T.ShaderMaterial({vertexShader,fragmentShader,defines,side:T.DoubleSide,transparent,forceSinglePass:transparent});
   const mesh=instances?new T.InstancedMesh(g,m,1):new T.Mesh(g,m);
   if(instances==='garden')mesh.instanceColor=new T.InstancedBufferAttribute(new Uint8Array(3),3,true);
   scene.add(mesh);
 }
 add(swim,colorFish);
 add(swim,colorFish,{IS_FIN:1},true);
 add(swim,clientColor,{CLIENT:1});
 add(swim,schoolColor,{SCHOOL:1},false,true);
 add(swim,schoolColor,{SCHOOL:1,IS_FIN:1},true,true);
 add(swim,guestColor);
 add(swim,guestColor,{IS_FIN:1},true);
 add(stoneV,stoneF,mobile?{}:{REFINE:1});
 add(stoneV,stoneF,{IS_SAND:1});
 add(tissueV,tissueF);
 add(coralV,coralF);
 add(coralV,coralF,{TIPS:1},true);
 for(const flags of [{},{HOST:1,BULB:1},{BULB:1}])add(feedingVertex,feedingFragment,flags,false,'garden');
 return scene;
}
