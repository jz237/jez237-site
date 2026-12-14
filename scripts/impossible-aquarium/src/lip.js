// Round just the ledge seen in the sea slug close-up. The rest of
// the archive keeps its ordinary triangle budget. The uncut perimeter
// joins the old surface exactly, even in the small-screen geometry.
import * as T from 'three';
import {v,smooth} from './base.js';

export function lip(raw){
 const a=raw.attributes,hi=!!raw.nearIndex;
 const ix=(raw.nearIndex||raw.index).array,n=a.position.count;
 const join=[],faces=[],outside=new Uint32Array(ix.length);
 const active=new Uint8Array(n),verts=new Map();
 const temp=v(),normal=v();
 function reach(p){
    return ((p.x+.166)/.123)**2+((p.y+1.174)/.112)**2+((p.z+.453)/.169)**2;
 }
 // The first pass selects a few hundred faces. Follow-up passes
 // work just in that connected patch.
 for(let i=0;i<n;i++){
    const x=a.position.getX(i);
    if(x<-.296||x>-.037)continue;
    temp.fromBufferAttribute(a.position,i);
    if(hi)temp.add(normal.fromBufferAttribute(a.rounded,i));
    active[i]=+(reach(temp)<1.);
 }
 function node(index){
    if(verts.has(index))return verts.get(index);
    const p=v().fromBufferAttribute(a.position,index);
    const q=p.clone();
    if(hi)q.add(v().fromBufferAttribute(a.rounded,index));
    const old=v().fromBufferAttribute(hi?a.refined:a.normal,index).normalize();
    const item={i:index,p,q,old,touched:active[index]};
    verts.set(index,item);return item;
 }
 let used=0;
 for(let j=0;j<ix.length;j+=3){
    // A small two-sided flake in the original limestone meets the
    // rest of the reef at one vertex. Subdivision would give its two
    // centre triangles identical corners and four faces at each edge.
    // Keep both original faces, identified by the valence-two tip.
    if(hi&&j%12===0){
       const input=raw.farIndex.array,k=j/4,degree=raw.valence;
       if(degree[input[k]]===2||degree[input[k+1]]===2||degree[input[k+2]]===2){
          outside[used++]=input[k];outside[used++]=input[k+1];outside[used++]=input[k+2];
          j+=9;continue;
       }
    }
    const x=ix[j],y=ix[j+1],z=ix[j+2];
    if(active[x]||active[y]||active[z])faces.push([node(x),node(y),node(z)]);
    else{outside[used++]=x;outside[used++]=y;outside[used++]=z}
 }
 let next=n;
 const add=v(),e=v(),f=v(),shift=v();
 function split(input,level){
    const out=[],edges=new Map(),base=next;
    function start(a){
       a.total=v();a.min=1;a.valence=0;
    }
    for(const q of verts.values())start(q);
    function inject(a,b,c,cap){
       if(a.touched){
          a.total.add(add.subVectors(b.q,a.q));
          a.valence++;
          a.min=Math.min(a.min,cap);
       }
       if(!a.touched&&!b.touched)return null;
       const key=a.i<b.i?base*a.i+b.i:base*b.i+a.i;
       let m=edges.get(key);
       if(!m){
          m={i:next++,p:a.p.clone().lerp(b.p,.5),q:a.q.clone().lerp(b.q,.5),
             old:a.old.clone().lerp(b.old,.5).normalize(),touched:1};
          if(reach(m.q)>1.)m.touched=0;
          join.push(a.i,b.i);
          edges.set(key,m);verts.set(m.i,m);
          start(m);
       }
       m.total.add(add.subVectors(c.q,m.q));m.valence++;
       m.min=Math.min(m.min,cap);
       return m;
    }
    // One corner may be inside our boundary when the others are
    // outside. Leave the opposite edge intact in that case.
    function corner(a,b,c,u,w){
       out.push([a,u,w]);
       if(b.q.distanceToSquared(w.q)<c.q.distanceToSquared(u.q))out.push([u,b,w],[b,c,w]);
       else out.push([u,b,c],[w,u,c]);
    }
    for(const [a,b,c] of input){
       e.subVectors(a.q,c.q);f.subVectors(b.q,c.q);
       const span=Math.sqrt(Math.max(e.lengthSq(),f.lengthSq(),a.q.distanceToSquared(b.q)));
       const cap=.197*normal.crossVectors(e,f).length()/Math.max(.00001,span);
       const u=inject(a,b,c,cap),v=inject(b,c,a,cap),w=inject(c,a,b,cap);
       if(u&&v&&w)out.push([a,u,w],[u,b,v],[v,c,w],[u,v,w]);
       else if(u&&w)corner(a,b,c,u,w);
       else if(v&&u)corner(b,c,a,v,u);
       else if(w&&v)corner(c,a,b,w,v);
       else out.push([a,b,c]);
    }
    for(const r of verts.values()){
       const fresh=r.i>=base;
       if(fresh&&r.valence!==2)throw Error('Open limestone edge');
       if(!r.touched||!r.valence)continue;
       const weight=1.-smooth(.27,1.,reach(r.q));
       shift.copy(r.total).multiplyScalar(fresh?.122:.342/r.valence);
       const x=r.q.x*1000,y=r.q.y*1000,z=r.q.z*1000;
       const pit=Math.cos(.661*x+.817*y)*Math.cos(.409*z-.37*x);
       shift.addScaledVector(r.old,.000493*pit/(level+1));
       shift.clampLength(0,Math.min(.00387/(level+1),r.min)).multiplyScalar(weight);
       r.q.add(shift);
    }
    return out;
 }
 let surface=faces;
 for(let level=0;level<(hi?2:3);level++)surface=split(surface,level);
 const index=new Uint32Array(used+surface.length*3);
 index.set(outside.subarray(0,used));
 for(const r of verts.values())r.total.setScalar(0);
 for(const [a,b,c] of surface){
    index[used++]=a.i;index[used++]=b.i;index[used++]=c.i;
    normal.crossVectors(e.subVectors(b.q,a.q),f.subVectors(c.q,a.q));
    normal.multiplyScalar(1/Math.sqrt(Math.max(1e-11,normal.length())));
    a.total.add(normal);b.total.add(normal);c.total.add(normal);
 }
 const g=new T.BufferGeometry();
 for(const name of ['position','normal','occ',...(hi?['rounded','refined']:[])]){
    const data=a[name],copy=new data.array.constructor(next*data.itemSize);
    copy.set(data.array);
    g.setAttribute(name,new T.BufferAttribute(copy,data.itemSize,data.normalized));
 }
 const {position,rounded,refined,occ}=g.attributes;
 for(const r of verts.values()){
    const j=r.i;
    if(!r.touched&&j<n)continue;
    const N=r.total.normalize().lerp(r.old,.229).normalize();
    if(j>=n){
       const k=(j-n)*2;
       occ.array[j]=(occ.array[join[k]]+occ.array[join[k+1]]+1)>>1;
    }
    if(hi){
       r.p.toArray(position.array,3*j);
       if(j>=n)r.old.toArray(g.attributes.normal.array,3*j);
       temp.subVectors(r.q,r.p).toArray(rounded.array,3*j);
       N.multiplyScalar(127).round().toArray(refined.array,3*j);
    }else{
       r.q.toArray(position.array,3*j);
       N.toArray(g.attributes.normal.array,3*j);
    }
 }
 const local=new T.BufferAttribute(index,1);
 if(hi){
    g.farIndex=raw.farIndex;g.nearIndex=local;g.seams=raw.nearIndex;
    g.setIndex(g.farIndex);
 }else g.setIndex(local);
 g.edges=Uint32Array.from(join);
 g.computeBoundingSphere();g.boundingSphere.radius+=.013;
 return g;
}
