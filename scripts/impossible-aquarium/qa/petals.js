let j=0;
for(const mesh of w.plants.list){
 if(mesh.name.indexOf('Anemone')!==0)continue;
 const {life:l,position:p}=mesh.geometry.attributes;
 let avg=0,cnt=0,n=0,lo=10,hi=0,ld=10,deep=0;
 for(let i=0;i<p.count;i++){
   if(l.getX(i)===3&&l.getY(i)<.741)continue;
   const q=new T.Vector3().fromBufferAttribute(p,i);let x=d(q);
   if(l.getX(i)===13){
     if(l.getY(i)>.31&&l.getY(i)<.79)ld=Math.min(ld,x);
     continue;
   }
   lo=Math.min(lo,x);hi=Math.max(hi,x);n++;
   if(x<.016)cnt++;
   if(x<-.01)deep++;
   avg+=x;
 }
 const items=w.plants.items.filter(i=>i.type==='flower');
 const m=items[j];
 console.log(w.plants.items.indexOf(m),pt(m.p),'n',pt(m.dir),'S',round(m.size),'head',round(lo),round(avg/n),round(hi),'disc',round(ld),'buried',round(deep/n),'tight',round(cnt/n));
 j++;
}
