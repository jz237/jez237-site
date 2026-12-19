// CPU submission times are available on every device. Optional GPU
// queries are read only once resolved, never by draining the GPU queue.
export function passes(gl,profile){
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const cpu={},gpu={},rows=[],pool=[],history=[];
 let gpuCost=0,lastSample=-100;
 let phase=null,started=0,active=null,current=null,cursor=0;
 const phases=['surface','shadows','light','visibility','geometry','water','finish'];
 if(ext)for(let i=0;i<(profile?12:2);i++){
   const row={queries:phases.map(()=>gl.createQuery()),frame:0,subject:'',times:new Float32Array(phases.length)};
   pool.push(row);
 }
 function drain(){
   if(!ext||!rows.length)return;
   if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
     while(rows.length)pool.push(rows.shift());
     return;
   }
   const first=rows[0];
   if(!gl.getQueryParameter(first.queries.at(-1),gl.QUERY_RESULT_AVAILABLE))return;
   for(let i=0;i<phases.length;i++)
     gpu[phases[i]]=first.times[i]=gl.getQueryParameter(first.queries[i],gl.QUERY_RESULT)*1e-6;
   let sum=0;
   for(let k=0;k<phases.length;k++)sum+=first.times[k];
   if(sum>0&&sum<300){gpuCost=gpuCost?.74*gpuCost+.26*sum:sum;lastSample=first.frame}
   const record=history[cursor]??={};
   Object.assign(record,gpu);record.frame=first.frame;record.subject=first.subject;
   cursor=(cursor+1)%180;pool.push(rows.shift());
 }
 function begin(frame,subject,auto=false){
   // Sampling full passes occasionally is enough to distinguish a
   // blocked CPU from a busy GPU. Never wait synchronously for results.
   if(rows.length)drain();
   current=profile||auto&&frame%31===0?pool.pop():null;
   if(current){current.frame=frame;current.subject=subject}
   mark(0);
 }
 function mark(i){
   const now=performance.now();
   if(phase)cpu[phase]=now-started;
   if(active)gl.endQuery(ext.TIME_ELAPSED_EXT);
   active=current?.queries[i];phase=phases[i];started=now;
   if(active)gl.beginQuery(ext.TIME_ELAPSED_EXT,active);
 }
 function end(){
   mark(phases.length);
   if(current)rows.push(current);
   current=null;
 }
 return {begin,mark,end,cpu,gpu,history,available:!!ext,get gpuCost(){return gpuCost},get lastSample(){return lastSample}};
}
