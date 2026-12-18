// A fixed set of close inspection sites. Keep camera and target clear
// of plants so lighting and lichen at several scales are easy to compare.
const shots={};
for(const [name,at,dir,dist] of [
 ['sill',[-2.82,-.6,1],[-.25,.42,1],.272],
 ['ledge',[-3.04,1.,-.67],[-.53,.85,.32],.22],
 ['buttress',[-1.95,-.88,.37],[0,.418,1],.166],
 ['shadow',[-1.011,-2.51,.67],[.43,0,1],.4],
 ['vent',[-3.22,-.371,-1.71],[-.55,.36,-1],.107],
 ['spur',[1.75,-1.03,.78],[-.44,1,.11],.19],
 ['scrub',[1.62,-2.39,-1.2],[-.64,.61,-.21],.345],
 ['ledge2',[2.457,-1.201,-.424],[.14,.71,-.81],.098],
 ['channel',[1.15,-2.86,.45],[-.88,.33,.21],.214],
 ['crest',[-2.24,.279,.194],[-.713,.849,-.239],.346],
 ['arch',[-2.14,-1.87,-.04],[0,-1,0],.24],
 ['rear',[-2.22,-2.047,-.89],[-.45,.34,-.86],.175],
]){
 const a=v(...at),axis=v(...dir).normalize();
 let top=null,score=-10;
 for(let i=0;i<r.ao.length;i+=2){
   const p=v().fromArray(r.pos,3*i),n=v().fromArray(r.normals,3*i);
   if(p.distanceTo(a)>1.06||axis.dot(n)<.431||p.y<-3.785)continue;
   const e=p.clone().addScaledVector(axis,dist);
   const space=d(e);
   if(space<dist*.43)continue;
   const q=-p.distanceTo(a)+n.dot(axis)*.31+space*.64+r.ao[i]/255*.27;
   if(q<=score)continue;
   const visible=w.plants.items.every(t=>e.distanceTo(t.center)>t.r*1.14+.012&&p.distanceTo(t.center)>t.r*.96);
   if(!visible)continue;
   score=q;top=[pt(e),pt(p),44,157.2,0];
 }
 if(top)shots[name]=top;
}
console.log(JSON.stringify(shots));
