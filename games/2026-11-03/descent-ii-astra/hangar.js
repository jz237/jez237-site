/* The game’s actual Pyro mesh in a procedural, lit maintenance bay. */
/* pyre117: finer meshes, made once on load: every triangle becomes level*level triangles on a curved
 * (point-normal) patch, so faceted curves become smooth while hard edges and flat panels stay as they were.
 * The same method as the engine's astra_tessellate.inc; see the notes there. */
window.astraTessellateLevel=window.astraTessellateLevel||(t=>t<4500?3:t<24000?2:1);
window.astraTessellate=window.astraTessellate||function(src,stride,normalAt,encoded,octAt,level,quantum,smooth){
  const count=src.length/stride|0,T=count/3|0;if(level<2||!T||count%3)return null;
  const crease=Math.cos(40*Math.PI/180),pid=new Int32Array(count),map=new Map();
  for(let i=0;i<count;i++){const o=i*stride,k=Math.round(src[o]/quantum)+','+Math.round(src[o+1]/quantum)+','+Math.round(src[o+2]/quantum);let id=map.get(k);if(id===undefined){id=map.size;map.set(k,id);}pid[i]=id;}
  const U=map.size,fn=new Float32Array(T*3),fu=new Float32Array(T*3);
  for(let t=0;t<T;t++){const a=t*3*stride,b=a+stride,c=b+stride,e1x=src[b]-src[a],e1y=src[b+1]-src[a+1],e1z=src[b+2]-src[a+2],e2x=src[c]-src[a],e2y=src[c+1]-src[a+1],e2z=src[c+2]-src[a+2];
    const nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x,l=Math.hypot(nx,ny,nz)||1;fn[t*3]=nx;fn[t*3+1]=ny;fn[t*3+2]=nz;fu[t*3]=nx/l;fu[t*3+1]=ny/l;fu[t*3+2]=nz/l;}
  const start=new Int32Array(U+1),inc=new Int32Array(count);for(let i=0;i<count;i++)start[pid[i]+1]++;for(let u=0;u<U;u++)start[u+1]+=start[u];
  const fill=start.slice(0,U);for(let i=0;i<count;i++)inc[fill[pid[i]]++]=i/3|0;
  const gn=new Float32Array(count*3);
  for(let i=0;i<count;i++){const t=i/3|0,p=pid[i];let sx=0,sy=0,sz=0;
    for(let k=start[p];k<start[p+1];k++){const o=inc[k];if(fu[o*3]*fu[t*3]+fu[o*3+1]*fu[t*3+1]+fu[o*3+2]*fu[t*3+2]<crease)continue;sx+=fn[o*3];sy+=fn[o*3+1];sz+=fn[o*3+2];}
    let l=Math.hypot(sx,sy,sz);if(l<1e-20){sx=fu[t*3];sy=fu[t*3+1];sz=fu[t*3+2];l=1;}gn[i*3]=sx/l;gn[i*3+1]=sy/l;gn[i*3+2]=sz/l;}
  const edges=new Map(),ekey=(a,b)=>a<b?a*U+b:b*U+a;
  for(let t=0;t<T;t++)for(let e=0;e<3;e++){const i=t*3+e,j=t*3+(e+1)%3;if(pid[i]===pid[j])continue;const lo=pid[i]<pid[j]?i:j,hi=lo===i?j:i,k=ekey(pid[i],pid[j]),x=edges.get(k);
    if(!x){edges.set(k,{uses:1,curved:true,lo,hi,t});continue;}
    x.uses++;const da=gn[x.lo*3]*gn[lo*3]+gn[x.lo*3+1]*gn[lo*3+1]+gn[x.lo*3+2]*gn[lo*3+2],db=gn[x.hi*3]*gn[hi*3]+gn[x.hi*3+1]*gn[hi*3+1]+gn[x.hi*3+2]*gn[hi*3+2],df=fu[x.t*3]*fu[t*3]+fu[x.t*3+1]*fu[t*3+1]+fu[x.t*3+2]*fu[t*3+2];
    if(x.uses>2||da<.9995||db<.9995||Math.abs(df)<crease)x.curved=false;}
  const L=level,out=new Float32Array(T*L*L*3*stride),grid=new Float32Array((L+1)*(L+2)/2*stride),idx=(a,b)=>a*(2*L+3-a)/2+b;
  const P=[[0,0,0],[0,0,0],[0,0,0]],G=[[0,0,0],[0,0,0],[0,0,0]],B=[[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[0,0,0]]],curved=[0,0,0],M=[0,0,0],m=[0,0,0],tk=[0,0,0];
  const oct=(u,v,o)=>{let x=u*2-1,y=v*2-1,z=1-Math.abs(x)-Math.abs(y);if(z<0){const ox=x;x=(1-Math.abs(y))*(x>=0?1:-1);y=(1-Math.abs(ox))*(y>=0?1:-1);}const l=Math.hypot(x,y,z)||1;o[0]=x/l;o[1]=y/l;o[2]=z/l;};
  const enc=(n,dst,at)=>{const s=Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])||1;let x=n[0]/s,y=n[1]/s;if(n[2]<0){const ox=x;x=(1-Math.abs(y))*(x>=0?1:-1);y=(1-Math.abs(ox))*(y>=0?1:-1);}dst[at]=x*.5+.5;dst[at+1]=y*.5+.5;};
  let w=0;
  for(let t=0;t<T;t++){const base=t*3*stride;
    for(let k=0;k<3;k++)for(let c=0;c<3;c++){P[k][c]=src[base+k*stride+c];G[k][c]=gn[(t*3+k)*3+c];}
    for(let e=0;e<3;e++){const i=t*3+e,j=t*3+(e+1)%3;curved[e]=0;if(pid[i]===pid[j])continue;const x=edges.get(ekey(pid[i],pid[j]));curved[e]=x&&x.curved&&x.uses===2?1:0;}
    for(let e=0;e<3;e++){const a=e,b=(e+1)%3;for(let s=0;s<2;s++){const f=s?b:a,to=s?a:b,dx=P[to][0]-P[f][0],dy=P[to][1]-P[f][1],dz=P[to][2]-P[f][2],k=curved[e]?dx*G[f][0]+dy*G[f][1]+dz*G[f][2]:0;for(let c=0;c<3;c++)B[e][s][c]=(2*P[f][c]+P[to][c]-k*G[f][c])/3;}}
    for(let c=0;c<3;c++){const E=(B[0][0][c]+B[0][1][c]+B[1][0][c]+B[1][1][c]+B[2][0][c]+B[2][1][c])/6,V=(P[0][c]+P[1][c]+P[2][c])/3;M[c]=E+(E-V)*.5;}
    let g=0;
    for(let a=0;a<=L;a++)for(let b=0;b<=L-a;b++,g++){const w1=a/L,w2=b/L,w0=1-w1-w2,o=g*stride;
      for(let c=0;c<stride;c++)grid[o+c]=w0*src[base+c]+w1*src[base+stride+c]+w2*src[base+2*stride+c];
      for(let c=0;c<3;c++)grid[o+c]=P[0][c]*w0*w0*w0+P[1][c]*w1*w1*w1+P[2][c]*w2*w2*w2+3*B[0][0][c]*w0*w0*w1+3*B[0][1][c]*w0*w1*w1+3*B[1][0][c]*w1*w1*w2+3*B[1][1][c]*w1*w2*w2+3*B[2][0][c]*w2*w2*w0+3*B[2][1][c]*w2*w0*w0+6*M[c]*w0*w1*w2;
      if(smooth){for(let c=0;c<3;c++)m[c]=w0*G[0][c]+w1*G[1][c]+w2*G[2][c];const l=Math.hypot(m[0],m[1],m[2])||1;for(let c=0;c<3;c++)grid[o+normalAt+c]=encoded?m[c]/l*.5+.5:m[c]/l;}
      else if(encoded){m[0]=m[1]=m[2]=0;for(let k=0;k<3;k++){const wk=k===0?w0:k===1?w1:w2;for(let c=0;c<3;c++)m[c]+=(src[base+k*stride+normalAt+c]*2-1)*wk;}const l=Math.hypot(m[0],m[1],m[2])||1;for(let c=0;c<3;c++)grid[o+normalAt+c]=m[c]/l*.5+.5;}
      else{const l=Math.hypot(grid[o+normalAt],grid[o+normalAt+1],grid[o+normalAt+2])||1;for(let c=0;c<3;c++)grid[o+normalAt+c]/=l;}
      if(octAt>=0){m[0]=m[1]=m[2]=0;for(let k=0;k<3;k++){const wk=k===0?w0:k===1?w1:w2;oct(src[base+k*stride+octAt],src[base+k*stride+octAt+1],tk);for(let c=0;c<3;c++)m[c]+=tk[c]*wk;}const l=Math.hypot(m[0],m[1],m[2])||1;m[0]/=l;m[1]/=l;m[2]/=l;enc(m,grid,o+octAt);}
    }
    for(let a=0;a<L;a++)for(let b=0;b<L-a;b++){const q=[idx(a,b),idx(a+1,b),idx(a,b+1),idx(a+1,b),idx(a+1,b+1),idx(a,b+1)],n=a+b<L-1?6:3;for(let k=0;k<n;k++){out.set(grid.subarray(q[k]*stride,q[k]*stride+stride),w);w+=stride;}}
  }
  return out.subarray(0,w);
};
(() => {
  const cv=document.getElementById('hangar'),gl=cv.getContext('webgl',{alpha:false,antialias:true});if(!gl)return;
  const asset=window.astraHull,raw=decodeAstraBase64(asset.data);window.astraHullBytes=raw;
  const hullSrc=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength>>2),hullFine=window.astraTessellate(hullSrc,9,3,false,-1,3,.0005,true)||hullSrc,hullCount=hullFine.length/9;document.getElementById('triangles').textContent=(hullCount/3).toLocaleString();
  function program(v,f){const p=gl.createProgram();for(const[type,src]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
  const bay=program('attribute vec2 pt;varying vec2 uv;void main(){uv=pt;gl_Position=vec4(pt,0.,1.);}',`
  precision highp float;varying vec2 uv;uniform float aspect,clock;
  float stripe(float x,float width){return 1.-smoothstep(width,width+.02,abs(x));}
  void main(){
    vec3 eye=vec3(0.,1.5,14.),ray=normalize(vec3(uv.x*aspect*.48,uv.y*.48-.06,-1.));
    float t=100.;int side=0;
    float floorT=(-3.25-eye.y)/ray.y;if(floorT>0.&&floorT<t){t=floorT;side=1;}
    float backT=(-13.-eye.z)/ray.z;if(backT>0.&&backT<t){t=backT;side=2;}
    float wallT=(sign(ray.x)*11.-eye.x)/ray.x;if(wallT>0.&&wallT<t){t=wallT;side=3;}
    float roofT=(7.-eye.y)/ray.y;if(roofT>0.&&roofT<t){t=roofT;side=4;}
    vec3 p=eye+ray*t;vec2 st=side==1||side==4?p.xz:side==2?p.xy:p.zy;
    vec2 cell=abs(fract(st/vec2(3.,4.))-.5);float groove=smoothstep(.478,.495,max(cell.x,cell.y));
    float bevel=smoothstep(.42,.455,max(cell.x,cell.y))*(1.-groove);
    float grain=fract(sin(dot(floor(st*140.),vec2(127.1,311.7)))*43758.5453);
    vec3 col=vec3(.076,.105,.127)*(1.-groove*.8+bevel*.45)+(grain-.5)*.008;
    float ribs=1.-smoothstep(.12,.18,abs(mod(st.x+1.5,3.)-1.5));col+=ribs*vec3(.018,.028,.035);
    float cyan=0.,amber=0.;
    if(side==2){cyan=(stripe(abs(p.x)-8.1,.045)+stripe(abs(p.x)-4.6,.035))*step(-1.9,p.y)*step(p.y,5.5);amber=stripe(p.y-5.7,.035)*step(abs(p.x),8.5);col*=.75;float door=step(abs(p.x),3.3)*step(abs(p.y-1.),3.9);col=mix(col,vec3(.045,.064,.080),door*.8);col+=stripe(abs(p.x)-3.4,.065)*vec3(.018,.05,.06);}
    if(side==1){cyan=stripe(abs(p.x)-7.,.045);amber=stripe(abs(p.x)-3.7,.04)*(.6+.4*step(.65,fract(p.z*.8)));float grate=step(.6,fract(p.z*3.))*step(abs(p.x),2.5);col*=1.-grate*.24;col+=exp(-.10*dot(p.xz-vec2(0.,3.),p.xz-vec2(0.,3.)))*vec3(.045,.065,.08);col*=1.-.48*exp(-dot(p.xz-vec2(0.,1.),p.xz-vec2(0.,1.))*.08);}
    if(side==3){cyan=stripe(p.y-2.6,.055);amber=stripe(p.y+2.5,.03);col+=stripe(mod(p.z+1.5,5.)-2.5,.22)*vec3(.025,.045,.055);}
    if(side==4){cyan=stripe(abs(p.x)-7.,.08);col*=.6;}
    vec3 glow=cyan*vec3(.17,.64,.79)+amber*vec3(.8,.29,.065);
    float distanceFade=exp(-t*.018);col=(col+glow)*distanceFade;
    col+=vec3(.025,.065,.09)*exp(-abs(uv.x-.55)*4.)*exp(-abs(uv.y-.15)*3.);
    float vignette=1.-smoothstep(.25,1.5,length(uv*vec2(.72,1.)));col*=.55+.45*vignette;
    col=mix(col,vec3(.026,.049,.066),1.-exp(-t*.009));
    col*=1.-(1.-smoothstep(-1.,-.35,uv.y))*.62;
    gl_FragColor=vec4(col,1.);
  }`);
  const ship=program('attribute vec3 pt,norm;attribute vec2 coord;attribute float id;uniform mat3 rot;uniform vec2 scale;uniform float distance,bob;varying mediump vec2 uv;varying highp vec3 normal,position;varying mediump float material;void main(){position=rot*pt-vec3(0.,-.85-bob,distance);normal=rot*norm;uv=coord;material=id;gl_Position=vec4(position.xy*scale,-1.025*position.z-.71,-position.z);}',asset.fragment);
  const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const mesh=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,hullFine,gl.STATIC_DRAW);
  const skin=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,skin);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([115,119,116,255]));
  const U=(p,n)=>gl.getUniformLocation(p,n);let yaw=.72,pitch=.31,distance=13.7,drag=null,spinning=false,last=0,visible=true;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function render(now=performance.now()){
    if(!cv.clientWidth||!cv.clientHeight)return;
    const ratio=Math.min(1.5,devicePixelRatio||1),w=Math.max(1,Math.round(cv.clientWidth*ratio)),h=Math.max(1,Math.round(cv.clientHeight*ratio));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
    for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);
    gl.useProgram(bay);gl.bindBuffer(gl.ARRAY_BUFFER,quad);const at=gl.getAttribLocation(bay,'pt');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);gl.uniform1f(U(bay,'aspect'),w/h);gl.uniform1f(U(bay,'clock'),now*.001);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(at);
    gl.enable(gl.DEPTH_TEST);gl.useProgram(ship);gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bindTexture(gl.TEXTURE_2D,skin);
    for(const[name,n,offset]of[['pt',3,0],['norm',3,3],['coord',2,6],['id',1,8]]){const loc=gl.getAttribLocation(ship,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,36,offset*4);}
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch);gl.uniformMatrix3fv(U(ship,'rot'),false,[a,s*b,-c*b,0,c,s,b,-s*a,c*a]);
    gl.uniform2f(U(ship,'scale'),2.65*Math.min(1,h/w),2.65*Math.min(1,w/h));gl.uniform1f(U(ship,'distance'),distance);gl.uniform1f(U(ship,'bob'),reduced?0:Math.sin(now*.0007)*.07);
    gl.uniform3f(U(ship,'keyLight'),-.5,.9,.7);gl.uniform3f(U(ship,'fillLight'),.9,.15,-.4);gl.uniform1f(U(ship,'exposure'),1.19);gl.drawArrays(gl.TRIANGLES,0,hullCount);
  }
  function spinState(value){spinning=value;document.getElementById('shipSpin')?.setAttribute('aria-pressed',String(value));}
  const api=window.astraHangar={render,reset(){yaw=.72;pitch=.31;distance=13.7;spinState(false);render();},view(v){yaw=({front:0,rear:Math.PI,port:Math.PI/2})[v];pitch=.12;spinState(false);render();},spin(){spinState(!spinning);render();}};
  cv.onpointerdown=e=>{if(e.button!==0)return;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];spinState(false);};
  cv.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.009;pitch=Math.max(-1.2,Math.min(1.35,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];render();}};
  cv.onpointerup=cv.onpointercancel=e=>{drag=null;if(cv.hasPointerCapture(e.pointerId))cv.releasePointerCapture(e.pointerId);};cv.ondblclick=api.reset;
  cv.addEventListener('wheel',e=>{e.preventDefault();distance=Math.max(9.7,Math.min(20,distance+e.deltaY*.008));render();},{passive:false});
  cv.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home')return api.reset();yaw+=(e.key==='ArrowRight')*.16-(e.key==='ArrowLeft')*.16;pitch=Math.max(-1.2,Math.min(1.35,pitch+(e.key==='ArrowDown')*.1-(e.key==='ArrowUp')*.1));render();};
  const im=new Image();im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,skin);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);render();};im.src='data:image/png;base64,'+window.astraSkin;
  new ResizeObserver(()=>render()).observe(cv);new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(cv);
  function animate(now){requestAnimationFrame(animate);if(now-last<33)return;const elapsed=Math.min(.08,(now-last)*.001);last=now;if(document.hidden||document.body.classList.contains("enemy-gallery-open")||!visible||!document.getElementById("loadingScreen").hidden||(!document.body.classList.contains('native-open')&&document.body.classList.contains('flying')))return;if(spinning)yaw+=elapsed*.2;if(!reduced||spinning)render(now);}
  requestAnimationFrame(animate);render();
})();
