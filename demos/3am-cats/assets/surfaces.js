import * as T from './three.module.min.js';
const stock=new Map();
export async function loadPrints(){
  const response=await fetch(new URL('prints.bin?v=4b3aa84c5c6a',import.meta.url));
  if(!response.ok)throw Error('Missing printed surfaces');
  const bytes=new Uint8Array(await response.arrayBuffer()), end=bytes.indexOf(10);
  const header=JSON.parse(new TextDecoder().decode(bytes.subarray(0,end)));
  let offset=end+1;
  let entries=Object.entries(header).map(([type,size])=>{
    let data=bytes.subarray(offset,offset+size);offset+=size;
    return {type,data};
  });
  if(offset!==bytes.length)throw Error('Invalid surface pack');
  async function worker(){
    while(entries.length){
      const {type,data}=entries.shift();
      const bmp=await createImageBitmap(new Blob([data],{type:'image/webp'}),{imageOrientation:'flipY',colorSpaceConversion:'none'});
      const texture=new T.Texture(bmp);
      texture.wrapS=texture.wrapT=T.RepeatWrapping;
      texture.anisotropy=['oak','rug','paper','check','quilt'].includes(type)?4:2;
      texture.flipY=false;
      texture.needsUpdate=true;
      stock.set(type,texture);
    }
  }
  const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  white.needsUpdate=true;stock.set('plain',white);
  await Promise.all([worker(),worker(),worker()]);
}
export function swatch(type){return stock.get(type)||stock.get('plain')}
