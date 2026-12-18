import {T,U,V} from './fiber.js'
import {smooth,mix,clamp} from './memory.js'
export const cuts=[0,55,120,190,255,320,395,465,550,620]
export const acts=['The Gap','The First Road','An Unfamiliar Rhythm','The City Under the Skin','The Room That Remembers','The Storm','Dream of a Gesture','The Observer','Before the Light']
export const act=t=>Math.min(8,cuts.findLastIndex(x=>t>=x))
const opening=[-.07,.05,.83,0,0],home=[0,-20,148,.01,0]
// time, look point, lens distance, yaw and pitch
const keys=[
[0,-1.27,-.042,.245,0,.02],[5,-.79,0,.34,-.14,.11],[10,...opening],[19,...opening],[24,-.63,0,1.1,.16,.1],[31,-.09,.05,1.16,.16,.1],[38,-.09,.05,1.16,.16,.1],[42,-.73,.04,.81,-.14,.12],[50,-.32,.18,.82,-.31,.1],[55,-.11,.26,1.24,-.38,.1],
[67,-.068,.34,1.19,-.31,.17],[79,.69,.72,1.73,.16,-.16],[92,1.36,.73,2.23,.22,.02],[104,1.87,1.13,1.45,-.35,.24],[112,1.28,.76,4.15,-.25,.36],[120,2.86,1.12,4.83,-.2,.08],
[135,3.92,1.18,5.81,.08,-.02],[148,2.68,1.1,2.76,.32,0],[163,4,1.28,3.05,.04,-.14],[178,4.85,1.18,5.61,-.25,.1],[186,4.64,1.12,1.94,-.16,0],[190,4.64,1.03,.91,-.17,0],
[200,7,.14,13,-.54,.06],[211,8,.06,3.15,.17,.39],[222,7.77,-.17,2.8,.34,.6],[232,7.3,.08,10.5,.05,.91],[239,7.8,0,2.65,-.21,.27],[247,8.48,.18,1.8,-.34,.12],[255,11.34,.23,2.7,-.44,.12],
[266,12,.32,3.8,-.3,.13],[280,12,.32,3.7,.39,.26],[294,12,.32,3.55,.03,-.03],[306,12.1,.32,3.49,-.27,-.16],[316,12.78,.44,1.7,-.21,.08],[320,12.3,.32,2.7,-.26,.14],
[334,9.8,-1,11,.54,-.26],[348,4,-2,17,.3,.27],[358,4,-3,13,-.28,.17],[367,5.2,-1,6.7,-.43,.23],[379,1.36,.46,5.4,.09,-.15],[386,...opening],[395,11.67,.3,3.9,.25,.15],
[407,13.27,.61,5.76,-.18,.02],[422,12.4,-.51,8.62,-.32,.47],[435,12,.11,10.8,.16,.14],[449,12.2,.47,4.9,.52,-.19],[459,12,.23,5.7,.22,.09],[465,11,.12,7,.1,.2],
[475,6,-4,18,.27,.28],[485,1,-15,32,.46,.2],[495,-1,-20,67,.38,.04],[510,0,-20,128,.14,.06],[525,...home],[550,...home],
[558,0,-18,105,-.06,.05],[568,9,-4,27,-.46,.36],[574,12,.32,4.8,-.22,.18],[579,8,0,4.5,.21,.16],[583,3.92,1,4.92,.26,.23],[587,1,.68,2.78,.17,.14],[591,...opening],[620,...opening]]
export function pose(t){
 let i=Math.min(keys.length-2,keys.findLastIndex(k=>t>=k[0])),a=keys[i],b=keys[i+1],q=clamp((t-a[0])/(b[0]-a[0]))
 let u=mix(q,smooth(0,1,q),.82)
 let [x,y,r,h,v]=a.slice(1).map((x,j)=>mix(x,b[j+1],u))
 let z=mix(0,-.19,smooth(50,65,t))-.37*smooth(76,120,t)-.44*smooth(189,202,t)+.47*smooth(246,258,t)+.53*smooth(371,385,t)-.53*smooth(386,395,t)-2.47*smooth(464,492,t)+2.47*smooth(556,574,t)+.53*smooth(581,591,t)
 return {x,y,z,r,h,v}
}
const pulse=(x,w=.75)=>x<0?0:Math.exp(-x/w)
export function direct(t,sim,m,o){
 const s=(a,b)=>smooth(a,b,t),win=(a,b,c,d)=>s(a,b)*(1-s(c,d))
 let f=act(t),signal=-5,left=0,right=0,recall=-1,shut=0,shadow=0,storm=0,grow=s(55,102),scar=0,bypass=0,phrase=U.phrase.value.set(-2,-2,-2,-2)
 U.crossing.value=-100;U.recoil.value=pulse(sim-m.jolt,.46);let last=m.bridge<0?-100:sim-m.bridge
 for(let [start,end,x] of [[0,12,-1.36],[23,32,-1.12],[41,48,-1.04],[592,597,-.68],[601,606,-.68]]){
 if(t>=start&&t<end+.28)signal=mix(x,end===48?-.36:-.07,clamp((t-start)/(end-start)))
 if(end!==48){left+=pulse(t-end);if(end!==606)right+=pulse(t-end-1.23,1.12)}
 }
 if(t>=601&&t<610){
 if(!m.final){m.final=m.anticipate(sim+601-t,5)}
 if(m.final&&t>=606)m.final.arrived=true
 if(m.final&&m.miss<sim-t+601)right+=pulse(sim-m.final.reply,1.48)
 }
 if(m.pred&&!m.pred.arrived&&sim>=m.pred.reply)right+=.42*pulse(sim-m.pred.reply,.64)
 right+=pulse(sim-m.miss,.18)*.49
 if(t>=610){
 let u=m.invitation(sim,o.invite)
 if(u<3.8)signal=-.78+.71*u/3.8
 for(let i of m.accents)if(i!==m.open)left+=.57*pulse(u-m.beats[i]*3.8,.18)
 right+=.24*Math.exp(-Math.pow((u-m.target)/.44,2))
 if(u>=7||last>=0)right+=last>=0?.4+.21*Math.cos(sim*1.8):pulse(u-7)
 if(last>=0){
 let pass=last%5
 signal=mix(-.63,-.05,clamp(pass/1.65))
 left=0;right=.15
 for(let i of m.accents){
 let d=pass-3.4*m.beats[i]
 left+=pulse(d,.15)*.58;right+=pulse(d-.21,.25)*.54
 }
 }
 U.crossing.value=last
 
 }
 if(f===2){
 let u=(t-125)%15
 if(u>=0){
 let play=q=>{if(q<0||q>1)return -1
 let i=Math.max(0,Math.min(m.beats.length-2,m.beats.findLastIndex(b=>b<=q)))
 let r=clamp((q-m.beats[i])/(m.beats[i+1]-m.beats[i]||.01))
 return .5-.32*mix(m.shape[i][1],m.shape[i+1][1],r)}
 phrase.set(play(u/4),play((u-4.66)/4),Math.abs(u-10.7)<.45?.49:-1,-1)
 }
 }
 if(f===3){
 let a=t<231?208:237,b=a+(a===208?2.1:.31)
 phrase.set(1+(t-a)/4,1+(t-b)/4,-2,-2)
 // Consecutive distinct arrivals must overlap inside the integration window.
 if(t>=a&&t<a+.22)m.routes[5].a=.93
 if(t>=b&&t<b+.22)m.routes[6].a=.93
 if(Math.abs(b-a)<.65&&m.routes[5].block<=sim&&m.routes[6].block<=sim)bypass=s(b,b+.58)*(1-s(251,257))
 shut=win(213,215,226,229);shadow=mix(19,-5,s(214,226))
 }
 if(f===4||f===6||f===8){
 for(let [start,d] of [[273,13],[294,13],[399,9],[412,10],[426,11],[441,10],[550,8],[592,5],[601,5]])if(t>=start&&t<=start+d+1){
 let q=clamp((t-start)/d),i=Math.max(0,Math.min(m.beats.length-2,m.beats.findLastIndex(x=>x<=q)))
 recall=(i+clamp((q-m.beats[i])/(m.beats[i+1]-m.beats[i]||.01)))/(m.beats.length-1)
 }
 scar=win(300,301,313,316)
 }
 if(f===5){storm=win(320,342,360,377);shut=win(354,359,385,395);shadow=mix(20,-15,s(356,377))}
 let iris=1.24*win(487,516,557,581),pupil=2.58*win(480,508,514,524)-1.77*win(515,524,551,565)
 let data={film:t,time:sim,signal,left,right,recall,grow,shut,storm,travel:mix(-17,18,s(325,357)),shadow,iris,pupil,scar:Math.max(scar,pulse(sim-o.interrupt,3)),bypass,gaze:win(445,453,475,486),bridge:smooth(0,2,last),still:smooth(12,23,sim-o.moved),repeat:pulse(sim-m.repeat,4),meet:pulse(sim-m.meet,3),mode:+(sim-o.touch<5),steer:o.steer}
 for(let [k,v] of Object.entries(data))U[k].value=v
 for(let i=0;i<16;i++){let r=m.routes[i];U.routes.value[i].set(r.w,r.a,r.block>sim?.065:1,0)}
 return f
}
