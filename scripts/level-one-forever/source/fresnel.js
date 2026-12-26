import * as T from 'three'
import {mesh,lathe} from './forms.js'

function dioptres(sides){
  const profile=[]
  for(let j=-11;j<=11;j++){
    const y=j*.0375,level=Math.min(1,Math.abs(j)/11)
    // A barrel of concentric refracting wedges, split at the central bullseye.
    const rad=.506-.061*level*level
    if(j){
      const inner=rad-.021-.017*level
      profile.push([inner,y-.0187],[rad-.004,y-(j>0?.005:.017)],
        [rad,y+(j>0?.016:.005)],[inner,y+.0187])
    }else profile.push([.479,-.019],[.508,0],[.479,.019])
  }
  return lathe(profile,sides)
}
export function lightGlass(w,parent){
  const mat=new T.ShaderMaterial({
    uniforms:{t:w.time,fjord:{value:w.tex.sound},stains:{value:w.tex.chalk}},
    vertexShader:`
      varying vec3 pt,fromEye;
      void main(){
        pt=position;
        fromEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform float t;
      uniform sampler2D fjord,stains;
      varying vec3 pt,fromEye;
      void main(){
        vec3 eye=normalize(fromEye-pt);
        vec3 N=vec3(normalize(pt.xz).x,0.,normalize(pt.xz).y);
        float angle=atan(pt.x,pt.z);
        float lateral=dot(eye,vec3(N.z,0.,-N.x));
        float u=pt.y/.0375+.5;
        float line=fract(u);
        float bw=min(.49,.33*fwidth(u));
        float rim=min(line,1.-line);
        float bevel=1.-smoothstep(.02-bw,.075+bw,rim);
        float g=(line-.5)*sign(pt.y);
        float rib=.16+.34*abs(pt.y)+.46*g;
        vec3 prism=normalize(N+vec3(0.,rib*sign(pt.y),.0));
        vec3 view=reflect(-eye,prism);
        vec2 st=vec2(.5+atan(view.x,view.z)*.23,.413+.59*view.y);
        vec3 reflected=texture2D(fjord,st).rgb;
        float grazing=pow(1.-clamp(dot(eye,N),0.,1.),3.);
        float caustic=abs(lateral+.033*cos(92.*pt.y)+.36*sin(1.71*t-angle*2.));
        float axial=abs(pt.y-.022*eye.y);
        float light=.034+.94*exp(-caustic*7.3)+.52*exp(-axial*9.);
        float projection=pow(abs(cos(angle+t*.91)),8.);
        float intensity=(.48+2.48*projection)*(.091+1.66*light);
        intensity*= .69+.48*cos((g+.14)*5.43)+.23*cos(angle*27.+pt.y*7.);
        intensity+=3.68*exp(-60.*axial)*exp(-caustic*1.42);
        intensity+=2.*exp(-22.*caustic);
        vec3 amber=mix(vec3(1.,.366,.039),vec3(1.,.783,.397),clamp(intensity*.31,0.,1.));
        vec3 oil=texture2D(stains,vec2(angle*.201,pt.y*.801)).rgb;
        float clarity=.76+.29*oil.r;
        vec3 lens=amber*intensity*clarity*(1.-.779*bevel);
        vec3 glass=reflected*vec3(.74,1.08,1.16)+vec3(.013,.058,.069);
        lens=mix(lens,glass,.193+grazing*.72);
        lens+=glass*(bevel+clamp(g*.93,.0,1.));
        float lineWidth=max(.005,.54*fwidth(u));
        lens+=vec3(1.,.93,.68)*exp(-abs(g-.292)*47.)*(1.-lineWidth)*(.48+projection);
        gl_FragColor=vec4(lens,1.);
      }
    `
  })
  const drum=mesh(parent,dioptres(68),mat,0,3.594,0)
  drum.castShadow=false;drum.receiveShadow=false
  w.detail.add(drum,dioptres(28))
}
