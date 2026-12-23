export const $=id=>document.getElementById(id)
export const all=selector=>Array.from(document.querySelectorAll(selector))
export const text=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val}
export const show=(id,on)=>{if($(id).hidden===on)$(id).hidden=!on}
export const pressed=(el,v)=>{if(el.getAttribute('aria-pressed')!==String(v))el.setAttribute('aria-pressed',String(v))}
