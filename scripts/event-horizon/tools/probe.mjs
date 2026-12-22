import {openBrowser} from './browser.mjs'
import {serve} from './server.mjs'
const server=serve(0), {browser,page}=await openBrowser()
try{
await page.goto('http://127.0.0.1:'+server.address().port+'/?inspect=1')
await page.waitForFunction(()=>window.ready)
const rows=await page.evaluate(opts=>{
 const {x,y,n,step}=opts
 shot({r:10,fov:52,step,stride:1})
 const data=[0,1,2,3].map(i=>universe.read(universe.map,i))
 const out=[]
 for(let i=x;i<x+n;i++){
 const id=(1280*(719-y)+i)*4
 out.push([i,...data.map(d=>Array.from(d.slice(id,id+4)).map(v=>v.toFixed(4)).join(' '))])
 }
 return out
},process.argv[2]?JSON.parse(process.argv[2]):{x:481,y:570,n:17,step:.16})
for(const row of rows)console.log(row.join(' | '))
}finally{await browser.close();server.close()}
