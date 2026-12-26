import * as T from 'three'
import {mesh,halo,lathe} from './forms.js'

// Pressed glass with concentric steps around a small yellow filament. The
// silvered cup is recessed, so the catchlight and the projection move apart.
export function headlamp(w,b,shell){
  const {PI,cos,sin}=Math
  for(const [x,d,h,c,m] of [[.202,.182,.216,'#302929',0],[.264,.194,.071,'#d49042',1],[.303,.185,.016,'#271f1a',0],[.314,.176,.011,'#bd7534',1]]){
    b.add('pipe_56',m?'copper':'solid',c,x,.454,0,d,h,d,0,0,PI/2)
  }
  for(let j=0;j<62;j++){
    const a=j*PI/31
    b.add('pipe_6','copper',j%2?'#f1bc73':'#d1934c',.262,.454+cos(a)*.097,.097*sin(a),.006,.05,.006,0,0,PI/2)
  }
  const ring=lathe([[.084,-.019],[.091,-.018],[.093,-.014],[.093,.013],[.091,.017],[.086,.019],[.073,.018],[.07,.014],[.07,.009],[.074,.008]],80)
  b.add(ring,'copper','#ffc17d',.333,.454,0,1,1,1,0,0,-PI/2)
  b.add('crown_72_0.012_8','solid','#28191a',.348,.454,0,.159,.159,.159,0,PI/2)
  for(const j of [-1,1]){
    b.add('pipe_24','copper','#bb7734',.198,.416,.091*j,.047,.022,.047,PI/2)
    b.add('pipe_9','copper','#ebcf94',.198,.416,.108*j,.041,.012,.041,PI/2)
    b.add('tile','solid','#30241b',.198,.416,.115*j,.028,.005,.002,.03,0,.79)
  }
  const mat=new T.ShaderMaterial({
    uniforms:{field:{value:w.tex.sound},dust:{value:w.tex.scour},close:w.tex.close},
    vertexShader:`
       varying vec3 N,V;
       varying vec2 pt;
       void main(){
         vec4 eye=modelViewMatrix*vec4(position,1.);
         V=-eye.xyz;
         N=normalMatrix*normal;
         pt=position.zx;
         gl_Position=projectionMatrix*eye;
       }`,
    fragmentShader:`
       varying vec3 N,V;
       varying vec2 pt;
       uniform sampler2D field,dust;
       uniform float close;
       void main(){
         vec2 p=pt/.072;
         vec3 normal=normalize(N);
         vec3 v=normalize(V);
         float r=length(p);
         vec3 reflection=normalize((vec4(reflect(-v,normal),0.)*viewMatrix).xyz);
         float line=dot(v,normal);
         float dusting=texture2D(dust,p*.31+.5).r;
         float ridges=sin(55.*r+line*4.33)*.5+.5;
         float roundel=smoothstep(.975,.985,r);
         float beam=exp(-14.*r*r)*(3.6+2.4*line);
         float glass=pow(.5+.5*cos(28.*r-.89),2.);
         vec3 gold=vec3(1.,.591,.239);
         vec3 cup=mix(vec3(.051,.035,.021),gold, (.87-.83*roundel)*(.2+.92*glass)*(.26+1.51*ridges)*(.55+.45*line));
         vec3 reflected=textureLod(field,vec2(.5+.5*reflection.x,.23+reflection.y*.65),1.7).rgb;
         float falloff=smoothstep(.13,.52,r);
         vec3 color=mix(vec3(.91,.632,.239),cup,falloff);
         color+=beam*vec3(1.,.868,.554);
         color+=gold*pow(max(0.,cos(r*51.+.2)),11.)*.76;
         color+=reflected*(.127+.52*(1.-line));
         color+=vec3(.92,.61,.27)*dusting*1.46;
         color+=vec3(1.,.751,.385)*(1.-close)*1.06;
         gl_FragColor=vec4(color,1.);
       }`
  })
  const profile=[[.0719,0],[.072,.004]]
  for(let j=0;j<9;j++){
    const r=.071-j*.0061,y=.0052+(1.-(r/.071)**2)*.009
    profile.push([r,y],[r-.0034,y+.0012],[r-.0046,y-.00063])
  }
  profile.push([.014,.014],[.009,.0145],[.004,.0148],[0,.015])
  const lamp=mesh(shell,lathe(profile,72),mat,.34,.454,0,1,1,1,0,0,-PI/2)
  lamp.castShadow=false
  const glow=halo(shell,.382,.454,0,.59,'#ffb745',.68)
  w.dynamic.push((s,v)=>glow.material.opacity=.68-w.tex.close.value*.49)
}
