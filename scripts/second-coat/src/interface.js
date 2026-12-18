import {movements,roman,clock,locations,places} from './scoreboard.js'
export const $=id=>document.getElementById(id)
const glyphs={
 backOne:'M5 5V19M19 5L9 12L19 19Z',aheadOne:'M19 5V19M5 5L15 12L5 19Z',
 play:'M6 4L20 12L6 20Z',pause:'M7 5V19M17 5V19',close:'M5 5L19 19M19 5L5 19',
 enter:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',exit:'M4 9H9V4M15 4V9H20M20 15H15V20M9 20V15H4',
 menu:'M4 7H20M4 12H20M4 17H20',right:'M9 5L16 12L9 19',left:'M15 5L8 12L15 19',
 sound:'M4 9H8L13 5V19L8 15H4ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 walk:'M12 2A10 10 0 1 0 12.01 2M16.6 7.4L13.5 13.5L7.4 16.6L10.5 10.5Z',
 settings:'M3 6H8M12 6H21M3 12H14M18 12H21M3 18H6M10 18H21M8 4V8H12V4ZM14 10V14H18V10ZM6 16V20H10V16Z',
 chapters:'M3 5H7V9H3ZM3 15H7V19H3ZM11 7H21M11 17H21',
 loupe:'M18 10A7 7 0 1 1 4 10A7 7 0 0 1 18 10ZM16 16L22 22M8 10H14M11 7V13',
 compare:'M10 4H3V20H10M14 4H21V20H14M12 2V22',swap:'M3 8H21L17 4M21 16H3L7 20',
 pin:'M19 9C19 15 12 21 12 21S5 15 5 9A7 7 0 1 1 19 9ZM14.3 9A2.3 2.3 0 1 0 9.7 9A2.3 2.3 0 1 0 14.3 9',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10M12 14V17',
 unlock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7M12 14V17',
 tram:'M5 5Q5 3 8 3H16Q19 3 19 5V16Q19 18 17 18H7Q5 18 5 16ZM5 12H19M12 4V12M8 15H9M15 15H16M9 18L6 22M15 18L18 22',
 home:'M3 11L12 3L21 11M6 9V21H18V9M10 21V14H14V21',
 notes:'M4 4H10L12 6L14 4H20V19H14L12 21L10 19H4ZM12 6V20',replay:'M4 4V10H10M4 10A8 8 0 1 1 7 18',
 camera:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 seam:'M9 8L5 12L9 16M15 8L19 12L15 16',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M19 5L18 6M6 18L5 19',
 up:'M5 16L12 9L19 16',down:'M5 8L12 15L19 8'
}
export function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.6)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyphs[k]+'"/></svg>'}
function button(k,text,action=k,cls=''){return '<button type="button" id="'+action+'" title="'+text+'" aria-label="'+text+'" class="'+cls+'">'+icon(k)+(cls.includes('round')||cls.includes('only')?'':'<span>'+text+'</span>')+'</button>'}
const round=(k,text,id)=>button(k,text,id,'round')
const tool=(k,text,id=k)=>button(k,text,id,'tool')
const range=(key,min,max,value,step,label)=>'<input type="range" id="'+key+'" min="'+min+'" max="'+max+'" value="'+value+'" step="'+step+'" aria-label="'+label+'">'
const year=(id,value)=>'<input class="year" id="'+id+'" inputmode="numeric" type="number" value="'+value+'" step="1" min="1926" max="2126" aria-label="Year '+(id==='year'?'A':'B')+'">'
const notes=[
 ['Free Library • 22 September 1921','Richmond & Allegheny Depot','https://libwww.freelibrary.org/digital/item/11428','Trolley facilities, corridor and period reference.'],
 ['City archive • collection search','PhillyHistory, Richmond Street','https://www.phillyhistory.org/PhotoArchive/Search.aspx?action=link&address=2505+SALMON+ST&type=address','Street openings and cellar doors. See C-21587.'],
 ['GPGN • historical maps','Philadelphia GeoHistory','https://www.philageohistory.org/tiles/viewer/','Street and industrial lot relationships.'],
 ['Temple • Urban Archives','Housing Association photographs','https://digital.library.temple.edu/digital/collection/p245801coll13','Housing stock and the scale of a row.'],
 ['Library of Congress • HAER','Richmond Power Station','https://tile.loc.gov/storage-services/master/pnp/habshaer/pa/pa3800/pa3815/data/pa3815data.pdf','Industrial structures at the Delaware.'],
 ['Transportation • 1923 order','Pennsylvania Trolley Museum','https://pa-trolley.org/collection/philadelphia-transportation-company-8042/','Car 8042 and the center exit.'],
 ['SEPTA • 12 June 2024','Return of the PCC cars','https://wwww.septa.org/news/septa-announces-return-of-historic-pcc-trolleys-to-route-15/','Green and cream, mixed operation with buses.'],
 ['Archaeology • I-95','Digging I-95','https://diggingi95.com/','The corridor between homes and working waterfront.'],
 ['Materials • CC0','Poly Haven','https://polyhaven.com/license','Photographed surface maps and skies.']
]
export function layout(){
 $('ui').innerHTML=`
 <div id="veil"></div>
 <div id="chrome">
 <header><button id="brand" aria-label="Return to opening screen"><svg id="symbol" viewBox="0 0 36 44" fill="none" stroke="currentColor"><path d="M18 1L34 22L18 43L2 22Z M18 7L29 22L18 37L7 22Z" stroke-width="1.3"/><path d="M11 17H17V18L16 19L19 26L22 19L21 18V17H25V18L24 19L19 30H17L12 19L11 18Z" fill="currentColor" stroke="none"/></svg><span>PHILADELPHIA <b>2126</b></span></button>
 <div class="tools">${round('sound','Sound','sound')}${round('settings','Settings','settings')}${round('enter','Fullscreen','full')}${round('menu','Menu','menu')}</div></header>
 <section id="home">
 <div class="kicker"><i></i> PORT RICHMOND &nbsp; / &nbsp; 1926 – 2126</div>
 <h1>The <em>Second</em> Coat</h1>
 <div class="calls"><button class="primary" id="play">${icon('play')} Watch film <small>10:50</small></button>${button('walk','Explore the street','explore','secondary')}</div>
 <div class="links">${button('chapters','Chapters','toc')}${button('notes','Field notes','research')}</div>
 </section>
 <section id="film" class="transport">
 <div id="filmTitle"><b id="roman"></b><span id="movement"></span><div id="jog" role="group" aria-label="Frame controls" hidden><button type="button" id="inspectEdge" aria-pressed="false" title="Inspect the felt edge" hidden>Edge</button>${button('backOne','Previous frame','backOne','only')}<span id="timecode" role="timer" aria-label="Minutes, seconds and frames"></span>${button('aheadOne','Next frame','aheadOne','only')}</div><strong id="epoch"></strong></div>
 <div class="line">${button('pause','Pause','pause','only')}${button('chapters','Chapters','chapters','only')}<small id="stamp">00:00</small>${range('filmTime',0,650,0,.01,'Seek in film')}<small>10:50</small>${button('walk','Explore','interrupt','tool')}</div>
 </section>
 <section id="walk" class="transport">
 <div id="modeInfo"></div>
 <div class="line timeline">${year('year',2126)}${button('unlock','Lock camera','lock','only')}
 <div id="ruler">${range('time',1926,2126,2126,.01,'Street year')}<div><span>1926</span><span>1976</span><span>2026</span><span>2076</span><span>2126</span></div></div>
 <div id="other">${button('swap','Swap sides','swap','only')}${year('yearB',1926)}</div></div>
 <nav>${tool('home','Corner','corner')}${tool('pin','Places','places')}${tool('compare','Compare')}${tool('loupe','Loupe')}${tool('tram','Ride','ride')}${tool('sun','Light','light')}${tool('play','Film','resume')}</nav>
 </section>
 <div id="pad"><button data-key="KeyW" aria-label="Walk forward">${icon('up')}</button><button data-key="KeyA" aria-label="Step left">${icon('left')}</button><button data-key="KeyD" aria-label="Step right">${icon('right')}</button><button data-key="KeyS" aria-label="Walk back">${icon('down')}</button></div>
 </div>
 <div id="seam" role="slider" aria-orientation="horizontal" tabindex="0" aria-label="Comparison split" aria-valuemin="0" aria-valuemax="100"><span>${icon('seam')}</span></div>
 <div id="choice"><small>THE SECOND COAT</small><div>Which edge should stay?</div><p>Trace down the gold edge or slide the blue guide across.</p><button id="trace">Follow the brush</button><button id="align">Align the guide</button></div>
 <div id="toast" role="status"></div><pre id="debug"></pre>
 <div id="shade"></div>
 <aside id="drawer" role="dialog" aria-modal="true" aria-label="Controls" inert aria-hidden="true"><div class="row"><span class="kicker" id="topic">THE SECOND COAT</span>${round('close','Close','close')}</div><div id="drawerBody"></div></aside>`
}
export function panel(name,state){
 const {sound}=state
 const keys=(o)=>Object.entries(o).map(([k,v])=>'<button class="item" data-go="'+k+'">'+v[0]+icon('right')+'</button>').join('')
 let menus={
  menu:`<h2>The Second Coat</h2><div class="items">${[['watch','play',state.t>0&&state.t<650?'Resume film':'Watch film'],['restart','replay','Play from start'],['toc','chapters','Chapters'],['explore','walk','Explore the street'],['places','pin','Places'],['settings','settings','Playback & sound'],['keys','camera','Controls'],['notes','notes','Field notes'],['title','home','Opening screen']].map(([k,i,t])=>'<button class="item" data-nav="'+k+'">'+icon(i)+t+icon('right')+'</button>').join('')}</div>`,
  toc:`<h2>Nine movements</h2><div class="items">${movements.map(([t,label,y],i)=>'<button class="item chapter" data-chapter="'+i+'"><div class="thumb" style="background-position:center '+(i/8*100)+'%"></div><div><small>'+roman[i]+' &nbsp;·&nbsp; '+y+'</small><br>'+label+'</div><small>'+clock(t)+'</small></button>').join('')}</div>`,
  places:`<h2>On the block</h2><div class="items">${keys(locations)}</div><h3>Follow a place</h3><div class="items">${places.map(([name],i)=>'<button class="item" data-place="'+i+'">'+name+icon('right')+'</button>').join('')}</div>`,
  settings:`<h2>Playback & sound</h2><h3>Mix</h3><label>Music ${range('music',0,100,100*sound.music,1,'Music volume')}</label><label>Street & workshop ${range('ambience',0,100,100*sound.ambience,1,'Ambience volume')}</label>
  <h3>Picture</h3><label>Quality<select id="quality"><option value="high">High fidelity</option><option value="low" ${!state.high?'selected':''}>Smoother</option></select></label>
  <label>Reduced camera motion<input id="reduce" type="checkbox" ${state.reduced?'checked':''}></label>
  <label>Quiet stationary view<input id="quiet" type="checkbox" ${state.quiet?'checked':''}></label>
  <button class="item" data-nav="clean">${icon('camera')} Hide controls for a still <kbd>H</kbd></button><button class="item" data-nav="keys">Controls & shortcuts${icon('right')}</button>`,
  light:`<h2>Light & weather</h2><p>The same light, rain and lens settings apply to both years.</p><label>Daylight${range('day',0,100,100*state.sun,1,'Daylight')}</label><label>Rain${range('rain',0,100,100*state.wet,1,'Rain')}</label><label>Lens${range('focal',19,105,state.focal,1,'Focal length')}</label>
  <button class="item" data-nav="noon">Clear daylight ${icon('sun')}</button><button class="item" data-nav="night">Rain at night ${icon('right')}</button>`,
  keys:`<h2>Controls</h2><p>Drag to look around. Tap a detail to follow it through time. On touchscreens, use the arrows to walk. Scroll or pinch to change the lens. Pause the film to step through frames at 30 per second. Press X during a close performance to hold the pose while you move around it. Comma and period still step the action from your new angle. During vinyl application, pause and choose Edge to see the squeegee up close.</p>${[['Walk','W A S D'],['Look','Arrows'],['Rise / descend','E / Q'],['Explore / resume film','X'],['Play / pause','Space'],['Previous / next frame',',  .'],['Previous / next year','[  ]'],['Lock camera','L'],['Compare','C'],['Loupe','I'],['Ride / alight','R'],['Return to corner','0'],['Fullscreen','F'],['Toggle sound','M'],['Clean view','H'],['Save frame','P'],['Diagnostics','D + Shift'],['Close / menu','Esc']].map(([a,b])=>'<label>'+a+'<kbd>'+b+'</kbd></label>').join('')}`,
  notes:`<h2>Field notes</h2><p>Vale Sign Works and its neighbors are fictional. This corner draws on the scale and industry of Port Richmond, near Richmond Street and Allegheny Avenue.</p><p>1926–2026 is an interpretation. Everything after 2026, including the flood and the rebuilt riverfront, is imagined. Distances to the waterfront have been compressed.</p><a href="lettering.html" target="_blank" rel="noopener"><small>Vale Sign Works • Studio</small><strong>The shop drawings ↗</strong>Compare the two edges of the V and download six editable SVGs.</a><a href="index.html?t=324.94&amp;pause=1&amp;edge=1" target="_blank" rel="noopener"><small>Movement V • At the bench</small><strong>Inspect a squeegee stroke ↗</strong>Step one frame at a time through the grip, the flexible edge and the release.</a><h3>Reference shelf</h3>${notes.map(([d,t,u,a])=>'<a href="'+u+'" target="_blank" rel="noopener"><small>'+d+'</small><strong>'+t+' ↗</strong>'+a+'</a>').join('')}<p>Original 3D work, lettering and synthesized sound. Built with Three.js. <a class="license" href="credits.txt" target="_blank">Credits & licenses ↗</a></p>`
 }
 $('drawerBody').innerHTML=menus[name]||''
 $('drawer').scrollTop=0
}
export function info(state){
 let html=''
 if(state.mode==='loupe')html='<span>Peel to</span><select id="layer" aria-label="Surface layer">'+['Bare brick','First coat','Weathering','Old fixings','2012 panel','Outer face'].map((v,i)=>'<option value="'+i+'" '+(i===state.layer?'selected':'')+'>'+v+'</option>').join('')+'</select><select id="power" aria-label="Magnification">'+[1,1.5,2,3].map(v=>'<option value="'+v+'" '+(v===state.power?'selected':'')+'>'+v+'×</option>').join('')+'</select><span>Raking light</span>'+range('raking',-6,6,state.raking,.1,'Raking light')+'<button data-stop>Done</button>'
 else if(state.mode==='ride')html='<span>Drag to look either way</span><button data-stop>Alight</button>'
 else if(state.focus>=0){
  let p=places[state.focus]
  html='<strong>'+p[0]+'</strong><div class="years">'+p[3].map(([y,label])=>'<button data-year="'+y+'" title="'+label+'">'+y+'</button>').join('')+'</div><button data-stop aria-label="Leave place">'+icon('close')+'</button>'
 }
 $('modeInfo').innerHTML=html
}
export function progress(el,val){
 if(!el)return
 el.value=val
 el.style.setProperty('--done',100*(el.value-el.min)/(el.max-el.min)+'%')
}
