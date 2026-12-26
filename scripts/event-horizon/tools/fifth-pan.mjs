// Follow the fifth image as it travels between pixel centres. Match
// two renders of each view, with the final crossing enabled or removed.
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const remote=process.argv[3]
const srv=remote?null:serve(0)
if(srv&&!srv.listening)await new Promise(done=>srv.once('listening',done))
const url=remote||'http://127.0.0.1:'+srv.address().port+'/'
const dir=resolve(evidence,process.argv[2]||'images')
const results=[]
try{
  for(const [w,h,quality] of [[1920,1080,'hd'],[390,844,'lite']]){
    const {browser,page,errors}=await openBrowser({w,h,mobile:w<500})
    try{
      await page.goto(url+'?inspect=1&mode=lab&r=8&spin=0.8&view=-10.759842079032298,10.437476799841626,0.12,0')
      await page.waitForFunction(()=>window.ready,null,{timeout:90000})
      const info=await page.evaluate(quality=>{
        const a=player,v=a.v,gpu=a.gpu,gl=gpu.gl
        a.frozen=true
        a.quality=quality
        a.rescale()
        const camera={...v.camera},illuminate=gpu.illuminate
        const step=2*Math.tan(camera.fov*Math.PI/360)/a.h/Math.cos(camera.pitch)
        const n=160
        function pixels(diagnostic=false){
          if(diagnostic)gpu.illuminate=function(mat,rt){
            if(mat===gpu.light)gpu.u.uLayers.value=4
            return illuminate.call(this,mat,rt)
          }
          try{a.draw(v.scene(),false)}finally{gpu.illuminate=illuminate}
          if(gpu.u.uLayers.value!==(diagnostic?4:5))throw Error('Unexpected number of crossings')
          const data=new Uint8Array(n*n*4)
          gl.readPixels((a.w-n)/2,(a.h-n)/2,n,n,gl.RGBA,gl.UNSIGNED_BYTE,data)
          return data
        }
        const frames=[]
        for(let k=-16;k<=16;k++){
          const pan=k/8
          v.target({...camera,yaw:camera.yaw+step*pan},true)
          v.updateLook(10)
          const five=pixels(),four=pixels(true)
          let xMean=0,rows=0,total=0
          for(let y=0;y<n;y++){
            let weighted=0,weight=0
            for(let x=0;x<n;x++){
              const j=4*(y*n+x)
              const d=(Math.abs(five[j]-four[j])+Math.abs(five[j+1]-four[j+1])+Math.abs(five[j+2]-four[j+2]))/3
              if(d<=18)continue
              weighted+=d*(x+.5-n/2)
              weight+=d
            }
            if(weight){
              rows++
              total+=weight
              xMean+=weighted/weight
            }
          }
          frames.push({pan,rows,centre:rows?xMean/rows:null,total,gl:gl.getError()})
        }
        return {build:a.build,device:a.device,config:a.config(),n,step,frames}
      },quality)
      const {frames}=info
      const minRows=Math.min(...frames.map(q=>q.rows))
      const start=frames[0].centre,end=frames.at(-1).centre
      const residual=Math.max(...frames.map(q=>Math.abs(q.centre-frames[16].centre+q.pan)))
      const levels=frames.map(q=>q.total)
      const range=Math.max(...levels)/Math.min(...levels)-1
      console.log(w,h,minRows,start,end,residual,range)
      results.push({...info,minRows,start,end,residual,range})
      mkdirSync(dir,{recursive:true})
      writeFileSync(resolve(dir,'fifth-pan.json'),JSON.stringify(results,null,2))
      assert.deepEqual(errors,[])
      assert.ok(frames.every(q=>q.gl===0))
      assert.deepEqual([info.config.w,info.config.h,info.config.detail],[w,h,1])
      assert.equal(minRows,info.n)
      assert.ok(residual<.10 && range<.08)
    }finally{await browser.close()}
  }
}finally{srv?.close()}
