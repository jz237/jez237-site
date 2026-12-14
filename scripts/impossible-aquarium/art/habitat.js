// Keep room for each animal's habitual runs, existing colonies, the
// travelling lenses and the particular hollows the film looks into.
// This grid is a construction aid. It is never shipped to the browser.
import * as T from 'three';
import {v,up} from '../src/base.js';
import {station} from '../src/shrimp.js';
import {visitors} from '../src/visitors.js';
import {forest} from '../src/forest.js';
import {nocturne} from '../src/night.js';
import {director,drifting,cues,daylight} from '../src/film.js';
import {reservoir} from '../src/water.js';
import {closeUp,stations} from '../src/closeups.js';

export function nurserySpace(w){
 const {life,reef}=w;
 const cell=.028,scale=1/cell,N=370,M=N*N;
 const map=new Uint8Array(M*N);
 const radius=x=>Math.ceil(x*scale),grid=x=>Math.round((x+5.1)*scale);
 function clear(p,r,paint=0){
   const x=grid(p.x),y=grid(p.y),z=grid(p.z),n=radius(r);
   if(x+n<0||y+n<0||z+n<0||x-n>=N||y-n>=N||z-n>=N)return true;
   const rr=(r*scale+.48)**2;
   for(let k=Math.max(-n,-z);k<=Math.min(n,N-z-1);k++){
     const h=rr-k*k;if(h<0)continue;
     const span=Math.min(n,Math.floor(Math.sqrt(h)));
     for(let j=Math.max(-span,-y);j<=Math.min(span,N-y-1);j++){
       const w=Math.floor(Math.sqrt(h-j*j));
       const start=(k+z)*M+(j+y)*N+x;
       for(let i=Math.max(-w,-x);i<=Math.min(w,N-x-1);i++){
         if(paint)map[start+i]=paint;
         else if(map[start+i])return false;
       }
     }
   }
   return true;
 }
 const mark=(p,r)=>clear(p,r,1);
 const q=v(),dir=v();
 const unique=new Set();
 for(const mesh of w.plants.list){
    const {position,life}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      q.fromBufferAttribute(position,i);
      const key=grid(q.x)+N*grid(q.y)+M*grid(q.z);
      if(unique.has(key))continue;
      unique.add(key);
      mark(q,.021+Math.min(.133,.55*life.getZ(i)));
    }
 }
 w.camera=new T.PerspectiveCamera(44,1.77,.001,74);w.mist=new T.Group();w.air=new T.Group();
 w.forest=forest(w);w.station=station(w);
 w.night=nocturne(w);
 w.waves=reservoir(w.U);
 w.pearl={bubble:{position:v(0,5.4,0)}};
 const {shy,flame}=visitors(w);
 mark(shy.tip,.207);mark(flame.root.position,.201);
 mark(v(-2.84,-2.61,2.17),.397);
 mark(v(-1.318,-3.45,2.651),.208);
 mark(v(1.34,-1.857,1.34),.294);
 mark(v(1.369,-2.094,1.341),.245);
 mark(w.night.star.disc.position,.344);
 // Each of the three grazing patches must be accessible in daylight.
 for(const e of life.actors)if(e.browse)mark(e.browse.patch.centre,.153);
 const exclusion=new Set();
 function cover(p,r){
    if(p.y>2.29||p.lengthSq()>36)return;
    const key=grid(p.x)+grid(p.y)*N+grid(p.z)*M+Math.round(r*32)*M*N;
    if(exclusion.has(key))return;
    exclusion.add(key);
    if(reef.distance(p.x,p.y,p.z)>r+.558)return;
    mark(p,r);
 }
 function shot(p,length=.31,r=.098){
    if(p.pos.lengthSq()>35.8||p.pos.y>2.18)return;
    const l=Math.min(length,p.pos.distanceTo(p.aim));
    dir.subVectors(p.aim,p.pos).normalize();
    for(let i=0;i<=l+.001;i+=.058)cover(q.copy(p.pos).addScaledVector(dir,i),r*(1.-.46*i/l));
 }
 const stationsList=['copperband','tang','silver','goby','yellow','glass','cleaner','probe','graze','polyps'];
 const all=life.groups.splice(0);
 function swim(){
   for(const f of life.actors){
     if(f.hidden||f.p.y>2.03)continue;
     for(const j of [-.44,-.249,0,.248,.441]){
       q.copy(f.p).addScaledVector(f.heading,j*f.size);
       const r=f.size*(Math.abs(j)>.41?.101:f.kind===3?.135:.239)+.027;
       cover(q,r);
     }
   }
 }
 for(let j=0;j<=6000;j++){
   const t=j*.1;
   w.roam=0;
   cues(w,t,t,daylight(t),1,true);
   life.update(t,t,.1,true,true);swim();
   if(t>145&&t<301){w.station.update(t,t,.1,true);w.forest.update(t,t)}
   const pose=director(w,t,1.67);
   shot(pose,.38,.116);
   if((t>149&&t<286)||(t>403&&t<449))shot(pose,.716,.091);
 }
 for(const id of stationsList){
    const t=stations[id];
    w.roam=0;w.foodStudy=id==='probe'?1:id==='graze'?7:0;
    w.yellowPerch=id==='yellow'?t:null;
    const app={w,e:t},eye=closeUp(app,id,true);
    for(let j=0;j<=69;j++){
       const e=t+j*.21;
       cues(w,t,e,daylight(t),1,true);
       life.update(t,e,.21,true,false);swim();
       w.station.update(t,e,.21,true);w.forest.update(t,e);
       shot(eye.view(1.67,e,.21,false),1.2,.074);
    }
 }
 w.yellowPerch=null;w.foodStudy=0;w.roam=1;
 for(const day of [1,.5,0]){
   w.U.day.value=day;
   for(let j=0;j<=1694;j++){
     const t=j*.184;
     w.U.time.value=t;
     life.update(32,t,.184,true,false);swim();
   }
 }
 for(let i=0;i<=12780;i++){
    const p=drifting(i*.213,1.635,w);
    shot(p,.286,.129);
 }
 life.groups.push(...all);
 return {clear,mark};
}
