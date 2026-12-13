import {browser} from './chrome.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await browser()
try{
 const report={},uri=pathToFileURL(resolve(process.argv[2]||'Lacuna.html')).href
 const p=await b.newPage({viewport:{width:720,height:540}})
 await p.context().setOffline(true)
 await p.addInitScript(()=>{
   let get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:get.call(this,name,...args)}
 })
 await p.goto(uri);await p.waitForFunction(()=>document.getElementById('load').textContent.includes('WebGL 2'),null,{timeout:12000})
 report.noVideo=await p.evaluate(()=>({startDisabled:document.getElementById('enter').disabled,explanation:document.getElementById('load').textContent}))
 assert(report.noVideo.startDisabled);await p.close()
 const t=await b.newPage({viewport:{width:920,height:610}})
 report.silentPageErrors=[]
 t.on('pageerror',e=>report.silentPageErrors.push(e.message))
 await t.context().setOffline(true)
 await t.addInitScript(()=>{window.AudioContext=undefined})
 await t.goto(uri+'?qa')
 await t.click('#enter');await t.waitForFunction(()=>qa.s?.f>.35)
 await t.keyboard.press('KeyK')
 report.noAudio=await t.evaluate(()=>({film:qa.s.f,warning:document.getElementById('prompt').textContent,input:qa.m.history.length}))
 assert(report.noAudio.input>0&&report.noAudio.film>0)
 await t.keyboard.press('Escape')
 await t.waitForSelector('#gate');assert(!report.silentPageErrors.length)
 console.log(report)
 await writeFile('review/compat.json',JSON.stringify(report,null,2))
}finally{await b.close()}
