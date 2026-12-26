import * as T from 'three'
import {mesh,dataGeo} from './forms.js'
import {SEA,seedRandom} from './world.js'
const {cos,sin}=Math

// The streams share the same ballistic arc as the spray. The time coordinate
// belongs to the water leaving the stone lip, not the height on the screen.
export function fallingWater(w,x,y,z,wide){
  if(w.low)return
  if(!w.stream){
    w.stream=new T.ShaderMaterial({
      uniforms:{time:w.time,swirl:{value:w.tex.blubber},froth:{value:w.tex.granite},fade:{value:1}},
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
        uniform float time;
        varying vec2 vUv;
        varying float dist;
        void main(){
          vec3 p=position;
          float d=uv.y;
          p.x+=d*.083*sin(4.31*time-p.y*1.09+p.x*2.2)+d*d*.16*sin(2.53*time+1.87*p.z);
          p.z+=d*.068*sin(p.x*3.7-2.1*time+p.y*1.66);
          vec4 v=modelViewMatrix*vec4(p,1.);
          dist=-v.z;vUv=uv;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        uniform sampler2D swirl,froth;
        uniform float time,fade;
        varying vec2 vUv;
        varying float dist;
        void main(){
          vec2 p=vUv;
          float u=p.y-time*.713;
          float n=sqrt(texture2D(swirl,vec2(p.x*.73,u*.44)).b);
          float d=sqrt(texture2D(froth,vec2(p.x*.603+n*.066,u*1.094)).b);
          float flow=sqrt(texture2D(froth,vec2(p.x*1.44+.119*d,u*2.05)).g);
          float mist=smoothstep(.49,1.,p.y);
          float foamy=smoothstep(.441,.79,d+flow+n*.692+.211*mist);
          float shape=4.*p.x*(1.-p.x);
          float m=smoothstep(.009,.781,shape+n*.21-.39*d);
          float opacity=smoothstep(.216,.58,d+.47*flow+.337*n+.098*mist);
          float bands=.74+.26*sin(31.*p.x+2.75*n);
          vec3 tint=mix(vec3(.098,.267,.299),vec3(.66,.905,.989),foamy)*bands;
          tint*=.71+1.21*flow;
          float a=.58*m*opacity*(1.-smoothstep(43.,93.,dist));
          a*=.351+.649*smoothstep(.015,.28,p.y);
          gl_FragColor=vec4(tint*fade,a);
        }`
    })
    w.dynamic.push(s=>w.stream.uniforms.fade.value=1.-.78*s.night)
  }
  const pos=[],uv=[],idx=[],r=seedRandom(Math.floor(x*16339))
  for(let j=0;j<3;j++){
    const m=32,n=7,shift=(j-1)*.168
    const push=1.03+.33*r(),start=x+shift,base=pos.length/3
    for(let i=0;i<=m;i++)for(let k=0;k<=n;k++){
      const v=i/m,u=k/n
      const px=start+(u-.5)*wide*(.8+j*.09+v*.25)*(.9+.183*cos(1.92*v+j*4.))+.098*sin(v*2+x)
      const py=y-(y-SEA+.152)*v*v
      const pz=z+v*push-.046+shift+.054*sin(u*17+2.71*v)+.028*sin(5*v-u*7)
      pos.push(px,py,pz)
      uv.push(u,v)
      const h=base+i*(n+1)+k
      if(i<m&&k<n)idx.push(h,h+1,h+n+1,h+1,h+n+2,h+n+1)
    }
  }
  const item=mesh(w.scene,dataGeo(pos,null,uv,null,idx),w.stream)
  item.castShadow=item.receiveShadow=false
}
