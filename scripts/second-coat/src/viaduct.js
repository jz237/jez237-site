import {T,V,tex,group,mesh,box,board,rod,line,orb,bake,surface,shader,canvas,copy,rng,glow,scene,dated,animate,clamp,s,tau,mix} from './stage.js'
import {finishes} from './industrial.js'
import {noShadow,noMirror} from './renderer.js'
import {asphaltHeight as y0,highwayFleet} from './traffic.js'

const iron=0x43484a,pale=0xb5aa99,azure=0x4e6264,faded=0x637776,black=0x2a2b2c,rust=0x805037,pi=Math.PI
const rand=rng(34289)
function pavement(){
 return shader(`
 uniform sampler2D macadam,normalMap;
 void main(){
  vec2 q=P.xz+vec2(0.,49.);
  float z=abs(q.y);
  vec2 uv=q*.279;
  vec3 n=normalTex(normalize(N),uv,texture2D(normalMap,uv).rgb*2.-1.);
  vec3 al=pow(texture2D(macadam,uv).rgb,vec3(2.16));
  float chips=texture2D(macadam,q.yx*2.009).r;
  float oil=noise(q*vec2(.148,1.934));
  float centre=mix(1.993,4.967,step(3.47,z));
  float d=abs(z-centre+.04*sin(q.x*.413));
  float tread=1.-smoothstep(.02,.232+oil*.176,abs(d-.764));
  al*=vec3(.895,.874,.861)*(.817+oil*.225+chips*.313);
  al*=1.-.176*tread;
  float stripe=1.-smoothstep(.036,.057+.68*fwidth(z),abs(z-3.45));
  float ft=mod(q.x+.743,10.2);
  stripe*=smoothstep(.0,.05,ft)*(1.-smoothstep(3.05,3.12,ft));
  float white=1.-smoothstep(.042,.076+fwidth(z)*.49,abs(z-6.37));
  float yellow=1.-smoothstep(.043,.073+fwidth(z)*.49,abs(z-.512));
  float allow=.811+.149*oil-.45*smoothstep(.659,.824,noise(q*74.));
  al=mix(al,vec3(.776,.713,.624),max(white,stripe)*allow);
  al=mix(al,vec3(.932,.531,.069),yellow*allow);
  float joint=abs(mod(q.x,17.)-8.5);
  al*=1.-.68*(1.-smoothstep(.031,.061+.5*fwidth(q.x),joint));
  al*=.663+.337*smoothstep(.217,.941,min(6.91-z,z));
  float dark=1.-smoothstep(.006,.037+.6*fwidth(z),abs(d-1.41));
  al*=1.-.36*dark;
  vec3 v=normalize(cameraPosition-P),r=reflect(-v,n);
  float reflectivity=.018+.061*wet+.018*tread;
  float gloss=pow(max(0.,dot(lightDir,r)),37.);
  vec3 sunbeam=vec3(1.,.79,.57)*gloss*sun;
  vec3 a=al*lightAt(n)+reflectivity*(skyColor*.244+sunbeam);
  a+=vec3(.029,.024,.02)*(1.-smoothstep(.29,.72,sun))*exp(-pow(abs(mod(q.x+17.,34.)-17.)*.074,2.))*smoothstep(1.,3.,z);
  gl_FragColor=vec4(fog(a),1.);
 }`,{macadam:tex.tar,normalMap:tex['tar-n']})
}
function precast(){
 return shader(`
 uniform sampler2D slab,relief;
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  vec2 p=vec2(P.x+P.z*abs(n.x),P.y+P.z*abs(n.y));
  vec2 uv=p*vec2(.212,.349);
  vec3 al=pow(texture2D(slab,uv).rgb,vec3(2.2))*C;
  n=normalTex(n,uv,texture2D(relief,uv).rgb*2.-1.);
  float dirt=noise(p*vec2(6.4,1.543))*.54+.39*noise(p*vec2(14.,1.19))+.07*noise(p*45.);
  float joint=mod(p.x+.13,4.25);
  float crack=1.-smoothstep(.012,.032+fwidth(p.x)*.5,abs(joint-2.125));
  float skirt=1.-smoothstep(8.116,8.46+.193*dirt,P.y);
  float spotting=noise(p*vec2(2.9,3.46));
  al*=.918+spotting*.164-.36*skirt-.32*crack-.31*smoothstep(.618,.843,dirt);
  gl_FragColor=vec4(fog(al*lightAt(n)),1.);
 }`,{slab:tex.cement,relief:tex['cement-n']})
}
function shutter(g,x,y,z,w,h,d){
 const {zinc}=finishes()
 for(let a of [-1,1]){
  for(let b of [-1,1]){
   box(g,x+a*w*.515,y,z+b*d*.519,.158,h,.145,0x93714d,'oak')
  }
  for(let j=0;j<5;j++){
   box(g,x,y+h*(j/5-.423),z+a*d*.552,w+.29,.102,.108,0x865535,zinc)
   box(g,x+a*w*.553,y+h*(j/5-.412),z,.128,.116,d+.284,0x95684a,zinc)
  }
 }
}
function guideLamp(deck){
 const {zinc}=finishes()
 rod(deck,[0,8.68,0],[0,14.996,0],.119,0x7b817f,zinc,.076)
 rod(deck,[0,8.621,0],[0,9.34,0],.168,iron,zinc,.147)
 for(let y of [8.843,9.34,14.281])rod(deck,[0,y,0],[0,y+.08,0],y<10?.183:.112,iron,zinc)
 for(let k of [-1,1]){
  line(deck,[[0,14.26,0],[0,14.779,k*.224],[0,15.203,k*1.121],[0,15.499,k*2.849],[0,15.53,k*3.477]],.061,0x96958e,zinc,11)
  rod(deck,[0,13.87,0],[0,15.417,k*2.46],.026,0x7d7e7c,zinc)
  orb(deck,0,15.479,k*3.59,.257,.151,.517,0x787b77,zinc)
  orb(deck,0,15.387,k*3.64,.232,.118,.423,0xffcd88,finishes().lamps)
 }
}
function barrier(g,mat,z,k){
 const {zinc}=finishes()
 const cross=[[-.309,0],[-.301,.118],[-.159,.338],[-.122,.741],[-.084,.791],[.104,.791],[.122,.753],[.165,.149],[.174,-.087]]
 for(let i=0;i<cross.length-1;i++){
  let [a,b]=cross[i],[c,d]=cross[i+1]
  let face=board(g,0,y0+(b+d)/2,z+k*(a+c)/2,17,Math.hypot(a-c,b-d),mat,0,0xd2cdc1)
  face.rotation.x=Math.atan2(k*(c-a),d-b)
 }
 if(z!==0)for(let x of [-6.47,-2.22,2.031,6.27]){
  box(g,x,y0+.643,z-.134*k,.101,.104,.041,iron,zinc)
  box(g,x,y0+.638,z-.16*k,.071,.061,.018,0xe6cd74,finishes().lamps)
 }
}
function piers(site,x,i,t){
 let sub=group(site,x,0,-49)
 let footing=dated(group(sub),t-.72),posts=group(sub),beam=dated(group(sub),t+.53)
 const rebar=dated(group(sub),t-.642,t+.512)
 const form=dated(group(sub),t-.157,t+.595)
 for(let k of [-1,1]){
  const z=k*4.675
  box(footing,0,.102,z,3.683,.332,3.391,pale,'cement')
  box(footing,0,.321,z,2.561,.249,2.433,0x9d9588,'cement')
  for(let a of [-1,1]){
   for(let j=-2;j<=2;j++)rod(rebar,[j*.302,.212,z+a*.651],[j*.302,6.087,z+a*.651],.022,rust,'base',.022,5)
   for(let h=.47;h<6;h+=.576){
    box(rebar,0,h,z+a*.647,1.279,.04,.043,rust)
    box(rebar,a*.618,h,z,.042,.039,1.334,rust)
   }
  }
  shutter(form,0,3.123,z,1.58,5.532,1.533)
  const u=group(posts,0,0,z)
  box(u,0,3.124,0,1.517,5.767,1.513,0xc7bfaf,'cement')
  box(u,0,5.915,0,2.132,.628,2.374,pale,'cement')
  for(let k of [-1,1]){
   box(u,0,5.549,k*.832,1.498,1.181,.331,0xacaa9d,'cement').rotation.x=k*.468
   box(u,k*.747,3.196,0,.107,5.343,1.011,0xb2afa5,'cement')
  }
  bake(u)
 }
 box(beam,0,6.182,0,2.151,.649,13.911,0xd8d2c5,'cement')
 box(beam,0,6.484,0,2.243,.211,14.021,0xc1bcac,'cement')
 for(let k of [-1,1])for(let j=0;j<3;j++){
  box(beam,0,6.61,k*(1.087+j*2.421),1.22,.102,.644,iron)
  box(beam,0,6.682,k*(1.087+j*2.421),.958,.084,.477,black)
 }
 for(let a of [footing,rebar,form,beam])bake(a)
 animate(e=>{
  let f=clamp((e.year-t)/.51)
  posts.visible=f>.001
  posts.scale.y=Math.max(f,.001)
 })
 return [footing,posts,beam]
}
function span(site,x,i,start,pave,bar){
 const {zinc}=finishes()
 let section=group(site,x,0,-49)
 // A bay is assembled on finished bearing pads. In the time lapse the fixed
 // length beams arrive one at a time, followed by decking, parapets and lamps.
 for(let j=0;j<6;j++){
  let t=start+.064*j
  const girder=dated(group(section,0,0,(j<3?-1:1)*(1.087+(j%3)*2.421)),t)
  box(girder,0,7.192,0,16.962,.919,.122,azure,zinc)
  for(let y of [6.746,7.664])box(girder,0,y,0,16.969,.083,.527,faded,zinc)
  for(let q=-3;q<=3;q++){
   box(girder,q*2.619,7.224,0,.097,.896,.423,azure,zinc)
   if(Math.abs(i-9)<=3){
    for(let k of [-1,1])for(let y of [7.007,7.377])box(girder,q*2.619+.062,y,.121*k,.051,.094,.088,0x7d7e7c,zinc)
   }
  }
  bake(girder)
 }
 const cross=dated(group(section),start+.441)
 for(let j=-1;j<=1;j++)for(let k of [-1,1]){
  for(let a of [-1,1])rod(cross,[j*5.633,6.815,k*(2.275-1.172*a)],[j*5.633+.009,7.552,k*(2.275+1.172*a)],.05,azure,zinc,.05,6)
  box(cross,j*5.633,7.242,k*3.548,.119,.283,4.88,azure,zinc)
 }
 bake(cross)
 for(let j=0;j<3;j++){
  let slab=dated(group(section,-17/3+17/3*j,0,0),start+.529+j*.112)
  box(slab,0,7.884,0,17/3,.379,14.016,0xb6b2aa,'cement')
  bake(slab)
 }
 const highway=dated(group(section),start+.886)
 box(highway,0,8.066,0,17,.057,13.984,0x494a48)
 board(highway,0,y0,0,17,13.829,pave).rotation.x=-pi*.5
 for(let k of [-1,1]){
  box(highway,0,7.954,k*6.963,17,.276,.169,pale,bar)
  barrier(highway,bar,6.843*k,k)
  for(let x of [-5.6,0,5.6]){
   box(highway,x,7.826,k*6.944,.877,.228,.173,0x625e53,zinc)
   for(let i=-3;i<=3;i++)box(highway,x+i*.093,7.818,k*7.036,.052,.11,.013,black)
  }
 }
 box(highway,0,8.449,0,17,.676,.269,0xd0c9b5,bar)
 box(highway,0,8.201,0,17,.231,.467,0xa8a397,bar)
 box(highway,0,8.753,0,17,.112,.294,0xc8bfb1,bar)
 if(i%2)guideLamp(highway)
 bake(highway)
 return section
}

function blockade(){
 const {zinc}=finishes()
 const paint=shader(`
 void main(){
  vec3 n=normalize(N);
  float band=step(.49,fract((P.x+.78*P.y)*1.99));
  vec3 al=mix(vec3(.844,.19,.031),vec3(.911,.81,.663),band);
  al*=.807+.153*noise(P.xy*4.);
  gl_FragColor=vec4(fog(al*lightAt(n)),1.);
 }`)
 const notice=surface('base',canvas(512,324,(c,w,h)=>{
  c.fillStyle='#eee4cc';c.fillRect(0,0,w,h)
  c.lineWidth=6;c.strokeStyle='#272a28';c.strokeRect(14,14,w-28,h-28)
  copy(c,'ROAD',256,134,306,91,'#211f1b')
  copy(c,'CLOSED',256,277,429,101,'#211f1b')
 }))
 const alert=shader(`
 void main(){
  float f=smoothstep(.311,.58,sin(time*5.7+floor(P.x/4.)*.63));
  gl_FragColor=vec4(fog(vec3(.911,.218,.016)*(.52+f*1.714)),1.);
 }`)
 for(let i=0;i<29;i++){
  let x=-14+4.6*(i-13)
  const barrier=dated(group(scene,x,0,-41.718),1961.32+.023*i+(i%4)*.042,1970.81+.035*i)
  for(let k of [-1,1]){
   let bx=k*1.911
   for(let a of [-1,1])box(barrier,bx,.671,a*.247,.094,1.476,.108,0x826143,'oak').rotation.x=-a*.301
   box(barrier,bx,.209,0,.142,.084,1.219,rust,'oak')
   box(barrier,bx,1.468,0,.261,.218,.206,0xae7738,zinc)
   rod(barrier,[bx,1.724,-.098],[bx,1.724,.098],.171,0x816244,zinc,.166,16)
   rod(barrier,[bx,1.724,.098],[bx,1.724,.126],.146,0xeeb557,alert,.142,18)
   for(let j of [1.005,1.342])rod(barrier,[bx,j,.191],[bx,j,.212],.024,iron,zinc)
  }
  for(let j of [1.003,1.34])box(barrier,0,j,.124,4.583,.268,.109,pale,paint)
  if(i===13||i===3||i===24){
   box(barrier,0,1.811,.045,.11,1.141,.117,0x927357,'oak')
   box(barrier,0,1.923,.141,1.471,.944,.087,iron,zinc)
   board(barrier,0,1.923,.19,1.445,.921,notice)
  }
  if(i>=7&&i<=23){
   for(let j=0;j<2;j++){
    const x=j===0?-1.161:.646
    box(barrier,x,.016,1.45,.886,.021,.074,0xe69637)
    box(barrier,x,.018,1.45,.073,.024,.933,0xe69637)
   }
  }
  bake(barrier)
 }
}
export function viaduct(){
 const pave=pavement(),bar=precast()
 blockade()
 const ground=dated(group(),1962.419,1971.48)
 for(let j=0;j<38;j++){
  let x=rand()*91-47
  let h=.078+rand()*.256,w=2.638+3.27*rand()
  let z=-57.813-rand()*2.813
  box(ground,x,h,z,w,h*2,.408,j%2?0x756458:0x987951,'oak')
  if(j%3===0)for(let k of [-1,1])box(ground,x+w*.31*k,h,z,.071,h*2+.015,.426,black)
 }
 bake(ground)
 // Keep the build sequence in its independent timed pieces. Beyond it,
 // submit the identical completed geometry in three-span batches. The
 // temporary forms and reinforcing cages stay on the construction site.
 const site=dated(group(),1964.53,1970.51),completed=dated(group(),1970.51)
 const stretches=Array.from({length:6},()=>group(completed))
 for(let i=0;i<19;i++){
  let x=(i-9)*17
  const permanent=piers(site,x,i,1965.253+i*.163)
  if(i<18)permanent.push(span(site,x+8.5,i,1967.302+i*.136,pave,bar))
  const stretch=stretches[Math.min(5,Math.floor(i/3))]
  for(const node of permanent){
   node.updateWorldMatrix(true,true)
   node.traverse(part=>{
    if(!part.isMesh)return
    const copy=new T.Mesh(part.geometry.clone().applyMatrix4(part.matrixWorld),part.material)
    stretch.add(copy)
   })
  }
 }
 stretches.forEach(bake)
 continuation(completed,pave,bar)
 highwayFleet()
}

// Let the road disappear between the mill roofs beyond the playable area.
// These bays are distant enough that the fasteners and formwork are invisible.
function continuation(parent,pave,bar){
 const {zinc,masonry,steelGlass,tar}=finishes()
 for(let k of [-1,1]){
  let works=group(parent)
  for(let n=0;n<10;n++){
   let x=(170+34*n)*k
   box(works,x,7.664,-49,34,.811,14.061,iron,zinc)
   board(works,x,y0,-49,34,13.97,pave).rotation.x=-pi/2
   for(let z of [-55.891,-49,-42.106])box(works,x,8.456,z,34,.713,.314,pale,bar)
   for(let side of [-1,1]){
    const z=-49+side*4.675
    box(works,x,3.941,z,1.76,7.764,1.78,pale,bar)
    box(works,x,7.031,z,2.339,1.151,5.56,pale,bar)
   }
   if(n>3)continue
   rod(works,[x,8.52,-49],[x,15.23,-49],.112,iron,zinc,.078)
   for(let side of [-1,1]){
    rod(works,[x,14.927,-49],[x,15.521,-49+side*3.593],.077,iron,zinc)
    orb(works,x,15.473,-49+side*3.593,.256,.151,.514,0xffdb9f,finishes().lamps)
   }
  }
  // Recessed loading yards and brick workshops across the outer blocks.
  for(let j=0;j<9;j++){
   const x=k*(76.51+j*26.182)
   for(let side of [-1,1]){
    if(side<0&&j<4)continue
    let z=-49+side*(18.6+(j%3)*1.42)
    const floors=[2,3,4,2,3,2,4,3,4][j],h=floors*3.723
    const w=21.872-(j%4)*1.441
    box(works,x,h*.5,z,w,h,11.88,0xdebc9d,masonry)
    box(works,x,h,z,w+.418,.347,12.497,0x937255,zinc)
    box(works,x,h+.173,z,w-.387,.061,11.422,0x8b8175,tar)
    for(let s=0;s<floors;s++){
     for(let col of [-1,1]){
      board(works,x+k*(w*.5+.078),1.976+s*3.71,z+col*2.586,3.872,2.192,steelGlass,k*pi*.5,new T.Color(.17+.166*s,.592,.512))
      board(works,x-k*(w*.5+.078),1.976+s*3.71,z+col*2.586,3.872,2.192,steelGlass,-k*pi*.5,new T.Color(.17+.166*s,.592,.512))
     }
     for(let col=-1;col<=1;col++)board(works,x+col*w*.312,1.883+s*3.712,z-side*6.014,w*.257,2.318,steelGlass,side>0?pi:0,new T.Color(.37+.19*col,.659,.424))
    }
    for(let i of [-1,1]){
     let a=x+w*.34*i
     box(works,a,h+.87,z,1.31,1.728,1.195,0xc39c8c,masonry)
     box(works,a,h+1.637,z,1.481,.231,1.385,iron,zinc)
    }
    if(j%3===0){
     let height=19+(j%5)*2.87
     rod(works,[x,0,z+side*8],[x,height,z+side*8],1.44,0xcf9672,masonry,.75,12)
     rod(works,[x,height-.611,z+side*8],[x,height+.69,z+side*8],.831,iron,zinc,.837,12)
    }
   }
  }
  bake(works)
 }
}
