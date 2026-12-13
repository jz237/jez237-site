import {T,V,tex,scene,group,box,board,line,rod,orb,mesh,shader,surface,canvas,copy,glow,bake,rng,animate,dated,tau,s,clamp} from './stage.js'
import {finishes,flattentree,glazing,stopPipe} from './industrial.js'
import {contact,rounded} from './transit.js'
import {noShadow,noMirror} from './renderer.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const pi=Math.PI,rand=rng(173829),ink=0x292928,grey=0x57534a,rust=0x78442c,brown=0x684734,sand=0xb9a586
const half=5.982
function partySurface(){
 // The clean risers are negative space in the sooty plaster. Erode the edges
 // in wall coordinates, leaving the brick bond continuous under every layer.
 return shader(`
 uniform sampler2D redBrick,bump,plaster;
 float rectangle(vec2 point,vec2 center,vec2 size,float softness){
  vec2 d=abs(point-center)-size*.5;
  return 1.-smoothstep(-softness,softness,max(d.x,d.y));
 }
 float hydrangea(vec2 p){
  p*=vec2(5.14,4.37);
  vec2 q=fract(p)-.5;
  float t=atan(q.y,q.x);
  float petal=length(q)-.115-.049*cos(6.*t)-.013*sin(t*2.);
  float posy=(1.-smoothstep(.038,.061,abs(petal)))*smoothstep(.052,.086,length(q));
  posy+=.86*(1.-smoothstep(.022,.046,length(q)));
  float leaf=length((abs(q)-vec2(.291,.307))*vec2(1.84,1.104));
  float vein=abs(abs(q.x)-abs(q.y)-.016*sin(q.y*21.));
  float stem=1.-smoothstep(.009,.024,vein);
  float leafMask=1.-smoothstep(.087,.138,leaf);
  float loop=smoothstep(.297,.422,length(q))*(1.-smoothstep(.013,.029,abs(length(q)-.412)));
  return posy*.84+(leafMask*.521+stem*.315+loop*.312);
 }
 void main(){
  vec2 p=vec2(4.-P.x,P.y);
  vec2 uv=P.xy/1.08;
  vec3 n=normalize(N);
  vec3 brickNormal=normalTex(n,uv,texture2D(bump,uv).rgb*2.-1.);
  vec3 bricks=pow(texture2D(redBrick,uv).rgb,vec3(2.2));
  vec3 lime=pow(texture2D(plaster,p*.514).rgb,vec3(2.2));
  float coarse=noise(p*1.28);
  float medium=noise(p*6.27);
  float salt=noise(p*29.3);
  float fine=noise(p*167.);
  float wetline=pow(noise(p*vec2(36.,1.31)),1.4);
  float loss=coarse*.269+medium*.311+salt*.258+fine*.164;
  float ragged=(medium-.5)*.126+(salt-.5)*.064+(fine-.5)*.021;
  float border=rectangle(p,vec2(.08,3.225),vec2(10.528,6.212),.022);
  float hole=rectangle(p,vec2(-.66,4.676),vec2(1.533,1.962),.042);
  float deposit=(.57+coarse*.336+fine*.09)*border;
  // Worn glazed brick and shallow recesses in the remaining render.
  vec3 al=bricks*vec3(.898,.727,.639)*(.831+.37*coarse);
  float bond=smoothstep(.036,.177,dot(bricks,vec3(.3,.48,.22)));
  vec3 skim=mix(vec3(.379,.277,.183),vec3(.57,.473,.339),coarse)*lime;
  float mottled=smoothstep(.36,.77,loss-.016*wetline);
  float ghost=border*(.207+.59*mottled);
  al=mix(al,skim*(.73+bond*.22),ghost);
  float siding=rectangle(p+ragged*.37,vec2(.041,3.144),vec2(10.499,.244),.024);
  al=mix(al,vec3(.325,.243,.169)*lime,siding*.914);
  float cut=rectangle(p+vec2(0.,ragged*.27),vec2(.16,6.297),vec2(10.411,.218),.061);
  al=mix(al,vec3(.287,.211,.157)*lime,cut*.733);
  // A faint stair pitch below the actual imprint of each tread and riser.
  vec2 root=vec2(-4.454,.163);
  vec2 stair=(p+vec2(ragged*.359,ragged*.287)-root)/vec2(.333,.192);
  float stepNo=floor(stair.x);
  float rising=smoothstep(-.012,.02,stair.x)*(1.-smoothstep(15.978,16.03,stair.x));
  float stairHeight=stair.y-stepNo;
  float stringer=smoothstep(-1.83,-1.69,stair.y-stair.x);
  float stairs=(1.-smoothstep(.968,1.037,stairHeight))*stringer*rising;
  stairs*=smoothstep(.095,.202,p.y);
  float timber=(1.-smoothstep(.092,.291,abs(stair.y-stair.x+1.571)))*rising;
  float tread=(1.-smoothstep(.019,.086,abs(stairHeight-.864)))*rising;
  vec3 old=vec3(.86,.753,.57)*lime*(.749+.23*bond);
  al=mix(al,old,stairs*(.771+.17*salt));
  al=mix(al,vec3(.129,.078,.044)*lime,.416*timber+.265*tread);
  float rail=1.-smoothstep(.008,.029,abs(p.y-.939-(p.x+4.31)*.577-ragged*.036));
  al*=1.-rail*rising*.52;
  // The kitchen cabinets sheltered the plaster, with thin dark fixing marks.
  float repeatPos=mod(p.x-1.416,.753);
  float boxes=rectangle(p+vec2(0.,ragged*.131),vec2(3.299,2.116),vec2(3.765,1.139),.013);
  float joint=smoothstep(.006,.021,min(repeatPos,.753-repeatPos));
  float mould=1.-smoothstep(.025,.092,min(fract(p.y*7.5),fract(p.x*7.5)));
  float backsplash=rectangle(p+ragged*.461,vec2(3.353,1.168),vec2(3.872,.656),.072);
  al=mix(al,vec3(.376,.352,.234)*lime*(1.-.35*mould),backsplash*(.64+.23*salt));
  al=mix(al,vec3(.838,.734,.533)*lime*(.884+.112*medium),boxes*(.331+.613*joint));
  // Wallpaper torn at seams. A narrow light edge catches on the raised paper.
  float strip=floor((p.x+.461)/.527);
  float seam=fract((p.x+.461)/.527);
  float top=6.133-.32*h(vec2(strip,1.497))-.061*wetline;
  float bottom=3.297+.483*h(vec2(strip,3.562))+.312*noise(vec2(p.x*1.83,3.659));
  float cover=rectangle(p+vec2(ragged,0.),vec2(-.741,4.712),vec2(8.191,2.617),.016);
  float tear=min(min(p.y-bottom,top-p.y)+ragged*1.537,.583-loss+(h(vec2(strip,4.411))-.5)*.44);
  float paper=smoothstep(-.008,.01,tear)*cover*(1.-hole);
  float fibers=smoothstep(-.022,-.009,tear)*(1.-smoothstep(-.006,.021,tear))*cover;
  float printStrength=1.-smoothstep(9.,26.,distance(P,cameraPosition));
  vec3 color=mix(vec3(.52,.475,.298),vec3(.611,.536,.341),h(vec2(strip,1.2)))*lime;
  color*=1.-smoothstep(.438,.711,wetline)*.184;
  float ornament=hydrangea(p)*printStrength;
  color=mix(color,vec3(.122,.137,.071)*lime,ornament*.673);
  color*=.761+.239*smoothstep(.0,.013,min(seam,1.-seam));
  al=mix(al,color,paper);
  al+=vec3(.097,.074,.048)*fibers;
  float chalk=smoothstep(.619,.72,noise(p*vec2(1.91,2.43))*.57+salt*.27+.16*wetline);
  al+=.034*chalk+.018*fine;
  float joist=(1.-smoothstep(.052,.098,abs(mod(p.x+.04,.41)-.205)))*(1.-smoothstep(.079,.137,abs(p.y-3.14)));
  al*=1.-.674*joist*border;
  float oldSill=rectangle(p,vec2(-.66,3.626),vec2(1.881,.246),.09);
  al*=1.-.53*oldSill;
  al*=1.-.36*(1.-smoothstep(.08,.487+wetline*.46,p.y));
  n=normalize(mix(brickNormal,n,max(paper,stairs)*.856+ghost*.087));
  vec3 col=al*(lightAt(n)+vec3(.051,.039,.024)*waterfront);
  gl_FragColor=vec4(fog(col),1.);
 }`,{redBrick:tex.brick,bump:tex['brick-n'],plaster:tex.plaster})
}

function sillStone(){
 return shader(`
 uniform sampler2D stone,relief;
 void main(){
  vec3 n=normalize(N);
  vec2 p=abs(n.y)>.51?P.xz:vec2(P.x+P.z*abs(n.x),P.y);
  vec2 uv=p/1.181;
  vec3 al=pow(texture2D(stone,uv).rgb,vec3(2.2))*C;
  vec3 grain=texture2D(relief,uv).rgb*2.-1.;
  grain.xy*=.721;
  n=normalTex(n,uv,grain);
  float r=noise(p*vec2(49.,18.14));
  float damp=noise(p*vec2(23.41,2.71));
  float marble=noise(p*vec2(4.2,16.31)+.316*noise(p*8.4));
  float lichen=smoothstep(.62,.884,.39*r+.61*marble);
  float dirt=smoothstep(.25,.53,abs(P.z+20.153));
  float stain=.46*noise(p*138.)+.54*r;
  float chip=smoothstep(.69,.743,.58*noise(p*142.)+.42*r);
  al*=.72+.27*stain+.164*marble-.24*chip;
  al=mix(al,vec3(.127,.139,.074)*(.6+.71*damp),lichen*.534);
  al*=1.-.46*dirt;
  al*=.89+.21*max(n.y,0.);
  vec3 color=al*lightAt(n);
  gl_FragColor=vec4(fog(color),1.);
 }`,{stone:tex.cement,relief:tex['cement-n']})
}
function plinth(g,x,y,z,w,h,d,c,mat){
 const geo=new RoundedBoxGeometry(w,h,d,4,Math.min(h*.166,.026))
 const p=geo.attributes.position
 for(let j=0;j<p.count;j++){
  let a=p.getX(j),b=p.getY(j),t=p.getZ(j)
  let l=Math.sin(113*a+17*b+51*t)*Math.sin(467*a+42*b-118*t)
  let edge=s(.83,.99,Math.max(Math.abs(2*a/w),Math.abs(2*t/d)))
  p.setXYZ(j,a+l*.0026,b+.00418*edge*l,t+.003*l*edge)
 }
 return mesh(g,geo,mat,c,x,y,z)
}
function windowRemains(wall){
 const {zinc}=finishes()
 const ledge=sillStone()
 const g=group(wall,-.66,0,0)
 const infill=shader(`
  uniform sampler2D rebrick,grain;
  void main(){
   vec3 n=normalize(N);
   vec2 q=P.xy;
   vec2 uv=(q+vec2(.379,.147))/1.083;
   n=normalTex(n,uv,texture2D(grain,uv).rgb*2.-1.);
   vec3 clay=pow(texture2D(rebrick,uv).rgb,vec3(2.2));
   float salt=noise(q*27.21)*.31+.38*noise(q*4.33)+.31*noise(q*128.);
   float lime=smoothstep(.332,.74,salt)*.164;
   vec3 al=mix(clay,vec3(dot(clay,vec3(.373,.412,.215))),.432)*vec3(.831,.78,.741)+vec3(.79,.68,.51)*lime;
   float shelter=1.-smoothstep(.377,.502,max(abs(st.x-.5),abs(st.y-.5)));
   float moss=1.-smoothstep(.01,.122+salt*.094,st.y);
   al*=.636+.31*shelter-.31*moss;
   gl_FragColor=vec4(fog(al*lightAt(n)),1.);
  }`,{rebrick:tex.brick,grain:tex['brick-n']})
 box(g,0,4.651,.006,1.481,1.893,.063,0x311f13)
 board(g,0,4.643,.042,1.351,1.793,infill)
 for(let k of [-1,1]){
  box(g,k*.684,4.641,.059,.071,1.798,.094,0x715845,'oak')
  box(g,k*.718,4.649,.098,.038,1.836,.071,0x8c765c,'oak')
  box(g,k*.661,4.644,.126,.036,1.789,.049,0x554839,'oak')
  for(let i=0;i<8;i++){
   let y=3.866+i*.223
   if(i%3!==2){
    box(g,k*.677,y,.157,.031,.083,.01,0x463d32,zinc)
    rod(g,[k*.676,y+.013,.159],[k*.676,y+.013,.171],.006,0x9a8162,zinc)
   }
  }
 }
 box(g,0,5.519,.061,1.452,.116,.108,0x78644a,'oak')
 box(g,0,5.485,.093,1.396,.044,.122,0x413629,'oak')
 plinth(g,0,5.704,.058,1.79,.224,.205,0xb6a68c,ledge)
 // Cap and underside return are separate stone courses. The flat centre
 // of the cap is exactly 3.756 m above street datum.
 plinth(g,0,3.673,.241,1.792,.166,.544,0xd3c4a5,ledge)
 plinth(g,0,3.566,.181,1.671,.079,.379,0xad9b82,ledge)
 for(let k of [-1,1]){
  plinth(g,k*.592,3.471,.128,.216,.244,.279,0xab9c85,ledge)
  box(g,k*.587,3.428,.197,.181,.213,.111,0xb5ab91,ledge).rotation.x=.587
 }
 for(let j=0;j<16;j++){
  let t=j/15
  const x=-.63+.076*t+.008*Math.cos(j*2.37),z=.161+t*.351
  const a=-.63+.076*(j+1)/15+.008*Math.cos((j+1)*2.37)
  rod(g,[x,3.7564,z],[a,3.7564,z+.024],.00091,0x736456,'base',.00091,5)
 }
 for(let j=0;j<32;j++){
  let px=(rand()-.5)*1.471
  const p=rand()*.014+.002
  if(Math.abs(px)<.188)continue
  let chip=mesh(g,new T.DodecahedronGeometry(1),ledge,j%2?0xb9ad91:0xcab795,px,3.756,.135+rand()*.114,p*1.822,p*.432,p)
  chip.rotation.y=rand()*pi
 }
 flattentree(g)
}
export function rearRoom(){
 const {masonry,tar,zinc}=finishes()
 let old=group(scene,4,0,-22)
 box(old,0,3.172,0,11.88,6.31,4.746,0xd7a081,masonry)
 box(old,0,6.373,0,12.04,.107,4.933,0xa7a4a0,tar)
 const oldFace=group(old,0,0,-2.381,pi)
 for(let j=0;j<5;j++){
  let x=j*2.31-4.67
  glazing(oldFace,x,4.58,.071,1.122,1.933,.193+j*.178,3,4)
  box(oldFace,x,3.573,.054,1.413,.122,.221,sand,'cement')
  box(oldFace,x,5.624,.051,1.366,.167,.17,sand,'cement')
  for(let k of [-1,1])box(oldFace,x+k*.581,4.598,.049,.093,1.986,.091,brown,'oak')
  if(j!==2)glazing(oldFace,x,1.671,.063,1.074,1.461,.192+j*.083,3,3)
 }
 box(oldFace,0,6.19,.08,11.993,.216,.199,brown,'oak')
 box(oldFace,0,1.306,.061,1.245,2.572,.179,0x665541,'oak')
 stopPipe(oldFace,5.801,.42,.193,5.913)
 flattentree(oldFace);bake(old)
 animate(e=>{old.scale.y=(1-s(1969,1973,e.year))*(e.evac??1);old.visible=old.scale.y>.001})
 const face=dated(group(scene,4,0,-19.652,pi),1971)
 board(face,0,5.548,.008,11.991,11.071,partySurface())
 windowRemains(face)
 // Saw cuts, anchor bolts and a few snapped joists, not a freestanding staircase.
 for(let j=0;j<26;j++){
  const x=-5.125+.41*j
  if(j%9===1||j%6===0){
   let z=.083+rand()*.126
   box(face,x,3.137,z*.5,.098,.151,z,0x655448,'oak')
   let end=box(face,x-.021,3.178,z,.042,.097,.051,0x978467,'oak')
   end.rotation.x=.273
  }else if(j%3===1){
   box(face,x,3.132,.026,.094,.135,.039,0x332820,'oak')
  }
 }
 for(let j=0;j<16;j++){
  const x=-4.28+j*.333,y=.314+j*.192
  for(let p of [-1,1]){
   rod(face,[x+.082*p,y-.039,.005],[x+.083*p,y-.049,.026+rand()*.013],.008,rust,zinc,.006,6)
  }
  if(j%4===1)box(face,x,y+.914,.026,.063,.127,.028,0x725c48,zinc)
 }
 for(let j=0;j<5;j++){
  let x=1.793+.753*j
  for(let k of [-1,1]){
   rod(face,[x+k*.272,2.576,.006],[x+k*.272,2.576,.031],.016,brown,zinc,.01)
   box(face,x+k*.283,2.487,.016,.021,.181,.009,0x876545,'oak')
  }
 }
 box(face,2.673,1.234,.026,.122,.191,.038,0xa99472,'plaster')
 for(let y of [1.209,1.273])for(let x of [2.657,2.691])box(face,x,y,.048,.01,.023,.008,ink)
 for(let y of [3.268,6.332])for(let j=0;j<3;j++){
  const w=.439+rand()*.779
  const b=box(face,-3.611+3.267*j+.38*rand(),y,.027,w,.057,.036,0x867056,'oak')
  b.rotation.z=.017*(rand()-.53)
 }
 for(let k of [-1,1])stopPipe(face,k*5.659,.441,.163,10.633,.081)
 // The cast-iron waste still turns at the floor line of the former kitchen.
 line(face,[[4.51,.066,.137],[4.51,.41,.139],[4.51,.647,.143],[4.38,.754,.143],[3.911,.749,.143],[3.847,.804,.259]],.047,0x725e45,zinc,17)
 for(let h of [.231,.535])rod(face,[4.51,h,.138],[4.51,h+.081,.138],.061,ink,zinc)
 box(face,4.311,.764,.131,.135,.128,.126,rust,zinc)
 line(face,[[4.05,.057,.112],[4.05,.612,.112],[4.002,.661,.112],[3.639,.66,.112],[3.473,.825,.112]],.017,rust,zinc,8,false)
 for(let j=0;j<3;j++)line(face,[[-6.02,7.868-.157*j,.229],[-3.45,7.58-.188*j,.489],[-.946,7.773-.149*j,.298],[3.391,7.234-.15*j,.668],[5.916,7.519-.13*j,.357]],.016+.006*j,ink)
 bake(face)
 yard()
}

function shipping(g,x,z,h,ry=0){
 const crate=group(g,x,h,z,ry)
 const {zinc}=finishes()
 box(crate,0,.433,0,1.148,.768,.934,0x856449,'oak')
 for(let k of [-1,1]){
  box(crate,k*.359,.036,0,.112,.12,1.051,0x786045,'oak')
  for(let j=0;j<6;j++){
   box(crate,-.485+j*.195,.444,k*.473,.183,.726,.031,j%2?0xb29368:0x917557,'oak')
  }
  for(let a of [-1,1]){
   box(crate,a*.507,.457,k*.512,.098,.844,.051,0xb19364,'oak')
   box(crate,a*.581,.102+.688*(k+1)/2,0,.073,.101,1.012,0x8c6e4b,'oak')
  }
  box(crate,0,.438,k*.52,1.176,.092,.049,0xbe9e71,'oak').rotation.z=.607*k
  box(crate,k*.303,.439,0,.032,.787,1.033,0x4d4940,zinc)
  box(crate,k*.303,.854,0,.036,.018,1.051,0x605b4d,zinc)
 }
 for(let i=0;i<5;i++)box(crate,0,.822,-.389+.194*i,1.066,.044,.184,0xaa8b66,'oak')
 flattentree(crate)
}
function refuse(g,x,z){
 const {zinc}=finishes()
 const bin=group(g,x,0,z)
 const green=0x45574a
 rounded(bin,0,.734,0,2.024,1.189,1.104,.051,green,zinc)
 for(let k of [-1,1]){
  box(bin,k*.505,1.381,0,.973,.124,1.242,ink,zinc).rotation.x=.034
  box(bin,k*1.049,.817,0,.166,.198,.916,0x5b6b5a,zinc)
  box(bin,0,1.299,k*.566,2.194,.122,.064,0x506351,zinc)
  box(bin,0,.189,k*.542,2.109,.134,.086,0x34473f,zinc)
  for(let y of [-1,1]){
   let x=.873*y
   rod(bin,[x,.109,k*.413],[x,.109,k*.491],.104,ink,'rubber')
   box(bin,x,.163,k*.47,.091,.159,.059,grey,zinc)
  }
  for(let j=0;j<6;j++)box(bin,-.799+j*.321,.729,k*.57,.064,1.048,.033,green,zinc)
 }
 box(bin,.582,.854,.597,.536,.268,.032,0xb89e6c,'plaster')
 for(let j=0;j<13;j++)box(bin,-.898+j*.151,1.463,0,.051,.078,1.11,0x333331,zinc).rotation.x=.034
 flattentree(bin)
}
function yard(){
 const {zinc}=finishes()
 const g=group()
 const floor=shader(`
 uniform sampler2D aggregate,relief,grit;
 void main(){
  vec3 n=normalize(N);
  vec2 p=P.xz;
  vec2 uv=(p+vec2(1.711,12.34))*.33;
  n=normalTex(n,uv,texture2D(relief,uv).rgb*2.-1.);
  vec3 al=pow(texture2D(aggregate,uv).rgb,vec3(2.17))*.75;
  vec3 chips=pow(texture2D(grit,uv*.727).rgb,vec3(2.2));
  vec2 sq=p/vec2(2.87,2.053);
  float old=noise(p*vec2(.239,.87));
  float dust=noise(p*vec2(1.084,2.479));
  float edge=noise(p*19.);
  vec2 gap=abs(fract(sq+.003*edge)-.5);
  float joint=smoothstep(.493,.5,max(gap.x,gap.y));
  float slot=abs(p.y+21.413);
  float water=smoothstep(.198,.0,slot+.241*dust-.149*old);
  float shelter=1.-smoothstep(1.842,3.361,abs(p.y+22.787));
  float wear=noise(p*vec2(.861,.993))*.74+dust*.21+edge*.05;
  al=mix(al,chips,.61*smoothstep(.21,.68,wear));
  al*=.622+.38*h(floor(sq))+.29*dust-.45*joint;
  float pool=smoothstep(.68,.876,old*.47+.33*dust+.23*edge)*(.381+wet);
  al*=1.-.54*pool-.48*water;
  al*=.417+.583*shelter;
  al*=1.-.38*smoothstep(12.,15.,p.x)*(1.-smoothstep(17.,20.,p.x));
  vec3 v=normalize(cameraPosition-P);
  vec3 c=al*lightAt(n);
  c+=skyColor*(.618*pool+.51*water)*(.042+.54*pow(1.-abs(dot(v,n)),2.));
  gl_FragColor=vec4(fog(c),1.);
 }`,{aggregate:tex.cement,relief:tex['cement-n'],grit:tex.tar})
 let plane=board(g,24,.003,-22.696,56,6.187,floor)
 plane.rotation.x=-pi*.5;plane.userData.keep=true;noShadow.push(plane);noMirror.push(plane)
 for(let x of [-2.15,8.638,18.73,29.822]){
  box(g,x,.012,-21.41,.697,.019,.351,ink)
  for(let j=-5;j<=5;j++)box(g,x+j*.058,.027,-21.41,.023,.013,.311,grey,zinc)
 }
 for(let j=0;j<13;j++){
  const x=-2.243+4.138*j
  box(g,x,.025,-25.543,4.125,.14,.884,0xa59e8c,'cement')
  box(g,x,.041,-25.11,4.128,.132,.082,0xc9c3b7,'cement')
 }
 for(let j=0;j<4;j++){
  shipping(g,13.724+j*1.27,-20.463,0,.051*(j%2-.5))
  if(j===3||j===0)shipping(g,13.714+j*1.27,-20.453,.881,.082)
 }
 shipping(g,17.108,-21.759,.008,.11)
 shipping(g,18.992,-20.363,.004,.074)
 shipping(g,22.411,-24.113,.004,-.139)
 for(let [x,z,w,d] of [[15.91,-20.562,7.224,1.632],[17.108,-21.76,1.621,1.36],[22.41,-24.13,1.78,1.39]])contact(g,x,z,w,d,.011)
 const bins=dated(group(g),1955)
 for(let x of [-2.776,11.31,29.007]){
  refuse(bins,x,-20.383)
  contact(bins,x,-20.386,2.746,1.621,.019)
 }
 bake(bins)
 // Small vegetation lives in the old foundation seam and the gaps in the lane.
 const seeds=dated(group(g),1972)
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.391,.301,0,.367,.301,0,-.483,.725,-.114,.498,.699,-.104,0,1,-.356],3))
 blade.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,.33,1,.33,0,.73,1,.73,.5,1],2))
 blade.setIndex([0,2,1,1,2,4,4,3,1,3,4,5]);blade.computeVertexNormals()
 for(let i=0;i<62;i++){
  const x=rand()*20-1.293,z=-19.802-rand()*.191
  const h=.038+rand()**2*.351
  for(let j=0;j<8;j++){
   let leaf=mesh(seeds,blade,'leaf',[0x77783c,0x59612b,0x6e7740,0x4c532b][j%4],x+.12*(rand()-.5),.004,z,.028+rand()*.027,h*(.381+.64*rand()),h)
   leaf.rotation.order='YXZ';leaf.rotation.set(rand()-.516,rand()*tau,rand()*.832-.361)
  }
 }
 let rubble=new T.DodecahedronGeometry(1)
 for(let i=0;i<134;i++){
  const x=rand()*15-2,z=-19.737-rand()**3*.963,k=rand()*.059+.01
  let piece=mesh(seeds,rubble,zinc,[0x776450,0x917662,0x615142][i%3],x,.009,z,k,k*.61,k*.77)
  piece.rotation.y=rand()*tau
 }
 bake(seeds)
 for(let x of [-5.984,-.887,8.93,14.21]){
  box(g,x,4.51,-25.821,.154,.367,.106,grey,zinc)
  line(g,[[x,4.453,-25.874],[x,4.685,-25.479],[x,4.808,-25.268],[x,4.708,-25.139],[x,4.518,-25.137]],.032,grey,zinc,14)
  rod(g,[x,4.351,-25.135],[x,4.524,-25.135],.272,0x44504b,zinc,.067,23)
  rod(g,[x,4.313,-25.135],[x,4.354,-25.135],.296,0x38453f,zinc,.297,23)
  orb(g,x,4.291,-25.137,.187,.069,.183,0xffcd8c,finishes().lamps)
  let lamp=glow(g,x,4.223,-25.118,1.997,0xffc072,.144)
  animate(e=>lamp.material.opacity=(1-e.sun)**2*.424)
 }
 bake(g)
}
