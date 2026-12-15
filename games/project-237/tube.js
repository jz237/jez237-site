/* Morrow Color • shadow mask receiver
   The visible glass is a convex mesh. The picture plane beneath it carries
   RGB spot spread, interlaced raster, horizontal sync and weak antenna ghosts. */
(() => {
'use strict';
const vs = `
  varying vec2 face;
  varying vec3 eye;
  varying vec3 norm;
  void main(){
    vec4 p = modelViewMatrix*vec4(position,1.);
    norm = normalMatrix * normal;
    face = uv;
    eye = -p.xyz;
    gl_Position=projectionMatrix*p;
  }
`;
const fs = `
  uniform sampler2D video, control;
  uniform float time, gain, warmth, beam, vhs, switched, salt, mask, heightPx, calm;
  uniform vec2 tilt;
  varying vec2 face;
  varying vec3 eye;
  varying vec3 norm;
  float hash(vec2 s){
    vec3 p=fract(vec3(s.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float bb(float a,float b,float x){return 1.-smoothstep(a,b,x);}
  void main(){
    vec2 q=face*2.-1.;
    vec2 p=q*(1.+.027*dot(q,q))*.478+.5;
    float edge=length(max(abs(q)-vec2(.856,.804),0.)/vec2(.144,.196));
    float alpha=bb(.985,1.,edge);
    float r2=dot(q,q);
    float f=floor(time*30.);
    float l=floor(p.y*484.);
    float rand=hash(vec2(l,f));
    float envelope=1.-gain;
    float tear=pow(max(0.,sin(p.y*24.+time*9.+3.*sin(time))),11.);
    float head=bb(.0,.033,p.y);
    float roll=fract(p.y*.85-time*.27);
    float h=(rand-.5)*(.00075+.1*envelope*envelope+.001*vhs+head*.05*vhs)
      + tear*(.035*envelope+.0014*vhs)
      + .0012*vhs*sin(24.*p.y+time)
      + (hash(vec2(1.2,f))-.5)*.0017;
    p.x+=h;
    p.y+=.0006*sin(time*5.)+.0008*mod(f,2.);
    p.y=fract(p.y+switched*.47+(hash(vec2(f,4.))-.5)*.003*envelope);
    float gap=.00078+.00135*vhs+.001*abs(q.x)+envelope*.006;
    vec3 v=texture2D(video,p).rgb;
    vec3 a=texture2D(video,p-vec2(gap,0.)).rgb;
    vec3 b=texture2D(video,p+vec2(gap,0.)).rgb;
    vec3 rgb=mix(v,vec3(a.r,v.g,b.b),.6);
    vec3 soft=(a+b+texture2D(video,p+vec2(.0,.002)).rgb+texture2D(video,p-vec2(.0,.002)).rgb)*.25;
    rgb=mix(rgb,soft,.16+.14*vhs);
    vec3 ghost=texture2D(video,p-vec2(.011+vhs*.01,.0009)).rgb;
    rgb+=ghost*(.022+.09*envelope)+.093*pow(soft,vec3(3.));
    float brightness=dot(rgb,vec3(.299,.587,.114));
    rgb=mix(vec3(brightness),rgb,1.11-.92*envelope-.07*vhs);
    float snow=hash(floor(gl_FragCoord.xy*vec2(.71,.76))+vec2(f,1.17*f+salt));
    float hard=hash(vec2(floor(p.x*318.),l)+f);
    vec3 whiteNoise=mix(vec3(.014+.83*snow*hard+.26*rand),vec3(.062+.15*snow+.04*rand),calm);
    rgb=mix(rgb,whiteNoise,clamp(pow(envelope,.76),0.,1.));
    vec4 status=texture2D(control,q*(1.+.027*dot(q,q))*.478+.5);
    rgb=mix(rgb,status.rgb,status.a);
    rgb+=vec3((snow-.5)*(.045+.08*vhs)+(rand-.5)*(.017+.02*vhs));
    float grating=.5+.5*cos(6.28318*(face.y*min(243.,heightPx*.385)+.5*mod(f,2.)));
    vec3 triad=cos(gl_FragCoord.x*2.094395+vec3(0.,2.094,4.188));
    rgb*=1.+mask*(triad*.041+vec3(.035-grating*.127));
    rgb*=1.-.088*r2-.074*edge;
    rgb*=.991+.009*sin(time*82.)-.024*bb(0.,.083,abs(roll-.5));
    rgb*=vec3(1.024,.999,1.018)*warmth;
    rgb+=vec3(.015,.023,.029)*warmth;
    rgb*=bb(beam-.012,beam,abs(q.y));
    rgb+=vec3(.65,.77,1.)*bb(0.,.018,abs(q.y))*max(0.,1.-beam)*smoothstep(.0,.05,warmth);
    vec3 n=normalize(norm);
    vec3 ray=reflect(-normalize(eye),n);
    vec2 r=ray.xy+tilt*.013;
    float gloss=.013+pow(1.-abs(dot(n,normalize(eye))),1.3)*.21;
    float light=exp(-pow(abs(r.x+.635)*20.,2.))*bb(.028,.153,abs(r.y-.06));
    float blinds=bb(.06,.15,abs(r.x-.58))*bb(.14,.27,abs(r.y-.21))*(.48+.52*sin(r.y*145.));
    vec3 spec=gloss*vec3(.68,.81,1.)+light*vec3(.17,.093,.039)+blinds*vec3(.015,.028,.045);
    rgb+=spec;
    rgb*=1.-.34*smoothstep(.945,1.,max(abs(q.x),abs(q.y)));
    gl_FragColor=vec4(rgb,alpha*smoothstep(0.,.055,warmth));
  }
`;
function init(el,source,display) {
  let lost=false;
  const opts={canvas:el,alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:false};
  const context=el.getContext('webgl2',opts);
  if(!context)throw Error('WebGL2 unavailable');
  const renderer=new THREE.WebGLRenderer({...opts,context});
  renderer.setClearColor(0x000000,0);
  const scene=new THREE.Scene(), D=906;
  const camera = new THREE.PerspectiveCamera(2*Math.atan(261/D)*180/Math.PI,660/522,1,2200);
  camera.position.z=D;
  const chassis=window.chassis237(scene,D);
  Object.assign(el.style,{left:'234px',top:'12px',width:'972px',height:'828px'});
  const geo=new THREE.PlaneGeometry(1,1,84,70),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)*2,y=pos.getY(i)*2;
    const z=45*(1.-.93*x*x-.72*y*y),k=(D-z)/D;
    pos.setXYZ(i,k*x*(319-15*y*y),k*(y*(249-20*x*x)-2),z)
  }
  geo.computeVertexNormals();
  const texture=new THREE.CanvasTexture(source);
  texture.generateMipmaps=false;
  texture.minFilter=texture.magFilter=THREE.LinearFilter;
  const ui=new THREE.CanvasTexture(display);
  ui.generateMipmaps=false;ui.minFilter=ui.magFilter=THREE.LinearFilter;
  const uniforms={video:{value:texture},control:{value:ui},tilt:{value:new THREE.Vector2()}};
  for(const name of ['time','gain','warmth','beam','vhs','switched','salt','mask','heightPx','calm']) uniforms[name]={value:1};
  const material=new THREE.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,transparent:true});
  scene.add(new THREE.Mesh(geo,material));
  el.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  el.addEventListener('webglcontextrestored',()=>{lost=false;texture.needsUpdate=true});
  let oldWidth=0;
  return {
    type:'Three.js',resize(zoom,scale){
      const width=Math.round(Math.max(640,Math.min(zoom?1672:1152,scale*660*(devicePixelRatio||1)*1.27)));
      if(width===oldWidth)return;
      oldWidth=width;
      renderer.setSize(Math.round(width*972/660),Math.round(width*828/660),false);
      uniforms.heightPx.value=width*495/660;
    },
    draw(s){
      if(lost)return;
      for(const k of ['time','gain','warmth','beam','vhs','switched','salt','mask'])uniforms[k].value=s[k];
      uniforms.tilt.value.set(s.mx,s.my);
      uniforms.calm.value=s.still?1:0;
      if(s.still){
        uniforms.time.value=0;uniforms.switched.value=0;uniforms.tilt.value.set(0,0)
      }
      texture.needsUpdate=true;ui.needsUpdate=true;
      chassis(s,camera);
      renderer.render(scene,camera);
    }
  };
}
function fallback(el,src,display){
  const c=el.getContext('2d'),w=el.width,h=el.height,b=document.createElement('canvas');
  b.width=260;b.height=176;
  const noise=b.getContext('2d'),d=noise.createImageData(260,176);
  let reduced=false;
  return {type:'Canvas',resize(){},draw(s){
    c.clearRect(0,0,w,h);if(!s.warmth)return;
    c.save();c.scale(w/660,h/522);c.beginPath();c.moveTo(21,62);c.quadraticCurveTo(23,34,52,28);c.quadraticCurveTo(330,-5,613,28);c.quadraticCurveTo(638,34,640,62);c.quadraticCurveTo(662,250,638,460);c.quadraticCurveTo(637,486,610,492);c.quadraticCurveTo(330,528,50,492);c.quadraticCurveTo(25,487,23,460);c.quadraticCurveTo(1,250,21,62);c.clip();
    c.globalAlpha=s.warmth;c.drawImage(src,11,13,638,493);
    if(!s.still||!reduced){
      for(let j=0;j<d.data.length;j+=4){const v=s.still?19+45*Math.random():215*Math.random();d.data[j]=d.data[j+1]=d.data[j+2]=v;d.data[j+3]=255}
      noise.putImageData(d,0,0);reduced=s.still
    }
    c.globalAlpha=Math.max(.03,1-s.gain);c.drawImage(b,0,0,660,522);
    c.globalAlpha=1;c.drawImage(display,11,13,638,493);
    c.globalAlpha=.135*s.mask;c.fillStyle='#02030a';
    for(let j=0;j<522;j+=2.38)c.fillRect(0,j,660,.8);
    c.restore()
  }}
}
window.createTube237=(el,source,display)=>{
  try{return init(el,source,display)}
  catch(err){
    console.warn('Using 2D receiver',err.message);
    const fresh=el.cloneNode(false);el.replaceWith(fresh);
    return fallback(fresh,source,display)
  }
};
})();
