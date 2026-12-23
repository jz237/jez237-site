// Magnify the retarded image about its measured direction for inspection.
// This follows the same ray through different runs, with no colour transform.
import sharp from 'sharp'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {DEG,toDir,cross,dot,plus,scale} from '../src/kerr.js'
import {evidence} from './browser.mjs'
const [folder,...names]=process.argv.slice(2)
const data=names.map(name=>{
  const root=resolve(evidence,name)
  return {root,...JSON.parse(readFileSync(resolve(root,'bookmarks.json')))}
})
const ref=data[0].results.filter(b=>b.lamps.length===8&&(b.t<255||b.t>=662&&b.t<702)&&data.every(a=>a.results.some(v=>v.t===b.t)))
const boxes=[]
const side=28, zoom=3, w=side*zoom,h=w+25,margin=112
for(const [i,src] of data.entries()){
  for(const [j,frame] of ref.entries()){
    const b=src.results.find(b=>b.t===frame.t)
    const [az,el,fov,roll]=b.view.map(x=>x*DEG)
    const d=b.lamps[7],{w:width=1920,h:height=1080}=b.options
    const f=toDir(az,el),r=[Math.cos(az),0,-Math.sin(az)]
    const right=plus(scale(r,Math.cos(roll)),cross(f,r),Math.sin(roll))
    const size=height*.5/(Math.tan(fov*.5)*dot(f,d))
    const left=Math.round(width*.5+size*dot(d,right)-side*.5)
    const top=Math.round(height*.5-size*dot(d,cross(f,right))-side*.5)
    if(left<0||left+side>width||top<0||top+side>height)continue
    const input=await sharp(resolve(src.root,b.id+'.png')).extract({left,top,width:side,height:side}).resize(w,w,{kernel:'nearest'}).png().toBuffer()
    const label=(s,n=w)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="25"><text x="5" y="17" fill="#d8cbbb" font-size="12" font-family="Consolas">${s}</text></svg>`)
    if(j===0)boxes.push({input:label(src.build,margin),left:0,top:i*h+35})
    boxes.push({input,left:margin+w*j,top:i*h},{input:label(b.t+' · '+d[3].toFixed(3)),left:margin+w*j,top:i*h+w})
  }
}
await sharp({create:{width:margin+w*ref.length,height:h*names.length,channels:3,background:'#161721'}}).composite(boxes).png().toFile(resolve(evidence,folder,'fade.png'))
