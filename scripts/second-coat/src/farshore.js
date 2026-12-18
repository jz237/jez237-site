import {T,tex,group,box,board,orb,rod,bake,shader,dated,rng,tau} from './stage.js'
import {distance} from './distance.js'
import {finishes} from './industrial.js'

// A second, much lower frequency of detail beyond the navigation channel.
// Floor heights are integral so the skyline can step back without cutting a lit room in half.
const steel=0x66676a,graphite=0x353f44,iron=0x4c4a44,cream=0xbeb39a,blue=0x59727a,earth=0x755648
const r=rng(18757)
export function shoreline(lamp,running){
 distance(lamp,running)
 const {masonry,zinc,tar}=finishes()
 const bank=group(),late=dated(group(),1969),reuse=dated(group(),2058)
 const window=shader(`
 uniform sampler2D interiors;
 void main(){
  vec3 n=normalize(N);
  vec2 q=st*vec2(ceil(C.g*21.),ceil(C.b*12.));
  vec2 dim=fwidth(q);
  vec2 id=floor(q)+floor(vec2(C.r*747.,C.r*986.));
  float variation=h(id)*.57+h(floor(id*vec2(.37,1.)))*.43;
  vec2 point=fract(q);
  vec2 bar=abs(point-.5);
  vec2 ramp=1.-smoothstep(vec2(.316,.264)-.41*dim,vec2(.384,.334)+.39*dim,bar);
  float pane=ramp.x*ramp.y;
  float divider=smoothstep(.024,.034+dim.x*.264,bar.x);
  float strip=smoothstep(.026,.063+dim.y,abs(point.y-.661));
  float on=smoothstep(.496+sun*.398,.712+sun*.39,variation);
  vec2 area=vec2(h(id+563.7),h(id-42.731));
  vec3 room=texture2D(interiors,.5*(floor(area*2.)+.17+point*.643)).rgb;
  vec3 tungsten=mix(vec3(1.17,.627,.255),vec3(.368,.548,.71),step(.739,area.x));
  vec3 ray=reflect(normalize(P-cameraPosition),n);
  vec3 inner=vec3(.028,.044,.069)*(.6+.7*variation)+skyColor*(.069+.18*variation)*smoothstep(-.29,.36,ray.y);
  inner+=vec3(.036,.039,.033)*smoothstep(.28,.389,point.x)*step(.73,area.x);
  inner+=on*tungsten*(.172+.73*room+.32*h(id+.1));
  float blind=.57+.43*smoothstep(.023,.61,area.y-point.y+.58);
  inner*=blind*(.65+.35*divider*strip);
  float wall=h(vec2(floor(C.r*133.),2.628));
  vec3 al=mix(vec3(.086,.063,.042),vec3(.115,.129,.126),wall);
  al*=.59+.18*variation+.29*noise(P.xy*.53);
  al*=.71+.29*smoothstep(.0,.146,point.y);
  vec3 shell=al*(.21+.76*lightAt(n));
  vec3 result=mix(shell,inner,pane);
  float far=smoothstep(.37,1.32,max(dim.x,dim.y));
  gl_FragColor=vec4(fog(mix(result,shell+vec3(.026,.019,.016),far)),1.);
 }`,{interiors:tex.interiors})
 const lightFacade=(g,x,h,z,w,floors,depth,seed,side=0)=>{
  let mat=new T.Color(seed,Math.max(1,Math.round(w/(side===2?1.632:2.117))-.43)/21,(floors-.18)/12)
  board(g,x,h,z,w,depth,window,side===1?-Math.PI/2:side===2?Math.PI/2:0,mat)
 }
 const tankSteel=shader(`
 void main(){
  vec3 n=normalize(N);
  float u=st.x*48.;
  float stripe=smoothstep(.32,.11,abs(fract(P.y*.67)-.5));
  float joint=1.-smoothstep(.03,.091+fwidth(P.y),abs(fract(P.y*.764)-.5));
  float stain=noise(vec2(u,P.y*.43));
  vec3 color=C*(.59+.28*stain+.078*stripe-.36*joint);
  vec3 v=normalize(cameraPosition-P),ray=reflect(-v,n);
  gl_FragColor=vec4(fog(color*(lightAt(n)*.65+.09)+.094*skyColor*max(0.,ray.y)),1.);
 }`)
 function silo(host,x,z,h,a){
  const tube=(y1,y2,a,b,c)=>rod(host,[x,y1,z],[x,y2,z],a,c,tankSteel,b,17)
  tube(0,h,a,a,0x989587)
  tube(h,h+.917,a+.074,.329,0x5c7072)
  tube(h+.874,h+1.346,.401,.401,graphite)
  for(let m of [.66,h*.714,h-.117])tube(m,m+.143,a+.093,a+.093,graphite)
  for(let k of [-1,1])rod(host,[x+k*.319,.74,z+a+.23],[x+k*.319,h+.654,z+a+.23],.063,graphite,zinc,.063,5)
  for(let j=0;j<h+.43;j+=.553)box(host,x,j,z+a+.237,.69,.063,.062,graphite,zinc)
 }
 function roof(g,x,y,z,w,d,story){
  box(g,x,y,z,w+.36,.319,d+.376,graphite,zinc)
  box(g,x,y+.183,z,w-.23,.217,d-.164,0x685c50,tar)
  box(g,x-w*.16,y+1.49,z+.271,w*.394,2.409,3.217,story?blue:earth,zinc)
  box(g,x-w*.16,y+2.793,z+.271,w*.41,.214,3.504,graphite,zinc)
  for(let j=-2;j<3;j++)box(g,x-w*.16+.933*j,y+1.767,z+1.91,.607,1.07,.139,graphite,zinc)
  let count=1+Math.floor(r()*4)
  for(let j=0;j<count;j++){
   let cx=x+w*.214+j*.887
   rod(g,[cx,y,z-1.169],[cx,y+2.4,z-1.169],.227,iron,zinc)
   rod(g,[cx,y+2.371,z-1.169],[cx,y+2.582,z-1.169],.397,cream,zinc,.34)
  }
  if(!story)return
  let height=5.1+6.2*r()
  rod(g,[x,y,z],[x,y+height,z],.107,iron,zinc,.07)
  for(let k of [-1,1])rod(g,[x+4.7*k,y,z],[x,y+height*.878,z],.024,iron,zinc)
  orb(g,x,y+height+.21,z,.144,.147,.151,0xf04517,running)
 }
 const widths=[17.9,12.472,18.693,15.927,17.072]
 for(let j=0;j<29;j++){
  let w=widths[j%5],floors=2+Math.floor(r()*3),h=3.367*floors+.296,x=-260+j*19.57,z=-282-r()*9.27
  let g=j%3===1?late:bank
  let hue=[0xcb9370,0xb8ada1,0x8f7966,0xb28761][j%4],front=z+6.516
  box(g,x,h*.5,z,w,h,13,hue,masonry)
  lightFacade(g,x,h*.5,front,w-.26,floors,h-.377,r())
  for(let k of [-1,1])lightFacade(g,x+k*(w*.5+.026),h*.5,z,12.29,floors,h-.417,r(),k<0?1:2)
  for(let i=0;i<=4;i++)box(g,x+(i*.25-.5)*w,h*.5,front+.088,.344,h,.362,hue,masonry)
  for(let i=0;i<=floors;i++)box(g,x,.359+i*3.308,front+.17,w+.372,.241,.34,i===floors?iron:earth,zinc)
  let cap=[0,3,4,9,11,14,16,19,20,23,26].includes(j)
  roof(g,x,h,z,w,13,false)
  if(!cap&&j%4===2){
   const cx=x-w*.182
   for(let k of [-1,1])for(let i of [-1,1]){
    rod(g,[cx+1.52*k,h,z+1.6*i],[cx+1.282*k,h+3.51,z+1.48*i],.119,iron,zinc)
    rod(g,[cx+1.52*k,h,z+1.6*i],[cx-1.282*k,h+3.19,z+1.48*i],.051,iron,zinc)
   }
   rod(g,[cx,h+3,z],[cx,h+7.51,z],2.251,earth,tankSteel,2.2,22)
   for(let i=0;i<6;i++)rod(g,[cx,h+3.05+i*.845,z],[cx,h+3.17+i*.845,z],2.282,graphite,zinc,2.288,20)
   rod(g,[cx,h+7.49,z],[cx,h+8.79,z],2.518,steel,zinc,.151,18)
  }
  if(!cap&&j%3===0){
   for(let k=0;k<5;k++){
    const x1=x-w*.5+.1+k*w*.2
    const a=box(g,x1+w*.087,h+.776,z,w*.251,.218,12.89,blue,zinc)
    a.rotation.z=.354
    box(g,x1+w*.197,h+.672,z,.141,1.421,12.61,steel,zinc)
   }
  }
  if(cap){
   let height=h
   for(let i=0;i<2;i++){
    const levels=i?1+Math.floor(r()*2):1+Math.floor(r()*4)
    const ht=levels*3.042,span=w-(i?3.624:1.057),d=11.355-i*1.421
    let x0=x+.784*i
    box(reuse,x0,height+ht*.5,z,span,ht,d,blue,zinc)
    lightFacade(reuse,x0,height+ht*.5,z+d*.5+.014,span-.202,levels,ht-.262,r())
    for(let k of [-1,1]){
     lightFacade(reuse,x0+k*(span*.5+.026),height+ht*.5,z,d-.237,levels,ht-.421,r(),k<0?1:2)
     box(reuse,x0+span*.389*k,height+.5*ht,z+d*.5+.091,.35,ht,.372,iron,zinc)
    }
    for(let k=0;k<=levels;k++)box(reuse,x0,height+3.042*k,z,span+.62,.17,d+.749,graphite,zinc)
    height+=ht
    if(i)roof(reuse,x0,height,z,span,d,true)
   }
  }
  if(j%4===1||j===15){
   let a=1.66+r()*.843,ht=5.117+6.032*r()
   for(let k=-1;k<=1;k++)silo(bank,x+k*2.169*a,-274.107,ht,a)
   box(late,x,ht+1.361,-274.107,a*5.392,.443,.894,iron,zinc)
   for(let k of [-1,1])box(late,x,ht+1.973,-274.107+k*.394,a*5.374,.062,.076,steel,zinc)
   box(late,x,ht+2.737,-274.107,1.263,2.611,2.16,earth,zinc)
   const H=h+r()*18+17
   rod(bank,[x+8,1,z-3],[x+8,H,z-3],1.323,earth,zinc,.77,16)
   for(let k=0;k<3;k++)rod(bank,[x+8,H-k*1.33,z-3],[x+8,H+.64-k*1.33,z-3],.876,k%2===0?0xa44a31:cream,zinc)
   orb(bank,x+8,H+.731,z-3,.239,.228,.232,0xff401f,running)
  }
 }
 for(let i=0;i<52;i++){
  const x=-274+i*10.9,z=-268.952+Math.sin(i*3.3)*.619
  rod(bank,[x,-.2,z],[x,3.733,z],.089,iron,zinc)
  box(bank,x,3.749,z,.53,.248,.384,i%3===0?0x99c7db:0xffaf64,lamp)
  box(bank,x,.194,z,10.924,1.656,1.97,0x58524c,zinc)
  for(let k=0;k<4;k++)box(bank,x-4.16+k*2.703,-.193,z+.938,.33,2.819,.308,0x674837,zinc)
 }
 bake(bank);bake(late);bake(reuse)
}
