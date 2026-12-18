// Sample a complete watch, reveal and retreat with the current 3D meshes.
const start=performance.now(),old=[],dq=v(),path=[];
for(let k=0;k<8;k++)path.push({tip:0,joint:0,penetrate:0,roll:0,contact:0});
let closestHead=1;
const marks=[];
const n=Number(process.env.RATE??60),first=120,last=244;
w.U.time.value=156+first;
o.setWatch(first);
const position=o.head.geometry.attributes.position;
for(let j=0;j<=(last-first)*n;j++){
 const e=first+j/n;
 w.U.time.value=156+e;
 o.update(156+e,1/n,false,true);
 o.animal.updateMatrix();
 if(j%Math.ceil(n/2)===0){
  let A=1;
  for(let i=0;i<position.count;i+=11)A=Math.min(A,g(dq.fromBufferAttribute(position,i).applyMatrix4(o.animal.matrix)));
  closestHead=Math.min(closestHead,A);
 }
 if(j%(10*n)===0)marks.push([e,+o.opened.toFixed(2),+o.hue.toFixed(2)]);
 for(let i=0;i<8;i++){
  const a=arms[i],samples=a.path.length,q=path[i];
  if(!old[i])old[i]={p:a.path.map(p=>p.clone()),v:a.ventral.map(p=>p.clone()),r:[],count:0};
  const prev=old[i];
  let gripped=false;
  for(let k=0;k<samples;k++){
   const p=a.path[k];
   let gap=g(p)-a.rad[k];
   if(gap<.006)gripped=true;
   q.penetrate=Math.min(q.penetrate,gap);
   if(j>0){
     const r=prev.p[k].distanceTo(p);
     if(r>q.joint){q.joint=r;q.jframe=[e,k]}
     if(k===samples-1&&r>q.tip){q.tip=r;q.tframe=e}
     let c=prev.v[k].dot(a.ventral[k]);
     if(c<1-q.roll){q.roll=1-c;q.rframe=[e,k]}
   }
   prev.p[k].copy(p);prev.v[k].copy(a.ventral[k]);
  }
  if(gripped)q.contact++;
 }
}
console.log(JSON.stringify({frames:(last-first)*n+1,ms:performance.now()-start,closestHead,path:path.map(p=>[Math.round(p.joint*1e5)/100,Math.round(p.penetrate*1e5)/100,Math.round(Math.acos(Math.max(-1,1-p.roll))*573)/10,p.contact]),marks}));
for(const p of path){
 if(p.penetrate<-.0008||p.joint*n>.36||Math.acos(Math.max(-1,1-p.roll))*n>10||!p.contact)
   throw Error('Check the motion of arm '+path.indexOf(p)+' '+JSON.stringify(p));
}
if(closestHead<.002)throw Error('Check clearance above the den');
