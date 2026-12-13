// Sample a stationary world on a radial path at several gaze angles.
// Centre the trial on the actual displaced surface, including its wave phase.
// Compare the change in image brightness across consecutive 6 mm steps.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const options=JSON.parse(process.argv[2]||'{}');
const dir=resolve(options.dir||'qa/horizon');fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const records={};
try{
 for(const name of options.files||['build/index.html']){
  const key=name.split('/').slice(-2,-1)[0]||'local';
  const viewport={width:options.width||832,height:options.height||468};
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const issues=[];
  page.on('pageerror',e=>issues.push(e.message));page.on('console',m=>{if(['warning','error'].includes(m.type()))issues.push(m.text().slice(0,226))});
  await page.goto(pathToFileURL(resolve(name)).href+'?still&t=142');
  await page.waitForSelector('[data-ready="yes"]',{timeout:35000});
  const profile=await page.evaluate(()=>[reef.version,reef.gpu]);
  console.log(key,...profile);
  const output=dir+'/'+key;
  fs.mkdirSync(output,{recursive:true});
  const trials=[];
  for(const [zone,radial] of [
    ['north',[.056,.945,.278]],['east',[1,.19,.04]],['front',[.12,.16,1]],['under',[.038,-.999,.021]]]){
    for(const cosine of options.angles||[-.92,-.25,0,.25,.67,.95]){
      const {captures,...info}=await page.evaluate(({zone,radial,cosine,shot})=>{
       const w=reef.engine,a=reef.app,c=document.getElementById('sea');
       const p=a.pose;
       const tmp=document.createElement('canvas');tmp.width=192;tmp.height=108;
       const g=tmp.getContext('2d',{alpha:false,willReadFrequently:true});
       const n=p.pos.clone().fromArray(radial).normalize();
       const t=p.pos.clone().set(.47,.034,-1);
       t.addScaledVector(n,-n.dot(t)).normalize();
       const dir=n.clone().multiplyScalar(cosine).addScaledVector(t,Math.sqrt(1-cosine*cosine));
       const delta=[],area=[],luma=[],captures=[];
       const edge=w.gap?6-w.gap(n.clone().multiplyScalar(6)):6;
       let old=null;
       for(let i=-18;i<=18;i++){
         const h=i*.006+.00147;
         p.pos.copy(n).multiplyScalar(edge+h);
         p.aim.copy(p.pos).addScaledVector(dir,1.5);
         p.fov=52;p.iris=.006;p.shift=0;p.focus=2.3;
         reef.draw();
         g.drawImage(c,0,0,tmp.width,tmp.height);
         const pixels=g.getImageData(0,0,tmp.width,tmp.height).data;
         let err=0,large=0,sum=0;
         for(let j=0;j<pixels.length;j+=4){
           const v=pixels[j]*.2126+pixels[j+1]*.7152+pixels[j+2]*.0722;
           sum+=v;
           if(old){
             const prev=old[j]*.2126+old[j+1]*.7152+old[j+2]*.0722;
             const d=Math.abs(prev-v);
             err+=d;if(d>40)large++;
           }
         }
         old=pixels;
         const num=pixels.length*.25;
         luma.push(+(sum/num).toFixed(3));delta.push(+(err/num).toFixed(3));area.push(+(100*large/num).toFixed(3));
         if(shot&&[-12,-8,-6,-4,-2,-1,0,1,3,6,9,12].includes(i))captures.push([i,c.toDataURL('image/jpeg',.94).split(',')[1]]);
       }
       return {zone,cosine,delta,area,luma,peak:Math.max(...delta),large:Math.max(...area),
         nearest:delta[18],step:delta.indexOf(Math.max(...delta))-18,frames:delta.length,captures};
      },{zone,radial,cosine,shot:!!options.pictures});
      trials.push(info);
      if(captures.length){
        const path=output+'/'+zone+'-'+cosine;fs.mkdirSync(path,{recursive:true});
        for(const [i,data] of captures)fs.writeFileSync(path+'/frame-'+i+'.jpg',Buffer.from(data,'base64'));
      }
      console.log(zone,cosine,'peak',info.peak,'step',info.step,'over 40',info.large);
    }
  }
  records[key]={profile,viewport,trials,issues};fs.writeFileSync(dir+'/summary.json',JSON.stringify(records,null,2));
  await page.close();assert.equal(issues.length,0);
  // A simultaneous change in the whole upper half of the picture used to
  // produce spikes of 31–70 levels in these 8-bit luma comparisons.
  for(const row of trials){
    assert(row.luma.every(Number.isFinite)&&row.frames===37);
    if(!options.width&&!options.height&&!options.angles&&!options.files){
      assert(row.peak<28&&row.large<25,'Check the horizon at '+row.zone+' and angle cosine '+row.cosine);
    }
  }
 }
}finally{await browser.close()}
