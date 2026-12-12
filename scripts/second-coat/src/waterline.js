import {T,V,group,scene,shader,mesh,box,orb,board,line,rod,canvas,copy,bake,animate,s,mix,clamp,rng} from './stage.js'
import {noShadow} from './renderer.js'

// Hand-lettered wax marks, in face coordinates. The pencil travels up clear of
// the brass between strokes. Seeking reconstructs the same clipped paths.
export function recordWaterline(){
 const jamb=group(scene,-3.175,0,8.825,-Math.PI*.75)
 let stain=shader(`
 void main(){
  vec2 q=vec2(st.x*.211,st.y*2.889);
  float tide=.616+.004*noise(q*41.)+.001*noise(q*300.);
  float band=exp(-abs(P.y-tide)*211.);
  float grain=noise(vec2(st.x*77.,st.y*13.))*.36+.28*noise(q*41.7)+.36*noise(st*vec2(423.,88.));
  float pock=noise(q*747.17);
  vec3 brass=mix(vec3(.179,.092,.048),vec3(.31,.148,.066),grain)*(.79+.37*pock);
  brass*=mix(.75,1.,smoothstep(tide-.026,tide,P.y));
  brass*=1.-.31*band;
  vec3 v=normalize(P-cameraPosition);
  float gleam=pow(max(dot(reflect(v,N),normalize(vec3(-.65,.25,-.511))),0.),39.);
  gl_FragColor=vec4(fog(brass*lightAt(N)+vec3(.171,.119,.07)*gleam),1.);
 }`)
 let face=board(jamb,.96,1.768,.2237,.211,2.889,stain)
 const date=group(jamb,0,0,.225)
 const path=[
  [[.868,.616],[.906,.615],[.935,.617],[.973,.616],[1.011,.617],[1.053,.616]],
  [[.881,.679],[.885,.689],[.892,.693],[.904,.692],[.910,.686],[.908,.676],[.881,.644],[.912,.645]],
  [[.925,.669],[.928,.686],[.935,.693],[.946,.691],[.951,.68],[.951,.658],[.946,.646],[.937,.643],[.929,.649],[.925,.669]],
  [[.964,.688],[.971,.693],[.987,.691],[.992,.684],[.986,.677],[.975,.671],[.988,.668],[.993,.659],[.991,.649],[.983,.644],[.969,.644],[.963,.65]],
  [[1.035,.673],[1.029,.661],[1.015,.662],[1.007,.669],[1.009,.686],[1.019,.693],[1.031,.691],[1.035,.684],[1.033,.661],[1.024,.643],[1.017,.641]]
 ]
 let random=rng(2039)
 const timing=[[451.46,454.17],[454.61,455.38],[455.46,456.12],[456.29,457.18],[457.34,458.25]]
 let marks=path.map((coords,j)=>{
  let curve=new T.CatmullRomCurve3(coords.map(([x,y])=>V(x,y,0)))
  let mat=shader(`uniform float reveal;
   void main(){
    if(st.x>reveal)discard;
    float pressure=.54+.32*noise(P.xy*678.)+.18*noise(P.xz*1856.);
    gl_FragColor=vec4(fog(vec3(1.,.703,.34)*(.59+lightAt(N)*.473)*pressure),1.);
   }`,{reveal:1})
  let o=mesh(date,new T.TubeGeometry(curve,128,j?.0021:.0026,7,false),mat,0xffe1ac,0,0,0)
  noShadow.push(o)
  return {curve,mat}
 })
 let hand=group(jamb)
 // Carpenter's marker at a shallow angle. A paper collar backs a wax point.
 let tip=[.003,.001,.006]
 rod(hand,[0,0,0],tip,.0018,0xffecbc,'base',.0046,18)
 rod(hand,tip,[.013,.005,.019],.0046,0xe5cca4,'base',.0076,16)
 rod(hand,[.013,.005,.019],[.128,.051,.172],.0077,0x8a291e,'base',.0077,8)
 for(let f of [.128,.134,.158]){
  rod(hand,[f*.74,f*.294,f],[f*.74+.0022,f*.294+.00082,f+.003],.0081,0xcdab61,'nickel',.0081,18)
 }
 let glove=0x68452d
 orb(hand,.103,.002,.12,.042,.039,.054,glove,'glove')
 line(hand,[[.104,-.001,.13],[.082,.006,.099],[.051,.026,.067],[.037,.014,.045]],.0127,0x866349,'glove',22)
 for(let j=0;j<4;j++){
  let h=-j*.0164,d=j*.012
  line(hand,[[.099+3*d,.018+h,.119],[.107+d,.018+h,.065+d*.5],[.082+d,.018+h,.039+d],[.053+d,.011+h,.046+d],[.054+d,.004+h,.068+d]],.0098,glove,'glove',19)
  line(hand,[[.09+d,.026+h,.052+d],[.085+d,.027+h,.042+d],[.076+d,.027+h,.036+d]],.00078,0xc2a883,'glove',9)
 }
 line(hand,[[.129,-.017,.092],[.137,.005,.132],[.115,.019,.146]],.002,0x9f7953,'glove')
 rod(hand,[.117,-.009,.134],[.161,-.024,.183],.044,0x493930,'glove',.048,20)
 rod(hand,[.138,-.019,.159],[.177,-.03,.196],.047,0x43413b,'cloth',.05,21)
 rod(hand,[.159,-.023,.181],[.561,-.251,.513],.053,0x294754,'cloth',.093,24)
 for(let i=0;i<4;i++)rod(hand,[.161+i*.012,-.026-i*.006,.184+i*.010],[.171+i*.012,-.032-i*.006,.194+i*.010],.054+i*.001,0x2c424a,'cloth',.056+i*.001,19)
 bake(hand)
 animate(e=>{
  jamb.visible=e.year>=2038.92
  const t=e.directed?e.t:500
  hand.visible=t>=450.3&&t<459.84
  let x=.78,y=.561,z=.205
  for(let [j,m] of marks.entries()){
   let [a,b]=timing[j],p=s(a,b,t),q=m.curve.getPointAt(p)
   m.mat.uniforms.reveal.value=p
   if(t>=a&&t<=b){x=q.x;y=q.y;z=0}
   if(j===0&&t<a){
    const f=s(450.3,a,t)
    x=mix(1.267,q.x,f);y=mix(.492,q.y,f);z=.151*(1-f)
   }
   const next=timing[j+1]?.[0]??459.84
   if(t>b&&t<next){
    let dest=marks[j+1]?.curve.getPointAt(0)||V(1.489,.43,0),f=s(b,next,t)
    x=mix(q.x,dest.x,f);y=mix(q.y,dest.y,f)
    z=j===4?.166*f:.018*Math.sin(Math.PI*f)
   }
  }
  hand.rotation.z=-.14+.078*Math.cos(e.time*3.4)
  hand.position.set(x,y,.226+z)
 })
}
