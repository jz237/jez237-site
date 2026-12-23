(()=>{
  const link=document.querySelector('.walk-cover'), panel=link.parentElement;
  const controls=panel.querySelector('.reel-controls'), play=controls.querySelector('#play');
  const features=[
    ['clockwork-garden','The Clockwork Garden','Fly a mechanical bee · Interactive 3D','demos/assets/clockwork-garden-film.jpg',null,'assets/motion/clockwork-garden.mp4?v=20261223'],
    ['rotatable-aquascape','Living Aquascape','Freshwater · Interactive 3D','assets/home-cards/lab-rotatable-aquascape.webp'],
    ['v8-engine','V8 Engine Lab','Engineering · Interactive 3D','assets/home-cards/lab-v8-engine-cover-20261222.webp',null,'assets/motion/v8-engine.mp4?v=20261222'],
    ['impossible-aquarium','Impossible Aquarium','Saltwater · Interactive 3D','assets/home-cards/lab-impossible-aquarium.webp'],
    ['beyond-the-observable-ii','Beyond the Observable II','Space · Interactive 3D','demos/assets/beyond-the-observable-ii.jpg'],
    ['skyhold','Skyhold 2026','Arcade · Planet defense','games/previews/skyhold.webp','games/2026-11-09/skyhold/'],
    ['witte','Explore Port Richmond','Philadelphia · Street walk','assets/home-cards/multimedia-card-poster-20260926.webp','multimedia/port-richmond-title-loop/','assets/home-cards/multimedia-card-loop-20260926.mp4']
  ];
  let index=new Date().getDay(),timer,video,visible=false;
  const media=matchMedia('(prefers-reduced-motion:reduce), (max-width:760px), (hover:none)');
  let running=!media.matches && !navigator.connection?.saveData;
  const draw=()=>{
    clearTimeout(timer);
    video?.pause();
    video?.remove();
    const [slug,title,category,poster,href,src]=features[index];
    link.href=href||'demos/'+slug+'/';
    link.querySelector('img').src=poster;
    link.querySelector('h2').textContent=title;
    link.querySelector('span').textContent=category;
    controls.querySelector('#position').textContent=(index+1)+' / '+features.length;
    play.textContent=running?'Pause':'Play';
    if(!running || !visible || document.hidden) return;
    const v=video=document.createElement('video');
    v.muted=true;
    v.playsInline=true;
    v.setAttribute('aria-hidden','true');
    v.onplaying=()=>{if(video===v && running && visible)link.append(v)};
    v.src=src||'assets/motion/'+slug+'.mp4';
    v.play().catch(()=>v.remove());
    timer=setTimeout(()=>step(1),7500);
  };
  function step(change){
    index=(index+features.length+change)%features.length;
    draw();
  }
  controls.hidden=false;
  controls.querySelector('#previous').onclick=()=>step(-1);
  controls.querySelector('#next').onclick=()=>step(1);
  play.onclick=()=>{running=!running;draw()};
  link.onfocus=()=>{running=false;draw()};
  link.onpointerenter=()=>clearTimeout(timer);
  link.onpointerleave=()=>{if(running)draw()};
  media.onchange=()=>{if(media.matches){running=false;draw()}};
  document.addEventListener('visibilitychange',draw);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;draw()}).observe(panel);
  draw();
  fetch('assets/latest.json',{cache:'no-cache'}).then(r=>r.json()).then(news=>{
    const cards=news.map(({type,title,href})=>{
      const a=document.createElement('a');
      a.href=href;
      const label=document.createElement('span'),name=document.createElement('strong');
      label.textContent=type;
      name.textContent=title;
      a.append(label,name);
      return a;
    });
    document.querySelector('.updates-list').replaceChildren(...cards);
  }).catch(()=>{}); // Offline visitors still have static links.
})();
