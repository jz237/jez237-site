import {surface} from './grain.js';

// Long-shot copies of the inked dials and little paper labels. Keep every
// original at the ready, but don't send three shop interiors at once to
// a small display. Distances include the width of each window.
const stations={
 optics:[-11.41,-5.92,5.32,.285],
 watch:[-11.20,-35.36,5.64,.296],
 diner:[11.78,-8.74,7.92,.414],
 car:[0,0,3.6,.36]
};
const marks=[];
export function proof(sheet,station){
 const [x,z,r,k]=stations[station],master=sheet.image;
 const g=surface(Math.ceil(master.width*k),Math.ceil(master.height*k));
 g.imageSmoothingQuality='high';
 g.drawImage(master,0,0,g.canvas.width,g.canvas.height);
 const low=sheet.image=g.canvas;
 marks.push({x,z,r,vehicle:station==='car',sheet,master,low,high:false});
 return sheet
}

export function fitLabels(camera,wheelDist){
 const {x,z}=camera.position;
 const gain=Math.min(6.8,Math.max(.84,.619/Math.tan(camera.fov*Math.PI/360)));
 let first=null,old=null;
 for(const mark of marks){
  const range=mark.vehicle?wheelDist:Math.hypot(x-mark.x,z-mark.z);
  if(mark.high){
   if(range>mark.r*gain+1.18)old=mark
  }else if(range<mark.r*gain)first=mark
 }
 // Hysteresis keeps a step backwards from deallocating the original.
 // Switch no more than one print between two paints.
 const next=first||old;
 if(!next)return;
 const t=next.sheet;
 t.dispose();next.high=!next.high;
 t.image=next.high?next.master:next.low;
 t.needsUpdate=true
}
