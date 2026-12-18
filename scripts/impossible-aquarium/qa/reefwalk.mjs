// Photograph the growth forms and material response in the rendered reef.
// Eye and aim offsets are in colony widths from the attachment point.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/reefwalk');fs.mkdirSync(dir,{recursive:true});
const url=o.url||pathToFileURL(resolve(o.file||'build/index.html')).href;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
 '--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']});
const log={browser:b.version(),views:{},errors:[]};
const save=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2));
const tiles=[
 ['crest',0,[1.59,1.46,1.41],[0,.57,0],43],
 ['tips',0,[.43,.97,.79],[.123,.75,.21],46],
 ['monti',1,[.94,1.51,1.32],[0,.22,.08],49],
 ['growing',1,[.924,.63,.593],[.344,.31,.21],38],
 ['red',3,[-.73,.81,1.47],[0,.48,0],41],
 ['purple',4,[.86,.92,.99],[0,.42,0],43],
 ['table',5,[.506,.781,1.79],[0,.356,.07],52],
 ['staghorn',5,[.453,.744,.738],[.151,.451,.06],39],
 ['wings',6,[.76,.884,1.768],[.051,.18,.07],52],
 ['bubbles',7,[-.52,.753,1.68],[.0,.21,.21],51],
 ['bulbs',7,[-.51,.602,.919],[-.18,.17,.326],39],
 ['blue',8,[1.41,.939,1.22],[0,.53,0],42],
 ['turquoise',9,[.49,1.46,1.54],[0,.19,.046],49],
 ['gold',10,[.03,.714,1.682],[0,.42,0],52],
 ['flesh',11,[.737,.782,1.808],[.0,.286,.067],49],
 ['corallum',11,[.221,.789,.884],[.041,.361,.144],39],
 ['mint',14,[.28,1.17,1.206],[0,.241,.026],47],
 ['arch',16,[1.182,.547,1.292],[.01,.42,.05],46],
 ['orchid',17,[.608,1.236,1.384],[.09,.26,.17],51],
 ['pores',18,[-1.3,.814,.752],[-.143,.432,.23],46],
 ['scarlet',19,[-.577,.845,1.589],[0,.484,.04],41],
 ['veins',19,[-.354,.669,.646],[.01,.557,.02],38],
 ['lilac',20,[1.04,1.27,1.72],[0,.432,.0],31],
 ['canopy',21,[1.29,.827,-.914],[.18,.193,-.081],47],
 ['under',21,[1.42,-.39,-.76],[.17,.113,-.09],45],
 ['branches',22,[-.627,1.08,1.53],[0,.31,.071],53],
 ['yellow',23,[-.757,.832,1.88],[.0,.261,.068],45],
 ['dusk',25,[1.26,1.17,1.412],[.0,.315,.071],48],
 ['peach',27,[.393,.803,1.641],[.0,.188,.18],39],
 ['folds',28,[.337,1.272,1.161],[0,.123,0],48],
 ['stomach',29,[-.324,.872,1.553],[-.011,.188,.091],51],
 ['lobes',29,[-.103,.817,.596],[.016,.341,.142],43],
 ['trees',30,[-.576,.52,-1.71],[0,.41,.018],42],
 ['patch',30,[-.211,.466,-.713],[.011,.439,-.011],38],
 ['winter',31,[-.71,.847,-1.563],[.046,.434,.0],41],
 ['reef',32,[-.91,.533,-1.733],[0,.133,-.15],49],
 ['cornflower',33,[-.603,.947,-1.63],[0,.451,-.041],39],
 ['swirl',35,[-.642,.61,-1.029],[-.11,.261,-.28],41],
 ['shrub',36,[-.231,1.14,-1.393],[.02,.469,-.013],42],
 ['orange',38,[.968,.641,-1.42],[.073,.134,-.11],54],
 ['nightgarden',11,[.221,.789,.884],[.041,.361,.144],39,429],
 ['spires',40,[.6,1.246,-1.417],[.166,.269,-.17],51]
];
try{
 const p=await b.newPage({viewport:o.viewport||{width:1344,height:838},hasTouch:!!o.touch,isMobile:!!o.touch,deviceScaleFactor:o.dpr||1});
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',c=>{if(c.type()==='error')log.errors.push(c.text().slice(0,1850))});
 await p.goto(url+'?still&clean',{waitUntil:'domcontentloaded',timeout:47000});
 await p.waitForSelector('[data-ready=yes]',{timeout:47000});
 await p.addStyleTag({content:'*{transition:none!important}body>*:not(canvas):not(#world),#loading,#curtain,#info,.hud{display:none!important}'});
 log.version=await p.evaluate(()=>reef.version);
 const shots=o.shots||tiles.filter(([name])=>!o.only||o.only.includes(name));
 for(const row of shots){
   const [name]=row;
   log.views[name]=await p.evaluate(({row,o})=>{
     const [name,id,eye,aim,fov,t=116.36,iris=.069]=row;
     const {app,engine:w}=reef;
     const target=w.plants.items[id];
     reef.seek(o.t??t);
     reef.freeze();
     const offset=(a)=>target.p.clone().fromArray(a).multiplyScalar(target.size).add(target.p);
     const pos=offset(eye),point=offset(aim);
     app.pose={pos,aim:point,fov,iris,focus:pos.distanceTo(point),shift:0};
     w.U.dissolve.value=0;
     w.view(app.pose);
     if(o.mono)w.U.uMono.value=1;
     if(o.light!=null)w.U.day.value=o.light;
     if(o.surge!=null)w.U.surge.value=o.surge;
     if(o.time!=null)w.U.time.value=o.time;
     w.render();
     const geo=mesh=>mesh.geometry;
     return {pos:pos.toArray(),p:target.p.toArray(),type:target.type,size:target.size,gap:w.reef.distance(...pos.toArray()),draws:w.renderer.info.render.calls,triangles:w.renderer.info.render.triangles,
       details:w.plants.list.filter(x=>geo(x).nearIndex===geo(x).index).length};
   },{row,o:{...o,shots:undefined}});
   if(log.errors.length)throw new Error(log.errors[0]);
   await p.screenshot({path:dir+'/'+name+'.jpg',quality:97});
 }
 console.log(log.version,Object.keys(log.views).length,'photographs,',log.errors.length,'WebGL or JS errors');log.pass=true;
}finally{save();await b.close()}
