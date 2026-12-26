import {headlamp} from './lamplight.js'
import {portGlass} from './window.js'
import {Hardware} from './hardware.js'
import {mesh,V,dataGeo} from './forms.js'
const {sin,cos,abs,PI,pow}=Math
const TAU=PI*2
const jet='#282425',brass='#ffcc78',nickel='#eee1bd',bronze='#9a4b23',black='#151618'

// Lathe a gently squared port along the keeper's line of sight. Rings give
// the cast hood, turned brass, neoprene lip and a convex window separate edges.
function port(profile,power=4.6,sides=128){
  const pos=[],uv=[],color=[],idx=[]
  for(let i=0;i<profile.length;i++){
    const [x,h,w,tone=1]=profile[i]
    for(let j=0;j<=sides;j++){
      const angle=(j%sides)/sides*TAU
      const y=cos(angle),z=sin(angle)
      const r=pow(pow(abs(y),power)+pow(abs(z),power),-1/power)
      pos.push(x,h*r*y,w*r*z)
      uv.push(i/(profile.length-1),j/sides);color.push(tone,tone,tone)
      const k=i*(sides+1)+j
      if(j<sides&&i<profile.length-1)idx.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)
    }
  }
  const g=dataGeo(pos,null,uv,color,idx)
  const n=g.attributes.normal
  for(let i=0;i<profile.length;i++){
    const start=i*(sides+1),end=start+sides
    const a=V().fromBufferAttribute(n,start).add(V().fromBufferAttribute(n,end)).normalize()
    n.setXYZ(start,a.x,a.y,a.z);n.setXYZ(end,a.x,a.y,a.z)
  }
  g.userData.grid=[sides,profile.length-1,4,1,false]
  return g
}
function bolt(b,x,y,z,s,rad,angle){
  b.add('pipe_14','solid',black,x,y,z-.002*s,rad*1.36,.012,rad*1.36,PI/2)
  b.add('pipe_18','copper',bronze,x,y,z+.004*s,rad*1.21,.007,rad*1.21,PI/2)
  b.add('pipe_18','copper',nickel,x,y,z+.008*s,rad,.006,rad,PI/2,0,angle)
  b.add('orb_16_8','copper',nickel,x,y,z+.01*s,rad,.92*rad,.009)
  b.add('tile','solid','#322a22',x,y,z+.014*s,rad*.747,.0036,.0024,0,0,angle)
}
export function buildHelmet(w,shell,bag){
  const b=new Hardware(w),neck=.12
  // Rolled lower rim and the riveted meridian holding the two halves together.
  b.add('orb_64_46','enamel','#ffb21e',0,neck,0,.858,.812,.865)
  for(const [x,d,r,col] of [[-.145,.82,.014,bronze],[-.13,.829,.008,brass],[-.124,.842,.004,black]]){
    b.add('crown_66_'+r+'_7','copper',col,x,neck,0,d,d*.948,d,0,PI/2)
  }
  for(let i=0;i<25;i++){
    const a=TAU*i/25
    b.add('pipe_9','copper',i%3?nickel:bronze,-.103,neck+.393*cos(a),.421*sin(a),.017,.014,.017,a)
  }
  b.add(port([[-.034,.238,.378,.54],[.028,.274,.438,.75],[.134,.288,.449,1],[.319,.268,.435,1],[.417,.257,.418,.94],[.445,.246,.404,.74]]),'enamel','#db8028',0,neck,0)
  b.add(port([[.31,.268,.435,.75],[.342,.271,.435],[.349,.266,.432,.63]]),'copper','#b06b37',0,neck,0)
  b.add(port([[.383,.255,.418,.2],[.398,.266,.426,.93],[.425,.265,.426],[.44,.256,.418,.61],[.441,.237,.403,.38]]),'copper',brass,0,neck,0)
  b.add(port([[.422,.247,.41,.57],[.435,.255,.416],[.464,.247,.406],[.47,.233,.397,.28],[.47,.217,.384,.54]]),'solid','#1c2125',0,neck,0)
  b.add(port([[.445,.228,.39,.5],[.466,.236,.397],[.485,.24,.401],[.498,.234,.398],[.503,.21,.375,.88],[.506,.204,.369,.52]]),'copper','#efbb68',0,neck,0)
  b.add(port([[.496,.214,.375,.5],[.519,.209,.369],[.533,.198,.355],[.532,.185,.341,.57],[.511,.174,.331]]),'solid','#10191d',0,neck,0)
  const glass=[]
  for(let i=0;i<=39;i++){
    const f=1-i/39*.999995
    glass.push([.575-.057*f*f,.19*f,.345*f])
  }
  const pane=mesh(shell,port(glass),portGlass(w),0,neck,0)
  pane.castShadow=false
  const thin=port(glass.filter((_,i)=>i%3===0),4.6,40)
  w.detail.add(pane,thin)
  for(let j=0;j<22;j++){
    const a=TAU*j/22,r=pow(abs(cos(a))**4.6+abs(sin(a))**4.6,-1/4.6)
    const y=neck+cos(a)*r*.22,z=sin(a)*r*.386
    b.add('pipe_8','solid',black,.505,y,z,.017,.006,.017,0,0,-PI/2)
    b.add('pipe_6','copper',nickel,.509,y,z,.012,.006,.012,0,0,-PI/2)
    b.box('solid','#372b1f',.512,y,z,.001,.003,.009,a*3.21)
  }
  // Continuous rubber compression ring and a narrow bright bevel, both
  // formed against the same profile as the lens.
  b.add(port([[.525,.194,.352,.28],[.531,.191,.349,.89],[.533,.189,.347],[.533,.186,.343,.41],[.528,.185,.341,.47]]),'copper','#ae723b',0,neck,0)
  for(let s of [-1,1]){
    const x=-.052
    // The diver's screw-on radio cup, engraved outer dial and slotted fasteners.
    for(const [z,r,h,col,key] of [[.427,.334,.084,'#182329','solid'],[.457,.306,.053,'#9a5426','copper'],[.484,.297,.021,brass,'copper'],[.496,.258,.023,'#452719','copper'],[.504,.183,.022,brass,'copper'],[.517,.158,.017,black,'solid'],[.53,.113,.03,'#ad5422','copper'],[.543,.087,.012,nickel,'copper']]){
      b.add('pipe_72',key,col,x,neck,z*s,r,h,r,PI/2)
    }
    b.add('crown_40_0.023','copper',brass,x,neck,.502*s,.246,.246,.151)
    b.add('crown_40_0.05','solid','#322621',x,neck,.536*s,.102,.102,.072)
    b.box('solid',black,x,neck,.55*s,.062,.012,.006,0,0,.67*s)
    for(let j=0;j<32;j++){
      const a=j*TAU/32
      b.box('copper',j%4?brass:nickel,x+.138*cos(a),neck+.138*sin(a),.498*s,j%4?.009:.021,.004,.009,0,0,a)
      if(j%4===0)bolt(b,x+.103*cos(a),neck+.103*sin(a),.513*s,s,.024,a*6.35)
    }
    for(let j=0;j<58;j++){
      const a=TAU*j/58
      b.add('pipe_5','copper',j%2?'#b17b41':'#8f5829',x+.1522*cos(a),neck+.1522*sin(a),s*.46,.0046,.041,.0046,PI/2)
    }
    b.add('crown_72_0.007_6','copper',nickel,x,neck,.498*s,.288,.288,.14)
    // Recessed filter screen, six adjustable bronze louvres and a pair of
    // brackets that follow the taper of the right and left cheeks.
    for(let d of [-1,1])b.add('cap','copper',bronze,.219+d*.003,.088+.051*d,.440*s,.166,.006,.009,0,.069*s,.0)
    for(let j=0;j<7;j++){
      const x=.152+j*.022
      const z=.445-.00142*j
      b.add('cap','solid','#090d10',x,.088,z*s,.019,.093,.013,0,.071*s,-.167)
      b.add('cap','copper','#b9632c',x+.003,.088,(z+.006)*s,.009,.085,.013,0,.53*s,-.167)
      b.add('pipe_7','copper','#ffd783',x+.007,.088,(z+.01)*s,.0021,.081,.0021,0,.03*s,-.167)
    }
    for(let j=0;j<6;j++)bolt(b,.141+j*.033,.227,(.444-.00305*j)*s,s,.015,j*1.27)
    // Flex conduit with bronze ferrules at both ends.
    const tube=t=>[-.247-.242*sin(PI*t)+.059*t,-.076-.225*t-.048*sin(PI*t),s*(.18+.058*cos(t*3.08))]
    for(let j=0;j<28;j++){
      const end=j<3||j>24
      b.beam(end||j%4===1?'copper':'solid',end?brass:j%4===1?bronze:jet,tube(j/28),tube((j+1)/28),end?.059:j%2?.046:.05,'pipe_10')
    }
    const nipple=tube(0)
    b.add('orb_16','copper',brass,...nipple,.085,.085,.085)
  }
  for(let i=-3;i<=3;i++){
    b.add('cap','solid',black,-.424,.132+i*.03,0,.024,.018,.117)
    b.add('cap','copper',bronze,-.434,.14+i*.03,0,.011,.009,.144)
  }
  headlamp(w,b,shell)
  b.flush(shell)
}
