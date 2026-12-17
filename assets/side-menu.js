(() => {
  // Resolve against the script so nested pages and repository previews agree.
  const root = new URL('../', document.currentScript.src);
  function countLaunch(event) {
    if (event.type==='auxclick' && event.button!==1) return;
    const link=event.target.closest?.('a[href]');
    if (!link || link.origin!==root.origin) return;
    const demo=link.pathname.slice(root.pathname.length).match(/^demos\/([a-z0-9-]+)\/$/);
    if(demo) window.gtag?.('event','demo_launch',{demo_id:demo[1]});
  }
  document.addEventListener('click',countLaunch,true);
  document.addEventListener('auxclick',countLaunch,true);
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('assets/section-menu.css?v=20261217', root);
  document.head.appendChild(style);

  const icons = {
    overview: '<path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
    weather: '<path d="M16.5 18H8a5 5 0 1 1 1.4-9.8A6.2 6.2 0 0 1 21 11.5 3.6 3.6 0 0 1 16.5 18Z"/>',
    plants: '<path d="M12 21V11"/><path d="M12 12c-4.5 0-7-2.6-7.5-7.5C9.4 5 12 7.5 12 12Z"/><path d="M12 14c4.5 0 7-2.4 7.5-7C15 7 12 9.4 12 14Z"/>',
    garden: '<path d="M7 3v4"/><path d="M17 3v4"/><path d="M4.5 8h15"/><rect x="4.5" y="5" width="15" height="15.5" rx="2"/><path d="M8 12h2.5M13.5 12H16M8 16h2.5M13.5 16H16"/>',
    imageGen: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m7 16 3.4-3.4 2.6 2.6 2.2-2.2L19 16.8"/><circle cx="15.5" cy="9.5" r="1.4"/>',
    aiNews: '<path d="M12 4v16"/><path d="M8.2 7.2a3 3 0 0 0-1.8 5.4 3 3 0 0 0 1.4 5.8"/><path d="M15.8 7.2a3 3 0 0 1 1.8 5.4 3 3 0 0 1-1.4 5.8"/><path d="M8.2 7.2A3.6 3.6 0 0 1 12 4"/><path d="M15.8 7.2A3.6 3.6 0 0 0 12 4"/><path d="M8.5 12h7"/><path d="M8.8 16h6.4"/>',
    chronicle: '<path d="M6 4h12a2 2 0 0 1 2 2v13H8a2 2 0 0 0-2 2V4Z"/><path d="M6 4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h2"/><path d="M9 8h7"/><path d="M9 12h7"/><path d="M9 16h4"/>',
    aiSounds: '<path d="M4 14v-4"/><path d="M8 18V6"/><path d="M12 21V3"/><path d="M16 18V6"/><path d="M20 14v-4"/><path d="M3 20c3-2 5-2 8 0s5 2 10 0"/>',
    multimedia: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14"/><path d="M3 9h4M3 15h4M17 9h4M17 15h4"/><path d="m10.4 9.6 4 2.4-4 2.4z"/>',
    photos: '<path d="M6.5 8.5h2l1.5-2h4l1.5 2h2a2 2 0 0 1 2 2v6.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-6.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="3"/>',
    games: '<path d="M7 10h10a4 4 0 0 1 3.8 2.8l.7 2.3a3 3 0 0 1-5 3l-1.4-1.6H8.9l-1.4 1.6a3 3 0 0 1-5-3l.7-2.3A4 4 0 0 1 7 10Z"/><path d="M7.5 14h4"/><path d="M9.5 12v4"/><path d="M16.5 13.2h.1"/><path d="M18.5 15.2h.1"/>',
    aiExplainer: '<path d="M12 4v16"/><path d="M5 7h4"/><path d="M15 7h4"/><path d="M5 17h4"/><path d="M15 17h4"/><circle cx="12" cy="12" r="3"/><circle cx="5" cy="7" r="1.7"/><circle cx="19" cy="7" r="1.7"/><circle cx="5" cy="17" r="1.7"/><circle cx="19" cy="17" r="1.7"/>',
    reef: '<path d="M12 21V8"/><path d="M12 14c-3.8-1.2-5.8-3.8-6-7.8 3.9 1 6 3.6 6 7.8Z"/><path d="M12 16c3.8-1 5.9-3.4 6.4-7.3-4.1.8-6.4 3.2-6.4 7.3Z"/><path d="M8 21h8"/><path d="M9 18c-2.4-.4-4-1.7-4.8-4"/><path d="M15 18c2.4-.5 4-1.8 4.8-4"/>',
    updates: '<path d="M2.5 12h5l3-8 4 16 3-8h4"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    aquarium: '<path d="M2 12Q11 1 19 12Q11 23 2 12ZM18 12l4-5v10zM7 11h1"/>' ,
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    fish: '<path d="M7 12C10 5 17 5 22 12c-5 7-12 7-15 0L2 8v8l5-4Z"/><circle cx="17" cy="11.5" r=".5"/>',
    music: '<path d="M9 17V6l11-2v11M9 10l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>',
    stocks: '<path d="M4 19h16"/><path d="m5.5 15.5 4-4 3 3 6-7"/><path d="M16 7.5h2.5V10"/>',
    archives: '<rect x="5" y="4" width="14" height="4" rx="1.5"/><path d="M6.5 8v10.5A1.5 1.5 0 0 0 8 20h8a1.5 1.5 0 0 0 1.5-1.5V8"/><path d="M10 12h4"/>',
    bauder: '<path d="m4 17 9.8-9.8a2.8 2.8 0 0 1 4 4L8 21H4v-4Z"/><path d="m12.5 8.5 3 3"/>'
  };

  const sections = [
    {
      label: 'Jez237',
      tone: 'home',
      items: [
        ['overview', './', 'overview', 'Home'],
        ['updates', './#whats-new', 'updates', 'What’s New'],
        ['search', 'search/', 'search', 'Site search'],
        ['aquarium', 'aquarium-world/', 'aquarium', 'Aquarium World']
      ]
    },
    {
      label: 'Play & explore',
      tone: 'projects',
      items: [
        ['demos', 'demos/', 'cube', 'Interactive 3D Lab'],
        ['games', 'games/', 'games', 'Arcade'],
        ['multimedia', 'multimedia/', 'multimedia', 'Multimedia'],
        ['computer-chronicle', 'computer-chronicle/', 'chronicle', 'Computer Chronicle']
      ]
    },
    {
      label: 'Garden & photos',
      tone: 'garden',
      items: [
        ['plants', 'plants/', 'plants', 'Garden Journal'],
        ['garden', 'garden/', 'garden', 'Garden Calendar'],
        ['photos', 'photos/', 'photos', 'Photo Albums'],
        ['archives', 'plants/past-years/', 'archives', 'Past Gardens']
      ]
    },
    {
      label: 'AI & music',
      tone: 'media',
      items: [
        ['image-gen', 'experiments/image-gen-2-benchmark/', 'imageGen', 'AI Images'],
        ['ai-news', 'ai-news/', 'aiNews', 'AI News'],
        ['ai-explainer', 'how-ai-works/', 'aiExplainer', 'How AI Works'],
        ['ai-sounds', 'ai-sounds/', 'aiSounds', 'AI Generated Sounds'],
        ['music', 'computer-generated-sounds/', 'music', 'Computer Music']
      ]
    },
    {
      label: 'Tools',
      tone: 'home',
      items: [
        ['weather', 'weather/', 'weather', 'Weather Console'],
        ['fish', 'experiments/fish-health-lab/', 'fish', 'Fish Health Lab'],
        ['stocks', 'stock-market/', 'stocks', 'Stock Command Center']
      ]
    },
    {
      label: 'Other sites',
      tone: 'archive',
      items: [
        ['hidden-reef', 'https://thehiddenreef.net/', 'reef', 'The Hidden Reef'],
        ['bauder', 'https://baudersigns.com/', 'bauder', 'Bauder Signs']
      ]
    }
  ];

  const items = sections.flatMap(section => section.items);
  const path = location.pathname.slice(root.pathname.length).replace(/index\.html$/, '');
  const current = path
    ? items.filter(([, href]) => path.startsWith(href)).sort((a, b) => b[1].length - a[1].length)[0]?.[0]
    : 'overview';

  function renderItem([key, href, icon, label], compact = false) {
    const url = new URL(href, root);
    const external = url.origin !== root.origin;
    const link = document.createElement('a');
    link.href = key === 'updates' && current === 'overview' ? url.hash : url.href;
    if (key === current) {
      link.className = 'active';
      link.setAttribute('aria-current', 'page');
    }
    if (external) {
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', label + ' (opens in a new tab)');
    }
    if (!compact) {
      link.innerHTML = '<svg class="side-nav-icon" viewBox="0 0 24 24" aria-hidden="true">' + icons[icon] + '</svg>';
    }
    const text = document.createElement('span');
    text.textContent = label + (external ? ' ↗' : '');
    link.appendChild(text);
    return link;
  }

  function fillDirectory(nav) {
    nav.setAttribute('aria-label', 'Site sections');
    for (const section of sections) {
      const group = document.createElement('div');
      group.className = 'side-nav-section side-nav-section--' + section.tone;
      const heading = document.createElement('div');
      heading.className = 'side-nav-heading';
      heading.setAttribute('role', 'heading');
      heading.setAttribute('aria-level', '2');
      heading.textContent = section.label;
      group.append(heading, ...section.items.map(item => renderItem(item)));
      nav.appendChild(group);
    }
  }

  document.querySelectorAll('.side-nav[data-site-menu]').forEach(fillDirectory);
  const shortcuts = document.querySelector('[data-section-shortcuts]');
  if (shortcuts) {
    for (const key of ['demos', 'games', 'plants', 'photos', 'image-gen', 'updates']) {
      shortcuts.appendChild(renderItem(items.find(item => item[0] === key), true));
    }
  }

  // Older media and weather topbars already contain an inert hamburger button.
  const triggers = document.querySelectorAll('[data-all-sections], .hub-topbar .topbar-actions button[aria-label="Menu"]');
  if (!triggers.length) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'jez-sections';
  dialog.setAttribute('aria-labelledby', 'jez-sections-title');
  dialog.innerHTML = '<div class="jez-sections-bar"><strong id="jez-sections-title">All sections</strong>'
    + '<button type="button" aria-label="Close sections" autofocus>×</button></div><nav></nav>';
  const directory = dialog.querySelector('nav');
  const form=document.createElement('form');
  form.action=new URL('search/',root);
  form.setAttribute('role','search');
  form.style.cssText='display:flex;gap:8px;padding:10px 18px';
  form.innerHTML='<input name="q" type="search" aria-label="Search Jez237" placeholder="Search Jez237" maxlength="160" style="font:inherit;font-size:16px;flex:1;min-width:0;padding:11px;border-radius:10px"><button type="submit" style="font:inherit;cursor:pointer">Search</button>';
  directory.before(form);
  form.querySelector('button').style.width='76px';
  fillDirectory(directory);
  document.body.appendChild(dialog);
  // Native modal focus management handles Tab, Escape and returning to the opener.
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('a, .jez-sections-bar button')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    triggers.forEach(button => button.setAttribute('aria-expanded', 'false'));
  });

  triggers.forEach(button => {
    button.setAttribute('data-all-sections', '');
    button.removeAttribute('aria-label');
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = '<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">'
      + '<path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg> All sections';
    button.addEventListener('click', () => {
      dialog.showModal();
      directory.scrollTop = 0;
      button.setAttribute('aria-expanded', 'true');
    });
    button.hidden = false;
  });
})();
