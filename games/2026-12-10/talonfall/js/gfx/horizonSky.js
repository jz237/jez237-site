import * as T from '../../vendor/three.module.min.js?v=16';
const smooth=T.MathUtils.smoothstep;

export function skyAndSea(scene,noise){
  const U={noiseMap:{value:noise},clock:{value:0},orbit:{value:0},storm:{value:0},deep:{value:0},frost:{value:0},dawn:{value:0},glint:{value:0}};
  const common=`
    uniform sampler2D noiseMap;
    uniform float clock,orbit,storm,deep,frost,dawn,glint;
    float n(vec2 p){return texture2D(noiseMap,p).r;}
    float fb(vec2 uv){
      return .49*n(uv)+.26*n(uv*2.2)+.16*n(uv*4.6)+.09*n(uv*9.7);
    }
    vec3 sun=normalize(vec3(.26,.115,-1.));
    vec3 horizon(vec3 d) {
      float high=smoothstep(-.27,.42,d.y);
      vec3 sky=mix(vec3(1.4,.52,.24),vec3(.034,.22,.51),high);
      sky=mix(sky,mix(vec3(.45,.84,.96),vec3(.014,.12,.34),high),dawn);
      return mix(sky,mix(vec3(.34,.46,.57),vec3(.044,.061,.115),high),storm);
    }
  `;
  const sky=new T.Mesh(new T.SphereGeometry(545,40,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:U,
    vertexShader:`varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:common+`
    varying vec3 ray;
    vec3 planet(vec3 d){
      // Ray-sphere intersection for a curved limb, terminator, atmosphere and moving cloud cover.
      vec3 center=normalize(vec3(-.43,-.64,-1.)) * 1.31;
      float k=dot(d,center), delta=k*k-dot(center,center)+1.;
      vec2 starUV=d.xy/(1.25+abs(d.z));
      vec2 px=starUV*460.;
      float stars=step(.995,fract(sin(dot(floor(px),vec2(13.83,54.21)))*37518.349));
      float neb=fb(starUV*1.5)*(1.-smoothstep(.0,.54,abs(d.x+d.y*.7-.57)));
      vec3 col=vec3(.002,.003,.017)+vec3(.08,.02,.2)*neb;
      col+=stars*pow(max(0.,1.-length(fract(px)-.5)*1.6),3.)*3.;
      if(k>0.)col+=vec3(.07,.37,1.3)*exp(-abs(delta)*16.);
      if(delta>0. && k>0.){
        vec3 p=normalize(d*(k-sqrt(delta))-center);
        vec2 uv=vec2(atan(p.z,p.x)*.75,asin(p.y)*1.04)+vec2(clock*.00065,0.);
        float light=smoothstep(-.13,.36,dot(p,normalize(vec3(1.,.46,.25))));
        float land=fb(uv*.78+.023*fb(uv*3.));
        vec3 sea=mix(vec3(.002,.033,.18),vec3(.019,.32,.61),smoothstep(.39,.56,land));
        vec3 rock=mix(vec3(.026,.16,.087),vec3(.55,.39,.18),smoothstep(.56,.68,land));
        float cloud=smoothstep(.48,.7,fb(uv*vec2(.93,1.91)+vec2(.68+clock*.0012,.035*sin(uv.x*9.))));
        vec3 surface=mix(sea,rock,smoothstep(.543,.56,land));
        vec3 cities=vec3(1.4,.58,.08)*step(.785,n(uv*17.))*smoothstep(.56,.58,land);
        vec3 earth=mix(surface*.045+cities,mix(surface,vec3(.98,1.,1.),cloud),light);
        float rim=pow(1.-max(0.,dot(p,-d)),3.);
        col=earth+vec3(.09,.34,.94)*rim*2.4;
      }
      // A far moon with a tilted ring plane beyond the atmospheric limb.
      vec3 moon=normalize(vec3(.57,.21,-1.));
      vec3 axisX=normalize(cross(moon,vec3(.34,1.,0.))),axisY=cross(axisX,moon);
      vec2 uvM=vec2(dot(d,axisX),dot(d,axisY));
      float radius=length(uvM),ring=length(uvM*vec2(1.,3.7));
      if(dot(d,moon)>.95){
        if(radius<.078){
          vec3 norm=vec3(uvM/.078,sqrt(1.-pow(radius/.078,2.)));
          col=mix(vec3(.28,.1,.19),vec3(.98,.57,.22),.55+.34*sin(uvM.y*460.))*(.14+max(0.,dot(norm,normalize(vec3(1.,.6,.24)))));
        }
        if(ring>.095&&ring<.16&&(radius>=.078||uvM.y<0.)){
          col+=vec3(.86,.51,.27)*(.56+.24*sin(ring*930.))*(1.-.75*smoothstep(.0,.003,.004-abs(ring-.13)));
        }
      }
      return col;
    }
    void main(){
      vec3 d=normalize(ray);vec3 c=horizon(d);
      float l=max(0.,dot(sun,d));
      if(orbit<1.){
        vec2 v=d.xz/(.23+abs(d.y))*.16+vec2(clock*.002,0.);
        float f=fb(v);
        vec3 tint=mix(vec3(1.54,.82,.48),vec3(1.15,1.29,1.4),dawn);
        tint=mix(tint,vec3(.12,.16,.25)+glint,storm);
        c=mix(c,tint*(.38+.63*f),smoothstep(.44-.08*storm,.71-.08*storm,f)*smoothstep(.0,.21,abs(d.y)));
        c+=vec3(1.5,.7,.24)*(smoothstep(.9979,.9983,l)*3.2+.29*pow(l,36.))*(1.-.9*storm);
        c=mix(c,vec3(.52,.79,1.)*(.48+f),frost*.48);
      }
      if(orbit>0.)c=mix(c,planet(d),orbit);
      c+=vec3(1.,.85,.6)*pow(max(0.,dot(normalize(vec3(.77,.34,-1.)),d)),320.)*orbit;
      if(deep>0.){
        float shaft=fb(d.xz*vec2(.7,.1)+vec2(clock*.015,0.));
        c=mix(c,mix(vec3(.001,.032,.088),vec3(.045,.56,.6)*shaft,smoothstep(-.2,.62,d.y)),deep);
      }
      gl_FragColor=vec4(c,1.);
    }`
  }));
  scene.add(sky);
  const sea=new T.Mesh(new T.PlaneGeometry(820,820,190,190).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:U,side:T.DoubleSide,
    vertexShader:common+`
      varying vec3 w;
      void main(){
        w=(modelMatrix*vec4(position,1.)).xyz;
        float f=sin(w.x*.34+w.z*.18+clock*1.9)*.28+sin(w.z*.51-clock*2.1)*.26+sin(w.x*.15-clock)*.3;
        w.y+=f*(.78+storm);
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:common+`
      varying vec3 w;
      void main(){
        vec3 d=normalize(w-cameraPosition);float dist=distance(w,cameraPosition);
        vec2 q=w.xz*vec2(.019,.061);
        float a=fb(q+clock*.035),b=n(q*3.-clock*.033);
        vec3 normal=normalize(vec3(.34*(a-.5)+.069*cos(w.x*.34+clock),1.,.49*(b-.5)+.1*cos(w.z*.51-clock*2.1)));
        vec3 r=reflect(d,normal);
        float f=pow(1.-abs(dot(d,normal)),3.);
        vec3 c=mix(vec3(.002,.048,.105),vec3(.008,.32,.39),smoothstep(.21,.84,a));
        c=mix(c,horizon(r),.12+.68*f);
        c+=vec3(1.4,.72,.21)*(pow(max(0.,dot(r,sun)),150.)*1.45+.12*pow(max(0.,dot(r,sun)),16.))*(1.-.85*storm);
        c+=smoothstep(.83,.93,a*.57+b*.43)*vec3(1.4);
        c=mix(c,horizon(d),smoothstep(110.,365.,dist));
        if(cameraPosition.y < -7.6)c=mix(vec3(.002,.064,.11),vec3(.07,.52,.5),a);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  scene.add(sea);
  const sun=new T.DirectionalLight(0xffe7b7,3.5),fill=new T.HemisphereLight(0xfff7e9,0x609cbb,1.65);
  sun.position.set(17,39,-32);scene.add(sun,fill);
  const fog=scene.fog=new T.FogExp2(0xffc599,.006);
  const color=new T.Color();
  return (a,cam,opts)=>{
    const s=a.s;
    const orbit=a.loop?0:smooth(s,2380,2680)*(1-smooth(s,4310,4610));
    const storm=a.loop?.45+.4*Math.sin(s*.002):smooth(s,530,855)*(1-smooth(s,1990,2190));
    const deep=a.sub, frost=a.loop?0:smooth(s,1910,2140)*(1-smooth(s,2250,2560));
    const dawn=a.loop?.55:smooth(s,300,690);
    const glint=opts.reducedFlash?0:storm*Math.pow(Math.max(0,Math.sin(a.time*1.36)),90)*.65;
    Object.assign(a,{orbit,storm,frost});
    for(const [key,val] of Object.entries({clock:a.time,orbit,storm,deep,frost,dawn,glint}))U[key].value=val;
    sky.position.copy(cam.position);sea.position.set(cam.position.x,-7.6,cam.position.z);
    sea.visible=cam.position.y<125;
    fog.color.set(0xffbe97).lerp(color.set(0x7395b6),dawn).lerp(color.set(0x044858),deep)
      .lerp(color.set(0xd4e9ff),frost).lerp(color.set(0x0b1735),orbit);
    fog.density=.006+deep*.009+frost*.004-orbit*.0032;
    sun.intensity=3.4-1.4*storm+glint*5;
    sun.color.set(0xffd4aa).lerp(color.set(0xc3ddff),dawn).lerp(color.set(0x42fff3),deep);
    fill.intensity=1.93+glint*2-orbit*.56;
  };
}
