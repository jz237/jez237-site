import {openBrowser} from './browser.mjs'
import {serve} from './server.mjs'
const srv=serve(0)
const {browser,page,errors}=await openBrowser({w:1920,h:1080})
try{
 await page.goto('http://127.0.0.1:'+srv.address().port+'/?inspect=1')
 await page.waitForFunction(()=>window.ready,null,{timeout:60000})
 await page.evaluate(async()=>{
   const p=player,u=p.gpu,v=p.v
   p.frozen=true
   p.quality='hd';p.rescale();v.start('crossing',420);v.setRadius(10);v.view('in');v.updateLook(10)
   const hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x))).map(c=>c.toString(16).padStart(2,'0')).join('').slice(0,9)
   for(let i=0;i<17;i++){
     v.trueLight=i===3||i>=5&&i%2===0
     const s=v.scene()
     p.draw(s)
     const pix=new Uint8Array(p.w*p.h*4)
     u.gl.readPixels(0,0,p.w,p.h,u.gl.RGBA,u.gl.UNSIGNED_BYTE,pix)
     const params=[u.u.uEye,u.u.uK,u.u.uP,u.u.uHole,u.u.uView,u.u.uSpan,u.u.uSize,u.u.uTraceSize]
     const pack=new Float32Array(params.flatMap(x=>x.value.toArray()))
     console.log(i,v.trueLight,u.u.uStep.value,u.u.uLimit.value,await hash(pack),await hash(u.read()),await hash(pix))
   }
 })
}finally{await browser.close();srv.close()}
