import {BIRTH} from './second.js'
import {gate,mix,sin} from './core.js'

// Cue times in this file are seconds AFTER the first ending. Offsets use the
// transient in the take, not its container's starting timestamp. Diegetic
// sounds are dry and anchored in the well, even during the wide reverse.
const wet=[
 [2.9,'air',.076,1.52,.06],
 [6.8-2.382/1.59,'peelB',.189,1.59,.08],
 [10.7-2.382/1.32,'peelB',.16,1.32,-.07],
 [14.8-3.444/1.37,'valve',.116,1.37,.04],
 [20.6,'breathB',.078,1.32,.22],
 [24.7,'peelB',.102,.74,.26],
 [34.87-2.683/1.21,'slip',.26,1.21,.16],
 [33.77,'eddy',.101,1.2,.33],
 [43.1,'valve',.082,.85,.41],
 [55.82-5.447/1.56,'strain',.114,1.56,.34],
 [55.82-2.382/1.69,'peelB',.244,1.69,.26],
 [54.74,'eddy',.127,1.41,.235],
 [63-2.683/1.82,'slip',.146,1.82,.05],
 [70-2.683/1.65,'slip',.151,1.65,-.27],
 [76.94,'air',.053,1.34,-.12],
 [89-2.683/1.84,'slip',.154,1.84,.07],
 [91.06,'peelB',.174,1.72,.025],
 [94.47,'valve',.07,.64,.09],
 [101.4-2.382/1.31,'peelB',.158,1.31,.1],
 [106.23,'eddy',.108,1.,.027],
 [113.44,'breathB',.083,.82,-.32],
 [121.68,'slip',.138,.86,-.28],
 [126.41-2.382/.73,'peelB',.201,.73,-.26],
 [129.23,'valve',.118,1.23,-.19],
 [139.11,'valve',.13,1.05,-.195],
 [150.47,'valve',.163,.91,-.16],
 [155.81,'air',.083,.64,-.28],
 [168.34-5.447/.94,'strain',.102,.94,-.19],
 [168.34-2.683/1.21,'slip',.202,1.21,-.04],
 [168.05,'eddy',.136,1.03,.081],
 [176.18,'breathB',.107,1.215,.376],
 [183.9,'air',.064,1.36,.301],
 [212.01-2.382/1.09,'peelB',.131,1.09,.16],
 [280.39,'air',.093,.93,.22],
 [288.24-2.382/1.54,'peelB',.167,1.54,-.017],
 [294.08-2.683/1.43,'slip',.146,1.43,.014],
 [293.83,'eddy',.117,.975,.127]
]
const annex=[
 [214.3,'strain',.137,.713,.82],
 [224.18-6.828/.95,'collar',.25,.95,.01],
 [225.1,'peelB',.17,.72,-.24],
 [229.14,'eddy',.118,.632,.14],
 [233.44,'air',.105,.52,.74],
 [237.71,'valve',.091,.51,-.85],
 [241.5,'breath',.167,.69,.26],
 [248.26,'peelB',.114,.938,.784],
 [251.64,'peelB',.176,.66,-.11],
 [253.71,'valve',.073,1.271,-.736],
 [256.06,'strain',.118,.68,.41],
 [258.44,'eddy',.169,.72,-.32],
 [269.38,'air',.131,.59,.326],
 [275.78,'valve',.125,.87,-.102],
 [285.89,'breathB',.127,.82,.856]
]
const tooth=[91.84,92.53,93.73]
const swish=[34.87,55.82,63,70,89,102,107,168.34,179,212,294.05]
export function secondSound(snd,after,prev){
 const {a,accept,gift,call}=after,old=prev-BIRTH
 const cross=sec=>old<sec&&a>=sec
 const room=(name,gain,speed,x)=>snd.sample(name,gain,'room',speed,x,0,false,'annex')
 const young=(name,gain,speed,x)=>snd.sample(name,gain,'wet',speed,x,0,false,'young')
 const chirp=(rate,x,gain,turn=1)=>{
   // Two coupled modes of a tiny resonating membrane. This motif is heard
   // inverted, nearly two octaves lower, behind the shutter later on.
   snd.ring(rate,.035*gain,1.15,'wet',x,0,.113,turn*rate*.095,'young')
   snd.ring(rate*2.047,.012*gain,.83,'wet',x,.038,.072,turn*rate*.21,'young')
   snd.ring(rate*3.9,.005*gain,.45,'wet',x,.086,.034,-turn*rate*.48,'young')
 }
 for(const [sec,n,level,rate,x] of wet)if(cross(sec))young(n,level,rate,x)
 for(const [sec,n,level,rate,x] of annex)if(cross(sec))room(n,level,rate,x)
 const x=call?.x??.083
 if(call&&cross(call.a+.62))chirp(293.66,x,.61)
 for(let i=0;i<3;i++){
  if(cross([6.8,10.7,14.8][i]))chirp([392,329.63,293.66][i],.1-.07*i,.72+.11*i)
  if(cross(tooth[i]))young('tap'+(i+1),.111+i*.013,1.39-.14*i,x)
  const start=[128,138,149][i]
  if(cross(start)){
   snd.ring(78-i*5,.065,4.38,'wet',-.32,0,.442,-19,'young')
   snd.ring(202-i*19,.024,2.21,'wet',-.245,.24,.54,-51,'young')
  }
  if(cross(start+4.44))chirp([196,164.8,146.83][i],-.155,.9,-1)
  if(cross([238.2,244.04,251.89][i])){
   const y=[-.82,.79,-.28][i]
   room('tap'+i,.115,.681+i*.14,y)
   snd.ring([98,82.4,73.42][i],.049,6.12,'shell',y,.038,.27,-12,'annex')
  }
 }
 for(let at of swish)if(cross(at)){
  const amp=at===168.34?.082:.039
  snd.ring(83,amp,1.17,'wet',.12,.0,.074,-29,'young')
  snd.ring(173,amp*.278,1.48,'shell',-.153,.037,.038,-48,'young')
 }
 if(cross(190))snd.knock('reply',.191,.086)
 if(cross(192))snd.knock('reply',.208,.057)
 if(accept){
  if(cross(gift+.173))chirp(220,.033,1.06)
  if(cross(gift+.57))young('valve',.147,1.13,-.147)
  if(cross(gift+3.67)){
   snd.knock('deep',.176,-.27)
   snd.ring(110,.054,5.72,'shell',-.11,.106,.26,8)
   young('breathB',.129,.931,-.273)
  }
  if(cross(264.2))room('breath',.189,.842,-.143)
  if(cross(271.82))room('peelB',.145,.738,.085)
 }else{
  if(cross(204.13))snd.knock('behind',.243,.24)
  if(cross(204.71))snd.sample('breathB',.177,'room',.82,.25,0,true)
  if(cross(268.46-6.828/1.127))room('collar',.274,1.127,-.107)
  if(cross(267.03))room('slip',.24,1.737,.19)
  if(cross(268.46)){
   room('tap0',.248,.59,.08)
   snd.ring(64,.097,2.7,'shell',.03,0,.034,-24,'annex')
   snd.ring(155,.037,1.47,'shell',-.08,.017,.028,-59,'annex')
  }
 }
 if(cross(288.402))young('tap2',.154,1.135,.01)
 if(cross(290.411))young('tap3',.166,.986,.012)
 if(cross(accept?292.94:296.48)){
   if(accept)chirp(164.81,.02,1.08)
   else room('tap2',.218,.693,.13)
 }
}

export function secondMix(b,t,band,freq,level){
 const {a,childBeat,larva,stolen,spread,kick}=b
 const brace=1.-gate(186.5,189.39,204,207,a)*.849-.886*gate(261,264.88,268.48,270,a)
 const door=gate(212,230,272,285,a)
 const beat=childBeat*mix(.59,1.06,larva)
 band[0]=.009*door
 band[1]=.019*door*(.83+.12*sin(.92*t))
 band[2]+=.014*stolen+.034*kick
 band[3]+=.011*beat
 freq[0]=43.65+door*(6.4+3.2*sin(.74*t))
 freq[1]=freq[0]*2.013
 freq[3]=583-149*spread+76*beat-172*stolen
 freq[4]=83.38-26.64*door+7.42*stolen-4.91*beat
 level[0]=.018*door
 level[1]=.006*door
 level[2]+=.014*beat
 level[3]+=.0045*beat
 level[4]+=.015*stolen+.011*door
 return brace
}
