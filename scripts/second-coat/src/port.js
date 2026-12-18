import {T,V,scene,group,box,rod,board,line,orb,bake,glow,surface,shader,label,canvas,copy,mesh,rng,dated,animate,clamp,mix,s,frac,tau,U} from './stage.js'
import {adaptedFoundry} from './renewal.js'
import {tree} from './canopy.js'
import {pigeon} from './pigeon.js'
import {rearRoom} from './remnant.js'
import {demolition} from './breaking.js'
import {viaduct} from './viaduct.js'
import {factories,finishes} from './industrial.js'
import {stack} from './marine.js'
import {delaware} from './delaware.js'
import {noShadow,noMirror} from './renderer.js'
import {contact,rounded} from './transit.js'
const iron=0x454747,cement=0xb2aca1,red=0x8c402d,dark=0x242a2c,ivory=0xf1dec5,ochre=0xbf6729,green=0x40532a
const rand=rng(537),pi=Math.PI
let lamp,light,windowWall,lit,water
function industry(){
 factories()
 adaptedFoundry()
 rearRoom()
 pigeon()
}
function expressway(){
 viaduct()
 demolition()
}
function harbor(){
 let g=group()
 delaware()
 let containers=dated(group(),1969)
 for(let i=0;i<13;i++){
  box(g,-174+i*29,-.489,-122,18,1.071,26,0x817f79,'cement')
  for(let j=0;j<5;j++){
   const x=-179+i*29+j*2.628
   for(let k=0;k<1+(i+j)%2;k++)stack(containers,x,1.332+k*2.591,-111.014,true)
  }
 }
 for(let x of [-111,-43,37,93]){
  const crane=dated(group(scene,x,0,-112),1965+Math.abs(x)*.17)
  for(let i of [-1,1])for(let k of [-1,1])rod(crane,[i*5,0,k*5],[i*2.71,20,k*3],.589,ochre)
  box(crane,0,19,-8,4,.89,42,ochre)
  for(let k of [-1,1]){
   for(let j=0;j<14;j++){
    const z=-28.94+j*3
    rod(crane,[k*2.044,18.91,z],[k*2.044,20.669,z+1.51],.065,ivory)
    rod(crane,[k*2.044,20.669,z+1.51],[k*2.044,18.91,z+3],.062,ochre)
    if(j%4===1)box(crane,k*2.09,18.52,z,.37,.216,.78,0xffcd89,light)
   }
   for(let j=0;j<7;j++){
    rod(crane,[k*(5-.284*j),2+j*2.19,-4.78+.201*j],[k*(4.71-.284*j),4.19+j*2.19,4.55-.201*j],.119,ochre)
    rod(crane,[k*(5-.284*j),2+j*2.19,4.78-.201*j],[k*(4.71-.284*j),4.19+j*2.19,-4.55+.201*j],.119,ochre)
   }
   for(let j=0;j<2;j++)rod(crane,[k*2.04,20.711+j*.78,-29],[k*2.04,20.711+j*.78,12.92],.071,ochre)
   // Glazed operator's cab hangs from a trolley on the outer rail.
   const rust=0x96532b,{zinc,steelGlass}=finishes()
   let cx=k*3.002
   box(crane,cx,17.456,-8.939,1.786,1.664,2.479,0x4c5351,zinc)
   for(let y of [16.631,18.246])box(crane,cx,y,-8.94,1.948,.192,2.692,rust,zinc)
   for(let dz of [-1,1]){
    box(crane,k*2.519,18.547,-8.94+dz*.816,2.873,.254,.381,iron,zinc)
    box(crane,k*3.719,18.488,-8.94+dz*.826,.173,.716,.199,rust,zinc)
    board(crane,cx,17.473,-8.94+dz*1.251,1.622,1.277,steelGlass,dz<0?pi:0,new T.Color(.776,.146,.196))
   }
   board(crane,cx+k*.911,17.461,-8.94,2.191,1.19,steelGlass,k*pi/2,new T.Color(.914,.193,.202))
   box(crane,cx,16.51,-8.93,.719,.066,.491,0xeebd74,lamp)
   box(crane,k*2.051,19.412,-8.035,.173,.191,41.963,rust,zinc)
   for(let i=0;i<15;i++){
    let z=-28.94+i*3
    rod(crane,[k*2.044,19.298,z],[k*2.044,21.492,z],.045,rust,zinc)
    if(i%2===1){
     box(crane,0,19.661,z,4.24,.19,.13,iron,zinc)
     for(let y of [19.028,19.243])box(crane,k*2.009,y,z,.062,.042,4.13,0xe3b166,zinc)
    }
   }
   for(let m of [-1,1]){
    box(crane,k*5,.402,m*5,2.157,1.346,4.071,iron,zinc)
    box(crane,k*5,.871,m*5,1.63,.941,3.791,rust,zinc)
    box(crane,k*4.816,3.636,m*4.86,1.574,1.341,1.444,0xae612e,zinc)
    rod(crane,[k*1.51,19,-22+m*.938],[k*1.51,6.71,-22+m*.938],.062,iron,zinc)
   }
   box(crane,k*4.654,3.526,0,.81,.819,10.022,0x95442c,zinc)
   box(crane,k*5,.002,0,.154,.252,16.224,0x615a53,zinc)
   box(crane,k*2.024,20.155,5.774,.061,1.124,4.362,iron,zinc)
  }
  const {zinc}=finishes()
  box(crane,0,18.1,6.11,6,3.5,6.1,0xb4ab95,zinc)
  for(let side of [-1,1]){
   box(crane,side*3.057,17.922,6.11,.13,2.417,4.728,iron,zinc)
   for(let j=0;j<12;j++)box(crane,side*3.131,16.903+j*.179,6.11,.107,.12,4.587,0x98948b,zinc)
   box(crane,0,16.366+3.679*(side===1),6.11,6.459,.262,6.769,0x823c25,zinc)
   box(crane,side*2.211,32.12,-3,.934,.614,.923,iron,zinc)
   rod(crane,[side*2.17,32.273,-3],[0,32.273,-3],.234,ochre,zinc)
   orb(crane,side*2.234,32.694,-3,.138,.152,.141,0xff5012,light)
  }
  for(let j=0;j<5;j++){
   box(crane,-2.29+j*1.17,17.997,9.181,.899,2.341,.13,0x514942,zinc)
   for(let i=0;i<6;i++)box(crane,-2.29+j*1.17,17.311+i*.273,9.287,.863,.127,.085,0xad9d77,zinc)
  }
  for(let k of [-1,1]){
   rod(crane,[k*2.27,19,4.11],[k*2.27,32,-3],.42,ochre)
   for(let z of [-29,-17,11])rod(crane,[k*2.27,32,-3],[k*2.27,19,z],.092,iron)
   rod(crane,[k*1.4,19,-22],[k*1.4,6.71,-22],.067,dark)
  }
  box(crane,0,6.68,-22,3.81,.38,2.51,dark,zinc)
  for(let side of [-1,1]){
   box(crane,0,6.491,-22+side*1.078,6.096,.433,.223,ochre,zinc)
   box(crane,side*2.865,6.48,-22,.325,.471,2.443,0xbf8b32,zinc)
   for(let j=0;j<3;j++)box(crane,side*(2.155+j*.312),6.482,-20.789,.12,.43,.034,iron,zinc).rotation.z=-.27
  }
  bake(crane)
 }
 bake(containers)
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
  let x=rand()*580-291,h=3+rand()*13,z=-316-rand()*69
  const w=8+rand()*20,top=h+8*Math.sin(i*2.27)**2
  box(ground,x,top*.5,z,w,top,9,0x64594d)
  if(i%3!==1)board(ground,x,top*.5,z+4.594,w-.22,top-.43,windowWall)
  for(let j=0;j<4;j++)box(ground,x-w*.5+w*j/3,top*.5,z+4.716,.381,top,.722,iron)
  if(i%3===1){
   for(let k of [-1,1]){
    const H=top*(k>0?.91:1.22),cx=x+w*.233*k
    rod(ground,[cx,0,z+8],[cx,H,z+8],w*.216,iron,'base',w*.216,10)
    rod(ground,[cx,H,z+8],[cx,H+2.446,z+8],w*.239,iron,'base',.741,10)
    box(ground,cx,H+2.417,z+8,.856,1.75,1.12,iron)
   }
   box(ground,x,top+3,z+8,w*.648,.657,.968,iron)
  }
  box(ground,x-w*.13,top+1.04,z,w*.546,2.291,6.36,iron)
  if(i%5===0)rod(ground,[x,top,z],[x,top+14,z],.93,iron,'base',.5,7)
 }
 bake(ground);noMirror.push(ground)
 for(let i=0;i<44;i++){
  let x=i%2?-137+rand()*67:63+rand()*105,z=-77-rand()*32,h=23+rand()**1.8*64,w=6+rand()*9
  if(Math.abs(x)<76)x+=Math.sign(x)*24
  let g=group(scene,x,0,z)
  let finish=i%3?0x517080:0x864f3a
  for(let k of [-1,1]){
   const base=3.6*(i%3)+2.7
   box(g,k*(w*.5-.172),.5*h,6.026,.408,h,.423,cement)
   if(i%2===0)for(let f=base;f<h-2;f+=3.08){
    box(g,k*w*.354,f,6.822,w*.285,.175,1.814,cement)
    box(g,k*w*.354,f+1.084,7.633,w*.285,.082,.124,iron)
    for(let j of [-1,1])box(g,k*w*.354+j*w*.122,f+.551,7.61,.08,1.1,.068,iron)
   }
  }
  if(i%3===2){
   for(let j=0;j<5;j++){
    box(g,0,h+.36+j*.67,0,w*.728,.196,9.579,cement)
    box(g,0,h+.344+j*.67,0,w*.709,.681,9.15,iron)
   }
   box(g,0,h+3.499,0,w*.727,.203,9.592,cement)
  }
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
function climate(){
 let idx=0
 for(let [x,z,h,t] of [[-5.74,6.18,6.91,2046],[14.46,-6.22,5.9,2039],[24,-6.42,7.21,2048],[-21.4,-6.13,7.02,1977],[-32.2,6.51,5.72,2001],[33.7,6.35,6,1990],[-31.18,-6.45,6.62,2055],[-20.32,6.52,6.3,2034],[-20,25,6.1,1963],[-6.99,31,6.4,1986],[12,6.59,5.73,2055]]){
  tree(scene,x,z,h,t,idx++)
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
   line(g,[[0,.14,k*5.95],[0,4.44,k*5.95],[0,7.28,k*4.718],[0,8.47,k*2.26],[0,8.86,0]],.094,0x738386,finishes().zinc)
   for(let [a,b,rad] of [[.141,.24,.194],[.24,.689,.129],[.68,.77,.146],[.779,.822,.119],[1.131,1.198,.11]]){
    rod(g,[0,a,k*5.95],[0,b,k*5.95],rad,0x37453f,finishes().zinc)
   }
   for(let i=0;i<6;i++){
    let u=.161*Math.cos(i*1.047),v=k*5.95+.161*Math.sin(i*1.047)
    rod(g,[u,.239,v],[u,.259,v],.019,0x69635a,finishes().zinc)
   }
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

}
export function port(){
 lamp=surface('lit',null,2.41);light=surface('litAlways',null,3.6)
 windowWall=shader(`
 void main(){
 vec2 p=vec2(abs(N.x)>.5?P.z:P.x,P.y);
 vec2 q=p/vec2(1.37,2.84);
 float lit=h(floor(q));
 vec2 fw=fwidth(q);
 vec2 mullion=1.-smoothstep(vec2(.422,.342)-fw*.16,vec2(.49)+fw*.22,abs(fract(q)-.5));
 float mask=mullion.x*mullion.y;
 vec3 color=mix(vec3(.018,.029,.038),vec3(.19,.32,.47),sun*.72)*(.55+lit*.51);
 color+=mix(vec3(1.,.46,.17),vec3(.49,.76,1.),step(.76,h(floor(q)+128.)))*smoothstep(.61+sun*.43,.72+sun*.43,lit)*.784;
 color*=.316+.55*mask;
 vec3 ray=reflect(normalize(P-cameraPosition),normalize(N));
 color+=skyColor*(.09+.12*lit)*mask*smoothstep(-.24,.35,ray.y);
 color*=.69+.31*smoothstep(.11,.43,fract(q.y)+.29*h(floor(q*.5)));
 if(P.z< -295.){
  float divider=.26+.74*smoothstep(.03,.213,abs(fract(q.x*2.52)-.5));
  float head=.09+.91*smoothstep(.16,.389,abs(fract(q.y)-.153));
  color*=.217*(.13+.86*divider*head)*(.33+noise(P.xy*.13));
 }
 gl_FragColor=vec4(fog(color),1.);
 }`)
 skyline();industry()
 const first=scene.children.length
 harbor()
 // A ray from this street through the river surface can only reach the
 // wharf, the vessel and the farther bank. Keep that set for its reflection.
 for(let node of scene.children.slice(first))node.userData.channel=true
 expressway();climate()
}
