import {Vector3} from 'three';

const motors=[
 ['Front motor',[0,.59,1.59],-1,-1],['Battery pack',[.49,.31,.13],1,1],
 ['Two rear motors',[0,.59,-1.55],1,-1]
];
export const studies={
 drive:{name:'Drive',title:'Battery to wheels',accent:'#ffb763',legend:'Energy leaving the pack',
  info:'The battery supplies one motor at the front and two at the rear. The shafts carry torque to the wheels.',points:motors},
 regen:{name:'Regen',title:'Recovering energy',accent:'#70ffd3',legend:'Energy returning to the pack',
  info:'The wheels still turn forward. As the car slows, the motors act as generators and send some of that energy back to the battery.',points:motors},
 charge:{name:'Charging',title:'Plug to pack',accent:'#70ffd3',legend:'Incoming energy',
  info:'Follow the path from the left rear charge port into storage. Open Operate to connect a plug and set a charge limit.',
  points:[['Charge port',[.89,.877,-2.03],1,-1],['Cell banks',[-.35,.36,-.2],-1,-1]]},
 cooling:{name:'Cooling',title:'Moving heat',accent:'#6ee5ff',legend:'Cooler supply',second:['#ff9361','Warmer return'],
  info:'Fluid absorbs heat near the cells. It carries that heat to a heat exchanger, then travels back through the loop.',
  points:[['Heat exchanger',[0,.537,2.02],-1,-1],['Cooling loop',[-.23,.403,-.72],1,-1]]},
 suspension:{name:'Suspension',title:'Over a bump',accent:'#bfa2ff',legend:'Air spring and damper',
  info:'Pick a wheel to send a bump beneath it. Watch how the strut shortens as the wheel rises and the body responds more gently.',
  points:[['Air strut',[.585,.78,1.59],-1,-1],['Linkage',[.38,.25,-1.37],1,1]]},
 airflow:{name:'Airflow',title:'Over and under',accent:'#6ee5ff',legend:'Roof and sides',second:['#70ffd3','Underbody'],
  info:'The streams trace paths around the nose, roof and underbody. Behind the hatch they meet in the wake. These paths are illustrative.',
  points:[['Roof flow',[.05,1.62,-.44],1,-1],['Underbody',[.53,.09,.2],-1,1]]}
};

export function createSystemPanel(study,onChoose){
 const host=document.getElementById('panel-systems'),layer=document.getElementById('diagram');
 const $=s=>host.querySelector(s);
 host.innerHTML=`
 <div class="study-menu" role="group" aria-label="Engineering systems">
  ${Object.entries(studies).map(([k,v])=>`<button data-study="${k}"><i style="--accent:${v.accent}"></i>${v.name}</button>`).join('')}
 </div>
 <section id="study-summary" aria-live="polite">
  <h2></h2><div class="study-key"></div><p></p>
 </section>
 <div class="corners" role="group" aria-label="Send a bump to a wheel" hidden>
  ${['Front left','Front right','Rear left','Rear right','All four wheels'].map((v,i)=>`<button data-corner="${i===4?'all':i}">${v}</button>`).join('')}
 </div>
 <div class="study-transport">
  <button id="flow-toggle">Pause motion</button>
  <button id="flow-step" title="Advance the simulation by a quarter of a second">Step</button>
 </div>
 <label class="rig-slider">Animation speed<output>1×</output><input id="flow-speed" min=".25" max="2" step=".25" type="range" value="1"></label>
 <p class="schematic-notice">Educational schematic. The paths, proportions and timing are illustrative. <a href="manual#systems">How to read these views ↗</a></p>`;
 let points=[];
 function drawButtons(){
  const {mode,corner,running,speed}=study.read();
  for(const b of host.querySelectorAll('[data-study]'))b.setAttribute('aria-pressed',mode===b.dataset.study);
  for(const b of host.querySelectorAll('[data-corner]'))b.setAttribute('aria-pressed',corner===b.dataset.corner);
  $('#flow-toggle').textContent=running?'Pause motion':'Play motion';
  $('#flow-speed').value=speed;$('#flow-speed').style.setProperty('--complete',100*(speed-.25)/1.75+'%');
  $('output').textContent=speed+'×';
 }
 function show(mode,immediate=false){
  if(!Object.hasOwn(studies,mode))return false;
  const data=studies[mode];
  study.show(mode);drawButtons();
  $('.corners').hidden=mode!=='suspension';
  $('#study-summary h2').textContent=data.title;
  $('#study-summary p').textContent=data.info;
  $('.study-key').innerHTML=[[data.accent,data.legend],data.second].filter(Boolean).map(([color,label])=>
   `<span style="--accent:${color}">${label}</span>`).join('');
  layer.replaceChildren();
  points=data.points.map(([name,xyz,dx,dy])=>{
   const mark=document.createElement('div');
   mark.innerHTML='<i></i><span></span>';mark.className='study-marker';
   mark.lastChild.textContent=name;mark.style.setProperty('--accent',data.accent);
   layer.append(mark);
   return {xyz:new Vector3(...xyz),mark,dx,dy};
  });
  onChoose(mode,immediate);
  return true;
 }
 for(const b of host.querySelectorAll('[data-study]'))b.onclick=()=>show(b.dataset.study);
 for(const b of host.querySelectorAll('[data-corner]'))b.onclick=()=>{study.bump(b.dataset.corner);drawButtons()};
 $('#flow-toggle').onclick=()=>{study.setRunning(!study.read().running);drawButtons()};
 $('#flow-step').onclick=()=>{study.step();drawButtons()};
 $('#flow-speed').oninput=e=>{study.setSpeed(+e.target.value);drawButtons()};
 const v=new Vector3();
 function label(camera){
  const w=layer.clientWidth,h=layer.clientHeight,used=[];
  if(!w||!h)return;
  const compact=w<620||h<400,top=compact?45:72,bottom=h-(compact?57:65);
  for(const {xyz,mark,dx,dy} of points){
   v.copy(xyz).project(camera);
   const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
   mark.hidden=x<0||x>w||y<0||y>h||v.z>1;
   if(mark.hidden)continue;
   const half=mark.lastChild.offsetWidth/2+4;
   let ok=false;
   for(const [sx,sy] of [[dx,dy],[-dx,dy],[dx,-dy],[-dx,-dy],[0,dy]]){
    const endX=Math.min(w-half-5,Math.max(half+5,x+sx*(compact?40:92)));
    const endY=Math.min(bottom-14,Math.max(top+13,y+sy*(compact?53:83)));
    const a=endX-x,b=endY-y;
    if(Math.hypot(a,b)<(compact?32:49)||used.some(([u,v])=>Math.abs(u-endX)<half+63&&Math.abs(v-endY)<36))continue;
    used.push([endX,endY]);ok=true;
    mark.style.transform=`translate(${x}px,${y}px)`;
    mark.firstChild.style.width=Math.hypot(a,b)+'px';
    mark.firstChild.style.transform='rotate('+Math.atan2(b,a)+'rad)';
    mark.lastChild.style.transform=`translate(${a}px,${b}px) translate(-50%,-50%)`;
    break;
   }
   mark.hidden=!ok;
  }
 }
 return {show,label,drawButtons};
}
