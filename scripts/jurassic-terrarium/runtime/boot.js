// This script runs in the document head, as soon as the parser reaches it.
// It owns no renderer. The terrain worker and the first network transfers can start
// while the browser parses Three and the physics code.
(() => {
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
  window.__jtBoot={level,light,base,phone,detail,smallHills};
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
    link.href=base+id+'.glb';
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
