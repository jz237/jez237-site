import {T,V,U} from './fiber.js'
import {clamp} from './memory.js'
// An optically thin sheet sewn into the pendants. Its coordinates are
// the shared chart for a continuous stroke that spans multiple organs.
export function sail(scene){
 let geo=new T.PlaneGeometry(8.6,5.4,144,64),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i)
 p.setZ(i,.07*Math.cos(x*4.8)+.036*Math.sin(y*4.2+x)+.048*Math.sin(11*x+y*2)+.016*x*x)
 }
 geo.computeVertexNormals()
 let m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:`
 varying vec2 tex;varying vec3 P,N;
 void main(){tex=uv;N=normal;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`
 varying vec2 tex;varying vec3 P,N;
 uniform vec4 contact[8];uniform float time,film,mode;
 void main(){
 vec3 v=normalize(cameraPosition-P);
 float fade=smoothstep(0.,.16,min(min(tex.x,1.-tex.x),min(tex.y,1.-tex.y)));
 float sheen=pow(max(0.,dot(reflect(-v,normalize(N)),normalize(vec3(-.3,.17,1.)))),90.);
 vec3 c=vec3(.31,.55,.64)*(.007+sheen*.095);
 if(mode>.5)for(int i=0;i<8;i++){
 float a=time-contact[i].w,d=distance(P,contact[i].xyz);
 c+=vec3(1.,.46,.13)*exp(-a*1.45)*(exp(-18.*d)+.47*exp(-56.*abs(d-a*.54)));}
 gl_FragColor=vec4(c,fade);
 }`}))
 m.position.set(4,1.15,-.044);scene.add(m);m.updateMatrixWorld()
 return ray=>{
 let h=ray.intersectObject(m)[0]
 if(!h)return null
 return {p:h.point,id:clamp(3+Math.round((h.point.x-4)/1.3),2,4),uv:h.point.clone().sub(m.position).toArray()}
 }
}
