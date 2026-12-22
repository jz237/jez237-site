// Playwright forces focus on the main page, hiding real visibility
// transitions. Use a clean, local headless Chrome profile and its inherited
// debugging pipe for this one test. It never opens a debugging network port.
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {mkdtempDisposableSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
import {evidence} from './browser.mjs'

const exe=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const tmp=resolve(tmpdir())
const profile=mkdtempDisposableSync(resolve(tmp,'event-horizon-qa-'))
assert.equal(dirname(resolve(profile.path)),tmp)
assert.match(basename(profile.path),/^event-horizon-qa-[A-Za-z0-9]+$/)
const server=serve(0)
await new Promise(r=>server.once('listening',r))
const url='http://127.0.0.1:'+server.address().port+'/?inspect=1'
const proc=spawn(exe,['--headless','--no-first-run','--no-default-browser-check','--enable-gpu',
  '--disable-software-rasterizer','--remote-debugging-pipe','--disable-background-networking',
  '--disable-component-update','--user-data-dir='+profile.path,'--window-size=1280,820','about:blank'],
  {windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']})
const done=new Promise(resolve=>proc.once('exit',code=>{
  for(const callback of pending.values())callback({error:{message:'Headless browser exited with code '+code}})
  resolve(code)
}))
let id=0,buf=''
const pending=new Map()
function send(method,params={},sessionId){
  return new Promise((resolve,reject)=>{
    const key=++id
    const timer=setTimeout(()=>reject(new Error('No response to '+method)),10000)
    pending.set(key,q=>{clearTimeout(timer);if(q.error)reject(Error(q.error.message));else resolve(q.result)})
    proc.stdio[3].write(JSON.stringify({id:key,method,params,sessionId})+'\0')
  })
}
proc.stderr.on('data',chunk=>{if(process.env.VERBOSE)console.error(chunk.toString().slice(0,450))})
proc.stdio[4].on('data',chunk=>{
  buf+=chunk.toString('utf8')
  let end
  while((end=buf.indexOf('\0'))>=0){
    const resp=JSON.parse(buf.slice(0,end))
    buf=buf.slice(end+1)
    pending.get(resp.id)?.(resp)
    pending.delete(resp.id)
  }
})
try{
  const {targetId}=await send('Target.createTarget',{url})
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  const evaluate=async expression=>{
    const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,returnByValue:true},sessionId)
    if(exceptionDetails)throw Error(exceptionDetails.exception?.description||exceptionDetails.text)
    return result.value
  }
  for(let i=0;i<240;i++){
    if(await evaluate('window.ready'))break
    await wait(250)
  }
  assert.equal(await evaluate('window.ready'),true)
  const meta=await evaluate(`(()=>{
    window.changes=[]
    for(const n of ['visibilitychange','freeze','resume'])document.addEventListener(n,()=>changes.push({n,t:player.v.t,hidden:document.hidden}))
    player.controls.sound(false)
    player.controls.run('film',411,true)
    return {build:player.build,device:player.device,browser:navigator.userAgent}
  })()`)
  const state=()=>evaluate('({t:player.v.t,playing:player.v.playing,hidden:document.hidden,changes:window.changes,gl:universe.gl.getError()})')
  await wait(420)
  const active=await state()
  const {targetId:other}=await send('Target.createTarget',{url:'about:blank',newWindow:false,background:false})
  await send('Target.activateTarget',{targetId:other})
  await wait(200)
  const start=await state()
  await wait(1270)
  const end=await state()
  await send('Target.activateTarget',{targetId})
  await wait(315)
  const resumed=await state()
  const result={...meta,active,start,end,resumed}
  console.log(result)
  mkdirSync(evidence,{recursive:true})
  writeFileSync(resolve(evidence,'visibility.json'),JSON.stringify(result,null,2))
  assert.ok(!active.hidden&&start.hidden&&end.hidden&&!resumed.hidden)
  assert.equal(end.t,start.t)
  assert.ok(resumed.playing&&resumed.t>start.t&&resumed.t-start.t<.64)
  assert.equal(resumed.gl,0)
}finally{
  server.close()
  if(proc.exitCode===null)await send('Browser.close').catch(()=>{})
  await done
  await wait(200)
  profile.remove()
}
