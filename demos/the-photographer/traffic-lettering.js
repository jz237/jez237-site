import * as THREE from 'three';

// Sign painter's sheet. Type is composed with measured advances so the
// lettering fits even on phones with different installed system faces.
export function paintSheet(fleet) {
  const canvas=document.createElement('canvas');
  const k=(matchMedia('(pointer:coarse)').matches||innerWidth<=740)?.625:1;
  canvas.width=2048*k; canvas.height=1024*k;
  const ctx=canvas.getContext('2d'), art={};ctx.scale(k,k);
  const ivory='#f8e7bd', ink='#231f1a', gold='#e1b460', rust='#7c241b';
  function tile(name,x,y,w,h,paint) {
    art[name]=[x/2048,1-(y+h)/1024,(x+w)/2048,1-y/1024];
    ctx.save();
    ctx.translate(x,y);
    ctx.beginPath();
    ctx.rect(0,0,w,h);
    ctx.clip();
    paint(w,h);
    ctx.restore();
  }
  function rect(color,x,y,w,h) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function type(s,x,y,w,h,color=ivory,style='900 100px Arial, sans-serif',track=5) {
    ctx.save();
    ctx.font=style;
    ctx.fillStyle=color;
    ctx.textBaseline='alphabetic';
    const glyphs=Array.from(s), widths=glyphs.map(a=>ctx.measureText(a).width);
    const total=widths.reduce((a,b)=>a+b,0)+track*(glyphs.length-1);
    ctx.translate(x-w/2,y+h/2);
    ctx.scale(w/total,h/(ctx.measureText('H').actualBoundingBoxAscent || 72));
    glyphs.forEach((letter,i)=>{
      ctx.fillText(letter,0,0);
      ctx.translate(widths[i]+track,0);
    });
    ctx.restore();
  }
  const serif='bold 100px Georgia, serif';
  rect('#fff',0,0,64,64);
  tile('route',76,6,992,166,()=>{
    rect('#161914',0,0,992,166);
    rect('#393c30',8,6,976,154);
    rect('#171b18',12,10,968,146);
    rect(ivory,20,14,178,138);
    type('17',107,82,144,114,ink,undefined,-6);
    type('MARKET',590,83,690,110,ivory,undefined,10);
    for(let y=5;y<165;y+=5) rect('#261e1916',0,y,992,2);
  });
  tile('taxi',1086,8,244,116,(w,h)=>{
    rect('#ffe6ab',0,0,w,h);
    type('TAXI',w/2,h/2,212,79,ink);
  });
  tile('checks',1352,8,672,96,()=>{
    for(let i=0;i<14;i++) rect(ink,i*48,48*(i%2),48,48);
  });
  tile('side',8,186,1424,104,()=>{
    for(const k of [5,0]) type('PHILADELPHIA  TRANSPORTATION  CO.',712+k,52+k,1390,67,
      k?'#591c13':ivory,serif,8);
  });
  function circle(x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  tile('seal',1450,184,190,190,()=>{
    circle(95,95,93,gold);
    circle(95,95,87,rust);
    circle(95,95,72,gold);
    circle(95,95,67,'#293238');
    for(const y of [50,57,133,140]) rect(ivory,64,y,62,3);
    type('PTC',95,95,126,52,ivory,serif);
  });
  tile('no',1662,184,342,128,()=>{
    type('No. 17',173,70,304,95,'#4e1713',serif);
    type('No. 17',169,65,304,95,ivory,serif);
  });
  fleet.forEach((spec,i)=>tile(spec[5],8+360*(i%4),308+158*Math.floor(i/4),346,142,(w,h)=>{
    rect('#121b2a',0,0,w,h);
    rect('#e2af40',4,4,w-8,h-8);
    rect('#132743',8,8,w-16,h-16);
    type(spec[5],173,54,294,73,'#f0b84e',undefined,3);
    type('PENNA  •  46',173,115,191,23,'#e8b03e',undefined,10);
    for(const x of [42,304]){
      circle(x,114,9,'#09151c');
      circle(x,113,5,'#aaa181');
    }
  }));
  tile('stops',1654,322,369,60,(w,h)=>{
    rect('#eeb551',0,0,w,h);rect('#39261e',3,3,w-6,h-6);
    rect('#eeb551',6,6,w-12,h-12);
    type('FREQUENT STOPS',184,30,322,32,ink,undefined,4);
    for(const x of [14,355])circle(x,30,3,'#5d4334');
  });
  tile('cab',1490,394,532,254,(w,h)=>{
    rect(ink,48,20,436,4);
    rect(ink,88,29,356,2);
    type('PHILA.',w/2,58,210,31,ink,serif,13);
    type('CITY CAB',w/2,128,517,80,ink);
    type('METERED  •  205',w/2,201,356,29,ink,undefined,10);
    rect(ink,92,230,348,5);
  });
  tile('delivery',10,648,1130,358,(w,h)=>{
    for(const s of [-1,1]){
      ctx.save();
      ctx.translate(w/2+405*s,288);
      ctx.scale(s,1);
      for(let j=0;j<3;j++) rect(gold,-108+j*33,j*11,224-j*11,6);
      ctx.restore();
    }
    for(const s of [-1,1]){
      ctx.save();
      ctx.translate(w/2+s*350,60);
      ctx.scale(s,1);
      ctx.rotate(-.14);
      rect(gold,-38,0,160,3);
      for(let i=0;i<6;i++) for(const d of [-1,1]){
        ctx.fillStyle=ivory;
        ctx.beginPath();
        ctx.ellipse(22*i,d*11,20,7,.55*d,0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
    type('ESTABLISHED 1892',w/2,49,514,34,gold,serif,13);
    const script='italic bold 100px Georgia, serif';
    for(const k of [11,6,0]){
      type('HARTLEY’S',w/2+k,169+k,1095,135,
        k===11?'#0d302f':k?'#b37437':ivory,script,1);
    }
    type('FINE  BAKERS',w/2,297,550,47,ivory,undefined,12);
  });
  for(const [key,y,word] of [['pay',684,'PAY  AS  YOU  ENTER'],['exit',778,'EXIT  ONLY']]){
    tile(key,1784,y,250,80,(w,h)=>{
      rect(rust,0,0,w,h);
      type(word,w*.5,h*.5,w-15,37,ivory);
    });
  }
  tile('crest',1784,875,250,128,()=>{
    rect('#142739',0,0,250,128);
    type('SIX',125,64,171,72,ivory,serif,16);
    for(const y of [9,114]) rect(gold,10,y,230,5);
  });
  // The reader now holds a full folded broadsheet, not a decal.
  // Use the old tile as a mould for raised and recessed sidewall type.
  tile('cord',1495,680,264,334,()=>{
    rect('#444',0,0,264,334);
    for(const [i,label] of ['KEYSTONE','SAFETY  SIX','6.00 – 16','4 PLY  •  CORD'].entries()){
      const y=42+i*83,w=i===2?163:i===3?218:221;
      for(const [dy,col] of [[3,'#161616'],[-2,'#eee'],[0,'#707070']])
        type(label,132,y+dy,w,i===3?32:38,col,i<2?undefined:serif,6);
    }
  });
  tile('lamp',1168,673,302,302,()=>{
    const lens=ctx.createRadialGradient(128,100,7,151,151,148);
    lens.addColorStop(0,'#fffdee');
    lens.addColorStop(.45,'#ecdab3');
    lens.addColorStop(.7,'#baad91');
    lens.addColorStop(.89,'#ffe9bc');
    lens.addColorStop(1,'#5c584c');
    circle(151,151,149,lens);
    ctx.clip();
    for(let i=0;i<302;i+=11){
      rect('#fffbe78f',i,0,3,302);
      rect('#362a1951',i+4,0,2,302);
      rect('#3c31261c',0,i,302,1);
    }
    circle(151,151,42,'#fff8db71');
    circle(151,151,21,'#fffde4ad');
  });
  // The perforated strip above the route lettering is the cabin art.
  tile('meter',1084,132,244,45,(w,h)=>{
    rect(ink,0,0,w,h);rect('#9a291d',3,3,85,h-6);
    type('FARE',45,22,71,18);
    for(let i=0;i<3;i++){
      rect('#382f29',94+i*43,3,38,39);
      type('025'[i],113+i*43,22,28,29,ivory,serif)
    }
    type('¢',229,22,18,20,gold,serif)
  });
  tile('tuning',1349,112,290,64,(w,h)=>{
    rect('#271f16',0,0,w,h);rect('#cda969',5,5,w-10,h-10);
    rect('#735532',12,10,w-24,44);rect('#e0c283',14,12,w-28,40);
    for(let n=0;n<=35;n++)rect(ink,20+n*7,34,2,n%5?7:13);
    type('55  60  70  80  100  120  140  160',145,23,242,13,ink,undefined,9);
    rect(rust,103,9,4,47)
  });
  tile('dash',1650,112,374,64,(w,h)=>{
    rect('#181612',0,0,w,h);
    for(let n=0;n<=50;n++)rect(gold,13+n*6.91,25,1.6,n%5?6:11);
    for(let n=0;n<=10;n++)type(String(n*10),14+n*34.45,13,
      n===0?9:n===10?26:19,13,ivory,serif,1);
    rect('#ece4bf',129,39,115,21);
    type('032761',185,49,99,16,ink,serif,19);
    type('MILES',80,49,61,9,gold);type('PER HOUR',296,49,70,9,gold)
  });
  const sheet=new THREE.CanvasTexture(canvas);
  sheet.colorSpace=THREE.SRGBColorSpace;
  sheet.anisotropy=4;
  sheet.name='Enamel, type and pressed glass';
  return {sheet,art};
}
