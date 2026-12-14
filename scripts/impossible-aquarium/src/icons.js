export function paint(el,name){
 const paths={
   play:'<path d="M6.7 4.35a.9.9 0 0 1 1.4-.78l12 7.63a.93.93 0 0 1 0 1.59l-12 7.63a.9.9 0 0 1-1.4-.78Z" stroke="none" fill="currentColor"/>',
   pause:'<path d="M6.5 4h3v16h-3zM14.5 4h3v16h-3z" stroke="none" fill="currentColor"/>',
   volume:'<path d="M3 9h3.5L12 4.5v15L6.5 15H3Zm12.6-.6c1.93 1.83 1.93 5.37 0 7.2M18.4 5.6c3.72 3.64 3.72 9.16 0 12.8"/>',
   muted:'<path d="M3 9h3.5L12 4.5v15L6.5 15H3Zm13.1.4 5.2 5.2m0-5.2-5.2 5.2"/>',
   adjust:'<path d="M4 7h4m5 0h7M4 17h8m5 0h3"/><circle cx="10.5" cy="7" r="2.45"/><circle cx="14.5" cy="17" r="2.45"/>',
   explore:'<circle cx="12" cy="12" r="9.5"/><path d="m16.7 7.3-2.9 6.5-6.5 2.9 2.9-6.5Z"/><circle cx="12" cy="12" r=".61" fill="currentColor"/>',
   full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
   small:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
   help:'<circle cx="12" cy="12" r="9"/><path d="M9.42 9a2.68 2.68 0 1 1 4.15 2.39C12.22 12.24 12 12.48 12 14m0 2.82v.05"/>',
   ripple:'<path d="M7 9.5C4.4 10.2 3 11.43 3 13c0 2.4 4 4.4 9 4.4s9-2 9-4.4c0-1.6-1.48-2.9-4-3.5M9 12.3c.4 1.37 5.6 1.37 6 0M12 4v4"/>',
   drift:'<path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
   book:'<path d="M12 6c-3-2-6.1-2.3-9.5-1.4V19c3.6-.9 6.3-.6 9.5 1.1 3.2-1.7 6-2 9.5-1.1V4.6C18 3.7 15 4 12 6v14.1M6 8.15c.9 0 1.9.19 2.89.6M6 11.44c.9 0 1.9.2 2.89.6"/>',
   list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.6M3 12h.6M3 18h.6"/>',
   focus:'<path d="M3.5 8V5.5a2 2 0 0 1 2-2H8m8 0h2.5a2 2 0 0 1 2 2V8m0 8v2.5a2 2 0 0 1-2 2H16m-8 0H5.5a2 2 0 0 1-2-2V16"/><circle cx="12" cy="12" r="4"/>',
   hide:'<path d="M3.5 3.5l17 17M9.5 5.4C14.04 4.1 19 7 22 12a17 17 0 0 1-3.06 3.56M5.55 7.14A17 17 0 0 0 2 12c3.8 5.6 9.2 8.5 15.23 5.1M9.17 9.27a4 4 0 0 0 5.56 5.56"/>',
   close:'<path d="m6 6 12 12M18 6 6 18"/>',
   camera:'<path d="M3 7h4l1.5-2.5h7L17 7h4v12H3Z"/><circle cx="12" cy="13" r="3.9"/>',
   link:'<path d="M9 15l6-6m-4-3 2.7-2.55a4.87 4.87 0 1 1 6.89 6.89L18 13m-5 5-2.65 2.53a4.88 4.88 0 1 1-6.89-6.89L6 11"/>',
   back:'<path d="M21 12H3m8-8-8 8 8 8"/>',
   download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
   undo:'<path d="M4 4v6h6M4.5 9a8 8 0 1 1-.25 5.5"/>',
   grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
   chart:'<path d="M3 5.7 9 3l6 2.8L21 3v15.2L15 21l-6-2.8L3 21Zm6-2.2v6m6 5.4v5.3"/><path d="M6.5 14c3 .3 1.1-4.7 4.5-3 4 2 1.5-3.8 6-2" stroke-dasharray="1.4 2.65"/>',
   home:'<path d="M3 12 12 3l9 9M6 10v10h12V10"/>',
 };
 if(el.dataset.painted===name)return;
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('width','21');icon.setAttribute('height','21');
 icon.setAttribute('aria-hidden','true');icon.innerHTML=paths[name];el.querySelector('svg')?.remove();el.prepend(icon);
 el.dataset.painted=name;
}
