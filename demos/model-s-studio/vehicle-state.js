// Demo-only controls. The two views share this browser's simulated car, never
// a real vehicle. Tour players have their own temporary copy.
const key='model-s-studio.vehicle.v1';
export const doors=['driverDoor','passengerDoor','leftRear','rightRear'];
export const windows=['driverGlass','passengerGlass','leftGlass','rightGlass'];
export const defaults={
 driverDoor:false,passengerDoor:false,leftRear:false,rightRear:false,hood:false,hatch:false,
 driverGlass:0,passengerGlass:0,leftGlass:0,rightGlass:0,mirrors:false,
 steering:0,driverSeat:0,passengerSeat:0,
 lights:'Auto',night:false,signal:'Off',brake:false,locked:true,port:false,connected:false,
 battery:78,limit:85,charging:false,chargeAt:0
};
const ranges={steering:[-120,120],driverSeat:[-100,100],passengerSeat:[-100,100],
 battery:[0,100],limit:[50,100],chargeAt:[0,Number.MAX_SAFE_INTEGER]};
const choices={lights:['Auto','On','Off'],signal:['Off','Left','Right','Hazard']};
function validate(obj){
 const clean={...defaults};
 for(const [k,v] of Object.entries(defaults)){
  if(typeof obj?.[k]!==typeof v)continue;
  if(typeof v==='number'){
   const [lo,hi]=ranges[k]||[0,100];
   if(Number.isFinite(obj[k]))clean[k]=Math.min(hi,Math.max(lo,obj[k]));
  }else if(!choices[k]||choices[k].includes(obj[k]))clean[k]=obj[k];
 }
 return clean;
}

export function createVehicle({independent=false}={}){
 const listeners=new Set();
 let state={...defaults};
 const read=raw=>{try{return validate(JSON.parse(raw))}catch{return {...defaults}}};
 if(!independent){
  try{state=read(localStorage.getItem(key))}catch{/* private browsing */}
  window.addEventListener('storage',e=>{
   if(e.key===key){state=read(e.newValue);notify()}
  });
  addEventListener('pageshow',e=>{
   if(e.persisted)try{state=read(localStorage.getItem(key));notify()}catch{}
  });
 }
 function notify(){
  const current=snapshot();
  for(const fn of listeners)fn(current);
 }
 // Use an absolute start time, so opening a second tab never doubles the rate.
 function snapshot(){
  if(!state.charging)return {...state};
  const elapsed=Math.max(0,Date.now()-state.chargeAt)/1000;
  const battery=Math.min(state.limit,state.battery+elapsed*.35);
  return {...state,battery,charging:battery<state.limit};
 }
 function set(patch){
  const prev=snapshot(),next=validate({...prev,...patch});
  if(patch.locked===true)for(const k of doors)next[k]=false;
  if(doors.some(k=>next[k]))next.locked=false;
  if(patch.port===false)next.connected=false;
  if(patch.connected===false||patch.port===false)next.charging=false;
  if(next.battery>=next.limit)next.charging=false;
  if(next.charging)next.connected=true;
  if(next.connected)next.port=true;
  next.chargeAt=next.charging?Date.now():0;
  state=next;
  if(!independent)try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  notify();
 }
 let last='',checked=0;
 function tick(time){
  if(!state.charging||time-checked<250)return;
  checked=time;
  const s=snapshot();
  if(!s.charging){set({charging:false});return}
  if(last!==s.battery.toFixed(1)){last=s.battery.toFixed(1);notify()}
 }
 return {get:snapshot,set,tick,reset:()=>set(defaults),
  subscribe(fn){listeners.add(fn);fn(snapshot());return ()=>listeners.delete(fn)}
 };
}
