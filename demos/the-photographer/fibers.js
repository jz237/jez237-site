import * as T from 'three';
import {random,smooth,surface} from './grain.js';
import {particle} from './batch.js';
import {filaments,gossamer} from './filaments.js';
// At the exit the two silver lines project to the two rail heads. A
// continuous change of scale is much less noticeable than a moving horizon.
const grainScale=.68,gauge=.725*grainScale,grade=.038*grainScale;
const seam=z=>(Math.sin(z*.64)*.15+Math.sin(z*.21)*.212)*smooth(2.3,8,z);
function grid(small){
 const half=[0,.081,.168,.242];
 for(const off of [-.18,-.109,-.072,-.047,-.029,-.022,-.012,0,.011,.024,.033,.054,.083,.14,.21,.32])half.push(gauge+off);
 function fill(n,end){
  const start=half.at(-1);
  for(let j=1;j<=n;j++)half.push(start+(end-start)*j/n)
 }
 fill(small?20:33,3.09);fill(small?31:53,14.5);
 return half.slice(1).reverse().map(x=>-x).concat(half)
}
export function makeFibers(sheet,small,fringe){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.025,100),r=random(4629);
 const fog=0xe3c99e;scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,.076);
 const key=new T.DirectionalLight(0xffe5c5,3.1);
 key.position.set(-5,2.04,-3);scene.add(key,new T.HemisphereLight(0xffebd4,0x5a3921,1.5));
 // The pulp texture is also the displacement field: its tiny ridges catch light.
 const c=surface(256,256,{willReadFrequently:true});c.drawImage(sheet.image,0,0,256,256);
 const data=c.getImageData(0,0,256,256).data;
 function height(x,z){
  const u=Math.floor((x+14.5)*1536/29)&255,v=Math.floor((z+27)*2304/44)&255;
  const sample=data[(u+v*256)*4]/255;
  const ridge=smooth(.67,1.7+Math.sin(z*1.82+x)*.38,Math.abs(x-seam(z)));
  const distance=Math.abs(Math.abs(x-seam(z))-gauge);
  const swell=(sample-.59)*.695+.044*Math.sin(x*14+z*5)+.021*Math.cos(z*21)+
   ridge*(1.72+.43*Math.sin(x+z)+.12*Math.cos(z*3.42+x))*(1-smooth(8,20,-z));
  // Silver has settled along a pair of narrow furrows. The pulp rises
  // irregularly where a score compressed it, not as two machine edges.
  const flash=Math.sin(z*8.1+x*23)*.42+sample*.7;
  const height=grade-(.037+.014*flash)*smooth(.012,.04,distance)+
   .054*smooth(.048,.155,distance);
  const mix=smooth(.023,.283,distance);
  return height+(swell-height)*mix
 }
 const cols=grid(small),rows=small?184:326;
 const g=new T.PlaneGeometry(29,44,cols.length-1,rows);
 g.rotateX(-Math.PI/2);g.translate(0,0,-5);
 const attr=g.attributes.position,col=[];
 for(let i=0;i<attr.count;i++){
  const z=attr.getZ(i),dx=cols[i%cols.length],x=dx+seam(z)*(1-smooth(1.1,3,Math.abs(dx)));
  const y=height(x,z),d=Math.abs(Math.abs(dx)-gauge);
  attr.setXY(i,x,y);g.attributes.uv.setX(i,(x+14.5)/29);
  const print=1-smooth(.052,.163,d);
  const rim=1-smooth(.006,.026,d);
  const fleck=Math.sin(z*6.72+dx*22.1)*.096+Math.cos(z*24.7-dx*42)*.083;
  const k=(.69+.176*y)*(1-print*(.852+fleck*.65)+rim*(1.07+fleck));
  col.push(k,k*(.934+.04*rim),k*(.829+.15*rim));
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const tex=sheet;tex.repeat.set(6,9);tex.needsUpdate=true;
 const stock=new T.MeshPhongMaterial({map:tex,bumpMap:tex,bumpScale:.046,vertexColors:true,shininess:13,emissive:0x231e18,specular:0x392f28});
 // On a steep edge, project the macro photograph through the side of the
 // sheet. A straight overhead projection stretches every strand into a pole.
 stock.onBeforeCompile=s=>{
  const carry='varying vec3 crossGrain;\n';
  s.vertexShader=carry+s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   float rim=smoothstep(.13,.66,position.y)*smoothstep(.104,.76,1.-abs(normal.y));
   float lane=sign(position.x);
   vec2 side=vec2(-position.z+lane*.39*position.x,
    position.y+lane*position.x*.161+.056*sin(position.z*3.3+position.y));
   crossGrain=vec3(side*vec2(.322,.39),rim);
   vBumpMapUv.x+=lane*.124*max(0.,position.y-.062);
  `);
  s.fragmentShader=carry+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 face=texture2D(map,vMapUv).rgb;
   vec3 slope=texture2D(map,crossGrain.xy).rgb;
   float wash=smoothstep(.13,.97,crossGrain.z);
   diffuseColor.rgb*=mix(face,slope*.891+.033,wash*.951);
  `)
 };
 scene.add(new T.Mesh(g,stock));
 const foot=paperSurface(attr,cols.length,rows);
 filaments(scene,foot,small);
 fringe.colorSpace=T.NoColorSpace;
 gossamer(scene,foot,fringe,small);
 // Little platelets of metallic silver occupy the valleys between the fibres.
 const n=small?490:945;
 const silver=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshPhongMaterial({
  color:0x443f3d,flatShading:true,shininess:19,specular:0xdad4c8}),n);
 const set=new T.Object3D();
 for(let j=0;j<n;j++){
  const x=r()*7-3.5,z=r()*24-12,a=.008+r()**2*.052;
  set.position.set(x,foot(x,z)-a*.16,z);set.rotation.set(.3-r()*.6,r()*6,r());
  set.scale.set(a*1.15,a*.59,a);set.updateMatrix();silver.setMatrixAt(j,set.matrix);
 }
 scene.add(silver);
 const specks=new T.BufferGeometry(),pts=[];
 for(let i=0;i<1000;i++)pts.push((r()-.5)*15,r()*4,r()*30-18);
 specks.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const dustMap=particle(),dust=new T.Points(specks,new T.PointsMaterial({map:dustMap,color:0xfff3d6,size:.039,transparent:true,opacity:.58,depthWrite:false}));
 scene.add(dust);
 return {scene,cam,stock:[tex,dustMap,fringe],warm:renderer=>renderer.compileAsync(scene,cam),render(renderer,t,aspect,field){
  const dive=smooth(5.35,8.45,t),fly=smooth(6.5,11.5,t),z=9-20*fly;
  const lock=smooth(7.71,8.73,t);
  const y=(8.5-7.82*dive)*(1-lock)+grainScale*(1.49+.125*smooth(9.3,11.36,t))*lock;
  cam.aspect=aspect;
  cam.fov=54+9*dive+(field-63)*smooth(6.64,8.73,t);cam.updateProjectionMatrix();
  const ahead=.1+3.8*dive;
  const dy=(.24+smooth(8,10.2,t)*1.02-y)*(1-lock)-Math.tan(.042)*ahead*lock;
  cam.position.set(seam(z)*.76*(1-lock),y,z);
  cam.lookAt(seam(z-2)*dive*(1-lock),y+dy,z-ahead);
  dust.position.x=Math.sin(t*.83)*.28;dust.position.y=(t-6)*.063;
  renderer.render(scene,cam)
 },dispose(){
  scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});tex.dispose();dustMap.dispose();
  fringe.dispose();fringe.image?.close?.();fringe.image=null;
 }};
}

// The image samples vary faster than the mesh. Interpolate the actual
// triangle instead of resampling the image for the root of a fibre.
function paperSurface(attr,width,rows){
 const p=attr.array,step=width*3;
 return (x,z)=>{
  const at=Math.min(rows-.0001,Math.max(0,(z+27)*rows/44)),j=Math.floor(at);
  const t=at-j,s=1-t,base=j*step;
  let left=0,right=width-1;
  while(right-left>1){
   const mid=(left+right)>>1,k=base+mid*3;
   if(x<s*p[k]+t*p[k+step])right=mid;else left=mid
  }
  const a=base+left*3,b=a+step,c=b+3,d=a+3;
  if(x<s*p[d]+t*p[b]){
   return s*p[a+1]+t*p[b+1]+(x-s*p[a]-t*p[b])*(p[d+1]-p[a+1])/(p[d]-p[a])
  }
  return s*p[d+1]+t*p[c+1]+(x-s*p[d]-t*p[c])*(p[c+1]-p[b+1])/(p[c]-p[b])
 }
}
