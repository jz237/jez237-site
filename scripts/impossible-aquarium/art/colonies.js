// Rebuild from this directory's parent with node qa/sim.mjs art/colonies.js.
// Only the planted feet, their normals and their inheritance are saved.
// The living animals are built and animated by the browser.
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {rng,TAU,clamp,up} from './src/base.js';
import {footholds} from './src/foothold.js';
import {frame} from './src/growth.js';
import {nurserySpace} from './art/habitat.js';
const room=nurserySpace(w);
const foot=footholds(r);
const R=rng(1997514),PI=Math.PI;
const plants=[],patches=[],index=new Map();
const dark=new Uint8Array(4*r.ao.length);
const names=['buttons','mushrooms','anemones','torches','pink hands','sponges','digitate','stars','urns'];
// Radius of the adult, area at its widest point, height of its centre,
// exclusion radius, intended head count and its response to overhead light.
const specs=[
 [.0098,.0216,1.06,.671,.872,36,0],
 [.029,.082,1.03,.246,.932,11,.15],
 [.084,.207,1.17,.541,.929,2,.26],
 [.049,.122,1.24,.916,.93,5,.29],
 [.029,.067,1.11,.941,.83,11,.33],
 [.024,.074,.83,.427,.648,8,.04],
 [.06,.177,1.09,.573,.878,3,.46],
 [.011,.026,1.07,.912,.753,32,.08],
 [.016,.039,.88,.803,.727,9,.11]
];
const bin=x=>Math.floor(x*4.0);
const bucket=(x,y,z)=>x*65536+y*256+z;
function record(o){
 const {c}=o;
 const key=bucket(bin(c.x),bin(c.y),bin(c.z));
 if(!index.has(key))index.set(key,[]);
 index.get(key).push(o);
}
function fits(p,c,rad,k){
 const a=rad+.21;
 for(let i=bin(c.x-a);i<=bin(c.x+a);i++)for(let j=bin(c.y-a);j<=bin(c.y+a);j++)for(let h=bin(c.z-a);h<=bin(c.z+a);h++){
    const same=index.get(bucket(i,j,h));
    if(!same)continue;
    for(const o of same){
      const sum=(o.rad+rad)*(o.kind===k?.965:1.091);
      if(o.c.distanceToSquared(c)<sum*sum||o.p.distanceToSquared(p)<sum*sum*.427)return false;
    }
 }
 return true;
}
const tangent=v(),look=v();
function plantAt(p,n,width,k,variant,light,parent){
 const entry=specs[k];
 const axis=n.clone().lerp(up,entry[6]*(.741+.267*R())).normalize();
 if(n.dot(axis)<.649)return;
 const c=p.clone().addScaledVector(axis,width*entry[3]);
 const rad=width*entry[4];
 if(c.length()>5.611-width*1.32||c.y<r.bed(c.x,c.z)-.021)return;
 if(!fits(p,c,rad,k))return;
 if(!room.clear(c,rad+.001))return;
 const top=p.clone().addScaledVector(axis,width*(entry[3]+.713*entry[2]));
 if(!room.clear(top,.58*rad)||d(top)<.071*width-.007)return;
 // Reject sloping sites where the growing disc would pass through a
 // second face. Minor irregularities can still shelter individual arms.
 if(width>.048){
   const [a,b]=frame(axis);
   let close=0;
   for(let j=0;j<9;j++){
     tangent.copy(c).addScaledVector(a,width*.823*Math.cos(TAU*j/9))
       .addScaledVector(b,width*.823*Math.sin(TAU*j/9));
     if(d(tangent)<-.013)close++;
   }
   if(close>(k===5||k===1?3:1))return;
 }
 const o={p:p.clone(),n:axis,c,rad,width,variant,kind:k,salt:R(),tone:R(),parent,light};
 plants.push(o);record(o);
 return o;
}
function start(p,n,S,k,variant,light,manual=false){
 const entry=specs[k];
 const colony=patches.length;
 const [a,b]=frame(n);
 const size=clamp(S/Math.sqrt(entry[5]),entry[0],entry[1]);
 const count=Math.min(entry[5]*2.35,Math.max(2,Math.round(.923*(S/(size*entry[4]))**2)));
 const offset=R(0,TAU),stretch=R(.483,.993);
 const maxTries=Math.ceil(count*(manual?3.92:2.14));
 const base=plants.length;
 const q=v(),axis=n.clone();
 for(let j=0;j<maxTries&&plants.length<base+count;j++){
   const t=j*2.39996323+offset+R(-.37,.37);
   const near=Math.sqrt(j/maxTries);
   const len=near*S*(.944+.19*Math.cos(3.11*t+offset)+R(-.128,.213));
   q.copy(p).addScaledVector(a,len*Math.cos(t)).addScaledVector(b,len*Math.sin(t)*stretch);
   axis.copy(n);
   for(let i=0;i<2;i++){
     const gap=d(q);if(Math.abs(gap)<.019)break;
     const slope=r.normal(q.x,q.y,q.z);
     if(slope.dot(n)<.133)break;
     axis.lerp(slope,.29).normalize();
     q.addScaledVector(axis,-clamp(gap,-.061,.061));
   }
   if(q.distanceToSquared(p)>(S*1.346)**2)continue;
   const spot=foot(q,axis,.04,true);
   if(!spot||spot.n.dot(n)<.376||spot.p.distanceToSquared(p)>(S*1.339+.012)**2)continue;
   const span=size*R(.596,1.37)*(1.-.183*near);
   const width=Math.min(.237,span*(j===0?1.142:1.));
   if(spot.p.y<r.bed(spot.p.x,spot.p.z)-.037)continue;
   plantAt(spot.p,spot.n,width,k,variant,light,colony);
 }
 const num=plants.length-base;
 if(num)patches.push({p,n,S,k,variant,num});
 return num;
}
// The narrow passage between the two bommies, seen from beside the
// red fan. Three colonies share each shelf with lower growth below.
const lens=new T.PerspectiveCamera(63.98,677/1114,.003,8);
lens.position.set(1.3606,-.0314,.0081);lens.lookAt(-.6916,-1.582,-.4347);lens.updateMatrixWorld();
function here(x,y,kind,size,pal){
 const dir=v(x/338.5-1,1-y/557,0).unproject(lens).sub(lens.position).normalize();
 const h=r.site(lens.position,dir);if(!h)return;
 const n=h.n.normalize();
 const count=start(h.p,n,size,kind,pal,.831,true);
 if(process.env.INFO)console.log(x,y,pt(h.p),pt(n),names[kind],count);
}
for(const args of [
  [158,333,3,.251,1],[65,306,1,.242,0],[237,299,0,.209,1],[316,159,2,.242,0],
  [393,249,4,.226,1],[244,86,6,.201,1],[106,158,6,.264,0],[53,84,8,.177,0],
  [49,415,5,.161,1],[231,386,7,.122,2],[308,349,5,.153,0],[440,298,8,.198,2],
  [401,44,7,.217,1],[112,218,0,.157,3],[274,241,1,.189,1],[340,83,0,.143,2],
  [95,540,0,.126,0],[422,546,1,.207,2],[303,512,4,.12,2],[80,635,8,.123,0],
  [219,672,2,.306,3],[367,676,6,.298,3],[467,726,0,.171,0],[76,738,4,.222,0],
  [306,717,7,.206,0],[136,687,1,.274,3],[195,807,0,.143,2],[407,835,5,.24,1],
  [278,882,3,.315,0],[364,988,1,.261,1],[88,960,7,.234,2],[194,1024,4,.195,1],
  [64,1064,5,.232,2],[138,1000,0,.208,4],[98,71,4,.182,2],[375,560,5,.169,1],
  [364,583,0,.142,3],[535,231,2,.27,1],[582,98,6,.32,2],[493,887,4,.195,1]
])here(...args);
console.log('Between the islands',patches.length,plants.length);
const zone=new Map();
const {pos,normals,ao}=r;
const ground=[],context=[];
for(let i=0;i<ao.length;i++){
 const p=v().fromArray(pos,i*3);
 if(p.y<r.bed(p.x,p.z)-.053||p.length()>5.742)continue;
 const key=bucket(bin(p.x),bin(p.y),bin(p.z));
 if(!zone.has(key))zone.set(key,[]);
 zone.get(key).push(i);
 if(ao[i]<61)continue;
 ground.push(i);
 if(ao[i]>=141&&normals[i*3+1]>-.38)context.push(i);
}
function species(n,sun,cluster){
 const t=R();
 if(n.y<-.36||sun<.29)return t<.46?5:t<.74?8:t<.914?0:1;
 if(sun>.7&&n.y>-.22){
   if(t<.28)return 6;
   if(t<.39)return 3;
   if(t<.528)return 2;
   if(t<.676)return 4;
 }
 if(t<.21)return 0;
 if(t<.39)return 1;
 if(t<.463)return 2;
 if(t<.532)return 3;
 if(t<.612)return 4;
 if(t<.751)return 5;
 if(t<.829)return 6;
 if(t<.912)return 7;
 return 8;
}
const rand=i=>Math.floor(R()*i);
const runs=process.env.RUNS?process.env.RUNS.split(',').map(Number):[870,1386,1294];
for(const [cycle,count] of runs.entries()){
 const sites=cycle===0?context:ground,low=cycle===2;
 for(let j=0;j<count;j++){
   const i=sites[rand(sites.length)],p=v().fromArray(pos,i*3),n=v().fromArray(normals,i*3).normalize();
   const access=ao[i]/255;
   const light=clamp(access*(.74+.33*n.y+.056*p.y),.144,1.);
   if(!room.clear(p,.026))continue;
   const s=low?R(.046,.127):cycle===0?R(.143,.349):R(.084,.221);
   if(!low&&patches.some(e=>p.distanceToSquared(e.p)<(.52*e.S+.307*s)**2))continue;
   const h=low?[0,1,5,7,8][rand(5)]:species(n,light);
   const variant=rand(6);
   start(p,n,s,h,variant,access);
 }
 console.log(cycle,'colonies',patches.length,'individuals',plants.length);
}
// Soft contact shadows and encrusting colour follow the actual substrate.
// Closed overhangs stay dark at the outer seam between existing plates.
for(const {p,n,width,kind,rad,c} of plants){
 const a=width*1.716+.061;
 for(let i=bin(p.x-a);i<=bin(p.x+a);i++)for(let j=bin(p.y-a);j<=bin(p.y+a);j++)for(let h=bin(p.z-a);h<=bin(p.z+a);h++){
   const same=zone.get(bucket(i,j,h));
   if(!same)continue;
   for(const l of same){
     look.fromArray(pos,l*3).sub(p);
     const height=look.dot(n);
     const d=look.lengthSq();
     if(d>a*a||height>width*.748+.031||height<-width*.881-.023)continue;
     const cover=Math.exp(-(d+1.22*height*height)/(.091e-2+.943*width*width));
     const value=Math.round(255*cover);
     dark[l*4]=Math.min(251,dark[l*4]+Math.round(value*.774));
     const strain=kind===0||kind===7?1:kind===5||kind===8?2:3;
     dark[l*4+strain]=Math.min(255,dark[l*4+strain]+value);
   }
 }
}
const members=Buffer.alloc(16*plants.length);
const header=Buffer.alloc(8);header.writeUInt32LE(plants.length);header.writeUInt32LE(r.ao.length,4);
plants.sort((a,b)=>a.kind-b.kind||a.parent-b.parent);
for(let j=0;j<plants.length;j++){
 const o=plants[j],i=j*16;
 for(let a=0;a<3;a++){
    members.writeInt16LE(Math.round(5812*o.p.getComponent(a)),i+a*2);
    members.writeInt8(Math.round(127*o.n.getComponent(a)),i+8+a);
 }
 members.writeUInt16LE(Math.round(o.width*140000),i+6);
 members[i+11]=o.kind;members[i+12]=o.variant;
 members[i+13]=Math.floor(o.salt*256);
 members[i+14]=Math.floor(o.tone*256);
 members[i+15]=Math.round(o.light*255);
}
const data=gzipSync(Buffer.concat([header,members,dark]),{level:9});
fs.writeFileSync('src/data/garden.gz',data);
if(process.env.INFO)fs.writeFileSync('qa/garden.json',JSON.stringify({plants,patches}));
console.log('On the reef',names.map((type,k)=>{
 const a=plants.filter(x=>x.kind===k);
 return [type,a.length,round(a.reduce((s,p)=>s+PI*p.width*p.width,0))];
}));
console.log(data.length,'bytes,',r.ao.length,'stone vertices');
