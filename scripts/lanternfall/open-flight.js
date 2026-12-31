// Flies one hollow with the autopilot, draws a frame every few seconds of play and weighs it. Query: level=14 diff=1 every=2 max=900 ms=500000. Returns draws and triangles (middle, 95 %, most; thousands), the heaviest places, how often each kind of machine struck, and every word and event with its second
const qs=new URLSearchParams(location.search),log=[],act={},acts=[],W=[],t0=performance.now();G.save.settings.difficulty=+(qs.get('diff')??1);
['chime-singing','gate-open','warden-start','warden-phase','warden-dead','fall-start','level-done','player-dead'].forEach(k=>G.events.on(k,e=>log.push([Math.round(G.director.stats?.time||0),k,e?.i??e?.phase??''].join(':'))));
G.events.on('toast',e=>log.push(Math.round(G.time)+':'+(e.text?e.text+' / ':'')+(e.sub||'')));
await G.start('campaign',{index:+(qs.get('level')??14),demo:true});let n=0,next=0;const max=+(qs.get('max')??900),every=+(qs.get('every')??2);
while(G.time<max&&performance.now()-t0<+(qs.get('ms')??500000)){G.step(1/30,false);if(++n%60===0)await new Promise(r=>setTimeout(r,0));
 for(const e of G.enemies.list)if(e.state==='act'&&!e._w){e._w=1;act[e.type]=(act[e.type]||0)+1;if(/cutp|ferm|helio/.test(e.type))acts.push(e.type.slice(0,4)+'@'+Math.round(G.time));}else if(e.state!=='act')e._w=0;
 if(G.time>=next&&G.state==='play'){next=G.time+every;G.gfx.lights.length=0;G.step(1/30,true);const r=G.gfx.renderer.info.render,p=G.player.pos;W.push([r.calls,Math.round(r.triangles/1e3),Math.round(G.time),p.toArray().map(Math.round).join(',')]);}
 if(log.some(l=>/level-done/.test(l)))break;}
const c=W.slice(3).map(w=>w[0]).sort((a,b)=>a-b),t=W.slice(3).map(w=>w[1]).sort((a,b)=>a-b),q=(a,k)=>a[Math.floor((a.length-1)*k)];
return {t:G.time|0,real:performance.now()-t0|0,phase:G.director.phase,hull:G.player.hull|0,deaths:G.director.stats.deaths,err:G.errors||0,frames:W.length,calls:[q(c,.5),q(c,.95),q(c,1)],tri:[q(t,.5),q(t,.95),q(t,1)],worst:W.slice(3).sort((a,b)=>b[0]-a[0]).slice(0,6),worstT:W.slice(3).sort((a,b)=>b[1]-a[1]).slice(0,4),act,acts,log};
