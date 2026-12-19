/* One Valley · a single timeline. High-detail H.264 fMP4 on fast links;
   a single progressive H.264 MP4 on older devices and slow connections. */
(() => {
  'use strict';
  const id=x=>document.getElementById(x);
  const video=id('film'), picker=id('quality'), light=id('stream-label');
  const chapters=[...document.querySelectorAll('#chapter-list .chapter')];
  const src=video.querySelector('source').src;
  const film=JSON.parse(id('stream-index').textContent);
  const codec='video/mp4; codecs="avc1.64002A, mp4a.40.2"';
  const apple=!!video.canPlayType('application/vnd.apple.mpegurl');
  const mse=!!window.MediaSource && MediaSource.isTypeSupported(codec);
  const clamp=n=>Math.min(film.duration-.015,Math.max(0,n));
  const chapterAt=sec=>{let i=0;while(i+1<chapters.length && sec>=+chapters[i+1].dataset.t-.005)i++;return i};
  const blocked=()=>navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType||'');
  let high=false, dispose=()=>{}, active=-1, pending=null, generation=0;
  const fallback='Standard · 1080p60';
  const say=s=>{if(light.textContent!==s)light.textContent=s};
  const error=s=>{id('notice').hidden=false;id('notice').textContent=s};
  function update(t=video.currentTime){
    const i=chapterAt(t);
    if(i!==active) {
      if(active>=0)chapters[active].removeAttribute('aria-current');
      chapters[i].setAttribute('aria-current','true');
      active=i;
      id('current').textContent=chapters[i].querySelector('b').textContent;
    }
  }
  const play=()=>video.play().catch(e=>{if(!['AbortError','NotAllowedError'].includes(e.name) && !high)error('Playback could not start. Try the MP4 below.')});
  function select(mode,at,resume){
    const n=++generation, okay=()=>generation===n;
    dispose();dispose=()=>{};id('notice').hidden=true;pending=at;
    high=mode!=='standard' && (mode==='high'||!blocked()) && (apple||mse);
    const listeners=[];
    const listen=(obj,ev,fn,opt)=>{obj.addEventListener(ev,fn,opt);listeners.push(()=>obj.removeEventListener(ev,fn,opt))};
    const clean=()=>listeners.forEach(fn=>fn());
    dispose=clean;
    function place(t){
      pending=clamp(t);update(pending);
      if(video.readyState>=1 && (Number.isFinite(video.duration)||!high)){
        if(Math.abs(video.currentTime-pending)>.004)video.currentTime=pending;
        pending=null;
      }
    }
    function switchDown(){
      if(!okay()||!high)return;
      const pos=pending??video.currentTime, keep=!video.paused || (resume && !video.played.length && video.currentTime<.1);
      picker.value='standard';select('standard',pos,keep);
      say('Standard · 1080p60');error('Switched to the standard MP4 for smoother playback.');
    }
    listen(video,'error',()=>{if(video.error){if(high)switchDown();else error('The player lost the stream. Try the MP4 link below.')}});
    listen(video,'loadedmetadata',()=>{if(okay()&&pending!==null)place(pending)},{once:true});
    if(!high||!mse){
      video.dataset.mode=high?'hls':'standard';say(high?'High · 1080p60':fallback);
      let u=high?new URL('quality.m3u8',location.href).href:src;
      if(video.currentSrc!==u || !video.readyState){video.src=u;video.load()}
      place(at);if(resume)play();return;
    }
    // No playback timers, video element swaps or edits at the music change.
    const ms=new MediaSource(),url=URL.createObjectURL(ms);
    let sb=null,started=false,pumping=false,request=null,queued=-1,finishing=false,slow=0,waiting=0,previous=0;
    const rows=film.chunks;
    const ordinal=t=>{let lo=0,hi=rows.length;while(hi-lo>1){const m=(lo+hi)>>1;if(rows[m][0]<=t)lo=m;else hi=m}return lo};
    const covered=t=>{const b=video.buffered;for(let k=0;k<b.length;k++)if(b.start(k)-.04<=t&&t<b.end(k)+.013)return true;return false};
    const has=i=>{const [t,dt]=rows[i];return covered(t+dt*.18)&&covered(t+dt*.85)};
    function changed(fn){
      return new Promise((ok,bad)=>{
        const off=()=>{sb.removeEventListener('updateend',done);sb.removeEventListener('error',fail);sb.removeEventListener('abort',fail)};
        const done=()=>{off();ok()},fail=()=>{off();bad(Error('Video buffer'))};
        sb.addEventListener('updateend',done);sb.addEventListener('error',fail);sb.addEventListener('abort',fail);
        try{fn()}catch(e){off();bad(e)}
      })
    }
    async function get(idx,start,bytes,segment){
      const c=new AbortController();request=c;queued=segment;
      const instant=performance.now(), timeout=setTimeout(()=>c.abort('timeout'),13000);
      try{
        const result=await fetch(film.base+film.files[idx],{credentials:'omit',signal:c.signal,headers:{Range:'bytes='+start+'-'+(start+bytes-1)}});
        if(result.status!==206)throw Error('Missing byte range');
        const data=await result.arrayBuffer();
        if(data.byteLength!==bytes)throw Error('Short byte range');
        if(segment>=0&&mode==='auto'&&!video.paused) {
          if(performance.now()-instant>rows[segment][1]*1000)slow++;else slow=0;
          if(slow>=2)throw Error('Link too slow for HQ');
        }
        return data;
      }catch(e){if(c.signal.reason==='seek'||!okay())return null;throw e}
      finally{clearTimeout(timeout);request=null;queued=-1}
    }
    async function pump(){
      if(!okay() || !started || pumping || sb.updating || ms.readyState==='closed')return;
      pumping=true;
      try{
        for(let step=0;step<12&&okay();step++){
          const t=pending??video.currentTime, i=ordinal(t);
          const first=Math.max(0,i-(t-rows[i][0]<.28&&i>0?1:0));
          const last=Math.min(rows.length-1,i+(video.paused?(t>.01?1:0):6));
          let want=first;
          while(want<=last && has(want))want++;
          if(want>last){
            if(!finishing&&last===rows.length-1&&ms.readyState==='open'&&covered(film.duration-.1)){
              finishing=true;ms.endOfStream()
            }
            break;
          }
          if(ms.readyState==='ended')finishing=false;
          // Discard old ranges away from the playhead, not the chunk being played.
          if(sb.buffered.length){
            const left=t-18,right=t+30;
            if(left>0 && sb.buffered.start(0)<left-3)await changed(()=>sb.remove(0,Math.floor(left/3)*3));
            if(!okay())break;
            if(right<film.duration && sb.buffered.length && sb.buffered.end(sb.buffered.length-1)>right+3)await changed(()=>sb.remove(Math.ceil(right/3)*3,film.duration+1));
          }
          if(!okay())break;
          const [,,group,offset,size]=rows[want];
          const data=await get(group,offset,size,want);
          if(!okay())break;
          if(data===null)continue;
          await changed(()=>sb.appendBuffer(data));
          if(!okay())break;
          if(pending!==null&&video.readyState>=1)place(pending);
        }
      } catch{switchDown()} finally {pumping=false}
    }
    video.dataset.mode='high';say('High · 1080p60');
    const interrupt=t=>{if(queued>=0 && Math.abs(ordinal(t)-queued)>1)request?.abort('seek')};
    listen(ms,'sourceopen',async()=>{
      if(!okay())return;
      try{
        sb=ms.addSourceBuffer(codec);
        ms.duration=film.duration;
        // Remove muxer lead-in (AAC priming sample + picture reordering).
        sb.timestampOffset=-(film.lead||0);
        const header=await get(0,0,film.init,-1);
        if(!okay()||!header)return;
        await changed(()=>sb.appendBuffer(header));
        if(!okay())return;
        started=true;if(pending!==null)place(pending);pump()
      }catch{switchDown()}
    },{once:true})
    listen(video,'seeking',()=>{if(video.readyState>=1)pending=null;interrupt(video.currentTime);pump()});
    for(const event of ['play','timeupdate','progress','seeked'])listen(video,event,pump);
    listen(video,'waiting',()=>{if(!waiting)waiting=performance.now();pump()});
    listen(video,'playing',()=>{waiting=0});
    const guard=setInterval(()=>{
      if(!okay())return;
      if(!video.paused && !video.ended){
        if(Math.abs(video.currentTime-previous)>.01)waiting=0;
        else if(!waiting)waiting=performance.now();
        else if(performance.now()-waiting>7300){switchDown();return}
        pump()
      }
      previous=video.currentTime
    },900);
    dispose=()=>{clean();clearInterval(guard);request?.abort('seek');URL.revokeObjectURL(url)};
    video.src=url;video.load();if(resume)play();
  }
  if(!apple&&!mse)picker.value='standard';
  else {picker.hidden=false;id('quality-title').hidden=false}
  const start=id('start');
  if(start){
    const invite=()=>{video.controls=false;start.hidden=false};
    invite();
    start.addEventListener('click',()=>{video.controls=true;video.focus({preventScroll:true});play()});
    video.addEventListener('play',()=>{video.controls=true;start.hidden=true});
    video.addEventListener('ended',()=>{invite();start.setAttribute('aria-label','Replay One Valley')});
    video.addEventListener('error',()=>{if(video.error&&!high){video.controls=true;start.hidden=true}});
  }
  picker.onchange=()=>select(picker.value,pending??video.currentTime,!video.paused);
  video.addEventListener('timeupdate',()=>update(pending??video.currentTime));
  window.addEventListener('pagehide',e=>{if(!e.persisted){generation++;dispose()}});
  update(0);select(picker.value,0,false);
})();
