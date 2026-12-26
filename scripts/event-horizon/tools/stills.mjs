// Capture the actual player, including its guide and proper-time clock.
// Options: node tools/stills.mjs folder '{"in":{"t":420,"view":[0,0,106,0]}}'
import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
export async function take(dir,shots,defaults={}){
  const output=resolve(evidence,dir)
  mkdirSync(output,{recursive:true})
  const server=defaults.url?null:serve(0)
  const {browser,page,errors}=await openBrowser({w:defaults.w||1920,h:defaults.h||1080})
  const base=defaults.url||'http://127.0.0.1:'+server.address().port+'/'
  try{
    await page.goto(base+'?inspect=1')
    await page.waitForFunction(()=>window.ready||!document.querySelector('#failure').hidden,undefined,{timeout:60000})
    const summary=await page.evaluate(()=>({build:player.build,device:player.device,browser:navigator.userAgent}))
    console.log(summary)
    if(defaults.diagnostic==='corona'){
      await page.evaluate(()=>{
        const mat=universe.light
        const marker='float par=cloud.par;'
        if(!mat.fragmentShader.includes(marker))throw Error('Missing diagnostics marker')
        mat.fragmentShader=mat.fragmentShader.replace(marker,
          'return vec4(vec3(.03*cloud.diffuse,.02*cloud.diffuse,0.)+vec3(1.,.37,.08)*cloud.arches+.57*cloud.low,1.);'+marker)
        mat.needsUpdate=true
      })
    }
    if(defaults.diagnostic==='eruption'){
      await page.evaluate(()=>{
        const mat=universe.light
        const marker='float par=cloud.par;'
        if(!mat.fragmentShader.includes(marker))throw Error('Missing diagnostics marker')
        // Isolate each magnetic site in the actual ray integrator.
        mat.fragmentShader=mat.fragmentShader.replace(marker,
          'return vec4(cloud.eruption.xyz,1.);'+marker)
          .replace('result+=closeup*vec4(line*293.,haze*35.,knot*375.,rain*220.);',
            'result.xyz+=closeup*vec3(float(i==0),float(i==1),float(i==2))*(line*23.+haze*16.+knot*190.+rain*25.);')
        mat.needsUpdate=true
      })
    }
    const results=[]
    for (const [id,opts] of Object.entries(shots)){
      if(!/^[\w.-]+$/.test(id))throw Error('Invalid bookmark name')
      const options={w:1920,h:1080,...defaults,...opts}
      const {data,...stats}=await page.evaluate(async({mode='crossing',t=420,r,view,light,glow,disk,grid,spin,mass,quality='hd',w=1920,h=1080,frame,...opt})=>{
        const a=player,v=a.v
        a.frozen=true
        if(mode==='tide')await a.prepareGiant()
        v.start(mode,t)
        if(opt.paired!=null)v.paired=opt.paired
        a.quality=quality
        a.rescale()
        if(mode==='alignment')v.test.reset()
        if(mode==='alignment'&&opt.offsets)opt.offsets.forEach((delta,i)=>v.test.adjust(i,delta))
        if(mode==='escape'&&opt.burn){
          v.playing=true
          for(let i=0;i<Math.round(opt.burn*30)&&!v.ended;i++)v.advance(1/30,[0,0,-1])
        }
        if(spin!=null)v.setSpin(spin)
        if(r!=null)v.setRadius(r)
        if(mass!=null)v.setMass(mass)
        if(frame)v.fork(frame)
        v.trueLight=!!light
        v.glow=glow!==false
        v.disk=mode==='tide'?!!disk:disk!==false
        v.grid=!!grid
        v.aspect=w/h
        if(Array.isArray(view)){
          const [yaw,pitch,fov,roll=0]=view
          v.target({yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180,roll:roll*Math.PI/180,fov},true)
        }else if(view)v.view(view)
        v.updateLook(10)
        const s=v.scene(),F=s.F
        if(s.remote&&opt.stationFov)s.remote.camera.fov=opt.stationFov
        a.gpu.render({...s,...a.config(),...opt,w,h})
        const rad=180/Math.PI
        const {yaw,pitch,roll,fov}=v.camera
        const data=document.getElementById('sky').toDataURL('image/png')
        return {r:F.r,t:v.t,ks:F.t,theta:F.theta*rad,psi:F.psi*rad,watch:s.left,pg:s.pg,
          ...(s.compare?{clocks:s.compare}:{}),...(s.angles?{gap:s.angles.angle}:{}),...(s.flight?{flight:s.flight}:{}),
          view:[yaw*rad,pitch*rad,fov,roll*rad],lamps:s.lamps.map(o=>[...o.d,o.g]),gl:a.gpu.gl.getError(),data}
      },options)
      if(errors.length||stats.gl)throw Error('Render failure '+JSON.stringify(errors))
      writeFileSync(resolve(output,id+'.png'),Buffer.from(data.split(',')[1],'base64'))
      results.push({id,options,...stats})
      console.log(id,stats.r.toFixed(3),stats.view.map(x=>x.toFixed(2)).join(' '))
    }
    writeFileSync(resolve(output,'bookmarks.json'),JSON.stringify({...summary,results},null,2))
  }finally{await browser.close();server?.close()}
}
if(import.meta.main)await take(process.argv[2],JSON.parse(process.argv[3]),JSON.parse(process.argv[4]||'{}'))
