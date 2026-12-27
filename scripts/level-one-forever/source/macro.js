import {macroLimit} from './lens.js'

const labels=[
  ['visor','Visor'],['gauge','Gauge'],['lamp','Headlamp'],
  ['scarf','Scarf'],['badge','Compass'],['laces','Boots'],
  ['iris','Iris',0],['plate','Brass plate',2],['bee','Bumblebee',3],['barnacle','Barnacles',0]
]
export function macroMenu(screen,read,subject,timeline){
  const v=screen.view,trigger=document.getElementById('macro')
  const panel=document.getElementById('subjects')
  const buttons=new Map(),closer=document.getElementById('closer')
  const caption=document.getElementById('detailName')
  let label=''
  const inset=()=>v.pin?.detail&&v.zoom>1.035*macroLimit(v.pin,screen.aspect)
  function dive(force=false){
    if(!active()||!v.pin?.detail)return
    hide()
    const target=force||!inset()?v.pin.detail:v.pin
    v.manualFocus=false;v.peekX=v.peekY=v.orbit=v.pitch=0
    v.zoom=macroLimit(target,screen.aspect)
    v.settled=false
    cue(true)
  }
  closer.addEventListener('click',()=>{closer.blur();dive()})
  function cue(enabled){
    const show=!!(enabled&&v.pin?.detail&&!open())
    if(closer.hidden===show)closer.hidden=!show
    if(!show)return
    const wide=inset()
    const name=wide?buttons.get(v.pin.key).textContent:v.pin.detail.label
    if(name!==label){
      label=name
      closer.dataset.out=wide?'true':'false'
      caption.textContent=name
      closer.setAttribute('aria-label',wide?'Return to '+name:'Look closer at '+name)
    }
  }
  const open=()=>!panel.hidden
  let request=0,pending=false
  function allowed(s){
    return v.fixed&&!v.compare&&s.goal===4&&!screen.error&&s.phase!=='reveal'&&s.phase!=='start'
  }
  function active(){
    const s=read()
    return allowed(s)&&s.era===4&&screen.loaded===5
  }
  function draw(){
    trigger.setAttribute('aria-pressed',String(!!v.pin))
    for(const [id,button] of buttons){
      button.hidden=id==='wide'?!v.pin:button.dataset.final==='true'&&read().phase!=='end'
      button.setAttribute('aria-pressed',String(v.pin?.key===id))
    }
  }
  function hide(focus=false){
    pending=false
    panel.hidden=true
    cue(active())
    trigger.setAttribute('aria-expanded','false')
    if(focus)trigger.focus({preventScroll:true})
  }
  function leave(){
    request++;hide()
    if(!v.pin)return
    v.pin=null;v.manualFocus=false;v.peekX=v.peekY=v.orbit=v.pitch=0
    if(read().phase==='end')subject(v.subject)
    else v.zoom=screen.aspect<.78?3.45:2.65
    draw();cue(false)
  }
  function point(id,kind){
    if(id==='wide'){leave();return}
    const game=read(),number=++request
    hide()
    screen.aim(id,game.hero.face,pin=>{
      if(!pin||!active()||number!==request||game!==read())return
      if(game.phase==='end')subject(kind??1)
      v.pin=pin;v.manualFocus=false;v.peekX=v.peekY=v.orbit=v.pitch=0
      v.zoom=macroLimit(pin,screen.aspect);v.settled=false
      draw();cue(true)
    })
  }
  for(const [key,label,kind] of [...labels,['wide','Wide view']]){
    const b=document.createElement('button')
    b.type='button';b.textContent=label
    b.dataset.pin=key;b.dataset.final=String(kind!=null)
    b.addEventListener('click',e=>{
      b.blur()
      point(key,kind)
      if(!e.detail)trigger.focus({preventScroll:true})
    })
    panel.appendChild(b);buttons.set(key,b)
  }
  function toggle(keyboard=false){
    // A quick 5, X can arrive while the dial is still sliding into Modern.
    if(!active()){pending=keyboard&&!pending&&allowed(read());return}
    pending=false
    if(open()){hide(keyboard);return}
    timeline(false);draw()
    trigger.setAttribute('aria-expanded','true')
    panel.hidden=false
    cue(false)
    if(keyboard)(buttons.get(v.pin?.key)||buttons.get('visor')).focus({preventScroll:true})
  }
  trigger.addEventListener('click',e=>{trigger.blur();toggle(!e.detail)})
  document.addEventListener('pointerdown',e=>{
    if(open()&&!panel.contains(e.target)&&!trigger.contains(e.target))hide()
  },true)
  document.addEventListener('focusin',e=>{
    if(open()&&!panel.contains(e.target)&&!trigger.contains(e.target))hide()
  })
  return {open,toggle,hide,leave,dive,update(){
    const enabled=active()
    if(trigger.hidden===enabled)trigger.hidden=!enabled
    if(pending&&enabled)toggle(true)
    if(pending&&!allowed(read()))pending=false
    if(!enabled&&open())hide()
    if(!enabled&&v.pin)leave()
    cue(enabled)
  }}
}
