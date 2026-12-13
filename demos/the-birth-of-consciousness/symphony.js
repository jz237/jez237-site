// Live score: each stop transposes the model. Accelerations open the filters and
// pull a stereo noise band along the curve. The music clock runs during free flight.
export function score(){
 let meter,ctx,bus,scoreBus,sub,level,rumble,bass=.85,wind,filter,pan,voices=[],prev=-1,enabled=false,pause=false,cursor=0
 const roots=[38,45,43,41,34,38,43,36,33,45,38,35,40,36,38]
 function start(){
 if(ctx){ctx.resume();return}
 ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0
 // Keep the score's original dynamics independent of the engine.
 scoreBus=ctx.createGain()
 scoreBus.connect(ctx.createDynamicsCompressor()).connect(bus)
 const guard=ctx.createDynamicsCompressor()
 guard.threshold.value=-5;guard.knee.value=4;guard.ratio.value=16
 guard.attack.value=.003;guard.release.value=.18
 const trim=ctx.createGain();trim.gain.value=.8
 meter=ctx.createAnalyser();bus.connect(guard).connect(trim).connect(meter).connect(ctx.destination)
 // One centred, phase-coherent voice. Upper partials carry the thud on small speakers.
 sub=ctx.createOscillator();level=ctx.createGain();level.gain.value=0
 sub.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(5),Float32Array.of(0,1,.28,.18,.09)))
 sub.connect(level).connect(bus);sub.start()
 const buffer=ctx.createBuffer(2,ctx.sampleRate*4,ctx.sampleRate)
 for(let side=0;side<2;side++){
 let x=buffer.getChannelData(side);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
 let noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true
 // A mono band of turbulent air underneath the pitched engine. Keep the
 // fundamental centred so the wave survives downmixes and headphone playback.
 const low=ctx.createBiquadFilter(),mono=ctx.createGain()
 mono.channelCount=1;mono.channelCountMode='explicit'
 low.type='bandpass';low.frequency.value=81;low.Q.value=.93
 rumble=ctx.createGain();rumble.gain.value=0
 noise.connect(mono).connect(low).connect(rumble).connect(bus)
 filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8
 wind=ctx.createGain();wind.gain.value=0;pan=ctx.createStereoPanner()
 noise.connect(filter).connect(wind).connect(pan).connect(scoreBus);noise.start()
 for(let i=0;i<9;i++){
 let v=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner()
 v.type=i===0||i===3?'triangle':'sine';g.gain.value=0;p.pan.value=i?Math.sin(i*2)*.69:0
 v.connect(g).connect(p).connect(scoreBus);v.start();voices.push({v,g})
 }}
 function tick(id,warp,leg,stop){
 if(!ctx)return
 let t=ctx.currentTime,active=enabled&&!stop
 if(stop!==pause){pause=stop;bus.gain.setTargetAtTime(active?.75:0,t,.14)}
 if(!active)return
 let root=440*2**((roots[id]-69)/12),k=Math.sin(warp*Math.PI)**2
 // The twelve-second crossing drives the envelope, including pause and manual jumps.
 // Let the launch, throat and braking shocks fall back onto the current chord.
 const hit=(at,decay)=>{
   const d=(warp-at)*12
   return d<0?0:(1-Math.exp(-d/.024))*Math.exp(-d/decay)
 }
 const kick=.6*hit(.075,.52)+hit(.475,.92)+.68*hit(.815,.65)
 const pulse=.5+.5*Math.cos((t*1.75+leg/6)*Math.PI*2)
 const fundamental=root/2
 const hz=fundamental*(1+.34*kick**3+.009*k*Math.sin(leg+warp*53))
 if(prev!==id){prev=id;cursor=t+.15;sub.frequency.setTargetAtTime(hz,t,.055)}
 else sub.frequency.setTargetAtTime(hz,t,.022)
 const thrust=.082+.042*pulse+bass*(k*(.4+.075*pulse)+.57*kick)
 const tail=hit(.11,1.58)+hit(.51,2.14)+hit(.85,1.19)
 const roll=.74+.19*Math.sin(93*warp+leg)+.07*Math.sin(155*warp)
 rumble.gain.setTargetAtTime(bass*(.42*k+2.45*tail*roll),t,.042)
 level.gain.setTargetAtTime(thrust,t,.032)
 for(let [i,{v,g}] of voices.entries()){
 let note=[0,7,12,id%3?15:16,19,26,31,36,43][i]
 v.frequency.setTargetAtTime(root*2**(note/12)*(1+.0022*Math.sin(t*.41+i)+k*(i%2?.006:-.009)),t,.54)
 g.gain.setTargetAtTime((i<2?.071:.037)*(1+.43*Math.sin(t*(.21+i*.021)+i*7))*(i>5?.24+k:.85),t,.22)
 }
 if(cursor<t+.09){
 let j=Math.floor(t*1.75),v=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner()
 let a=Math.max(t,cursor),line=[0,7,19,26,12,24,31,19,14]
 v.frequency.value=root*2**((line[(j+id)%line.length]+(id%2?12:0))/12)
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.057,a+.021);g.gain.exponentialRampToValueAtTime(.0001,a+2.8)
 p.pan.value=Math.sin(t*1.2)*.71;v.connect(g).connect(p).connect(scoreBus);v.start(a);v.stop(a+2.9)
 cursor=a+(.64-.4*k)*(j%7===0?2:1)
 }
 pan.pan.setTargetAtTime(Math.sin(warp*12+leg)*.74,t,.071)
 filter.frequency.setTargetAtTime(115+1700*k*(1+.43*Math.sin(warp*6.28+leg)),t,.09)
 wind.gain.setTargetAtTime(.026+.28*k,t,.085)
 }
 return {tick,get bass(){return bass},set bass(value){if(Number.isFinite(value))bass=Math.max(0,Math.min(1,value))},get meter(){return meter},toggle(){start();enabled=!enabled;bus.gain.setTargetAtTime(enabled&&!pause?.75:0,ctx.currentTime,.16);return enabled},
 hidden(b){if(ctx)b?ctx.suspend():ctx.resume()}}
}
