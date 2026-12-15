/* The Post is printed on demand, from the pictures in the viewer's copy. */
(() => {
'use strict';
const editions={
 home:{
   date:'SUNDAY, SEPTEMBER 20, 1987',slug:'CITY FINAL',number:263,price:50,
   headline:'All 18 families answer the call',
   sub:'An amateur videotape brings the south landing back on the books',
   source:'alder',caption:'Down on Alder Street  /  A porch light for each passenger on the last bus home.',
   crop:.58,credit:'OUTSIDE WITNESS  /  VIA CABLE',
   left:'Somebody in the last row at the Lyric started the applause. At midnight the house lights came up and the screen filled with a picture of the street outside. A man in a bathrobe was bringing in his cat.',
   right:'“My house was in the picture,” said projectionist Frank Bunce, who ran the tape for a second time by request. His wife met him at the foot of the aisle with an umbrella and the key to their front door.',
   section:'PEOPLE',side:'A breakfast shift for the night operator',
   column:'Ruth Bell took her first day off in eleven years. At six this morning she was seen at the counter of the Liberty Diner, letting a telephone ring.',
   quote:'“It’ll be for somebody else.”',
   item:'THANK YOU',classified:'To the person who sent the picture. We saved the end piece of the pie for you. It’s in the tin on the step. — D. Vale',
   weather:'CLEARING  •  68°',next:'School pictures',page:'C4',ticker:'18 papers restored to Route 6'
 },
 silence:{
   date:'SUNDAY, SEPTEMBER 20, 1987',slug:'CITY FINAL',number:263,price:50,
   headline:'River walk to open in spring',
   sub:'Council gives its approval to a footpath below the south landing',
   source:'bridge',caption:'Room to walk  /  The route will follow this bank as far as the Lyric theater.',
   crop:.39,credit:'FILE PHOTO  /  SEPTEMBER 1957',
   left:'For the first time, people on foot will be able to walk the half mile between the bridge and the Lyric without going up the hill. Council accepted a bid for the river walk on Friday.',
   right:'The contractor has asked the town for instructions on what to do with eighteen sets of stone steps. A surveyor at the site described them as “in excellent condition and facing the wrong way.”',
   section:'CORRECTIONS',side:'A name on our birthday list',
   column:'In yesterday’s edition we wished a happy birthday to a Mrs. Vale. We have been unable to establish where this information came from.',
   quote:'We regret the error.',
   item:'FOUND',classified:'One brass key. If you can describe the door, please call at the front desk of Channel 2 after the late news. Ask for Mara.',
   weather:'FAIR  •  68°',next:'Weekend hiking',page:'C4',ticker:'Carriers may skip Route 6'
 },
 loop:{
   date:'SATURDAY, SEPTEMBER 19, 1987',slug:'LATE EXTRA',number:262,price:25,
   headline:'Presses roll for a second time',
   sub:'Saturday carriers report finding a paper on every doorstep',
   source:'table',caption:'One more for supper  /  The table at the Vale home, photographed at half past eleven.',
   crop:.55,credit:'ALMA MOSS  /  COURTESY OF VEIL',
   left:'The Post is asking customers to accept delivery of a second Saturday paper. Both copies are good for the grocery coupons on page B6. Only the later copy carries this notice.',
   right:'Twelve-year-old route captain Helen Kerr says she can finish her round in half an hour if she cuts through the alley. On her first trip a boy came running out to tell her she had forgotten him.',
   section:'AT THE LYRIC',side:'One admission, two shows',
   column:'The late feature will begin at 11:30 tonight. Those staying for the early show should keep their ticket stubs. The early show begins at 11:30.',
   quote:'Please leave the aisle clear.',
   item:'INVITATION',classified:'For our guest at the far end of the table. Move the salt if it’s in your way. We’ll leave the set on for you. — D. Vale',
   weather:'RAIN AGAIN  •  61°',next:'Tonight on TV',page:'C4',ticker:'Route 6  /  Deliver by 11:30 P.M.'
 }
};
const serif='Georgia, "Times New Roman", serif',times='"Times New Roman", serif',sans='Arial, sans-serif';
const tone='#24241f',spot='#982f26',mute='#534f41';
function print(key,images){
 const e=editions[key];
 const W=1040,H=760,scale=2;
 const paper=document.createElement('canvas');paper.width=W*scale;paper.height=H*scale;
 const c=paper.getContext('2d',{willReadFrequently:true});c.scale(scale,scale);
 const box=(x,y,w,h,color=tone)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const rule=(y,h=1,color=tone)=>box(28,y,W-56,h,color);
 function txt(s,x,y,font,align='left',cap=W,ink=tone){
    c.font=font;c.fillStyle=ink;c.textAlign=align;c.fillText(s,x,y,cap)
 }
 function block(s,x,y,w,limit=7,sz=18.75,lead=21.3,face=times,bold=''){
   let lines=[];
   for(;;){
     c.font=bold+sz+'px '+face;lines=[];let tmp='';
     for(const word of s.split(' ')){
       const test=tmp?tmp+' '+word:word;
       if(tmp&&c.measureText(test).width>w){lines.push(tmp);tmp=word}
       else tmp=test
     }
     lines.push(tmp);
     if(lines.length<=limit||sz<13)break;
     sz-=.25
   }
   c.fillStyle=tone;c.textAlign='left';
   for(const ln of lines){c.fillText(ln,x,y,w);y+=lead}
   return y
 }
 function photo(img,x,y,w,h){
   if(!img)return;
   const iw=img.naturalWidth,ih=img.naturalHeight;
   const fit=Math.max(w/iw,h/ih);
   c.drawImage(img,(iw-w/fit)*.5,(ih-h/fit)*e.crop,w/fit,h/fit,x,y,w,h);
   const a=c.getImageData(x*scale,y*scale,w*scale,h*scale),p=a.data;
   const trig=Array.from({length:a.width+a.height},(_,i)=>Math.sin(i*1.41));
   for(let j=0,i=0;j<a.height;j++)for(let k=0;k<a.width;k++,i+=4){
     const t=(p[i]*.27+p[i+1]*.62+p[i+2]*.11)/255;
     const l=Math.min(1,Math.max(0,(Math.pow(t,.68)-.075)*1.09));
     const d=(trig[k+j]+trig[k-j+a.height])*.22;
     const v=29+197*(l+d*(.21+2*l*(1-l)));
     p[i]=v+3;p[i+1]=v+1;p[i+2]=v*.949
   }
   c.putImageData(a,x*scale,y*scale)
 }
 function bridge(x,y){
   c.save();c.translate(x,y);c.beginPath();c.arc(0,0,35,0,Math.PI*2);c.clip();
   box(-37,-37,74,74,tone);
   c.beginPath();c.arc(0,-1,31,0,Math.PI*2);c.fillStyle='#e6e2d1';c.fill();
   c.beginPath();c.arc(3,-5,14,0,Math.PI*2);c.fillStyle=spot;c.fill();
   for(let j=0;j<5;j++)box(-36,12+j*4.5,72,2);
   box(-38,6,76,4);box(-21,-13,3,32);box(18,-13,3,32);
   c.beginPath();c.strokeStyle=tone;c.lineWidth=2.2;
   c.moveTo(-38,3);c.lineTo(-20,-13);c.quadraticCurveTo(0,13,20,-13);c.lineTo(38,3);c.stroke();
   for(let i=-15;i<19;i+=5)box(i,-Math.pow(i/20,2)*13,1.4,7+Math.pow(i/20,2)*13);
   c.restore()
 }
 box(0,0,W,H,'#eee9da');
 box(0,0,W,9,'#ded8c5');
 rule(21,2.7);rule(26);
 txt('INSIDE',30,50,'bold 14px '+sans,'left',150,spot);
 txt(e.next,30,77,'italic bold 21px '+times,'left',138);
 txt('Section '+e.page[0]+'   •   Page '+e.page[1],30,98,'14px '+sans);
 box(184,37,1,65,mute);
 bridge(244,70);
 txt('The Bellwether Post',562,94,'bold 65px '+serif,'center',540);
 box(862,37,1,65,mute);
 txt(e.slug,939,52,'900 16px '+sans,'center',135,spot);
 txt(e.price+'¢',937,95,'bold 44px '+times,'center');
 rule(109,1.6);rule(135,1.4);
 txt('VOL. 103, NO. '+e.number,30,127,'bold 13px '+sans);
 txt('BELLWETHER, PA.     •     '+e.date,520,128,'bold 15px '+times,'center');
 txt(e.weather,1010,127,'bold 13px '+sans,'right');
 txt(e.headline,516,202,'bold 74px '+times,'center',979);
 txt(e.sub,520,234,'italic 27px '+serif,'center',948);
 rule(248,2.4);
 photo(images[e.source]||images.alder,29,261,657,249);
 txt(e.credit,675,501,'bold 10.4px '+sans,'right',250,'#faf9ed');
 txt(e.caption,29,531,'bold 15px '+times,'left',658);
 box(29,541,657,1.2);
 txt('By PHYLLIS GREER',30,560,'bold 14px '+sans,'left',242,spot);
 txt('Post staff writer',180,560,'italic 15px '+times);
 block(e.left,29,584,317,7);
 block(e.right,366,584,320,7);
 box(355,570,.8,145,'#999587');
 box(699,261,1,454,mute);
 const x=714,w=296;
 box(x,261,w,23,tone);
 txt(e.section,x+10,278,'900 15px '+sans,'left',274,'#f1ebda');
 const ty=block(e.side,x,314,w,2,30,30,times,'bold ');
 const by=block(e.column,x,ty-2,w,6,18.75,20.9);
 block(e.quote,x,by+5,w,2,19.3,21,times,'italic ');
 box(x,546,w,4,spot);box(x,552,w,1,spot);
 txt('PERSONALS',x+1,575,'900 17px '+sans,'left',156,spot);
 txt('Classified   /   B6',1011,575,'italic 16px '+times,'right');
 box(x,583,w,1.3);box(x,587,w,1);
 txt(e.item,x,607,'bold 14px '+sans);
 block(e.classified,x,629,w,5,18.2,20.5);
 rule(726,2);
 txt('THE BELLWETHER POST     •     INDEPENDENT SINCE 1885',29,745,'bold 11.5px '+sans,'left',493);
 txt(e.ticker,1010,745,'bold 13px "Courier New", monospace','right',448,spot);
 // In the bound file the newsprint has a shallow fold and a little tooth.
 let seed=8719;
 const a=c.getImageData(0,0,paper.width,paper.height),p=a.data;
 for(let i=0,row=0;row<paper.height;row++){
    let d=Math.abs(row-805);
    let f=(d<17?-8*(1-d/17):0)+(row===805?16:0);
    for(let k=0;k<paper.width;k++,i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const z=(seed>>>28)-7+f;
      p[i]+=z;p[i+1]+=z;p[i+2]+=z
    }
 }
 c.putImageData(a,0,0);
 return paper
}
function save(page,key){
 page.toBlob(blob=>{
   if(!blob)return;
   const a=document.createElement('a');a.download='The Bellwether Post - '+({home:'01',silence:'02',loop:'03'})[key]+'.png';
   a.href=URL.createObjectURL(blob);
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 },'image/png')
}
function text(k){
 const e=editions[k];return [e.date,e.headline,e.sub,e.caption,'By Phyllis Greer, Post staff writer',e.left,e.right,e.section,e.side,e.column,e.quote,e.item,e.classified,e.ticker]
}
window.Post237={editions,print,text,save}
})();
