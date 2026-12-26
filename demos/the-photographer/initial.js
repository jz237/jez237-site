// A single hand: the left downstroke runs past the fold, the right one hooks.
export function initials(g,x,y,size,leather=false){
 g.save();g.translate(x,y);g.rotate(-.122);g.scale(size/100,size/100);
 const cut=(delta,width,color)=>{
  g.save();g.translate(delta*.45,delta);
  g.beginPath();g.moveTo(-46,-28);g.quadraticCurveTo(-43,-47,-38,-31);
  g.bezierCurveTo(-35,-17,-33,16,-23,36);
  g.lineTo(-1,-16);g.quadraticCurveTo(3,14,9,32);
  g.bezierCurveTo(16,21,20,-15,44,-42);
  g.moveTo(-29,43);g.lineTo(20,38);
  g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.strokeStyle=color;g.stroke();g.restore()
 };
 cut(2.7,leather?5.3:8.7,leather?'#ebc597bb':'#fffae6f2');
 cut(-1.7,leather?7.7:8.2,leather?'#120a05de':'#745434ba');
 cut(0,leather?3.2:4.6,leather?'#ac805b':'#553724b5');
 g.restore()
}
