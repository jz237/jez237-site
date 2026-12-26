// A drag on a captured canvas can swallow the next compatibility click.
// Complete a short touch on the actual button, once, on finger release.
// Other pointers (including a held stick), keys and scrolling stay native.
export function taps(stage){
 const held=new Map();
 const take=e=>{
  for(const t of e.changedTouches){
   const b=t.target.closest?.('button');
   if(b&&!b.disabled&&!b.closest('[inert]'))held.set(t.identifier,{
    b,x:t.clientX,y:t.clientY,time:performance.now(),drag:false
   })
  }
 };
 const far=(p,t)=>Math.hypot(t.clientX-p.x,t.clientY-p.y)>11;
 const move=e=>{
  if(!held.size)return;
  for(const t of e.changedTouches){
   const p=held.get(t.identifier);
   if(p&&far(p,t))p.drag=true
  }
 };
 const release=e=>{
  if(!held.size)return;
  for(const t of e.changedTouches){
   const p=held.get(t.identifier);if(!p)continue;
   held.delete(t.identifier);
   if(e.type==='touchcancel'||!e.cancelable)continue;
   e.preventDefault();
   if(p.drag||far(p,t)||performance.now()-p.time>750)continue;
   if(!p.b.isConnected||p.b.disabled||p.b.closest('[inert]'))continue;
   if(p.b.contains(document.elementFromPoint(t.clientX,t.clientY)))p.b.click()
  }
 };
 stage.addEventListener('touchstart',take,{passive:true});
 stage.addEventListener('touchmove',move,{passive:true});
 stage.addEventListener('touchend',release,{passive:false});
 stage.addEventListener('touchcancel',release,{passive:true});
 addEventListener('blur',()=>held.clear())
}
