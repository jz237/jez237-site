// Play through the actual shell and WebGL scene without posting online scores.
import assert from 'node:assert/strict';
import path from 'node:path';
import { startStaticServer, launchBrowser, mockScoreEndpoint, OUT_DIR } from './_server.mjs';

const site=process.env.TF_LIVE?{url:'https://jez237.com',close(){}}:await startStaticServer();
const browser=await launchBrowser();
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference'});
  const scores=await mockScoreEndpoint(page),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error'&&/shader|webgl|uncaught/i.test(msg.text()))errors.push(msg.text());});
  const click=id=>page.click('#'+id,{timeout:8000});
  const shot=name=>page.screenshot({path:path.join(OUT_DIR,'horizon-'+name+'.png')});
  const state=()=>page.evaluate(()=>{
    const a=window.__TALONFALL.getFlightRun().a;
    return [a.phase,a.branch,a.s,a.hp,a.rings,a.score,a.ticks,a.kills];
  });
  const launch=async()=>{
    await click('hz-launch');
    await page.waitForSelector('#hz-modal',{state:'hidden'});
    await page.waitForFunction(()=>window.__TALONFALL.getFlightRun()?.a.ticks>3);
  };
  const pilot=async(distance,branch=-1,idle=false)=>page.evaluate(([distance,branch,idle])=>{
    const run=window.__TALONFALL.getFlightRun(),{a}=run,mode=a.mode;
    for(let i=0;i<15000&&a.s<distance&&!['won','lost'].includes(a.phase);i++){
      const aim=a.targets.find(e=>!e.dead)||a.hoops.find(o=>!o.checked);
      const steer=x=>Math.max(-1,Math.min(1,x*.33));
      const mx=a.s>754&&a.s<=815?branch:aim?steer(aim.x-a.x):0;
      const mz=aim?steer(a.y-aim.y):0;
      const input={mx,mz,fire:true,boost:mode==='trial',special:a.hp<4&&a.shots.some(b=>b.foe),roll:a.hp<3&&i%127===0};
      run.step(1/60,idle?{mx:0,mz:0}:input);
      a.fx.length=0;
    }
    if(a.phase==='lost'&&!idle)throw Error('Lost at '+a.s);
  },[distance,branch,idle]);
  const pause=async()=>{await click('av-pause');await page.waitForSelector('#av-resume:visible');};
  await page.goto(site.url+'/games/2026-12-10/talonfall/');
  await page.waitForFunction(()=>window.__TALONFALL?.getFlightRun);
  await click('btn-flight');await click('btn-horizon');
  await page.selectOption('#hz-finish',{index:1});
  await page.selectOption('#hz-badge',{index:2});
  await shot('hangar');
  await launch();
  for(const [s,id] of [[422,'ocean'],[986,'trench'],[1890,'storm'],[2850,'orbit'],[3630,'boss'],[4010,'core'],[4460,'descent'],[5110,'recovery']]){
    await pilot(s);
    await page.waitForTimeout(180);await shot(id);
  }
  await pilot(5200);
  await page.waitForSelector('#hz-replay:visible');
  const first=await state();
  assert.equal(first[0],'won');assert.equal(first[1],-1);
  const save=()=>page.evaluate(()=>[localStorage.getItem('talonfall.horizon.v1'),localStorage.getItem('talonfall.vesper.v1')]);
  const stats=await save();
  await click('hz-replay');await click('hz-slow');await click('av-view');
  await pilot(5200);
  await page.waitForSelector('#av-loadout:visible');
  assert.deepEqual(await state(),first);
  assert.deepEqual(await save(),stats);
  assert.equal(await page.textContent('#av-result'),'REPLAY COMPLETE');
  await click('av-loadout');
  await click('hz-modes button:nth-child(3)');
  await launch();await pilot(5200,1);
  await page.waitForSelector('#hz-replay:visible');
  await page.reload();await click('btn-flight');await click('btn-horizon');
  assert.match(await page.textContent('#hz-record'),/GHOST/);
  assert.equal(await page.locator('#hz-ships button:disabled').count(),0);
  await launch();
  assert.ok(await page.evaluate(()=>window.__TALONFALL.getFlightRun().a.config.ghost.length>500));
  await pause();await click('av-loadout');
  await click('hz-modes button:nth-child(2)');await click('hz-sectors button:nth-child(3)');
  await launch();await page.keyboard.down('q');
  await page.waitForFunction(()=>window.__TALONFALL.getFlightRun().a.brake);
  const hover=(await state())[2];await page.waitForTimeout(220);
  assert.equal((await state())[2],hover);
  await page.keyboard.up('q');await click('hz-skip');
  assert.ok((await state())[2]>=1750);
  await pause();await click('av-loadout');await click('hz-modes button:first-child');await launch();
  await pilot(1900,1);await pilot(5200,1,true);
  await click('av-continue');
  assert.ok((await state())[2]>=1750);
  assert.equal((await state())[5],0);
  await pause();await click('av-quit');
  await page.waitForSelector('#btn-flight:visible');
  assert.equal(scores.getPostHits(),0);
  assert.deepEqual(errors,[]);
  console.log(await page.evaluate(()=>window.__TALONFALL.VERSION),'Horizon flight, replay, ghost, hover and retry passed at',site.url);
}finally{await browser.close();await site.close();}
