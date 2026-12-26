import {lerp} from './world.js'
const I=Math.round
export function sheet(w,h){const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{alpha:true,willReadFrequently:true})}
export function rect(c,x,y,w,h,col){
  if(col!==c.fillStyle)c.fillStyle=col
  c.fillRect(I(x),I(y),I(w),I(h))
}
export function circle(c,x,y,r,col){
  r=Math.round(r)
  for(let dy=-r;dy<=r;dy++){
    const w=I(Math.sqrt(r*r-dy*dy))
    rect(c,x-w,y+dy,2*w+1,1,col)
  }
}
export function line(c,x0,y0,x1,y1,col,w=1){
  const n=I(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1
  for(let i=0;i<=n;i++)rect(c,lerp(x0,x1,i/n),lerp(y0,y1,i/n),w,w,col)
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
