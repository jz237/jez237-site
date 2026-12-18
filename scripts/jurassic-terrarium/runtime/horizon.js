// Inside the exhibit there is no cabinet. Continue its terrain beyond the cut, and wrap the
// existing valley painting around the horizon instead of showing the edges of three flat panels.
import { Group, Mesh, SphereGeometry, ShaderMaterial, BackSide, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';

const sky = `
uniform sampler2D uValley;
uniform vec3 uDay;
varying vec3 point;
void main() {
  vec3 v=normalize(point-cameraPosition);
  float lon=atan(v.x,-v.z)*.63661977+.5;
  vec2 uv=vec2(1.-abs(mod(lon,2.)-1.),clamp(.39+v.y*1.7,.005,.99));
  vec3 paint=texture2D(uValley,uv).rgb;
  vec3 light=mix(vec3(.67,.78,.9),vec3(.10,.32,.62),smoothstep(.18,.96,v.y));
  vec3 rgb=mix(paint,light,smoothstep(.18,.39,v.y));
  rgb=mix(rgb,vec3(.11,.18,.14),smoothstep(.02,.36,-v.y));
  gl_FragColor=vec4(rgb*uDay,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const ground = `
uniform vec3 uDay;
varying vec3 point;
varying float range;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float hill(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 xz=point.xz;
  float n=hill(3.*xz)*.48+hill(11.*xz)*.25+hill(43.*xz)*.16+hill(104.*xz)*.11;
  vec3 N=normalize(cross(dFdx(point),dFdy(point)));
  float diff=.34+.66*max(0.,dot(N,normalize(vec3(-.52,.77,.42))));
  vec3 c=mix(vec3(.035,.061,.024),vec3(.195,.24,.088),smoothstep(.3,.69,n));
  float slope=1.-abs(N.y);
  c=mix(c,vec3(.105,.085,.069)*(.7+n),smoothstep(.06,.53,slope));
  c=mix(c,vec3(.032,.185,.165)*(.8+n),1.-smoothstep(-.016,.05,point.y));
  c=mix(c*diff,vec3(.36,.47,.47),smoothstep(1.,15.,range));
  gl_FragColor=vec4(c*uDay,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function valleyRim(ctx) {
  const T=ctx.terrain, {halfW:w,halfD:d}=ctx.box;
  const a=[], index=[], r=[];
  const count=ctx.quality.tier===0?112:180;
  const steps=[0,.05,.14,.31,.53,.82,1.2,1.6,2.2,3,4.1,5.5,7.8,10,12,14,16,19,22,26,31,38];
  const sides=[[w,-d,w,d],[w,d,-w,d],[-w,d,-w,-d],[-w,-d,w,-d]];
  for (const [x0,z0,x1,z1] of sides) {
    const n=x1===x0?Math.ceil(count*d/w):count;
    for(let j=0;j<=n;j++) {
      const x=x0+(x1-x0)*j/n,z=z0+(z1-z0)*j/n;
      const h=T.height(x,z);
      for(let k=0;k<steps.length;k++) {
        const q=steps[k], X=x*(1+q/w), Z=z*(1+q/d);
        const ridges=Math.sin(X*.8+Math.cos(Z))*.31 + Math.sin(Z*.65-X*.35)*.18 + Math.cos(Z*3.5+X*2.7)*.066;
        const hills= .34+(.58+ridges*.7)*Math.min(q*.21,3.4);
        const y=h+(hills-h)*(1-Math.exp(-q*.59)) + Math.min(q,.3)*ridges;
        const p=r.length;
        a.push(X,Math.max(-.012,y)-(k===0?.025:0),Z);
        r.push(q);
        if(k&&j) {
          const v=p-steps.length;
          index.push(p,v,v-1,p,v-1,p-1);
        }
      }
    }
  }
  const geom=new BufferGeometry();
  geom.setAttribute('position',new Float32BufferAttribute(a,3));
  geom.setAttribute('aRange',new Float32BufferAttribute(r,1));
  geom.setIndex(index);
  return geom;
}

export class Horizon {
  constructor(mod) {
    const {ctx,lamps,backdrop:b}=mod;
    this.hide=[ctx.modules.terrain?.skirt,...(lamps?.group.children||[]).filter(o=>o.isMesh||o.isSprite),
      b?.far,b?.near,...(b?.sides||[]),...(b?.mists||[])].filter(Boolean);
    if(!b) return;
    const uniforms={uDay:{value:b.farMat.color},uValley:{value:b.farMat.map}};
    const vista=new Group();
    vista.name='Beyond the valley';
    const dome=new Mesh(new SphereGeometry(120,32,16),new ShaderMaterial({
      uniforms, side:BackSide, depthWrite:false, fragmentShader:sky,
      vertexShader:`varying vec3 point;
        void main(){point=position+cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`
    }));
    dome.frustumCulled=false;
    dome.renderOrder=-10;
    const land=new Mesh(valleyRim(ctx),new ShaderMaterial({
      uniforms,side:DoubleSide,fragmentShader:ground,
      vertexShader:`attribute float aRange;
        varying vec3 point; varying float range;
        void main(){range=aRange; point=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
    }));
    vista.add(dome,land);
    this.group=vista;
    ctx.scene.add(vista);
  }
  display(inside) {
    if(this.group) this.group.visible=inside;
    for(const object of this.hide) object.visible=!inside;
  }
}
