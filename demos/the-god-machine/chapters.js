// One contact sheet from the running film. Use the same projection clock
// and destinations as the previous / next buttons, including interludes.
import {reel,stops} from './director.js?v=70'
const names=['The Instrument','The Governor','Periapsis','Scar','Thalassa',
 'The Still Tide','The Drowned Cathedral','Larvae','Aeons','Verdigris',
 'The Builders','Umbra','Fold','Arbor','Eternity']
const pad=n=>String(n).padStart(2,'0')
export function chapterMenu({onOpen,onClose,seek}){
 const trigger=document.querySelector('#chapters')
 const dialog=document.querySelector('#chapterPanel')
 const grid=dialog.querySelector('.frames')
 const cells=stops.map((at,i)=>{
  const tile=document.createElement('button'),sec=Math.floor(at)
  const stamp=Math.floor(sec/60)+':'+pad(sec%60)
  tile.type='button'
  tile.setAttribute('aria-label',(i+1)+'. '+names[i]+', '+stamp)
  tile.innerHTML='<span class="frame" aria-hidden="true"><span>'+pad(i+1)+'</span><time>'+stamp+'</time></span><span class="caption">'+names[i]+'</span>'
  tile.firstChild.style.backgroundPosition=(i%5)*25+'% '+Math.floor(i/5)*50+'%'
  tile.onclick=()=>{close();seek(at)}
  grid.append(tile)
  return tile
 })
 function open(){
  if(dialog.open)return
  const active=Math.max(0,stops.findLastIndex(t=>t<=reel.seconds+.08))
  cells.forEach((tile,i)=>tile.setAttribute('aria-current',i===active?'true':'false'))
  dialog.showModal()
  trigger.setAttribute('aria-expanded','true')
  onOpen()
  cells[active].focus({preventScroll:true})
  cells[active].scrollIntoView({block:'nearest'})
 }
 function close(){
  if(!dialog.open)return
  dialog.close()
  trigger.setAttribute('aria-expanded','false')
  onClose()
 }
 trigger.onclick=e=>{if(e.detail)trigger.blur();open()}
 dialog.querySelector('.dismiss').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onclick=e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)close()
 }
 dialog.onkeydown=e=>{
  const i=cells.indexOf(e.target)
  if(i<0)return
  const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length
  const to={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+columns,ArrowUp:i-columns,Home:0,End:cells.length-1}[e.key]
  if(to!==undefined){e.preventDefault();cells[Math.max(0,Math.min(cells.length-1,to))].focus()}
 }
 return {get visible(){return dialog.open},open,close}
}
