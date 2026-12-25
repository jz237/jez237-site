export interface FrameHost {
  now(): number;
  visible(): boolean;
  request(callback: (time:number)=>void): number;
  cancel(id:number): void;
  delay(callback:()=>void,ms:number): number;
  clear(id:number): void;
}
const browserHost: FrameHost = {
  now:()=>performance.now(),visible:()=>!document.hidden,
  request:callback=>requestAnimationFrame(callback),cancel:id=>cancelAnimationFrame(id),
  delay:(callback,ms)=>window.setTimeout(callback,ms),clear:id=>clearTimeout(id),
};

const STALLED = 80, PERIOD = 1000/60;

/** Some embedded browsers throttle rAF to 1 Hz even for their visible view.
 * Keep normal display synchronization, with a timer only when rAF stalls.
 * Every frame's time is later than the last one's, whichever source it has. */
export class FrameDriver {
  private raf=0;private timer=0;private running=false;
  private lastRaf=0;private ended=0;private lastFrame=-Infinity;private fallback=false;private due=0;private excused=false;
  constructor(private frame:(time:number)=>void,private host:FrameHost=browserHost){}
  start(){
    this.stop();this.running=true;this.lastRaf=this.ended=this.host.now();this.lastFrame=-Infinity;this.fallback=false;this.excused=false;
    this.raf=this.host.request(this.onRaf);this.wait(STALLED);
  }
  stop(){this.running=false;this.host.cancel(this.raf);this.host.clear(this.timer);}
  private wait(ms:number){this.due=this.host.now()+ms;this.timer=this.host.delay(this.onTimer,ms);}
  private emit(time:number){
    if(!this.host.visible()){this.lastFrame=-Infinity;return;}
    // A sparse rAF and the watchdog can arrive together. Render only once. The
    // display's own frames are never thinned: at 144 Hz they are 7 ms apart.
    if(time<=this.lastFrame||this.fallback&&time-this.lastFrame<8)return;
    this.lastFrame=time;this.frame(time);
  }
  private onRaf=(time:number)=>{
    if(!this.running)return;
    // Two callbacks in quick succession: the display drives again, on its own.
    if(time-this.lastRaf<50)this.fallback=false;
    this.lastRaf=time;this.excused=false;
    this.emit(time);this.ended=this.host.now();
    if(this.running)this.raf=this.host.request(this.onRaf);
  };
  private onTimer=()=>{
    if(!this.running)return;
    const now=this.host.now(),late=now-this.due;
    if(!this.host.visible()){this.wait(250);return;}
    if(this.fallback){
      this.emit(now);
      // Keep to a steady beat, not the period plus whatever a frame costs.
      const next=this.due+PERIOD,left=next-this.host.now();
      if(this.running){this.wait(Math.max(4,left));if(left>4)this.due=next;}
      return;
    }
    // Counted from the end of a frame, however long that took. A timer that is
    // itself late was held up, and so was the display's callback: let that come first.
    const silent=now-this.ended;
    if(silent>=STALLED&&(late<20||this.excused)){this.fallback=true;this.emit(now);if(this.running)this.wait(PERIOD);return;}
    this.excused=silent>=STALLED;this.wait(this.excused?STALLED:STALLED-silent);
  };
}
