// Each frame has a small projection print, plus the original if the viewer
// walks up or looks through the lens. These assets all come from this folder.
import {negative} from './decode.js';
import {pieces,settings,ornaments,register} from './contact-cuts.js';
const near=['coachskin','lifting','setts','cement','scraps','across','displays','saloon','carcards','dispatch','smallads','tramwork','riders','posy','evidence','benches','table','dinnerware','backbar','relay','selvage','benchRoom','optical','postbag','edition','deckle','lodgings','shades','masonry','belfry','rivets','duck'];
const far=['skyline','river','garment','civic','eastView','westView','sky'];
const paper=['pulp','emulsion'];
const portraits=Array.from({length:27},(_,i)=>'walk'+(i+1));
const core=[...paper,...near,...far];
const prep=new Map(),entries=[];
let progress=0,report,expected=0,concurrent=0,spent=false,arrival=0,received=0;
const small=matchMedia('(pointer:coarse)').matches||innerWidth<=740;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Small distant proofs, not a cap on the print the viewer approaches.
const longShot=new Set([...far,'across','displays','scraps','saloon','relay']);
function projection(src){
 if(!small)return src;
 const [group,file]=src.split('/'),name=file.slice(0,-5);
 if(group==='proofs'?(!name.startsWith('walk')||Number(name.slice(4))<=21):longShot.has(name))return 'far/'+file;
 return src
}
export function observe(callback){report=callback;report(progress,expected)}
function warm(src){
 if(!prep.has(src)){
  const path=projection(src);
  const p=negative(path).then(im=>{
   const resource=performance.getEntriesByName(new URL(path,document.baseURI).href).at(-1);
   received+=resource?.encodedBodySize||0;
   progress++;report?.(progress,expected);return im
  });
  // Opening may still be on the title. Propagate errors once clicked.
  p.catch(()=>{});prep.set(src,p)
 }
 return prep.get(src)
}
export function prepare(names){
 const files=core.filter(k=>k!=='emulsion'||!reduced).map(k=>'scene/'+k+'.webp');
 if(!reduced)files.push('scene/fringe.webp');
 files.push('scene/counter.webp');
 for(const k of [...names,...portraits])files.push('proofs/'+k+'.webp');
 expected=files.length;arrival=performance.now();
 for(const file of files)warm(file);
 report?.(progress,expected)
}
// Five seconds of camera movement over the physical photograph precede
// the first rendered fibers. Keep a safety margin for compiling and drawing.
// Measure useful work, not a synthetic benchmark or a device name.
// On slower processors reserve more of the push for the block itself.
let reserve;
export function leadTime(ms){reserve=Math.max(0,ms-150)*4.8}
export function exposed(){
 if(!expected)return false;
 if(progress>=expected)return true;
 if(reserve===undefined)return false;
 const bytes=small?4.66e6:5.97e6;
 const ms=performance.now()-arrival;
 return ms>95&&received>360000&&ms*(bytes-received)<((small?2880:2420)-reserve)*received
}
export function imageFor(url){
 const local=url.startsWith('walls/')||url.startsWith('people/')?'proofs/'+url.split('/')[1]:url;
 return prep.has(local)?prep.get(local):negative(local,small&&local.endsWith('Bay.webp')?960:0)
}
export function remember(url,tex){
 const key=url.split('/')[1].split('.')[0];
 const section=url.split('/')[0];
 const type=section==='scene'?(core.includes(key)?'detail':null):section;
 if(!type||!['walls','people','detail'].includes(type))return;
 const slot={tex,type,key,base:tex.image,path:type+'/'+key+'.webp',score:0,range:Infinity};
 entries.push(slot);tex.userData.record=entries.length-1
}
let currentWall='';
export function upstairs(aim){
 const next=aim?.wall||'';
 if(currentWall!==next){currentWall=next;last=-1}
}
export function inFocus(){
 if(currentWall&&!entries.some(row=>row.key===currentWall&&row.hi))return false;
 return entries.some(row=>row.key==='lodgings'&&row.hi)&&
  entries.some(row=>row.key==='shades'&&row.hi)&&entries.some(row=>row.key==='masonry'&&row.hi)
}
export function anchor(tex,x,z){
 const page=entries[tex.userData.record];if(page){page.x=x;page.z=z}
}
export function visible(tex,range){
 const page=entries[tex.userData.record];if(page)page.range=range;
}
export function discardMacro(){
 spent=true;prep.delete('scene/fringe.webp');
 for(const row of entries)if(row.key==='emulsion'){
  row.hi?.close?.();row.hi=null;row.base=null;row.tex.image=null;prep.delete('scene/emulsion.webp')
 }
}
// Includes high-resolution proofs already uploaded for the next sign but
// not currently bound to a visible material.
export const stockBindings=()=>entries.flatMap(row=>[row.tex,row.tools]);
export const settled=()=>concurrent===0;
export const stats=()=>({
 hi:entries.filter(e=>e.hi).map(e=>e.key),
 failed:entries.filter(e=>e.missed).map(e=>e.key),active:concurrent
});

// Each mount disappears at 10 m. Adjacent objects are more than 20 m
// apart. Revert to the uncut proof before a different mount can be drawn.
export function contact(evidence,benches,tools){
 if(!small)return null;
 const a=entries[evidence.userData.record],b=entries[benches.userData.record];
 a.size=[1728,1248];b.size=[1824,1216];
 a.tools=tools;
 return i=>{
  if(a.station===i)return;
  release(a);release(b);
  a.station=b.station=i;a.cut=pieces[i];b.cut=settings[i];
  a.score=b.score=0;last=-1
 }
}
function install(row,image){
 if(row.tex.image===image)return;
 // Dimensions change. Three must allocate new immutable texture storage.
 row.tex.dispose();row.tex.image=image;row.tex.needsUpdate=true
}
function release(row){
 if(!row.hi)return;
 if(row.size)register(row.tex,row.size,null);
 install(row,row.base);row.hi.close?.();row.hi=null
}
async function bring(row,outgoing,renderer){
 row.loading=true;concurrent++;
 try{
  const cut=row.cut;
  // These implements recur under several objects, so keep their little
  // strip at its native density after the first visit.
  if(row.tools){
   const strip=await negative(row.path,0,ornaments);
   const map=row.tools;map.dispose();map.image=strip;
   register(map,row.size,ornaments);map.needsUpdate=true;row.tools=null
  }
  if(cut!==row.cut)return;
  const image=await negative(row.path,small&&row.type==='walls'&&row.key!==currentWall?1024:0,cut);
  if((spent&&row.key==='emulsion')||row.score<=0||cut!==row.cut){image.close?.();return}
  if(outgoing)release(outgoing);
  if(cut)register(row.tex,row.size,cut);
  row.hi=image;install(row,image);
  if(!document.hidden&&!renderer.getContext().isContextLost())renderer.initTexture(row.tex)
 }catch{row.missed=true}finally{row.loading=false;concurrent--}
}
const limits=small?{walls:3,people:2,detail:4}:{walls:6,people:5,detail:13};
function weighted(row,cam,look){
 const {x,z}=cam.position;
 const h=Math.min(2.2,62/cam.fov);
 if(row.type==='people'){
  const d=row.range;
  return d<6.8*h&&(look.y>-.46||d<2.56*h&&look.y>-.95)?5.45*h/Math.max(1.5,d):0
 }
 if(row.type==='walls'){
  if(currentWall)return currentWall===row.key?22:0;
  const dx=row.x-x,dz=row.z-z;
  if(!Number.isFinite(dx))return 0;
  const d=Math.hypot(dx,Math.max(0,Math.abs(dz)-6.4));
  const face=(dx*look.x+dz*look.z)/Math.max(.5,Math.hypot(dx,dz));
  if(d>30*h||face<-.38&&d>6.68)return 0;
  return (12+6*face)*h/Math.max(4,d)
 }
 switch(row.key){
  case 'lodgings':case 'shades':case 'masonry':{
   if(currentWall)return row.key==='masonry'?9.9:10.61;
   // Only hold the full upstairs photographs while the eye is raised.
   const aiming=look.y>(row.hi?.069:.121)&&Math.abs(look.x)>.21&&z>-93&&z<24;
   return aiming?(row.key==='lodgings'?3.12:2.79)*h:0
  }
  case 'emulsion':return spent||small?0:3.5;
  case 'optical':{
   const d=Math.hypot(x+11.41,z+5.92);
   return d<6.55*h?10.48*h/Math.max(1.19,d):0
  }
  case 'benchRoom':{
   const d=Math.min(Math.hypot(x-11.28,z+21.26),Math.hypot(x+11.19,z+35.36));
   return d<9.1*h?8.17*h/Math.max(1.39,d):0
  }
  case 'deckle':{
   const end=z < -61&&look.z<.56&&row.range<21*h?1.37+(z < -74?2.11:0):0;
   const close=Math.abs(x)<2.46&&look.y<-.34?1.6+.6*h:0;
   return Math.max(end,close)
  }
  case 'selvage':return z < -61&&z > -73?1.17:
    row.range<5.47*h?(look.y<-.24||h>1.25?2.22:.961):0;
  case 'setts':return small?.626:1.52;
  case 'cement':return Math.abs(x)>4.8?1.22:.48;
  case 'edition':{
   const d=Math.hypot(x-9.425,z+58.115);
   return d<12*h?8.94*h/Math.max(1.22,d):0
  }
  case 'postbag':{
   const d=Math.min(Math.hypot(x-7.7,z+56),Math.hypot(x-9.35,z+58.16));
   return d<8.3*h?11.4*h/Math.max(1.2,d):0
  }
  case 'evidence':case 'benches':{
   const i=Math.max(0,Math.min(4,Math.round((-z-8)/16)));
   const d=Math.hypot((i%2?7.7:i===2?-7.7:-6.68)-x,(i===0?-6.85:-8-i*16)-z);
   if(small&&row.station!==i)return 0;
   return d<7.5?(row.key==='evidence'?12:10)/Math.max(1,d):(row.hi?.375:0)
  }
  case 'backbar':{
   const d=Math.hypot(x-11.88,z+8.07);
   return d<3.28*h&&look.z>-.26?4.65*h/Math.max(1.48,d):0
  }
  case 'dinnerware':{
   const d=Math.hypot(x-11.54,z+9.12);
   return d<5.1*h?7.1*h/Math.max(1.21,d):0
  }
  case 'table':{
   const d=Math.min(Math.hypot(x-11.47,z+9.19),Math.hypot(x+11.13,z+5.97));
   return d<8.8*h?7.5*h/Math.max(1.18,d):0
  }
  case 'scraps':return Math.abs(x)>5?1.26:.45;
  case 'duck':{
   if(currentWall||look.y<.041||Math.abs(x)<4.16)return 0;
   const over=Math.sign(x)*look.x>-.22&&look.y>.115&&Math.abs(x)>6.29;
   return (over?3.383:look.y>.125?.911:.488)*h
  }
  case 'belfry':return look.z<-.25&&(h>1.18||z < -34||!small||look.y>.125)?
    (look.y>.07?4.7:1.47)*h:0;
  case 'skyline':return (look.z<0&&(!small||h>1.2||z < -42))?.83:0;
  case 'rivets':return look.z>.35&&(!small||h>1.18||look.y>.08)?
    (look.y>.041?4.67:1.58)*h:0;
  case 'river':return (look.z>.32&&(!small||h>1.26))?(look.y>.031&&h>1.28?1.375*h:.74):0;
  case 'pulp':return small?0:.37;
  case 'across':return !small&&Math.abs(look.x)>.49?.85:0;
  case 'sky':return small?0:.24;
  case 'garment':case 'civic':return small?0:.31;
  case 'eastView':return look.z>.65&&h>1.84&&Math.abs(look.y)<.08?2.5*h:!small&&look.z>.05?.39:0;
  case 'westView':return look.z<-.65&&h>1.84&&Math.abs(look.y)<.08?2.4*h:!small&&look.z<-.05?.53:0;
  case 'relay':return row.range<8.38*h?8*h/Math.max(1.3,row.range):0;
  case 'carcards':return row.range<2.85*h?6.13*h/Math.max(1.23,row.range):0;
  case 'smallads':return row.range<.817?9.55:0;
  case 'dispatch':return row.range<2.07*h?7.26*h/Math.max(1.2,row.range):0;
  case 'tramwork':return row.range<4.58*h?6.15*h/Math.max(1.21,row.range):0;
  case 'posy':return row.range<4.1*h?6.85*h/Math.max(1.38,row.range):0;
  case 'lifting':return row.range<10.96*h?10.03*h/Math.max(1.53,row.range):0;
  case 'coachskin':return row.range<3.23*h?4.81*h/Math.max(1.14,row.range):0;
  case 'riders':return row.range<10.8*h?9*h/Math.max(1.45,row.range):0;
  case 'saloon':return row.range<11*h?8*h/Math.max(1.2,row.range):0;
  case 'displays':return small?0:.54;
  default:return 0;
 }
}
let last=-1;
export function refine(camera,look,t,renderer){
 if(t-last<.32&&t>=last)return;
 last=t;
 const spare={...limits},weak={};
 for(const row of entries){
  row.score=weighted(row,camera,look);
  if(row.hi||row.loading)spare[row.type]--;
  if(!row.hi)continue;
  const prev=weak[row.type];
  if(!prev||row.score<prev.score)weak[row.type]=row
 }
 if(concurrent>=(small?1:2))return;
 let request=null,old=null;
 for(const row of entries){
  if(!row.score||row.hi||row.loading||row.missed||(request&&request.score>=row.score))continue;
  const swap=spare[row.type]<=0;
  const worst=weak[row.type];
  if(swap&&(concurrent||!worst||worst.score*1.39+.12>=row.score))continue;
  request=row;old=swap?worst:null;
 }
 if(request)bring(request,old,renderer)
}
