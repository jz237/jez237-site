// Save the relaxed pose at a grid of exposure settings for the offline fit.
// This samples the artist's unadjusted holds, so rerunning it is deterministic.
const samples=24,armSamples=[];
for(let i=0;i<=samples;i++){
 const k=i/samples;
 const pos=v(-.063+.045*k,-.124-.041*k,-.113+.235*k);
 o.arms.rest(pos,k);
 armSamples.push(arms.map(a=>({
   joints:a.path.map(x=>x.toArray()),radii:[...a.rad]
 })));
}
console.log(JSON.stringify(armSamples));
