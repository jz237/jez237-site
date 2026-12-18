import {T,scene,group,box,rod,board,orb,line,bake,shader,surface,s,mix} from './stage.js'
import {rounded,contact} from './transit.js'
import {finishes} from './industrial.js'

// The final shot travels out past the left guard. Both sets of links have
// fixed lengths. Their outboard pins travel along the two tracks on the base.
export function platform(){
 const gunmetal=0x343a3e,iron=0x595b58,ink=0x1c2023,amber=0xb26322,silver=0x948a72
 const links=group(scene,.467,0,-7.082),cage=group(links,0,5.453)
 const {zinc}=finishes(),arms=[]
 const coat=shader(`
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  vec2 q=abs(n.y)>.71?P.xz:vec2(P.x+.92*P.z,P.y);
  float patchy=noise(q*27.)*.47+noise(q*49.)*.31+noise(q*148.)*.22;
  float scar=smoothstep(.714,.885,patchy);
  vec3 v=normalize(cameraPosition-P);
  vec3 r=reflect(-v,n);
  vec3 al=mix(C*(.73+.386*patchy),vec3(.148,.127,.096),scar);
  vec3 lamp=lightAt(n);
  vec3 lit=al*(.63*lamp/(1.+lamp*.174)+.049);
  lit+=skyColor*(.047+.147*pow(1.-abs(dot(n,v)),3.))*smoothstep(.02,.44,r.y);
  lit+=vec3(.054,.041,.028)*pow(max(0.,dot(r,normalize(vec3(.52,.7,.47)))),18.);
  gl_FragColor=vec4(fog(lit),1.);
 }`)
 const grip=shader(`
 void main(){
  vec2 q=vec2(P.x+P.z,P.x-P.z)*24.;
  vec2 d=abs(fract(q)-.5);
  float bump=1.-smoothstep(.8,1.23,length(d*vec2(2.41,9.2)));
  float grain=.34*noise(P.xz*148.)+.26*noise(P.xz*17.)+.4*noise(P.xz*3.);
  float lip=1.-smoothstep(.0,.132,min(1.278-abs(P.x-.467),.763-abs(P.z+7.082)));
  float pattern=(bump-.25)*(1.-smoothstep(.23,1.2,length(fwidth(q))));
  vec3 steel=vec3(.077,.086,.079)*(.67+grain*.78+pattern*.84);
  vec3 shade=lightAt(vec3(0.,1.,0.));
  gl_FragColor=vec4(fog(steel*(.53*shade/(1.+shade*.15)+.066)*(1.-lip*.66)),1.);
 }`)
 contact(links,0,0,2.747,1.467,.161)
 rounded(links,0,.56,0,2.322,.49,1.231,.059,gunmetal,coat)
 box(links,0,.811,0,2.315,.126,1.151,iron,zinc)
 for(let k of [-1,1]){
  box(links,0,.524,.621*k,1.324,.372,.031,amber,coat)
  for(let i=0;i<7;i++)box(links,-.522+i*.047,.522,.642*k,.019,.212,.014,ink,coat)
  for(let x of [-.879,.879]){
   const hub=(a,b,r,c,m=coat)=>rod(links,[x,.413,a*k],[x,.413,b*k],r,c,m,r,24)
   hub(.499,.728,.257,0x202123,'rubber')
   hub(.697,.739,.155,iron)
   hub(.728,.751,.089,amber)
   for(let i=0;i<6;i++){
    let u=x+.091*Math.cos(i*Math.PI/3),v=.413+.091*Math.sin(i*Math.PI/3)
    rod(links,[u,v,.74*k],[u,v,.755*k],.014,ink,zinc)
   }
  }
 }
 bake(links)
 const a=1.292,b=.77,h=1.037
 box(cage,0,-.099,0,a*2+.013,.184,b*2+.014,gunmetal,coat)
 board(cage,0,-.004,0,a*2,b*2,grip).rotation.x=-Math.PI*.5
 const rail=(u,v,w=.021,c=amber)=>rod(cage,u,v,w,c,coat,w,12)
 for(let k of [-1,1]){
  const x=a*k,z=b*k
  box(cage,0,-.16,z,a*2+.013,.063,.029,iron,coat)
  box(cage,0,.046,z,a*2,.146,.024,amber,coat)
  box(cage,x,.046,0,.027,.146,b*2,amber,coat)
  box(cage,0,-.201,k*.459,2.388,.105,.204,iron,coat)
  box(cage,0,-.232,.575*k,2.322,.03,.029,ink,coat)
  rail([x,.113,0],[x,h,0],.017)
  rail([x,.533,-b],[x,.533,b],.018)
  rail([x,h,-b+.069],[x,h,b-.069])
  rail([-a,h,z],[a,h,z])
  rail([-a,.54,z],[a,.54,z],.017)
  for(let m of [-1,1]){
   let p=x*m
   rail([p,.004,z],[p,h-.056,z])
   line(cage,[[p,h,z],[p,h,z-k*.028],[p,h,z-k*.056],[p,h,z-k*.087]],.021,amber,coat,4)
   line(cage,[[p,h-.094,z],[p,h-.043,z],[p,h-.015,z-k*.014],[p,h,z-k*.036],[p,h,z-k*.106]],.021,amber,coat,9)
   for(let d of [.129,.534]){
    rail([p,d-.031,z],[p,d+.031,z],.027,iron)
    rail([p,d,z],[p,d,z+k*.033],.009,silver)
   }
   for(let d of [.037,-.091])for(let j=0;j<7;j++){
    let c=(.069+j*.187)*m
    rail([c,d,z],[c,d,z+.018*k],.008,silver)
   }
  }
  for(let j=0;j<9;j++)rail([x,-.081,(j-4)*.176],[x+k*.022,-.081,(j-4)*.176],.008,silver)
  for(let i=0;i<5;i++){
   let u=x*.874+i*k*.041
   box(cage,u,.04,z+.0131*k,.019,.143,.0021,0x202326,coat).rotation.z=-.29
  }
  // Two clamp sockets and spacers on either side of the sliding gate.
  let p=k*.926
  rail([p,.113,b],[p,h,b],.019,amber)
  for(let d of [.13,.535,.96])rail([p,d-.041,b],[p,d+.041,b],.027,gunmetal)
  for(let side of [-1,1])box(cage,p+side*.034,-.075,b+.008,.044,.123,.038,gunmetal,coat)
 }
 // Control pod with a rubber bellows, lever and stop button.
 rounded(cage,1.204,.9,.291,.316,.177,.383,.022,gunmetal,coat)
 rounded(cage,1.204,.992,.291,.278,.015,.337,.004,iron,coat)
 for(let j=0;j<5;j++)rail([1.184,.993+j*.009,.354],[1.184,1.002+j*.009,.354],.046-.004*j,ink)
 rail([1.184,1.024,.354],[1.17,1.095,.354],.009,ink)
 orb(cage,1.17,1.105,.354,.024,.036,.024,ink,coat)
 rail([1.209,1,.204],[1.209,1.026,.204],.029,0xac2813)
 line(cage,[[1.218,.841,.346],[1.204,.763,.343],[1.264,.61,.204],[1.274,.554,.02],[1.274,.091,.005]],.011,ink,coat,14)
 bake(cage)
 const length=2.188,minY=.836,maxY=5.261
 for(let j=0;j<4;j++){
  for(let k of [-1,1]){
   const layer=group(links)
   for(let side of [-1,1]){
    const z=side*(.486+k*.045)
    box(layer,0,0,z,length,.14,.079,iron,coat)
    box(layer,0,-.042,z+.041*side,length-.19,.008,.006,gunmetal,coat)
    for(let x of [-length*.5,0,length*.5]){
     rod(layer,[x,0,z-.042],[x,0,z+.042],.07,iron,coat,.07,12)
     if(k===1){
      rod(layer,[x,0,.363*side],[x,0,.597*side],.051,gunmetal,coat,.051,14)
      rod(layer,[x,0,.597*side],[x,0,.612*side],.033,silver,coat,.033,8)
     }
    }
   }
   if(k<0)rod(layer,[0,0,-.437],[0,0,.437],.041,iron,coat)
   bake(layer)
   arms.push({layer,j,k})
  }
 }
 return (t,shown)=>{
  links.visible=shown&&t>=598
  if(!links.visible)return 0
  const rise=s(603.85,611.69,t)
  const dy=mix(.193,(maxY-minY)/4,rise)
  cage.position.y=minY+4*dy+.192
  for(let {layer,j,k} of arms){
   layer.position.y=minY+dy*(j+.5)
   layer.rotation.z=k*Math.asin(dy/length)
  }
  return cage.position.y-5.453
 }
}
