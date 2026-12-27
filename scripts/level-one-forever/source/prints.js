// A 4K still can be shown as four native-pixel pieces on compositors
// that are slow to swap a whole WebGL surface. Reveal them together and
// keep input on the original canvas. No work on the normal display path.
export function splitId(v){
  return v.compare?[v.sideL,v.sideR,v.divider,v.zoom,v.peekX,v.peekY,v.blur].join('/'):null
}
export class Prints{
  constructor(target){
    this.target=target
    this.enabled=!!globalThis.ImageBitmapRenderingContext
    this.clear()
  }
  // On the slow handoff path the browser can take several refreshes to
  // start accepting a moving surface again. Reuse the image already on
  // the GPU through a quick change of subject, then let the canvas idle.
  followInput(){
    this.until=performance.now()+1320
    this.listening=new AbortController()
    const active=()=>{this.until=Math.max(this.until,performance.now()+410)}
    const opts={passive:true,signal:this.listening.signal}
    for(const type of ['pointerdown','pointermove','keydown','wheel']){
      this.target.ownerDocument.addEventListener(type,active,opts)
    }
  }
  primed(){
    return !!this.until&&performance.now()<this.until
  }
  clear(){
    this.listening?.abort()
    this.listening=null;this.until=0
    this.wall?.remove()
    this.wall=null
    this.count=0
  }
  fits(view,id=this.id){
    return view.fixed&&view.settled&&id===splitId(view)
  }
  accept(part,view){
    if(!this.enabled||!this.fits(view,part.split)){
      part.image.close();return
    }
    if(part.index===0){
      this.clear()
      this.id=part.split
      this.wall=document.createElement('div')
      this.wall.id='print'
      this.wall.setAttribute('aria-hidden','true')
    }
    if(!this.wall||part.index!==this.count){part.image.close();return}
    const panel=document.createElement('canvas')
    panel.width=part.image.width;panel.height=part.image.height
    try{
      panel.getContext('bitmaprenderer',{alpha:false}).transferFromImageBitmap(part.image)
    }catch{
      part.image.close();this.clear();this.enabled=false
      return false
    }
    this.wall.appendChild(panel)
    this.count++
    if(this.count===4){
      this.target.after(this.wall)
      if(this.id===null)this.followInput()
    }
  }
}
