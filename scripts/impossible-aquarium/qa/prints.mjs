// Create editable photographs and test the same links from the other end.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const opt=JSON.parse(process.argv[2]||'{}'),dir=resolve(opt.dir||'qa/prints');
fs.mkdirSync(dir,{recursive:true});
const url=opt.url||pathToFileURL(resolve(opt.file||'build/index.html')).href;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--mute-audio']});
const shots=opt.shots||[
 ...[['first-light',369,.22],['noon',720,0],['late-sun',1075,.06],['moon',1380,.41]].map(([name,minutes,ev])=>({name,minutes,t:24.18,ev})),
 {name:'den',t:156,visit:'octopus',age:167.32,ev:.23},
 {"name":"wings","t":156,"visit":"manta","age":19.2,"ev":0.08,"track":[[-1.36,-1.78,1.57],[0,-0.05,0.08],51]},
 {name:'pearls',t:156,visit:'spawn',age:27.83,ev:.29},
 {name:'reef',t:157.2,minutes:690,view:[[0,.49,5.34],[-.22,-1.05,.07],62],ev:.08},
 {name:'friend',t:1798.56,body:[5,[.195,.124,1.039],[.054,0,0],39,.153],ev:.23},
 {name:'notch',t:113.5,body:[1,[.184,.127,1.19],[-.014,.041,0],41,.192],ev:.06},
 {name:'visitor',t:190.42,ev:.13},
 {name:'ascent',t:1722.48,ev:.15},
];
const report={browser:browser.version(),photos:[],errors:[]};
const save=()=>fs.writeFileSync(dir+'/photographs.json',JSON.stringify(report,null,2));
const add=p=>{
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('console',e=>{if(['error','warning'].includes(e.type()))report.errors.push(e.text().slice(-404))});
};
try{
 const view=opt.viewport||{width:1680,height:1050};
 const p=await browser.newPage({viewport:view,deviceScaleFactor:1,acceptDownloads:true});add(p);
 await p.goto(url+'?still&clean');await p.waitForSelector('[data-ready=yes]',{timeout:54000});
 Object.assign(report,await p.evaluate(()=>({gpu:reef.gpu,version:reef.version})));
 for(const row of shots){
  if(opt.only&&!opt.only.includes(row.name))continue;
  let print=await p.evaluate(row=>{
   const {app:a,engine:w}=reef,{photo,sky}=a;
   if(photo.active)photo.leave();
   if(row.minutes!=null)sky.use('set',row.minutes,true);else sky.use('film');
   if(row.view)reef.inspect(...row.view,row.t,0);else reef.seek(row.t);
   if(row.visit){
     a.visit(row.visit);reef.freeze();w.U.dissolve.value=0;
     const {den,spawn,ray}=w.encounters;
     if(row.visit==='octopus')den.setWatch(row.age);
     if(row.visit==='spawn')spawn.set(row.age);
     if(row.visit==='manta'){
       ray.pose(row.age);a.pose=ray.view(row.age,innerWidth/innerHeight);
       if(row.track){
          const f=ray.fish,point=xyz=>f.position.clone().fromArray(xyz).applyQuaternion(f.quaternion).add(f.position);
          const eye=point(row.track[0]),target=point(row.track[1]);
          a.pose={pos:eye,aim:target,focus:eye.distanceTo(target),fov:row.track[2],iris:.113};
       }
     }
   }else if(row.body){
     const [index,eye,aim,fov,iris]=row.body,f=w.life.actors[index];
     const point=xyz=>f.p.clone().fromArray(xyz).multiplyScalar(f.size).applyQuaternion(f.q).add(f.p);
     const pos=point(eye),target=point(aim);
     a.pose={pos,aim:target,iris,fov,focus:target.distanceTo(pos),shift:0};
   }
   if(row.fov)a.pose.fov=row.fov;
   if(row.offset)a.pose.aim.add(a.pose.aim.clone().fromArray(row.offset));
   if(row.offsetPos)a.pose.pos.add(a.pose.pos.clone().fromArray(row.offsetPos));
   if(row.iris!=null)a.pose.iris=row.iris;
   w.view(a.pose);w.render();photo.open();
   if(row.focus)photo.focus(innerWidth*row.focus[0],innerHeight*row.focus[1]);
   if(row.ev){const el=document.getElementById('expose');el.value=row.ev;el.dispatchEvent(new Event('input'))}
   photo.fit();
   const {pos,aim,fov,focus,iris}=photo.pose;
   let d=document.createElement('canvas');d.width=innerWidth;d.height=innerHeight;
   d.getContext('2d').drawImage(document.getElementById('sea'),0,0);
   return {jpg:d.toDataURL('image/jpeg',.975).split(',')[1],name:row.name,url:photo.link(),ev:photo.ev,
    aspect:photo.aspect,at:a.t,fov,focus,iris,pos:pos.toArray(),aim:aim.toArray(),
    settings:['glass','iris','range','expose'].map(k=>document.getElementById(k).previousElementSibling.textContent)};
  },row);
  const ready=Buffer.from(print.jpg,'base64');delete print.jpg;
  fs.writeFileSync(dir+'/'+row.name+'.jpg',ready);
  print.bytes=ready.length;
  if(opt.png===true||opt.png?.includes(row.name)){
     const saveAs=p.waitForEvent('download',{timeout:27000});
     await p.evaluate(()=>reef.app.photo.save());
     const dl=await saveAs,file=dir+'/'+row.name+'.png';await dl.saveAs(file);
     const png=fs.readFileSync(file);print.png=[png.readUInt32BE(16),png.readUInt32BE(20),png.length];
     assert.equal(print.png[0],3840);
  }
  assert(!report.errors.length);
  report.photos.push(print);save();
 }
 await p.close();
 const linked=await browser.newPage({viewport:{width:1112,height:695},deviceScaleFactor:1});add(linked);
 let first=true;
 for(const pic of report.photos){
    const hash=new URL(pic.url).hash;
    if(first){
      await linked.goto(url+hash);await linked.waitForSelector('[data-ready=yes]',{timeout:54000});first=false;
    }else{
      await linked.evaluate(h=>new Promise(ok=>{window.addEventListener('hashchange',()=>ok(),{once:true});location.hash=h}),hash);
    }
    const result=await linked.evaluate(()=>{
      const {app:a}=reef;const x=a.photo;if(!x.active)return false;
      const {pos,aim,focus,fov,iris}=x.pose;x.fit();
      return {pos:pos.toArray(),aim:aim.toArray(),fov,focus,iris,ev:x.ev,aspect:x.aspect,at:a.t,
        jpg:document.getElementById('sea').toDataURL('image/jpeg',.97).split(',')[1]};
    });
    assert(result);
    fs.writeFileSync(dir+'/'+pic.name+'-link.jpg',Buffer.from(result.jpg,'base64'));delete result.jpg;
    // Camera and lens parameters are float64. The ecosystem and story clocks
    // travel as float32 so the fragment stays short enough to send by chat.
    for(const k of ['pos','aim','fov','focus','iris','ev','aspect'])assert.deepEqual(result[k],pic[k],pic.name+' '+k);
    assert.equal(result.at,Math.fround(pic.at),pic.name+' time');
    pic.checked=true;save();
 }
 assert.deepEqual(report.errors,[]);report.pass=true;
 console.log(report.version,report.photos.length,'camera round trips',report.photos.filter(p=>p.png).length,'PNG files');
}finally{save();await browser.close()}
