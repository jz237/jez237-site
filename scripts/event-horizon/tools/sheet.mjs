import sharp from 'sharp'
import {readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {evidence} from './browser.mjs'
export async function sheet(dir,items,width=640,cols=2,filename='sheet.jpg',height=Math.round(width*9/16)){
  const inputs=[]
  const rows=Math.ceil(items.length/cols)
  for(const [i,item] of items.entries()){
    const [path,label]=Array.isArray(item)?item:[item,item.replace(/\.[a-z]+$/,'')]
    const left=(i%cols)*width,top=Math.floor(i/cols)*(height+32)
    const frame=await sharp(resolve(dir,path)).resize(width,height,{fit:'contain',background:'#050508'}).png().toBuffer()
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="32"><text x="14" y="21" font-family="Consolas, monospace" font-size="14" fill="#dfd2c3">${label.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text></svg>`
    inputs.push({input:frame,left,top},{input:Buffer.from(svg),left,top:top+height})
  }
  const target=resolve(dir,filename)
  await sharp({create:{width:width*cols,height:rows*(height+32),channels:3,background:'#0d0d13'}}).composite(inputs).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile(target)
  console.log(target)
}
if(import.meta.main){
  const path=resolve(evidence,process.argv[2])
  await sheet(path,process.argv[5]?JSON.parse(process.argv[5]):readdirSync(path).filter(f=>/\.png$/.test(f)),+process.argv[3]||610,+process.argv[4]||2)
}
