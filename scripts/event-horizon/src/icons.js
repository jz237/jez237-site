const draw={
  lab:'M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M7 14h10 M10 17h.1m4-1h.1',
  clocks:'M13 6A8 8 0 1 0 9 20 M9 7v5l2 2 M22 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M16 12v3l2 1',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
  back:'M20 12H4 M11 5l-7 7 7 7',
  forward:'M4 12h16 M13 5l7 7-7 7',
  play:'M6 3.5 L20 12 6 20.5 Z',
  pause:'M6 4h3v16H6zM15 4h3v16h-3z',
  mic:'M8.5 6a3.5 3.5 0 0 1 7 0v5a3.5 3.5 0 0 1-7 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v3.5 M8.5 21.5h7',
  speaker:'M3 9v6h4l5 4V5L7 9H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute:'M3 9v6h4l5 4V5L7 9H3z M16 9l6 6m-6 0l6-6',
  full:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  collapse:'M8 4v5H3m18 0h-5V4M8 20v-5H3m18 0h-5v5',
  close:'M5 5l14 14m0-14L5 19',
  burn:'M11.5 21C-1 19 8 11 7 8l2 2c1-2 5-6 4-8 7 5 10 17-1.5 19z M12 20c-3-1-3-4 1-7 2 3 2 5-1 7z',
  lamp:'M6 8h12l-3-3H9L6 8zM10 5a2 2 0 0 1 4 0 M7 8l-1 9h12l-1-9M6 20h12 M12 11v3',
  film:'M3 4h18v16H3z M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4',
  chapters:'M3 5h3v3H3z M3 11h3v3H3z M3 17h3v3H3z M10 6.5h11M10 12.5h11M10 18.5h11',
  sliders:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11 M8 4v4h4V4H8z M14 10v4h4v-4h-4z M6 16v4h4v-4H6z',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19 M19 5l-1.5 1.5m-11 11L5 19 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  return:'M4 5v6h6 M5 11a8 8 0 1 1 1 6',
  compass:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M16.6 7.4l-2.7 6.5-6.5 2.7 2.7-6.5z',
  help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.82q-1 .36-1 2.2 M12 17.3v.01',
  in:'M4 4l6 6M7 10h3V7 M20 20l-6-6m3 0h-3v3 M4 20l6-6m-3 0h3v3M20 4l-6 6m3 0h-3V7',
  out:'M10 10L4 4m0 5V4h5M14 14l6 6m0-5v5h-5M10 14l-6 6m0-5v5h5M14 10l6-6m0 5V4h-5',
  around:'M4 8a10 5 0 1 1 1 8M5 13l-.5 3.8L1 15 M12 5v14',
  points:'M4 11h.5m3-4h.5m3.6 5h.5m4-6h.5m2 6h.5M9 17h.5m6 1h.5',
  camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  link:'M8 10l-3 3a4.24 4.24 0 0 0 6 6l3-3 M16 14l3-3a4.24 4.24 0 0 0-6-6l-3 3M9 15l6-6',
}
export function icon(key){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['pause','play'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(key==='points'?2.5:1.55)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+draw[key]+'"/></svg>'
}
export function initIcons(){
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
}
