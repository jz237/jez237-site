import * as T from 'three'
// Two opposed lenses sweep through world-space fog. Trace a ray from
// the far wall of each frustum to the near wall or the closing disk.
// Integrating a short chord softens the silhouette at grazing angles.
// The bright zones belong to the rotating glass. Wisps of mist stay put.
export function seaLight(w){
  return new T.ShaderMaterial({
    uniforms:{proximity:{value:0},time:w.time,dark:w.sea.params.night,
      mist:{value:w.tex.swell}},
    transparent:true,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying vec3 surface,eye,worldP,cameraZ;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        cameraZ=vec3(-v.z,projectionMatrix[2][2],projectionMatrix[3][2]);
        surface=position+vec3(.0,14.5,.0);
        eye=(-v.xyz)*mat3(modelViewMatrix);
        worldP=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      uniform sampler2D mist;
      uniform float proximity,time,dark;
      varying vec3 surface,eye,worldP,cameraZ;
      float density(vec3 p,vec3 w){
        float r=.211+.128*p.y;
        vec2 local=p.xz/r;
        float gain=1.-smoothstep(.17,.976,dot(local,local));
        float stratum=local.x+.061*sin(local.y*5.1);
        float beam=exp(-2.66*local.x*local.x)+.42*exp(-35.*stratum*stratum);
        float prism=.66+.24*sin(18.*stratum+.6)+.115*cos(47.*stratum);
        vec2 wind=vec2(.011,-.006)*time;
        vec2 bank=(w.xy+vec2(.33,.671)*w.z)*vec2(.0048,.0097)-wind*.21;
        float vapour=texture2D(mist,bank).r;
        float fleck=texture2D(mist,bank*vec2(.673,2.37)+wind*.17+.319).r;
        float haze=.22+.537*vapour+.254*fleck;
        return gain*haze*(.297+beam*prism)*exp(-.093*p.y)*(1.-smoothstep(18.,29.,p.y));
      }
      void main(){
        vec3 d=normalize(eye),p=surface;
        float radius=.27+.149*p.y,slope=.149*d.y;
        float a=dot(d.xz,d.xz)-slope*slope;
        float b=dot(d.xz,p.xz)-radius*slope;
        float c=min(0.,dot(p.xz,p.xz)-radius*radius);
        float chord=length(eye);
        if(abs(d.y)>.0001)chord=min(chord,((d.y>.0?29.:0.)-p.y)/d.y);
        float det=b*b-a*c;
        if(a>.00001||(b>.0&&det>.0)){
          float root=sqrt(max(0.,det));
          float leave=b>.0?-c/(root+b):(root-b)/a;
          chord=min(chord,leave);
        }
        chord=max(0.,chord);
        vec3 travel=normalize(cameraPosition-worldP)*chord;
        vec3 local=d*chord;
        // Draw at the optical midpoint. The back face alone lies
        // behind the Fresnel glass when the beam crosses the observer.
        float depth=cameraZ.x*(1.-.57*chord/max(.0001,length(eye)));
        gl_FragDepth=clamp(.5+.5*(cameraZ.z/max(.0001,depth)-cameraZ.y),0.,1.);
        float haze=.0;
        for(int i=0;i<8;i++){
          float t=(float(i)+.5)*.125;
          haze+=density(p+t*local,worldP+t*travel);
        }
        float forward=1.+.69*pow(max(0.,d.y),6.);
        float path=chord/(.76+.114*(p.y+.5*local.y));
        float glow=.053*path*haze*forward*(1.-.94*proximity);
        gl_FragColor=vec4(mix(vec3(1.,.731,.437),vec3(1.,.673,.291),dark),glow);
      }`
  })
}
