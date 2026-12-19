// These animals are fixed to two sampled faces of the limestone mesh.
// Orient the lenses and the animated soft parts in the same tangent basis.
import * as T from 'three';
import {v,up,put,mix} from './base.js';
import {common,lens,marine} from './light.js';
import {maxima,maximaUniforms,fold,iridescence} from './maxima.js';
import {diadema,bristle,obsidian} from './diadema.js';

function ledge(reef,k,lean,move,rise){
 const N=v().fromArray(reef.normals,k*3).normalize();
 const X=v().crossVectors(up,N).normalize().applyAxisAngle(N,lean);
 const Z=v().crossVectors(X,N).normalize();
 const origin=v().fromArray(reef.pos,k*3).addScaledVector(X,move).addScaledVector(N,rise);
 const basis=new T.Matrix4().makeBasis(X,N,Z);
 function point(x=0,y=0,z=0){
    return origin.clone().addScaledVector(X,x).addScaledVector(N,y).addScaledVector(Z,z);
 }
 return {origin,basis,point,N,X,Z};
}
const attributes=/*glsl*/`
 varying vec4 A,H;
 varying vec3 P,N;
`;
function resident(w,base,name,model,action,surface,uniforms,prepared){
 const shade=new T.Vector3(),delta=v();
 const mat=new T.ShaderMaterial({
   uniforms:{...w.U,...uniforms,passingShade:{value:shade}},side:T.DoubleSide,
   vertexShader:common+lens+attributes+`
   attribute vec4 mark,pivot;
   uniform vec3 passingShade;
   `+action+`
   void main(){
     A=mark;H=pivot;
     vec3 p=position,n=normal;
     animate(p,n);
     P=(modelMatrix*vec4(p,1.)).xyz;
     N=mat3(modelMatrix)*n;
     gl_Position=projectWet(P);
   }`,
   fragmentShader:common+marine+attributes+surface+`
   void main(){
     vec3 n=normalize(N),V=normalize(cameraPosition-P);
     if(dot(n,V)<0.)n=-n;
     gl_FragColor=oceanColor(colour(n,V),P);
   }`
 });
 const far=model(false),body=put(w.land,far,mat,name);
 body.position.copy(base.origin);body.quaternion.setFromRotationMatrix(base.basis);
 body.updateMatrix();body.matrixAutoUpdate=false;
 const near=prepared||model(true);
 let last=-100;
 function detail(camera,secondary){
   const d=camera.position.distanceToSquared(base.origin);
   if(!secondary&&!camera.userData?.prime&&d<3.24){
     // Project each swimmer onto the local tangent plane along
     // the incoming light. A shadow sweeps the mantle before it closes.
     let strength=0,x=0,z=0;
     for(const f of w.life.all){
       if(f.hidden||f.root?.visible===false||!f.size)continue;
       delta.subVectors(f.p,base.origin);
       const ray=w.U.sun.value;
       const along=delta.dot(ray);
       if(along<.03||along>1.21)continue;
       delta.addScaledVector(ray,-along);
       const width=.085+.39*f.size;
       const value=(1.-delta.lengthSq()/(width*width))*(1.-along*.56);
       if(value>strength){strength=value;x=delta.dot(base.X);z=delta.dot(base.Z)}
     }
     const e=w.U.time.value,dt=e-last;
     last=e;
     const a=dt===0?0:dt<0||dt>.35?1:1-Math.exp(-dt*(strength>shade.z?12:1.67));
     if(strength>0){shade.x+=a*(x-shade.x);shade.y+=a*(z-shade.y)}
     shade.z+=a*(strength-shade.z);
   }
   if(!secondary&&d<1.37)body.geometry=near;
   else if(d>2.49)body.geometry=far;
 }
 return {...base,body,near,detail};
}
export function benthos(w,models){
 w.ledgeWorker=!!models;
 const clam=resident(w,ledge(w.reef,3135,-.132,-.023,.004),'Maxima clam',maxima,fold,iridescence,maximaUniforms(w),models?.[0]);
 const urchin=resident(w,ledge(w.reef,20976,.171,.002,-.004),'Long-spined sea urchin',diadema,bristle,obsidian,{},models?.[1]);
 const light=clam.point(0,.094,0).addScaledVector(w.U.sun.value,.7);
 function view(id,s=.5){
   const c=clam.point,d=urchin.point;
   switch(id){
     case 'clam':return [c(-.167+.225*s,.175+.191*s,.464-.223*s),c(.014-.031*s,.062+.024*s,0),mix(39,36,s),.188,1.19];
     case 'siphon':return [c(-.046+.104*s,.348-.034*s,.082+.038*s),c(-.037+.078*s,.102,.005),mix(39,32,s),.361,1.085];
     case 'urchin':return [d(.303-.521*s,.186+.213*s,.468-.19*s),d(.018-.029*s,.059,.003),mix(42,40,s),.157,1.012];
     case 'spines':return [d(-.123+.204*s,.351-.096*s,.009-.074*s),d(.002,.077,-.002),mix(38,34.4,s),.343,1.013];
   }
 }
 const obstacles=[{centre:clam.point(0,.069),radius:.139},{centre:urchin.point(0,.038),radius:.152}];
 return {clam,urchin,light,obstacles,view,detail(cam,secondary){clam.detail(cam,secondary);urchin.detail(cam,secondary)}};
}
