// Three bearings conceal little refracting telescopes. Their remembered light
// becomes a guide on the seabed, in the procession and in the final engine.
import {T,V,smooth,lamp,glow} from './atelier.js?v=60'
import {group,bar,band,rim,ball,bolt,batch,bronze,brass,steel,ink,gold,black,glass} from './forge.js?v=60'
export const memory={
 seen:0,last:-1,tone:new T.Color(0xffcc7a),
 tint:[0x52f7eb,0xff844a,0xa492ff],
 reset(){this.seen=0;this.last=-1;this.tone.set(0xffcc7a)}
}
export function witnesses(scene){
 const base=group(scene),pupils=[],guide=lamp(scene,0x88faff,0,0,0,1,1.35)
 for(let i=0;i<3;i++){
  let a=Math.PI/2+Math.PI*2/3*i
  let mount=group(base,Math.cos(a)*5.696,Math.sin(a)*5.696,.355)
  let stone=glow(memory.tint[i]);stone.color.multiplyScalar(2.4)
  let barrel=group(mount),draw=group(barrel),leaves=[]
  mount.userData.eye=i
  band(mount,.302,.047,.088,0,bronze)
  rim(mount,.324,.011,.037,gold)
  for(let j=0;j<8;j++){
   let rail=group(mount);rail.rotation.z=Math.PI*j/4
   bar(rail,ink,.257,0,.052,.12,.046,.04)
   bolt(rail,.285,0,.077,.016)
   let hinge=group(rail,.255,0,.126),cap=group(hinge,-.255,0,0)
   cap.rotation.z=-Math.PI/8
   band(cap,.176,.153,.018,.011,j%2?brass:bronze,.776)
   band(cap,.141,.089,.007,.026,ink,.766)
   band(cap,.144,.01,.008,.03,gold,.758)
   bar(cap,gold,.16,0,.035,.116,.005,.006)
   ball(cap,stone,.21,.04,.032,.0064)
   leaves.push(hinge)
  }
  band(mount,.228,.048,.12,.05,ink)
  for(let j=0;j<4;j++)rim(barrel,.11,.007,.02+j*.026,brass)
  band(draw,.079,.04,.157,.045,steel)
  band(draw,.077,.041,.018,.122,gold)
  ball(draw,black,0,0,.108,.076)
  ball(draw,stone,0,0,.205,.037)
  ball(draw,glass,0,0,.131,.081)
  rim(draw,.059,.006,.181,brass)
  const inner=group(draw,0,0,.182)
  for(let s of [-1,1]){
   let orbit=rim(inner,.094,.003,0,s<0?stone:gold)
   orbit.rotation.y=s*.85
   ball(orbit,steel,0,.094,0,.014)
  }
  pupils.push({mount,barrel,draw,leaves,inner,a,open:0})
 }
 const {sets,sync}=batch(base)
 let target=-1
 function mark(i){target=i}
 function sense(pose,t,gaze,dt,manual,onFind){
  let active=t<13;for(let m of sets)m.visible=active
  if(!active){guide.intensity=0;return}
  let max=0
  for(let [i,o] of pupils.entries()){
   let {mount,draw,barrel,leaves,inner,a}=o,m=mount.position
   let v=pose.clone().sub(m),dist=v.length()
   let k=manual&&t<0?1-smooth(dist,.83,1.91):0
   if(i===target&&manual&&t<0)k=1
   let alert=smooth(gaze.z,.31,.96)*.29*smooth(gaze.x*Math.cos(a)+gaze.y*Math.sin(a),.08,.76)
   o.open+=(Math.max(k,alert)*(1-smooth(t,0,2))-o.open)*(1-Math.exp(-4*dt))
   let f=o.open
   if(k>.75&&f>.75&&memory.last!==i){
    memory.seen|=1<<i;memory.last=i;memory.tone.set(memory.tint[i])
    onFind(i)
   }
   if(f>max){max=f;guide.position.copy(m);guide.position.z+=.45;guide.color.set(memory.tint[i])}
   for(let [j,hinge] of leaves.entries())hinge.rotation.y=1.37*smooth(f,0,.84+j*.021)
   let out=smooth(f,.21,.97)
   draw.position.z=-.071+out*.206;inner.rotation.z+=dt*(.65+f*2.5)
   inner.scale.setScalar(.53+out*.94)
   v.normalize()
   barrel.rotation.y=(v.x*.38+gaze.x*gaze.z*.22)*(.32+.64*out)
   barrel.rotation.x=-(v.y*.38+gaze.y*gaze.z*.22)*(.32+.64*out)
  }
  guide.intensity=max*.12;sync()
 }
 function reset(){
  target=-1;memory.reset()
  for(const o of pupils)o.open=0
 }
 return {sense,mark,pupils,sets,reset}
}
