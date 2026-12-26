import {doors,windows} from './vehicle-state.js';

const groups={access:'Access',cabin:'Cabin',lights:'Lights',charge:'Charge'};
const labels={driverDoor:'Driver door',passengerDoor:'Passenger door',leftRear:'Left rear',rightRear:'Right rear',hood:'Hood',hatch:'Rear hatch',mirrors:'Fold mirrors',brake:'Brake lights',port:'Charge port',connected:'Plug in',charging:'Charge'};
const all=keys=>keys.map(k=>`<button data-switch="${k}" aria-pressed="false">${labels[k]}</button>`).join('');
const choices=(k,options)=>`<div class="switch-choices">${options.map(v=>`<button data-choice="${k}" data-option="${v}">${v}</button>`).join('')}</div>`;
const slider=(k,label,min,max,step=1)=>`<label class="rig-slider">${label}<output></output><input type="range" data-slider="${k}" min="${min}" max="${max}" step="${step}"></label>`;

export function attachVehicleControls(host,vehicle,focus=()=>{}){
 host.classList.add('operation');
 host.innerHTML=`
 <div class="rig-menu" role="group" aria-label="Vehicle controls">
  ${Object.entries(groups).map(([key,title])=>`<button data-group="${key}">${title}</button>`).join('')}
 </div>
 <section data-commands="access">
  <h3>Doors &amp; storage</h3>
  <div class="rig-buttons">${all([...doors,'hood','hatch'])}</div>
  <div class="rig-buttons"><button data-switch="locked">Lock doors</button><button data-switch="close">Close all</button></div>
  <p>Open any door to unlock the car. Try the hood and liftgate, too.</p>
 </section>
 <section data-commands="cabin" hidden>
  <h3>Steering &amp; seats</h3>
  ${slider('steering','Yoke angle',-120,120)}
  ${slider('driverSeat','Driver seat',-100,100)}
  ${slider('passengerSeat','Passenger seat',-100,100)}
  <h3>Mirrors &amp; windows</h3>
  <div class="rig-buttons">${all(['mirrors'])}<button data-switch="windows">Lower all</button></div>
  ${windows.map((k,i)=>slider(k,['Driver window','Passenger window','Left rear window','Right rear window'][i],0,100)).join('')}
 </section>
 <section data-commands="lights" hidden>
  <h3>Headlights</h3>
  ${choices('lights',['Auto','On','Off'])}
  <div class="rig-buttons"><button data-switch="night">Night scene</button>${all(['brake'])}</div>
  <h3>Turn signals</h3>
  ${choices('signal',['Off','Left','Right','Hazard'])}
  <p>Auto turns the headlights on at night. The light settings carry over to the cockpit.</p>
 </section>
 <section data-commands="charge" hidden>
  <h3>Charge the battery</h3>
  <div class="charge-meter"><progress max="100" value="78"></progress><strong></strong></div>
  <div class="rig-buttons">${all(['port','connected'])}</div>
  ${slider('limit','Charge limit',50,100,5)}
  <div class="rig-buttons">${all(['charging'])}<button data-switch="sample">Reset to 78%</button></div>
  <p class="charge-info"></p>
 </section>
 <button class="rig-defaults" data-switch="defaults">Reset vehicle</button>`;
 const groupButtons=[...host.querySelectorAll('[data-group]')];
 const switches=[...host.querySelectorAll('[data-switch]')],sliders=[...host.querySelectorAll('input')];
 function group(name,camera=true){
  for(const b of groupButtons)b.setAttribute('aria-pressed',b.dataset.group===name);
  for(const section of host.querySelectorAll('[data-commands]'))section.hidden=section.dataset.commands!==name;
  if(camera)focus(name);
 }
 group('access',false);
 for(const b of groupButtons)b.onclick=()=>group(b.dataset.group);
 function activate(key){
  const s=vehicle.get();
  const setAll=(keys,value)=>Object.fromEntries(keys.map(k=>[k,value]));
  if(key==='close')vehicle.set(setAll([...doors,'hood','hatch'],false));
  else if(key==='defaults')vehicle.reset();
  else if(key==='sample')vehicle.set({battery:78,charging:false});
  else if(key==='windows')vehicle.set(setAll(windows,windows.some(k=>s[k]>0)?0:100));
  else if(windows.includes(key))vehicle.set({[key]:s[key]>0?0:100});
  else if(key==='steering')vehicle.set({steering:s.steering?0:90});
  else if(key==='driverSeat'||key==='passengerSeat')vehicle.set({[key]:s[key]>0?-100:100});
  else if(typeof s[key]==='boolean')vehicle.set({[key]:!s[key]});
  else return;
  focus(key);
 }
 for(const b of switches)b.onclick=()=>activate(b.dataset.switch);
 const options=[...host.querySelectorAll('[data-choice]')];
 for(const b of options)b.onclick=()=>{
  vehicle.set({[b.dataset.choice]:b.dataset.option});focus(b.dataset.choice);
 };
 for(const input of sliders){
  input.oninput=()=>{vehicle.set({[input.dataset.slider]:Number(input.value)});focus(input.dataset.slider)};
 }
 vehicle.subscribe(s=>{
  for(const b of switches){
   const k=b.dataset.switch;
   if(typeof s[k]==='boolean')b.setAttribute('aria-pressed',s[k]);
   const label={
    windows:windows.some(key=>s[key]>0)?'Raise all':'Lower all',
    connected:s.connected?'Unplug':'Plug in',charging:s.charging?'Stop':'Start charge',
    locked:s.locked?'Unlock':'Lock doors',mirrors:s.mirrors?'Unfold mirrors':'Fold mirrors',
    port:s.port?'Close port':'Open port'
   }[k];
   if(label)b.textContent=label;
   if(k==='charging')b.disabled=s.battery>=s.limit;
  }
  for(const b of options)b.setAttribute('aria-pressed',s[b.dataset.choice]===b.dataset.option);
  for(const input of sliders){
   const k=input.dataset.slider,v=s[k];
   input.value=v;
   const value=k==='steering'?v+'°':k.endsWith('Seat')?(v>0?'+':'')+v+' mm':v+'%';
   input.previousElementSibling.textContent=value;input.setAttribute('aria-valuetext',value);
   input.style.setProperty('--complete',100*(v-input.min)/(input.max-input.min)+'%');
  }
  host.querySelector('progress').value=s.battery;
  host.querySelector('.charge-meter strong').textContent=s.battery.toFixed(1)+'%';
  host.querySelector('.charge-info').textContent=s.battery>=s.limit?'Limit reached. Raise it to keep charging.':
   s.charging?'Charging in both views. This simulation runs faster than real charging.':
   'Start charge connects the plug automatically. This is a simulation.';
 });
 return {activate,group};
}
