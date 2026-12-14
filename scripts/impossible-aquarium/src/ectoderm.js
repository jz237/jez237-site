// A tile unwrapped around each tentacle. The cream flecks grow in
// irregular groups, the ochre grains are finer and more numerous.
// Both cross the seam. The shader carries them with the moving skin.
import * as T from 'three';
import {rng} from './base.js';

export function speckles(){
 const random=rng(42182),size=512,end=size-1;
 const a=new Uint8Array(size*size*4);
 for(let i=0;i<a.length;i+=4){
    a[i+2]=random(0,256);
    a[i+3]=random(0,256);
 }
 function spot(x,y,r,h,channel,level){
    const from=Math.floor(x-r),to=Math.ceil(x+r),lo=Math.floor(y-h),hi=Math.ceil(y+h);
    const sx=1/(r*r),sy=1/(h*h);
    for(let b=lo;b<=hi;b++){
       const v=(b-y)*(b-y)*sy;
       for(let j=from;j<=to;j++){
          const z=1.-(j-x)*(j-x)*sx-v;
          if(z<=0)continue;
          const i=4*((b&end)*size+(j&end))+channel;
          a[i]=Math.max(a[i],Math.min(1,1.51*z)*level);
       }
    }
 }
 for(let i=0;i<18270;i++){
    const r=random(.56,1.633);
    spot(random(0,size),random(0,size),r,r*random(.677,1.32),1,random(82,256));
 }
 for(let i=0;i<722;i++){
    const x=random(0,size),y=random(0,size);
    const r=.57+random()**3*2.91;
    const n=Math.floor(random(0,6)),v=random(.57,1.41);
    spot(x,y,r,r*v,0,random(110,256));
    for(let j=0;j<n;j++){
       const t=random(.52,1.41);
       spot(x+random(-5,5),y+random(-6,6),t,t*random(.64,1.85),0,random(72,189));
    }
 }
 const tex=new T.DataTexture(a,size,size,T.RGBAFormat);
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.needsUpdate=true;
 return tex;
}

export const membrane=/*glsl*/`
       bool bubble=f==2.;
       vec2 u=filmSkin.xy/max(length(filmSkin.xy),.13);
       float radius=filmSkin.z;
       float width=sat(radius*(bubble?13.:16.));
       float cosV=abs(dot(n,eye)),cosL=dot(n,sun);
       float rimV=1.-cosV;
       float wrap=.472+.528*cosL;
       float facing=pow(sat(dot(n,normalize(vec3(-.613,.744,.34)))),2.);
       // The derivative of angle comes from the local tangent. Differencing
       // atan directly would read the coarsest mip once per revolution.
       vec2 tangent=vec2(-u.y,u.x)*.159154943;
       float turn=atan(u.y,u.x+1.e-6)*.159154943;
       float span=(bubble?2.201:3.912)*(.81+.38*seed);
       vec2 uv=vec2(turn+seed*4.7,t*span+s+seed*3.9);
       vec2 dx=vec2(dot(tangent,dFdx(u)),dFdx(t)*span);
       vec2 dy=vec2(dot(tangent,dFdy(u)),dFdy(t)*span);
       vec4 dots=textureGrad(crownGrain,uv,dx,dy);
       // Around the rounded end the longitude collapses to a point.
       // Project the last millimetres across the end of the digit to
       // keep its granules the same size right over the pole.
       vec2 capUV=filmSkin.xy*radius*(3.78+seed)+vec2(2.9*seed-.17*s,3.71*seed+.47*s);
       vec4 freckles=texture2D(crownGrain,capUV);
       vec3 rose=noise3(capUV*1.712);
       float cap=smoothstep(.875,.996,t);
       float grains=freckles.g-.09;
       float specks=freckles.r*(.67+.379*rose.g);
       vec2 k=vec2(1.,.483);
       vec4 cloud=textureGrad(stone,uv*k,dx*k,dy*k);
       k=vec2(1.,.072);
       vec4 silk=textureGrad(stone,uv*k+.718,dx*k,dy*k);
       float fine=1.-smoothstep(.0017,.009,max(length(dx),length(dy)));
       float shaft=smoothstep(.006,.028,radius);
       float trace=shaft*(1.-smoothstep(.959,1.,t));
       float tipLine=.902+.021*cos(23.711*seed)+.014*sin(1.91*u.x-2.7*u.y+3.7*seed);
       tipLine+=.034*(cloud.r-.5)+.018*(silk.g-.5);
       float tip=smoothstep(tipLine-.005,tipLine+.087,t+.028*(rose.r-.5));
       float band=tipLine-.074+.045*(silk.r-.5)+.017*(rose.b-.39);
       float cuff=(1.-smoothstep(.002,.042,abs(t-band)))*(.39+.55*cloud.g)*trace;
       float swollen=smoothstep(.421,.786,t)*(1.-smoothstep(.891,.985,t));
       float fibre=turn*75.39822+seed*31.62+t*2.03+(cloud.g-.5)*1.611;
       float keel=pow(.5+.5*cos(fibre),10.)*trace*near;
       float silkiness=silk.b-.5;
       float weave=1.+trace*(.141*silkiness+.104*keel+.146*(silk.g-.5));
       float speckle=trace*dots.r*(.19+1.217*cloud.r)*(.367+.719*swollen);
       speckle+=cap*(.49*specks+.087*freckles.g);
       float grain=trace*dots.g*(.427+.673*silk.r);
       float damp=1.-smoothstep(.02,.726,t);
       // A pigmented inner wall under a milky, translucent membrane.
       // A ray passing close to a rim travels a shorter chord.
       float chord=width*sqrt(max(.0,cosV));
       vec3 transmission=exp(-chord*vec3(2.89,1.87,1.472));
       vec3 inner=ink.rgb*(.49+.497*seed+.082*swollen);
       inner=mix(inner,vec3(.321,.137,.057)*(.486+.467*seed),.431*damp);
       vec3 clear=mix(ink.rgb,centre,.213+.294*(1.-swollen));
       inner*=weave*(.709+.374*cloud.r+.217*silk.b+.26*grain);
       clear*=.899+.233*cloud.b+.42*grain;
       if(bubble){
          vec3 red=mix(vec3(.977,.079,.054),centre,.029+.594*seed);
          red*=1.+cap*(.491*(rose.r-.5)+.198*(rose.b-.5)+.227*grains);
          red+=cap*vec3(.077,.098,.063)*smoothstep(.471,.71,rose.g);
          inner=mix(inner,red*(.503+.322*wrap+.144*cloud.b),(.568+.4*seed)*tip);
          clear=mix(clear,mix(red,vec3(.99,.517,.432),.287),tip);
          clear+=vec3(.754,.94,.838)*cuff*(.421+.798*seed);
          inner+=vec3(.379,.482,.399)*cuff*(.236+.403*seed);
       }else{
          float end=smoothstep(.79,.943,t+.018*(cloud.b-.5)+.008*cos(25.1327*turn));
          inner=mix(inner,ink.rgb*.846,end);
          clear=mix(clear,centre+vec3(.227,.231,.18),end*.698);
       }
       body=mix(inner*(.657+.343*wrap),clear,transmission*.691+.091);
       body*=.796+.287*wrap+.167*facing+.079*width;
       body*=1.+fine*trace*(.189*(dots.a-.5)+.171*(dots.b-.5));
       body*=1.+cap*(.16*(freckles.a-.5)+.113*(freckles.b-.5)+.27*(rose.g-.5));
       body+=vec3(.981,.912,.791)*speckle*(.217+.736*t+.478*swollen);
       // Pale scattering at a grazing angle and a soft reflection of
       // the high window. The deeper folds receive less of either.
       float back=.36+.64*pow(sat(.731-.709*cosL),2.);
       scatter=clear*(.065+.237*swollen+.163*tip)*back*(transmission+.348);
       scatter+=vec3(.087,.074,.068)*cap*(.55+.633*rose.g)*rimV;
       scatter+=vec3(.129,.217,.231)*(.173+.843*wrap)*rimV*rimV*rimV;
       scatter+=vec3(.183,.211,.232)*pow(facing,19.)*(.124+.678*width);
       loss=clamp(filmSkin.w,.0,1.38)*(.984-.42*tip);
       ao*=.829+.171*smoothstep(.226,.911,t);
       skin+=.000038*(.57*keel+.31*silkiness+.369*grain+.67*speckle);
       skin+=.000026*cap*(grains+.846*(rose.b-.42));
       glowPigment=.116+.286*swollen+.177*tip+.217*speckle;
       glint=.381+.579*swollen;
       softness=.754;
`;
