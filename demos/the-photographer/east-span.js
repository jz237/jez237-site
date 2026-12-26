import * as T from 'three';
import {bridgeLine} from './bridge-line.js';
import {stringLine} from './overhead.js';

// The quay sits at 127 metres. Advance the steel four metres in the
// middle. Set the ends back on the abutments painted on the quay.
const ramp=T.MathUtils.smoothstep;
function iron(x,y,gap=0){
 const reach=ramp(x,407,599)*(1-ramp(x,1005,1130));
 const z=127-(3.85+.003*(x-831)+gap)*reach*(1-ramp(y,451,491));
 const k=(z-4)/123;
 return [(-18.7-(x-1024)*223/2048)*k,
  1.615+(14-1.615+(512-y)*223/2048)*k,z]
}
function height(x){
 return 430+.000041*(x-694.5)**2+.00025*(x-715)
}
function trestle(scene,map){
 const g=new T.PlaneGeometry(1,1,44,19);
 const {position,uv}=g.attributes;
 for(let i=0;i<uv.count;i++){
  const x=400+744*uv.getX(i),y=508-208*uv.getY(i);
  position.setXYZ(i,...iron(x,y))
 }
 g.computeBoundingSphere();
 const mat=new T.MeshBasicMaterial({map,fog:false,transparent:true,depthWrite:false});
 mat.customProgramCacheKey=()=>'riverIron';
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),.179);
   #include <opaque_fragment>`)
 };
 const mesh=new T.Mesh(g,mat);
 mesh.name='Delaware • east span';mesh.renderOrder=-8;
 scene.add(mesh)
}
function suspend(scene,front){
 const {lay,hang}=stringLine();
 const main=front?0x756e62:0x877c6b,thin=front?0x8c7e6b:0xa19179;
 const side=front?.37:-.45;
 for(const [x0,y0,x1,y1,bend] of front?
    [[813.9,351.6,457,432,2.43],[850.8,319.1,1128,437,1.197]]:
    [[817.5,322,422,432,1.825],[848.6,343.2,1118,435,1.51]]){
  let last=iron(x0,y0,side);
  const steps=Math.round(Math.abs(x1-x0)/8.5);
  for(let n=1;n<=steps;n++){
   const u=n/steps,x=T.MathUtils.lerp(x0,x1,u);
   const y=T.MathUtils.lerp(y0,y1,1-(1-u)**bend);
   const end=iron(x,y,side);
   lay(main,last,end,front?.083:.074);
   if(n<steps&&height(x)-y>1.8){
    lay(thin,end,iron(x,height(x)+1,side),front?.022:.017);
    // Collar, separate from the vertical strand.
    lay(main,iron(x-.377,y-.14,side),iron(x+.377,y+1.46,side),.129)
   }
   last=end
  }
 }
 hang(scene,{order:front?-6:-9,fog:false,label:front?'East bank • near cables':'East bank • far cables'})
}

export function suspension(scene,map){
 trestle(scene,map);
 suspend(scene,false);suspend(scene,true);
 return bridgeLine(scene,iron,height)
}
