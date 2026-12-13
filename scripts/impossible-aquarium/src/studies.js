import * as T from 'three';
import silver from './data/skins/silver.webp';
import copper from './data/skins/copper.webp';
import regal from './data/skins/regal.webp';
import goby from './data/skins/goby.webp';
import lysmata from './data/skins/lysmata.webp';
import yellow from './data/skins/yellow.webp';

// The skin is diffuse colour only. Sample in display space to separate
// melanin, pearly guanine and reflective metallic stripe before lighting.
export async function makeStudies(){
 const plates={0:silver,1:copper,2:regal,3:goby,7:yellow,lysmata};
 const loader=new T.TextureLoader();
 const result={};
 await Promise.all(Object.entries(plates).map(async([kind,src])=>{
   const map=await loader.loadAsync(src);
   map.name='Pigment study '+kind;
   map.flipY=false;
   map.colorSpace=T.NoColorSpace;
   map.anisotropy=4;
   map.needsUpdate=true;
   result[kind]=map;
 }));
 return result;
}
