// Keep one silent preview active, including when a gallery replaces its cards.
(()=>{
  const base=new URL('motion/',document.currentScript.src);
  const clips=new Set(['v8-engine','model-s-studio','rotatable-aquascape','reef-aquarium',
    'impossible-aquarium','beyond-the-observable-ii','mechanical-flower-exploded',
    'clockwork-garden','clockwork-garden-film',
    'clockwork-garden-flight','fluid-lab','skyhold','gold-digger','talonfall']);
  const selector='.demo-card,.game-card,.lab-picks a,.tanks a,#results a';
  let owner,video,resize;
  function stop(){
    resize?.disconnect();
    if(video){ video.pause(); video.removeAttribute('src'); video.load(); video.remove(); }
    video=owner=null;
  }
  function preview(event){
    const card=event.target.closest?.(selector);
    if(card===owner) return;
    stop();
    if(!card || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion:reduce), (hover:none)').matches) return;
    const img=card.querySelector('img');
    const link=img?.closest('a');
    const slug=link?.pathname.split('/').filter(Boolean).pop();
    if(!clips.has(slug)) return;
    owner=card;
    if(getComputedStyle(link).position==='static') link.style.position='relative';
    const v=video=document.createElement('video');
    v.muted=true;
    v.playsInline=true;
    v.setAttribute('aria-hidden','true');
    v.style.cssText='position:absolute;pointer-events:none;object-fit:cover;opacity:0;z-index:2';
    const fit=()=>Object.assign(v.style,{left:img.offsetLeft+'px',top:img.offsetTop+'px',
      width:img.offsetWidth+'px',height:img.offsetHeight+'px',borderRadius:getComputedStyle(img).borderRadius});
    link.append(v);
    resize=new ResizeObserver(fit);
    resize.observe(img);
    fit();
    v.onplaying=()=>v.style.opacity=1;
    v.onended=()=>{if(v===video)stop()};
    v.src=new URL(slug+'.mp4',base);
    v.play().catch(()=>{if(v===video) stop()});
  }
  for(const event of ['pointerover','focusin']) document.addEventListener(event,preview);
  for(const event of ['pointerout','focusout']) document.addEventListener(event,e=>{
    if(owner&&!owner.contains(e.relatedTarget))stop();
  });
  document.addEventListener('visibilitychange',stop);
})();
