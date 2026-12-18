// Six optical paths. Sample both live scenes; there is no movie or loading card.
export const makeCrossing=(drift="")=>`
uniform float route,progress,quiet,sector;
${drift}
vec3 jump(vec2 uv,vec3 source){
 ${drift?'if(quiet<1.5)return passage(uv,source);':''}
 float u=progress, k=sin(3.14159265*u), rush=smoothstep(.0,.44,u)*(1.-smoothstep(.60,1.,u));
 vec2 scale=vec2(aspect,1.), p=(uv-.5)*scale;
 float r=length(p),a=atan(p.y,p.x),f=smoothstep(.21,.79,u);
 float speed=(11.+mod(sector*7.,5.))*u*u*(3.-2.*u);
 vec3 farSide=texture2D(nextFrame,uv).rgb;
 if(quiet==1.)return mix(source,farSide,smoothstep(0.,1.,u));
 vec3 c=vec3(0.);
 float phase=sector*1.53;
 float turn=sin(phase)*k*(.54+1.15*u);
 p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p;
 a+=turn;
 if(route<.5){
 // A curved throat with rings of refracted material. Project axial depth into inverse radius.
 vec2 d=p-(.115+.071*sin(phase))*k*vec2(sin(speed*.67+phase),cos(speed*.49));
 float R=length(d),A=atan(d.y,d.x);
 float z=1./(.086+R), run=z+speed*2.;
 vec2 h=vec2(cos(A+run*.28),sin(A+run*.28));
 float band=noise(h*12.+run*.43)+.36*noise(h*47.+run*.62);
 float ribs=pow(.5+.5*cos(run*4.+band*2.),15.);
 vec3 col=mix(vec3(.012,.17,.63),vec3(.74,.056,.35),.5+.5*cos(3.*A+z+speed));
 vec3 wall=col*(band*band*1.2+ribs*.64+pow(band,7.)*2.)+vec3(.38,.81,1.)*pow(band,14.);
 float gate=.93*(1.-smoothstep(.0,.38,u))+.053+smoothstep(.62,1.,u)*1.24;
 vec2 q=.5+d/scale/max(gate,.18)*.53;
 c=mix(mix(texture2D(img,q).rgb,texture2D(nextFrame,q).rgb,f),wall,smoothstep(gate-.036,gate+.038,R));
 c+=vec3(.32,.81,1.)*.008/(.004+abs(R-gate))*k;
 }else if(route<1.5){
 // Continuous Doppler burn: angular lanes, different radial lengths per star.
 c=mix(texture2D(img,.5+(uv-.5)*(1.-u*.84)).rgb,texture2D(nextFrame,.5+(uv-.5)*(1.84-u*.84)).rgb,f)*(.97-.71*rush);
 for(int i=0;i<3;i++){
 float lane=a*(101.+float(i)*34.),v=hash(vec2(floor(lane),float(i)));
 float streak=fract(log(r+.001)*.32-speed*(.17+v*.13)+v*9.);
 c+=mix(vec3(.12,.45,1.),vec3(.95,.8,.46),v)*pow(max(0.,1.-abs(fract(lane)-.5)*3.),3.)*smoothstep(.5-.43*k,.98,streak)*k*3.*smoothstep(.03,.37,r);
 }
 c+=vec3(.27,.57,1.)*.014*k/(.012+r);
 }else if(route<2.5){
 // Grazing a dark lens, inverted caustics and a slingshot out of the orbital plane.
 vec2 off=vec2(2.7*(u-.5),-.16+.23*sin(u*3.14)),d=p-off;
 float R=length(d),b=1.-.12*k/(R*R+.001);
 vec2 q=.5+(off+d*b)/scale;
 c=mix(texture2D(img,q).rgb,texture2D(nextFrame,q).rgb,smoothstep(.2,.72,u+.11*sin(a)));
 c+=vec3(.88,.35,.08)*.02*k/(.003+abs(R-.32*k));
 c*=smoothstep(.277*k,.315*k+.001,R);
 c+=vec3(.94,.65,.31)*exp(-abs(d.y+.17*d.x)*53.)*k*exp(-abs(d.x)*2.);
 }else if(route<3.5){
 // A prism disassembles the view, then all facets agree on a single future.
 vec2 grid=p*vec2(5.,5.7735);grid.x+=grid.y*.5;
 vec2 cell=floor(grid);float tri=step(1.,fract(grid.x)+fract(grid.y));
 float id=hash(cell+tri*71.);
 float b=(id-.5)*k*2.7;
 vec2 q=.5+mat2(cos(b),sin(b),-sin(b),cos(b))*p/scale*(1.-.6*k*id);
 vec2 split=vec2(.011*k,0.);
 float pick=smoothstep(.21,.81,u+(id-.5)*.74*k);
 c=mix(texture2D(img,q).rgb,texture2D(nextFrame,q).rgb,pick);
 c.r=mix(texture2D(img,q+split).r,texture2D(nextFrame,q+split).r,pick);
 vec2 e=abs(fract(grid)-.5);
 c+=vec3(.33,.84,1.)*k*.38*smoothstep(.482,.5,max(max(e.x,e.y),abs(fract(grid.x+grid.y)-.5)));
 }else if(route<4.5){
 // Space folds like a paper map. Strips on alternate sides pivot in opposite directions.
 float y=p.y+.28*p.x,fold=abs(fract(3.*y+.5)-.5);
 float line=p.x+.33*p.y+(u-.5)*(aspect+1.4);
 vec2 q=uv;q.x+=k*fold*sign(line)*.51;q.y+=k*.055*cos(p.x*9.);
 c=mix(texture2D(img,q).rgb,texture2D(nextFrame,q).rgb,smoothstep(-.018,.018,line))*(1.-k*.68*fold);
 c+=vec3(1.,.55,.18)*k*(.008/(.01+abs(line))+.28*pow(fold*2.,24.));
 }else{
 // A square hyperbolic lattice with successive planes rotating out of phase.
 float phi=a+speed*.34+.37*sin(3.*r-speed*.57);
 vec2 d=abs(vec2(cos(phi),sin(phi)))*r;
 float rad=max(d.x,d.y),z=log(.01+rad)*4.-speed*2.;
 vec2 grid=vec2(min(d.x,d.y)/(rad+.001)*16.,z);
 vec2 h=abs(fract(grid)-.5);
 vec3 col=mix(vec3(.016,.135,.56),vec3(.08,.87,.47),.5+.5*cos(z*.6));
 c=mix(source,farSide,f)*(.96-.87*rush)+col*rush*(.13+pow(max(h.x,h.y)*2.,12.)*1.4);
 c+=vec3(.5,.88,1.)*.015*k/(.008+rad);
 }
 vec3 variant=mod(sector,3.)<1.?c:mod(sector,3.)<2.?c.brg:c.gbr;
 return mix(mix(source,farSide,f),mix(c,variant,.87*rush),smoothstep(0.,.18,k));
}
`

export const crossing=makeCrossing()
