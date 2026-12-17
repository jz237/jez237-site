// Set PLAYWRIGHT_PATH and CHROME_PATH for local installations. Run from the repository root.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const fs=require('fs');
const http = require('node:http'), path = require('node:path');
const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',mjs:'application/javascript',json:'application/json',wasm:'application/wasm',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',mp4:'video/mp4',txt:'text/plain'};
const root=process.cwd();
const server=http.createServer((req,res)=>{
  let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||file.includes('.git')){res.writeHead(404);res.end();return;}
  if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)&&fs.existsSync(file+'.html'))file+='.html';
  if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',headless:true,args:process.platform==='win32'?['--enable-gpu','--use-angle=d3d11']:[]});
 const assert=require('node:assert/strict');
 const live=process.argv.includes('--live');
 const host=live?'https://jez237.com':origin;
 const errors=[];
 try {
  for(const width of [320,390,768,1440]) {
    const p=await b.newPage({viewport:{width,height:850},isMobile:width<800,hasTouch:width<800,reducedMotion:'reduce'});
    p.setDefaultTimeout(12000);
    p.on('pageerror',error=>errors.push(error.message.slice(0,120)));
    await p.route('**/*',route=>route.request().url().startsWith(host+'/')?route.continue():route.abort());
    for(const route of ['/','/games/','/aquarium-world/','/search/?q=reef','/demos/']) {
      const response=await p.goto(host+route,{waitUntil:'domcontentloaded',timeout:45000});
      assert.equal(response.status(),200,route);
      await p.waitForSelector(route==='/'?'.updates-list a:nth-child(4)':route==='/games/'?'.daily':route.startsWith('/search')?'#results a':route==='/demos/'?'.demo-card':'.choices button');
      await p.evaluate(()=>document.fonts.ready);
      const size=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
      if(size[1]>width+2) errors.push([route,width,...size].join(' '));
      if(await p.locator('a[href$="/about/"],a[href="about/"]').count()) errors.push('Retired About link on '+route);
      if(await p.locator('.walk-cover video').count()) errors.push('Motion preference ignored');
      if(process.env.DISCOVERY_SCREENSHOTS) await p.screenshot({path:path.join(process.env.DISCOVERY_SCREENSHOTS,'check-'+(route.split('/')[1]||'home')+width+'.jpg'),quality:83});
      if(width===390){
        if(route==='/games/'){
          await p.locator('.daily .save-game').click();
          await p.reload({waitUntil:'domcontentloaded'});
          const choose=key=>p.locator('[data-filter="'+key+'"]').click();
          await choose('favorites');
          assert.equal(await p.locator('.save-game[aria-pressed=true]').count(),1);
          await choose('mobile');
          assert.ok(await p.locator('.game-card').count()>0);
          assert.equal(await p.locator('.game-card:not(:has(.control-badges))').count(),0);
          await choose('unfinished');
          assert.ok(await p.locator('.tag.unfinished').count()>0);
          await p.fill('#game-search','zzzzzzzzzz');
          await p.click('#reset-games');
          await p.waitForSelector('.daily');
          assert.equal(await p.locator('.tag.unfinished').count(),0);
        }
        if(route==='/aquarium-world/'){
          await p.getByRole('button',{name:'Ponds'}).click();
          assert.equal(await p.locator('.tanks a:visible').count(),1);
        }
        if(route.startsWith('/search')){
          await p.fill('#term','');
          for(const type of ['Games','Plants','Demos','Music','Videos','Images']){
            await p.locator('[data-type="'+type+'"]').click();
            assert.ok((await p.locator('#results small').first().innerText()).toLowerCase().startsWith(type.toLowerCase()));
          }
        }
        const menu=p.locator('[data-all-sections]:visible').first();
        if(await menu.count()){
          await menu.click();
          await p.waitForSelector('#jez-sections[open] form');
          await p.keyboard.press('Escape');
        }
      }
    }
    console.log('Checked width',width);
    await p.close();
  }
  assert.deepEqual(errors,[]);
 } finally {
  await b.close();
  server.close();
 }
})().catch(e=>{console.error(e);process.exit(1)});
