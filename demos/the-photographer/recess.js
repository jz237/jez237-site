// Depth, waist-high woodwork, panel, upper plaster, striping.
// All dimensions are measured in the local frame of the shop front.
const rooms={
 0:[1.855,0x302718,0x472520,0x453628,0xa08543],
 1:[1.747,0x44311f,0x6a432c,0x685442,0xb8925d],
 2:[1.34,0x39231c,0x672e22,0x655646,0xd2a554],
 3:[1.32,0x382720,0x735132,0x96896e,0xbb9045],
 4:[1.14,0x322418,0x57331e,0x696652,0xb79b5f],
 9:[1.664,0x472614,0x50321d,0x4d3e35,0xbf8a49],
 10:[1.52,0x45281a,0x6a4026,0x807359,0xd5ae62],
 11:[1.83,0x671817,0x95231f,0x8d8071,0xc7c2b6],
 13:[1.65,0x463429,0x604834,0xa09586,0xcda355]
};
export const roomDepth=i=>rooms[i]?.[0]||0;
export function inside(b,i,x,y,w,h,display,rect){
 const [d,base,wood,wash,metal]=rooms[i],a=w*.5+.11;
 const crown=y+h*.5+.25,floor=.05;
 const ledge=i===11?1.19:1.12;
 // Tall enough to see both lamp and counter. The photograph starts near
 // the floor; the actual aperture above the sill masks most of it.
 const bh=i===11?3.25:Math.max(crown+.09,2*a*.8);
 const bw=Math.max(bh*1.25,2*a),cy=bh*.5+(i===11?-.087:0);
 b.plane(x,cy,-d+.024,bw,bh,0xfaf7ef,display,null,rect);
 b.box(x,crown+.02,-d*.5,2*a,.072,d+.02,0x322622);
 b.box(x,floor-.033,-d*.5,2*a,.064,d+.02,0x3f2d24);
 const bottom=y-h*.5;
 b.box(x,bottom-.036,-.017,w+.04,.071,.33,wood);
 b.box(x,y+h*.5+.065,-.017,w+.04,.14,.33,base);
 for(const dir of [-1,1]){
  const fx=x+dir*a,u=t=>fx-dir*t,half=d*.5;
  b.box(fx,crown*.5,-half,.055,crown,d+.03,wash);
  b.box(u(.036),ledge*.5,-half,.024,ledge,d+.03,base);
  b.box(x+dir*(a-.048),y,-.064,.155,h+.06,.14,wood);
  for(let n=0;n<4;n++){
   const z=-(n+.5)*d/4;
   b.box(u(.05),ledge*.5,z,.025,ledge-.125,d/4-.054,wood);
   b.box(u(.067),ledge*.5,z,.012,ledge-.162,d/4-.088,base);
   b.box(u(.072),ledge*.5,z,.012,ledge-.185,d/4-.112,wood);
   b.box(u(.036),ledge+.11+(crown-ledge-.34)*.5,z,.04,crown-ledge-.34,.032,base);
  }
  for(const [yo,color,t] of [[ledge-.011,metal,.012],[ledge+.04,wood,.081],
    [ledge+.084,base,.021],[crown-.27,base,.105],[crown-.213,metal,.014],
    [crown-.153,wood,.108],[crown-.046,base,.099]]){
   b.box(u(.054),yo,-half,.109,t,d+.02,color);
  }
 }
}
