import {T,tex,group,mesh,box,rod,board,line,orb,bake,shader,surface,canvas,copy,dated,animate,s,clamp,rng,scene,frac,tau} from './stage.js'
import {contact} from './transit.js'
import {noShadow,noMirror} from './renderer.js'

const pi=Math.PI, oxide=0x7c5039,slate=0x434644,ink=0x232322,steel=0x696e6b,limestone=0xc1b39a,clay=0xeac7a8,slab=0xb1a493,brass=0xa18252
const r=rng(30712)
let cache
export function flattentree(g){
 // Flatten local placements after rotating them, before static batching.
 g.updateMatrix()
 const root=g.parent
 for(const child of [...g.children]){
  if(child.isGroup)flattentree(child)
 }
 for(const child of [...g.children]){
  child.applyMatrix4(g.matrix);root.add(child)
 }
 root.remove(g)
}
export function finishes(){
 if(cache)return cache
 const masonry=shader(`
 uniform sampler2D stone,relief;
 void main(){
  vec3 n=normalize(N);
  vec2 q=abs(n.y)>.65?P.xz:vec2(abs(n.x)>.65?P.z:P.x,P.y);
  vec2 uv=q/2.49;
  vec3 al=pow(texture2D(stone,uv).rgb,vec3(2.2));
  n=normalTex(n,uv,texture2D(relief,uv).rgb*2.-1.);
  float mottle=noise(q*.317);
  float damp=noise(q*vec2(2.814,.37));
  float soot=noise(q*vec2(9.75,.512));
  float base=1.-smoothstep(.2,.95+damp,P.y);
  float cracks=.041*noise(uv*54.)+.057*soot;
  float grey=dot(al,vec3(.31,.49,.2));
  al=mix(al,vec3(grey),.23+mottle*.14);
  vec3 wall=al*C*(.73+.35*mottle+.124*damp+cracks);
  wall*=1.-.28*base-.18*wet-.18*smoothstep(.62,1.,soot);
  gl_FragColor=vec4(fog(wall*lightAt(n)),1.);
 }`,{stone:tex.row,relief:tex['row-n']})
 const tar=shader(`
 uniform sampler2D pitch,relief;
 void main(){
  vec3 n=normalize(N);
  vec2 p=P.xz;
  vec2 uv=p*.35;
  n=normalTex(n,uv,texture2D(relief,uv).rgb*2.-1.);
  vec3 a=pow(texture2D(pitch,uv).rgb,vec3(2.14));
  float fine=noise(p*32.);
  vec2 seams=vec2(p.x*.948,(p.y+.82*floor(p.x*.948))*.223);
  vec2 dist=abs(fract(seams-.5)-.5);
  vec2 cut=(1.-smoothstep(vec2(.014,.004),vec2(.034,.009)+fwidth(seams),dist))*(1.-smoothstep(vec2(.023,.008),vec2(.15,.031),fwidth(seams)));
  float band=.89+.21*h(floor(seams));
  float mottle=noise(p*.253);
  float spills=smoothstep(.46,.72,noise(p*vec2(.58,.94))+.06*fine)*wet;
  vec3 c=a*C*(1.29+mottle*.91+fine*.18)*band*(1.-.371*max(cut.x,cut.y));
  c*=1.-.67*spills;
  c*=lightAt(n);
  vec3 v=normalize(cameraPosition-P);
  vec3 reflection=reflect(-v,n);
  c+=skyColor*spills*(.024+.32*pow(1.-abs(dot(v,n)),4.))*max(0.,reflection.y);
  gl_FragColor=vec4(fog(c),1.);
 }`,{pitch:tex.tar,relief:tex['tar-n']})
 const zinc=shader(`
 void main(){
  vec3 n=normalize(N);
  vec2 q=abs(n.y)>.7?P.xz:vec2(P.x+P.z*.86,P.y);
  float p=noise(q*vec2(26.,1.5));
  float spot=noise(q*8.)*.51+.36*noise(q*53.)+.13*p;
  vec3 al=mix(C,vec3(.187,.076,.035),.67*smoothstep(.65,.947,spot));
  vec3 v=normalize(cameraPosition-P);
  vec3 r=reflect(-v,n);
  vec3 lit=al*(.756+.208*p+.194*spot)*lightAt(n);
  float gloss=.022+pow(1.-abs(dot(n,v)),3.)*.17;
  lit+=skyColor*gloss*smoothstep(-.27,.64,r.y);
  lit+=vec3(.67,.61,.52)*pow(max(0.,dot(r,lightDir)),32.)*(.12+.17*p)*sun;
  gl_FragColor=vec4(fog(lit),1.);
 }`)
 const steelGlass=shader(`
 uniform sampler2D skyDay,skyEvening;
 void main(){
  vec3 n=normalize(N);
  vec3 v=normalize(cameraPosition-P);
  vec3 tangent=normalize(vec3(n.z,0.,-n.x));
  vec2 span=vec2(max(3.,floor(C.g*13.+.51)),max(3.,floor(C.b*9.+.51)));
  vec2 p=st*span,id=floor(p)+floor(C.r*vec2(512.8,196.9));
  float rand=h(id);
  float opacity=h(id+.168);
  vec2 q=fract(p);
  vec2 ratio=fwidth(p);
  vec2 edge=abs(q-.5);
  vec2 bars=smoothstep(vec2(.459)-ratio*.57,vec2(.501)+ratio*.57,edge);
  vec2 frame=smoothstep(vec2(.481)-fwidth(st)*.59,vec2(.494)+fwidth(st)*.59,abs(st-.5));
  float trim=max(max(frame.x,frame.y),max(bars.x,bars.y)*(1.-smoothstep(.32,1.9,max(ratio.x,ratio.y))));
  // Glazing putty and slight variations in the angle of each steel-sash light.
  vec3 glass=normalize(n+tangent*(rand-.5)*.042+vec3(0.,.023*(opacity-.5)+.007*noise(p*5.),0.));
  vec3 r=reflect(-v,glass);
  vec2 sphere=vec2(.5+atan(r.z,r.x)/6.283185,.5+asin(clamp(r.y,-1.,1.))/3.141593);
  vec3 sky=mix(pow(texture2D(skyEvening,sphere).rgb,vec3(2.2))*.39,pow(texture2D(skyDay,sphere).rgb,vec3(2.2)),sun);
  float fine=noise(p*vec2(17.,3.));
  float dull=.49+.27*rand+.26*fine;
  float facing=smoothstep(-.36,.18,r.y+noise(r.xz*17.)*.19+P.y*.006);
  vec2 inside=st-vec2(dot(tangent,v),v.y)*.38;
  float beam=smoothstep(.021,.049,abs(fract(inside.x*1.9+.67*C.r)-.5));
  float sill=smoothstep(.025,.07,abs(fract(inside.y*.96+.17)-.5));
  float room=.58+.42*beam*sill;
  float lamp=smoothstep(.57+.26*sun,.84+.27*sun,C.r);
  vec3 tungsten=mix(vec3(.88,.43,.173),vec3(.611,.754,.78),step(.87,h(vec2(C.r,11.12))));
  float dim=.56+.44*smoothstep(-.24,.83,inside.y);
  vec3 c=mix(vec3(.009,.015,.017),vec3(.026,.038,.048),sun);
  c+=sky*(.291+.27*pow(1.-abs(dot(v,n)),3.))*facing;
  c+=tungsten*lamp*room*dim*.79;
  c*=dull;
  c+=vec3(.029,.039,.048)*sun*(.32+.82*opacity)*(.76+.24*beam);
  if(opacity<.014)c*=.38;
  if(opacity>.955)c+=vec3(.043,.039,.026)*sun;
  vec3 frameColor=vec3(.043,.048,.045)*lightAt(n);
  c=mix(c,frameColor,trim);
  c*=.68+.32*smoothstep(.014,.18,min(st.y,1.-st.y));
  gl_FragColor=vec4(fog(c),1.);
 }`,{skyDay:tex.day,skyEvening:tex.sky})
 const plank=shader(`
 uniform sampler2D wood;
 void main(){
  vec3 n=normalize(N);
  vec2 uv=vec2(st.x*13.6,st.y*1.33);
  vec3 grain=pow(texture2D(wood,uv).rgb,vec3(2.2));
  float stave=st.x*81.;
  float board=h(vec2(floor(stave),.284));
  float drip=noise(vec2(121.*st.x,st.y*4.));
  vec3 c=mix(grain,vec3(dot(grain,vec3(.33))),.14+.43*board);
  c*=C*(.76+board*.41+drip*.21);
  float edge=.5-abs(fract(stave)-.5);
  c*=.49+.51*smoothstep(.0,.066+fwidth(stave)*.47,edge);
  c*=1.-.34*smoothstep(.81,.97,st.y);
  c*=.698+.302*smoothstep(.021,.37,st.y+.134*drip);
  gl_FragColor=vec4(fog(c*lightAt(n)),1.);
 }`,{wood:tex.oak})
 const corrugated=shader(`
 uniform sampler2D plaster;
 void main(){
  vec3 n=normalize(N);
  vec2 p=vec2(P.x*n.z-P.z*n.x,P.y);
  float f=p.y*12.25;
  float line=1.-smoothstep(.05,.117+fwidth(f)*.45,abs(fract(f)-.5));
  float side=smoothstep(.43,.501,abs(st.x-.5));
  vec3 color=pow(texture2D(plaster,p*.387).rgb,vec3(2.2))*C;
  float peak=sin(f*6.283);
  color*=.92+(.093*peak-.32*line)*(1.-smoothstep(.18,.91,fwidth(f)))-.29*side;
  color*=.66+.34*smoothstep(.0,.28,st.y);
  color*=lightAt(n);
  gl_FragColor=vec4(fog(color),1.);
 }`,{plaster:tex.plaster})
 const lamps=surface('lit',null,2.06)
 cache={masonry,tar,zinc,steelGlass,plank,corrugated,lamps}
 return cache
}
export function glazing(g,x,y,z,w,h,seed=r(),nx=Math.round(w/.44),ny=Math.round(h/.46)){
 return board(g,x,y,z,w,h,finishes().steelGlass,0,new T.Color(seed,nx/13,ny/9))
}
export function stopPipe(g,x,y,z,len,width=.064){
 const {zinc}=finishes()
 const tube=(a,b,w,c)=>rod(g,[x,y+a,z],[x,y+b,z],w,c,zinc,w,9)
 tube(0,len,width,0x79776d)
 const count=Math.ceil(len/2.42)
 for(let j=0;j<count;j++){
  let h=(j+.51)*len/count
  tube(h-.06,h+.06,width*1.256,slate)
  box(g,x,y+h,z-.055,.234,.032,.079,steel,zinc)
 }
 line(g,[[x,y,z],[x,y-.22,z],[x,y-.31,z+.027],[x,y-.39,z+.144]],width,steel,zinc,6)
}
export function hood(g,x,y,z,w,l){
 const {zinc}=finishes()
 box(g,x,y,z+l*.5,w,.059,l,0x62635a,zinc).rotation.x=.106
 box(g,x,y-.056*l,z+l,w,.106,.05,slate,zinc)
 for(let k of [-1,1]){
  rod(g,[x+k*w*.42,y-.861,z],[x+k*w*.42,y-.04,z+l*.844],.028,slate,zinc)
  rod(g,[x+k*w*.42,y+.816,z],[x+k*w*.42,y-.031,z+l*.91],.017,slate,zinc)
 }
}

function fireEscape(g,x,w,top,floors){
 const {zinc}=finishes()
 const f=group(g,x,0,.401),h=(top-.31)/floors
 function bar(a,b,r=.016){return rod(f,a,b,r,slate,zinc,r,6)}
 for(let y=h+.72,k=1;y<top;y+=h,k++){
  for(let j=0;j<9;j++)box(f,0,y,.11+j*.107,w,.077,.067,slate,zinc)
  for(let m of [-1,1]){
   let dx=m*(w/2-.054)
   bar([dx,y-1.14,-.28],[dx,y,1.01],.036)
   box(f,dx,y,.457,.062,.153,1.273,slate,zinc)
   for(let j=0;j<6;j++)bar([dx,y,.188*j],[dx,y+.97,.188*j])
   bar([dx,y+.98,-.29],[dx,y+.98,1],.026)
  }
  for(let j=0;j<=24;j++){
   const px=w*(j/24-.5)
   bar([px,y,1.01],[px,y+.974,1.01])
  }
  bar([-w/2,y+.982,1.01],[w/2,y+.982,1.01],.03)
  box(f,0,y,1,w,.127,.065,slate,zinc)
  let bottom=k===1?Math.max(1.871,y-h):y-h
  let side=k%2?1:-1
  for(let v of [.147,.712]){
   bar([w*.379*side,bottom,v],[-w*.379*side,y,v],.055)
   bar([w*.379*side,bottom+.822,v],[-w*.379*side,y+.822,v],.022)
  }
  const n=Math.ceil((y-bottom)/.201)
  for(let j=0;j<n;j++){
   let t=j/n,dx=w*(.379-.758*t)*side,dy=bottom+t*(y-bottom)
   box(f,dx,dy,.436,.242,.054,.583,steel,zinc)
   if(!(j%2))bar([dx,dy,.702],[dx,dy+.834,.702])
  }
 }
 flattentree(f)
}
function facade(g,w,top,floors,col,kind,detailed,service,side){
 const {masonry,zinc,corrugated,lamps}=finishes()
 let bayCount=Math.max(2,Math.round(w/(kind===1?4.39:3.84)))
 const span=w/bayCount,floor=(top-.31)/floors
 let ix=kind%3===1?0x767369:kind===2?0x4b534d:0x3a403e
 const pier=kind===2?.461:.368
 box(g,0,.271,.024,w,.547,.172,slab,'cement')
 for(let i=0;i<=bayCount;i++){
  const x=-w*.5+span*i
  box(g,x,top*.5,.043,pier,top,.279,col,masonry)
  if(detailed){
   box(g,x,.427,.148,pier+.071,.854,.173,slab,'cement')
   box(g,x,top-.328,.169,pier+.09,.193,.166,limestone,'cement')
   for(let j=1;j<floors;j++)box(g,x,j*floor-.16,.179,pier+.056,.106,.063,slate,zinc)
  }
 }
 for(let j=0;j<floors;j++){
  const base=j*floor
  const height=Math.min(floor*.613,2.79),y=base+floor*.52
  const ww=span-pier-.41
  if(j>0)box(g,0,base,.085,w,.122,.141,kind===1?slab:col,kind===1?'cement':masonry)
  for(let i=0;i<bayCount;i++){
   const x=-w*.5+(i+.5)*span
   let door=service&&j===0&&(i===bayCount-2||i===(kind===3?bayCount-3:1))
   if(door){
    const h=floor-.53
    box(g,x,h*.5,.032,ww+.132,h,.114,ink)
    board(g,x,h*.5,.094,ww-.08,h-.042,corrugated,0,i%2?0x829088:0xb2a692)
    if(detailed){
     for(let k of [-1,1]){
      box(g,x+k*ww*.502,h*.5,.116,.103,h,.153,ix,zinc)
      let px=x+k*(ww*.5+.159)
      rod(g,[px,0,.418],[px,.984,.418],.082,0xc78a34,zinc)
      rod(g,[px,.578,.418],[px,.727,.418],.084,ink,zinc)
     }
     for(let k of [-1,0,1])glazing(g,x+k*ww*.282,h*.674,.096,ww*.216,.348,.27,3,3)
     box(g,x,h+.033,.164,ww+.226,.268,.28,ix,zinc)
     box(g,x,h+.349,.258,.753,.045,.258,0xffddb1,lamps)
     hood(g,x,h+.268,.192,ww+.49,1.148)
    }
    continue
   }
   const narrow=kind===2&&i%4===1
   let pw=narrow?ww*.69:ww
   if(detailed){
    box(g,x,y,.005,pw+.186,height+.191,.079,0x342d29)
    box(g,x,y-height/2-.084,.127,pw+.27,.14,.302,limestone,'cement')
    box(g,x,y+height/2+.087,.088,pw+.29,.119,.193,kind===1?slab:0x5d5247,zinc)
    for(let k of [-1,1])box(g,x+k*(pw*.5+.018),y,.074,.066,height+.065,.099,ix,zinc)
    box(g,x,y+.042,.076,pw,.049,.071,ix,zinc)
    let n=pw>3.3?3:2
    for(let a=1;a<n;a++)box(g,x+(a/n-.5)*pw,y,.079,.05,height,.063,ix,zinc)
   }else box(g,x,y-height*.5-.08,.07,pw+.174,.13,.19,slab,'cement')
   glazing(g,x,y,detailed?.051:.032,pw,height)
  }
 }
 box(g,0,top-.082,.102,w+.28,.223,.312,col,masonry)
 box(g,0,top+.103,.116,w+.38,.138,.432,slab,'cement')
 box(g,0,top-.242,.156,w+.31,.117,.16,ix,zinc)
 if(detailed){
  stopPipe(g,-w*.5+span+.008,.402,.255,top-.38,.082)
  if(w>15)stopPipe(g,w*.5-span*1.993,.402,.259,top-.415,.077)
  if(floors>=3&&(side===0||w>13&&kind===2&&side===1)&&kind!==3)fireEscape(g,-span*.47,span*1.577,top,floors)
 }
}
function monitor(g,x,y,z,w,b,detail){
 // Low cast iron ridge light, with lead caps, gable boards and lights on both slopes.
 const {zinc}=finishes()
 let t=group(g,x,y,z)
 box(t,0,.138,0,w+.17,.324,b+.076,slate,zinc)
 let hh=b*.302
 for(let k of [-1,1]){
  let slope=Math.atan2(b/2,hh)
  let length=Math.hypot(b*.5,hh)
  let a=glazing(t,0,.298+hh*.5,k*b*.25,w,length,.52,12,3)
  a.rotation.x=-slope;a.rotation.y=k>0?0:pi;a.rotation.order='YXZ'
  box(t,0,.291,k*b*.5,w+.091,.106,.086,k<0?0x63625b:0x434544,zinc)
  if(detail){
   const n=Math.ceil(w/.934)
   for(let j=0;j<=n;j++){
    let x=w*(j/n-.5)
    box(t,x,.326+hh*.5,k*b*.25,.048,.053,length+.071,steel,zinc).rotation.x=k*(pi*.5-slope)
   }
  }
  for(let j=0;j<6;j++)box(t,k*w*.5,.271+hh*j/6,0,.073,hh*.21,b*(1-j/6),slate,zinc)
 }
 box(t,0,hh+.336,0,w+.122,.097,.136,steel,zinc)
 flattentree(t)
}
function ventilator(g,x,y,z,sz,style=0){
 const {zinc}=finishes()
 const h=group(g,x,y,z)
 h.scale.setScalar(sz)
 const cylinder=(a,b,r,q,c)=>rod(h,[0,a,0],[0,b,0],r,c,zinc,q,16)
 box(h,0,.059,0,1.14,.122,1.14,slate,zinc)
 cylinder(.088,.247,.531,.449,steel)
 cylinder(.222,.86,.368,.361,0x77786e)
 cylinder(.539,.601,.39,.39,slate)
 if(style===1){
  cylinder(.66,1.893,.319,.319,0x726c61)
  cylinder(1.81,1.92,.353,.353,slate)
  cylinder(1.921,1.93,.287,.287,ink)
 }else{
  cylinder(.783,1.17,.496,.496,ink)
  for(let i=0;i<4;i++)cylinder(.807+i*.088,.863+i*.088,.611,.504,0x858478)
  cylinder(1.11,1.167,.632,.628,steel)
  cylinder(1.167,1.314,.628,.321,0x9f9989)
 }
 flattentree(h)
}
function roof(g,w,y,d,kind,detail){
 const {zinc}=finishes()
 let near=kind===3
 const n=near?2:kind===0?1:2
 for(let i=0;i<n;i++){
  let x=near?4.11:-w*.16
  let z=(i-(n-1)*.5)*d*.375
  monitor(g,x,y,z,near?9.37:w*.492,Math.min(2.716,d*.213),detail)
 }
 for(let j=0;j<(detail?4:2);j++){
  let x=w*.413
  ventilator(g,x,y,(j-1.4)*d*.199,.69+.44*r(),j===2?1:0)
 }
 if(!detail)return
 box(g,-w*.361,y+.113,-d*.38,2.12,.234,1.119,slate,zinc)
 box(g,-w*.361,y+.243,-d*.38,2.19,.071,1.188,0x999788,zinc)
 for(let j=0;j<2;j++){
  let y0=y+.227+.132*j,z=d*.411
  const x1=-w*.409,x2=w*.41
  rod(g,[x1,y0,z],[x2,y0,z],.047,steel,zinc)
  line(g,[[x2,y0,z],[x2+.13,y0,z],[x2+.23,y0,z-.11],[x2+.23,y0,z-.53],[x2+.23,y+.071,z-.65]],.047,steel,zinc,10)
  for(let i=0;i<10;i++){
   let x=x1+(x2-x1)*i/10
   box(g,x,y+.247,z,.085,.418,.255,slate,zinc)
  }
 }
}

function tank(parent,x,y,z,scale,detail=true){
 const {plank,zinc}=finishes()
 const g=group(parent,x,y,z)
 const sides=detail?80:36
 g.scale.setScalar(scale)
 const ring=(lo,hi,a,b,c,m=zinc)=>rod(g,[0,lo,0],[0,hi,0],a,c,m,b,sides)
 for(let a of [-1,1])for(let b of [-1,1]){
  const foot=[a*1.863,0,b*1.863],top=[a*1.296,4.71,b*1.296]
  box(g,foot[0],.164,foot[2],.72,.332,.72,slab,'cement')
  box(g,foot[0],.338,foot[2],.471,.052,.471,slate,zinc)
  rod(g,foot,top,.115,slate,zinc,.104,8)
  for(let j=0;j<2;j++){
   const y0=.469+j*2.076,y1=y0+2.076
   const start=1.799-j*.247,end=start-.247
   for(let endPt of [[-a*end,y1,b*end],[a*end,y1,-b*end]]){
    rod(g,[a*start,y0,b*start],endPt,.022,slate,zinc,.022,6)
   }
   if(detail){
    box(g,a*start,y0,b*start,.294,.253,.283,0x53473c,zinc)
    for(let off of [-1,1])rod(g,[a*start+off*.081,y0,b*start+.12],[a*start+off*.081,y0,b*start+.163],.026,brass,zinc)
   }
   if(a===1)box(g,0,y0,b*start,start*2,.147,.102,slate,zinc)
   if(b===1)box(g,a*start,y0,0,.102,.147,start*2,slate,zinc)
  }
 }
 for(let a of [-1,1]){
  box(g,0,4.588,a*1.293,4.87,.231,.24,slate,zinc)
  for(let j of [4.448,4.702])box(g,0,j,a*1.293,4.87,.049,.281,steel,zinc)
  box(g,a*1.29,4.429,0,.218,.313,4.467,slate,zinc)
 }
 for(let a=-3;a<=3;a++)box(g,a*.607,4.815,0,.183,.229,Math.sqrt(7.72-a*a*.38)*2,0x4a4136,zinc)
 ring(4.887,5.011,2.547,2.547,0x574431)
 ring(4.964,9.012,2.439,2.439,0xceab85,plank)
 for(let i=0;i<11;i++){
  const f=i/10,h=5.041+3.869*Math.pow(f,1.34)
  ring(h,h+(i===0?.119:.053),2.476,2.476,0x433e36)
  if(detail){
   ring(h+.044,h+.058,2.482,2.482,0x766f60)
   let u=-.36+.003*i
   box(g,2.491*Math.cos(u),h+.023,2.491*Math.sin(u),.127,.126,.342,0x736553,zinc,-u)
  }
 }
 ring(9.002,9.104,2.613,2.613,slate)
 ring(9.104,10.32,2.637,.247,0x69675b)
 ring(10.311,10.453,.288,.284,slate)
 ring(10.441,10.57,.361,.101,steel)
 if(detail){
  for(let j=0;j<18;j++){
   const a=j*tau/18
   rod(g,[2.608*Math.cos(a),9.122,2.608*Math.sin(a)],[.194*Math.cos(a),10.364,.194*Math.sin(a)],.018,steel,zinc,.016,6)
  }
  for(let i=0;i<2;i++){
   const x1=-.739-.39*i
   rod(g,[x1,.38,.402],[x1,4.981,.402],.127-i*.058,steel,zinc)
   for(let h of [.626,1.703,3.062,4.067])rod(g,[x1,h,.402],[x1,h+.098,.402],.159-i*.05,oxide,zinc)
   line(g,[[x1,.39,.402],[x1,.29,.402],[x1,.23,.734],[x1,.22,2.68],[x1,.16,2.91],[x1,.063,2.94]],.126-i*.056,steel,zinc,11)
  }
  // A maintenance ladder, safety hoops, a lift-off hatch and overflow pipe.
  let ladder=group(g,0,0,0,-.752)
  for(let a of [-1,1]){
   line(ladder,[[a*.224,.038,2.757],[a*.224,8.924,2.757],[a*.224,9.77,2.757],[a*.224,9.87,2.568],[a*.224,9.801,2.361],[a*.224,9.243,2.36]],.033,slate,zinc,25,false)
   for(let j=0;j<6;j++)box(ladder,a*.224,1.4+j*1.455,2.551,.056,.057,.419,slate,zinc)
  }
  for(let j=0;j<29;j++)box(ladder,0,.286+j*.312,2.746,.471,.036,.052,steel,zinc)
  for(let j=0;j<6;j++){
   let y=4.1+j*1.061
   let arc=Array.from({length:17},(_,i)=>[.413*Math.cos(pi*i/16),y,2.742+.633*Math.sin(pi*i/16)])
   line(ladder,arc,.022,steel,zinc,17)
   for(let a of [-1,1])box(ladder,a*.321,y,2.742,.19,.045,.039,steel,zinc)
  }
  for(let i of [3,8,13])box(ladder,.413*Math.cos(pi*i/16),6.76,2.741+.633*Math.sin(pi*i/16),.024,5.336,.047,steel,zinc)
  flattentree(ladder)
  line(g,[[2.311,8.703,.416],[2.571,8.703,.416],[2.627,8.614,.416],[2.627,1.294,.416],[2.813,1.141,.416]],.067,oxide,zinc,27,false)
 }
 flattentree(g)
}
function paintedName(g,x,y,z,w,h,name,second){
 const art=canvas(2048,316,(c,w,h)=>{
  c.fillStyle='#141816';c.fillRect(0,0,w,h)
  c.strokeStyle='#eddbad';c.lineWidth=4;c.strokeRect(15,14,w-30,h-28)
  c.lineWidth=2;c.strokeRect(26,24,w-52,h-48)
  copy(c,name,w*.5,second?196:248,w*.881,second?144:184,'#f7e7bf','bold 166px Georgia')
  if(second)copy(c,second,w*.5,267,w*.446,38,'#e6c995','700 54px Barlow')
 })
 const paint=shader(`
 uniform sampler2D lettering,grain;
 void main(){
  vec3 signboard=pow(texture2D(lettering,st).rgb,vec3(2.2));
  vec2 q=vec2(P.x+P.z,P.y);
  float fade=noise(q*vec2(11.,5.))*.16+noise(q*42.)*.63+.21*noise(q*1.27);
  float textureColor=texture2D(grain,q*.464).r;
  vec3 al=mix(signboard,vec3(.136,.079,.042),smoothstep(.652,.81,fade));
  al*=.72+.48*textureColor;
  gl_FragColor=vec4(fog(al*lightAt(N)),1.);
 }`,{lettering:art,grain:tex.plaster})
 box(g,x,y,z,w+.073,h+.077,.108,ink,finishes().zinc)
 board(g,x,y,z+.057,w,h,paint)
}
function mill(parent,x,z,w,top,d,col,kind,detail=false,ry=0,hasTank=false){
 let g=group(parent,x,0,z,ry),floors=Math.max(1,Math.round(top/3.91))
 const {masonry,tar,zinc}=finishes()
 const foundry=kind===3
 box(g,0,(top-.164)*.5,0,w,top-.164,d,col,masonry)
 box(g,0,top-.143,0,w-.1,.231,d-.084,0xb0aea9,tar)
 for(let i=0;i<4;i++){
  const half=(i%2?w:d)*.5,width=i%2?d:w
  const side=group(g,Math.sin(i*pi/2)*half,0,Math.cos(i*pi/2)*half,i*pi/2)
  if(detail||i%2===0){
   facade(side,width,top,floors,col,kind,detail&&(i===0||i===2||foundry||Math.abs(x)<30),i===0||i===2&&kind===1,i)
  }else{
   box(side,0,top,.014,width,.336,.342,col,masonry)
   box(side,0,top+.171,.019,width+.07,.074,.424,slab,'cement')
   for(let j=0;j<floors;j++)for(let k=-1;k<=1;k++)glazing(side,k*d*.27,(j+.51)*(top-.31)/floors,.021,d*.208,2)
  }
  if(foundry&&i===0){
   paintedName(side,.13,10.184,.323,10.012,1.329,'WARD   FOUNDRY','BRASS    •    BRONZE    •    PATTERNS')
   for(let xx of [-3.37,0,3.32]){
    line(side,[[xx,10.81,.12],[xx,11.059,.674],[xx,11.057,1.139],[xx,10.887,1.237]],.034,slate,zinc,10)
    rod(side,[xx,10.751,1.237],[xx,10.9,1.237],.216,0x4d5c50,zinc,.063)
    rod(side,[xx,10.733,1.237],[xx,10.752,1.237],.171,0xffe7b9,finishes().lamps)
   }
  }
  if(detail&&kind===2&&i===0)paintedName(side,.45,top-.832,.338,8.418,.981,'NORTH  RIVER  MILLS')
  if(detail&&kind===0&&i===0&&z<-50)paintedName(side,-.171,top-.829,.331,9.176,1.06,'FIBRE  &  CORDAGE')
  flattentree(side)
 }
 const old=foundry?dated(group(g),1800,2051.02):g
 if(!hasTank||foundry)roof(old,w,top-.026,d,kind,detail)
 else for(let j of [-1,1])ventilator(old,w*.302,top-.026,d*.211*j,.85,j>0?1:0)
 if(hasTank)tank(old,foundry?-6:-w*.252,top-.026,foundry?.18:0,foundry?1:.689,foundry)
 if(old!==g)bake(old)
 bake(g)
 return g
}

function stack(x,z,h,n){
 const {masonry,zinc}=finishes()
 const stack=dated(group(scene,x,0,z),1900,n===2?1978:n===4?2012:3000)
 function band(y,height,w,w2,c,m=zinc){rod(stack,[0,y,0],[0,y+height,0],w,c,m,w2,28)}
 band(.024,h,2.386,1.284,n%2?clay:0xeda993,masonry)
 band(0,2.341,2.65,2.521,slab,'cement')
 band(h-.32,.474,1.461,1.45,slate)
 band(h+.161,.031,1.215,1.215,ink)
 band(h-1.47,.187,1.427,1.412,limestone,'cement')
 for(let i=0;i<4;i++)band(h-2.6-i*1.2,1.17,1.295+1.109*(i*1.2+2.6)/h,1.295+1.109*(i*1.2+1.43)/h,i%2?0x823726:0xccc0ac,'cement')
 for(let y=2.214;y<h-.3;y+=3.093)band(y,.093,2.425-1.106*y/h,2.425-1.106*y/h,slate)
 for(let k of [-1,1])rod(stack,[k*.227,.041,2.526],[k*.227,h+.47,1.441],.028,slate,zinc,.028,5)
 for(let j=.28;j<=h;j+=.398)box(stack,0,j,2.526-1.072*j/h,.458,.031,.045,slate,zinc)
 orb(stack,-.411,h+.27,1.228,.127,.143,.117,0xe21b0c,surface('litAlways',null,2.69))
 bake(stack)
 // A broken plume, advected toward the water. Opacity falls away on retirement.
 const cotton=shader(`
 uniform float height;
 void main(){
  float fy=st.y;
  float wind=time*.09;
  vec2 q=vec2(st.x*3.9,fy*6.2-wind);
  float a=noise(q*1.2)*.46+noise(q*2.82)*.29+noise(q*5.16)*.19+noise(q*11.)*.06;
  float gap=abs((st.x-.5)+.038*sin(fy*9.-wind)+.28*(a-.5));
  float mask=1.-smoothstep(.056+fy*.148,.091+fy*.334,gap);
  mask*=smoothstep(.0,.047,fy)*(1.-smoothstep(.06,1.,fy));
  float alpha=mask*(.136+.33*a)*(1.-smoothstep(1966.,2004.,year));
  vec3 color=mix(vec3(.06,.079,.086),vec3(.481,.462,.429),sun);
  gl_FragColor=vec4(fog(color),alpha);
 }`,{height:h},{transparent:true,depthWrite:false})
 let puff=board(stack,-4.112,h+9.21,0,12.81,20.412,cotton)
 puff.rotation.z=.417
 noShadow.push(puff);noMirror.push(puff)
 animate(e=>puff.visible=e.year<2004)
}
function railYard(){
 const {zinc}=finishes()
 const land=group(),track=group()
 for(let lane=0;lane<3;lane++){
  let z=-82.9-lane*4.554
  box(land,0,.014,z,231,.095,3.316,0x79746c,finishes().tar)
  if(lane===0)for(let j=-80;j<80;j++)box(land,j*.779,.102,z,.189,.1,2.31,0x4c4035)
  for(let k of [-1,1])box(land,0,.173,z+k*.715,231,.152,.073,steel,zinc)
  for(let j=-5;j<=5;j++){
   if(lane===1&&j>0)break
   let x=j*13.71+lane*4.562
   let g=group(lane===1?track:land,x,0,z)
   box(g,0,1.087,0,13.61,.33,2.89,0x2f302d)
   for(let k of [-1,1]){
    for(let a of [-1,1]){
     box(g,k*4.77,.83,a*1.087,3.17,.411,.26,0x413f36)
     for(let b of [-1,1]){
      const dx=k*4.77+b*.858
      rod(g,[dx,.634,a*.698],[dx,.634,a*1.173],.416,ink,'base',.416,9)
     }
    }
   }
   const col=[0x74382a,0x9c502f,0x525648,0x853621,0x957044][Math.floor(r()*5)]
   if(lane===1){
    rod(g,[-5.822,2.694,0],[5.822,2.694,0],1.401,0x3f4241,zinc,1.401,16)
    for(let k of [-1,1]){
     orb(g,k*5.822,2.694,0,.74,1.397,1.397,0x3f4241,zinc)
     rod(g,[k*4.61-.078,2.694,0],[k*4.61+.078,2.694,0],1.438,ink,'base',1.438,16)
    }
    rod(g,[0,4,0],[0,4.482,0],.544,slate,zinc)
    box(g,0,4.244,0,2.121,.114,2.073,steel,zinc)
   }else{
    box(g,0,2.757,0,13.012,3.172,2.9,col,zinc)
    box(g,0,4.347,0,13.2,.135,2.984,0x635c52,zinc)
    for(let k=-8;k<=8;k++){
     if(Math.abs(k)>2)box(g,k*.794,2.72,0,.083,3.088,3.004,col,zinc)
    }
    box(g,0,2.677,0,3.602,3.032,3.083,col,zinc)
    for(let a of [-1,1])box(g,a*1.766,2.69,0,.077,3.18,3.109,ink)
   }
   flattentree(g)
  }
 }
 bake(track);bake(land)
 animate(e=>{const t=e.directed?e.t:e.time;track.position.x=48*Math.sin(t*.086-.92)})
}
export function factories(){
 // The block is broken at the side street sightline and again beside the wharves.
 const row=[
  [-143,-69,26,12.23,15,0xf2ca9e,1],[-115,-71,25,7.67,14,clay,0],
  [-90,-69,21,15.49,16,0xf2d8ba,2],[-66,-69,22,7.343,15,0xd9aa8a,0],
  [-43,-70,16.3,12.25,15,0xf1c7ab,1,true],
  [-24.92,-71,17.91,7.453,14,0xe4c1ad,0,true],
  [2.2,-70,25.51,15.517,16,0xf2cfb3,2,true],
  [25.53,-69,18.92,8.251,15,0xe6b7a0,1,true],
  [50.56,-71,26.76,11.43,15,0xf2d4b2,0,true],
  [75,-71,18.3,14.53,15,0xe4b39a,2],[101,-71,27,8.32,15,clay,1],
  [128,-71,22,11.32,15,clay,0],[153,-69,20,7.83,15,0xe0ba9c,1]]
 for(let [i,args] of row.entries()){
  let [x,z,w,h,d,c,k,b]=args
  mill(scene,x,z,w,h,d,c,k,b,0,[1,4,8,11].includes(i))
 }
 for(let [i,x] of [-93,-51,-32,29,65,108].entries())stack(x,-96.4,[41,28,46,35,48,29][i],i)
 railYard()
 for(let j=0;j<8;j++){
  mill(scene,-99+j*27.38,73+r()*4,23.4,7.65+[4,0,8][j%3]+r()*.66,11.55,clay,j%3,false,pi)
 }
 for(let x of [-122,121]){
  for(let j of [-1,1])mill(scene,x,j*18,30.77,j>0?11.762:8.277,16,clay,j+1,false,-pi*.5*Math.sign(x))
 }
 mill(scene,5,-32,26,11,12,0xeacaac,3,true,0,true)
 mill(scene,-34,-34,24,8.457,13,0xffdaba,1,true)
 mill(scene,36,-34.22,24,11.623,13,0xf0bfa4,0,true)
}
