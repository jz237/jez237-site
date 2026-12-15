/* The video printer taps the composited pause buffer, before tube curvature.
   This keeps the recorder's own numbers, channel titles and video captions on
   the paper. Only frames the viewer has tuned in can reach this tray. */
(() => {
'use strict';
const {side,ts}=window.Rack237;
const max=6;
const esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const btn=(k,s,cl='')=>'<button class="'+cl+'" data-act="photo:'+k+'">'+s+'</button>';
const sheet=(w,h)=>{const m=document.createElement('canvas');m.width=w;m.height=h;return m};
const id=n=>String(n).padStart(2,'0');
const tag=p=>'CH '+id(p.ch)+'   /   '+ts(p.t)+' PM   /   '+(p.tape<0?'LIVE':'VHS '+side(p.tape));
const alt=p=>esc((p.note||'Video print')+', '+tag(p));
function printout(rows){
 const w=896,h=826,paper=sheet(w*rows.length,h),c=paper.getContext('2d');
 c.textBaseline='alphabetic';
 for(const [i,p] of rows.entries()){
   const src=document.getElementById('enlargement'+i);
   if(!src?.naturalWidth)return false;
   c.save();c.translate(i*w,0);
   const wash=c.createLinearGradient(0,0,w,h);
   wash.addColorStop(0,'#fffbec');wash.addColorStop(.45,'#f5ecd7');wash.addColorStop(1,'#e9dbbd');
   c.fillStyle=wash;c.fillRect(0,0,w,h);
   c.fillStyle='#3a3028';c.fillRect(30,30,836,629);
   c.drawImage(src,32,32,832,624);
   // Faint horizontal bands left by the printer's ribbon.
   c.fillStyle='#210e0910';for(let y=32;y<656;y+=3)c.fillRect(32,y,832,1);
   c.font='bold 20px Consolas, monospace';c.fillStyle='#8b311e';c.fillText(tag(p),34,699);
   c.textAlign='right';c.fillStyle='#5b5045';c.fillText('09 • 19 • 87',w-35,699);
   c.textAlign='left';c.fillStyle='#152e49';c.font='italic 36px "Segoe Print", Georgia, serif';
   c.fillText(p.note,32,764,w-69);
   c.fillStyle='#8a7c68';c.fillRect(32,780,w-64,1);
   c.font='bold 13px Consolas, monospace';c.fillText('MORROW    /    VIDEO COPY    •    BELLWETHER',34,803);
   if(i){c.fillStyle='#57361c39';for(let y=0;y<h;y+=12)c.fillRect(0,y,2,6)}
   c.restore()
 }
 paper.toBlob(blob=>{
   if(!blob)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);
   a.download='Bellwether - '+rows.map(p=>'CH '+id(p.ch)+' '+ts(p.t).replaceAll(':','.')).join(' and ')+'.png';
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 },'image/png');
 return true
}
function create(game,frame,display){
 let current=null,pair=[],warning=-1,message='';
 const all=()=>game.s.prints;
 function reset(){pair=all().length>1?[0,1]:all().length?[0]:[];message='';warning=-1}
 function update(a,gain){
   current=game.power&&a.station&&gain>=.6&&!a.ending?
     {ch:a.ch,t:a.t,tape:game.pb?game.s.loaded:-1,note:(a.cue.title||a.station.name).slice(0,48)}:null
 }
 function keep(){
   if(!game.power||!current||current.ch!==game.frame().ch||game.snow>.12||game.frame().gain<.6)
     return 'Wait for a clear picture.'
   if(all().length>=max)return 'Six prints in the sleeve. Remove one to make room.';
   const pic=sheet(768,576),pen=pic.getContext('2d',{alpha:false});
   pen.imageSmoothingEnabled=true;pen.imageSmoothingQuality='high';
   pen.drawImage(frame,0,0,pic.width,pic.height);pen.drawImage(display,0,0,pic.width,pic.height);
   let photo;
   for(const q of [.92,.86,.77,.66,.54,.38]){
     photo=pic.toDataURL('image/jpeg',q);
     if(photo.length<=148000)break
   }
   if(photo.length>148000)return 'The ribbon jammed. Try a clearer picture.';
   all().unshift({...current,photo});reset();game.fx('printer');game.save();
   return ''
 }
 function handle(k){
   const data=all();message='';
   if(k==='save'){
      if(printout(pair.map(i=>data[i])))return false;
      message='The picture is developing. Try again in a moment.'
   }else if(k==='take'){
      message=keep()||'Print made.'
   }else if(k==='swap'&&pair.length===2)pair.reverse();
   else if(k==='one')pair=pair.slice(0,1);
   else if(k.startsWith('cut')){
      const i=+k.slice(3);
      if(!data[i])return false;
      if(warning!==i){warning=i;return true}
      data.splice(i,1);reset();game.fx('page');game.save()
   }else if(k.startsWith('use')){
      const i=+k.slice(3);
      if(!data[i])return false;
      if(pair.includes(i))pair=pair.length===1?pair:[i];
      else if(pair.length===0)pair=[i];
      else pair=[pair[0],i];
      game.fx('page')
   }
   warning=-1;return true
 }
 function render(){
   const rows=all(),single=pair.length===1;
   const strip=Array.from({length:max},(_,i)=>{
      const p=rows[i];
      if(!p)return '<span class="blankPhoto">'+id(i+1)+'</span>';
      const chosen=pair.includes(i);
      return '<button aria-pressed="'+chosen+'" data-act="photo:use'+i+'" title="'+(chosen?'View this print alone':'Compare with the first print')+'">'+
        '<img src="'+p.photo+'" alt="'+alt(p)+'"><small>'+id(i+1)+'</small></button>'
   }).join('');
   const cards=pair.map((i,j)=>{
     const p=rows[i];
     return '<section class="paperPrint"><img src="'+p.photo+'" id="enlargement'+j+'" alt="'+alt(p)+'">'+
       '<div><small>'+tag(p)+'</small>'+btn('cut'+i,warning===i?'Confirm remove':'Remove',warning===i?'reviewCut':'')+'</div>'+
       '<input maxlength="48" aria-label="Caption for print '+id(i+1)+'" data-print="'+i+'" placeholder="Add a note in pencil…" value="'+esc(p.note)+'"></section>'
   }).join('');
   return '<header><small>RIVER VALLEY CABLE &nbsp; / &nbsp; 9.19.87</small><h1 id="sheetTitle">Video prints</h1></header>'+
    '<div class="printNav helpers">'+btn('take','+ Keep current frame')+(pair.length===2?btn('swap','Swap sides')+btn('one','Single view'):'')+
    (pair.length?btn('save',single?'Save print':'Save pair','photoSave'):'')+btn('back','Notebook')+'</div>'+
    '<div class="filmStrip">'+strip+'</div>'+
    '<p role="status" class="printMsg">'+esc(message||(rows.length<2?'Press I on live TV or a tape to keep a frame. Two prints can be compared.':'Click a picture above to pair it with the first. Click a selected picture to see it alone.'))+'</p>'+
    (cards?'<div class="printBoard '+(single?'single':'')+'">'+cards+'</div>':'')+
    '<div class="guidefoot"><span>Write under a print to change the caption.</span><span>'+rows.length+' / '+max+'</span></div>'
 }
 return {reset,keep,handle,render,update}
}
window.Printer237=create
})();
