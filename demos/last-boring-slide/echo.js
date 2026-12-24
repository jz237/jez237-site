// A single printed sheet survives the fracture. It travels past the tower, turns
// back toward the lens and becomes the live texture of the existing origami fold.
((L) => {
  const { sin, cos, PI, ease, rng } = L.math;
  const ramp = (a, b, t) => ease((t - a) / (b - a)),
    mix = (a, b, f) => a + (b - a) * f;
  function mark(g, ink, red) {
    g.save();
    g.scale(g.canvas.width / 1024, g.canvas.height / 576);
    g.fillStyle = ink;
    g.font = '500 64px Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('The Future of AI', 512, 274);
    g.strokeStyle = red;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(272, 349);
    g.bezierCurveTo(480, 349, 708, 359, 781, 314);
    g.stroke();
    g.beginPath();
    g.arc(781, 314, 8, 0, 7);
    g.fillStyle = red;
    g.fill();
    g.restore();
  }
  L.hullInk = (paper) => {
    const g = paper.getContext('2d');
    g.save();
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = '#f00';
    g.fillRect(0, 0, 1024, 576);
    g.globalCompositeOperation = 'lighter';
    mark(g, '#00f', '#0f0');
    L.coffee(g, 1.9, '#00f7a2', 0.208, 0.39, 0.077);
    g.restore();
    return paper;
  };
  let stock;
  L.printedStock = (T) => {
    if (stock) return stock;
    const page = document.createElement('canvas');
    page.width = 1024;
    page.height = 576;
    const g = page.getContext('2d');
    g.fillStyle = '#fff8e7';
    g.fillRect(0, 0, 1024, 576);
    mark(g, '#48576b', '#d25735');
    L.coffee(g, 0.81, '#934114', 0.208, 0.466, 0.078);
    const tex = new T.CanvasTexture(page);
    tex.anisotropy = 4;
    tex.colorSpace = T.SRGBColorSpace;
    return (stock = new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: 0.93 }));
  };
  function scrap(ctx) {
    const { THREE: T, gfx } = ctx;
    const scene = new T.Scene(),
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
    cam.position.z = 4;
    const c = document.createElement('canvas');
    c.width = 1920;
    c.height = 1080;
    const pen = c.getContext('2d');
    pen.fillStyle = '#fffcf4';
    pen.fillRect(0, 0, 1920, 1080);
    pen.fillStyle = '#000';
    pen.font = '96px Arial';
    pen.textBaseline = 'middle';
    pen.textAlign = 'center';
    pen.fillText('The Future of AI', 960, 450);
    pen.fillStyle = '#7f7f7f';
    pen.font = '44px Arial';
    pen.fillText('An Overview', 960, 590);
    L.coffee(pen, 0.5);
    pen.strokeStyle = '#cb4b2b';
    pen.lineWidth = 7;
    pen.beginPath();
    pen.moveTo(625, 523);
    pen.bezierCurveTo(963, 523, 1334, 531, 1398, 473);
    pen.stroke();
    pen.fillStyle = '#cb4b2b';
    pen.beginPath();
    pen.arc(1398, 473, 11, 0, 7);
    pen.fill();
    const u = {
      paper: { value: new T.CanvasTexture(c) },
      clock: { value: 0 },
      bend: { value: 0 },
      tilt: { value: 0 },
      fly: { value: 0 },
    };
    u.paper.value.anisotropy = 8;
    const sheet = new T.Mesh(
      new T.PlaneGeometry(2, 2, 70, 26),
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: u,
        depthWrite: false,
        depthTest: false,
        vertexShader: `
        uniform float clock,bend,tilt,fly;
        varying vec2 q;varying float light;
        void main(){
          q=uv;
          float a=position.x*3.26+position.y*.71-clock*4.2;
          float b=position.x*1.86+position.y*2.+clock*2.7;
          vec3 p=position;
          p.z=bend*(.25*sin(a)+.094*cos(b));
          p.y+=bend*(.13*sin(a)+.094*cos(b)+.056*p.x*p.x);
          p.x*=1.-.043*bend;
          light=1.+bend*(-.063+.127*cos(a)-.073*sin(b))-.14*abs(sin(tilt));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
        fragmentShader: `
        varying vec2 q;varying float light;uniform sampler2D paper;uniform float bend;
        void main(){
          float torn=fract(sin(floor(q.x*147.)*123.12)*1234.378);
          if(q.y<bend*(.008*torn+.044*(1.-smoothstep(.04,.45,q.x))))discard;
          if(q.y+q.x>2.-bend*(.19+.014*torn))discard;
          vec3 c=texture2D(paper,q).rgb;
          if(!gl_FrontFacing)c=mix(vec3(.78,.81,.87),c,.145);
          c*=light*(1.-.05*bend*abs(q.x-.5));
          c-=.058*bend*exp(-abs(q.x-.5)*300.);
          gl_FragColor=vec4(c,1.);
        }`,
      }),
    );
    sheet.frustumCulled = false;
    scene.add(sheet);
    return (out, t) => {
      if (t < 0.98 || (t >= 15.58 && t < 24) || (t >= 26 && t < 36) || (t >= 38.8 && t < 48.15)) return;
      const r = gfx.aspect;
      cam.left = -r;
      cam.right = r;
      cam.updateProjectionMatrix();
      // Elapsed chapter time, position, half-height, roll, yaw and flex.
      const path = [
        [0.98, 0.29, 0.057, 0.001, -0.36, 1.34, 0.2],
        [1.41, 0.11, 0.064, 0.194, -0.37, 1.01, 0.86],
        [2.52, -0.13, 0.017, 0.548, 0.14, 0.03, 0.35],
        [3.32, -0.183, 0.096, 0.482, 0.058, 0.094, 0.17],
        [4.63, -0.52, 0.41, 0.182, 0.49, 1.47, 0.84],
        [6.33, -0.71, 0.238, 0.076, -0.29, 2 * PI - 0.5, 0.91],
        [8.0, -0.49, -0.08, 0.042, 0.37, 2 * PI + 0.5, 0.91],
        [10.64, -0.76, -0.21, 0.034, -0.31, 3 * PI + 0.34, 0.97],
        [13, -0.95, 0.13, 0.047, 0.43, 4 * PI, 0.87],
        [15.58, -1.32, 0.27, 0.08, 0.32, 4 * PI + 0.26, 0.82],
        [24, -1.23, 0.26, 0.06, 0.28, -0.64, 0.89],
        [25.13, -0.78, 0.18, 0.041, -0.37, 0.65, 0.84],
        [26, -1.28, -0.32, 0.086, 0.76, 1.71, 0.82],
        [36, 1.21, -0.3, 0.041, 0.56, -0.98, 0.4],
        [37.19, 0.69, -0.44, 0.053, 0.21, 0.14, 0.92],
        [38.8, 1.23, -0.67, 0.09, -0.52, 2.5, 0.93],
        [48.15, 1.3, -0.32, 0.12, 0.17, -2.38, 0.95],
        [49.61, 0.69, -0.12, 0.088, -0.42, -1.16, 0.94],
        [50.77, 0.53, 0.28, 0.146, 0.45, -0.25, 0.78],
        [51.81, 0.34, 0.15, 0.273, 0.33, 1.73, 0.74],
        [53.17, 0.024, -0.06, 0.574, -0.097, 2 * PI - 0.11, 0.37],
        [54.9, 0, 0, 1, 0, 2 * PI, 0],
      ];
      const j = path.findIndex((v) => v[0] > t);
      const a = j < 0 ? path[path.length - 1] : path[Math.max(0, j - 1)],
        b = j < 0 ? a : path[j],
        f = j < 0 ? 1 : ramp(a[0], b[0], t);
      const [, x, y, size, roll, yaw, bend] = a.map((v, i) => mix(v, b[i], f));
      const flat = ramp(53, 54.9, t);
      sheet.position.set(x * r, y, 0);
      sheet.scale.set(size * mix(16 / 9, r, flat), size, size);
      sheet.rotation.set(0.12 * bend * sin(2.83 * t), yaw, roll, 'ZXY');
      u.tilt.value = yaw;
      u.bend.value = bend;
      u.clock.value = t;
      gfx.draw(scene, cam, out, { clear: false });
    };
  }
  L.sheet = (ctx, out, t) => {
    if (t < 0.98) return;
    ctx.traveller ??= scrap(ctx);
    ctx.traveller(out, t);
  };
  L.atTower = (ctx, s, out) => {
    if (s.beat === 0 && s.enter < 0.999) return;
    L.sheet(ctx, out, s.exit > 0 ? 55 : [0, 12, 23, 39][s.beat] + s.since(s.beat));
  };
})(window.LBS);

// One pane of glass stretches across the cut from the machines to the kitchen.
// Drops refract the actual colour buffer and leave thin moving trails on the glass.
((L) => {
  function pane(ctx) {
    const gfx = ctx.gfx,
      owner = gfx.owner;
    gfx.owner = null;
    const behind = gfx.target({});
    const glass = gfx.pass(
      `
    uniform sampler2D interior;uniform float t;
    float hash(vec2 p){
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    vec4 drops(vec2 uv,float density,float speed,float cover,float off){
      vec2 c=uv*density;
      float lane=floor(c.x);
      float seed=hash(vec2(lane+off,off));
      float age=(t+10.)*speed*(.7+seed*.93);
      c.y+=age+seed*27.+.21*sin(age*2.+seed);
      c.x+=.04*sin(c.y*2.2+seed*.3);
      vec2 cell=floor(c);
      float k=hash(cell+off);
      float alive=smoothstep(k,k+.12,cover);
      vec2 p=fract(c)-.5;
      p.x+=(k-.5)*.44;
      p.y+=(hash(cell-3.1)-.5)*.44;
      float diameter=(.066+.12*seed)*(.58+.64*k);
      vec2 n=p/diameter;
      n.y*=1.-min(.51,speed*.13);
      n.x*=1.+max(0.,n.y)*.24;
      float r=length(n);
      float body=(1.-smoothstep(.81,1.04,r))*alive;
      float trail=exp(-n.x*n.x*17.)*smoothstep(.47,1.,n.y)*(1.-smoothstep(.12,.386,p.y))*min(speed,1.)*alive;
      float a=max(body,.44*trail);
      float glint=exp(-18.*dot(n-vec2(-.31,.46),n-vec2(-.31,.46)));
      float shine=glint+max(0.,-n.y-.43)*.71+.18*smoothstep(.46,.89,r)-.11;
      return vec4(n*body+vec2(trail*.082,0.),a,shine*body+.042*trail);
    }
    void main(){
      float arrive=smoothstep(-7.,-1.24,t);
      float through=smoothstep(.04,5.32,t);
      float cover=arrive*(1.-smoothstep(3.25,5.32,t));
      float ratio=uRes.x/uRes.y;
      vec2 point=vUv-.5;
      float scale=1.-.79*through;
      vec2 wet=(point*vec2(ratio,1.)-vec2(.19,.1))*scale+vec2(.19,.1);
      vec4 a=drops(wet,9.,1.65,cover,23.);
      vec4 b=drops(wet+vec2(.08,.275),19.,3.4,cover*.86,44.);
      vec4 c=drops(wet,42.,.01,cover*.84,84.);
      vec4 d=drops(wet,81.,.07,cover*.71,17.);
      vec4 film=a+b*.89+c*.73+d*.54;
      vec2 normal=film.xy;
      float focus=arrive*(1.-through)*(.67+.33*smoothstep(-.26,.9,t));
      vec2 uv=point*(1.+.038*focus)+.5;
      vec2 refractUV=uv-normal*vec2(.021/ratio,.021)/scale;
      vec3 view=texture(interior,refractUV).rgb;
      float radius=(.001+.006*focus)*(1.-clamp(film.z,0.,.91));
      vec3 blur=vec3(0.);
      for(int j=0;j<8;j++){
         float ang=float(j)*2.4;
         blur+=texture(interior,refractUV+vec2(cos(ang)/ratio,sin(ang))*radius*sqrt(float(j+1))).rgb;
      }
      vec3 col=mix(view,blur*.125,focus*.92);
      col=col*(1.-focus*.19)+vec3(.057,.121,.183)*focus;
      col+=vec3(.31,.45,.59)*film.w;
      col+=vec3(.58,.68,.8)*exp(-abs(t+.67)*6.)*.32*arrive;
      // The mullion and sash recede off screen during the dolly through the pane.
      float edge=min(abs(wet.x+.50),abs(wet.y-.373));
      float frame=(1.-smoothstep(.029,.036,edge))*smoothstep(-1.,.63,t);
      col=mix(col,vec3(.048,.094,.126)+.047*smoothstep(.019,.03,edge),frame);
      col+=vec3(.18,.23,.28)*exp(-abs(edge-.03)*493.)*frame;
      o=vec4(mix(texture(interior,vUv).rgb,col,smoothstep(-7.,-5.,t)*(1.-smoothstep(4.,5.32,t))),1.);
    }`,
      { interior: behind.texture, t: 0 },
    );
    gfx.owner = owner;
    return (out, clock) => {
      gfx.copy(out, behind);
      glass.u.t.value = clock;
      glass.render(out);
    };
  }
  L.rain = (ctx, out, t) => {
    if (t <= -7 || t >= 5.32) return;
    ctx.pane ??= pane(ctx);
    ctx.pane(out, t);
  };
})(window.LBS);
