import {browser,open} from './chrome.mjs'
const b=await browser()
try{
 const p=await open(b,(process.env.PATHNAME||'')+'?qa',+(process.env.W||1440),+(process.env.H||900),process.env.MOBILE==='1')
 await p.waitForFunction(()=>window.qa,null,{timeout:18000})
 await p.waitForTimeout(500)
 const snap=async f=>p.screenshot({path:(process.env.OUT||'production/')+'c'+f+'.jpg',quality:96})
 await snap('entry')
 await p.click('#enter')
 await p.waitForFunction(()=>window.qa.s)
 for(let f of process.argv.slice(2)){
  await p.evaluate(k=>{
    let [f,a,d,flags='']=k.split(',')
    qa.inspect(+f,{white:flags.includes('w'),raw:flags.includes('n'),sharp:flags.includes('s'),flat:flags.includes('g'),answer:flags.includes('a')?575:null})
    if(a){qa.pilot.orbit(+f,true);Object.assign(qa.pilot.manual,{a:+a,r:+d,fov:35});qa.render()}
    if(flags.includes('u')){document.body.classList.remove('clean','idle');document.dispatchEvent(new MouseEvent('pointermove'))}
  },f)
  await p.waitForTimeout(155);await snap(f)
 }
 console.log(await p.evaluate(()=>[qa.snd.errors,qa.w.renderer.info.memory,qa.pace.stats]))
}finally{await b.close()}
