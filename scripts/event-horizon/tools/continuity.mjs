import {openBrowser,evidence} from './browser.mjs'
import {serve} from './server.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const srv=serve(0)
const w=Number(process.argv[2]||1920),h=Math.round(w*9/16)
const {browser,page,errors}=await openBrowser({w,h})
const checks={w,h,sequences:[],geometry:[]}
try{
  await page.goto('http://127.0.0.1:'+srv.address().port+'/?inspect=1')
  await page.waitForFunction(()=>window.ready,null,{timeout:60000})
  Object.assign(checks,await page.evaluate(()=>{
    const a=player,v=a.v
    a.frozen=true
    a.quality='hd'
    a.rescale()
    window.pixels=()=>{
      const gl=player.gpu.gl, arr=new Uint8Array(a.w*a.h*4)
      gl.readPixels(0,0,a.w,a.h,gl.RGBA,gl.UNSIGNED_BYTE,arr)
      return arr
    }
    window.look=(r,view,t=420)=>{
      v.start('crossing',t)
      if(r!=null)v.setRadius(r)
      v.trueLight=false
      v.view(view)
      v.updateLook(10)
    }
    return {build:a.build,device:a.device,browser:navigator.userAgent}
  }))
  for(const view of ['in','around','out']){
    await page.evaluate(view=>{look(null,view);window.previous=null},view)
    const diffs=[]
    for(let i=-12;i<=12;i++){
      const row=await page.evaluate(i=>{
        const a=player,v=a.v
        v.t=420+i*.01
        const scene=v.scene()
        a.draw(scene)
        const data=pixels(),old=window.previous, rgb=[0,0,0], hist=new Uint32Array(256)
        let delta=0,changed=0,max=0,m=0
        for(let k=0;k<data.length;k+=4){
          let d=0
          for(let c=0;c<3;c++){
            rgb[c]+=data[k+c]
            if(old)d+=Math.abs(data[k+c]-old[k+c])
          }
          const diff=Math.round(d/3)
          hist[diff]++
          delta+=d
          if(diff>=24)changed++
          if(max<diff){max=diff;m=k}
        }
        const n=a.w*a.h
        let pct=n*.999,p999=0
        while(pct>0)pct-=hist[p999++]
        window.previous=data
        return {s:i/100,r:scene.F.r,avgRGB:rgb.map(x=>x/n),avgDifference:delta/(3*n),p999:p999-1,
          percentOver24:100*changed/n,max,at:[(m/4)%a.w,a.h-1-Math.floor(m/(4*a.w))],gl:a.gpu.gl.getError()}
      },i)
      diffs.push(row)
    }
    const worst=diffs.reduce((a,b)=>a.avgDifference>b.avgDifference?a:b)
    console.log(view,'peak mean Δ',worst.avgDifference,'at',worst.s,'s. At zero',diffs[12].avgDifference,'max Δ percent',Math.max(...diffs.map(x=>x.percentOver24)))
    checks.sequences.push({view,diffs})
  }
  for(const [r,view] of [[10,'in'],[3,'in'],[1.6,'in'],[1.6,'around'],[1.6,'out'],[1,'lamp'],[.8,'rim'],[.5,'in']]){
    const check=await page.evaluate(async ([r,view])=>{
      const a=player,v=a.v,u=a.gpu
      const hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x))).map(c=>c.toString(16).padStart(2,'0')).join('')
      async function at(mass,light){
        v.trueLight=light
        v.setMass(mass)
        const scene=v.scene()
        a.draw(scene)
        const pix=pixels()
        const maps=[0,1,2,3].map(i=>u.read(u.map,i))
        let mismatch
        if(light)mismatch=maps.map((map,i)=>{
          const orig=window.baseline[i]
          let count=0,worst=0,first=null
          for(let k=0;k<orig.length;k++){
            if(orig[k]!==map[k]){
              count++
              if(!first)first=[k,orig[k],map[k]]
              worst=Math.max(worst,Math.abs(orig[k]-map[k]))
            }
          }
          return {count,first,worst}
        })
        else window.baseline=maps
        const rays=await Promise.all(maps.map(hash))
        const gl=u.gl, program=u.renderer.properties.get(u.tracer).currentProgram.program
        const uniforms={}
        for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
          const loc=gl.getActiveUniform(program,i).name
          uniforms[loc]=gl.getUniform(program,gl.getUniformLocation(program,loc))
        }
        const emitters=scene.lamps.map(p=>p.d)
        const camera={...scene.camera}
        return {image:await hash(pix),rays,emitters,camera,time:scene.left,gl:u.gl.getError(),mismatch,uniforms,params:[u.u.uEye.value.toArray(),u.u.uK.value.toArray(),u.u.uSpan.value.toArray(),u.u.uTraceSize.value.toArray()]}
      }
      look(r,view)
      const standard=await at(74.4,false),tenfold=await at(744,false),plain=await at(74.4,true)
      const geometry=({rays,emitters,camera})=>JSON.stringify({rays,emitters,camera})
      return {r,view,identicalMass:standard.image===tenfold.image,sameRays:geometry(standard)===geometry(plain),standard,tenfold,plain}
    },[r,view])
    console.log(r,view,'10× mass',check.identicalMass,'True Light positions',check.sameRays)
    if(!check.sameRays){
      console.log(check.plain.mismatch)
      for(const [k,v] of Object.entries(check.plain.uniforms)){
        if(JSON.stringify(v)!==JSON.stringify(check.standard.uniforms[k]))console.log('diff',k,v,check.standard.uniforms[k])
      }
    }
    checks.geometry.push(check)
  }
  checks.errors=errors
  writeFileSync(resolve(evidence,'continuity.json'),JSON.stringify(checks,null,2))
  assert.equal(errors.length,0)
  for(const {diffs} of checks.sequences){
    assert.ok(diffs.every(row=>row.gl===0&&row.avgDifference<3))
    assert.ok(diffs.every((row,i)=>!i||row.r<diffs[i-1].r))
  }
  for(const c of checks.geometry){
    assert.ok(c.identicalMass&&c.sameRays)
    assert.notEqual(c.standard.image,c.plain.image)
    assert.ok(Math.abs(c.standard.time*10-c.tenfold.time)<.0001)
    assert.equal(c.standard.gl+c.plain.gl+c.tenfold.gl,0)
  }
}finally{await browser.close();srv.close()}
