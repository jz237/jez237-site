// Full-size cuts from the original sheets, including each cell's bleed.
// Top-left source pixels; UVs on the stamped objects start at bottom left.
export const pieces=[
 [0,0,576,576],[0,576,864,528],[576,0,576,576],
 [864,576,864,528],[1152,0,576,576]
];
export const settings=[
 [0,0,608,608],[0,608,912,608],[608,0,608,608],
 [912,608,912,608],[1216,0,608,608]
];
export const ornaments=[0,1104,1728,144];

export function register(tex,size,cut){
 if(!cut){tex.repeat.set(1,1);tex.offset.set(0,0);return}
 const [x,y,w,h]=cut,[width,height]=size;
 tex.repeat.set(width/w,height/h);
 tex.offset.set(-x/w,(y+h-height)/h)
}
