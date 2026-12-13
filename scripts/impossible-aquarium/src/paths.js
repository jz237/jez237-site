// A small, baked map of the connected water between the sphere, corals,
// sand and limestone. The graph is consulted only between visits. Its node
// costs prefer open lanes, but still allow the pocket below the reef.
import {inwardBound} from './surface.js';
import {v,clamp} from './base.js';
import packed from './data/lanes.gz';

export async function passages(){
 const bytes=Uint8Array.from(atob(packed),x=>x.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const data=new Uint8Array(await new Response(stream).arrayBuffer());
 const N=data[0],field=data.subarray(1),M=N*N,step=12/N,mid=(N-1)*.5;
 const cells=field.map(x=>x&7),toward=[0,1,-1,N,-N,M,-M];
 const outward=i=>i+toward[field[i]>>3];
 const point=(i,out=v())=>out.set((i%N-mid)*step,(Math.floor(i/N)%N-mid)*step,(Math.floor(i/M)-mid)*step);
 const axis=x=>Math.round(x/step+mid);
 const id=p=>axis(p.x)+axis(p.y)*N+axis(p.z)*M;
 // A free grid cell can overlap the edge of a trough. Check the actual
 // point before using it as a start, end, or control for a rounded turn.
 const room=p=>{
   const square=p.lengthSq();
   if(square>31.1){
     const len=Math.sqrt(square);
     if(len>5.93-inwardBound(p.y/len))return 0;
   }
   return cells[id(p)];
 };
 const probe=v(),query=v();
 function clear(p,q,pad=1){
   const count=Math.max(1,Math.ceil(p.distanceTo(q)/.048));
   for(let i=0;i<=count;i++)if(room(probe.lerpVectors(p,q,i/count))<pad)return false;
   return true;
 }
 function near(target,k=1){
   if(room(target)>=k)return target.clone();
   const origin=target.lengthSq()>33.56?target.clone().setLength(5.79):target;
   if(room(origin)>=k)return origin.clone();
   const a=axis(origin.x),b=axis(origin.y),c=axis(origin.z);
   let cost=1e6,best=-1;
   for(let r=0;r<24;r++){
     for(let z=c-r;z<=c+r;z++)for(let y=b-r;y<=b+r;y++)for(let x=a-r;x<=a+r;x++){
       if(x<0||y<0||z<0||x>=N||y>=N||z>=N)continue;
       if(Math.max(Math.abs(x-a),Math.abs(y-b),Math.abs(z-c))<r)continue;
       let index=x+N*y+M*z;
       if(cells[index]<k)continue;
       const dist=point(index,query).distanceToSquared(origin);
       if(dist<cost){cost=dist;best=index}
     }
     if(best>=0&&Math.sqrt(cost)<step*(r+.36))break;
   }
   if(best<0)return k>1?near(origin):null;
   return point(best);
 }
 const edges=[];
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
   if(!x&&!y&&!z)continue;
   edges.push([x+N*y+M*z,Math.hypot(x,y,z)]);
 }
 // Reuse one heap and the same cost and parent arrays for all subsequent
 // approaches. No new routes accumulate while the gallery is left open.
 let distance,parent,closed;
 const heap=[],values=[];
 function push(node,score){
   let i=heap.length;
   while(i>0){
     let j=(i-1)>>1;
     if(values[j]<=score)break;
     heap[i]=heap[j];values[i]=values[j];i=j;
   }
   heap[i]=node;values[i]=score;
 }
 function pop(){
   const first=heap[0],node=heap.pop(),value=values.pop();
   const n=heap.length;
   if(n===0)return first;
   let j=0;
   while(true){
     let c=j*2+1;if(c>=n)break;
     if(c+1<n&&values[c+1]<values[c])c++;
     if(values[c]>=value)break;
     heap[j]=heap[c];values[j]=values[c];j=c;
   }
   heap[j]=node;values[j]=value;
   return first;
 }
 const metrics={searches:0,visited:0,longest:0,detours:0};
 function fallback(root,last){
   // A search inside two different cavities can visit much of the graph.
   // Walk the baked parent chains until they meet, then remove redundant
   // turns with the same line-of-sight test used by the direct solver.
   metrics.detours++;
   let start=root;
   const path=new Set([root]);
   while(field[start]>>3){start=outward(start);path.add(start)}
   const trail=[last];
   while(!path.has(last)){last=outward(last);trail.push(last)}
   for(let i=trail.length-1;i>0;i--)parent[trail[i-1]]=trail[i];
   for(let i=root;i!==last;i=outward(i))parent[outward(i)]=i;
 }
 function trace(p,q){
   const a=near(p),b=near(q);
   if(!a||!b)return null;
   if(clear(a,b))return [a,b];
   if(!distance){
     distance=new Float32Array(N*M);parent=new Int32Array(N*M);closed=new Uint8Array(N*M);
   }
   const start=performance.now();
   const root=id(a),last=id(b),end=point(last);
   distance.fill(Infinity);closed.fill(0);distance[root]=0;
   heap.length=values.length=0;push(root,0);
   let chosen=0,visits=0;
   while(heap.length){
     const i=pop();if(closed[i])continue;
     closed[i]=1;
     if(visits>=1540){fallback(root,last);chosen=last;break}
     if(i===last||((++visits&15)===0&&clear(point(i,query),b))){chosen=i;break}
     for(let j=0;j<edges.length;j++){
       const next=i+edges[j][0];
       if(!cells[next]||closed[next])continue;
       const trial=distance[i]+edges[j][1]*(1+.159*(5-cells[next]));
       if(trial>=distance[next]-.0001)continue;
       parent[next]=i;distance[next]=trial;
       const h=point(next,query).distanceTo(end);
       push(next,trial+1.57*h/step);
     }
   }
   if(!chosen)return null;
   const chain=[b];
   if(chosen===last)chosen=parent[last];
   for(let i=chosen;i!==root;i=parent[i])chain.push(point(i));
   chain.push(a);chain.reverse();
   const path=[a];
   for(let i=0;i<chain.length-1;){
     let j=chain.length-1;
     while(j>i+1&&!clear(chain[i],chain[j]))j--;
     path.push(chain[j]);i=j;
   }
   metrics.searches++;metrics.visited=Math.max(metrics.visited,visits);metrics.longest=Math.max(metrics.longest,performance.now()-start);
   return path;
 }
 // Round each turn with a quadratic arc, backing off its radius if it
 // would cut the inside corner of a rock. Parameterise by distance.
 function curve(path){
   if(!path?.length)return null;
   let line=[path[0]];
   for(let i=1;i<path.length-1;i++){
     const a=path[i-1],b=path[i],c=path[i+1];
     let reach=Math.min(.679,.44*a.distanceTo(b),.44*c.distanceTo(b));
     let section=[];
     while(reach>.024){
       const start=b.clone().lerp(a,reach/a.distanceTo(b)),end=b.clone().lerp(c,reach/c.distanceTo(b));
       section=[start];
       const n=Math.max(5,Math.ceil(2*reach/.036));
       for(let j=1;j<=n;j++){
         const u=j/n;
         const p=start.clone().lerp(b,u).lerp(query.lerpVectors(b,end,u),u);
         if(!room(p)){section=[];break}
         section.push(p);
       }
       if(section.length)break;
       reach*=.63;
     }
     if(section.length)line.push(...section);else line.push(b);
   }
   line.push(path.at(-1));
   const registry=[0];let length=0;
   for(let i=1;i<line.length;i++){
     length+=line[i-1].distanceTo(line[i]);registry[i]=length;
   }
   function at(s,target=v()){
     let k=1;
     while(k<line.length-1&&registry[k]<s)k++;
     return target.lerpVectors(line[k-1],line[k],clamp((s-registry[k-1])/Math.max(.00001,registry[k]-registry[k-1]),0,1));
   }
   let time=null,effort=length,duration=Math.max(3.4,1.7+length/.392);
   function retime(pace){
     const n=pace.length-1,step=length/n;
     // Extend each hesitation a short way on both sides of the bend.
     const k=Math.exp(-step/.153);
     for(let i=2;i<=n;i++)pace[i]=Math.max(pace[i],1+(pace[i-1]-1)*k);
     for(let i=n-1;i>=1;i--)pace[i]=Math.max(pace[i],1+(pace[i+1]-1)*k);
     time=new Float32Array(n+1);
     for(let i=1;i<=n;i++)time[i]=time[i-1]+pace[i]*step;
     effort=time[n];duration=Math.max(3.4,1.7+effort/.392);
   }
   const ease=t=>t<0?0:t<1.7?t*t/3.4:t-.85;
   function metres(t){
     const x=effort*(t<duration*.5?ease(t)/(duration-1.7):1-ease(duration-t)/(duration-1.7));
     if(!time)return x;
     let l=0,h=time.length-1;
     while(h>l+1){const m=(h+l)>>1;if(time[m]<x)l=m;else h=m}
     return length*(l+(x-time[l])/(time[h]-time[l]))/(time.length-1);
   }
   return {at,line,length,get duration(){return duration},metres,retime,first:line[0],last:line.at(-1)};
 }
 return {trace,curve,room,near,clear,metrics,path:(a,b)=>curve(trace(a,b))};
}
