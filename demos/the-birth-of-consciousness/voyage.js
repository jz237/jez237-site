import {T,V,clock,time,optics} from './photon.js'
import {clamp,smooth} from './memory.js'
import {tide} from './genesis.js'
import {galaxies,pillars,web} from './atlas.js'
import {abyss,shell,crystals,wrecks,engine,edge} from './frontier.js'
import {makeCrossing} from './transit.js'
import {drift} from './drift.js'
import {score} from './symphony.js'
import {compass} from './compass.js'
const stops=[
 ['The tidal gate',tide,0,'A flooded world serves as the departure terminal. The rays know which way to go.'],
 ['Andromeda',galaxies,1,'Roughly 2.5 million light-years from us, M31 is the nearest large spiral galaxy. Follow its tilted disk down to the dust lanes.'],
 ['Pillars of Creation',pillars,4,'Within the Eagle Nebula, ultraviolet light from young stars erodes dense pillars of gas and dust. New stars form inside them.'],
 ['Whirlpool Galaxy',galaxies,2,'M51 and its smaller companion interact gravitationally. Their encounter helps shape the grand spiral pattern.'],
 ['M87*',abyss,3,'The black hole at the centre of M87 powers a jet reaching thousands of light-years into space. The light ring here is an artistic interpretation.'],
 ['The Antennae',galaxies,0,'Two colliding galaxies throw out long tidal tails as the encounter compresses gas into new star clusters.'],
 ['Stephan’s Quintet',galaxies,5,'Four of these five apparent neighbours form a close physical group. One lies much nearer us. An immense shock runs through the interacting group.'],
 ['The Cosmic Web',web,4,'On the largest scales, galaxies trace filaments around vast voids. This representation compresses billions of light-years. Beyond this point, the voyage leaves the atlas.'],
 ['The Shattered Sun',shell,1,'The collectors once enclosed their star. Now a continent-sized gap in the shell lets us fly between the fragments.'],
 ['The Crystal Galaxy',crystals,3,'An entire spiral is refracted through spires of frozen time. Look between the crystals for a second sky.'],
 ['The Graveyard',wrecks,2,'A convoy of dead arks still circles a striped giant. Only the docking lights have survived.'],
 ['The Twin Abyss',abyss,0,'Two dark stars close on one another. Hold here to orbit them before their horizons touch.'],
 ['The Living Nebula',pillars,5,'Nine filaments breathe in unison. Move your pointer when the centre of the cloud opens.'],
 ['The Intergalactic Engine',engine,4,'No galaxy lies within reach, but the counter-rotating mechanism is keeping impeccable time.'],
 ['The Edge of Reality',edge,0,'Look along the folds. The last open seam leads back to the ocean where the voyage began.']
]
const lanes=['Wormhole','Warp drive','Gravity slingshot','Quantum refraction','Space fold','Hyperspace']
const $=s=>document.querySelector(s),nav=$('nav'),canvas=$('canvas'),panel=$('aside'),menu=$('#map'),label=$('#label')
if(!canvas.getContext('webgl2')){label.textContent='WebGL 2 is required. Enable graphics acceleration to play.';throw Error('WebGL 2 needed')}
const renderer=new T.WebGLRenderer({canvas}),post=optics(renderer,makeCrossing(drift)),cam=new T.PerspectiveCamera(50,1,.03,850),aim=V(),music=score()
let bold=false,depart=null,fromOrbit=false
let id=0,age=0,sim=0,halt=false,free=false,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,titles=true
let last=0,ui=0,quality=1,spent=0,frames=0,pointers=new Map,center=V(),orbit=new T.Spherical(),mouse={mx:0,my:0},cached=[],display=''
const next=()=> (id+1)%stops.length
const get=i=>cached[i]??=stops[i][1](i)
const active=()=>age>=28
function wake(){ui=performance.now();nav.classList.remove('hide')}
compass(wake,nav)
function info(){
 $('#tag').textContent=(id>0&&id<=7?'Astronomy · artistic view':'Fiction')+' / '+String(id+1).padStart(2,'0')
 $('h2').textContent=stops[id][0];$('#note').textContent=stops[id][3]
 menu.value=id;$('#hold').textContent=halt?'▶':'Ⅱ'
 $('#free').textContent=free?'Resume':'Explore'
 $('#free').setAttribute('aria-pressed',free)
 $('#bold').setAttribute('aria-pressed',bold&&!quiet)
 $('#still').setAttribute('aria-pressed',quiet);$('#titles').setAttribute('aria-pressed',titles)
 $('#next').textContent=active()?'Arrive →':'Jump →'
}
function goto(i){depart=null;fromOrbit=false;id=(i+stops.length)%stops.length;age=0;halt=free=false;info()}
function jump(){if(active())goto(next());else{depart=travel(age);fromOrbit=free;age=28;halt=free=false;info()}}
function explore(on){
 if(active())goto(next())
 if(on&&!free){
 get(id).route(quiet?.36:phase(id,travel(age)),cam,aim);center.copy(aim);orbit.setFromVector3(cam.position.clone().sub(aim))}
 free=on;halt=false;info()
}
function bind(name,fn){$('#'+name).onclick=e=>{fn();e.currentTarget.blur();wake();info()}}
for(const [i,[name]] of stops.entries())menu.add(new Option((i+1)+' · '+name,i))
menu.onchange=()=>{goto(+menu.value);menu.blur();wake()}
bind('hold',()=>halt=!halt)
bind('free',()=>explore(!free))
bind('next',jump)
bind('music',()=>$('#music').textContent=music.toggle()?'♫ On':'♪ Sound')
$('#bodyBass').oninput=e=>{music.body=+e.target.value/100;$('#musicAmount').textContent=e.target.value+'%'}
$('#bass').oninput=e=>{music.bass=+e.target.value/100;$('#amount').textContent=e.target.value+'%'}
bind('still',()=>{quiet=!quiet;bold=false})
bind('bold',()=>{bold=!bold;quiet=false})
bind('titles',()=>titles=!titles)
bind('info',()=>panel.hidden=!panel.hidden)
bind('close',()=>panel.hidden=true)
bind('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()?.catch(()=>{}))
function dist(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function zoom(f){if(!free)explore(true);orbit.radius=clamp(orbit.radius*f,.47,156)}
canvas.onpointerdown=e=>{wake();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!panel.hidden)panel.hidden=true}
canvas.onpointermove=e=>{
 wake();mouse.mx=e.clientX/innerWidth*2-1;mouse.my=1-e.clientY/innerHeight*2
 let a=pointers.get(e.pointerId);if(!a)return
 let d=pointers.size===2?dist():0,dx=e.clientX-a.x,dy=e.clientY-a.y
 if(!free&&!d&&Math.hypot(dx,dy)<4)return
 if(!free)explore(true)
 a.x=e.clientX;a.y=e.clientY
 if(d)zoom(d/Math.max(1,dist()))
 else{orbit.theta-=dx*.005;orbit.phi=clamp(orbit.phi-dy*.005,.06,3.08)}
}
canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();wake();zoom(Math.exp(clamp(e.deltaY*.001,-.3,.3)))}
document.onvisibilitychange=()=>{last=0;music.hidden(document.hidden)}
document.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||['SELECT','BUTTON','A','INPUT'].includes(e.target.tagName))return
 let k=e.key.toLowerCase(),fn={' ': 'hold',f:'full',x:'free',i:'info',n:'next',m:'music'}[k]
 if(fn)$('#'+fn).click()
 else if(k==='arrowright')goto(next())
 else if(k==='arrowleft')goto(id-1)
 else if(k==='escape'){panel.hidden=true;if(free)explore(false)}
 else return
 e.preventDefault();wake()
}
// A 12 s lead-in and coast-out overlap each 28 s stop. The two
// camera velocities agree at the 40 s rollover, including the last stop.
function travel(t){
 if(t<0)return .08*((t+12)/12)**2
 if(t<=28)return .08+.84*((4/9)*t/28+(5/9)*smooth(0,28,t))
 const x=(t-28)/12
 if(depart!==null)return depart+.08*(2*x-x*x)
 return 1-.08*(1-x)**2
}
function phase(i,u){return i===0?u*.861:u}
function draw(i,u){
 let a=get(i);u=phase(i,u);a.route(quiet?.36:u,cam,aim)
 if(free||fromOrbit&&i===id){cam.position.setFromSpherical(orbit).add(center);aim.copy(center)}
 cam.lookAt(aim);cam.updateProjectionMatrix();time.value=u
 a.step(u,sim,null,mouse,cam);renderer.render(a.scene,cam)
}
function loop(ms){
 let dt=last?clamp((ms-last)/1000,0,.14):0;last=ms
 let w=Math.round(innerWidth*quality),h=Math.round(innerHeight*quality)
 if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.fov=50+Math.min(35,Math.max(0,1.43-cam.aspect)*34)
 if(!halt&&!document.hidden){
 sim+=dt;let was=active();if(!free)age+=dt
 if(age>=40){let excess=age-40;goto(next());age=excess}else if(active()!==was)info()
 }
 clock.value=sim
 if(age>25)get(next())
 const jumpTime=clamp((age-28)/12),lane=stops[id][2]
 post(n=>draw(n?next():id,travel(n?age-40:age)),0,quiet,jumpTime,lane,quiet?1:bold?2:0,id)
 music.tick(id,jumpTime,lane,halt,!bold)
 let title=active()?lanes[lane]:stops[id][0]
 if(display!==title){
 display=title;label.querySelector('small').textContent=active()?'Crossing  /  '+stops[next()][0]:(id===0?'Beyond the Observable':String(id+1).padStart(2,'0')+'  /  15')
 label.querySelector('b').textContent=title}
 label.style.opacity=titles&&panel.hidden&&!free&&(age<4||bold&&age>=28&&age<31)?'1':'0'
 $('#meter').style.width=(id+age/40)/stops.length*100+'%'
 nav.classList.toggle('hide',panel.hidden&&ms-ui>3600&&document.activeElement!==menu)
 spent+=dt
 if(++frames===55){
 if(spent>1.17)quality=Math.max(.52,quality-.09)
 else if(spent<.96)quality=Math.min(1,quality+.03)
 frames=spent=0}
 requestAnimationFrame(loop)
}
window.flight={music,seek(i,t){goto(i);age=clamp(t,0,39.99);halt=true;info()},get state(){return {id,age,sim,free,halt,quiet,bold,quality}},renderer}
info();wake();requestAnimationFrame(loop)
