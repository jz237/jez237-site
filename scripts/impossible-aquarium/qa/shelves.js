// All measurements here are in metres except the summary table.
// Check the two shapes separately because the lower tiers roll away
// from the one directly above.
import assert from 'node:assert/strict';
import {cups} from './src/ridges.js';
const {model,rows,levels,contact}=w.garden.shelves;
const {matrix,chart,n}=model;
const a=v(),b=v(),c=v(),p=v(),foot=v(),q=v(),normal=v(),z=v();
const tri=new T.Triangle(a,b,c);
const ray=new T.Raycaster();
assert.equal(rows.length,2);assert.equal(n,6*cups.length);
const sizes=[];
let failures=0,detached=0,uncertain=0;
for(const {mesh,target,start,end,probes} of rows){
 const {K,layers,N,site}=mesh.userData.sheet;
 const g=mesh.geometry;
 const {position,relief}=g.attributes;
 let offset=0,bad=0,min=1,max=0,seated=0,nearRock=0;
 const probesHit=[];
 for(let i=start;i<end;i++){
    const index=(i-start)%cups.length;
    const {x,y,t,r,size,value}=cups[index];
    const h=Math.floor((i-start)/cups.length);
    const slot=h*layers.length*K;
    const radius=z.fromArray(matrix,i*16).length();
    assert(Math.abs(radius-size*relief.getZ(slot))<.00000001,'diameter');
    min=Math.min(min,radius);max=Math.max(max,radius);
    sizes.push(radius);
    normal.fromArray(matrix,16*i+4).normalize();
    foot.fromArray(matrix,16*i+12);
    p.copy(foot).addScaledVector(normal,(.337+.098*value+.072*chart[i*4+2])*radius);
    const k=Math.floor(((t+Math.PI*2)%(Math.PI*2))*K/(Math.PI*2));
    let row=0;
    while(layers[row+1][0]<r)row++;
    let gap=1;
    for(let h=Math.max(0,row-1);h<=row+1;h++)for(let j=-1;j<=1;j++){
       const l=slot+h*K+((k+j+K)%K),m=slot+h*K+((k+j+1+K)%K);
       a.fromBufferAttribute(position,l);
       b.fromBufferAttribute(position,m);c.fromBufferAttribute(position,m+K);
       gap=Math.min(gap,p.distanceTo(tri.closestPointToPoint(p,q)));
       b.fromBufferAttribute(position,l+K);
       gap=Math.min(gap,p.distanceTo(tri.closestPointToPoint(p,q)));
    }
    offset=Math.max(gap,offset);
    if(gap>.000002){bad++;if(bad<5)console.log('outlier',i,gap)}
    if(normal.dot(mesh.userData.sheet.axis)<.0||!Number.isFinite(gap))uncertain++;
    if(d(p)<.012)nearRock++;
    const depth=p.distanceTo(foot);
    if(depth<.336*radius||depth>.508*radius)detached++;
    else seated++;
 }
 for(const site of probes){
    const pos=site.clone().addScaledVector(mesh.userData.sheet.axis,.006);
    ray.set(pos,z.subVectors(site,pos).normalize());
    probesHit.push(round(contact(ray,2)));
 }
 console.log({site,n:end-start,nearRock,seated,bad,offsetMicrons:offset*1.e6,min:min*1000,max:max*1000,probesHit});
 failures+=bad;
}
console.log({n,failures,detached,uncertain,phone:w.mobile});
assert.equal(failures,0);
assert.equal(detached,0);
assert.equal(uncertain,0);
for(const {m} of levels){
  for(const x of m.geometry.attributes.position.array)assert(Number.isFinite(x));
}
