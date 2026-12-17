// CPU submission times are available on every device. Optional GPU
// queries are read only once resolved, never by draining the GPU queue.
export function passes(gl,profile){
 const ext=profile&&gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const cpu={},gpu={},rows=[],pool=[],history=[];
 let phase=null,started=0,active=null,current=null,cursor=0;
 const phases=['surface','shadows','light','visibility','geometry','water','finish'];
 if(ext)for(let i=0;i<12;i++){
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
   const record=history[cursor]??={};
   Object.assign(record,gpu);record.frame=first.frame;record.subject=first.subject;
   cursor=(cursor+1)%180;pool.push(rows.shift());
 }
 function begin(frame,subject){
   drain();
   current=pool.pop();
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
 return {begin,mark,end,cpu,gpu,history,available:!!ext};
}
