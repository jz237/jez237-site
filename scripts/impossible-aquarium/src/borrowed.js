import * as T from 'three';
import {v,PI,mix,smooth,unit,put,meshData} from './base.js';
import {common,marine,lens} from './light.js';

// Measured shell margins, from the hinge to the edge of the fan.
// The two broken ears and the chip are part of the outline. Both the
// concave interior and the narrow chalk edge have their own surfaces.
const margins=[
 [0,572,687],[.018,337,891],[.042,314,907],[.086,304,895],[.121,339,865],
 [.151,306,893],[.198,195,1028],[.25,129,1115],[.307,87,1155],[.39,41,1198],
 [.444,32,1205],[.511,29,1214],[.58,47,1200],[.657,66,1177],
 [.726,112,1136],[.794,172,1041],[.85,257,966],[.879,339,921],
 [.917,398,871],[.952,470,786],[.98,548,724],[1,613,645]
];
function surface(t,u,underside,target,uv){
 let i=1;
 while(i<margins.length-1&&margins[i][0]<t)i++;
 const a=margins[i-1],b=margins[i],at=(t-a[0])/(b[0]-a[0]);
 const left=mix(a[1],b[1],at),right=mix(a[2],b[2],at);
 const px=mix(left,right,u*.5+.5);
 const width=(px-627)/1168;
 const ray=Math.atan2(width,t+.022);
 const worn=.041*Math.exp(-(((t-.717)/.091)**2))*smooth(.7,.99,u);
 const notch=.144*Math.exp(-(((u+.581)/.234)**2))*smooth(.534,.914,t);
 const span=t+.0061*Math.cos(52.94*ray)*t*t-.14*worn-notch;
 const tip=Math.min(1,Math.max(.0,span));
 let wide=width-worn;
 if(notch>.001)wide-=notch*width*.76;
 const st=wide*wide+sq(.93*tip-.39);
 const radial=Math.atan2(wide,span+.018);
 const crest=Math.cos(55.*radial-.43-3.31*radial*radial+.33*Math.sin(17.*radial));
 const grain=Math.cos(263.*tip+.57*crest);
 const hinge=smooth(.014,.298,tip);
 const flute=hinge*(.00183*crest-.000321*crest*crest+.00013*grain);
 const shoulder=.0239+.021*(1.-tip)+.018*Math.sin(PI*tip);
 const dome=shoulder-.078*st+.0111+.00267*Math.sin(PI*tip*3.+2*wide);
 const thickness=.00076+.00136*(1.-tip)+.00038*hinge;
 target.set(.031-.135*tip,dome+flute-underside*thickness,wide*.146);
 if(uv)uv.set((wide*1168+627)/1254.,(.038+.919*tip));
 return target;
}
function sq(t){return t*t}
function scallop(){
 const I=87,K=156,M=(I+1)*(K+1),p=v(),uv=new T.Vector2(),points=[],indices=[],st=[];
 for(let layer=0;layer<2;layer++){
   for(let i=0;i<=I;i++)for(let j=0;j<=K;j++){
     surface(i/I,j*2/K-1,layer,p,uv);
     points.push(p.x,p.y,p.z);st.push(uv.x,uv.y,layer);
     const a=layer*M+i*(K+1)+j,b=a+K+1;
     if(i<I&&j<K){
       if(!layer)indices.push(a,b,b+1,a,b+1,a+1);
       else indices.push(a,b+1,b,a,a+1,b+1);
     }
   }
 }
 const g=meshData(points,indices,null,null,{study:[st,3]});
 g.computeVertexNormals();
 // Leave a crisp lip between the outer enamel and the underside.
 const normals=Array.from(g.attributes.normal.array);
 const xy=[];
 for(let i=0;i<=I;i++)xy.push(i*(K+1));
 for(let j=1;j<=K;j++)xy.push(I*(K+1)+j);
 for(let i=I-1;i>=0;i--)xy.push(i*(K+1)+K);
 for(let j=K-1;j>=0;j--)xy.push(j);
 const d=v(),h=v(),n=v();
 for(let i=1;i<xy.length;i++){
   const a=xy[i-1],b=xy[i],off=points.length/3;
   p.fromArray(points,3*a);h.fromArray(points,3*b).sub(p);d.fromArray(points,3*(a+M)).sub(p);
   n.crossVectors(h,d).normalize();
   for(const k of [a,b,a+M,b+M]){
     points.push(points[3*k],points[3*k+1],points[3*k+2]);
     normals.push(n.x,n.y,n.z);
     st.push(st[k*3],st[k*3+1],2.);
   }
   indices.push(off,off+1,off+3,off,off+3,off+2);
 }
 g.dispose();
 return meshData(points,indices,normals,null,{study:[st,3]});
}

export function borrowed(w,root){
 const material=new T.ShaderMaterial({uniforms:{...w.U,shell:unit(w.U.coats?.value.scallop)},side:T.DoubleSide,
 vertexShader:common+lens+/*glsl*/`
 attribute vec3 study;
 varying vec3 P,N,st;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   N=normalize(mat3(modelMatrix)*normal);
   st=study;
   gl_Position=projectWet(P);
 }`,
 fragmentShader:common+marine+/*glsl*/`
 varying vec3 P,N,st;
 uniform sampler2D shell;
 void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   vec2 uv=st.xy;
   vec3 study=texture2D(shell,uv).rgb;
   vec3 salt=texture2D(stone,uv*3.21).rgb-.5;
   vec2 grid=1./vec2(textureSize(shell,0));
   vec3 a=texture2D(shell,uv+vec2(grid.x,.0)).rgb;
   vec3 b=texture2D(shell,uv+vec2(.0,grid.y)).rgb;
   float crack=clamp(lum(a+b-2.*study),-.184,.236);
   n=normalize(n+.091*salt-.47*vec3(lum(b-study),.0,lum(study-a)));
   float line=.5+.5*sin(length(uv-vec2(.503,.022))*571.+.891*salt.x);
   vec3 pigment=study*study*vec3(1.133,.996,.902);
   pigment*=.954+.107*line-.376*crack;
   float facing=sat(dot(n,v));
   float smoothness=.108;
   if(st.z>.5){
     pigment=mix(pigment,vec3(.851,.667,.472),.863+.061*salt.y);
     smoothness=.339;
   }
   if(st.z>1.5)pigment=vec3(.886,.767,.559)*(1.+.43*salt.z);
   vec3 sky=illumination(P,n,.825,.131);
   float gloss=pow(sat(dot(n,normalize(v+sun))),53.);
   float film=.36+.348*cos(uv.y*49.+19.*facing);
   vec3 hull=smoothness*vec3(.614,.787+.079*film,.913)*(.174*sq(1.-facing)+gloss)*(.064+day);
   vec3 raking=normalize(vec3(.32,.467,-.869));
   float rake=sat(dot(n,raking));
   vec3 bounced=vec3(.183,.137,.092)*(.47+1.42*rake+.34*sat(-n.y));
   vec3 flare=vec3(.119,.144,.171)*pow(sat(dot(n,normalize(v+raking))),61.);
   vec3 light=pigment*(sky+day*bounced)+hull+day*flare;
   if(st.z>.5)light*=.59+.33*sat(.51-n.y);
   gl_FragColor=oceanColor(light,P);
 }`});
 const cap=put(root,scallop(),material,'Weathered scallop shell');
 function hold(t,u,tip){
   surface(t,u,1,tip);
   tip.applyQuaternion(cap.quaternion).add(cap.position);
   return tip;
 }
 return {cap,hold};
}
