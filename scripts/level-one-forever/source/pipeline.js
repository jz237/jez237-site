// In the first three eras each image is already finished on its own
// pixel grid. Put that grid on a separate nearest-neighbour surface so a
// slow or full 3D queue never holds up an opaque pixel-art frame. Keep
// fades, comparisons and the lens on the ordinary 3D compositor.
export function pixelLayer(state,lens,pixels,ready){
  const era=state.era
  return ready&&pixels>4590000&&era>=0&&era<3&&Number.isInteger(era)&&
    era===state.goal&&!lens.fixed&&!lens.compare?era:-1
}

// Check only the oldest GPU marker, always with a zero timeout. On a fast
// 4K display the compositor and the driver can each hold a frame while the
// next one is being drawn. Do not build a long queue of old poses.
export class Pipeline{
  constructor(gl){
    this.gl=gl
    this.slots=[]
    this.ink=-1
    this.limit=2
    this.debt=0
    this.waiting=false
  }
  pace(pixels,period,moving,playing=moving,ink=-1){
    this.ink=ink
    this.limit=moving&&pixels>4590000&&period>0&&period<25?3:2
    this.period=playing?period:0
  }
  // Some 30 Hz compositors still own the previous 4K surface during
  // the first few milliseconds of a refresh. Starting the next transfer
  // there can cost a whole extra refresh even for a blank GL clear.
  // Keep the offset constant for fresh input. Skip it altogether if the
  // event is already a quarter of a refresh late.
  phase(pixels,period,age,playing){
    return this.ink<0&&playing&&pixels>4590000&&period>26&&period<38&&age<8?4:0
  }
  mark(now=performance.now()){
    if(this.ink>=0)return
    const g=this.gl
    const token=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(!token)return
    this.slots.push({token,now})
    g.flush()
  }
  full(now=performance.now()){
    if(this.ink>=0)return false
    const g=this.gl,q=this.slots
    // No need to ask the driver for status with a credit still available.
    // Always reap the oldest token first.
    while(q.length>=this.limit){
      const front=q[0]
      const status=g.clientWaitSync(front.token,0,0)
      if(status===g.TIMEOUT_EXPIRED){
        this.debt=Math.max(this.debt,now-front.now)
        return true
      }
      g.deleteSync(front.token);q.shift()
    }
    return false
  }
  // A fence may arrive a little later than the next page callback on
  // a busy GPU. Admit ONE fresh pose just before that callback is due.
  // Do not extend a stalled queue, feed it predictions, or spend this
  // slot on offscreen exposures. A fourth marker always forces a wait.
  spare(now){
    const q=this.slots,p=this.period
    return this.limit===3&&p>0&&q.length===3&&now-q[2].now>=p*.72&&
      now-q[0].now<Math.min(77,p*4.3)
  }
  pending(now=performance.now()){
    return this.full(now)&&!this.spare(now)
  }
  available(){
    if(this.slots.length<this.limit||!this.pending())return
    this.waiting=true
    return new Promise(done=>{
      const started=performance.now()
      const poll=()=>{
        if(!this.pending()){
          this.waiting=false
          return done()
        }
        const elapsed=performance.now()-started
        setTimeout(poll,elapsed<15?1:elapsed<48?2:elapsed<138?4:8)
      }
      setTimeout(poll,1)
    })
  }
  read(){
    const delay=this.debt;this.debt=0
    return delay
  }
}
