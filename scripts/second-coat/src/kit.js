import {T,V,group,mesh,line,orb,box,rod,bake,surface,board,label,tau} from './stage.js'
function ring(g,x,y,z,w,h,wire,col,mat){
 const o=mesh(g,new T.TorusGeometry(1,wire/w,7,37),mat,col,x,y,z,w,h,w)
 return o
}
function spectacles(g,x,round){
 const brass=round?0x705039:0x393332
 const lens=surface('glass',null,.073)
 for(let sg of [-1,1]){
  let w=round?.0231:.027,h=round?.021:.018
  const x0=sg*(x+.0015)
  let rim=ring(g,x0,.001,.033,w,h,.00125,brass,'nickel')
  rim.rotation.y=.208*sg
  let eye=orb(g,x0,.001,.033,w*.964,h*.972,.0012,0xbad5d9,lens)
  eye.rotation.y=rim.rotation.y
  line(g,[[x0+sg*(w-.002),.008,.029],[sg*.064,.008,.021],[sg*.075,.007,-.043],[sg*.076,.006,-.081],[sg*.074,-.018,-.098]],.00142,brass,'metal')
  line(g,[[sg*.075,.006,-.064],[sg*.076,.006,-.081],[sg*.074,-.018,-.098]],.00207,0x483128,'rubber')
  rod(g,[sg*.059,.008,.027],[sg*.062,.008,.024],.002,0x998368,'nickel')
  // Short, curved pad arms connect the rims to the sides of the bridge.
  line(g,[[sg*.010,.008,.037],[sg*.008,.005,.031],[sg*.009,-.001,.024]],.00086,brass,'nickel',10)
  orb(g,sg*.009,-.003,.024,.00175,.0041,.0027,round?0xa49279:0x67574a,'base')
 }
 line(g,[[-.012,.007,.036],[0,.013,.038],[.012,.007,.036]],.0013,brass,'nickel')
}
function cycleHelmet(g){
 const red=0xc45527,dark=0x212329
 // Arched hard shell with a narrow leading lip, vent channels, retention strap and rear reflector.
 const cap=mesh(g,new T.SphereGeometry(1,32,14,0,tau,0,1.79),'enamel',red,0,.046,-.073,.098,.105,.134)
 cap.rotation.x=-.051
 let base=ring(g,0,.032,-.075,.094,.128,.0068,dark,'rubber')
 base.rotation.x=1.52
 for(let i=-2;i<=2;i++){
  let x=i*.033
  let mid=.045+.103*Math.sqrt(1-(x/.099)**2)
  let vent=orb(g,x,mid-.01,-.068,.010,.010,.069,0x202528,'rubber')
  vent.rotation.x=-.051;vent.rotation.z=-x*7
 }
 for(let k of [-1,1]){
  line(g,[[k*.083,.03,-.114],[k*.083,-.037,-.075],[k*.073,-.071,-.052],[k*.049,-.102,-.032],[0,-.117,-.023]],.0041,dark,'rubber')
  line(g,[[k*.078,.024,-.006],[k*.078,-.005,-.023],[k*.074,-.056,-.053]],.0036,dark,'rubber')
  box(g,k*.079,-.052,-.059,.008,.013,.014,0x181c1d)
  orb(g,k*.084,.081,-.076,.0048,.011,.053,dark,'rubber')
 }
 box(g,0,.061,-.201,.049,.01,.005,0xd4351a,surface('litAlways',null,1.34))
}
function helmet(g,light){
 const col=light?0xdecfc0:0xe8a53e
 const c=group(g,0,.04,-.071)
 c.rotation.x=.068
 let profile=[[.094,0],[.095,.015],[.092,.041],[.085,.062],[.069,.081],[.048,.092],[.026,.096],[0,.097]]
 mesh(c,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),42),'enamel',col,0,0,0,1,1,1.22)
 for(let i of [-1,1]){
  line(c,[[i*.025,.049,.093],[i*.021,.095,.037],[i*.019,.102,-.011],[i*.021,.087,-.073],[i*.031,.057,-.105]],.0052,col,'enamel')
  box(c,i*.095,.016,-.022,.008,.025,.059,0x373a38,'rubber')
  box(c,i*.098,.016,-.022,.005,.014,.045,0x85938d,'metal')
  for(let j=0;j<3;j++)box(c,i*.096,.022,.016+.007*j,.004,.009,.003,0x6e5637)
 }
 for(let y of [-.011,-.006,.002]){
  let t=ring(c,0,y,-.004,.095,.115,.0042,y<0?0x3a3935:col,'rubber')
  t.rotation.x=Math.PI/2
 }
 const lip=orb(c,0,-.004,.063,.112,.0055,.102,col,'enamel')
 lip.rotation.x=.043
 line(c,[[-.102,-.006,.106],[-.063,-.007,.149],[0,-.01,.164],[.066,-.009,.148],[.102,-.006,.106]],.0031,col,'enamel')
 box(c,0,.026,.114,.064,.032,.017,0x313530,'rubber')
 box(c,0,.026,.123,.052,.021,.006,0x8b8e83,'metal')
 box(c,0,.026,.126,.043,.012,.003,0xf3f0ce,surface('litAlways',null,light?2.6:.77))
}
export function accessories(person){
 let {details:d,name,rest:r}=person
 const specs=['miles','ruth','iris','jack'].includes(name)
 if(!d.bike&&!d.safety&&!specs)return
 const center=r.eye_l.clone().lerp(r.eye_r,.5).sub(r.head)
 const g=group(person.attach('head'),...center.toArray())
 if(specs)spectacles(group(g,0,-.003,-.0035),r.eye_l.x,name==='miles'||name==='jack')
 if(d.safety)helmet(g,name==='bea')
 if(d.bike)cycleHelmet(g)
 bake(g)
}
