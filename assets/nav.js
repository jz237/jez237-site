/* Standard header. The link directory is shared with the workbench sidebar. */
(function () {
  const scriptURL = document.currentScript.src;

  // Inline brand SVG — small botanical monogram
  const BRAND_SVG = '' +
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="nv-bg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#34291f"/><stop offset="100%" stop-color="#1d1811"/>' +
        '</linearGradient>' +
        '<linearGradient id="nv-leaf" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#e8c57a"/><stop offset="50%" stop-color="#7ab362"/><stop offset="100%" stop-color="#4a6274"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="20" cy="20" r="19" fill="url(#nv-bg)" stroke="rgba(232,197,122,0.35)" stroke-width="0.8"/>' +
      '<path d="M20 7 C 29 12 29 26 20 33 C 11 26 11 12 20 7 Z" fill="url(#nv-leaf)" opacity="0.92"/>' +
      '<path d="M20 9 L20 32" stroke="rgba(0,0,0,0.4)" stroke-width="0.9" stroke-linecap="round"/>' +
      '<path d="M20 14 Q16 15 13 17 M20 14 Q24 15 27 17 M20 20 Q15 21 11 24 M20 20 Q25 21 29 24 M20 26 Q17 27 15 29 M20 26 Q23 27 25 29" stroke="rgba(0,0,0,0.28)" stroke-width="0.6" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  function render() {
    try {
      if (localStorage.getItem('theme') === 'light') document.documentElement.setAttribute('data-theme', 'light');
    } catch (_) {}
    // Workbench pages have their own topbar and already include side-menu.js.
    const mount = document.getElementById('site-nav');
    if (!mount || mount.classList.contains('home-hidden-nav')) return;

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Jez237');

    const brand = document.createElement('a');
    brand.className = 'brand-mark';
    brand.href = new URL('../', scriptURL);
    brand.setAttribute('aria-label', 'Jez237 home');
    brand.innerHTML = BRAND_SVG + '<span class="brand-text">Jez237</span>';

    const linkBox = document.createElement('div');
    linkBox.className = 'links';
    linkBox.setAttribute('data-section-shortcuts', '');
    const menu = document.createElement('button');
    menu.type = 'button';
    menu.hidden = true;
    menu.setAttribute('data-all-sections', '');

    // Theme toggle
    const toggle = document.createElement('button');
    toggle.className = 'theme-toggle';
    toggle.type = 'button';
    function updateToggleLabel() {
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      toggle.textContent = light ? '🌙' : '☀';
      toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    }
    updateToggleLabel();
    toggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? '' : 'light';
      if (next) document.documentElement.setAttribute('data-theme', next);
      else document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('theme', next); } catch(_) {}
      updateToggleLabel();
    });

    nav.append(brand, linkBox, menu, toggle);
    mount.replaceChildren(nav);

    const sections = document.createElement('script');
    sections.src = new URL('side-menu.js?v=bd4a6c64ed', scriptURL);
    document.head.appendChild(sections);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
