import * as T from 'three'
import {standard,mesh,lit,group,tint,C} from './forms.js'
const {PI,sin,cos}=Math
// The blue channel of the Spark skin map gives the mottling on the crown,
// the wear on each flipper and the broken edge of the ventral pleats.
export const pigment=`
  #include <color_fragment>
  #ifdef USE_BUMPMAP
    vec2 st=vBumpMapUv;
    float longitude=st.x/2.6;
    float lat=6.2831853*min(st.y/1.9,1.-st.y/1.9);
    float x=longitude*34.1-17.8;
    vec3 coarse=texture2D(bumpMap,st*.93).rgb;
    vec3 detail=texture2D(bumpMap,st*5.3+coarse.rb*.37).rgb;
    vec3 pocks=texture2D(bumpMap,st*14.4).rgb;
    float tide=clamp((sqrt(coarse.b)+.53*sqrt(detail.b)+.18*sqrt(pocks.b))*.93-.19,0.,1.);
    float bright=smoothstep(.1,.41,tide);
    float flare=smoothstep(.26,.51,tide);
    float tail=smoothstep(-14.,-4.,x);
    float line=1.899+.079*sin(.77*x)+.022*sin(3.33*x)+.074*tide+.017*sin(11.6*x)+coarse.g*.49+detail.r*.45;
    float belly=smoothstep(line-.016,line+.036,lat)*tail;
    float ridges=lat*58.+1.34*sin(.26*x)+.31*sin(1.16*x+lat*2.);
    float crease=pow(max(0.,cos(ridges)),5.)*smoothstep(1.73,2.32,lat)*smoothstep(-1.,6.,x);
    vec3 slate=mix(vec3(.006,.025,.042),vec3(.047,.139,.163),bright);
    slate+=vec3(.11,.145,.154)*flare;
    float tideLine=exp(-.5*pow(abs(lat-line)*10.,2.));
    float flakes=smoothstep(.29,.38,sqrt(pocks.b)+.22*tide);
    slate+=vec3(.21,.31,.34)*(flakes*.23+.59*flakes*tideLine);
    vec3 throat=mix(vec3(.22,.31,.33),vec3(.7,.797,.74),clamp(.41+bright*.42-flakes*.25,.13,1.));
    throat*=1.-.46*crease;
    vec3 skin=mix(slate,throat,belly);
    skin*=.89+.36*sqrt(detail.b)+.22*sqrt(pocks.g);
    diffuseColor.rgb=skin*clamp(vColor.rgb*1.16,vec3(.12),vec3(1.12));
  #endif
`

function lensMaterial(){
  const mat=standard('#ea9c35',.122,.29)
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 irisPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nirisPoint=position.xy*2.;')
    shader.fragmentShader='varying vec2 irisPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=irisPoint;float r=length(p);
      float a=atan(p.y,p.x);
      float ripple=r+.009*sin(18.*a)+.021*cos(7.*a);
      float fiber=.48+.18*sin(92.*a+r*7.)+.15*cos(137.*a-r*10.)+.18*cos(61.*a+r*24.);
      float rings=.6+.4*sin(42.*r+a*2.+2.*sin(6.*a));
      float amber=smoothstep(.447,.516,ripple)*(1.-smoothstep(.816,1.,r));
      vec3 pigment=mix(vec3(.29,.074,.012),vec3(1.12,.67,.158),.16+fiber*.78+rings*.26);
      pigment+=vec3(.51,.29,.092)*exp(-abs(ripple-.55)*27.);
      diffuseColor.rgb=mix(vec3(.006,.017,.022),pigment,amber);
      diffuseColor.rgb*=.79+.38*smoothstep(.0,.74,-p.y);
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=pigment*amber*.21;
      totalEmissiveRadiance+=vec3(.113,.163,.214)*smoothstep(.24,.75,p.y);
      totalEmissiveRadiance+=vec3(1.82,1.37,.83)*exp(-115.*dot(p-vec2(.26,.38),p-vec2(.26,.38)));
    `)
  }
  return mat
}
export function cetaceanEye(eye,low,b,skin,side,rand){
  const base=standard('#172932',.53,.017)
  mesh(eye,'orb_24',base,0,0,0,1.53,.737,.28)
  if(low)mesh(eye,'crown_22_0.081',standard('#465459'),0,.005,.111,1.2,.57,.58)
  else{
    // Several asymmetrical folds ease the eye socket into the curved head.
    for(let j=0;j<6;j++){
      const pos=[],idx=[],uv=[],colors=[]
      const count=58
      for(let i=0;i<=count;i++){
        const a=i/count*PI*2
        for(let k=0;k<3;k++){
          const radius=j*.047+k*.029+.013*sin(a*5+j*.67)+.007*cos(a*13+j*1.28)
          const x=(.512+radius*1.48)*cos(a)
          const y=(.238+radius*.89)*sin(a)*(.8+.2*Math.abs(sin(a)))+.021*cos(2*a)+.062*x
          const z=.169-.236*j/5+(.046-.004*j)*(k%2)-x*x*.057-.043*sin(a)+.024*cos(4*a+j*.88)
          const value=(k===1?.66+rand()*.39:.48+rand()*.28)*(1.-j*.078)
          pos.push(x,y,z);uv.push(i/count,k/2)
          colors.push(.040*value,.095*value,.13*value)
          const n=i*3+k
          if(i<count&&k<2)idx.push(n,n+1,n+3,n+1,n+4,n+3)
        }
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(idx);geo.computeVertexNormals()
      const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.067,side:T.DoubleSide})
      mesh(eye,geo,mat)
    }
    for(let i=0;i<26;i++){
      const x=7.24+rand()*.91,d=rand(),a=1.4+d*.16
      b.add('rock_1','solid',tint('#798890',.67+.74*rand()),...skin(x,side*a,.008),.024+rand()*.082,.017+.051*rand(),.032)
    }
  }
  const iris=group(eye,.041,0,.153)
  mesh(iris,'orb_36_24',standard('#070f18',.103,.23),0,0,0,1.146,.569,.39)
  const lens=mesh(iris,'orb_48_36',low?lit('#f6ba56',1.04):lensMaterial(),.039,.002,.144,.48,.46,.159)
  if(low)mesh(iris,'orb_20',standard('#030e16',.14,.18),.05,.01,.19,.25,.26,.1)
  mesh(iris,'orb_12',lit('#fff6ce',3.21),.122,.085,.221,.063,.047,.041)
  if(!low){
    mesh(iris,'orb_12',lit('#e1fdff',2.44),.17,.051,.217,.025,.024,.018)
    mesh(iris,'orb_18',lit('#fff1bf',1.2),-.191,.117,.146,.192,.009,.073,0,-.22,.13)
    // A thin blue-gold limbal highlight, dark pupil and paired light reflections.
    mesh(iris,'crown_48_0.016',standard('#69492b',.2),.039,.002,.165,.464,.453,.227)
  }
  return iris
}
