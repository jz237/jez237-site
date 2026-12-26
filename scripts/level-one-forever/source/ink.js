import {lerp} from './world.js'
const I=Math.round
export function sheet(w,h){const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{alpha:true,willReadFrequently:true})}
export function rect(c,x,y,w,h,col){
  c.fillStyle=col
  c.fillRect(I(x),I(y),I(w),I(h))
}
export function circle(c,x,y,r,col){
  c.fillStyle=col
  r=Math.round(r)
  for(let dy=-r;dy<=r;dy++){
    const w=I(Math.sqrt(r*r-dy*dy))
    c.fillRect(I(x-w),I(y+dy),2*w+1,1)
  }
}
export function line(c,x0,y0,x1,y1,col,w=1,frame){
  const n=I(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1
  const size=I(w)
  if(frame&&(I(Math.max(x0,x1))+size<=frame.left||I(Math.min(x0,x1))>=frame.right||
    I(Math.max(y0,y1))+size<=frame.top||I(Math.min(y0,y1))>=frame.bottom))return
  c.fillStyle=col
  // Use a single rectangle for each continuous run of identical ink.
  // Translucent spokes must retain their repeated overlaps.
  if(n<=3||c.globalAlpha!==1){
    for(let i=0;i<=n;i++){
      const x=I(lerp(x0,x1,i/n)),y=I(lerp(y0,y1,i/n))
      if(!frame||x+size>frame.left&&y+size>frame.top&&x<frame.right&&y<frame.bottom)c.fillRect(x,y,size,size)
    }
    return
  }
  const vertical=Math.abs(y1-y0)>Math.abs(x1-x0)
  const a=vertical?x0:y0,b=vertical?x1:y1,u=vertical?y0:x0,v=vertical?y1:x1
  const step=u>v?-1:1
  let fixed=I(a),from=I(u),to=from
  for(let i=1;i<=n;i++){
    const p=I(lerp(a,b,i/n)),q=I(lerp(u,v,i/n))
    if(p===fixed&&q===to+step){to=q;continue}
    if(vertical)c.fillRect(fixed,Math.min(from,to),size,Math.abs(to-from)+size)
    else c.fillRect(Math.min(from,to),fixed,Math.abs(to-from)+size,size)
    fixed=p;from=to=q
  }
  if(vertical)c.fillRect(fixed,Math.min(from,to),size,Math.abs(to-from)+size)
  else c.fillRect(Math.min(from,to),fixed,Math.abs(to-from)+size,size)
}
export function poly(c,points,col){
  c.fillStyle=col;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(I(points[i]),I(points[i+1]))
  c.closePath();c.fill()
}
export function star(c,x,y,s,a,b='#fff'){
  s=Math.max(2,I(s))
  for(let i=-s;i<=s;i++){
    const w=Math.round(s*Math.pow(1-Math.abs(i/s),2))
    rect(c,x-w,y+i,w*2+1,1,a)
    if(w>=1)rect(c,x-w+1,y+i,w*2-1,1,b)
  }
}
