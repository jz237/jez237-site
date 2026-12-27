// CPU time spent submitting WebGL commands says little about the amount of
// unfinished work. Leave room for one frame being scanned out and one being
// shaded, without ever blocking the worker on the driver.
export class Pipeline{
  constructor(gl){
    this.gl=gl
    this.slots=[]
    this.debt=0
    this.waiting=false
  }
  mark(now=performance.now()){
    const g=this.gl
    const token=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(!token)return
    this.slots.push({token,now})
    g.flush()
  }
  full(now=performance.now()){
    const g=this.gl,q=this.slots
    // No need to ask the driver for status with a credit still available.
    // Always reap the oldest token first.
    while(q.length>=2){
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
  available(){
    if(this.slots.length<2||!this.full())return
    this.waiting=true
    return new Promise(done=>{
      const started=performance.now()
      const poll=()=>{
        if(!this.full()){
          this.waiting=false
          return done()
        }
        const elapsed=performance.now()-started
        setTimeout(poll,elapsed<28?2:elapsed<138?4:8)
      }
      setTimeout(poll,2)
    })
  }
  read(){
    const delay=this.debt;this.debt=0
    return delay
  }
}
