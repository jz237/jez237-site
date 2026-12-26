import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';

const base=process.env.STUDIO_URL||'http://127.0.0.1:8768/demos/model-s-studio/';
const shots=process.env.STUDIO_SHOTS||path.join(tmpdir(),'model-s-operation');
await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:720}});
const errors=[];
context.on('page',page=>{
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,400))});
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.url())});
});
const page=await context.newPage();
const state=()=>page.evaluate(()=>modelSStudio.getState());
const toggle=k=>page.locator('[data-switch="'+k+'"]').click();
const group=k=>page.locator('[data-group="'+k+'"]').click();
const mode=k=>page.locator('button[data-mode="'+k+'"]').click();
const photo=async name=>{
 await page.waitForTimeout(300);
 await page.screenshot({path:path.join(shots,'rig-'+name+'.png')});
};
const settled=props=>page.waitForFunction(test=>{
 const motion=modelSStudio.getState().motion;
 return motion&&Object.entries(test).every(([k,v])=>motion[k]===v);
},props);
try{
 await page.goto(base);await page.waitForFunction(()=>window.modelSStudio);
 await mode('operate');
 const panels=['driverDoor','passengerDoor','leftRear','rightRear','hood','hatch'];
 for(const [i,k] of panels.entries()){
  await toggle(k);
  const {vehicle}=await state();
  assert.ok(!vehicle.locked);
  for(let j=0;j<panels.length;j++)assert.equal(vehicle[panels[j]],j<=i);
 }
 const pose=v=>Object.fromEntries(panels.map(k=>[k,v]));
 await settled(pose(1));await photo('open');
 await toggle('close');await settled(pose(0));
 await group('cabin');await toggle('mirrors');await toggle('windows');
 for(const key of ['steering','driverSeat','passengerSeat']){
  await page.locator('[data-slider="'+key+'"]').press(key==='passengerSeat'?'Home':'End');
 }
 await settled({driverGlass:1,passengerGlass:1,leftGlass:1,rightGlass:1,mirrors:1,
  steering:120,driverSeat:100,passengerSeat:-100});
 const angles=(await state()).motion.wheelAngles;
 assert.ok(angles.every(v=>v<-.3)&&angles[1]<angles[0]);
 await photo('steering');
 await group('lights');await toggle('night');
 await settled({headlights:true});await toggle('brake');
 await page.locator('[data-option="Hazard"]').click();
 await settled({blinking:true});await settled({blinking:false});
 assert.equal((await state()).lighting,'night');
 await page.locator('[data-choice="signal"][data-option="Off"]').click();
 await group('charge');await toggle('charging');await settled({port:1,connected:1});
 assert.ok((await state()).vehicle.battery>78);
 await photo('charging');
 const interior=await context.newPage();
 await interior.goto(new URL('cockpit?app=controls',base).href);
 await interior.waitForFunction(()=>window.modelSCockpit?.getState().screenOpen);
 const cabin=await interior.evaluate(()=>modelSCockpit.getState());
 assert.equal(cabin.software.charging,true);assert.equal(cabin.motion.steering,120);
 assert.equal(cabin.software.brake,true);assert.equal(cabin.software.night,true);
 const press=name=>interior.locator('.screen-hotspots').getByRole('button',{name,exact:true}).click();
 await press('Appearance: night');await press('Headlights: Auto');
 await press('Charging');await press('Stop charging demo');
 await page.waitForFunction(()=>{
  const s=modelSStudio.getState().vehicle;
  return s.lights==='On'&&!s.night&&!s.charging;
 });
 await interior.close();await page.bringToFront();
 await toggle('port');await settled({port:0,connected:0});
 await page.locator('#reset').click();await settled({steering:0,mirrors:0,driverGlass:0});
 const reset=await state();
 assert.ok(reset.vehicle.locked&&!reset.vehicle.charging);
 assert.equal(reset.vehicle.battery,78);
 await toggle('driverDoor');await settled({driverDoor:1});
 await page.locator('#explode-button').click();
 await page.waitForFunction(()=>modelSStudio.getState().amount===1);
 assert.equal((await state()).mode,'inspect');
 await page.locator('#reset').click();await page.waitForFunction(()=>modelSStudio.getState().amount===0);
 assert.ok(await page.evaluate(()=>modelSStudio.getParts().every(p=>p.position.every((x,i)=>x===p.base[i]))));
 await page.setViewportSize({width:390,height:844});
 await mode('operate');await group('charge');await toggle('charging');
 await settled({connected:1});await photo('phone');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log('PASS: independent panels, glass, seats, lights, steering, connector, dual-tab synchronization, mobile and reassembly at '+base);
}finally{await browser.close()}
