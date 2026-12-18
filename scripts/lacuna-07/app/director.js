import {T,V,sin,cos,PI,TAU,wrap,clamp,smooth,gate,mix,bell,rail,POST} from './core.js'
import {SEAM,BROW} from './rig.js'
import {BIRTH,chaptersII,timesII,nextBeat,secondShot} from './second.js'
export const chapters=['Trace','Three hearts','The first eye','The bad section','Breathing lesson','The birth in reverse','Between frames','The fit',...chaptersII]
export const times=[0,55,125,200,275,350,435,520,...timesII]
export function act(t){return Math.min(chapters.length-1,times.findLastIndex(k=>k<=t))}
export const SECOND=574, WAIT=8
export function memory(){return {last:-100,impact:0,a:0,attention:0,fear:0,still:0,point:V(0,0,.9),taps:[],history:[],paths:[],wipePath:[],drewAt:-100,pressure:0,familiar:0,answer:null,pattern:0,lastMove:0,lightChanges:0,chord:[.52,.86]}}
export function touch(m,t,f,a,p){
 const dt=t-m.last
 if(f>=SECOND&&f<SECOND+WAIT&&m.answer==null)m.answer=f
 m.fatigue=clamp((m.fatigue||0)+(dt<.6?.19:.04));m.impact=1.-m.familiar*.46-m.fatigue*.17
 m.familiar=clamp(m.familiar+(dt<4?.079:.029))
 m.attention=clamp(m.attention+.26);m.last=t;m.lastMove=t;m.point.copy(p);m.a=a
 if(dt<.115)return
 m.taps.push(t);if(m.taps.length>8)m.taps.shift()
 m.history.push({f,a,x:p.x,y:p.y});if(m.history.length>16)m.history.shift()
 if(m.taps.length>=3&&t-m.taps.at(-3)<5){
   m.chord=[clamp(m.taps.at(-2)-m.taps.at(-3),.18,1.9),clamp(dt,.18,2.05)]
   m.learned=true;m.imperfect=!m.commit;m.reply=t+1.15;m.commit=f
 }
 if(m.taps.length>=6){
  let seq=m.taps.slice(-6),diff=Math.abs((seq[1]-seq[0])-(seq[4]-seq[3]))+Math.abs((seq[2]-seq[1])-(seq[5]-seq[4]))
  if(diff<.22)m.pattern=1
 }
}
export function updateMind(m,dt,t,lab){
 m.fatigue=(m.fatigue||0)*Math.exp(-dt*.12);m.fear*=Math.exp(-1.42*dt);m.attention*=Math.exp(-.15*dt)
 m.still=lab?smooth(8,17,t-m.lastMove):0
 m.discovery=lab&&m.still>.62&&m.freeze
}
export function conduct(t,f,m){
 const S=(a,b)=>smooth(a,b,f),B=(a,b)=>bell(f,a,b),G=(a,b,c,d)=>gate(a,b,c,d,f)
 const age=Math.max(0,t-m.last),pressure=m.impact*Math.exp(-1.3*age),startle=m.fear
 let chord=m.chord||[.52,.86],acquired=m.learned?1:S(110,123)
 let rhythm=[mix(.515,chord[0],acquired),mix(.53,chord[1],acquired)]
 if(m.answer!=null&&f>=m.answer)rhythm[1]=clamp(m.answer-SECOND,.12,8)
 let period=2.64+rhythm[0]+rhythm[1],cycle=((t-(m.reply??58.1))%period+period)%period
 const offsets=[0,rhythm[0],rhythm[0]+rhythm[1]]
 const beats=offsets.map((n,i)=>bell(cycle,n,.167)+bell(cycle-period,n,.167)+.32*pressure*bell(i,1,.73))
 let breathGrowth=S(282,303),inflate=clamp(.78*G(285,292,293,294)+.18*G(293,294,296,298)*(.6+.4*sin(t*18))+G(300,306,308,312)*.84+G(316,322,325,330)+G(333,340,343,346)+S(349,353)*(.37+.24*sin(t*1.33))+.32*beats[2]*G(325,329,346,350))
 // One involuntary catch during each of the two living attempts. The
 // valve line then learns to interrupt the breath at the three offsets.
 const closure=G(327,332,347,350)*Math.max(...offsets.map(o=>bell(cycle,o,.128)+bell(cycle-period,o,.128)))
 inflate=clamp(inflate-.117*B(302.57,.236)-.19*B(319.49,.182)-.079*closure)
 if(m.lesson!=null){
  let age=t-m.lesson
  breathGrowth=Math.max(breathGrowth,gate(0,.82,10.8,12.4,age))
  inflate=Math.max(inflate,gate(0,5.1,6.8,11.5,age)*(1.-.31*bell(age,3.84,.14)))
 }
 const load=m.heaveChord??rhythm
 const first=386,second=first+6+load[0]*3,third=second+6+load[1]*3
 let heave=B(first,1.94)*.68+B(second,1.65)*.83+B(third,1.54)
 let ev=.37*S(357,381)+.054*heave+.08*S(first+1,second+1)+.55*S(third,third+2.83)
 let seamPulse=B(84,.94)+B(89,.92)+B(96,.74)+.39*beats[2]*S(103,120)
 let light=m.light??(-1.17+.36*sin(t*.142)+G(121,141.2,157.25,179.3)*(2.19-TAU)-.28*G(343,365,404,417)-.65*G(412,420,432,435))
 // The carriage is outside all three spars; its long route keeps it out of
 // the macro camera. Each stop carries its source into the next real shadow.
 if(f>=434&&f<524&&m.light==null){
   const tie=POST-TAU
   light=mix(light,tie,S(434,445))
   light-=TAU/3*(S(447,459)+S(461,471.65))
   light-=1.711*S(472.32,484)+1.572*S(482,497)
   light=mix(light,-TAU-1.46,S(498,524))
 }
 if(f>=524&&m.light==null)light=-1.46+S(524,566)*3.88
 let white=m.white?1:.11+.69*G(47,64,117,131)+.43*G(129,143,170,189)+.84*G(342,354,429,440)
 let alignment=wrap((light-POST)*3.)/3.
 let shadow=.59*G(439,444,472.2,474)*bell(alignment,0,.185)
 let lit=m.white?1.18:(.11+.90*S(25,56))*(1-shadow)
 let wipe=m.wiped==null?S(7,10):smooth(m.wiped,m.wiped+.28,t)
 let traceAt=m.wiped==null?13:m.wiped+3.3
 let trace=m.wiped==null?S(13,32):smooth(traceAt,traceAt+19,t)
 let camAlign=(1.-S(34,64))*.42
 let turn=1.42*G(441,445,447,451)+1.58*G(455,459,462,465)+1.53*G(469,472,473,478)
 let flatten=G(469,474,500,519)
 let target=m.alignment??0
 let bodyAngle=(.132*sin(t*.146)+.052*sin(t*.42)+camAlign+.18*startle)*(1.-G(340,352,434,439))+.094*G(350,370,420,434)+turn+target
 let approach=.061*S(445,452)+.094*S(459,466)
 let answer=m.answer,refuse=answer==null?S(582,586):0
 const recoilAge=f-third-2.83
 let s={t,f,act:m.original?Math.min(7,act(f)):act(f),age,pressure,startle,white,lit,light,L:rail(light),beats,ev,heave,seamPulse,inflate,closure,breathGrowth,second,third,period,offsets,cycle,
  bodyAngle,lean:m.attention*.078-(m.fatigue||0)*.026+approach*(1.-S(470,475)),stress:G(229,248,268,278),still:m.still,
  touchA:m.a,blister:S(124,143),eye:.17*S(141,146)+.55*S(146,151)+.28*S(151,155),lock:S(155,161),wave:S(163,181),buds:S(79,162),
  relief:answer==null?0:G(answer,answer+.55,601,611),lookAway:G(187,187.65,202,206),unzip:S(350,372),flow:t*2.56,stream:(.2+f*.012)%1,opacityBody:1.-S(470,473.2)+S(501,513),signet:m.pattern||0,
  fan:f<=275?t*4:1100+4*(Math.min(f,283)-275)-.25*(Math.min(f,283)-275)**2,
  scan:m.scan??(f>=200&&f<275),blackout:S(520,524),change:S(522,566),recoilAge,shake:(recoilAge<0?0:Math.exp(-recoilAge*3.18)*sin(21*recoilAge))+.54*B(79,.42),
  trace,wipe,handWipe:m.wiped!=null,fog:G(335,349,356,374)*.71+refuse*.55,smear:S(26,42),last:answer==null?0:S(600.95,601.61),echo:pressure,clearSpot:refuse*(1.-S(594,607)),
  flatten,filmSkin:.125*G(479.51,481.63,501,518)+.875*G(481.25,482.35,501,518),gate:(.55*S(521,529)+.45*S(529,544))*(answer==null?1:1-S(answer,answer+.8)*.44),
  answer,refuse,collapse:answer==null?0:S(answer+.025,answer+.57),discovery:m.discovery,shadow}
 if(m.white||m.light!=null)s.lit=m.white?1.18:1
 if(!m.white&&m.light==null)s.lit*=1.-.65*G(519,524,533,541)
 return f>=BIRTH&&!m.original?nextBeat(s,m):s
}
export function shot(s,world){
 if(s.after&&world.young)return secondShot(s,world)
 const {f,t}=s,a=world.eyes.hero,p=a.p.clone().addScaledVector(a.z,.05)
 const whole=V(0,.01,0),mark=V(0,.04,.92)
 let chamber=world.organs.hearts.map(h=>h.position)
 let valve=world.rig.at(SEAM,BROW+.66),fan=V(-2.44,.26,-4.08)
 const inspect=dist=>p.clone().addScaledVector(a.z,dist)
 const bay=V(0,-.206,5.21),drain=V(0,-1.45,2.21)
 const frames=[
 [0,V(-.065,.045,1.035),V(.008,.044,.922),6.25,4.76],[6,V(.007,.039,1.093),mark,26,3.6],[12,V(.02,.037,1.135),mark,27,3.5],
 [22,V(.011,.035,1.16),mark,24,3.4],[33,V(.075,.036,1.189),V(0,.04,.899),26,5.7],[40,V(.198,.064,1.257),V(0,.04,.891),26,4.6],
 [48,V(.32,.13,1.73),V(-.02,.02,.24),29,3.3],[55,V(.42,.15,3.475),whole,37,2.1],
 [63,V(.07,.038,3.18),whole,35,1],[68,V(-.03,.24,1.68),chamber[0],20,4.9],
 [73,V(-.21,.11,1.59),chamber[1],20,4.8],[78,V(-.11,-.17,1.736),chamber[2],22,5],
 [81,V(.06,-.035,2.32),whole,34,2],[88,V(.51,.36,1.73),p,21,6],[96,V(.60,.32,1.55),p,16,7],
 [104,V(.26,.02,2.61),whole,32,2],[119,V(-.08,-.16,2.85),whole,34,2],
 [128,V(.72,.33,1.24),p,17,6],[140,inspect(1.16),p,9,16],[155,inspect(1.16),p,7.8,15],[163,inspect(1.24),p,11,10],
 [176,V(.08,.22,2.01),V(.029,.258,.15),24,3.6],[183,V(-.04,.11,2.54),whole,34,1],
 [188,V(-.041,.11,2.43),whole,33,1],[194,V(.026,.07,2.35),V(-3.48,.24,1.31),39,1],[197,V(.026,.07,2.35),V(-3.46,.24,1.36),39,1],
 [202,V(.32,.11,3.15),V(.46,0,0),35,1],[217,V(.73,.21,2.81),V(.54,0,0),33,1],
 [231,V(.41,-.038,3.03),V(.526,.02,0),34,1.2],[248,V(.17,.34,3.7),V(.64,-.08,.17),36,1],
 [257,V(.04,.08,3.57),V(.593,0,.026),34,1],[272,V(.28,.04,2.77),V(.39,0,0),33,1],
 [276,V(-.19,.21,1.75),fan,22,4],[284,V(-.24,.11,1.9),fan,19,4],
 [291,V(.19,.00,1.86),V(.307,-.006,.017),26,4],[302,V(.49,.173,1.695),p,23,5],
 [312,V(.45,.245,1.51),valve,15,5],[324,V(.31,.228,1.456),valve,12,6],
 [336,V(.23,.17,1.967),V(.11,.07,.23),26,3],[345,V(.067,.025,2.51),V(0,.04,.86),35,3],
 [354,V(.832,.198,1.759),p,23,3.2],[363,V(.971,.219,1.804),p.clone().lerp(whole,.27),25,2.5],
 [375,V(1.486,.076,2.263),V(.067,.038,.098),35,1],[391,V(1.703,.058,2.23),V(.021,.033,.093),35,1],
 [403,V(1.919,.073,2.207),V(.023,.043,.031),35,1],[410,V(1.985,.152,2.125),V(.014,.019,-.013),36,1],
 [419,V(.66,.06,2.14),V(.0,.0,0),28,2.1],[428,V(.29,.046,1.61),V(-.027,0,.047),14,5],
 [435,V(.349,.119,1.63),V(-.027,0,.047),15,5],[442,V(-.04,.15,3.34),whole,38,1],
 [465,V(.023,.07,2.93),whole,36,1],[474,V(-.012,.038,2.73),whole,37,1],[480,V(-.012,.038,2.73),whole,37,1],
 [484,V(.094,.04,1.183),V(.054,.009,.802),32,2.6],[492,V(.107,.03,1.231),V(.085,.016,.812),33,1.8],
 [503,V(.071,.064,1.526),V(0,.01,.88),34,2],[517,V(.01,-.19,2.9),whole,37,1.3],
 [527,V(.04,.13,2.31),V(0,.05,.87),33,1.4],[535,V(.088,.121,2.368),V(2.916,.11,1.26),42,1.1],
 [543,V(.081,.009,2.425),V(2.34,-.148,4.028),39,1.1],[549,V(.045,.04,2.372),bay,42,1.3],
 [555,V(.026,-.01,2.053),drain,43,1.4],[563,V(.019,-.116,2.038),bay,41,1],[573,V(.0,-.156,2.311),bay,45,1],
 [583,V(.012,-.156,2.38),bay,46,1],[587,V(-.071,-.156,2.53),bay,41,1],
 [591,V(-.04,.0,2.38),V(-3.14,.018,3.26),41,1.5],
 [596,V(.238,.048,1.787),s.answer!=null?V(-.021,.0,.029):V(-.27,.046,.85),s.answer!=null?11:32,3.4],
 [598.7,V(.217,.044,1.764),s.answer!=null?V(-.021,.0,.029):V(-.27,.046,.85),s.answer!=null?11:32,3.4],
 [602,V(.04,.025,1.581),V(0,.04,.89),27,1.7],
 [615,V(.0,.073,2.923),whole,35,1.4]]
 let i=Math.max(0,frames.findLastIndex(k=>k[0]<=f)),A=frames[i],D=frames[i+1]||A,z=A===D?0:smooth(A[0],D[0],f)
 let eye=A[1].clone().lerp(D[1],z),aim=A[2].clone().lerp(D[2],z)
 let h=Math.hypot(eye.x,eye.z);if(h<1.02)eye.multiplyScalar(1.02/h)
 let focus=eye.distanceTo(aim)+.125*gate(137,141,144,150,f)-.092*gate(150,152,153,156,f)+.59*gate(479,481,483.7,484.5,f)
 let aperture=mix(A[4],D[4],z)+24.*gate(131,141,159,165,f)+5.1*gate(482,483,485,487,f)+5.67*gate(53,55,115,119,f)+5.4*gate(348,356,406,419,f)
 return {eye,aim,fov:mix(A[3],D[3],z),focus,aperture}
}
