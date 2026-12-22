import * as T from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { cylinderState, RAD } from '@/lib/mechanics';
import { fired, smooth } from '@/lib/dyno';
import { sparkGap } from './service-parts';
import type { Settings } from './engine-scene';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const ceiling = 2.462;
type Header = { id: number; mesh: T.Mesh; path: T.CatmullRomCurve3 };

// Each ray terminates on the far wall of the charge. Trace back only as far
// as the opposite wall, the moving piston crown, the head or the camera.
// Coordinates are in the bore's local frame with y=0 at the chamber roof.
const volumeFragment = `
varying vec3 exitPoint;
uniform vec3 eye;
uniform float strokeAngle,afterSpark,h,bank,gas,fire,detail;
float hash(vec3 v){
  v=fract(v*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float noise(vec3 p){
  vec3 i=floor(p),a=fract(p);
  a=a*a*(3.-2.*a);
  return mix(
    mix(mix(hash(i),hash(i+vec3(1,0,0)),a.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),a.x),a.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),a.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),a.x),a.y),a.z);
}
void main(){
  vec3 delta=eye-exitPoint;
  float rayLength=length(delta);
  vec3 dir=delta/max(rayLength,.0001);
  float a=max(dot(dir.xz,dir.xz),.00001),b=dot(exitPoint.xz,dir.xz);
  float c=dot(exitPoint.xz,exitPoint.xz)-.461*.461;
  float side=(-b+sqrt(max(0.,b*b-a*c)))/a;
  float cap=dir.y>0.?-exitPoint.y/max(.0001,dir.y):(exitPoint.y+h)/max(.0001,-dir.y);
  float lengthIn=max(0.,min(min(rayLength,side),cap));
  vec3 gap=vec3(.186*bank,-.066,0.);
  float burn=fire*(1.-smoothstep(77.,164.,afterSpark));
  float front=.009+smoothstep(1.,86.,afterSpark)*1.06;
  float swirl=strokeAngle*.022;
  bool intake=strokeAngle>=360.;
  float spark=fire*(1.-smoothstep(6.,13.,afterSpark));
  float residual=(1.-smoothstep(181.,357.,strokeAngle))*step(164.,strokeAngle);
  float steps=detail;
  float ds=lengthIn/steps;
  vec3 rgb=vec3(0.);
  float alpha=0.;
  float jitter=hash(vec3(floor(gl_FragCoord.xy),2.));
  for(int i=0;i<32;i++){
    if(float(i)>=steps) break;
    vec3 p=exitPoint+dir*ds*(float(i)+jitter);
    float theta=swirl+p.y*3.;
    vec3 q=p;
    q.xz=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p.xz;
    float n=noise(q*8.+vec3(0.,swirl,0.));
    if(burn>.0)n=.66*n+.24*noise(q*19.+swirl*1.6)+.10*noise(q*44.-swirl*3.);
    float d=length(p-gap);
    float waves=(n-.5)*min(.39,front*.73);
    float dist=d-front+waves;
    float shell=exp(-abs(dist)*26.);
    float inner=1.-smoothstep(-.16,.085,dist);
    float blue=spark*exp(-d*25.);
    vec3 light=vec3(.0);
    if(burn>.0){
      light+=mix(vec3(3.9,.30,.015),vec3(6.1,2.83,.25),smoothstep(.3,.72,n))*shell;
      light+=mix(vec3(1.18,.092,.008),vec3(3.6,.97,.024),n)*inner*(.3+n);
      light*=burn*smoothstep(.5,13.,afterSpark);
      light+=vec3(.33,1.54,6.3)*blue*5.;
    }
    float cloud=gas*(intake && afterSpark>180.?smoothstep(360.,413.,strokeAngle)*.68:residual*.35+burn*(1.-inner)*.24);
    float density=cloud*max(0.,n-.27)*(intake?.9+.85/(.2+h):1.);
    vec3 color=intake?vec3(.07,.59,1.46):vec3(.61,.45,.54);
    float opacity=1.-exp(-ds*(density*1.9+burn*(shell+inner*.68)));
    rgb=rgb*(1.-opacity)+ds*(light*3.4+density*color*2.);
    alpha+=opacity*(1.-alpha);
  }
  gl_FragColor=vec4(rgb,min(.86,alpha));
}`;

// Inside the cylinder the ray starts *in* the gas. Reconstruct its first
// opaque intersection from the same depth buffer as the metalwork so the
// flame can wrap around the electrodes without clipping at their silhouettes.
function borePass() {
  const pass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      eye: { value: V() },
      toBore: { value: new T.Matrix4() },
      bank: { value: 1 },
      strokeAngle: { value: 0 },
      afterSpark: { value: 0 },
      samples: { value: 36 },
      chargeHeight: { value: 0.15 },
    },
    vertexShader:
      'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      uniform sampler2D tDiffuse,tDepth;
      uniform vec3 eye;uniform mat4 toBore;
      uniform float strokeAngle,afterSpark,bank,samples,chargeHeight;
      varying vec2 vUv;
      ${volumeFragment.slice(volumeFragment.indexOf('float hash'), volumeFragment.indexOf('void main'))}
      float cloud(vec3 q){
        return .53*noise(q)+.26*noise(q*2.31+3.1)+.14*noise(q*4.37)+.07*noise(q*9.77);
      }
      void main(){
        vec3 base=texture2D(tDiffuse,vUv).rgb;
        vec4 raw=toBore*vec4(vUv*2.-1.,texture2D(tDepth,vUv).x*2.-1.,1.);
        vec3 end=raw.xyz/raw.w;
        vec3 delta=end-eye;
        float rayLength=min(1.45,length(delta));
        float ds=rayLength/samples;
        vec3 dir=normalize(delta);
        vec3 gap=vec3(.186*bank,2.413,0.);
        float glow=1.-smoothstep(4.,13.,afterSpark);
        float burn=smoothstep(3.,10.,afterSpark)*(1.-smoothstep(61.,146.,afterSpark));
        float radius=.003+.0098*afterSpark;
        float heat=1.-smoothstep(60.,180.,afterSpark);
        float exposure=1.-.58*burn;
        float fresh=smoothstep(360.,435.,strokeAngle)*(1.-heat);
        vec3 rgb=vec3(.0);
        float transmittance=1.;
        float jitter=hash(vec3(floor(gl_FragCoord.xy),2.));
        for(int i=0;i<56;i++){
          if(float(i)>=samples) break;
          vec3 p=eye+dir*(float(i)+jitter)*ds;
          float seed=strokeAngle*.019;
          float a=seed+3.*(p.y-2.4);
          vec3 q=p;
          q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
          float n=cloud(q*14.+vec3(0.,seed*2.,.5*seed));
          float d=length(p-gap);
          float offset=(n-.5)*min(.54,radius*1.65);
          float dist=d+offset-radius;
          float shell=exp(-abs(dist)*67.);
          float interior=(1.-smoothstep(-.105,.02,dist))*pow(smoothstep(.24,.82,n),2.);
          float flame=burn*(shell*1.35+interior*.32);
          float haze=mix((1.-smoothstep(190.,360.,strokeAngle))*.36,fresh*.98,step(359.,strokeAngle));
          float mist=haze*pow(max(0.,n-.27),1.4)*(1.+.22/chargeHeight);
          float arc=glow*exp(-d*72.);
          float absorb=flame*11.+mist*2.6;
          vec3 tint=mix(vec3(.36,.26,.21),vec3(.06,.5,1.12),fresh);
          vec3 hot=mix(vec3(2.55,.174,.018),vec3(6.25,2.4,.37),smoothstep(.41,.76,n+shell*.14));
          hot=mix(hot,vec3(.34,1.17,3.5),smoothstep(.004,.031,dist)*.63);
          // Light on metal past the gas. Preserve fine electrode detail as
          // the flame first wraps around the cold side of the ground strap.
          rgb+=transmittance*ds*(hot*flame*4.4+arc*vec3(9.,61.,235.)+tint*mist*2.75);
          transmittance*=exp(-absorb*ds);
          if(transmittance<.01)break;
        }
        // Bloom from the small spark stays localized to its real gap.
        float reflection=burn*(1.-smoothstep(.01,.245,abs(length(end-gap)-radius)));
        gl_FragColor=vec4(base*transmittance*(exposure+vec3(1.12,.37,.055)*reflection)+rgb,1.);
      }`,
  });
  const render = pass.render.bind(pass);
  pass.render = (renderer, write, read, dt, mask) => {
    pass.uniforms.tDepth.value = read.depthTexture;
    render(renderer, write, read, dt, mask);
  };
  pass.enabled = false;
  return pass;
}

export function createCombustion(engine: T.Group, headers: Header[]) {
  const interior = borePass();
  const burningLight = new T.PointLight(0xff8b29, 0, 1.36, 2);
  const fill = new T.PointLight(0xd1e3ff, 0, 1.46, 1.3);
  engine.add(burningLight, fill);
  const root = new T.Group();
  engine.add(root);
  root.userData.effect = true;
  const volumeGeo = new T.CylinderGeometry(0.461, 0.461, 1, 56);
  volumeGeo.translate(0, -0.5, 0);
  const chambers = headers.map(({ id, mesh: pipe, path }) => {
    const state = cylinderState(id, 0);
    const holder = new T.Group();
    holder.position.z = state.z;
    holder.rotation.z = -state.beta;
    root.add(holder);
    const uniforms = {
      bank: { value: state.bank },
      eye: { value: V() },
      h: { value: 1 },
      strokeAngle: { value: 0 },
      afterSpark: { value: 0 },
      gas: { value: 0 },
      fire: { value: 0 },
      detail: { value: 10 },
    };
    const material = new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      vertexShader: `uniform float h; varying vec3 exitPoint;
        void main(){exitPoint=position;exitPoint.y*=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: volumeFragment,
    });
    const volume = new T.Mesh(volumeGeo, material);
    volume.position.y = ceiling;
    volume.renderOrder = 52;
    holder.add(volume);
    const gap = sparkGap(state.bank, 0);
    const normal = V(state.bank * 0.514, 0.28, 0.355).normalize();
    const spark = new T.Mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3([
          V(0, -0.012, 0),
          V(-0.001, -0.007, 0.002),
          V(0.002, -0.004, -0.002),
          V(-0.001, 0, 0.001),
          V(0.001, 0.003, 0.002),
          V(0, 0.009, 0),
        ]),
        12,
        0.00145,
        5,
      ),
      new T.MeshBasicMaterial({ color: new T.Color(7, 15, 34) }),
    );
    spark.position.copy(gap);
    spark.quaternion.setFromUnitVectors(V(0, 1, 0), normal);
    holder.add(spark);
    const jet = new T.Mesh(
      new T.TubeGeometry(path, 44, 0.174, 20),
      new T.ShaderMaterial({
        uniforms: { progress: { value: 0 }, heat: { value: 0 }, pulse: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `varying vec2 along; void main(){along=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 along;uniform float progress,heat,pulse;
        void main(){
          float flash=exp(-pow(abs(along.x-progress)*5.8,2.))*pulse;
          float glow=heat*heat*(1.-smoothstep(.0,1.,along.x)*.92);
          vec3 hot=vec3(1.48,.074,.007)*glow+vec3(1.1,.33,.09)*flash;
          gl_FragColor=vec4(hot,.93);
        }`,
      }),
    );
    jet.renderOrder = 53;
    pipe.add(jet);
    jet.userData.effect = true;
    return { id, volume, holder, uniforms, spark, gap, jet };
  });

  // Droplet positions are deterministic functions of angle. Reversing
  // the scrubber recovers the exact same atomization and swirl.
  const count = 144,
    coords = new Float32Array(8 * count * 3);
  const pointsGeometry = new T.BufferGeometry();
  pointsGeometry.setAttribute(
    'position',
    new T.BufferAttribute(coords, 3).setUsage(T.DynamicDrawUsage),
  );
  const droplets = new T.Points(
    pointsGeometry,
    new T.ShaderMaterial({
      vertexShader: `uniform float size;void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(size/max(.05,-p.z),1.,6.);
    }`,
      fragmentShader: `void main(){
      float d=length(gl_PointCoord-.5);
      gl_FragColor=vec4(.23,.72,1.4,(1.-smoothstep(.09,.5,d))*.8);
    }`,
      uniforms: { size: { value: 19 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  root.add(droplets);
  droplets.frustumCulled = false;
  droplets.renderOrder = 54;
  return {
    interior,
    update(s: Settings, camera: T.Camera, bore: number, exploded: boolean) {
      const { angle, effects, layers } = s;
      root.visible = layers.pistons && !exploded && !s.isolate && !s.connected;
      const gas = (effects.gases || bore > 0 || s.showTime !== null) && root.visible;
      const enabled =
        (s.combustion || bore > 0 || s.showTime !== null) && root.visible && s.drive.ignition > 0;
      let strength = 0,
        used = 0;
      interior.enabled = !!bore;
      fill.intensity = bore ? 0.097 : 0;
      if (bore) fill.position.copy(camera.position);
      root.updateWorldMatrix(true, true);
      for (const { id, volume, holder, uniforms, spark, gap, jet } of chambers) {
        const state = cylinderState(id, angle, s.overlap, s.advance),
          cycle = state.cycle,
          burnAngle = state.sparkPhase;
        const relevant = !bore || id === bore;
        const height = ceiling - state.distance - 0.236;
        const burned = fired(s.drive, angle, s.advance, burnAngle);
        const fire = enabled && burned;
        const pulse = gas && state.exhaust > 0.001 && burned;
        jet.visible =
          !bore &&
          !exploded &&
          !s.isolate &&
          !s.connected &&
          (pulse || (effects.heat && s.drive.heat > 0.01));
        jet.material.uniforms.heat.value = effects.heat ? s.drive.heat : 0;
        jet.material.uniforms.progress.value = s.overlap
          ? (cycle - 137) / 190
          : (cycle - 182) / 135;
        jet.material.uniforms.pulse.value = pulse ? (s.view === 'cutaway' ? 0.235 : 0.029) : 0;
        volume.visible = relevant && ((fire && burnAngle < 163) || gas);
        spark.visible = relevant && fire && burnAngle < 13;
        if (spark.visible) spark.scale.x = 1.1 + 0.85 * Math.sin(burnAngle * 4);
        if (!volume.visible) continue;
        uniforms.h.value = volume.scale.y = height;
        uniforms.eye.value.copy(camera.position);
        holder.worldToLocal(uniforms.eye.value);
        uniforms.eye.value.y -= ceiling;
        uniforms.strokeAngle.value = cycle;
        uniforms.afterSpark.value = burnAngle;
        uniforms.detail.value = bore
          ? 32
          : s.quality === 'ultra'
            ? 21
            : s.quality === 'performance'
              ? 6
              : 11;
        uniforms.gas.value = Number(gas);
        uniforms.fire.value = fire ? s.drive.ignition : 0;
        if (bore) {
          volume.visible = false;
          const u = interior.uniforms;
          u.bank.value = state.bank;
          u.strokeAngle.value = cycle;
          u.afterSpark.value = burnAngle;
          u.samples.value = s.quality === 'performance' ? 16 : s.quality === 'ultra' ? 52 : 34;
          u.chargeHeight.value = height;
          u.eye.value.copy(camera.position);
          holder.worldToLocal(u.eye.value);
          u.toBore.value
            .copy(holder.matrixWorld)
            .invert()
            .multiply(camera.matrixWorld)
            .multiply(camera.projectionMatrixInverse);
        }
        if (fire && burnAngle < 113) {
          const burn =
            (0.02 + smooth(2, 34, burnAngle)) * (1 - smooth(49, 113, burnAngle)) * s.drive.ignition;
          const light = burn * (bore ? 0.095 : 3.1);
          if (light > strength) {
            strength = light;
            burningLight.color.set(burnAngle < 8 ? 0x78cfff : 0xff922e);
            burningLight.position
              .copy(gap)
              .lerp(V(0, ceiling - height * 0.5, 0), smooth(0, 41, burnAngle));
            burningLight.position.applyQuaternion(holder.quaternion).add(holder.position);
          }
        }
        if (gas && cycle > 360 && burnAngle > 180 && s.drive.mode !== 'off') {
          const n = Math.floor(count * smooth(360, 454, cycle));
          for (let i = 0; i < n; i++) {
            const u = (i * 0.754877666 + (cycle - 360) * 0.005) % 1;
            const a = i * 2.39996 + angle * RAD * 1.32 + u * 3.1;
            const r = 0.399 * Math.sqrt((i * 0.618034) % 1);
            const spread = cycle < 540 ? smooth(0, 0.32, u) : 1;
            const x = r * Math.cos(a) * spread;
            const y = ceiling - (0.02 + 0.96 * u) * height;
            const z = r * Math.sin(a) * spread - 0.21 * (1 - spread);
            coords[used++] = Math.SQRT1_2 * (x + state.bank * y);
            coords[used++] = Math.SQRT1_2 * (y - state.bank * x);
            coords[used++] = state.z + z;
          }
        }
      }
      burningLight.intensity = strength;
      droplets.material.uniforms.size.value = bore ? 1.26 : 19;
      pointsGeometry.setDrawRange(0, used / 3);
      droplets.visible = used > 0;
      if (used) pointsGeometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      pointsGeometry.dispose();
      droplets.material.dispose();
    },
  };
}
