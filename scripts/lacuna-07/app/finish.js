import {T,V,TAU,PI,group,mesh,seed,pipe,canvasMap,sin,cos} from './core.js'
import {ring,box,ball,std,drum,around,batch,basic} from './set.js'
// Surface-scale details grouped by location. Occlusion baked on the actual deck, not on the lens.
export function finish(g,m){
 const {brushed,bronze,nickel,black,dark,paint,gasket,ceramic}=m
 const rng=seed(497)
 let deck=canvasMap(1536,1536,(c,w,h)=>{
   c.fillStyle='#677176';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(w/11.2,h/11.2)
   const spot=(x,z,r,s,d=.78)=>{
    c.save();c.translate(x,z);c.scale(r,s)
    let grad=c.createRadialGradient(0,0,0,0,0,1)
    grad.addColorStop(0,'rgba(3,6,7,'+d+')');grad.addColorStop(.53,'rgba(3,6,7,'+d*.56+')');grad.addColorStop(1,'rgba(3,6,7,0)')
    c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
   }
   spot(0,0,2.04,2.04,.94);spot(0,0,1.63,1.63,1)
   for(let i=0;i<3;i++){
    let a=PI+.56+TAU*i/3;spot(1.62*sin(a),1.62*cos(a),.54,.54);spot(1.62*sin(a),1.62*cos(a),.28,.26,1)
   }
   for(let i=0;i<28;i++){let a=i*TAU/28;spot(5.24*sin(a),5.24*cos(a),1.41,1.25,.93)}
   spot(.0,2.21,.56,.51);spot(2.68,-2.13,1.58,1,.97)
   for(let x of [-1.258,1.258])for(let z of [2.971,4.329])spot(x,z,.37,.36)
   for(let i=0;i<200;i++){let a=TAU*rng(),r=1.+rng()**3*4;spot(r*sin(a),r*cos(a),.024+rng()*.25,.054+rng()*.07,.032)}
   for(let i=0;i<7800;i++){
    let x=rng()*11.-5.5,z=rng()*11.-5.5
    c.beginPath();c.moveTo(x,z);c.lineTo(x+.187*rng(),z+.03*rng());c.strokeStyle=rng()>.5?'#18181320':'#f9f9e721';c.lineWidth=rng()*.0048;c.stroke()
   }
 },false)
 deck.colorSpace=T.SRGBColorSpace
 mesh(g,new T.PlaneGeometry(11.2,11.2),std(0xa6b4b4,.41,.58,{map:deck,roughnessMap:brushed.map,bumpMap:brushed.map,bumpScale:.0009}),0,-1.5204,0).rotation.x=-PI/2
 let pipes=group(g)
 // Joining flanges, junction boxes and a terminated service drop.
 for(let j=0;j<3;j++){
   let r=4.56-j*.105,y=1.386+j*.097
   let points=Array.from({length:60},(_,i)=>{let a=.544+i/59*5.19;return V(r*sin(a),y,r*cos(a))})
   mesh(pipes,pipe(points,.033+.008*j,10,170),j===1?bronze:brushed)
   for(let k of [0,59]){
    let p=points[k];drum(pipes,dark,p.x,y-.126,p.z,.065,.313,14)
   }
   for(let i=0;i<=24;i++){
    let a=.55+i/24*5.172,b=group(pipes,r*sin(a),y,r*cos(a));b.rotation.y=a
    drum(b,dark,0,0,0,.062,.054,16).rotation.z=PI/2
    if(j===2&&i%2===0)box(b,brushed,0,.094,0,.024,.24,.057)
   }
 }
 for(let a of [1.54,2.84,4.12,5.13]){
  let panel=group(pipes,4.83*sin(a),.05,4.83*cos(a));panel.rotation.y=a
  box(panel,gasket,0,0,0,.58,1.09,.2,.026);box(panel,paint,0,0,-.103,.53,1.044,.061,.017)
  box(panel,dark,.0,.257,-.139,.414,.247,.032)
  for(let i=0;i<9;i++){box(panel,black,0,-.39+.036*i,-.147,.32,.011,.025)}
  for(let dx of [-1,1])for(let y of [-.45,.44])drum(panel,nickel,.226*dx,y,-.139,.013,.008,6).rotation.x=PI/2
  for(let i=0;i<5;i++){
   let x=(i-2)*.065
   box(panel,brushed,x,.225,-.161,.034,.083,.024)
   box(panel,i===1?basic(0xd99751,1.38):gasket,x,.321,-.163,.018,.013,.018)
   mesh(panel,pipe([V(x,-.49,0),V(x,-.72,-.03),V(x-.09,-.99,-.01),V(x-.15,-1.52,.0)],.012,7,17),i%2?dark:black)
  }
 }
 // Compression-ring feedthroughs and a tool-worn exterior grip.
 for(let j of [-1,1]){
  let ends=group(pipes);if(j<0)ends.rotation.z=PI
  around(ends,12,.826,(o,i)=>{
   drum(o,brushed,0,1.259,0,.037,.064,10)
   drum(o,gasket,0,1.29,0,.027,.043,12)
   drum(o,nickel,0,1.311,0,.028,.015,6)
   mesh(o,pipe([V(0,1.311,0),V(-.02,1.372,-.016),V(.058,1.398,-.073),V(.136,1.226,-.086)],.010,8,22),i%3?dark:bronze)
  },.158)
 }
 for(let j of [-1,1]){
  let handle=group(pipes,.518*j,-1.114,.857);handle.rotation.y=.59*j
  mesh(handle,pipe([V(-.112,.0,-.07),V(-.112,0,.05),V(-.081,.0,.076),V(.085,.0,.076),V(.112,.0,.05),V(.112,.0,-.07)],.014,12,38),nickel)
  for(let i=0;i<13;i++)mesh(handle,new T.TorusGeometry(.014,.0015,6,16),dark,-.039+i*.0065,0,.076).rotation.y=PI/2
 }
 batch(pipes)
}
