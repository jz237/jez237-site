import {T,seed,TAU,PI,sin,cos,canvasMap,clamp} from './core.js'
// Red: branching vascular tree. Green: collagen strands. Blue: dark pigment & follicles.
export function tissueMap(){
 const random=seed(6707)
 return canvasMap(2048,1024,(c,w,h)=>{
 c.fillStyle='#000000';c.fillRect(0,0,w,h)
 c.globalCompositeOperation='lighter'
 function branch(x,y,a,len,d,thick){
 let seg=8+Math.ceil(len/26)
 c.beginPath();c.moveTo(x,y);let child=[]
 for(let j=0;j<seg;j++){
  a+=(random()-.5)*.57;x+=len/seg*cos(a);y+=len/seg*sin(a);c.lineTo(x,y)
  if(d&&random()<.29)child.push([x,y,a+(random()>.5?1:-1)*(.39+.8*random()),len*(.14+.33*random()),d-1,thick*.59])
 }
 c.lineWidth=thick*3;c.strokeStyle='rgba(220,0,0,.13)';c.stroke();c.lineWidth=thick;c.strokeStyle='rgba(240,0,0,.58)';c.stroke()
 for(let args of child)branch(...args)
 }
 for(let j=0;j<46;j++)branch(random()*w,random()*h,random()*TAU,120+random()*215,3,.6+random()*3)
 for(let j=0;j<7900;j++){
 let x=w*random(),y=h*random(),l=14+random()*220;c.beginPath()
 for(let a=0;a<=10;a++){
 let u=x+l*a/10,v=y+12*sin(u*.015+y*.011)+26*sin(u*.006+y*.032)+2*sin(u*.1+y*.1)
 c.lineTo(u,v)}
 c.strokeStyle='rgba(0,255,0,'+(.034+random()*.28)+')';c.lineWidth=random()*2+.3;c.stroke()
 }
 for(let j=0;j<21600;j++){
 let x=w*random(),y=h*random(),r=.4+random()**4*4.8
 c.beginPath();c.ellipse(x,y,r*(1+random()),r*.78,sin(x/50+y/17),0,TAU)
 c.strokeStyle='rgba(0,0,255,.44)';c.lineWidth=.7;c.stroke();c.fillStyle='rgba(0,0,255,'+(.03+random()*.55)+')';c.fill()
 }
 })
}
// A fabricated whorl with a broken delta. The red and green channels carry ridge height and deposition order.
export function ridgePoint(j,progress){
 // Continuous at every j boundary: each of the twelve threads traces three
 // revolutions. Folds and a scar are entirely invented, not a human sample.
 const q=j+progress,t=progress*TAU-2.54
 const r=6.1+q*15.02+1.33*sin(7*t-q*.208)+.92*cos(11*t+q*.195)+.52*sin(q*6.8+t*27)
 let x=r*(.8*cos(t)+.055*sin(2*t)),y=r*(1.064*sin(t)+.057*cos(2*t))
 x+=28*sin(y*.0068)+.157*y+26*Math.tanh((y-38)*.017)
 let w=Math.exp(-((x-42)**2/32000+(y-134)**2/26600))
 x-=49*w;y+=31*w+13*sin(x*.009)+7*cos(x*.015+y*.009)
 x+=.9*sin(.082*y+.044*x)+.31*cos(.26*y-.17*x)
 return [x,y-57+1.23*sin(.071*x-.046*y)]
}
export function whorl(){
 return canvasMap(1536,1536,(c,w)=>{
 const rnd=seed(17);c.fillStyle='#000';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.scale(1.21,1.21)
 c.lineCap='round';c.lineJoin='round'
 const count=614
 for(let j=0;j<36;j++){
   let left=0,scar=.065+.87*rnd(),fork=.08+.7*rnd()
   let intensity=.74+.24*rnd()
   for(let s=0;s<count;s++){
    const a=s/count,b=(s+1.32)/count,seq=(j+a)/36
    const p=ridgePoint(j,a),end=ridgePoint(j,b),[x,y]=p
    const pressure=(.85+.112*cos(x*.021+y*.023)+.072*sin(y*.04-x*.01))*(1-.49*Math.pow((j+a)/36,6))
    if(rnd()<.0014)left=3+Math.floor(rnd()*7)
    if(left>0){left--;continue}
    const wrinkle=Math.abs((y+.47*x-155)+6*sin(x*.027))
    if(wrinkle<(1.91+2.45*rnd())&&x> -95&&x<268)continue
    if(j%5===4&&a>scar&&a<scar+.013)continue
    const height=Math.floor((.65+.35*rnd())*255*pressure*intensity)
    const width=(6.42+1.04*sin(37*a+j*.66)+.64*cos(69*a-j*.53)+.78*rnd())*(.71+.33*pressure)
    const draw=(z,l,a,b)=>{
     c.beginPath();c.moveTo(...a);c.lineTo(...b)
     c.strokeStyle='rgb('+z+','+Math.round(z*seq)+','+Math.floor(254*s/count)+')'
     c.lineWidth=l;c.stroke()
    }
    draw(height,width,p,end)
    if(j%4===1&&a>fork&&a<fork+.061){
      const delta=(t)=>11.4*sin(PI*(t-fork)/.061)**2,v=(p,t)=>[p[0]+delta(t)*cos(t*TAU-2.54),p[1]+delta(t)*sin(t*TAU-2.54)]
      draw(height,3.2,v(p,a),v(end,b))
    }
    if(rnd()<.125){
      c.fillStyle='rgba(0,0,0,'+(.25+rnd()*.72)+')';c.beginPath()
      c.ellipse(x+.31,y-.16,.59+1.18*rnd(),.55+1.66*rnd(),rnd()*PI,0,TAU);c.fill()
    }
   }
 }
 },false)
}
export function marks(){
 let rnd=seed(524)
 return canvasMap(2048,1024,(c,w,h)=>{
 c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter'
 for(let i=0;i<13000;i++){
 let x=rnd()*w,y=rnd()*h,r=.25+Math.pow(rnd(),8)*5.1
 if(i%4===0){c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*18-9,y+rnd()*58);c.lineWidth=rnd()*.35;c.strokeStyle='rgba(0,0,255,.42)';c.stroke()}
 let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'rgb(255,0,0)');grad.addColorStop(.75,'rgb(125,0,0)');grad.addColorStop(1,'#000');c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<3200;i++){let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*83,y+(rnd()-.5)*2);c.lineWidth=rnd()*.85;c.strokeStyle='rgba(0,255,0,.41)';c.stroke()}
 })
}
