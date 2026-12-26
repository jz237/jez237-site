// Records inputs, never changes play-state. Used by the physics and real-browser tests.
export function runPlayer(hunt=false,modern=false){
 let wentLeft=false
 return function route(s) {
 const h=s.hero, x=h.x,p=h.feet,a=s.past
 let axis=1, held=false, jump=false, era=null
 if(s.phase==='start')return {axis}
 if(s.phase==='return')return {axis:hunt&&s.t>4&&s.t<6?-1:0,held:hunt&&s.t>3.1&&s.t<5.8}
 if(s.phase==='reveal'||s.phase==='end')return {axis:0}
 if(s.phase==='home')return {axis:-1,jump:x<7.054&&p===0}
 if(hunt&&!(s.stars&1)&&x<=1.1){
   wentLeft=true;return {axis:-1,jump:p===0&&x<-.1}
 }
 if(hunt&&wentLeft&&p===-1&&x>0&&x<3)return {axis:0}
 if(x>3.2)wentLeft=false
 if(p>=0){
  if(modern){
    if(p===1&&x>14.5&&a!==0)era=0
    if(p===21&&x>38&&a!==1)era=1
    if(p===4&&x>89.7&&a!==2)era=2
    if(p===7&&x>119.5&&a!==2)era=2
    if(p===25&&x>170&&a!==3&&!s.wheel)era=3
  }
  if(p===0&&x>=2.8&&x<5)jump=true
  if((p===0||p===18)&&x>8.9)jump=true
  if(p===1&&x>20.2)jump=true
  if(p===21&&x>40.63)jump=true
  if(hunt&&p===2&&!(s.stars&2)){jump=true;axis=0}
  if(p===2&&x>50.9||p===19&&x>50.12)jump=true
  if(p===3&&x>64.2)jump=true
  if(p===22&&x>72.84)jump=true
  if(p===23&&x>86.2)jump=true
  if(p===4&&x>94){jump=true;held=true}
  if(p===5&&x>106.35)jump=true
  if(p===6&&x>113.25)jump=true
  if(hunt&&p===6&&!(s.stars&4))return {axis:x>112.96?-1:x<112.1?1:0}
  if(p===7&&x>122.84){jump=true;held=true}
  if(p===24&&x>146)jump=true
  if(p===8&&x>155.34)jump=true
  if(hunt&&p===9&&!(s.stars&8)){
    if(a!==0)era=0
    if(x>161.58)jump=true
  }
  if(hunt&&p===20&&!s.auto)era=-1
  if(p===9&&x>166.1||p===20&&x>163.51)jump=true
  if(p===25&&x>173.45&&!s.wheel){jump=true;axis=0}
  if(p===25&&s.wheel&&x>178.14)jump=true
  if(p===26&&x>189.1)jump=true
  if(p===10&&x>197.6)jump=true
  if(p===11&&x>207&&a!==0)era=0
  if(p===11&&x>212.6)jump=true
  if(p===12&&a!==1)era=1
  if(p===12&&x>228.6)jump=true
  if(p===13&&x>238.42)jump=true
  if(p===14&&a!==2)era=2
  if(p===14&&x>249.05){jump=true;held=true}
  if(p===15&&x>270.5)jump=true
  if(p===16&&a!==3&&!(s.gates&8))era=3
  if(p===16&&x>276.99&&!(s.gates&8)){axis=x>278.45?-1:0;jump=x<278.51}
 }else{
  if(h.carry===2&&(x>92&&x<104.2||x>122&&x<133||x>247&&x<263.05))held=true
  if(hunt&&h.carry===2&&x>111.45&&x<112.6&&h.vy<0&&!(s.stars&4))axis=0
  if(hunt&&h.carry===2&&x>254.24&&x<256.1&&!(s.stars&16))axis=0
  if(h.carry===1&&((x>228&&x<232)||(x>40&&x<45))&&h.jumps===1&&h.vy<.5)jump=true
  if(hunt&&h.carry===1&&x>46&&x<50.91){
    axis=x>48.46?0:1
    if(h.jumps===1&&h.vy<.48&&h.y>5.62)jump=true
  }
  if(hunt&&x>162.24&&x<163.9&&h.carry===0)axis=0
  if(h.carry===3&&(x>276&&x<281&&!(s.gates&8)||x>173&&x<177&&!s.wheel)){axis=x>278.6?-1:0;if(h.vy<.2&&!h.dive)jump=true}
 }
 return {jump,held,axis,era}
 }
}
