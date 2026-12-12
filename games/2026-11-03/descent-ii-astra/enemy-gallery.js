/* Shared enemy inspection: separate Overload and Descent collections, lazy assets. */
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
  'use strict';
  const galleries={
    overload:{button:'enemiesStart',label:'OVERLOAD BESTIARY',asset:'enemy',version:29,global:'astraEnemyCatalog',source:'Overload records · Armor is the base value before difficulty scaling.'},
    descent:{button:'descentEnemiesStart',label:'DESCENT ROBOT ARCHIVE',asset:'descent',version:30,global:'astraDescentCatalog',source:'Original robot models with Astra refits. Armor and scores come from the Descent II / Vertigo records used by Astra, including their legacy Descent I roster.'}
  };
  if(!document.getElementById(galleries.overload.button))return;
  let active='overload';const remembered={overload:{index:0,filter:'All'},descent:{index:0,filter:'All'}},catalogRequests={};
  const $=id=>document.getElementById(id),cache=new Map(),pending=new Map();
  let dialog,canvas,gl,program,locations,frame=0,last=0,token=0,index=0,batches=[],textures=[],catalog=[],open=false;
  let yaw=-.35,pitch=.16,distance=2.8,rotating=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,fullCatalog=[];
  const state={index:0,id:null,ready:false,frames:0,error:null};
  function text(id,value){$(id).textContent=value;}
  function loadScript(url){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=()=>{s.remove();resolve();};s.onerror=()=>{s.remove();reject(Error('Unable to load this exhibit. Check your connection and try again.'));};document.head.append(s);});}
  function receive(group,key,data){const tag=group+'|'+key;if(!pending.has(tag))return;cache.delete(tag);cache.set(tag,data);while(cache.size>10)cache.delete(cache.keys().next().value);pending.get(tag).resolve(data);pending.delete(tag);}
  window.astraEnemyParcel=(key,data)=>receive('overload',key,data);
  window.astraDescentParcel=(key,data)=>receive('descent',key,data);
  function parcel(key,group){const tag=group+'|'+key;if(cache.has(tag)){const value=cache.get(tag);cache.delete(tag);cache.set(tag,value);return Promise.resolve(value);}if(pending.has(tag))return pending.get(tag).promise;
    let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});pending.set(tag,{promise,resolve,reject});const config=galleries[group];
    loadScript(config.asset+'-assets/'+key+'.js?v='+config.version).then(()=>{if(pending.has(tag)){pending.get(tag).reject(Error('Incomplete exhibit data.'));pending.delete(tag);}}).catch(e=>{pending.get(tag)?.reject(e);pending.delete(tag);});return promise;
  }
  function initUI(){
    dialog=document.createElement('dialog');dialog.id='enemyGallery';dialog.setAttribute('aria-labelledby','enemyTitle');
    dialog.innerHTML=`<div class="enemy-shell"><header class="enemy-top"><div><span id="enemyKicker" class="enemy-kicker"></span><h2 id="enemyTitle">Robot archive</h2></div><button id="enemyClose">Back to showroom <span aria-hidden="true">×</span></button></header><div id="enemyCollectionBar" hidden><label>COLLECTION<select id="enemyCollection"><option>All</option><option>Descent I</option><option>Descent II</option><option>Vertigo</option></select></label><span>ONE ROBOT AT A TIME / ASTRA REFIT</span></div><div class="enemy-body"><section class="enemy-stage" aria-label="Enemy model viewer"><canvas id="enemyCanvas" tabindex="0" aria-label="Drag to rotate the enemy; scroll to zoom; double-click to reset. Arrow keys rotate; plus and minus zoom."></canvas><div class="enemy-stage-label"><span id="enemyCategory"></span><span id="enemyCount"></span></div><p id="enemyStatus" role="status" aria-live="polite"></p><div class="enemy-view-tools"><button id="enemySpin" aria-pressed="true">Pause rotation</button><button id="enemyZoomIn" aria-label="Zoom in">＋</button><button id="enemyZoomOut" aria-label="Zoom out">−</button><button id="enemyReset">Reset view</button></div><span class="enemy-hint">DRAG TO ROTATE · SCROLL TO ZOOM · DOUBLE-CLICK TO RESET</span></section><aside class="enemy-dossier"><button id="enemyInfoToggle" aria-expanded="true" aria-controls="enemyInfo">Dossier <span>⌄</span></button><div id="enemyInfo"><p id="enemyDescription"></p><dl id="enemyFacts"></dl><div id="enemyTraits"></div><small id="enemySource" class="enemy-source"></small></div></aside></div><footer class="enemy-navigation"><button id="enemyPrev" aria-label="Previous enemy">← Previous</button><label>SELECT ROBOT<select id="enemySelect"></select></label><button id="enemyNext" aria-label="Next enemy">Next →</button></footer></div>`;
    document.body.append(dialog);canvas=$('enemyCanvas');
    $('enemyClose').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    // Keep showroom keys out of the native flight/terminal handlers.
    dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}e.stopPropagation();});
    $('enemyCollection').onchange=()=>{remembered[active].filter=$('enemyCollection').value;filterCatalog();select(0);};
    $('enemyPrev').onclick=()=>select(index-1);$('enemyNext').onclick=()=>select(index+1);$('enemySelect').onchange=e=>select(+e.target.value);
    $('enemySpin').onclick=()=>{rotating=!rotating;syncSpin();};$('enemyZoomIn').onclick=()=>zoom(-.35);$('enemyZoomOut').onclick=()=>zoom(.35);$('enemyReset').onclick=reset;
    $('enemyInfoToggle').onclick=()=>{const hidden=!$('enemyInfo').hidden;$('enemyInfo').hidden=hidden;$('enemyInfoToggle').setAttribute('aria-expanded',String(!hidden));};
    canvas.onpointerdown=e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.clientY-drag.y)*.009));drag.x=e.clientX;drag.y=e.clientY;rotating=false;syncSpin();};
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;};canvas.ondblclick=reset;
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*.0025);},{passive:false});
    canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){e.preventDefault();rotating=false;syncSpin();if(e.key==='Home')reset();else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?-.25:.25);else {yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.key==='ArrowUp'?-.1:e.key==='ArrowDown'?.1:0)));}}};
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();state.ready=false;state.error='Graphics context interrupted';cancelAnimationFrame(frame);text('enemyStatus','Graphics interrupted. Close and reopen the exhibit to reload.');});
    canvas.addEventListener('webglcontextrestored',()=>{gl=null;program=null;batches=[];textures=[];if(open){try{initGL();select(index);frame=requestAnimationFrame(draw);}catch(e){error(e);}}});
  }
  function syncSpin(){text('enemySpin',rotating?'Pause rotation':'Rotate');$('enemySpin').setAttribute('aria-pressed',String(rotating));}
  function reset(){yaw=-.35;pitch=.16;distance=2.8;}
  function zoom(delta){distance=Math.max(1.9,Math.min(6,distance+delta));}
  function error(e){state.error=e.message;state.ready=false;text('enemyStatus',e.message);}
  function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error('The enemy viewer could not initialize: '+message);}return s;}
  function initGL(){
    if(program&&!gl.isContextLost())return;
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false});if(!gl||gl.isContextLost())throw Error('3D graphics are unavailable. Please reopen the gallery after graphics recover.');
    const vs=compile(gl.VERTEX_SHADER,`attribute vec3 position,normal;attribute float handedness;attribute vec2 uv,tangent;uniform mat3 rotation;uniform float distance,aspect;varying highp vec3 P,N,T;varying highp vec2 UV;varying mediump float H;
    vec3 oct(vec2 p){p=p*2.-1.;vec3 n=vec3(p,1.-abs(p.x)-abs(p.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*sign(n.xy);return normalize(n);}
    void main(){P=rotation*position-vec3(0.,0.,distance);N=rotation*(normal*2.-1.);T=rotation*oct(tangent);H=handedness*2.-1.;UV=uv;gl_Position=vec4(P.x*2.25/aspect,P.y*2.25,-1.006689*P.z-.200669,-P.z);}`);
    const fs=compile(gl.FRAGMENT_SHADER,`precision highp float;varying highp vec3 P,N,T;varying highp vec2 UV;varying mediump float H;uniform sampler2D coat,detail;
    vec3 light(vec3 n,vec3 v,vec3 l,vec3 base,float metal,float rough,vec3 tint){vec3 h=normalize(l+v);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),nh=max(dot(n,h),0.);float a=max(.09,rough*rough),a2=a*a,d=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*d*d),k=(rough+1.)*(rough+1.)/8.;float G=nv/(nv*(1.-k)+k)*nl/(nl*(1.-k)+k);vec3 F=mix(vec3(.045),base,metal)+(1.-mix(vec3(.045),base,metal))*pow(1.-max(dot(h,v),0.),5.);return ((1.-F)*base*(1.-metal)*.75+F*D*G/max(.04,4.*nv*nl))*nl*tint;}
    void main(){vec4 c=texture2D(coat,UV),d=texture2D(detail,UV);vec3 n=normalize(N),t=normalize(T-n*dot(n,T)),b=normalize(cross(n,t))*H;vec2 xy=(d.rg*2.-1.)*.82;n=normalize(t*xy.x+b*xy.y+n*sqrt(max(.05,1.-dot(xy,xy))));vec3 v=normalize(-P);float metal=d.b,rough=max(.24,d.a);vec3 base=pow(c.rgb,vec3(1.6));vec3 color=base*(.32+.15*max(n.y,0.))+light(n,v,normalize(vec3(-.6,.8,1.1)),base,metal,rough,vec3(3.8,3.6,3.3))+light(n,v,normalize(vec3(.9,.05,.5)),base,metal,rough,vec3(.9,1.7,2.3));float rim=pow(1.-max(dot(n,v),0.),3.);color+=base*rim*.35+vec3(.06,.15,.19)*rim+max(c.rgb,vec3(.12,.23,.25))*c.a*1.6;gl_FragColor=vec4(pow(color/(1.+color*.65),vec3(.65)),1.);}`);
    program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('The enemy viewer shader could not link.');
    locations={};for(const name of ['position','normal','handedness','uv','tangent'])locations[name]=gl.getAttribLocation(program,name);
    for(const name of ['rotation','distance','aspect','coat','detail'])locations[name]=gl.getUniformLocation(program,name);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
  }
  function dispose(){if(gl&&!gl.isContextLost()){for(const b of batches)gl.deleteBuffer(b.buffer);for(const t of textures)gl.deleteTexture(t);}batches=[];textures=[];}
  function texture(encoded){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{if(!open||!gl||gl.isContextLost()){resolve(null);return;}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);resolve(t);};img.onerror=()=>reject(Error('Unable to decode this robot’s materials.'));img.src='data:image/png;base64,'+encoded;});}
  async function mesh(data){const str=atob(data),bytes=new Uint8Array(str.length);for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
  async function select(next){
    if(!catalog.length||!open)return;const request=++token,group=active;index=((Math.trunc(next)%catalog.length)+catalog.length)%catalog.length;const item=catalog[index];Object.assign(state,{index,id:item.id,group,collection:remembered[group].filter,ready:false,error:null});remembered[group].index=index;dispose();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);reset();
    text('enemyTitle',item.name);text('enemyCategory',item.category);text('enemyCount',String(index+1).padStart(2,'0')+' / '+catalog.length);$('enemySelect').value=index;
    text('enemyDescription',item.description);const facts=$('enemyFacts');facts.replaceChildren();
    const entries=group==='descent'?[['Collection',item.collection],['Role',item.role],['Armament',item.weapons],['Base armor',item.armor.toLocaleString()],['Score',item.score.toLocaleString()]]:[['Model',item.model],['Role',item.role],['Armament',item.weapons],['Threat',item.threat],['Base armor',item.armor===null?'Not recorded':item.armor.toLocaleString()]];
    for(const [key,value] of entries){const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;row.append(dt,dd);facts.append(row);}
    $('enemyTraits').replaceChildren(...item.traits.map(label=>{const span=document.createElement('span');span.textContent=label;return span;}));text('enemyStatus','Loading '+item.name+'…');
    const created=[],nextBatches=[];
    try{
      const pack=await parcel(item.id,group);if(request!==token||!open)return;
      const [bytes,mats]=await Promise.all([mesh(pack.mesh),Promise.all(pack.materials.map(m=>parcel('material-'+m,group)))]);if(request!==token||!open)return;
      const materialMap=new Map();
      // Upload sequentially so stale requests and errors can release every GPU resource.
      for(let n=0;n<mats.length;n++){const coat=await texture(mats[n].coat);if(coat)created.push(coat);const detail=await texture(mats[n].detail);if(detail)created.push(detail);materialMap.set(pack.materials[n],[coat,detail]);if(request!==token||!open){for(const t of created)gl.deleteTexture(t);return;}}
      const view=new DataView(bytes),count=view.getUint32(0,true);let offset=4;
      if(count>1000)throw Error('Invalid model data.');
      for(let n=0;n<count;n++){const mat=view.getUint32(offset,true),vertices=view.getUint32(offset+8,true);offset+=12;if(vertices<3||offset+vertices*44>bytes.byteLength||!materialMap.has(mat))throw Error('Incomplete model data.');const raw=new Float32Array(bytes,offset,vertices*11),v=window.astraTessellate(raw,11,3,true,9,window.astraTessellateLevel(vertices/3),.0002)||raw;const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);nextBatches.push({buffer,vertices:v.length/11,maps:materialMap.get(mat)});offset+=vertices*44;}
      batches=nextBatches;textures=created;state.ready=true;text('enemyStatus','');canvas.setAttribute('aria-label',item.name+'. Drag to rotate; scroll to zoom; double-click to reset.');
    }catch(e){for(const t of created)gl?.deleteTexture(t);for(const b of nextBatches)gl?.deleteBuffer(b.buffer);if(request===token&&open)error(e);}
  }
  function draw(now){
    if(!open)return;frame=requestAnimationFrame(draw);if(document.hidden||now-last<32)return;const dt=Math.min(.05,(now-last)*.001);last=now;if(!state.ready)return;
    const r=canvas.getBoundingClientRect(),ratio=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.min(1920,Math.round(r.width*ratio))),h=Math.max(1,Math.min(1440,Math.round(r.height*ratio)));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
    if(rotating&&!drag)yaw+=dt*.16;const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch);
    gl.uniformMatrix3fv(locations.rotation,false,new Float32Array([a,s*b,-c*b,0,c,s,b,-s*a,c*a]));gl.uniform1f(locations.distance,distance);gl.uniform1f(locations.aspect,r.width/r.height);gl.uniform1i(locations.coat,0);gl.uniform1i(locations.detail,1);
    for(const batch of batches){gl.bindBuffer(gl.ARRAY_BUFFER,batch.buffer);for(const [name,size,offset] of [['position',3,0],['normal',3,12],['handedness',1,24],['uv',2,28],['tangent',2,36]]){gl.enableVertexAttribArray(locations[name]);gl.vertexAttribPointer(locations[name],size,gl.FLOAT,false,44,offset);}for(let n=0;n<2;n++){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,batch.maps[n]);}gl.drawArrays(gl.TRIANGLES,0,batch.vertices);}
    state.frames++;
  }
  function filterCatalog(){
    const filter=remembered[active].filter;catalog=fullCatalog.filter(item=>filter==='All'||item.collection===filter);
    $('enemySelect').replaceChildren(...catalog.map((item,i)=>new Option(item.name+(item.category==='Archive prototype'?' · Archive':''),i)));
    $('enemyCollection').value=filter;
  }
  async function show(group='overload'){
    if(open){if(active===group)return;close();}active=group;const config=galleries[group];if(!dialog)initUI();open=true;catalog=[];fullCatalog=[];const opening=++token;
    document.body.classList.add('enemy-gallery-open');dialog.showModal();$('enemyClose').focus();syncSpin();state.ready=false;state.error=null;state.group=group;
    text('enemyKicker','SHOWROOM / '+config.label);text('enemyTitle','Robot archive');text('enemyCategory','');text('enemyCount','');text('enemySource',config.source);text('enemyDescription','');$('enemyFacts').replaceChildren();$('enemyTraits').replaceChildren();$('enemySelect').replaceChildren();$('enemyCollectionBar').hidden=group!=='descent';text('enemyStatus','Opening robot archive…');
    try{initGL();if(!catalogRequests[group])catalogRequests[group]=loadScript(config.asset+'-catalog.js?v='+config.version).catch(e=>{delete catalogRequests[group];throw e;});await catalogRequests[group];if(!open||opening!==token)return;
      fullCatalog=window[config.global];filterCatalog();await select(remembered[group].index);if(open&&active===group){last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}
    }catch(e){if(open&&active===group)error(e);}
  }
  function close(){if(!open)return;open=false;++token;state.ready=false;cancelAnimationFrame(frame);drag=null;dispose();if(gl&&!gl.isContextLost())gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);dialog.close();document.body.classList.remove('enemy-gallery-open');document.getElementById(galleries[active].button).focus();}
  for(const [group,config] of Object.entries(galleries)){const button=document.getElementById(config.button);if(button)button.onclick=()=>show(group);}
  window.astraEnemies={open:()=>show('overload'),close,select,state,get count(){return catalog.length;}};
  window.astraDescentEnemies={open:()=>show('descent'),close,select,state,get count(){return catalog.length;},get total(){return fullCatalog.length;}};
})();
