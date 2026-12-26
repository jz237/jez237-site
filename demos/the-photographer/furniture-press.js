import * as THREE from 'three';

// One plate, including gutters for the mip chain. No downloaded type or art.
export function printShop() {
  const sheet = document.createElement('canvas'), atlas = {};
  const W=2048,H=1024;
  const k=(matchMedia('(pointer:coarse)').matches||innerWidth<=740)?.625:1;
  sheet.width=W*k;sheet.height=H*k;
  const g=sheet.getContext('2d');g.scale(k,k);
  const cream = '#f5e8bf', blue = '#142e39', red = '#972c23', ink = '#241f19';
  const roman = 'bold', script = 'italic bold', block = '900';
  const serif = 'Georgia,"Times New Roman",serif', sans = 'Arial,Helvetica,sans-serif';
  let seed = 46237;
  function r() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rect(c,x,y,w,h) {
    g.fillStyle = c; g.fillRect(x,y,w,h);
  }
  function border(c,x,y,w,h,l = 3) {
    g.lineWidth = l; g.strokeStyle = c; g.strokeRect(x,y,w,h);
  }
  function oval(c,x,y,rx,ry = rx,theta = 0) {
    g.beginPath();
    g.ellipse(x,y,rx,ry,theta,0,2*Math.PI);
    g.fillStyle = c; g.fill();
  }
  function path(c,...points) {
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i],points[i+1]);
    g.closePath();
    g.fillStyle = c; g.fill();
  }
  function type(text,x,y,w,h,c = ink,style = roman) {
    g.save();
    g.translate(x,y);
    g.font = style+' '+h+'px '+(style === block ? sans : serif);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.scale(w / (g.measureText(text).width || 1),1);
    g.fillStyle = c;
    g.fillText(text,0,0);
    g.restore();
  }
  function plate(id,x,y,w,h,base,draw) {
    rect(base,x,y,w,h);
    g.save();
    g.translate(x+5,y+5); g.scale((w-10)/w,(h-10)/h);
    g.beginPath(); g.rect(0,0,w,h); g.clip();
    draw(w,h);
    g.restore();
    atlas[id] = [(x+5.5)/W,(H-y-h+5.5)/H,(w-11)/W,(h-11)/H];
  }
  function fleck(w,h,n,c = '#43231535',length = 3) {
    g.fillStyle = c;
    for (let i=0; i<n; ++i) g.fillRect(r()*w,r()*h,r()*length,r()*1.7+.3);
  }
  plate('dial',0,0,512,512,cream, (w,h) => {
    const enamel = g.createRadialGradient(238,283,65,256,257,255);
    enamel.addColorStop(0,'#fff8e0');
    enamel.addColorStop(.7,'#f1e5c4');
    enamel.addColorStop(.93,'#e4d2ac');
    enamel.addColorStop(1,'#8b7657');
    rect(enamel,0,0,w,h);
    for (const radius of [237,217,149,145]) {
      g.strokeStyle = radius>200 ? ink : '#936e3c';
      g.lineWidth = radius === 237 ? 3 : 1.5;
      g.beginPath(); g.arc(256,256,radius,0,2*Math.PI); g.stroke();
    }
    const digits = 'XII I II III IIII V VI VII VIII IX X XI'.split(' ');
    g.save(); g.translate(256,256);
    for (let i=0; i<60; ++i) {
      if (i%5) rect(ink,-1.7,-236,3.4,18);
      else {
        oval(ink,0,-227,7);
        oval('#b7894b',0,-227,3);
        const s = digits[i/5];
        type(s,0,-178,s === 'I' ? 18 : 23+s.length*12,69,ink);
      }
      g.rotate(Math.PI/30);
    }
    g.restore();
    type('C I V I C',256,167,115,16,'#835830',block);
    type('Standard Time',256,192,162,25,ink,script);
    type('E I G H T   D A Y',256,335,108,13,'#694a2f',block);
    type('•  Nᴏ.  6  •',256,352,65,12,'#765e43');
    type('U. S. A.',256,498,55,11,'#58462e');
    fleck(w,h,1700,'#4c331624',2);
    path('#ffffff2c',-30,258,242,-6,389,-6,-30,346);
    path('#ffffff14',-30,368,409,-6,438,-6,-30,382);
    path('#61482c17',199,500,236,413,247,403,224,445,215,498);
  });

  const papers = ['The Morning Ledger','CITY HERALD'];
  for (let ed = 0; ed < 2; ed++) {
    const accent = ed ? red : blue;
    plate('banner'+ed,512+352*ed,512,352,144,accent, () => {
      border(cream,6,6,340,132,3);
      type('M O R N I N G   •   3 ¢',176,33,198,26,cream,block);
      type(papers[ed],176,89,310,66,cream,ed ? block : roman);
      fleck(352,144,230,'#edc2905c');
    });
    plate('news'+ed,512+352*ed,0,352,512,'#ede4cb',(w,h) => {
      type(papers[ed],176,39,308,58,ink,ed ? block : roman);
      rect(ink,17,68,318,2);
      type('MORNING  EDITION    •    TUESDAY,  JUNE  18,  1946    •    THREE  CENTS',176,78,306,10);
      rect(ink,17,87,318,1);
      type(ed ? 'WRECKERS DUE' : 'LAST CAR AT NINE',176,116,320,47);
      type(ed ? 'Last block on Market to come down Wednesday' :
        'No. 17 to City Hall Makes Its Final Run Today',176,148,310,16,ink,script);
      rect('#afa997',17,161,209,118);
      for (let i=0;i<14;i++) {
        const top=169+r()*40, x=17+i*15;
        rect('#7a7565',x,top,14,263-top);
        for (let j=0;j<4;j++) rect('#575243',x+3,top+j*11+3,4,6);
      }
      rect('#565247',17,239,209,40);
      if (ed) {
        for (const x of [28,91,155]) {
          rect('#d3cbb3',x,213,59,59);
          rect('#5c554b',x+39,193,9,28);
          path(ink,x-5,221,x+30,190,x+63,221);
          for (const dx of [7,38]) {
            rect('#373731',x+dx,228,13,11);
            rect('#373731',x+dx,249,13,17);
          }
        }
      } else {
        path('#33302a',16,165,17,163,211,189,211,191);
        path('#2c2722',39,163,43,163,155,197,151,197);
        path('#2c2722',57,205,164,189,216,199,216,263,159,269,57,249);
        path('#a19c8b',60,228,161,222,212,224,212,252,163,256,60,242);
        for (let i=0;i<8;i++) rect('#c8bfa4',61+12*i,211-i,8,13+i);
        rect('#c8bfa4',167,206,19,15); rect('#c8bfa4',190,206,18,15);
        oval(cream,185,239,6);
        type('17  MARKET',185,201,34,7,cream,block);
      }
      for (let y=162;y<279;y+=3) rect('#fff4dd58',17,y,209,1);
      for (let x=19;x<226;x+=3) rect('#392f2530',x,161,1,118);
      type(ed ? 'The Market Street row as it stands today.' :
        'No. 17 on a trial run, early yesterday.',122,288,201,10,ink,script);
      const column = (x,y,title,length) => {
        type(title,x+48,y,95,17);
        rect(ink,x+29,y+12,38,1);
        for(let i=0;i<length;i++) {
          let j = i%8 ? 0 : 9;
          const stop = i%8 === 7 ? 42 + r()*43 : 97;
          while (j < stop) {
            const l = Math.min(4+r()*17,stop-j);
            rect(i%9 ? '#463e32a0' : ink,x+j,y+19+i*6,l,1.5+r()*1.6);
            j += l+2.3;
          }
        }
      };
      column(236,171,ed?'Markets Rise':'Council Votes',18);
      column(17,315,'City Briefs',27);
      column(127,315,ed?'Early Returns':'Route Changes',27);
      column(236,315,'Ball Club Wins',27);
      for (const x of [120,230]) rect('#584c40',x,303,1,188);
      rect('#49392217',169,1,4,511);
      rect('#ffffff4a',174,1,2,511);
      rect('#48351820',4,256,344,4);
      fleck(w,h,660);
    });
  }
  plate('stop',1216,0,448,264,cream,(w,h) => {
    border(blue,7,7,434,250,7);
    rect(red,18,18,412,57);
    type('C A R    S T O P',224,48,301,49,cream,block);
    rect(blue,18,82,137,163);
    type('17',86,171,113,166,cream,block);
    type('MARKET',292,137,252,95,blue,block);
    rect(red,171,180,239,5);
    type('C I T Y   H A L L',293,217,225,35,blue,block);
    for (const x of [38,410]) {
      oval('#71311f',x,47,8); oval('#d6b78a',x-1,45,5);
      rect('#4c4332',x-5,44,8,2);
      path('#63281852',x-4,52,x+4,52,x+3,82);
    }
    fleck(w,h,460,'#40130046');
    fleck(w,h,240,'#ffe7b865',5);
  });
  plate('schedule',1216,264,224,248,'#ebdbb8',() => {
    border(blue,5,5,214,238,3);
    type('MARKET • 17',112,27,180,32,blue,block);
    type('CITY  HALL    /    A. M.',112,53,178,15,red,block);
    rect(blue,16,66,192,2);
    type('WEEKDAYS',60,81,80,13,blue,block);
    type('SUNDAYS',163,81,80,13,blue,block);
    rect(blue,111,70,1,102);
    for (let i=0;i<4;i++) {
      type(['6:00    6:30','7:00    7:30','8:00    8:30','8:45    9:00'][i],60,101+i*19,80,15);
      type(['6:00    7:00','8:00    9:00','—','—'][i],163,101+i*19,80,15);
    }
    rect(blue,16,177,192,2);
    type('FINAL CAR AT 9',112,201,177,25,red,block);
    type('SERVICE ENDS JUNE 18',112,227,184,15,blue,block);
  });
  plate('fire',1440,264,224,248,'#9f2819',(w,h) => {
    border('#5d2019',5,5,214,238,6);
    border('#cf7149',9,9,206,230,3);
    type('FIRE',114,45,173,72,'#441911',block);
    type('FIRE',112,42,173,72,'#ffe0a6',block);
    rect('#5a2c1b',21,79,182,114);
    rect('#f7dead',24,82,176,106);
    type('OPEN DOOR',112,101,151,30,ink,block);
    type('PULL HOOK',112,132,151,28,red,block);
    type('D O W N   O N C E',112,161,151,17,ink,block);
    type('WAIT FOR APPARATUS',112,180,143,10,ink,block);
    type('2 8 3',112,214,105,38,cream,block);
    fleck(w,h,290,'#4e22163f');
  });
  plate('fireNo',1024,656,192,112,'#f1dfaa',() => {
    border(ink,5,5,182,102);
    type('BOX',96,26,68,25,ink,block);
    type('283',96,71,120,70,red,block);
  });
  plate('standard',1664,416,384,96,'#183233', (w,h) => {
    border('#c9a265',5,5,374,86,4);
    type('STANDARD  TIME',192,52,342,48,'#ffe2a2');
    fleck(w,h,300,'#b1966246');
  });
  for (let i = 0; i < 2; ++i) {
    const main = i ? '#8b251c' : '#0d4170';
    const name = i ? 'Ruby Glen' : 'Sun Mesa';
    plate('label'+i,1664,i*208,384,208,main,(w,h) => {
      border('#eed48b',6,6,372,196,4);
      rect('#f3c669',14,14,356,135);
      oval(cream,251,72,54);
      path('#90aaa4',14,101,120,40,168,83,222,51,273,96,348,34,370,70,370,149,14,149);
      path('#fff5cc',302,72,348,34,370,70,351,59,337,65,335,58);
      path('#617634',14,109,145,123,299,87,370,123,370,149,14,149);
      type(name,205,54,273,80,cream,script);
      type(name,202,50,273,80,main,script);
      for (const [x,y] of [[47,127],[105,132],[71,104]]) {
        oval('#124931',x-26,y-21,29,9,.5);
        oval('#274522',x+18,y-25,23,10,-.8);
        oval('#603518',x,y,31,30);
        oval(i ? '#ba1c16' : '#ee6914',x-2,y-3,29,29);
        oval(i ? '#e03620' : '#fa9a0e',x-5,y-8,24,22);
        oval('#ffefbbbd',x-14,y-17,9,4,-.76);
      }
      type(i?'APPLES':'ORANGES',245,124,197,49,cream,block);
      type(i?'PENNSYLVANIA  •  U. S. No. 1':'CALIFORNIA  •  FANCY GRADE',209,178,287,23,cream,block);
      fleck(w,h,670,'#fff4ce53');
    });
    plate('price'+i,512,768+i*128,352,128,'#ecd9ac',() => {
      border(red,6,6,340,116);
      type(i?'APPLES':'ORANGES',94,43,140,36,blue,block);
      type(i?'PER LB.':'PER DOZ.',94,89,124,27,blue,script);
      type(i?'12¢':'35¢',249,76,159,117,red,script);
    });
  }
  plate('cash',864,768,352,128,cream,() => {
    border(red,6,6,340,116);
    type('3¢',73,73,96,109,red,block);
    type('PAY HERE',225,48,191,48,ink,block);
    type('PLEASE  •  EXACT  CHANGE',225,91,179,17,ink,block);
  });
  plate('stamp',864,896,352,128,'#dfba86',() => {
    type('P A C K E D   B Y',176,23,191,24);
    type('CENTRAL  CO-OP.',176,67,306,56);
    type('U. S.   •   Nᴏ. 1   •   LOT 116',176,106,263,23);
    fleck(352,128,930,'#cfab7c72',11);
  });
  plate('bin',512,656,256,112,blue,() => {
    border(cream,5,5,246,102,4);
    type('WASTE',128,42,190,58,cream,block);
    type('KEEP  OUR  CITY  CLEAN',128,84,204,19,cream,block);
  });
  plate('asset',768,656,256,112,'#bd965a',() => {
    border(ink,7,7,242,98);
    type('CITY  LIGHT  DEPT.',128,27,180,20);
    type('HIGH VOLTAGE',128,61,176,38,ink,block);
    type('SERIES   B    •    1932',128,89,183,15);
    for (const x of [19,237]) oval('#544028',x,57,6);
  });
  plate('hatch',1216,512,320,512,'#213032',(w,h) => {
    border('#060c10',11,11,298,490,19);
    border('#536261',17,17,286,478,9);
    for(let i=0;i<6;i++) {
      rect('#101719',60,274+28*i,200,18);
      rect('#66716d',64,271+28*i,192,5);
    }
    for (const x of [42,278]) for (const y of [42,470]) {
      oval('#1a1413',x,y,20); oval('#847362',x-1,y-4,14);
      rect('#33261b',x-12,y-6,25,5);
      path('#ab552558',x-6,y+8,x+7,y+10,x-3,y+r()*123+26);
    }
    type('LIGHTING',160,163,196,43,'#0e1618',block);
    type('LIGHTING',160,160,196,43,'#606461',block);
    fleck(w,h,1800,'#b4a28746',4);
  });
  function iron(w,h) {
    for (let i=0;i<110;i++) {
      const x=r()*w, y=r()*h;
      rect('#38312927',x,y,1+r()*7,3+r()*42);
      path('#69371b3b',x,y,x+9*r(),y-5,x+4,y+32*r());
    }
    for(let i=0;i<115;i++) {
      const x=r()*w, y=r()*h;
      rect('#35150cbb',x,y,r()*11,3);
      rect('#eab980a6',x,y+3,7*r(),1+r());
    }
    fleck(w,h,1500,'#4f382735');
    fleck(w,h,840,'#fffffca2',4);
  }
  plate('iron',0,512,512,256,'#edecea',iron);
  plate('tin',1536,512,512,256,'#dadbda',(w,h) => {
    for (let i=0;i<32;i++) {
      rect('#928d82',16*i,0,4,h);
      rect('#f7fafa',16*i+5,0,3,h);
    }
    iron(w,h);
  });
  plate('worn',1536,768,512,256,'#e9e6dc',(w,h) => {
    iron(w,h);
    for(let j=0;j<155;j++) {
      const x=r()*w, y=r()**3*h;
      oval('#5d332796',x,y,r()*9,r()*5);
      rect('#ffedbdac',x-3,y-3,7,2);
    }
  });
  plate('wood',0,768,512,128,'#f7e8ce',(w,h) => {
    for(let i=0;i<240;i++) {
      const x=r()*w-150, y=r()*h;
      path(i%4 ? '#56311331':'#fff7df89', x,y,x+240*r(),y+3*r(),x+21,y+2*r());
    }
    oval('#7c481960',413,59,45,9,.06);
    oval('#64341398',418,60,28,6,.06);
    fleck(w,h,360,'#5436212c',8);
  });
  plate('edge',0,896,384,128,'#e4d9c4',(w,h) => {
    for(let i=0;i<62;i++) rect('#483c2d77',0,r()*h,w,1.25*r());
    fleck(w,h,430,'#261d1344',17);
  });
  plate('plain',384,896,128,128,'#fff',() => {});
  atlas.map = new THREE.CanvasTexture(sheet);
  atlas.map.colorSpace = THREE.SRGBColorSpace;
  atlas.map.anisotropy = 4;
  return atlas;
}
