// Sweep tide, light and polyp closure on the live wall. Compare the screen
// marker with the moving base recorded in the colony's instance buffer.
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/map-current');mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--mute-audio']});
const log={browser:b.version(),checks:[],pass:false,errors:[]};
function save(){writeFileSync(dir+'/report.json',JSON.stringify(log,null,2))}
try{
 const p=await b.newPage({viewport:{width:677,height:1114},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 p.on('pageerror',x=>log.errors.push(x.message));
 p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,347))});
 await p.goto(url+'?map&still',{timeout:60000});
 await p.waitForSelector('[data-ready=yes]',{timeout:43000});
 log.version=await p.evaluate(()=>reef.version);
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(852);
 for(const [width,height] of o.sizes||[[677,1114],[320,568],[320,480],[375,812],[390,844],[420,550],[412,655],[590,709],[768,840],[1280,800],[1920,1080],[1024,768],[896,414],[568,320],[320,360],[342,750]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(175);
   const rec=await p.evaluate((count)=>{
     const {app,engine:w}=reef;const {displace,model}=w.plants.fans[3].userData;
     let j=-1;
     for(let t=0;t<model.length;t+=16)if(Math.abs(model[t]-1.0733397)<.000001&&Math.abs(model[t+1]+.353374273)<.000001)j=t;
     if(j<0)throw Error('Target missing');
     const mark=document.querySelector('[data-lens=lace] .spot'),pt=w.camera.position.clone(),other=[];
     for(const node of document.querySelectorAll('#pins span,#pins .spot,#wallStrip,footer,header nav')){
       if(node===mark)continue;
       const {left,right,top,bottom}=node.getBoundingClientRect();other.push({who:node.parentElement.dataset.lens||node.tagName,left,right,top,bottom});
     }
     const stats={width:innerWidth,height:innerHeight,count,worst:0,edge:1e4,minGap:1e4,nearest:null,miss:0,range:[1e6,1e6,-1e6,-1e6]};
     const round=x=>Math.round(x*1000)/1000;
     for(let i=0;i<count;i++){
        const phase=(i*.01147)%1;
        w.U.time.value=app.study.start+i*.27154;
        w.U.day.value=Math.sin(i*1.1231)*.5+.5;
        w.U.surge.value=Math.min(1,Math.max(0,phase*1.35-.175));
        const grid=w.U.frill.value.elements;
        for(let k=0;k<9;k++)grid[k]=Math.max(0,Math.sin(i*.31724)*.83)*(k===4?1:.24);
        app.ui.chart.step();
        displace(pt,j);pt.project(w.camera);
        const box=mark.getBoundingClientRect();
        const x=(box.left+box.right)/2,y=(box.top+box.bottom)/2;
        const [a,l,c,r]=stats.range;
        stats.range=[Math.min(a,x),Math.min(l,y),Math.max(c,x),Math.max(r,y)];
        stats.worst=Math.max(stats.worst,Math.hypot(x-(pt.x+1)*innerWidth/2,y-(1-pt.y)*innerHeight/2));
        stats.edge=Math.min(stats.edge,x,y,innerWidth-x,innerHeight-y);
        for(const item of other){
           const distance=Math.hypot(Math.max(0,item.left-x,x-item.right),Math.max(0,item.top-y,y-item.bottom));
           if(distance<stats.minGap){stats.minGap=distance;stats.nearest=item.who}
        }
        if(document.elementFromPoint(x,y)?.closest('button')?.dataset.lens!=='lace')stats.miss++;
     }
     stats.worst=round(stats.worst);stats.edge=round(stats.edge);stats.minGap=round(stats.minGap);stats.range=stats.range.map(round);return stats;
   },o.count||960);
   log.checks.push(rec);save();
   if(rec.worst>1||rec.minGap<9||rec.edge<9||rec.miss)console.log(rec);
 }
 console.log(log.version,log.checks.length,'sizes',log.checks.reduce((a,r)=>a+r.count,0),'changes',
   Math.max(...log.checks.map(x=>x.worst)),'px',Math.min(...log.checks.map(x=>x.minGap)),'gap',Math.min(...log.checks.map(x=>x.edge)),'edge');
 assert(!log.errors.length&&log.checks.every(x=>x.worst<1&&x.edge>9&&x.minGap>9&&!x.miss));
 log.pass=true;
}finally{save();await b.close()}
