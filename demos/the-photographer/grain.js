export const $=s=>document.querySelector(s), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function random(seed=46){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export function surface(w,h=w,options){
 const c=document.createElement('canvas'); c.width=w;c.height=h;return c.getContext('2d',options);
}
export function line(g,color,x,y,u,v,width=1){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
export function paperPath(g,pts,seed,scale=1){
 const rnd=random(seed);
 g.beginPath();g.moveTo(...pts[0]);
 for(let i=0;i<pts.length;i++){
  const [x,y]=pts[i],[u,v]=pts[(i+1)%pts.length];
  const steps=Math.ceil(Math.hypot(x-u,y-v)/2);
  for(let j=0;j<steps;j++){
   const k=j/steps;
   const jitter=(i<2?1.4:3.2)*scale;
   g.lineTo(x+(u-x)*k+(rnd()-.5)*jitter,y+(v-y)*k+(rnd()-.5)*jitter);
  }
 }
 g.closePath();
}
export async function plate(name){
 const im=new Image();im.src='plates/'+name+'.jpg';await im.decode();return im
}
