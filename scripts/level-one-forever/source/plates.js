import * as T from 'three'

// Small screens seldom project a whole slope across 1500 pixels. Restrict the
// scenery at decode time. Keep the visor, stitched cloth, paint, leather and iris
// at the full source resolution since players can get very close to those.
const mobileSizes={
  leathercut:[864,864],
  pearl:[768,768],
  pleat:[864,864],
  shingle:[864,576],
  sound:[1536,768],peak:[1024,512],moss:[640,640],rock:[704,704],paving:[640,640],
  cedar:[640,640],ivy:[512,512],ashlar:[640,640],slate:[768,768],granite:[768,768],
  pine:[480,800],bough:[512,512],flowers:[576,576],fescue:[576,576],whaleskin:[768,768],
  clapboard:[792,616],hearth:[448,448],study:[448,448],kitchen:[448,448],chalk:[704,704],
  lathed:[672,672],brine:[512,512],scour:[768,768],chip:[768,768],teak:[720,480],saddle:[704,704],shale:[608,608],
  hazel:[1024,1024],outer:[896,896],foxing:[672,672],knitloop:[864,864],welt:[896,896],granules:[768,768],bloomskin:[640,640],chlorophyll:[576,576],lacuna:[1024,1024],seafoam:[896,448],saltline:[896,896],russet:[896,896],spindle:[840,672]
}
const threaded=typeof document==='undefined'
export async function materialSet(keys,tex,mobile){
  const next=keys.slice()
  async function load(){
    while(next.length){
      const name=next.shift(),size=mobile&&mobileSizes[name],path='art/'+name+'.webp'
      let v
      if(threaded){
        const options={imageOrientation:'flipY',premultiplyAlpha:'none'}
        if(size)Object.assign(options,{resizeWidth:size[0],resizeHeight:size[1],resizeQuality:'high'})
        const bitmap=await new T.ImageBitmapLoader().setOptions(options).loadAsync(path)
        v=new T.Texture(bitmap)
      }else{
        v=await new T.TextureLoader().loadAsync(path)
        if(size){
          const canvas=document.createElement('canvas')
          canvas.width=size[0];canvas.height=size[1]
          const draw=canvas.getContext('2d')
          draw.imageSmoothingQuality='high'
          draw.drawImage(v.image,0,0,...size)
          v.image=canvas
        }
      }
      v.colorSpace=['scour','brine','outer','lathed','fleece','knitloop','welt','seafoam','saltline','spindle'].includes(name)?T.NoColorSpace:T.SRGBColorSpace
      // These five masks are sampled exclusively through .r. Preserve
      // the decoded channel, resolution and mip chain in a single byte.
      if(['seafoam','saltline','spindle','fleece','knitloop'].includes(name))v.format=T.RedFormat
      v.wrapS=v.wrapT=T.MirroredRepeatWrapping
      v.anisotropy=mobile?2:6;v.needsUpdate=true;v.name=name
      tex[name]=v
    }
  }
  // Limit concurrent WebP decodes while the first screen accepts input.
  await Promise.all(Array.from({length:Math.min(keys.length,mobile?5:13)},load))
}
export const skyPlates=['sound','peak']
export const landPlates=[
  'leathercut',
  'pearl',
  'pleat',
  'shingle',
  'moss','rock','cedar','bronze','whaleskin','paving','ivy','granite','pine','bough','fescue','flowers',
  'slate','ashlar','hearth','study','kitchen','clapboard','chalk','blubber','enamel','twill','hide',
  'scour','brine','lathed','chip','fleece','outer','hazel','teak','saddle','shale','foxing','knitloop','welt','granules','bloomskin','chlorophyll','lacuna','seafoam','saltline','russet','spindle'
]
