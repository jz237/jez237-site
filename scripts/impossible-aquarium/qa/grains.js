// Check the actual corners of every loose grain against the triangles
// of the sand. The shader sinks grains a little further during a gulp.
import {looseSand} from './src/grit.js';
import {beach} from './src/shells.js';
w.mist=new T.Group();
w.mobile=!!process.env.MOBILE;
beach(r,w.mobile);
const grains=looseSand(w),{position,chip}=grains.geometry.attributes;
const corner=v(),point=v(),mat=new T.Matrix4();
let buried=0,aloft=0,invalid=0,high=-10,low=10;
for(let i=0;i<grains.count;i++){
 const phase=chip.getW(i);
 grains.getMatrixAt(i,mat);
 let lo=10,hi=-10;
 for(let k=0;k<position.count;k++){
   corner.fromBufferAttribute(position,k);
   const seed=corner.x*13.57+corner.y*4.2+corner.z*8.241+phase*9.42;
   corner.multiplyScalar(.817+.333*(seed-Math.floor(seed)));
   corner.y+=.121*phase*corner.x*corner.x;
   point.copy(corner).applyMatrix4(mat);
   const delta=point.y-r.sandSkin(point.x,point.z);
   if(!Number.isFinite(delta))invalid++;
   lo=Math.min(delta,lo);hi=Math.max(delta,hi);
 }
 if(hi<0)buried++;if(lo>0)aloft++;
 high=Math.max(high,hi);low=Math.min(low,lo);
}
const {data,width,height}=r.sand.material.uniforms.gritShadow.value.image;
let seam=0;
for(let j=0;j<height;j++)for(let i=0;i<width;i++){
 if((i===0||i===width-1||j===0||j===height-1)&&data[j*width+i]<255)seam++;
}
console.log({mobile:w.mobile,grains:grains.count,hull:position.count,aloft,buried,invalid,seam,mm:[round(low*1000),round(high*1000)]});
if(aloft||invalid||!grains.count||buried||seam)process.exitCode=1;
