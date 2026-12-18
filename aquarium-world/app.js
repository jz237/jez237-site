const $=id=>document.getElementById(id);
const cards=[...document.querySelectorAll('[data-group]')];
for(const name of new Set(['All',...cards.map(a=>a.dataset.group)])){
  const button=document.createElement('button');
  button.textContent=name;
  button.setAttribute('aria-pressed',name==='All');
  button.onclick=()=>{
    cards.forEach(a=>a.hidden=name!=='All'&&name!==a.dataset.group);
    for(const item of button.parentElement.children) item.setAttribute('aria-pressed',item===button);
  };
  document.querySelector('.choices').append(button);
}

const viewer=$('viewer');
let tank, audio, timer, readiness, lights, lighting, evening;
function wake(){
  viewer.classList.remove('resting');
  clearTimeout(timer);
  timer=setTimeout(()=>{
    if(tank && $('loading').hidden && !viewer.querySelector('button:focus-visible')) viewer.classList.add('resting');
  },3200);
}
for(const event of ['pointermove','pointerdown','keydown','focusin']) viewer.addEventListener(event,wake);
function setLight(){
  const light=tank?.contentDocument?.getElementById('light');
  if(light && (light.getAttribute('aria-pressed')==='true')!==evening) light.click();
}
$('cycle').onclick=()=>{
  lighting=(lighting+1)%3;
  evening=lighting===2;
  $('cycle').textContent='Light · '+['Auto','Day','Night'][lighting];
  setLight();
};
$('pause').onclick=()=>{
  const button=tank.contentDocument.getElementById('pause');
  button.click();
  $('pause').textContent=button.getAttribute('aria-pressed')==='true'?'Resume':'Pause';
};
function silence(){
  audio?.close();
  audio=null;
  $('sound').setAttribute('aria-pressed','false');
  $('sound').textContent='Sound off';
}
$('sound').onclick=()=>{
  if(audio) return silence();
  // Quiet, gently modulated surf generated locally, only on explicit request.
  audio=new AudioContext();
  const buffer=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate);
  const wave=buffer.getChannelData(0);
  for(let i=0;i<wave.length;i++) wave[i]=Math.random()*2-1;
  const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), level=audio.createGain();
  source.buffer=buffer;
  source.loop=true;
  filter.frequency.value=610;
  const lfo=audio.createOscillator(), swell=audio.createGain();
  lfo.frequency.value=.105;
  swell.gain.value=215;
  lfo.connect(swell).connect(filter.frequency);
  level.gain.value=0;
  level.gain.linearRampToValueAtTime(.21,audio.currentTime+1.5);
  source.connect(filter).connect(level).connect(audio.destination);
  source.start();
  lfo.start();
  $('sound').setAttribute('aria-pressed','true');
  $('sound').textContent='Sound on';
};
$('start').onclick=()=>{
  $('loading').textContent='Preparing the tank…';
  $('loading').hidden=false;
  $('pause').disabled=$('cycle').disabled=true;
  $('pause').textContent='Pause';
  $('cycle').textContent='Light · Auto';
  $('sound').hidden=!window.AudioContext;
  lighting=0;
  evening=false;
  viewer.showModal();
  // A dialog cannot itself enter fullscreen. Keep the viewport fallback on unsupported devices.
  document.documentElement.requestFullscreen?.().catch(()=>{});
  tank=document.createElement('iframe');
  tank.title='Living Aquascape';
  tank.tabIndex=-1;
  tank.inert=true;
  tank.src='../demos/rotatable-aquascape/';
  viewer.prepend(tank);
  const start=Date.now();
  readiness=setInterval(()=>{
    const doc=tank.contentDocument;
    const observe=doc?.getElementById('observe');
    if(Date.now()-start>20000 && !$('loading').querySelector('a')){
      $('loading').innerHTML='The tank is still loading. <a href="../demos/rotatable-aquascape/">Open Living Aquascape directly</a>';
    }
    if(!observe?.onclick) return;
    clearInterval(readiness);
    const css=doc.createElement('style');
    css.textContent='main #scene{position:fixed!important;inset:0!important} main > :not(#scene){visibility:hidden!important}';
    doc.head.append(css);
    if(observe.getAttribute('aria-pressed')!=='true') observe.click();
    $('loading').hidden=true;
    $('pause').disabled=$('cycle').disabled=false;
    viewer.focus();
    wake();
    lights=setInterval(()=>{
      if(!lighting && $('pause').textContent==='Pause'){
        evening=!evening;
        setLight();
      }
    },180000);
  },250);
};
$('exit').onclick=()=>viewer.close();
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement && viewer.open) viewer.close();
});
viewer.addEventListener('close',()=>{
  clearTimeout(timer);
  clearInterval(readiness);
  clearInterval(lights);
  silence();
  tank?.remove();
  tank=null;
  viewer.classList.remove('resting');
  if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
});
window.addEventListener('pagehide',()=>viewer.close());
