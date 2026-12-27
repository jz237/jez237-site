// World-space, physical repeat distance. A texture array keeps the seven
// materials, including their mip chains, separate all the way to 1x1.
import * as T from './three.module.min.js';
import {samples} from './samples.js';
const tiles=128*128;
function table(){
  const raw=atob(samples),flat=new Uint8Array(tiles*7*4);
  if(raw.length!==tiles*7*2)throw Error('Invalid material survey');
  for(let k=0;k<7;k++)for(let j=0;j<tiles;j++){
    const a=raw.charCodeAt(2*k*tiles+j),b=raw.charCodeAt((2*k+1)*tiles+j);
    const i=4*(k*tiles+j);
    flat[i]=Math.round((a>>3)*255/31);
    flat[i+1]=Math.round((a&7)*255/7);
    flat[i+2]=(b>>4)*17;flat[i+3]=(b&15)*17;
  }
  const t=new T.DataArrayTexture(flat,128,128,7);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}
export const observations={weft:{value:table()},surveyMix:{value:1}};
export const measuredGLSL=`
uniform highp sampler2DArray weft;
uniform float surveyMix;
float measured(inout vec3 dye,inout vec3 n,vec3 p,vec3 view,float dist){
  #if defined(timber) || defined(leather) || defined(silky) || defined(porcelain) || defined(tileGlaze) || defined(lime)
    // R: diffuse contrast, G: roughness, BA: tangent-space slope.
    #ifdef timber
      vec4 data=vec4(0.,1.83,.572,.13);
      #ifdef floorOak
        p.x+=floor(p.z*5.5357)*.417;
      #endif
    #elif defined(leather)
      vec4 data=vec4(1.,.4,.247,.167);
    #elif defined(textile)
      vec4 data=vec4(2.,.60,.344,.205);
    #elif defined(tileGlaze)
      vec4 data=vec4(3.,1.90,.117,.071);
      // The house has its own tile layout. Use only the glaze in the
      // body of the tile rather than stamping two sets of grout lines.
    #elif defined(silky)
      vec4 data=vec4(4.,.271,.319,.178);
    #elif defined(lime)
      vec4 data=vec4(5.,1.,.216,.169);
    #else
      vec4 data=vec4(6.,.06403,.173,.087);
    #endif
    vec3 at=p/data.y;
    #ifdef timber
      at.z+=.0018*sin(6.2*at.x+.725*at.y);
      at.y+=.0015*sin(17.*at.x+at.z);
    #endif
    vec3 mask=n*n;mask*=mask;mask*=mask;
    mask/=max(.001,mask.x+mask.y+mask.z);
    vec4 X=texture(weft,vec3(at.yz+vec2(.42,.01),data.x))-.5;
    vec4 Y=texture(weft,vec3(at.xz,data.x))-.5;
    vec4 Z=texture(weft,vec3(at.yx+vec2(.14,.54),data.x))-.5;
    vec2 tint=mask.x*X.rg+mask.y*Y.rg+mask.z*Z.rg;
    vec3 slope=mask.x*vec3(0.,X.ba)+mask.y*vec3(Y.b,0.,Y.a)+mask.z*vec3(Z.a,Z.b,0.);
    float strength=surveyMix*(1.-smoothstep(1.77,6.93,dist));
    #ifdef tileGlaze
      tint=clamp(tint,vec2(-.221),vec2(.274));slope*=.69;
    #endif
    #ifdef porcelain
      // The dish's photographed ivory minor variations, with the
      // lighting gradient removed. No room light in the colour sample.
      dye*=mix(vec3(1.),vec3(1.,.978,.94),strength*.68);
    #endif
    vec3 change=(slope-n*dot(slope,n))*strength*data.w;
    float angle=pow(max(0.,1.-abs(dot(n,view))),2.);
    dye*=1.+strength*(data.z*tint.x-(.031+.221*angle)*tint.y);
    dye*=1.+dot(change,vec3(.62,.89,.175));
    n=normalize(n+change);
    return tint.y*.27*strength;
  #else
    return 0.;
  #endif
}`;
