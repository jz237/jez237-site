// World-space centers of the camera case, blue dress, paired rings, mail & fares.
export const displays=[
 {x:-11.26,z:-5.95,y:2.04},{x:11.2,z:-21.25,y:2.3},
 {x:-11,z:-35.36,y:2.04},{x:11.49,z:-60.77,y:1.94},
 {x:-11.05,z:-74.15,y:1.88}
];
// A ring projected through a passenger compartment reads as a clue on a car.
// Clip the sight line against the real rolling-stock boxes before drawing it.
export function masked(objects,eye,dest){
 const dx=dest.x-eye.x,dz=dest.z-eye.z;
 for(const car of objects){
  if(!car.visible)continue;
  const {width:w,length:l}=car.userData,x=car.position.x-eye.x,z=car.position.z-eye.z;
  const minx=x-w*.5-.09,maxx=x+w*.5+.09,minz=z-l*.5-.1,maxz=z+l*.5+.1;
  const u=dx||.000001,v=dz||.000001;
  const entry=Math.max(0,(u>0?minx:maxx)/u,(v>0?minz:maxz)/v);
  const exit=Math.min(1,(u>0?maxx:minx)/u,(v>0?maxz:minz)/v);
  if(exit>entry&&eye.y+(dest.y-eye.y)*exit<(l>7?3.64:1.738))return true;
 }
 return false
}
