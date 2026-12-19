import * as T from 'three';
import {decodeBytes} from './unpack.js';
import foliosa from './data/skins/foliosa.webp';
import micromussa from './data/skins/micromussa.webp';
import cyanea from './data/skins/cyanea.webp';
import mobula from './data/skins/mobula.webp';
import zoanthus from './data/skins/zoanthus.webp';
import encrusted from './data/skins/encrusted.webp';
import limestone from './data/skins/limestone.webp';
import aragonite from './data/skins/aragonite.webp';
import carapace from './data/skins/carapace.webp';
import scallop from './data/skins/scallop.webp';
import ophiuroid from './data/skins/ophiuroid.webp';
import cinnamon from './data/skins/cinnamon.webp';
import silver from './data/skins/silver.webp';
import copper from './data/skins/copper.webp';
import regal from './data/skins/regal.webp';
import diamond from './data/skins/diamond.webp';
import rostratum from './data/skins/rostratum.webp';
import anthias from './data/skins/anthias.webp';
import chromis from './data/skins/chromis.webp';
import cardinal from './data/skins/cardinal.webp';
import lantern from './data/skins/lantern.webp';
import lysmata from './data/skins/lysmata.webp';
import maxima from './data/skins/maxima.webp';
import yellow from './data/skins/yellow.webp';

// The skin is diffuse colour only. Sample in display space to separate
// melanin, pearly guanine and reflective metallic stripe before lighting.
export async function makeStudies(result={},upload){
 const plates={0:silver,1:copper,2:regal,3:diamond,4:anthias,5:chromis,6:cardinal,7:yellow,8:lantern,9:cinnamon,10:rostratum,maxima,lysmata,ophiuroid,scallop,carapace,aragonite,limestone,mobula,cyanea,micromussa,foliosa,zoanthus,encrusted};
 const loader=new T.ImageLoader();
 const route=new URLSearchParams(location.search).get('view');
 const order=({tiny:['foliosa','micromussa','encrusted','limestone'],endless:['4','2','5','0','limestone'],night:['8','limestone','lysmata','ophiuroid']})[route];
 const priority=Array.isArray(order)?order:['0','aragonite','limestone'];
 const rank=a=>priority.includes(a[0])?priority.indexOf(a[0]):99;
 await Promise.all(Object.entries(plates).sort((a,b)=>rank(a)-rank(b)).map(async([kind,src])=>{
   const map=result[kind]=new T.Texture();
   if(globalThis.createImageBitmap){
     try{
       const blob=src.startsWith('data:')?new Blob([decodeBytes(src.slice(src.indexOf(',')+1))],{type:'image/webp'}):await (await fetch(src)).blob();
       map.image=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
     }catch{/* Some browsers only decode WebP through a regular image. */}
   }
   if(!map.image)map.image=await loader.loadAsync(src);
   map.name='Pigment study '+kind;
   map.flipY=false;
   if(kind==='maxima'||kind==='limestone'||kind==='encrusted'||kind==='carapace'||kind==='aragonite'||kind==='cyanea'||kind==='foliosa')map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
   map.colorSpace=T.NoColorSpace;
   map.anisotropy=4;
   map.needsUpdate=true;upload?.(map);
 }));
 return result;
}
