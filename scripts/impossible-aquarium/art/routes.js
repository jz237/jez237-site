// Rebuild with node qa/sim.mjs art/routes.js after reshaping the reef.
// A coarse free-water graph for later visits by the young silverside.
// Cell centres have room for a body, nose, fin movement and a little current.
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {inwardBound} from './src/surface.js';
import {visitors} from './src/visitors.js';
const {shy,flame}=visitors(w);
console.log('feather',pt(shy.tip),'scallop',pt(flame.root.position));
const N=88,M=N*N,S=12/N,mid=(N-1)*.5,field=new Uint8Array(M*N);
const axes=[1,-1,N,-N,M,-M];
const cell=(x,y,z)=>x+N*y+M*z;
const point=(i)=>v((i%N-mid)*S,(Math.floor(i/N)%N-mid)*S,(Math.floor(i/M)-mid)*S);
const grid=x=>Math.round(x/S+mid);
const index=(p)=>cell(grid(p.x),grid(p.y),grid(p.z));
const home=v(-2.84,-2.66,2.22);
for(let i=0;i<field.length;i++){
 const p=point(i);
 if(p.length()>5.894-inwardBound(p.y/p.length())||p.distanceTo(home)<.561||d(p)<.216||gap(p)<.176)continue;
 if(d(p)<.8&&w.garden.room(p,.178)<.178)continue;
 field[i]=1;
}
let n=0;
for(let mesh of w.plants.list){
 const {life,position:p}=mesh.geometry.attributes;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const cx=grid(x),cy=grid(y),cz=grid(z),size=.179+Math.min(.285,life.getZ(i)*1.21);
   const reach=Math.ceil(size/S-.5);
   for(let k=cz-reach;k<=cz+reach;k++)for(let j=cy-reach;j<=cy+reach;j++)for(let h=cx-reach;h<=cx+reach;h++){
     if(field[cell(h,j,k)]&&((h-mid)*S-x)**2+((j-mid)*S-y)**2+((k-mid)*S-z)**2<size**2)field[cell(h,j,k)]=0;
   }
   n++;
 }
}
const pass=new Uint8Array(M*N),toward=new Uint8Array(M*N),traverse=[index(v(0,1,2))];
pass[traverse[0]]=1;
for(let head=0;head<traverse.length;head++){
 const i=traverse[head];
 for(let step of axes){
   const j=i+step;
   if(field[j]&&!pass[j]){pass[j]=1;toward[j]=axes.indexOf(-step)+1;traverse.push(j)}
 }
}
if(traverse.length<160000)throw Error('Recheck the open-water component');
for(let k=1;k<=4;k++){
 for(let i of traverse){
   if(pass[i]<k)continue;
   if(axes.every(b=>pass[b+i]>=k))pass[i]=k+1;
 }
}
// Each reachable voxel remembers one direction toward open water.
for(let i=0;i<pass.length;i++)pass[i]+=toward[i]<<3;
const out=gzipSync(Uint8Array.from([N,...pass]),{level:9,mtime:0});
fs.writeFileSync('src/data/lanes.gz',out);
console.log({N,plantVertices:n,cells:traverse.length,size:out.length});
for(let target of [v(.2,-5.72,1.36),v(-1.84,-2.573,3.151),shy.tip.clone().add(v(-.06,.162,-.309)),flame.root.position.clone().add(v(.11,-.327,.265)),v(-1.655,-2.422,2.652)]){
 let min=99,best;
 for(let i of traverse){
    let p=point(i),k=p.distanceTo(target);
    if(k<min){min=k;best=p}
 }
 console.log(pt(target),pt(best),round(min),pass[index(target)]);
}
