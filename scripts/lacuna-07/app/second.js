// Second Breath. Film time is deterministic; the living clock keeps moving
// when the viewer stops the narrative to examine a structure in the lab.
import {V,mix,clamp,sin,cos,PI,TAU,smooth,gate,bell,rail} from './core.js'
export const BIRTH=615,FINISH=BIRTH+300
export const chaptersII=['The hatch','Free water','Borrowed pulse','Counterbeat','The nursery']
export const timesII=[0,54,111,174,232,300].map(v=>BIRTH+v)
export const LURE=[75,87], PLEA=[192,204]
export function contactAfter(m,f,point){
 const a=f-BIRTH
 if(a>=LURE[0]&&a<LURE[1]){
  m.calls??=[]
  m.firstCall??=a
  // Retain just the approach point on the near pane. No raw event stream.
  m.calls.push({a,x:clamp(point?.x||0,-.39,.39),y:clamp(point?.y||0,-.34,.39)})
  if(m.calls.length>8)m.calls.shift()
 }
 if(a>=PLEA[0]&&a<PLEA[1]&&m.gift==null)m.gift=a
}
export function resetAfter(m,f=0){
 const a=f-BIRTH
 if(a<PLEA[0]||a<(m.gift??-1))m.gift=null
 m.calls=(m.calls||[]).filter(v=>v.a<=a)
 if(!m.calls.length)m.firstCall=null
}
// Positions are not pre-baked to an angle: the daughter travels in metres,
// a holdfast is driven by the actual ring in the miniature and a proboscis
// can attach to one specific moving ventricular wall.
export function nextBeat(s,m){
 const a=s.f-BIRTH,t=s.t
 const S=(lo,hi)=>smooth(lo,hi,a),G=(i,j,k,l)=>gate(i,j,k,l,a),B=(v,w)=>bell(a,v,w)
 const gift=m.gift!=null&&a>=m.gift?m.gift:null,accept=gift!=null
 const giveBack=accept?smooth(gift,gift+3.65,a):0
 const held=smooth(120,129,a)*(1-smooth(167,171,a))
 const stolen=(.25*S(128,133)+.34*S(138,143)+.41*S(149,154))*(1-giveBack)
 const age=accept?a-gift:1e4
 const kick=G(33,35.4,36,38)+.56*B(46,.75)+.8*B(56,1.26)+B(63,.85)+B(70,1.1)+.74*B(89,.64)+.82*B(107,.96)+B(168.2,.63)+.7*B(179,.51)+.58*B(212,.72)
 const spread=smooth(11.8,21,a)*.43+.57*S(22,33)-.4*B(34.8,1.33)-.68*B(56.5,3.5)-.37*B(89.04,.77)-.62*B(168.2,1.9)
 // The first interval is inherited. An answer sets the third valve's
 // delay without retiming pulses already travelling along the feeder.
 const interval=clamp(s.offsets[1],.23,1.28)
 const pulseTime=3.24+.42*(interval-.5)
 const phase=((t-BIRTH-6.78)%pulseTime+pulseTime)%pulseTime
 const beat=(off,w)=>bell(phase,off,w)+bell(phase-pulseTime,off,w)
 const inherited=clamp(s.offsets[2]-s.offsets[1],.27,1.42)
 const gap=accept?mix(inherited,clamp((gift-192)*.385,.24,1.47),giveBack):inherited
 const triad=[beat(.12,.143),beat(.12+interval,.136),beat(.12+interval+gap,.187)]
 const flash=B(6.8,.24)+B(10.7,.27)+B(14.8,.31)+S(16,35)*(.46+.52*S(115,160))*beat(.2,.23)
 const take=[128,138,149].map(k=>smooth(k,k+4.5,a))
 const lodged=(take[0]+take[1]+take[2])/3
 const larva=clamp(.004+.066*S(5,14)+.143*S(14,29)+.171*S(30,51)+.085*S(59,70)+.13*S(84,97)+.327*lodged+.074*S(168,186))
 const call=m.calls?.findLast(c=>c.a<=a)
 const pull=call?smooth(m.firstCall??call.a,(m.firstCall??call.a)+2.44,a):0
 const chosen=!!call&&a>=call.a
 const send=chosen?1:0
 const target=V(.091,.114,.804)
 if(send){
  for(const c of m.calls){
   if(a<c.a)continue
   const v=smooth(c.a,c.a+1.78,a)
   target.x=mix(target.x,c.x,v);target.y=mix(target.y,c.y,v)
  }
 }
 // The curved inside surface has radius .885, including near its poles.
 target.z=Math.sqrt(.816**2-target.x**2)
 const rest=S(219,228)*(1-S(285,296))
 const awake=accept?giveBack:S(204,211)
 const surge=accept?bell(age,.36,.325):B(204.27,.37)
 const arrival=S(248,266),rush=S(266,268.5)
 const echo=accept?1.-.42*S(269,277):1.
 s.after={a,larva,spread,kick,flash,take,lodged,gift,age,accept,giveBack,held,stolen,call,target,pull,send,rest,awake,surge,arrival,rush,echo,
  light:G(39,50,91,110),grown:S(147,175),opening:S(225,237),veil:S(216,224),
  triad,childBeat:mix(flash,triad[0]+.68*triad[1]+.82*triad[2],lodged),
  print:G(91,94,100,108)+.48*G(285,290,298,300),mature:S(165,180)}
 s.beats[1]*=1-.963*stolen
 s.beats[1]+=accept?bell(age,3.71,.194)*1.15:0
 s.heatLoss=stolen;s.seamPulse+=.9*surge+.71*B(167,1.1)
 s.heave+=.53*B(127,1.2)+.53*B(138.35,1.04)+.79*B(149.53,1.56)+.52*B(169.17,1.53)+surge*.32
 s.stress+=.26*G(120,142,166,179)
 s.relief=clamp(s.relief+.43*G(154,169,194,207)+.29*B(270,1.5))
 s.shadow+=.57*G(220,227,273,281)
 s.inflate=clamp(s.inflate*(1.-stolen*.62)+.42*B(171,2.13)+.51*surge)
 s.lean-=.036*G(38,56,103,119)+.045*G(152,167,180,196)
 s.bodyAngle*=1.-.79*G(2,11,165,177)
 if(!m.white){
  s.white=mix(s.white,.345+.41*G(10,18,58,74)+.4*G(113,127,154,171)+.3*S(278,296),S(1,9))
  s.lit*=1.-.46*G(208,219,272,282)
 }
 if(m.light==null){
  const newLight=2.42+2.84*S(0,13)-.74*S(29,51)+1.43*S(62,97)-1.59*S(104,119)+1.19*S(146,171)+.288*S(183,201)+2.21*S(220,230)-2.62*S(271,284)
  s.light=newLight;s.L.copy(rail(s.light))
 }
 const shut=S(214,224),open=S(226,239)
 s.gate=s.gate*(1-shut)+open
 s.blackout*=1-.45*G(9,30,73,91)
 s.fog=s.fog*(1-S(0,5))+.082*G(84,92,100,109)+.12*G(277,287,295,300)
 s.smear*=1.-.78*S(0,8);s.trace*=1.-S(1,6);s.last*=1.-S(2,9)
 s.lookAway=.62*G(211,215,278,282);s.ghost=.36*G(205,211,219,224)
 s.shake+=.22*B(34.87,.34)*sin(21*a)+.3*B(168.27,.35)*sin(20*a)+(accept?.04:.74)*B(268.42,.48)*sin(18*a)
 s.communication=Math.max(s.communication||0,.37*flash+.47*surge)
 return s
}
// A rail of motivated close and wide framings. Both focus and field of view
// interpolate. Intermediate views during the wide turn never aim at the eye.
export function secondShot(s,w){
 const {a,accept,send}=s.after
 const j=w.young,P=j.body.position,C=V(0,.01,0),H=w.organs.hearts[1].position,A=j.seedPoint
 const aim=(x,y,z)=>P.clone().add(V(x,y,z))
 const aimAtHeart=P.clone().lerp(H,.41)
 const tube=j.bridgePoint
 const B=V(0,-.098,5.17),rear=V(.05,-.073,8.43)
 const forward=(x,y,z)=>V(x+P.x*.58,y+P.y*.63,z)
 const port=(x,y,z)=>V(x,y,z)
 const L=[
 [0,V(0,.073,2.923),C,35,1.4],
 [3,V(.09,.07,2.58),C,31,2],
 [8,V(.208,.044,1.466),A,9.2,4],
 [13.1,V(.16,.035,1.24),A.clone().add(V(0,0,.016)),3.67,8.2],
 [18,V(.078,.046,1.174),P,4.12,9.9],
 [24,V(-.095,.04,1.198),P,6.6,8.5],
 [31,V(-.148,.042,1.297),P,10.6,7.5],
 [36,V(-.216,.068,1.454),P.clone().lerp(A,.24),13.4,4],
 [42,V(.018,.036,1.638),P.clone().lerp(A,.3),15.5,3],
 [49,V(.42,.077,1.326),P,11.2,6],
 [54,V(.5,.128,1.51),P,17,4],
 [57,V(.47,.124,1.65),aim(0,.039,-.01),20,2],
 [61,V(.38,-.14,1.91),P.clone().lerp(C,.41),26,1.7],
 [67,V(.024,-.25,1.478),P,15.5,4],
 [72,V(-.29,-.018,1.57),P,17.3,4],
 [76,V(-.15,.17,1.93),C,29,2],
 [86,forward(.013,.06,1.624),P,21,2],
 [91,forward(-.025,.022,1.49),P,25,3.2],
 [94.5,forward(-.018,.025,1.282),aim(0,.013,.035),21.2,4.4],
 [98,forward(.038,.033,1.156),aim(0,.012,.037),14.1,5],
 [102,forward(.083,.016,1.229),P,26,2.1],
 [108,V(.242,.134,1.872),P.clone().lerp(C,.34),26,2.1],
 [112,V(.192,.11,2.258),C,32,1.6],
 [118,V(-.48,.164,1.218),aimAtHeart,26.3,3.1],
 [124,V(-.714,.19,1.144),aimAtHeart,23.8,3.3],
 [130,V(-.774,.221,1.114),tube,17.9,4.1],
 [134,V(-.846,.199,1.099),P.clone().lerp(tube,.43),16.72,4.7],
 [139,V(-.421,.071,1.362),aimAtHeart,18.5,3.3],
 [144,V(-.216,.188,1.371),P,14.4,3],
 [150,V(-.568,.189,1.363),aimAtHeart,21,3.8],
 [155,V(-.613,.069,1.194),P,16.3,5.],
 [162,V(-.303,.089,1.483),P,17.7,3.3],
 [168,V(-.078,.203,1.982),aimAtHeart,24,2.3],
 [173,V(-.083,.122,2.577),C,32,1.8],
 [179,V(.254,.088,1.69),P,23,3.2],
 [185,V(.192,.126,1.495),P,19.7,3.64],
 [190,V(-.089,.087,1.942),aimAtHeart,25.8,2],
 [202,V(-.054,.113,1.993),aimAtHeart,26.1,2.3],
 [209,V(-.218,.087,1.495),accept?aimAtHeart:P,23.7,3],
 [214,V(.025,.043,1.972),P,24,2],
 [218,V(-.021,.042,2.304),V(.13,.09,.78),33,2],
 [221,V(-.052,.05,2.436),V(-2.81,.17,1.48),44,1.1],
 [224,V(-.11,-.013,2.59),V(-2.46,-.11,4.53),43,1.2],
 [228,V(-.027,-.04,2.38),B,42,1.5],
 [234,V(-.027,-.02,2.554),B,38.2,1.35],
 [240,port(.253,-.12,3.12),rear,39,1.2],
 [249,port(.537,.21,3.858),V(-.54,.11,9.05),33,1.3],
 [255,port(-.287,.195,4.085),V(.58,-.174,9.3),32,1.3],
 [262,port(-.195,.037,3.86),V(.0,-.051,7.6),31,1.5],
 [266,port(.074,.072,3.521),V(.0,-.036,7.34),29,1.3],
 [268.7,port(.11,.036,3.046),V(0,-.098,5.44),34,2],
 [274,port(-.139,-.018,2.32),B,41,1.2],
 [278,port(.082,.05,2.463),V(2.451,.102,4.91),44,1],
 [281,V(.191,.084,2.504),V(2.68,.083,1.31),44,1.1],
 [284,V(.038,.055,2.415),P,34,1.8],
 [289,V(.103,.069,1.578),P,21,5],
 [294,V(-.015,.059,1.577),P,19,3.6],
 [300,V(0,.073,2.923),C,35,1.4]]
 let i=Math.max(0,L.findLastIndex(k=>k[0]<=a)),u=L[i],v=L[i+1]||u,r=u===v?0:smooth(u[0],v[0],a)
 const eye=u[1].clone().lerp(v[1],r),target=u[2].clone().lerp(v[2],r)
 let focus=eye.distanceTo(target)+.045*gate(10.5,12,13,16,a)-.119*gate(124,128,129,133,a)+.075*gate(151,152,153,156,a)
 return {eye,aim:target,fov:mix(u[3],v[3],r),aperture:mix(u[4],v[4],r),focus}
}
