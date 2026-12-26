// Interpolate one pressed panel, never the gap to the next panel. Limit
// each component at an extremum: a smooth crown but no undercut at the lip.
const slope=(a,b)=>a*b<=0?0:2*a*b/(a+b);
function temper(points,samples,wrap=false){
 const out=[];
 const count=points.length;
 for(let i=0;i<count;i++){
  const a=points[!i&&wrap?count-1:Math.max(0,i-1)],b=points[i];
  const c=points[wrap?(i+1)%count:i+1],d=points[wrap?(i+2)%count:Math.min(count-1,i+2)];
  out.push(b);
  if(!c)break;
  for(let j=1;j<samples;j++){
   const t=j/samples,Q=t*t*(3-2*t);
   out.push(b.map((v,k)=>{
    const h=c[k]-v;
    const left=i===0&&!wrap?h:slope(v-a[k],h);
    const right=i===count-2&&!wrap?h:slope(h,d[k]-c[k]);
    return v+Q*h+t*(1-t)*((1-t)*left-t*right)
   }))
  }
 }
 return out
}
export function struck(b,rows,c,g,wrap,coarse,along=2,across=2){
 const m=rows[0].length,n=rows.length;
 const span=rows.map(r=>temper(r.map(([x,y,z,l=1])=>[x,y,z,l]),across,wrap));
 const rails=span[0].map((item,i)=>temper(span.map(r=>r[i]),along));
 const loft=rails[0].map((item,j)=>rails.map(r=>r[j]));
 const low=coarse.map((path,i)=>path.map(j=>j*(i===0?across:along)));
 const step=(n,f)=>Array.from({length:n},(_,i)=>i*f);
 b.surface(loft,c,g,wrap,3,[...low,step(m,across),step(n,along)]);
 return loft
}
export function tubing(points){return temper(points,2)}
