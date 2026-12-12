import {T,V,scene,group,box,board,rod,line,orb,surface,shader,canvas,bake,mesh,clamp,s,animate} from './stage.js'
import {paintV} from './art.js'
import {noShadow} from './renderer.js'
const steel=0x7d807d,glove=0x423e38,blue=0x253d52
function pinch(){
 const g=group()
 orb(g,0,.037,-.06,.054,.036,.067,glove,'glove')
 for(let j=0;j<4;j++){
  const x=j*.022-.031
  line(g,[[x,.03,-.05],[x,.036,-.017],[x,.031,.014],[x,.01,.029],[x,-.009,.024]],.0107,glove,'glove',16)
  line(g,[[x-.007,.043,-.02],[x,.044,-.016],[x+.008,.043,-.018]],.001,0x827763,'base',5)
 }
 line(g,[[-.044,.021,-.046],[-.053,.003,-.014],[-.037,-.01,.011],[-.027,-.01,.024]],.014,glove,'glove',16)
 rod(g,[0,.053,-.093],[.37,.183,-1.153],.042,blue,'cloth',.087)
 rod(g,[0,.053,-.093],[.03,.064,-.157],.045,0x2d3030,'cloth',.048)
 for(let i=0;i<4;i++)rod(g,[.026+i*.006,.063+i*.002,-.158-i*.015],[.032+i*.006,.065+i*.002,-.173-i*.015],.047+i*.001,blue,'cloth',.052+i*.001,18)
 for(let j=0;j<3;j++)line(g,[[-.041,.046+j*.003,-.06],[0,.066+j*.002,-.064],[.04,.046+j*.003,-.06]],.0008,0x98816a,'cloth',8)
 return bake(g)
}
// The flat lower section, constant-radius fold and returning tongue share vertices.
// The peeled face has the same negative V as the artwork on the backing.
function peelable(w,h,mat,side=false){
 let g=group(),ny=132,nx=12
 let m=mesh(g,new T.PlaneGeometry(w,h,nx,ny),mat,0xffffff,0,0,0)
 const a=m.geometry.attributes.position
 if(side){let uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getY(i),uv.getX(i))}
 m.frustumCulled=false;noShadow.push(g)
 let hand=pinch();g.add(hand)
 function flex(f,r){
  let boundary=h*f,arc=Math.PI*r
  for(let i=0;i<=ny;i++){
   let z=h*(1-i/ny),bend=clamp((boundary-z)/r,0,Math.PI)
   let y=r*(1-Math.cos(bend)),lift=Math.max(0,boundary-z-arc)
   let along=boundary<z?z:boundary-r*Math.sin(bend)+lift
   for(let j=0;j<=nx;j++){
    const x=(j/nx-.5)*w,id=i*(nx+1)+j
    a.setXYZ(id,-x,y+lift*(.097+x*.051)+.004*Math.sin(x*9+z*2)*bend,along)
   }
   if(i===ny)hand.position.set(w*.21,y+lift*.12+.002,along-.019)
  }
  a.needsUpdate=true;m.geometry.computeVertexNormals()
  hand.visible=f>.013&&f<.986
 }
 return {g,flex,hand}
}
export function finishing(job,bed,holder,tool,cut){
 const neg=canvas(1024,1024,c=>{
  c.fillStyle='#f5ae29';c.fillRect(0,0,1024,1024);c.globalCompositeOperation='destination-out'
  paintV(c,99,132,826,'#ffffff')
 })
 let negative=peelable(.85,.85,surface('base',neg),true);negative.g.position.set(1.575,1.179,13.08);negative.g.rotation.y=Math.PI/2;negative.hand.rotation.y=-1.687
 bed.add(negative.g)
 const vinyl=shader(`void main(){
  vec3 toEye=normalize(cameraPosition-P);
  float gloss=pow(max(0.,dot(reflect(-toEye,normalize(N)),normalize(vec3(0.,.75,.65)))),27.);
  float grain=noise(P.xz*vec2(901.,181.))-.51;
  gl_FragColor=vec4(fog(vec3(.951,.472,.017)*lightAt(N)*(.96+.07*grain)+vec3(1.,.86,.69)*gloss*.39),1.);
 }`)
 let raw=box(bed,2,1.18,13.08,.85,.001,.85,0xf5ae29,vinyl)
 let transfer=peelable(.935,.91,shader(`void main(){
  float a=.76+.09*noise(st*330.);
  gl_FragColor=vec4(fog(vec3(.63,.535,.344)*lightAt(gl_FrontFacing?normalize(N):-normalize(N))),a);
 }`,{},{transparent:true,depthWrite:false}))
 transfer.g.position.set(2,1.301,12.814);transfer.g.rotation.x=-Math.PI/2;transfer.hand.rotation.x=1.07
 holder.add(transfer.g)
 let press=pinch();holder.add(press)
 const grip=group(holder)
 for(let i=0;i<4;i++)box(grip,0,.042-i*.019,0,.211,.006,.012,0x263c53)
 box(grip,0,-.057,.007,.262,.014,.018,0xe5dace)
 bake(grip)
 const rail=group(job)
 for(let j of [-1,1]){
  for(let k=0;k<3;k++)rod(rail,[2+j*.381-.013,1.209,13.372+k*.071],[2+j*.381+.013,1.209,13.372+k*.071],.029,0x252426)
  box(rail,2+.38*j,1.263,13.478,.057,.058,.277,steel,'metal')
  box(rail,2+.38*j,1.313,13.439,.044,.048,.13,0x444d51)
  rod(rail,[2+.38*j,1.312,13.352],[2+.38*j,1.312,13.381],.014,0xa8afaa,'metal')
 }
 for(let i=0;i<8;i++)box(rail,1.129+i%2*.053,1.46-Math.floor(i/2)*.035,13.322,.023,.018,.033,i===2?0x66ff99:steel,i===2?surface('lit',null,1):'base')
 bake(rail)
 let marks=group(bed)
 for(let x of [1.56,2.44])for(let z of [12.693,13.465]){
  box(marks,x,1.177,z,.032,.0005,.004,0x111515)
  box(marks,x,1.177,z,.004,.0006,.032,0x111515)
 }
 bake(marks)
 let lift=group(bed)
 const paper=surface('glass',null,.456)
 box(lift,0,0,.422,.89,.002,.852,0xffedbd,paper)
 let copy=cut.clone();copy.position.set(0,.003,.422);lift.add(copy)
 lift.position.set(2,1.189,12.655)
 let gripper=pinch();gripper.position.set(-.28,.009,.795);gripper.rotation.y=.42;lift.add(gripper)
 let hands=group()
 let h=pinch();hands.add(h);h.rotation.order='YXZ';h.rotation.y=.788;h.rotation.x=-.74
 animate(e=>{
  let t=e.directed?e.t:(e.year>=1987?301+e.time%14:282)
  let slide=s(314,321,t),peel=s(332,339,t)
  raw.visible=e.year>=1987&&slide<=.0001&&t<340
  negative.g.visible=e.year>=1987&&slide<.999&&slide>.0001
  if(negative.g.visible)negative.flex(slide,.02)
  transfer.g.visible=holder.visible&&peel<.999
  if(transfer.g.visible)transfer.flex(peel,.017)
  let f=s(325,332,t)
  const x=2+.307*Math.sin((t-325)*3.6),y=2.124-.716*f
  tool.position.x=x;tool.position.y=y
  grip.position.set(x,y,12.754);grip.visible=press.visible=t<332
  press.position.set(x+.017,y+.016,12.726);press.rotation.y=-.45
  lift.visible=t>=321&&t<325;lift.rotation.x=-1.34*s(322.36,324.975,t)
  if(lift.visible)cut.visible=false
  gripper.visible=t>322.36
  hands.visible=t>=178&&t<193
  let away=1-s(178,181,t)+s(189.73,193,t)
  h.position.set(2.489+.114*s(178,189.5,t)-.12*away,1.614-.388*away,13.483-.276*(1-s(176,190,t))-.26*away)
 })
}
const pi=Math.PI
