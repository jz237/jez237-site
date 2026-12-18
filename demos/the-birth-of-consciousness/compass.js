// Keep a touch target even after Clean mode, without sending a tap to the drawing surface.
export function compass(wake,nav){
 const show=document.createElement('button')
 show.id='compass';show.textContent='☰ Menu';show.ariaLabel='Show player controls'
 Object.assign(show.style,{position:'fixed',zIndex:'5',bottom:'max(12px,env(safe-area-inset-bottom))',right:'14px',fontSize:'13px',background:'#05101ddb',color:'#d2eee7',border:'1px solid #b0eaff55',minHeight:'40px'})
 show.onclick=()=>{nav.hidden=false;wake();show.blur()}
 const change=()=>{show.hidden=!(nav.hidden||nav.classList.contains('hide'))}
 document.body.append(show);new MutationObserver(change).observe(nav,{attributes:true,attributeFilter:['class','hidden']});change()
}
