// This script runs in the document head, as soon as the parser reaches it.
// It owns no renderer. The terrain worker and the first network transfers can start
// while the browser parses Three and the physics code.
(() => {
  // Milestones are tied to actual work. No timer or speculative transfer percentage.
  const byId=id=>document.getElementById(id);
  let failed=false;
  const lighterUrl=()=>{
    const url=new URL(location.href);
    url.searchParams.set('quality','low');
    url.searchParams.set('skins','1024');
    return url.href;
  };
  // Keep a slow download alive. An optional lighter restart is available
  // even when the module itself has not arrived or the GPU is still warming.
  const slow=setTimeout(()=>{
    const panel=document.querySelector('#veil .veil-inner');
    if(!panel || document.body.classList.contains('ready') || failed) return;
    const link=document.createElement('a');
    link.href=lighterUrl();
    link.textContent=link.href===location.href ? 'Reload the terrarium' : 'Restart in Performance mode';
    panel.append(link);
  },14000);
  window.__jtStep=(portion,caption)=>{
    if(failed) return;
    const veil=byId('veil');
    veil.style.setProperty('--jt-step',String(portion));
    if(caption) veil.querySelector('.veil-sub').textContent=caption;
    return true;
  };
  window.__jtArrived=()=>{
    if(failed) return;
    clearTimeout(slow);
    byId('veil').inert=true;
    window.__jtStep(1);
    byId('ui').inert=false;
    byId('veil').setAttribute('aria-hidden','true');
  };
  window.__jtFailure=reason=>{
    if(failed) return;
    failed=true;
    clearTimeout(slow);
    window.__wgHold=1;
    byId('ui').inert=true;
    byId('ui').hidden=true;
    byId('veil').style.display='none';
    const el=byId('fatal');
    const [title,hint]=({
      graphics:['WebGL 2 is unavailable','Jurassic Terrarium needs WebGL 2. Close other 3D tabs and restart your browser, or try another browser with graphics acceleration enabled.'],
      lost:['The 3D view stopped','The browser lost its graphics connection. Performance mode uses smaller textures and less memory.'],
      animals:['The animals couldn’t load','Check your connection and try again.'],
      scene:['The valley couldn’t open','Check your connection and try again. Performance mode uses less memory.']
    })[reason];
    const heading=document.createElement('h2');
    heading.textContent=title;
    const lighter=document.createElement('a'),retry=document.createElement('button');
    lighter.href=lighterUrl();
    lighter.textContent='Use Performance mode';
    retry.type='button';
    retry.textContent='Reload';
    retry.onclick=()=>location.reload();
    el.append(heading,hint,document.createElement('br'),lighter,retry);
    el.style.display='block';
    lighter.focus();
  };
  const params=new URLSearchParams(location.search);
  const modes={performance:'low',balanced:'medium',ultra:'high',low:'low',medium:'medium',high:'high'};
  let selected=params.get('quality');
  if(!selected) try { selected=localStorage.getItem('jt-quality'); } catch {}
  const level=modes[selected] || null;
  const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints>1 && Math.min(screen.width,screen.height)<900);
  const small=Number(params.get('skins')) || 0;
  const light=small ? small<=1024 : level!=='high' || phone;
  const detail=light && !small && !phone && level!=='low' && !navigator.connection?.saveData;
  const base=light ? 'models/light/' : 'models/';
  const smallHills=level==='low' || (!level && (phone || navigator.connection?.saveData===true));
  const modelFile=(id,compact)=>id+'.glb'+(compact&&id==='pteranodon'?'?v=3':'');
  window.__jtBoot={level,light,base,phone,detail,smallHills,modelFile};
  window.__jtLand = new Promise(resolve=>{
    if(!window.Worker || params.has('noWorker')) return resolve(null);
    const threads=Math.min(phone?2:4,Math.max(1,Math.floor((navigator.hardwareConcurrency||2)/3)));
    const pool=[],field={resX:384,resZ:256,data:new Float32Array(384*256*4)};
    let timer,complete=false,left=threads;
    const done=result=>{
      if(complete) return;
      complete=true;
      clearTimeout(timer);
      for(const w of pool) w.terminate();
      performance.mark(result?'jt-terrain-worker':'jt-terrain-fallback');
      resolve(result);
    };
    try {
      timer=setTimeout(()=>done(null),4500);
      for(let k=0;k<threads;k++) {
        const start=Math.floor(256*k/threads),rows=Math.floor(256*(k+1)/threads)-start;
        const w=new Worker('./terrain.worker.js?v=WORKER_HASH');
        pool.push(w);
        w.onmessage=({data})=>{
          if(data?.data?.length!==384*rows*4 || data.start!==start) return done(null);
          field.data.set(data.data,start*384*4);
          if(!--left) done(field);
        };
        w.onerror=()=>done(null);
        w.postMessage({start,rows});
      }
    } catch { done(null); }
  });
  // The sky and leaf textures are independent of the height field.
  // Keep one worker for both so painting does not fan out across cores.
  if (window.Worker && !params.has('noWorker')) {
    let sky,leaves,worker,timer;
    const size=level==='low' || (!level && phone) ? 48 : 64;
    const raised=size>48 && params.get('relief')!=='0';
    const area=size===48 ? 1024 : 2048;
    window.__jtSky=new Promise(done=>{sky=done});
    window.__jtLeaves=new Promise(done=>{leaves=done});
    const end=()=>{
      clearTimeout(timer);
      worker?.terminate();
      sky(null);
      leaves(null);
    };
    try {
      worker=new Worker('./surface.worker.js?v=SURFACE_HASH');
      worker.onerror=end;
      timer=setTimeout(end,4500);
      worker.onmessage=({data})=>{
        if(data?.voxels?.length===size**3*4) {
          performance.mark('jt-cloud-worker');
          sky(data.voxels);
          return;
        }
        if(data?.floor?.length===512*512*4) {
          performance.mark('jt-soil-worker');
          window.__jtTopsoil=data.floor;
        }
        const sheet=data?.leaves;
        if(sheet?.size===area && sheet.color?.length===area*area*4 && (!raised || sheet.relief?.length===area*area)) {
          performance.mark('jt-leaf-worker');
          leaves(sheet);
        }
        end();
      };
      worker.postMessage({size,raised});
    } catch { end(); }
  }
  for(const id of ['triceratops','trex','brachiosaurus','den','stegosaurus','pteranodon']) {
    const link=document.createElement('link');
    link.rel='preload';
    link.as='fetch';
    link.crossOrigin='anonymous';
    link.href=base+modelFile(id,light);
    link.fetchPriority=id==='triceratops'||id==='trex' ? 'high' : 'low';
    document.head.append(link);
  }
  for (const name of ['room.webp','backdrop-far.webp','backdrop-near.webp']) {
    const room=name==='room.webp';
    if(params.get(room?'room':'backdrop')==='0')continue;
    const image=document.createElement('link');
    image.rel='preload';
    image.as='image';
    image.fetchPriority='low';
    image.crossOrigin='anonymous';
    image.href='models/'+(!room && smallHills?'light/':'')+name;
    document.head.append(image);
  }
})();
