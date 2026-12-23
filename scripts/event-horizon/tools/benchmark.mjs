import {openBrowser,gpuName} from './browser.mjs'
import {serve} from './server.mjs'
const server=serve(0), {browser,page}=await openBrowser({w:1920,h:1080})
try {
await page.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1')
await page.waitForFunction(()=>window.ready)
console.log(await gpuName(page))
for(const shot of [{r:1.6,yaw:0},{r:1.6,yaw:-40,fov:55},{r:1.6,yaw:180},{r:16,yaw:0},{r:.5,yaw:0}]){
 const result=await page.evaluate(async([setting,options])=>{
 player.frozen=true
 const u=window.universe,gl=u.gl,ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 window.shot({...setting,w:1920,h:1080,...options})
 const tasks=[()=>u.trace(u.map.width,u.map.height),()=>u.illuminate(u.light,u.sceneColor),()=>u.finish(u.sceneColor.width,u.sceneColor.height)]
 const stat=[[],[],[],[]]
 const step=()=>new Promise(r=>requestAnimationFrame(r))
 const proc=(f)=>{
   if(!ext){f();return}
   const q=gl.createQuery()
   gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
   f()
   gl.endQuery(ext.TIME_ELAPSED_EXT)
   return q
 }
 const res=[]
 let last=performance.now()
 for(let i=0;i<80;i++){
   await step()
   const now=performance.now()
   if(i>8)stat[3].push(now-last)
   last=now
   const row=tasks.map(t=>proc(t))
   if(i>8)res.push(row)
 }
 await step()
 await step()
 if(ext)for(const row of res)row.forEach((q,i)=>{
    if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))stat[i].push(gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6)
    gl.deleteQuery(q)
 })
 return stat.map(times=>{
   const sort=times.sort((a,b)=>a-b)
   return [sort[Math.floor(.5*sort.length)],sort[Math.floor(.95*sort.length)]].map(n=>n?.toFixed(1))
 })
 },[shot,JSON.parse(process.argv[2]||'{}')])
 console.log(shot,result)
}
}finally{await browser.close();server.close()}
