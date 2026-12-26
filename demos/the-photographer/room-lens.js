import * as T from 'three';
import {negative} from './decode.js';
import {sampledBy} from './recovery.js';
import {tile} from './tenants.js';

// One extra negative on the stand. While walking, the wall still uses
// the common contact sheet. A fast thumb only queues the last request.
export function roomLens(paper){
 const place={value:new T.Vector4(-2,-2,1,1)};
 const sheet={value:paper.map};sampledBy(paper,sheet);
 paper.onBeforeCompile=s=>{
  s.uniforms.cropAt=place;s.uniforms.wirePrint=sheet;
  s.fragmentShader='uniform vec4 cropAt;uniform sampler2D wirePrint;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    vec2 within=(vMapUv-cropAt.xy)/cropAt.zw;
    if(all(greaterThanEqual(within,vec2(-.001)))&&all(lessThanEqual(within,vec2(1.001)))){
     diffuseColor*=texture2D(wirePrint,within);
    }else{
     #include <map_fragment>
    }
   `)
 };
 let slot=-1,loading=false,view=null;
 function remove(){
  if(slot===-1)return;
  const t=sheet.value;sheet.value=paper.map;slot=-1;
  place.value.set(-2,-2,1,1);
  t.dispose();t.image.close?.()
 }
 async function load(id){
  loading=true;
  try{
   const file='rooms/'+String(id+1).padStart(2,'0')+'.webp';
   const image=await negative(file);
   if(view?.plate!==id){image.close?.();return}
   const tex=new T.Texture(image);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=6;tex.needsUpdate=true;
   sheet.value=tex;place.value.set(...tile(id));slot=id
  }catch{
   if(view?.plate===id)view.fallback=true
  }finally{loading=false}
 }
 return pick=>{
  view=pick;
  if(!view){remove();return}
  if(view.plate===slot){view.sharp=true;return}
  remove();
  if(!loading&&!view.fallback)load(view.plate)
 }
}
