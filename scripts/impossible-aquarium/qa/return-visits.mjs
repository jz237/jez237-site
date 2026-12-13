// Exercise the documented arrival links on the shipped player, and return to the film.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/visits');
const root=o.url || pathToFileURL(resolve(o.file||'build/index.html')).href;
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const issues=[],visits=[];
try{
 for (const mobile of [false,true]){
  const viewport=mobile?{width:375,height:812}:{width:1248,height:780};
  const page=await browser.newPage({viewport,deviceScaleFactor:mobile?1.5:1,isMobile:mobile,hasTouch:mobile});
  page.on('pageerror',err=>issues.push(err.message));
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')issues.push(m.text().slice(-164))});
  for (const [name,at] of Object.entries({crown:158,carrier:156,vault:459})) {
    const url=root+'?view='+name+'&clean';
    const prefix=(mobile?'phone-':'desk-')+name;
    const res=await page.goto(url);
    await page.waitForSelector('[data-ready="yes"]',{timeout:35000});
    const snapshot=async(label)=>{
      let state=await page.evaluate(key=>{
       const {app:a,engine:w}=reef;
       const obj={crown:w.visitors.shy.crown,carrier:w.visitors.carrier.body,vault:w.visitors.flame.root}[key];
       const center=(key==='crown'?w.visitors.shy.tip:obj.position).clone();
       const p=w.camera.position;
       return {v:reef.version,t:a.t,e:a.e,mode:a.mode,hidden:document.body.classList.contains('clean'),
        p:p.toArray(),dir:a.pose.aim.toArray(),fov:a.pose.fov,scale:w.scale,gap:[w.reef.distance(p.x,p.y,p.z),w.reef.sandGap(p.x,p.y,p.z)],
        visible:obj.visible,project:center.project(w.camera).toArray(),light:w.U.day.value};
      },name);
      if(label)await page.screenshot({path:dir+'/'+prefix+'-'+label+'.jpg',type:'jpeg',quality:94});
      return state;
    };
    let start=await snapshot('before');
    await page.waitForTimeout(name==='crown'?10900:3500);
    let later=await snapshot('after');
    let r={start,later,name,mobile,http:res?.status()};
    visits.push(r);
    console.log(prefix, start.v,start.t,later.e-start.e,later.visible,later.project.slice(0,2),later.gap);
    assert(start.hidden&&later.hidden&&later.visible&&later.mode==='pause'&&later.t===at&&later.e-start.e>2);
    assert(start.p.every((v,i)=>Math.abs(v-later.p[i])<1e-6));
    assert(later.gap.every(v=>v>0));
    assert(later.project.every(v=>Number.isFinite(v)&&Math.abs(v)<1.00001));
    if(mobile)await page.touchscreen.tap(50,260);
    else await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.body.classList.contains('clean'));
    if(mobile)await page.locator('#play').click({timeout:5000});
    else await page.keyboard.press('Space');
    await page.waitForFunction(t=>reef.app.mode==='play'&&reef.app.t>t+.5,at,{timeout:13500});
    r.play=await snapshot();
  }
  await page.close();
 }
 assert(issues.length===0);
}finally{
 writeFileSync(dir+'/visits.json',JSON.stringify({visits,issues},null,2));
 await browser.close();
}
