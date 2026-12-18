import {T,V,TAU,PI,sin,cos,mesh,pipe,seed,canvasMap,group,rail,RAIL,SPARS,POST,smooth,bell,mix} from './core.js'
import {panelSkins,returnAir,workstation,grille} from './fixtures.js'
import {finish as dressSet} from './finish.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function batch(obj){
 const lists=new Map()
 obj.updateWorldMatrix(true,true)
 const inv=obj.matrixWorld.clone().invert()
 obj.traverse(m=>{
  if(!m.isMesh)return
  let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
  if(!lists.has(m.material))lists.set(m.material,[])
  lists.get(m.material).push(g)
 })
 obj.clear()
 for(let [mat,gs] of lists){let g=mergeGeometries(gs);mesh(obj,g,mat);for(let a of gs)a.dispose()}
}
export function patina(){
 let rnd=seed(710)
 return canvasMap(1024,1024,(c,w,h)=>{
  let pix=c.createImageData(w,h)
  for(let y=0;y<h;y++){
   let brush=20*rnd()+6*sin(y/7)
   for(let x=0;x<w;x++){
    let i=4*(x+y*w),t=128+brush+18*rnd()+8*sin(.031*x+.023*y)+6*sin(.072*x+.005*y)
    pix.data.set([t,t,t,255],i)
   }
  }
  c.putImageData(pix,0,0)
  for(let j=0;j<4300;j++){
   let x=w*rnd(),y=h*rnd(),rot=rnd()**5
   c.strokeStyle=rnd()<.65?'#191c1d40':'#d8d7c153';c.lineWidth=.1+rnd()*1.25;c.beginPath();c.moveTo(x,y);c.lineTo(x+3+rnd()*75,y+rot*34*(rnd()-.5));c.stroke()
  }
  for(let j=0;j<155;j++){let x=w*rnd(),y=h*rnd();c.fillStyle='#2519140e';c.beginPath();c.ellipse(x,y,rnd()*23,rnd()*15,0,0,TAU);c.fill()}
 })
}
export const basic=(color,power=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power)})
export const std=(color,metalness=.2,roughness=.45,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
export const box=(g,m,x,y,z,w,h,d,b=0)=>mesh(g,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),m,x,y,z)
export const drum=(g,m,x,y,z,r,h,n=72)=>mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
export const ring=(g,m,r,y,b=.01,n=128)=>{let o=mesh(g,new T.TorusGeometry(r,b,10,n),m,0,y,0);o.rotation.x=PI/2;return o}
export const ball=(g,m,x,y,z,a,b=a,c=a)=>{let o=mesh(g,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(a,b,c);return o}
export const arc=(g,m,r,y,h,t,l,n=64)=>mesh(g,new T.CylinderGeometry(r,r,h,n,1,true,t,l),m,0,y,0)
export const around=(g,n,r,fn,off=0)=>{for(let i=0;i<n;i++){let a=i*TAU/n+off,s=group(g,r*sin(a),0,r*cos(a));s.rotation.y=a;fn(s,i,a)}}
function plate(g,m,x,y,z,w,h,txt){
 let map=canvasMap(1024,256,(c,W,H)=>{
  c.fillStyle='#807a69';c.fillRect(0,0,W,H)
  let rnd=seed(37)
  for(let j=0;j<800;j++){c.fillStyle=rnd()>.5?'#c6bb9b31':'#25263233';c.fillRect(W*rnd(),H*rnd(),rnd()*250,1)}
  c.textAlign='center';c.font='600 112px monospace';c.fillStyle='#dcd5b4';c.fillText(txt,W/2,174);c.fillStyle='#181b1a';c.fillText(txt,W/2,170)
 });map.colorSpace=T.SRGBColorSpace
 box(g,m,x,y,z,w+.009,h+.009,.009,.003)
 mesh(g,new T.PlaneGeometry(w,h),std(0xffffff,.35,.45,{map}),x,y,z+.005)
}
export class Well{
 constructor(scene,u){
 this.u=u;this.scene=scene;const set=group(scene),metal=patina(),rnd=seed(7701)
 const finish={map:metal,bumpMap:metal,bumpScale:.0017,roughnessMap:metal}
 const brushed=std(0xd7d7cd,.78,.52,finish),dark=std(0x393f42,.76,.69,finish),bronze=std(0xb98351,.71,.54,finish),nickel=std(0xc0c4c3,.86,.24),gasket=std(0x171b1d,.12,.54),paint=std(0x889797,.28,.61,finish),ceramic=std(0xc7c6b2,.16,.29,finish),black=std(0x060b0d,.2,.39)
 const tubeLight=basic(0xdef5ff,3.4),pilot=basic(0xffb661,2.15)
 this.m={brushed,dark,bronze,nickel,gasket,paint,ceramic,black,pilot,tubeLight}
 scene.background=new T.Color(0x0c1113);scene.fog=new T.FogExp2(0x10191d,.087)
 this.hi=new T.HemisphereLight(0xd2e6f8,0x887462,1);scene.add(this.hi)
 this.key=new T.PointLight(0xe3f6ff,4,6,1.7);scene.add(this.key)
 this.ambient=new T.PointLight(0xb6dcff,5,9,1.8);this.ambient.position.set(-1.65,1.7,-1.4);scene.add(this.ambient)
 this.work=new T.PointLight(0xffb775,3.6,6);this.work.position.set(2.403,.244,-2.321);scene.add(this.work)
 this.back=new T.PointLight(0x97d9ee,2,8);this.back.position.set(.4,1.32,3.43);scene.add(this.back)
 const cubeRT=this.cubeRT=new T.WebGLCubeRenderTarget(384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 this.cube=new T.CubeCamera(.075,18,cubeRT)
 // Recessed plinth, load rings and paired seal.
 this.tank=group(scene)
 for(let sign of [-1,1]){
 let s=group(this.tank);if(sign<0)s.rotation.z=PI
 for(let [y,r,h,m] of [[1.005,.93,.024,gasket],[1.032,.969,.038,brushed],[1.1,.947,.106,ceramic],[1.16,.956,.024,dark],[1.19,.974,.042,brushed],[1.219,.899,.025,gasket],[1.235,.871,.038,dark]])drum(s,m,0,y,0,r,h,160)
 for(let [r,y,th,m] of [[.927,.997,.011,nickel],[.962,1.016,.008,nickel],[.956,1.053,.006,gasket],[.946,1.142,.005,brushed],[.971,1.192,.005,nickel],[.901,1.218,.006,bronze],[.87,.992,.004,dark]])ring(s,m,r,y,th,160)
 around(s,32,.947,(part,i)=>{
  box(part,brushed,0,1.098,.009,.053,.149,.029,.006)
  for(let j of [1.049,1.145]){
   let b=drum(part,dark,0,j,.028,.016,.009,32);b.rotation.x=PI/2
   let f=drum(part,nickel,0,j,.035,.012,.01,6);f.rotation.x=PI/2;f.rotation.y=rnd()
   let h=drum(part,gasket,0,j,.041,.005,.002,6);h.rotation.x=PI/2
  }
  if(i%4===2)box(part,bronze,.043,1.1,.001,.013,.073,.014,.003)
 },PI/32)
 around(s,64,.946,(g,i)=>box(g,dark,0,1.083,0,.002,i%4?.014:.033,.004),PI/64)
 }
 plate(this.tank,brushed,0,-1.099,.982,.299,.068,'LACUNA / 07')
 drum(set,dark,0,-1.372,0,.836,.25,144);ring(set,gasket,.837,-1.49,.024)
 for(let r of [.92,1.14,1.27,1.52,2.88,3.6,4.21])ring(set,brushed,r,-1.515,.009)
 drum(set,paint,0,-1.561,0,5.61,.08,128)
 drum(set,gasket,0,-1.514,0,1.27,.018,140);drum(set,dark,0,-1.503,0,1.13,.013,140)
 around(set,184,1.205,(g)=>box(g,brushed,0,-1.501,0,.019,.014,.123))
 around(set,32,3.48,(g,i)=>{box(g,dark,0,-1.52,0,.007,.004,3.9)
 for(let y of [-1.3,1.68]){drum(g,brushed,0,-1.514,y,.013,.016,6)}})
 // Observation wall with an opening to the annex at +Z.
 drum(set,dark,0,2.05,0,5.6,.09,120)
 for(let r of [1.04,1.41,2.57,4.26,5.39])ring(set,dark,r,1.96,.062)
 const skins=panelSkins(this.m)
 around(set,24,5.16,(s,i,a)=>{
 if(i===0||i===1||i===23)return
 box(s,skins[i%3],0,.23,0,1.35,3.48,.16)
 box(s,dark,-.657,.23,-.093,.054,3.46,.048)
 box(s,brushed,-.667,.23,-.123,.013,3.45,.011)
 for(let y of [-1.35,-.96,1.28,1.81])box(s,dark,0,y,-.109,1.35,.054,.054)
 if(i%3===0){
  box(s,gasket,0,.16,-.115,1.02,1.65,.116,.04)
  box(s,black,0,.16,-.182,.927,1.521,.035,.017)
  for(let y of [-.47,.8])box(s,brushed,0,y,-.21,.987,.024,.043)
  for(let j=0;j<8;j++)box(s,dark,0,-.36+j*.082,-.213,.927,.015,.049).rotation.x=.32
  returnAir(s,this.m)
  box(s,tubeLight,0,1.4,-.185,.78,.026,.015)
 }else{
  for(let j of [-1,1]){box(s,brushed,j*.57,.2,-.107,.017,1.93,.027);for(let q of [-.65,1.06])box(s,dark,j*.57,q,-.116,.042,.05,.039)}
 }
 })
 // Overhead support ribs, conduits, practical task strips.
 around(set,9,3.4,(s,i)=>{
 box(s,dark,0,1.78,0,.145,.32,2.98)
 for(let j of [-1,1])box(s,brushed,j*.078,1.64,0,.048,.046,2.91)
 if(i%2){box(s,paint,.32,1.77,-.52,.29,.212,1.67)
 for(let x of [.244,.32,.396])box(s,tubeLight,x,1.655,-.52,.043,.02,1.53)}
 },.18)
 for(let i=0;i<6;i++){let a=i*TAU/6+.22
 mesh(set,pipe([V(.66*sin(a),1.22,.66*cos(a)),V(.66*sin(a),1.53,.66*cos(a)),V(1.3*sin(a),1.84,1.3*cos(a)),V(3.92*sin(a),1.855,3.92*cos(a))],.043,12),i%2?dark:brushed)}
 for(let r of [RAIL-.036,RAIL+.038])for(let j of [-1,1])ring(set,brushed,r,j*1.341,.019,160)
 for(let j of [-1,1])ring(set,gasket,RAIL,j*1.351,.03,160)
 this.lampRig=group(scene);const slider=group(this.lampRig,0,0,RAIL-.001)
 box(slider,dark,0,.0,0,.139,2.62,.099,.018)
 box(slider,nickel,0,.15,-.053,.13,1.62,.032,.01)
 box(slider,gasket,0,.15,-.069,.112,1.59,.02)
 this.bar=basic(0xe1f4ff,4.5)
 for(let x of [-.021,.021])box(slider,this.bar,x,.15,-.083,.038,1.49,.011,.004)
 for(let j of [-1,1]){box(slider,brushed,0,j*1.276,0,.218,.154,.182,.022);box(slider,dark,0,j*1.267,.09,.08,.079,.025,.006)}
 batch(slider)
 // Three service posts. Large enough to move a real shadow across the tank.
 this.posts=[];around(scene,3,SPARS,(g)=>{
 this.posts.push(g);g.userData.inCube=true;
 box(g,dark,0,.215,0,.159,3.477,.186,.011)
 for(let dx of [-.057,.057])box(g,brushed,dx,.212,-.093,.022,3.42,.023)
 for(let y of [-1.394,-1.05,1.146,1.72])box(g,brushed,0,y,0,.22,.137,.234,.015)
 },POST)
 // A hinged brass shade over an enamel work bench.
 this.bulb=workstation(set,this.m)
 // Fan and grille.
 let mount=group(set,-2.44,.26,-4.08);mount.rotation.y=.51
 this.fan=group(scene,-2.44,.26,-4.08);this.fan.rotation.y=.51
 let rotor=this.rotor=group(this.fan,0,0,.11)
 ball(mount,gasket,0,0,0,.87,.87,.11)
 around(rotor,8,0,(s)=>{let b=box(s,brushed,.38,0,0,.681,.191,.028,.013);b.rotation.x=.45})
 for(let j=0;j<8;j++)rotor.children[j].rotation.set(0,0,TAU*j/8)
 ball(mount,brushed,0,0,.14,.135,.135,.09)
 for(let j=1;j<=8;j++)mesh(mount,new T.TorusGeometry(j*.105,j===8?.048:.007,8,80),brushed,0,0,.225)
 grille(mount,this.m)
 batch(rotor)
 batch(set);batch(this.tank)
 this.set=set;dressSet(set,this.m)
 }
 capture(renderer){
 const visible=this.scene.children.filter(o=>o.visible&&o!==this.set&&o!==this.lampRig&&!o.isLight&&!o.userData.inCube)
 for(let o of visible)o.visible=false
 this.scene.environment=null;this.cube.update(renderer,this.scene);this.scene.environment=this.cubeRT.texture;this.scene.environmentIntensity=.52
 this.u.env.value=this.cubeRT.texture
 for(let o of visible)o.visible=true
 }
 update(s){
 const l=rail(s.light);this.u.lamp.value.copy(l);this.key.position.copy(l);this.key.intensity=s.lit*(2.86+2.2*s.white)*(RAIL/1.32)**1.67
 this.lampRig.rotation.y=s.light;this.bar.color.set(0xe1f4ff).multiplyScalar(3.7*s.lit)
 this.ambient.intensity=3.7+6*s.white
 this.hi.intensity=.44+1.08*s.white
 this.work.intensity=4*(1-s.blackout);this.bulb.color.set(0xffb96e).multiplyScalar((1-s.blackout)*3.7)
 this.back.intensity=1.5+2.7*s.change
 this.rotor.rotation.z=s.fan
 this.tank.position.y=s.shake*.007
 }
}
