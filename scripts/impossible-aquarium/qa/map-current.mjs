// Sweep tide, light and polyp closure on the live wall. Compare the screen
// marker with the moving base recorded in the colony's instance buffer.
// Compare the second moving marker with the dorsal vertex on the crawl.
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
     const slug=document.querySelector('[data-lens=mantle] .spot'),shelf=document.querySelector('[data-lens=shelves] .spot');
     for(const node of document.querySelectorAll('#pins span,#pins .spot,#wallStrip,footer,header nav')){
       if(node===mark||node===slug)continue;
       const {left,right,top,bottom}=node.getBoundingClientRect();other.push({who:node.parentElement.dataset.lens||node.tagName,left,right,top,bottom});
     }
     const stats={width:innerWidth,height:innerHeight,count,worst:0,edge:1e4,minGap:1e4,nearest:null,miss:0,slug:{edge:1e4,worst:0,miss:0,minGap:1e4,toFan:1e4},range:[1e6,1e6,-1e6,-1e6]};
     const round=x=>Math.round(x*1000)/1000;
     for(let i=0;i<count;i++){
        const phase=(i*.01147)%1;
        w.U.time.value=app.study.start+i*.27154;
        w.U.day.value=Math.sin(i*1.1231)*.5+.5;
        w.U.surge.value=Math.min(1,Math.max(0,phase*1.35-.175));
        const grid=w.U.frill.value.elements;
        for(let k=0;k<9;k++)grid[k]=Math.max(0,Math.sin(i*.31724)*.83)*(k===4?1:.24);
        // Update the actual model at the wall's 2 m viewing distance.
        const d=w.doris;
        d.update(i*365/count,true);d.detail(w.camera,false);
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
        const {mantle,geometry}=d.models[+d.near].skin;
        pt.fromBufferAttribute(geometry.attributes.position,mantle.rows[mantle.n/2].index).project(w.camera);
        const q=slug.getBoundingClientRect(),u=q.left+q.width*.5,v=q.top+q.height*.5;
        const t=stats.slug;
        t.worst=Math.max(t.worst,Math.hypot(u-(pt.x+1)*innerWidth/2,v-(1-pt.y)*innerHeight/2));
        t.edge=Math.min(t.edge,u,v,innerWidth-u,innerHeight-v);
        t.toFan=Math.min(t.toFan,Math.hypot(u-x,v-y));
        for(const item of other){
           const distance=Math.hypot(Math.max(0,item.left-u,u-item.right),Math.max(0,item.top-v,v-item.bottom));
           if(distance<t.minGap){t.minGap=distance;t.nearest=item.who}
        }
        if(document.elementFromPoint(u,v)?.closest('button')?.dataset.lens!=='mantle')t.miss++;
        const plate=shelf.getBoundingClientRect();
        if(document.elementFromPoint(plate.x+plate.width*.5,plate.y+plate.height*.5)?.closest('button')?.dataset.lens!=='shelves')t.miss++;
     }
     stats.worst=round(stats.worst);stats.edge=round(stats.edge);stats.minGap=round(stats.minGap);stats.range=stats.range.map(round);return stats;
   },o.count||960);
   log.checks.push(rec);save();
   if(rec.worst>1||rec.minGap<9||rec.edge<9||rec.miss||rec.slug.minGap<9||rec.slug.miss)console.log(width,height,rec.miss,rec.slug.miss,rec.slug.nearest,rec.slug.minGap.toFixed(1));
 }
 console.log(log.version,log.checks.length,'sizes',log.checks.reduce((a,r)=>a+r.count,0),'changes',
   Math.max(...log.checks.map(x=>x.worst)),'px',Math.min(...log.checks.map(x=>x.minGap)),'gap',Math.min(...log.checks.map(x=>x.edge)),'edge');
 const tags=log.checks.map(x=>x.slug);
 console.log('Crawl',Math.max(...tags.map(x=>x.worst)),'px',Math.min(...tags.map(x=>x.minGap)),'gap',Math.min(...tags.map(x=>x.edge)),'edge',tags.reduce((a,b)=>a+b.miss,0),'misses');
 assert(!log.errors.length&&[...tags,...log.checks].every(x=>x.worst<1&&x.edge>9&&x.minGap>9&&!x.miss));
 log.pass=true;
}finally{save();await b.close()}
