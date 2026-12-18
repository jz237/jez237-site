// The film runs on two clocks. Check both selections in separate module
// graphs, at every 60 Hz frame boundary, without a graphics device.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
if(!process.argv[2]){
   for(const cut of ['full','short','10']){
     execFileSync(process.execPath,[fileURLToPath(import.meta.url),cut],{stdio:'inherit'});
   }
}else{
   const cut=process.argv[2],long=cut==='full';
   globalThis.location={search:long?'':'?cut='+cut};
   const {feature,chapters,end,shots,runningTime,storyTime,shotAt,cutPoints}=await import('../src/programme.js');
   const {score}=await import('../src/sound.js');
   const active=shots.filter(s=>s.id);
   assert.equal(feature,long);
   assert.equal(end,long?1800:600);
   assert.equal(chapters.length,long?18:8);
   assert.equal(chapters[0][0],0);
   assert.equal(chapters.at(-1)[0],end-60);
   assert.equal(active.length,new Set(active.map(s=>s.id)).size);
   const order=chapters.map(ch=>ch[0]);
   assert(order.every((x,i)=>!i||x>order[i-1]));
   const points=cutPoints([0,70,140,225,300,380,460,540,600]);
   assert(points.every((x,i)=>!i||x>points[i-1]));
   assert(order.every(x=>points.includes(x)));
   let extended=0,first=0,back=0;
   const counts=new Map();
   for(let i=0;i<=end*60;i++){
      const t=i/60,story=storyTime(t),p=shotAt(t);
      if(p){
        assert(long&&p.id&&t>=p.at&&t<p.until);
        counts.set(p.id,(counts.get(p.id)||0)+1);
        extended++;
      }else{
        assert(Math.abs(runningTime(story)-t)<1e-6);
        if(t<300)first++;else back++;
      }
      assert(story>=0&&story<=600);
   }
   assert.equal(extended,long?72000:0);
   assert.equal(first,18000);assert.equal(back,18001);
   assert.equal(counts.size,long?active.length:0);
   for(let i=0;i<=600*60;i++){
      const t=i/60;
      assert(Math.abs(storyTime(runningTime(t))-t)<1e-6);
   }
   const events=score();
   assert.deepEqual(events,score());
   assert(events.length>(long?800:230));
   const byChapter=order.map((at,i)=>events.filter(n=>n.at>=at&&n.at<(order[i+1]||end)).length);
   assert(byChapter.every(n=>n>3));
   for(const [i,n] of events.entries()){
      assert(n.at>=0&&n.at<end&&(!i||n.at>=events[i-1].at));
      assert(n.dur>0&&n.amp>0&&Math.abs(n.pan)<=1&&n.m>0&&n.m<=112);
   }
   assert.equal(events.filter(n=>n.at>=end-76&&n.at<end-59).length,0);
   console.log(cut,end,'seconds',chapters.length,'chapters',counts.size,'additional shots',events.length,'score events',events.at(-1).at.toFixed(2),'final attack');
}
