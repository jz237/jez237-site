import {group,box,rod,orb,bake,shader,surface,canvas,animate,rng} from './stage.js'
import {finishes} from './industrial.js'
const ink=0x253037,graphite=0x37434b,rust=0x93462b,cream=0xe5ddbe,steel=0x6d706d,gold=0xba732b
const shades=[0xba5230,0x98703a,0x23526a,0x5b6571,0x869997,0x84473a,0x984332,0xccbea0,0x365a4c]
const random=rng(532)
const paint=[]
function containerSteel(quay){
 const id=+quay
 if(paint[id])return paint[id]
 const codes=canvas(768,320,c=>{
  c.fillStyle='#000';c.fillRect(0,0,768,320)
  c.fillStyle='#fff';c.font='700 16px Mono';c.fillText('FSCU 914632  1',546,34)
  c.fillText('22G1',646,55)
  c.fillRect(658,68,26,13);c.fillRect(689,68,26,13)
  c.font='bold 30px Barlow';c.fillText('PORT   /   06',52,61)
  c.fillRect(51,73,134,5);c.fillRect(51,82,81,3)
  c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(641,236,64,45)
  c.font='700 12px Mono';c.fillText('2.59 M',650,262)
  for(let i of [27,696]){
   c.fillRect(i,16,39,7);c.fillRect(i,293,39,7)
  }
 })
 const mat=shader(`
 uniform sampler2D stencil;
 void main(){
  vec3 n=normalize(N);
  bool lid=abs(n.y)>.81;
  bool end=!lid&&abs(n.`+(quay?'z':'x')+`)>.837;
  vec2 uv=st;
  float x=`+(quay?'lid?uv.y:uv.x':'uv.x')+`;
  vec2 margin=.5-abs(uv-.5);
  vec2 q=fwidth(uv);
  float mask=smoothstep(.004,.022,margin.x)*smoothstep(.011,.044,margin.y);
  float r=fract(x*(end?8.:21.));
  float ridge=smoothstep(.08,.34,r)*(1.-smoothstep(.746,.897,r));
  float emboss=1.-smoothstep(.014,.046,fwidth(x));
  float shade=1.+mask*(ridge-.59)*emboss*.582;
  float chip=noise(uv*vec2(33.,15.))*.74+.26*noise(uv*vec2(26.,6.));
  float streak=smoothstep(.499,.92,noise(uv*vec2(32.,3.)))*(.91*uv.y+.09);
  float stain=smoothstep(.629,.84,chip+.27*streak);
  vec3 al=mix(C,vec3(.167,.055,.023),stain*.763)*(.693+.347*chip);
  if(end){
   float rod=abs(fract(uv.x*4.-.5)-.5);
   float rib=(1.-smoothstep(.03,.11+q.x,rod))*mask;
   al=mix(al,vec3(.377,.322,.247),.863*rib);
   shade*=.66+.34*smoothstep(.0,.034,abs(uv.x-.5));
  }
  if(!lid){
   float letters=texture2D(stencil,st).r;
   al=mix(al,vec3(.824,.789,.687),letters*.844);
  }
  vec3 light=lightAt(n)*.744+vec3(.124,.124,.157);
  if(!lid)light+=vec3(.198,.113,.068)*(.379+.621*uv.y);
  float edge=.44+.56*smoothstep(.001,.032,min(margin.x*2.1,margin.y));
  gl_FragColor=vec4(fog(al*shade*light*edge),1.);
 }`,{stencil:codes})
 return paint[id]=mat
}
export function stack(g,x,y,z,quay=false){
 const tint=shades[Math.floor(random()*shades.length)]
 box(g,x,y,z,quay?2.42:6.064,2.562,quay?6.064:2.42,tint,containerSteel(quay))
 const {zinc}=finishes()
 if(!quay&&Math.abs(z)>=4.9){
  const edge=z+Math.sign(z)*1.214
  for(let k of [-1,1]){
   box(g,x+3.004*k,y,edge,.061,2.53,.078,tint,zinc)
   box(g,x,y+1.247*k,edge,6.066,.049,.034,tint,zinc)
  }
  if(x<21)for(let k of [-1,1]){
   box(g,x+3.008*k,y+1.192,edge,.122,.171,.094,steel,zinc)
  }
 }
}
export function shipDetails(g,bridge,early){
 const {zinc}=finishes()
 const rail=(a,b,r=.041,c=cream,host=g)=>rod(host,a,b,r,c,zinc,r,6)
 const bulb=surface('litAlways',null,1.932)
 for(let k of [-1,1]){
  for(let j=0;j<3;j++){
   let y=6.305+2.36*j
   for(let x=-4.46;x<4.76;x+=1.11)rail([x,y,6.29*k],[x,y+.82,6.29*k],.037,cream,bridge)
   for(let h of [.429,.827])rail([-4.49,y+h,6.29*k],[4.63,y+h,6.29*k],.034,cream,bridge)
   let u=(-1)**j
   for(let a of [-1,1])rail([-1.6*u,y,5.748*k+.26*a],[1.6*u,y+2.36,5.748*k+.26*a],.064,graphite,bridge)
   for(let i=0;i<10;i++)box(bridge,((i/9)-.5)*3.21*u,y+i*.253,5.748*k,.296,.07,.618,steel,zinc)
  }
  for(let x of [-3.953,3.952])rail([x,4.41,5.545*k],[x,13.14,5.545*k],.071,steel,bridge)
  box(bridge,0,12.891,6.229*k,8.758,.194,.682,ink,zinc)
  for(let i=0;i<8;i++)rail([-4.188+i*1.207,12.934,6.094*k],[-4.188+i*1.207,14.497,6.263*k],.071,graphite,bridge)
  for(let i=0;i<4;i++){
   rail([4.638,14.571,k*(1.481*i+.342)],[4.638,15.526,k*(1.481*i+.342)],.042,steel,bridge)
   rail([-4.63,14.571,k*(1.481*i+.342)],[-4.63,15.526,k*(1.481*i+.342)],.042,steel,bridge)
  }
  for(let side of [-1,1])rail([4.632*side,15.511,0],[4.632*side,15.511,k*5.609],.048,steel,bridge)
  rail([-4.632,15.511,k*5.609],[4.632,15.511,k*5.609],.048,steel,bridge)
  rail([2.149,14.662,k*3.795],[2.149,15.941,k*3.795],.104,cream,bridge)
  orb(bridge,2.149,16.091,k*3.795,.486,.571,.486,cream,zinc)
  rail([-1.848,15.846,2.67+.659*k],[-1.848,19.658,2.67+.659*k],.514,ink,bridge)
  rail([.14,14.565,4.131*k],[.14,19.062,4.131*k],.053,steel,bridge)
  for(let j=0;j<6;j++){
   let x=-30+j*10.79
   box(g,x,4.652,k*6.553,1.263,.208,.61,graphite,zinc)
   for(let a of [-1,1])rail([x+.372*a,4.743,k*6.54],[x+.372*a,5.144,k*6.54],.139,ink)
  }
  for(let i=0;i<36;i++){
   let x=-35+i*1.821
   let z=7.272-.149*Math.max(0,Math.abs(x-5)-35)
   rail([x,4.42,k*z],[x,5.484,k*z],.044,cream)
  }
  for(let j=0;j<6;j++){
   let x=-37.68+j*13.473
   let z=6.97*k
   rail([x,4.4,z],[x,6.624,z],.066,graphite)
   rail([x,6.594,z],[x,6.594,z-.427*k],.064,steel)
   box(g,x,6.457,z-.334*k,.356,.091,.253,0xf6c279,bulb)
  }
  for(let anchor of [-39,32]){
   let w=anchor<0?3.187:2.978,y=anchor<0?4.501:5.103
   box(g,anchor,y,w*k,2.862,.325,2.18,steel,zinc)
   for(let d of [-1,1]){
    rail([anchor-.718*d,y,w*k],[anchor-.718*d,y+1.086,w*k],.387,graphite)
    rail([anchor-.718*d,y+.886,w*k],[anchor-.718*d,y+1.24,w*k],.524,cream)
   }
  }
 }
 for(let y of [16.55,18.03,19.746])rail([-.016,y,0],[1.971,y,0],.104,steel,bridge)
 const array=group(bridge,0,20.425,0)
 box(array,0,.14,0,.241,.277,3.428,cream,zinc)
 rod(array,[0,-.27,0],[0,.153,0],.318,graphite,zinc)
 bake(array)
 animate(e=>{array.rotation.y=e.time*2.13})
 if(!early){
  for(let i=0;i<9;i++){
   const x=-22.973+i*6.483
   const h=[2,3,3,2,4,3,3,3,2][i]
   for(let k=-2;k<=2;k++){
    const rows=h-((Math.abs(k)===2&&(i+k)%3===0)?1:0)
    for(let j=0;j<rows;j++)stack(g,x,5.732+j*2.595,k*2.483)
    if(Math.abs(k)===2)for(let side of [-1,1]){
     const a=x+side*3.088
     rail([a,4.398,k*2.977],[a,4.37+2.6*rows,k*3.082],.049,graphite)
     if(rows>1)rail([a,4.552,k*3.016],[a-side*2.158,7.048,k*3.091],.033,steel)
    }
   }
  }
 }
}
