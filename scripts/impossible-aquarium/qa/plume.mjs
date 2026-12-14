// Read back the actual GPU location of the animal in the fan.
// Only the test program tags the visible fragments of this one polyp.
// The test fails if the subject is occluded or if the two currents drift.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/plume');mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
  '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const log={browser:browser.version(),tests:[],errors:[]};
const save=()=>writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
try{
 for(const [width,height] of o.sizes||[[1120,700],[390,844]]){
   const touch=height>width;
   const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
   page.on('pageerror',x=>log.errors.push(x.message));
   page.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1113))});
   await page.goto(url+'?still&clean&view=lace',{timeout:60000});
   await page.waitForSelector('[data-ready=yes]',{timeout:60000});
   await page.evaluate(()=>{
      reef.freeze();
      const {engine:w,app}=reef,renderer=w.renderer;
      const {levels,displace,model}=w.plants.fans[3].userData;
      const m=levels[4].m.material;
      let j=-1;
      for(let i=0;i<model.length;i+=16)if(Math.abs(model[i]-1.0733397)<.000001&&Math.abs(model[i+1]+.353374273)<.000001)j=i;
      if(j<0)throw Error('Missing target');
      // Half-float metres relative to the lens. Alpha 64 is outside
      // the range of the submerged image being sampled.
      m.vertexShader='varying vec4 tideTest;\n'+m.vertexShader.replace('gl_Position=projectWet(P);',
         'tideTest=vec4(here-cameraPosition,1.-step(.00001,length(root-leader)));gl_Position=projectWet(P);');
      m.fragmentShader='varying vec4 tideTest;\n'+m.fragmentShader.replace('gl_FragColor=oceanColor(body,P);',
         'gl_FragColor=oceanColor(body,P);if(tideTest.w>.99)gl_FragColor=vec4(tideTest.xyz,64.);');
      m.needsUpdate=true;
      // Read the scene before the underwater scattering pass. That pass
      // adds skylight to RGB, including any coordinates written there.
      const draw=renderer.render.bind(renderer);
      let output;
      renderer.render=(scene,cam)=>{
         if(scene===w.scene&&cam===w.camera)output=renderer.getRenderTarget();
         return draw(scene,cam);
      };
      let pixels;
      const pt=w.camera.position.clone(),s=w.U.surge,d=w.U.day;
      window.checkAt=(elapsed,light,turn,power,low)=>{
         const e=app.study.start+elapsed;
         w.U.time.value=e;s.value=turn;d.value=light;
         const map=w.U.frill.value.elements;
         for(let i=0;i<9;i++)map[i]=power*(i===4?.82:.323);
         app.pose=app.study.view(innerWidth/innerHeight,e,.016,low);
         w.view(app.pose);w.render();
         const {width,height}=output;
         const size=Math.floor(Math.min(width,height)*.39);
         if(!pixels||pixels.length!==size*size*4)pixels=new Uint16Array(size*size*4);
         renderer.readRenderTargetPixels(output,Math.floor((width-size)/2),Math.floor((height-size)/2),size,size,pixels);
         displace(pt,j);pt.sub(w.camera.position);
         const f=new Float16Array(pixels.buffer);
         let count=0,worst=0,bad=0;
         for(let i=0;i<f.length;i+=4){
            if(!Number.isFinite(f[i]+f[i+1]+f[i+2]+f[i+3]))bad++;
            if(f[i+3]!==64)continue;
            if(count++%173===0)worst=Math.max(worst,Math.hypot(f[i]-pt.x,f[i+1]-pt.y,f[i+2]-pt.z)*1e6);
         }
         return {elapsed,light,turn,power,low,size,count,bad,worst,error:renderer.getContext().getError()};
      };
   });
   const test={width,height,version:await page.evaluate(()=>reef.version),samples:[]};log.tests.push(test);
   const n=o.n||180;
   for(let i=0;i<n;i+=10){
      const results=await page.evaluate(({i,n})=>{
         const out=[];
         for(let k=i;k<Math.min(i+10,n);k++){
            const t=k<72?k*.271:(k-71)*73.731;
            out.push(window.checkAt(t,k%7<2?.013:k%3===1?.46:1.,k%6<2?1:0,k%8===2?.943:k%8===3?.421:0,k%13===12));
         }
         return out;
      },{i,n});
      test.samples.push(...results);save();
   }
   const min=Math.min(...test.samples.map(r=>r.count)),max=Math.max(...test.samples.map(r=>r.worst));
   console.log(test.version,width,height,n,'frames, minimum central fragments',min,'maximum error in microns',max);
   await page.close();
   assert(test.samples.every(r=>r.bad===0&&r.error===0&&r.count>0&&r.worst<60));
 }
 assert.deepEqual(log.errors,[]);log.pass=true;
}finally{save();await browser.close()}
