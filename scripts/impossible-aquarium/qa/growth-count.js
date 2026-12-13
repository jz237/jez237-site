const sums={},peak=[],instances={};
for(const item of w.plants.items){
  if(!sums[item.type])sums[item.type]={total:0,size:0};
  sums[item.type].total++;sums[item.type].size+=item.size;
}
const verts=Array(18).fill(0);
let detail=0,far=0;
for(const bat of w.plants.list){
 const g=bat.geometry,b=g.attributes.life;
 for(let j=0;j<b.count;j++)verts[Math.round(b.getX(j))]++;
 const near=g.nearIndex.count/3,away=g.farIndex.count/3;
 const tips=bat.userData.buds;
 if(tips)instances[tips.name]=(instances[tips.name]||0)+tips.count;
 peak.push([bat.name,near,away]);
 detail+=near;far+=away;
}
console.log({sums,verts,instances,detail,far,large:peak.sort((a,b)=>b[1]-a[1]).slice(0,6)});
console.log(w.plants.sites.slice(0,41).map((p,i)=>i+' '+p.join(' ')).join('\n'));
