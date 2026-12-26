// Index in the contact sheet, then the horizontal and vertical subject
// to favour through a narrow opening. Never stretch a room to fit a sash.
const tenants={
 camera:{2:[0,.156,.55],3:[0,.667,.52],8:[8,.54,.5]},
 diner:{1:[1,.503,.645]},
 hotel:{21:[4,.53,.60],32:[15,.5,.5],38:[2,.31,.667],42:[4,.125,.62]},
 books:{2:[5,.52,.55],6:[8,.68,.54],9:[5,.226,.5]},
 cleaners:{3:[9,.51,.47],6:[3,.493,.55]},
 cinema:{4:[6,.338,.56],6:[6,.82,.61]},
 jeweler:{4:[7,.503,.5]},
 market:{4:[1,.81,.55],7:[8,.515,.53]},
 flowers:{6:[9,.43,.52],9:[2,.85,.54]},
 post:{1:[15,.52,.47],3:[10,.234,.585],4:[10,.781,.571]},
 depot:{3:[11,.75,.48],5:[11,.346,.56]},
 drugstore:{6:[12,.21,.47],8:[12,.528,.57],10:[12,.835,.5]},
 bakery:{3:[13,.776,.53],4:[13,.292,.574]},
 bank:{5:[14,.826,.637],10:[14,.37,.608]}
};

export const plateAt=(name,index)=>tenants[name][index][0];

export function tile(id,s=4,t=4,m=.018){
 return [(id%s+m)/s,1-(1+Math.floor(id/s)-m)/t,(1-2*m)/s,(1-2*m)/t]
}

// A real, shallow room, wider than its opening. The mouldings shade
// themselves; behind them the ceiling and side walls are deliberately dim.
const half=Math.PI/2;
function walls(b,x,y,z,w,h,d,c,top){
 for(const s of [-1,1])b.plane(x+s*w*.5,y,z,d,h,c,null,[0,-s*half,0]);
 b.plane(x,y+h*.5,z,w,d,top,null,[half,0,0]);
 b.plane(x,y-h*.5,z,w,d,c,null,[-half,0,0])
}
function frame(id,width,height,u,v){
 const [x,y,w,h]=tile(id);
 const tall=width/(height*1.25);
 const du=Math.min(1,tall),dv=Math.min(1,1/tall);
 const clip=(a,f)=>Math.max(0,Math.min(1-f,a-f*.5));
 const left=clip(u,du),low=clip(1-v,dv);
 return [x+left*w,y+low*h,w*du,h*dv]
}
const paint=[0x9e7959,0x81514b,0x49584a,0x6d6852,0x786d6d,0x475358];
const lace=[0xffefcb,0xe7dbc6,0xbfc8cb,0xe5d5b3,0xcac0af,0xfffafa];
function sample(a,r){return a[Math.floor(r()*a.length)]}

export function room({name,i,x,y,w,h,b,roll:r,stock}){
 const tenant=tenants[name][i];
 const lit=!!tenant;
 const kind=lit?3:r()<.32?0:r()<.52?1:2;
 const municipal=name==='post'||name==='bank'||name==='depot';
 const cloth=sample(lace,r);
 // The last row is seen from far below, so put the set dressing
 // close to its glass. Keep headroom under the floor above it.
 const depth=lit?Math.max(.526,Math.min(1.218,5.86/(y+h*.5-1.615))):.468+r()*.159;
 const reveal=lit?.176:.131;
 const coat=sample(paint,r);
 const H=y+h/2;
 walls(b,x,H,.019-reveal*.5,w+.001,h+.001,.063+reveal,0x8d7967,0x675642);
 const head=lit?(name==='diner'?.7:.914):.126;
 const border=lit?(municipal?.256:name==='hotel'?.221:.356):0;
 const W=w+border*2,A=h+head+.072,C=H+(head-.072)*.5;
 const sill=-reveal;
 let spout;
 walls(b,x,C,(sill-depth)*.5,W,A,depth+sill+.028,coat,lit?0x8f7965:0x4d433c);
 if(lit){
  const [id,u,v]=tenant;
  const daylight=id===2?0xb6b8c1:id===6?0xefddd1:0xfff1e0;
  const lift=Math.min(.545,depth*(y-1.63)/12.45+Math.max(0,v-.45)*.446);
  const apron=lift+.072;
  const tall=A-apron;
  const film=frame(id,W,tall,u,v);
  b.plane(x,y+lift+tall/2,-depth,W+.004,tall+.008,daylight,stock.homes,null,film);
  if(name==='diner'){
   const [a,d,du,dv]=tile(id);
   const left=(a+du*.363-film[0])/film[2];
   const bottom=(d+dv*.165-film[1])/film[3];
   spout=[x+(left-.5)*(W+.004),y+lift+bottom*(tall+.008)-.004,-depth+.015]
  }
  b.plane(x,y+lift-apron/2,-depth+.002,W+.004,apron+.003,0x4e3b29);
  b.plane(x,y+lift-.031,-depth+.003,W,.066,0x97654a);
  // Rail for the curtains, and the shade line under each ceiling.
  if(!municipal)b.box(x,y+h-.05,-.211,w+.066,.032,.028,0x60411d);
  b.plane(x,C+A*.5-.063,-depth+.011,W,.125,coat)
 }else{
  b.plane(x,C,-depth,W+.006,A+.004,sample([0x353634,0x373028,0x593e35,0x232021],r))
 }
 const slide=lit?(municipal?.018:.19+r()*.284):r()<.21?.09+.187*r():0;
 return {lit,kind,cloth,slide,municipal,spout,id:tenant?.[0]}
}

export function painted({b,name,i,x,y,w,h,stock},plan){
 if(name==='hotel'&&i===40)b.plane(x,y+h*.745,-.05,w*.944,h*.365,0xf9ddbd,stock.drape,null,tile(11,4,3));
 if(name==='jeweler'&&i===4)b.plane(x,y+h*.722,-.052,w*.92,h*.328,0xfff9e0,stock.drape,null,tile(10,4,3));
}
