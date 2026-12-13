// For each arm, compute the distance to other arms and to remote parts
// of the same arm, ignoring adjacent material in the same bend.
const rate=Number(process.env.RATE||30);
const first=120,last=244;
const step=Number(process.env.STRIDE||3);
const length=arms[0].path.length,dist=new Float32Array(length);
w.U.time.value=156+first;o.setWatch(first);
let nearest=1,within=1,between=[],loop=[],count=0,contacts=0;
for(let j=0;j<=(last-first)*rate;j++){
 const t=first+j/rate;
 w.U.time.value=t+156;
 o.update(t+156,1/rate,false,true);
 for(let i=0;i<8;i++){
  const a=arms[i];
  for(let k=1;k<length;k++)dist[k]=dist[k-1]+a.path[k].distanceTo(a.path[k-1]);
  for(let h=0;h<=i;h++){
    const b=arms[h],self=i===h;
    for(let k=0;k<length;k+=step){
      const p=a.path[k],r0=a.rad[k];
      const start=self?k+5:Math.max(0,Math.ceil(.46*(length-1))-k);
      for(let l=start;l<length;l+=step){
        const q=b.path[l],R=r0+b.rad[l];
        if(self&&dist[l]-dist[k]<1.79*R)continue;
        count++;
        if(Math.abs(p.x-q.x)>R+.016||Math.abs(p.y-q.y)>R+.016||Math.abs(p.z-q.z)>R+.016)continue;
        const gap=p.distanceTo(q)-R;
        if(gap<0)contacts++;
        if(self&&gap<within){within=gap;loop=[i,k,l,Math.round(t*100)/100,pt(p),pt(q)]}
        if(!self&&gap<nearest){nearest=gap;between=[i,h,k,l,Math.round(t*100)/100,pt(p),pt(q)]}
      }
    }
  }
 }
}
console.log(JSON.stringify({rate,step,frames:(last-first)*rate+1,count,contacts,nearest,between,within,loop}));
if(within<-.0003||nearest<-.0003)throw Error('Check the octopus arm curves');
