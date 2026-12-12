import {T,V,scene,group,box,rod,board,line,orb,bake,glow,surface,shader,label,canvas,copy,mesh,rng,dated,animate,clamp,mix,s,frac,tau,U} from './stage.js'
import {noShadow,noMirror} from './renderer.js'
import {contact,rounded} from './transit.js'
const iron=0x454747,cement=0xb2aca1,red=0x8c402d,dark=0x242a2c,ivory=0xf1dec5,ochre=0xbf6729,green=0x40532a
const rand=rng(537),pi=Math.PI
let lamp,light,windowWall,lit,water
function warehouse(g,w,h,d,col,modern=false){
 box(g,0,h*.5,0,w,h,d,col,modern?'cement':'row')
 for(let j of [-1,1]){
  let z=(d*.5+.027)*j
  for(let i=0;i<Math.floor(w/4);i++){
   let x=-w/2+i*4+2.2
   box(g,x-2,h*.5,z,.39,h,.36,0x916752,'row')
   for(let y=2.3;y<h-1;y+=3.392)board(g,x,y,z,3.1,2.11,windowWall)
  }
  box(g,0,h-.15,z,w,.36,.49,iron)
 }
 box(g,0,h,0,w+.26,.214,d+.19,0x4d4b46,'cement')
 box(g,w*.23,h+.61,1,3.6,1.29,2.2,0x958e7e,'metal')
 for(let x of [-.28,-.18])rod(g,[w*x,h,1],[w*x,h+1.5,1],.39,iron,'metal')
}
function tower(g,x,y,z){
 for(let a of [-1,1])for(let b of [-1,1]){
  rod(g,[x+a*1.73,y,z+b*1.73],[x+a*1.17,y+5,z+b*1.17],.117,iron,'metal')
  rod(g,[x+a*1.73,y,z+b*1.73],[x-a*1.17,y+4.7,z+b*1.17],.038,dark)
 }
 rod(g,[x,y+4.6,z],[x,y+9.32,z],2.56,0x80462f,'base',2.56,32)
 for(let i=0;i<7;i++)rod(g,[x,y+4.77+i*.73,z],[x,y+4.87+i*.73,z],2.601,dark,'metal',2.601,32)
 rod(g,[x,y+9.31,z],[x,y+10.48,z],2.84,0x534536,'metal',.114,32)
}
function industry(){
 let bulk=group()
 for(let j=0;j<16;j++){
  let x=-158+j*21,z=-68-rand()*8
  let h=5+rand()*9
  let b=group(bulk,x,0,z);warehouse(b,20,h,16,0xe7bd97,j%3===1)
  if(j%5===0)tower(b,0,h,0)
  bake(b)
 }
 for(let j=0;j<6;j++){
  let x=-94+j*34
  let chimney=dated(group(scene,x,0,-89),1900,j===2?1978:j===4?2012:3000)
  let h=26+rand()*27
  rod(chimney,[0,0,0],[0,h,0],2.69,0xc6886e,'row',1.46,19)
  for(let i=0;i<3;i++)rod(chimney,[0,h-i*1.49,0],[0,h-i*1.49+.51,0],1.68,i%2?red:ivory)
  orb(chimney,0,h+.87,0,.239,.239,.239,0xff3718,light)
  bake(chimney)
 }
 let rolling=group()
 for(let lane=0;lane<5;lane++){
  for(let k of [-1,1])box(bulk,0,.079,-84+lane*2.6+k*.715,390,.158,.119,iron,'metal')
  for(let j=0;j<11;j++)box(rolling,-90+j*14.8,.89,-84+lane*2.6,13.9,1.77,2.33,j%2?0x663124:0x57554e)
 }
 bake(rolling);animate(e=>rolling.position.x=Math.sin(e.time*.039)*16)
 for(let j=0;j<11;j++){
  let b=group(scene,-100+j*21,0,71+rand()*9)
  warehouse(b,20,7+rand()*9,11,0xc88f75);bake(b)
 }
 for(let x of [-122,121]){
  let b=group(scene,x,0,2,pi*.5)
  warehouse(b,62,13,16,0xbaa189);bake(b)
 }
 let plant=group(scene,5,0,-32)
 warehouse(plant,26,11,12,0xcba38e);tower(plant,-6,11,.6)
 let plaque=surface('base',label('W A R D    •    F O U N D R Y','#292a24','#ccaf79',8,'bold 100px Georgia'))
 board(plant,0,10.07,6.32,10.473,1.328,plaque)
 for(let x of [2,7]){
  box(plant,x,2.421,6.21,4.201,4.81,.23,iron)
  for(let i=0;i<28;i++)box(plant,x,.27+i*.16,6.332,4.077,.041,.057,0x7d7966,'metal')
 }
 bake(plant)
 for(let x of [-34,36]){
  let b=group(scene,x,0,-35)
  warehouse(b,24,7.7,14,0xcd9a79);bake(b)
 }
 // Reused foundry. Clerestory, roof beds and late additions are assembled on the retained shell.
 let crown=group(scene,5,11.156,-32)
 for(let i=0;i<3;i++){
  let row=group(crown,0,i*3.23,0)
  box(row,0,1.571,0,23.86,3.07,9.121,0x375361,'metal')
  for(let j=0;j<16;j++)board(row,-11.173+j*1.482,1.605,4.591,1.351,2.466,windowWall)
  for(let side of [-1,1])for(let j=0;j<12;j++)box(row,-11.119+j*2.021,1.579,side*4.889,.137,3.17,.192,0xba8460)
  box(row,0,3.12,0,25.9,.228,11.17,0xf3dbc1,'metal')
  box(row,0,2.948,5.36,24.98,.067,.157,0xffab61,lamp)
  bake(row);animate(e=>{row.scale.y=s(2051+i*9,2056+i*9,e.year);row.visible=row.scale.y>.001})
 }
 let yard=group()
 for(let i=0;i<15;i++){
  let x=13+rand()*7,z=-21.4-rand()*4
  box(yard,x,.47,z,.94,.766,.761,0xc48a58,'oak')
  for(let k of [-1,1])box(yard,x+k*.37,.487,z+.393,.07,.747,.036,oak)
 }
 for(let x of [-5,10]){
  rod(yard,[x,.1,-25.446],[x,5.51,-25.446],.086,iron)
  box(yard,x,5.51,-25.446,.91,.173,.49,0xffc16e,lamp)
  glow(yard,x,5.431,-25.2,3.1,0xffba56,.38)
 }
 bake(yard);bake(bulk)
 let before=group(scene,4,0,-22)
 box(before,0,3.172,0,11.88,6.31,4.746,0xbe8e68,'row')
 for(let j=0;j<5;j++)board(before,j*2.31-4.67,4.58,-2.411,1.09,1.935,windowWall)
 bake(before)
 animate(e=>{before.scale.y=1-s(1969,1973,e.year);before.visible=before.scale.y>.001})
 let scar=dated(group(scene,4,0,-19.67,pi),1971)
 for(let j=0;j<15;j++)box(scar,-4.7+j*.343,.284+j*.188,.03,.348,.193,.047,0xd3b898,'plaster')
 for(let j=0;j<5;j++)box(scar,1.63+j*.676,1.98,.026,.611,1.094,.071,0xf0e1ca,'plaster')
 box(scar,1.94,3.159,.023,6.4,.156,.082,0xbd906e)
 for(let j=0;j<20;j++)box(scar,-4.58+j*.31,4.653,.017,.299,2.622-rand()*.34,.041,j%2?0xdec7a2:0xb5ba96,'plaster')
 box(scar,-.66,4.56,.103,1.29,1.671,.151,0x704331,'brick')
 box(scar,-.66,3.685,.179,1.52,.143,.321,stone)
 bake(scar)
 let pigeon=group(scene,4.66,3.788,-19.92)
 orb(pigeon,0,.12,0,.078,.091,.154,0x616674)
 orb(pigeon,0,.217,-.084,.056,.075,.063,0x37474a)
 rod(pigeon,[0,.228,-.128],[0,.207,-.194],.017,0xcc9c78,'base',.003)
 let wings=[]
 for(let k of [-1,1]){
  rod(pigeon,[k*.031,0,0],[k*.031,.084,0],.007,0xbb603e)
  let wing=group(pigeon,k*.046,.17,0)
  orb(wing,k*.097,0,.023,.148,.027,.105,0x393e4b);wings.push(wing)
 }
 bake(pigeon);animate(e=>{
  let f=1-s(271,276,e.t)
  pigeon.visible=e.year>=1971;pigeon.position.y=3.788+f*2.07;pigeon.position.z=-19.92-f*3.07
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*mix(-1.38,Math.sin(e.time*26)*1.2,f))
 })
}
const oak=0xab7146,stone=0xc4bba2
function expressway(){
 const markers=dated(group(),1962,1973)
 for(let i=0;i<45;i++){
  let x=-110+i*5
  rod(markers,[x,0,-42],[x,2.31,-42],.057,iron)
  for(let j=0;j<2;j++)box(markers,x+2.42,1+j*.62,-42,4.951,.264,.094,j?0xed8b28:ivory)
 }
 bake(markers)
 for(let i=0;i<19;i++){
  let x=-153+i*17
  let g=group(scene,x,0,-49),deck=group(g)
  for(let k of [-1,1]){
   box(g,0,3.42,k*4.74,1.822,6.89,1.68,0xc1b5a2,'cement')
   box(deck,0,8.36,k*6.892,17,.879,.352,0xd5cdc3,'cement')
   for(let j=-1;j<=1;j++)box(deck,0,7.102,k*(3.482+j*2.118),17,1.25,.284,iron)
  }
  box(g,0,6.426,0,2.01,1.098,13.9,0xdad5c6,'cement')
  box(deck,0,7.91,0,17,.413,14,0xc6c1b1,'cement')
  bake(g);bake(deck)
  animate(e=>{
   let t=1963+i*.258
   g.scale.y=s(t,t+1.8,e.year);g.visible=g.scale.y>.001
   deck.scale.x=s(t+1.9,t+3.13,e.year);deck.visible=deck.scale.x>.001
  })
 }
 let traffic=dated(group(),1972)
 for(let i=0;i<18;i++){
  let k=i%2?1:-1,w=3.89+rand()*1.63,h=1.207+rand()*.559
  let car=group(traffic)
  box(car,0,8.69,-49+3*k,w,1.06,1.85,[0xbdc1bc,0x984235,0x22657b,0x727773][i%4])
  box(car,0,8.868+h*.27,-49+3*k,w*.58,h*.456,1.66,0x263038)
  for(let side of [-1,1])box(car,k*w/2,8.69,-49+3*k+side*.69,.09,.18,.27,ivory,light)
  bake(car)
  animate(e=>car.position.x=k*(306*frac(e.time*(.054+.004*k)+i/18)-153))
 }
}
function harbor(){
 let g=group()
 let sea=shader(`void main(){
 vec2 uv=P.xz;
 float a=noise(uv*vec2(.35,2.)-time*.34)*.66+.33*noise(uv*vec2(.65,5.)+time*.55);
 vec3 w=mix(vec3(.013,.052,.065),skyColor,.19+a*.61);
 float port=pow(max(0.,cos(P.x*.16+a*2.2)),12.)*smoothstep(.44,1.,a);
 w+=vec3(1.,.52,.23)*port*(.93-sun*.68);
 gl_FragColor=vec4(fog(w),1.);`+'}')
 board(g,0,-1.15,-198,920,161,sea).rotation.x=-pi/2
 for(let i=0;i<13;i++){
  box(g,-174+i*29,-.489,-122,18,1.071,26,0x817f79,'cement')
  for(let j=0;j<7;j++)box(g,-179+i*29+j*1.74,1.62,-111,1.58,3.21,6.51,j%2?0x994b31:0x3c6373)
 }
 for(let x of [-111,-43,37,93]){
  const crane=dated(group(scene,x,0,-112),1965+Math.abs(x)*.17)
  for(let i of [-1,1])for(let k of [-1,1])rod(crane,[i*5,0,k*5],[i*2.71,20,k*3],.589,ochre)
  box(crane,0,19,-8,4,.89,42,ochre)
  box(crane,0,18.1,6.11,6,3.5,6.1,ivory)
  for(let k of [-1,1]){
   rod(crane,[k*2.27,19,4.11],[k*2.27,32,-3],.42,ochre)
   for(let z of [-29,-17,11])rod(crane,[k*2.27,32,-3],[k*2.27,19,z],.092,iron)
   rod(crane,[k*1.4,19,-22],[k*1.4,6.71,-22],.067,dark)
  }
  box(crane,0,6.71,-22,3.81,.38,2.51,dark)
  orb(crane,0,32,-3,.243,.253,.243,0xff5012,light)
  bake(crane)
 }
 let ship=group()
 rounded(ship,0,1.181,0,87,6.95,14.63,3.33,0x2d3e47)
 rounded(ship,0,-.49,0,86.97,2.41,14.74,1.21,red)
 for(let i=0;i<9;i++)for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
  box(ship,-22+i*6.37,5.844+j*2.515,k*3.16,6.22,2.424,3.09,[0x974432,0xc79144,0x356063,0x5b6471][Math.floor(rand()*4)])
 }
 box(ship,-32,10,0,8.61,13.1,11.09,ivory)
 box(ship,-32,14.52,0,9.42,1.39,12.51,0xffbd76,lamp)
 box(ship,-32,15.553,0,10.01,.673,13.31,dark)
 rod(ship,[-32,15,0],[-32,21,0],.13,iron)
 bake(ship);animate(e=>{ship.position.set(45*Math.sin(e.time*.013),Math.sin(e.time*.33)*.13,-168);ship.rotation.y=.21*Math.cos(e.time*.026)})
 let terraces=dated(group(),2053)
 for(let j=0;j<7;j++){
  box(terraces,0,1.75-j*.31,-102-j*2,83,.376,2.15,0xb9ab97,'cement')
  box(terraces,0,1.818-j*.31,-103-j*2,83,.07,.11,0xffb96f,lamp)
 }
 bake(terraces);bake(g)
}
function skyline(){
 const ground=group()
 box(ground,0,-.156,-20,665,.25,195,0xaaa399,'cement')
 box(ground,0,-1.133,-334,730,2.36,126,0x7d8177)
 for(let i=0;i<74;i++){
  let x=rand()*580-291,h=3+rand()*13,z=-283-rand()*56
  box(ground,x,h*.5,z,8+rand()*20,h,9,0x64594d)
 }
 bake(ground);noMirror.push(ground)
 for(let i=0;i<44;i++){
  let x=i%2?-137+rand()*67:63+rand()*105,z=-77-rand()*32,h=23+rand()**1.8*64,w=6+rand()*9
  let g=group(scene,x,0,z)
  let finish=i%3?0x517080:0x864f3a
  box(g,0,h*.5,0,w,h,12,finish,'metal')
  for(let k of [-1,1]){
   board(g,0,h*.5,k*6.018,w-.27,h-.4,windowWall)
   board(g,k*(w/2+.018),h*.5,0,11.69,h-.6,windowWall,pi/2)
  }
  for(let j=0;j<=h;j+=9.01){
   box(g,0,j,0,w+.79,.46,12.73,i%2?iron:cement)
   if(i%4===2)box(g,0,j-.37,0,w+.4,.119,12.27,0xffac52,lamp)
  }
  box(g,-w*.15,h+1.222,0,w*.52,2.61,6.87,iron)
  if(i%3===0)rod(g,[0,h+2,0],[0,h+10,0],.11,iron)
  let start=2029+rand()*82
  bake(g);animate(e=>{g.scale.y=s(start,start+8,e.year);g.visible=g.scale.y>.001})
 }
}
function tree(g,x,z,height,start){
 const root=group(g,x,.14,z),leaves=group(root)
 rod(root,[0,0,0],[.05,height*.66,0],.137,0x473929,'base',.05)
 let leafmat=surface('leaf')
 let positions=[],colors=[],normals=[],uv=[]
 for(let j=0;j<17;j++){
  let angle=rand()*tau,d=rand()*height*.29,p=V(d*Math.cos(angle),height*(.5+.46*rand()),d*Math.sin(angle))
  let base=[.04,height*.38+rand()*.66,.016]
  rod(root,base,p.toArray(),.043,0x523e2f,'base',.014,6)
  for(let k=0;k<127;k++){
   let point=V(rand()-.5,rand()-.5,rand()-.5)
   if(point.length()>.512)continue
   let n=point.clone().normalize();point.multiplyScalar(1.95).add(p)
   let w=.13+rand()*.105,axis=V(w,rand()*.118,rand()*.15),up=V(-.05,rand()*.17,.128)
   let col=new T.Color([0x3b5524,0x788441,0x354321,0x637e2b,0x536829,0x253815][Math.floor(rand()*6)])
   for(let [a,b] of [[0,1],[-1,0],[0,-1],[0,1],[0,-1],[1,0]]){
    let v=point.clone().addScaledVector(axis,a).addScaledVector(up,b)
    positions.push(...v.toArray());colors.push(col.r,col.g,col.b);normals.push(n.x,n.y,n.z);uv.push(a,b)
   }
  }
 }
 let geo=new T.BufferGeometry()
 for(let [n,a] of Object.entries({position:positions,normal:normals,tint:colors,uv}))geo.setAttribute(n,new T.Float32BufferAttribute(a,n==='uv'?2:3))
 let o=new T.Mesh(geo,leafmat);leaves.add(o)
 bake(root)
 animate(e=>{let scale=s(start,start+44,e.year);root.visible=e.year>=start;root.scale.setScalar(.24+.76*scale);leaves.rotation.y=Math.sin(e.time*.88+x)*.029})
}
function climate(){
 let garden=dated(group(),2046)
 for(let [x,z,h,t] of [[-5.74,6.18,6.91,2046],[14.46,-6.22,5.9,2039],[24,-6.42,7.21,2048],[-21.4,-6.13,7.02,1977],[-32.2,6.51,5.72,2001],[33.7,6.35,6,1990],[-31.18,-6.45,6.62,2055],[-20.32,6.52,6.3,2034],[-20,25,6.1,1963],[-6.99,31,6.4,1986],[12,6.59,5.73,2055]]){
  tree(scene,x,z,h,t)
  if(t<2002)continue
  let planter=dated(group(),t)
  box(planter,x,.21,z,3.21,.304,1.219,cement,'cement')
  box(planter,x,.365,z,3.09,.066,1.138,0x37291e)
  for(let i=0;i<7;i++){
   let a=i*tau/7,xx=x+.381*Math.cos(a),zz=z+.381*Math.sin(a)
   rod(planter,[xx,.31,zz],[xx,1.472,zz],.019,iron)
  }
  for(let i=0;i<71;i++){
   let xx=x+rand()*2.91-1.455,zz=z+rand()-.5
   rod(planter,[xx,.389,zz],[xx+rand()*.21-.102,.46+rand()*.51,zz],.054,i%2?green:0x788540,'leaf',.004,5)
  }
  bake(planter)
 }
 let shelter=dated(group(),1989)
 for(let x of [21,25]){
  rod(shelter,[x,.16,7.11],[x,2.71,7.11],.077,iron)
  box(shelter,x,1.351,6.48,.041,2.273,1.251,0xabdce5,surface('glass',null,.46))
 }
 box(shelter,23,2.719,6.41,4.42,.192,1.73,iron,'metal')
 box(shelter,23,2.613,6.1,3.43,.033,.21,0xf2ceb6,light)
 box(shelter,23,.62,6.707,3.259,.128,.472,0xad714c,'oak')
 for(let x of [21.66,24.23])box(shelter,x,.36,6.71,.155,.531,.39,iron)
 board(shelter,23,2.374,7.081,3.864,.339,surface('lit',label('15    /    R I C H M O N D','#1c333a','#f3e0ae',11),1),pi)
 bake(shelter)
 let roof=group(scene,0,0,0)
 const membrane=surface('glass',null,.37)
 for(let i=0;i<11;i++){
  let x=-50+i*9.21
  if(x>-12&&x<12)continue
  let g=group(roof,x,0,0)
  for(let k of [-1,1]){
   line(g,[[0,.14,k*5.95],[0,4.44,k*5.95],[0,7.28,k*4.718],[0,8.47,k*2.26],[0,8.86,0]],.124,0x819894,'metal')
   for(let j=0;j<4;j++){
    let a=j/4*pi*.5,b=(j+1)/4*pi*.5
    let z0=5.15*Math.cos(a)*k,z1=5.15*Math.cos(b)*k
    let y0=6.648+2.22*Math.sin(a),y1=6.648+2.22*Math.sin(b)
    let skin=board(g,4.55,(y0+y1)/2,(z0+z1)/2,9.1,Math.hypot(z1-z0,y1-y0),membrane)
    skin.rotation.x=Math.atan2(z1-z0,y1-y0)
    rod(g,[0,y0,z0],[9.21,y0,z0],j===0?.079:.037,j%2?iron:0xffba72,j%2?'metal':lamp)
   }
  }
  bake(g);noShadow.push(g)
  animate(e=>{g.visible=e.year>2062+i*.89;g.scale.x=Math.max(.001,s(2062+i*.89,2068+i*.89,e.year))})
 }
 bake(garden)
}
export function port(){
 lamp=surface('lit',null,2.41);light=surface('litAlways',null,3.6)
 windowWall=shader(`
 void main(){
 vec2 p=vec2(abs(N.x)>.5?P.z:P.x,P.y);
 vec2 q=p/vec2(1.37,2.84);
 float lit=h(floor(q));
 float mask=smoothstep(.04,.11,min(fract(q.x),fract(q.y)))*smoothstep(.01,.08,min(1.-fract(q.x),1.-fract(q.y)));
 vec3 color=mix(vec3(.018,.029,.038),vec3(.19,.32,.47),sun*.72)*(.55+lit*.51);
 color+=mix(vec3(1.,.46,.17),vec3(.49,.76,1.),step(.76,h(floor(q)+128.)))*smoothstep(.61+sun*.43,.72+sun*.43,lit)*.784;
 color*=.54+.46*mask;
 gl_FragColor=vec4(fog(color),1.);
 }`)
 skyline();industry();harbor();expressway();climate()
}
