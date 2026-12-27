// A house mouse at the register. Metres throughout. The arch of the
// rump continues into the moving neck and snout on one lofted skin.
import * as T from './three.module.min.js';
import {model,mesh,group,shadow,vec,step,clamp,mix,PI,sin,cos} from './shapes.js';
import {nap} from './coat.js';
import {sensitivity} from './optics.js';
import {filaments} from './feelers.js';
import {grooming} from './groom.js';
import {floorRun} from './scurry.js';
import {reflectionFields,polishGLSL} from './polish.js';

const seed=key=>()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
const sections=[
 [-70,34,.3,.2],[-68,34,9,10],[-62,35,17,20],[-53,37,23,26],[-39,37,26.2,29.1],
 [-24,37,25.6,28.4],[-12,36,23.8,25.5],[5,35,21.2,23.8],[16,36,20.6,21.7],
 [24,38,19.3,20.6],[31,41,19.2,19.9],[41,43.5,20.7,20.1],[48,44,21.2,19.8],
 [56,43.6,20.8,18.5],[61,42.5,19.6,17],[68,41.6,16.2,14.1],
 [74,40.8,12.1,11.4],[81,39.3,8.6,8.3],[87,39.1,4.6,4.9],[89,39.7,.1,.1]
];
function curve(t){
  const i=Math.floor(t),f=t-i;
  const a=sections[Math.max(0,i-1)],b=sections[i],c=sections[Math.min(i+1,sections.length-1)],d=sections[Math.min(i+2,sections.length-1)];
  return b.map((v,j)=>.001*(v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j])))));
}
function outline(q,r,p){
  const [z,y,w,h]=q,k=cos(r);
  const a=w*sin(r)*(1-.053*k);
  const socket=.00068*Math.exp(-(((z-.0612)/.00535)**2+((y+h*k-.0473)/.00485)**2));
  const shoulder=.0029*step(.011,.029,Math.abs(a))*Math.exp(-((z-.011)**2)*2610);
  const cheek=.00114*Math.exp(-((z-.073)**2)*18000)*Math.exp(-((k+.24)**2)*6);
  return p.set(a+Math.sign(a)*(shoulder+cheek-socket),y+h*k+.00047*sin(94*z+2*r),z);
}
function pelage(body,head){
  const random=seed(791801),strips=104,arcs=62;
  const base=(strips+1)*(arcs+1),locks=16200,total=base+3*locks;
  const points=new Float32Array(3*total),normals=new Float32Array(3*total),color=new Float32Array(3*total);
  const edge=new Float32Array(total),indices=[];
  const p=vec(),n=vec(),a=vec(),b=vec(),through=vec(),side=vec();
  const silver=new T.Color('#b2a587'),umber=new T.Color('#413930'),taupe=new T.Color('#796547'),tint=new T.Color();
  const colour=(p,n,j)=>{
    const h=p.y+.002*sin(p.z*127.+p.x*690.);
    const belly=step(.034,.018,h-.004*step(.05,.081,p.z))*.821;
    const dorsum=step(.034,.066,h)*(1-.37*step(.017,.057,p.z));
    const ring=Math.exp(-(((p.z-.061)/.0067)**2+((p.y-.0473)/.0057)**2));
    tint.copy(taupe).lerp(umber,dorsum).lerp(silver,belly+.116*ring);
    tint.multiplyScalar((.8+.22*step(.006,.036,h))*(1-.48*ring)*j);
    return tint;
  };
  const normalizedRadial=vec();
  const samples=[];
  for(let i=0;i<=strips;i++)samples.push(curve(i/strips*(sections.length-1)));
  for(let i=0;i<=strips;i++){
    for(let j=0;j<=arcs;j++){
      const r=2*PI*j/arcs,k=i*(arcs+1)+j;
      outline(samples[i],r,p);
      a.subVectors(outline(samples[i],r+.018,side),outline(samples[i],r-.018,through));
      b.subVectors(outline(samples[Math.min(strips,i+1)],r,side),outline(samples[Math.max(0,i-1)],r,through));
      n.crossVectors(b,a).normalize();
      p.toArray(points,3*k);n.toArray(normals,3*k);colour(p,n,1).toArray(color,3*k);
      if(i<strips&&j<arcs)indices.push(k,k+arcs+1,k+1,k+1,k+arcs+1,k+arcs+2);
    }
  }
  for(let j=0;j<locks;j++){
    const h=(.073+.863*random())*strips,f=Math.floor(h),u=h-f;
    const r=random()*arcs,g=Math.floor(r),v=r-g,m=f*(arcs+1)+g;
    const sample=(out,buffer)=>{
      a.fromArray(buffer,m*3).lerp(b.fromArray(buffer,3*(m+1)),v);
      out.fromArray(buffer,3*(m+arcs+1)).lerp(b.fromArray(buffer,3*(m+arcs+2)),v);
      out.lerp(a,1-u);
    };
    sample(p,points);sample(n,normals);n.normalize();
    const s=step(.031,.082,p.z),X=Math.sign(p.x);
    through.set(X*(.27+.49*s)*(1-n.y*n.y),-.424+.69*step(.027,.063,p.y),-1);
    through.addScaledVector(n,-through.dot(n)).normalize();
    side.crossVectors(n,through).normalize();
    through.addScaledVector(n,.141+.19*random()).addScaledVector(side,.173*(random()-.5)).normalize();
    const guard=random()>.933;
    const orbit=Math.hypot(p.z-.06125,p.y-.0473);
    const shortened=.112+.888*step(.0044,.0092,orbit);
    if(orbit<.0059)through.addScaledVector(normalizedRadial.set(0,p.y-.0473,p.z-.06125).normalize(),.91).normalize();
    const length=(.0036+.00355*random())*(1-.582*s)*(guard?1.76:1)*shortened;
    const width=(.000103+.000137*random())*(guard?.46:1);
    const agouti=.321+.794*random()+.998*random()**5;
    colour(p,n,agouti);
    const root=base+j*3;
    for(let l=0;l<3;l++){
      a.copy(p).addScaledVector(side,l===0?width:l===1?-width:0);
      if(l===2)a.addScaledVector(through,length);else a.addScaledVector(n,-.00023);
      a.toArray(points,3*(root+l));n.toArray(normals,3*(root+l));
      if(l===2)tint.multiplyScalar(guard?.387:1.081);
      tint.toArray(color,3*(root+l));edge[root+l]=l===2?1:0;
    }
    indices.push(root,root+1,root+2);
  }
  const g=new T.BufferGeometry();
  for(let [key,src,num]of [['position',points,3],['color',color,3],['normal',normals,3],['tip',edge,1]])
    g.setAttribute(key,new T.BufferAttribute(src,num));
  g.setIndex(indices);
  const pose=new T.Matrix4(),pivot=new T.Matrix4().makeTranslation(0,-.044,-.03);
  const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
    uniforms:{neck:{value:pose},sensitivity,stamp:{value:grooming()},tweed:{value:nap}},
    vertexShader:`
      uniform mat4 neck;
      attribute float tip;
      varying vec3 local,N,world,tint;
      varying float end;
      void main(){
        local=position;end=tip;tint=color;
        float weight=smoothstep(.008,.046,position.z);
        vec3 p=mix(position,(neck*vec4(position,1.)).xyz,weight);
        N=mat3(modelMatrix)*mix(normal,mat3(neck)*normal,weight);
        world=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform sampler2D stamp,tweed;
      uniform float sensitivity;
      varying vec3 local,N,world,tint;
      varying float end;
      void main(){
        vec3 L=normalize(vec3(2.54,1.81,.285)-world);
        vec3 sky=normalize(vec3(3.7,1.847,3.11)-world);
        vec3 n=normalize(N),V=normalize(cameraPosition-world);
        float rim=pow(max(0.,1.-abs(dot(n,V))),2.);
        vec2 a=vec2(local.y-.119*local.z+.00084*sin(local.z*129.+local.y*226.),-local.z);
        vec2 b=vec2(local.x*(1.+local.z*3.8),-local.z-.23*local.y);
        vec4 fibres=mix(texture2D(stamp,a*vec2(14.,10.)),texture2D(stamp,b*vec2(15.,10.)),smoothstep(.41,.97,abs(n.y)))-.5;
        float d=texture2D(tweed,(a+b)*vec2(12.,9.)).x-.5;
        float pile=max(.21,.86+fibres.r*1.02+fibres.b*.55+.27*d+.354*end);
        float warm=max(.0,.18+.82*dot(n,L)),cool=max(.0,.19+.81*dot(n,sky));
        vec3 light=vec3(.27,.266,.31)+vec3(1.37,.852,.465)*warm+vec3(.49,.726,1.12)*cool;
        vec3 hue=tint*light;
        hue+=(vec3(.177,.109,.043)*warm+vec3(.074,.118,.171)*cool)*rim*(.39+end);
        float shadow=.44+.56*smoothstep(.003,.039,local.y);
        float flake=texture2D(tweed,vec2(1.3*local.x+local.y,local.z)*9.7).r-.5;
        float silver=smoothstep(.15,.74,flake+.33*fibres.g+.26*fibres.a);
        float flank=smoothstep(.006,.043,local.y);
        hue+=vec3(.087,.074,.056)*silver*(.61+rim)*flank;
        hue*=shadow*pile*sensitivity*(.913+.41*flake+.22*fibres.a);
        float chin=1.-smoothstep(.021,.039,local.y);
        hue+=vec3(.021,.017,.012)*chin*max(.17,pile);
        gl_FragColor=vec4(hue,1.);
        #include <colorspace_fragment>
      }`
  });
  const surface=mesh(body,g,material);surface.name='Agouti';surface.frustumCulled=false;
  return {material,dress(){head.updateMatrix();pose.copy(head.matrix).multiply(pivot)}};
}

function ear(face,s){
  const outer=group(face,.01518*s,.0547,.0394);
  outer.name='Auricle';
  // A rolled and slightly asymmetric free edge, with a continuous seam
  // at 2π. The lower fold is buried in the nap above the cheek.
  function sheet(a,r){
    const x=r*sin(a),y=r*cos(a);
    const root=1.-step(-.94,-.084,y),lobe=1.-.181*root;
    const shell=.00056*sin(4*a+.44*s)*r*r+.00039*sin(7*a)*r**4;
    const roll=.00146*step(.79,.94,r)-.00142*step(.944,1,r);
    const hollow=-.00387*(1.-r*r);
    const crest=.00273*Math.exp(-(((x*s-.29-.28*y)/.163)**2+((y+.146)/.582)**2));
    return [.01316*x*(.917+.057*y)*lobe+.0012*y*s,
      .01432*y+.00847-.00094*x*s+.16*shell,
      hollow+crest+roll-.00084*s*x+.00113*sin(2*a)*r+shell+.0044*root];
  }
  const tissue=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x130b0a,shininess:17});
  tissue.onBeforeCompile=s=>{
    s.uniforms.grain={value:nap};s.uniforms.sight=sensitivity;
    s.vertexShader='varying vec3 skin,site;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      skin=position;site=(modelMatrix*vec4(position,1.)).xyz;`);
    s.fragmentShader='varying vec3 skin,site;uniform sampler2D grain;uniform float sight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float fuzz=texture2D(grain,vec2(skin.x,skin.y)*21.).r-.5;
      float warmth=texture2D(grain,vec2(skin.x,skin.y)*4.9).r-.5;
      vec3 edge=normalize(vec3(3.8,1.84,3.09)-site),toward=normalize(cameraPosition-site);
      float thin=smoothstep(.001,.016,skin.y);
      float back=smoothstep(-.99,-.14,-dot(edge,toward));
      float veins=sin(2874.*skin.x+311.*skin.y+1.41*sin(615.*skin.y+warmth));
      outgoingLight*=.819+fuzz*.494+warmth*.311;
      outgoingLight+=vec3(.077,.031,.014)*thin*(.29+.71*back)*(.9+fuzz*.43);
      outgoingLight.gb*=1.-.161*thin*smoothstep(.805,.986,veins);
      outgoingLight*=sight;
      #include <opaque_fragment>`);
  };
  model(outer,({add})=>{
    const w=58,h=25;
    const g=new T.PlaneGeometry(2,2,w,h),pos=g.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setXYZ(i,...sheet((i%(w+1))*2*PI/w,Math.floor(i/(w+1))/h));
    g.computeVertexNormals();
    const basal=new T.Color('#614338'),pink=new T.Color('#a27368'),rim=new T.Color('#675343'),c=new T.Color();
    add(g,basal,0,0,0,1,1,1,[0,0,0],(p,k,i)=>{
      const r=Math.floor(i/(w+1))/h,m=step(.73,.974,r);
      const live=step(-.0041,.013,p.y)*(.919-.328*r+.1*sin(441*p.x+62*p.y));
      return c.copy(basal).lerp(pink,live).lerp(rim,m*.979).multiplyScalar(.59+step(-.002,.019,p.y)*.847);
    });
    const xy=[],norms=[],tones=[],rng=seed(9171+s*49);
    const v=vec(),t=vec(),q=vec();
    for(let j=0;j<1112;j++){
      const a=rng()*PI*2,border=j<681,r=border?.843+.157*rng():Math.sqrt(rng());
      v.fromArray(sheet(a,r));
      const height=.00063+rng()**2*(border?.00213:.00137);
      t.set(sin(a)*height,.34*height+cos(a)*height,.00037-.00062*rng());
      q.set(-t.y,t.x,0).normalize().multiplyScalar(.000043+.000043*rng());
      c.set(j%6?'#988775':'#e2cdb0').multiplyScalar(.313+.76*rng());
      for(let k=0;k<3;k++){
        const l=(k===2?0:k?1:-1);
        xy.push(v.x+l*q.x+(k===2?t.x:0),v.y+l*q.y+(k===2?t.y:0),v.z+.00003+(k===2?t.z:0));
        norms.push(.53*sin(a),.53*cos(a),.848);tones.push(c.r,c.g,c.b);
      }
    }
    const fly=new T.BufferGeometry();
    fly.setAttribute('position',new T.Float32BufferAttribute(xy,3));
    fly.setAttribute('normal',new T.Float32BufferAttribute(norms,3));
    add(fly,rim,0,0,0,1,1,1,[0,0,0],(p,k,i)=>c.fromArray(tones,3*i));
  },tissue);
  return outer;
}
// The eye fits the loft. Find the exact local surface by inverting the
// same spline, rather than balancing a dark sphere on top of the hair.
function orbit(face,s,blink){
  const xyz=[],nr=[],uv=[],ix=[],left=vec(),point=vec(),p=vec();
  const aim=vec(.832*s,.294,.478).normalize();
  const forward=vec(-s*.498,-.088,.859).normalize(),up=vec(-s*.311,.944,-.132).normalize();
  const rings=22,w=48;
  for(let j=0;j<=rings;j++){
    const r=.00001+1.43*j/rings;
    for(let i=0;i<=w;i++){
      const a=i*2*PI/w,u=cos(a)*r,v=sin(a)*r;
      const z=.06124+.00427*u;
      const y=.04731+.00392*v-.00054*u-.00026*u*u;
      let lo=12,hi=15;
      for(let n=0;n<13;n++){
        const m=.5*(hi+lo);
        if(curve(m)[0]<z)lo=m;else hi=m;
      }
      const slice=curve(.5*(hi+lo));
      let angle=s*Math.acos(clamp((y-slice[1])/slice[3],-.998,.998));
      for(let k=0;k<3;k++){
        outline(slice,angle,point);angle+=(point.y-y)/(slice[3]*sin(angle));
      }
      outline(slice,angle,point);
      const depth=.00042+.00235*Math.max(0.,1.-.881*r*r)+.00035*Math.exp(-((r-.989)**2)*139)-.00084*step(1.111,1.399,r);
      p.copy(point).addScaledVector(aim,depth);
      left.copy(aim).addScaledVector(forward,u*1.51).addScaledVector(up,v*1.42).normalize();
      const k=uv.length/2;
      xyz.push(p.x,p.y,p.z);nr.push(left.x,left.y,left.z);uv.push(u,v);
      if(j<rings&&i<w)ix.push(k,k+1,k+w+1,k+w+1,k+1,k+w+2);
    }
  }
  const g=new T.BufferGeometry();
  g.setIndex(ix);
  for(let [key,a,d] of [['position',xyz,3],['normal',nr,3],['uv',uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(a,d));
  const cornea=mesh(face,g,new T.ShaderMaterial({side:T.DoubleSide,
    uniforms:{...reflectionFields,blink,grain:{value:nap}},
    vertexShader:`
      varying vec3 world,N;
      varying vec2 coord;
      void main(){
        coord=uv;world=(modelMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform float exposure,embers,blink;
      uniform sampler2D grain;
      varying vec3 world,N;
      varying vec2 coord;
      ${polishGLSL}
      void main(){
        vec3 n=normalize(N),V=normalize(cameraPosition-world);
        vec3 sky=normalize(vec3(3.8,1.875,3.11)-world),torch=normalize(vec3(2.54,1.815,.184)-world);
        float r=length(coord),f=texture2D(grain,coord*.119).r;
        float slit=coord.y+.178*coord.x*coord.x+blink*(1.32-.31*abs(coord.x));
        float h=max(r,slit+.129);
        float wet=1.-smoothstep(.855,1.009,h);
        float fr=pow(max(0.,1.-dot(n,V)),3.);
        vec3 room=environmentAt(world,reflect(-V,n),.82,false);
        float iris=smoothstep(.521,.803,r)*(.57-.42*coord.y);
        vec3 dark=vec3(.00166,.00123,.00184)+iris*vec3(.022,.012,.006)*(.58+f*.72);
        dark+=room*room*(.046+.216*fr);
        float w=max(0.,dot(n,normalize(sky+V)));
        float a=max(0.,dot(n,normalize(torch+V)));
        dark+=vec3(.69,.847,1.)*(1.43*pow(w,264.)+.116*pow(w,17.));
        dark+=vec3(1.,.634,.352)*(.947*pow(a,326.)+.066*pow(a,26.));
        vec3 coat=mix(vec3(.038,.021,.014),vec3(.152,.106,.076),smoothstep(.97,1.305,h))*(.639+f*.63);
        coat+=vec3(.071,.056,.042)*exp(-493.*(h-1.044)*(h-1.044))*max(0.,-coord.y);
        gl_FragColor=vec4(mix(coat,dark,wet)*exposure,1.);
        #include <colorspace_fragment>
      }`
  }));
  cornea.name='Mouse cornea';
}
function glints(face,blink){
  for(const s of [-1,1])orbit(face,s,blink);
  const touch=new T.MeshPhongMaterial({vertexColors:true,specular:0x2d1613,shininess:34});
  model(face,({add,cord})=>{
    // Dimple both nares into one small irregular pad.
    const tip=new T.SphereGeometry(1,48,26);
    const {position:v}=tip.attributes;
    const deep=new T.Color('#45292b'),tissue=new T.Color('#a8736b'),blush=new T.Color('#c78a74'),dye=new T.Color();
    for(let j=0;j<v.count;j++){
      const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
      const pit=Math.exp(-(((Math.abs(x)-.551)/.24)**2+((y-.116-x*x*.196)/.205)**2));
      v.setXYZ(j,x*(1+.179*y),y+.113*x*x,z-.288*pit*step(.12,.76,z)-.043*Math.exp(-x*x*51));
    }
    tip.computeVertexNormals();
    add(tip,tissue,0,.0402,.08848,.00378,.00223,.00193,[0,0,.022],(p,q,j)=>{
      const x=q.getX(j),y=q.getY(j),z=q.getZ(j);
      const pigment=((Math.abs(x)-.58)/.251)**2+((y-.115-.298*x*x)/.208)**2;
      return dye.copy(tissue).lerp(blush,.51*step(-1,.9,y)).lerp(deep,step(1.07,.22,pigment)*step(.07,.39,z));
    });
    for(let s of [-1,1])cord('#4b2e28',[[0,.0338,.0856],[s*.002,.0334,.0852],[s*.0056,.033,.0825]],.00031,9,5);
    cord('#704f40',[[0,.0385,.0886],[0,.0366,.0882],[0,.0342,.085]],.00026,8,5);
  },touch);
  const oat=group(face,.00023,.032,.0853);oat.name='Stolen oat';oat.rotation.set(-.135,-.46,.148);
  model(oat,({add,cord})=>{
    const husk=new T.SphereGeometry(1,42,26),p=husk.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const notch=.27*Math.exp(-(((y-.12*sin(6*x))/.19)**2));
      p.setXYZ(i,x*(1.+.021*sin(19*y)),y*(.826+.113*sin(x*8.7))+.14*x*x,
        z*(.849-notch)+.226*x*x+.056*sin(36*x)+.17*Math.abs(z)+.109*sin(y*9+x*4));
    }
    husk.computeVertexNormals();
    const co=new T.Color('#b37d3e'),flour=new T.Color('#edd39c'),c=new T.Color();
    add(husk,co,0,0,0,.0104,.00432,.00333,[0,0,0],(p,a,k)=>c.copy(co).lerp(flour,clamp(.47+.31*sin(k*.293)+.17*sin(k*3.117))));
    cord('#92612e',[[-.009,-.00032,.00191],[-.004,-.00016,.00197],[.004,.00015,.00202],[.0093,.0001,.00174]],.00015,14,4);
    for(let i=0;i<6;i++)cord('#e0c286',[[.007,.00031*i,.0024],[.009,.00026*i,.0017],[.0105+.00062*sin(3*i),.00034*i,.0012]],.000066,5,3);
  });
  return oat;
}
function whiskers(face){
  const units=[];
  for(let s of [-1,1]){
    const pad=group(face,.0072*s,.0384,.078);
    const random=seed(s>0?139:849);
    const g=new T.BufferGeometry(),coords=[],ix=[],rgb=[],slope=[],width=[];
    const p=vec(),d=vec();
    for(let j=0;j<14;j++){
      const f=j/13-.5,len=.024+.021*random(),thick=(.000079+.000066*random());
      const path=new T.CatmullRomCurve3([vec(-s*.001,.008*f,0),
        vec(s*len*.37,.019*f+.004,.009+random()*.005),
        vec(s*len*.733,.031*f+.005,.005+random()*.008),
        vec(s*len,.043*f+.0018*cos(j*4),-.008+random()*.017)]);
      for(let i=0;i<=18;i++){
        const t=i/18,k=width.length;
        path.getPoint(t,p);path.getTangent(t,d);
        const c=(j%3?.52:.185)*(.21+.79*step(.01,.44,t))*(.84+random()*.16);
        for(let a of [-1,1]){
          coords.push(...p.toArray());slope.push(...d.toArray());rgb.push(c,c*.873,c*.716);
          width.push(a*thick*(1-t*.842));
        }
        if(i<18)ix.push(k,k+1,k+2,k+1,k+3,k+2);
      }
    }
    g.setIndex(ix);
    for(const [name,v,n]of [['position',coords,3],['course',slope,3],['color',rgb,3],['r',width,1]])
      g.setAttribute(name,new T.Float32BufferAttribute(v,n));
    const bundle=filaments(pad,g);bundle.name='Tactile hairs';
    units.push(pad);
  }
  return units;
}
// The top of each stocking buries into the arched loft. A continuous
// taper at the ankle leaves only the heel and splayed toes bare.
function stocking(parent,s,front,material){
  const rng=seed(front?8231+s:48911+s);
  const g=new T.BufferGeometry(),coords=[],ix=[],rgb=[],normal=[],tips=[];
  const under=new T.Color('#a99782'),top=new T.Color('#67594f'),c=new T.Color(),p=vec(),n=vec(),t=vec(),w=vec();
  function profile(u,r){
    const y=-.01372+.00089*sin(r*3)*(1-u)+(front?.0283:.0333)*u;
    const joint=step(.02,.7,u),bend=sin(PI*u);
    const topEdge=step(.56,1,u);
    const thick=(front?.00286+.0033*joint:.00293+.00634*joint)*(1-.58*topEdge);
    const rz=front?thick*1.15:thick*(1+.588*joint);
    const z=front?-.0037*bend:mix(-.001,.006,joint)-.005*sin(2*PI*u);
    p.set(((front?-.0004:-.002)*joint-.0044*topEdge)*s+thick*cos(r),y,z+rz*sin(r));
    n.set(cos(r),-.172*(1-u)+.21*topEdge,sin(r)*thick/rz).normalize();
    c.copy(under).lerp(top,.099+.793*joint).multiplyScalar(.828+.22*joint);
  }
  function pt(v,end){
    coords.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);rgb.push(c.r,c.g,c.b);tips.push(end);
  }
  for(let j=0;j<=22;j++)for(let i=0;i<=21;i++){
    const k=tips.length;profile(j/22,2*PI*i/21);pt(p,0);
    if(j<22&&i<21)ix.push(k,k+22,k+1,k+1,k+22,k+23);
  }
  for(let f=0;f<(front?1136:1702);f++){
    const u=.046+.933*rng(),r=2*PI*rng();
    profile(u,r);
    const k=tips.length,v=.000117+.000118*rng();
    c.multiplyScalar(.536+1.154*rng());
    t.set(-sin(r),0,cos(r)).multiplyScalar(v);
    pt(w.copy(p).add(t),0);pt(w.copy(p).sub(t),0);
    w.copy(p).addScaledVector(n,.00028+.00076*rng());
    w.y-=.0014+.0026*rng();w.z-=.00034+.0014*rng();
    pt(w,1);ix.push(k,k+1,k+2);
  }
  g.setIndex(ix);
  for(const [name,v,n]of [['position',coords,3],['normal',normal,3],['color',rgb,3],['tip',tips,1]])
    g.setAttribute(name,new T.Float32BufferAttribute(v,n));
  mesh(parent,g,material);
}
// One small contact mask per foot, built from the actual toe centres.
// The arch is soft. Where a fingertip presses into the board the
// shadow narrows, and dissolves as that foot comes up.
function soleShade(root,front,pads){
  const w=.027,h=.039,len=front?.0063:.0094;
  const layer=shadow(root,w,h),mask=document.createElement('canvas');
  mask.width=108;mask.height=156;
  const ctx=mask.getContext('2d');
  function cast(a,b,r,f){
    const x=54+4000*a,y=78+4000*(b-len),d=r*4000;
    const g=ctx.createRadialGradient(x,y,0,x,y,d);
    g.addColorStop(0,'rgba(255,255,255,'+f+')');
    g.addColorStop(.52,'rgba(255,255,255,'+.41*f+')');
    g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,108,156);
  }
  cast(0,len*.72,.013,.54);
  cast(0,len*.24,.0079,.64);
  cast(0,len*1.1,.0078,.8);
  for(const [x,z] of pads){
    cast(.81*x,z-.003,.00472,.72);
    cast(x,z,.00274,.98);
    cast(x,z+.00051,.00189,.85);
  }
  layer.material.map=new T.CanvasTexture(mask);
  layer.material.color.setHex(0x080405);
  return layer;
}
function feet(root,base){
  const material=base.clone();
  material.uniforms.stamp=base.uniforms.stamp;material.uniforms.tweed=base.uniforms.tweed;
  material.uniforms.sensitivity=sensitivity;material.uniforms.neck.value.identity();
  material.fragmentShader=material.fragmentShader.replace('smoothstep(.003,.039,local.y)','smoothstep(-.031,.011,local.z)');
  material.vertexShader=material.vertexShader.replace('local=position;', 'local=vec3(position.x+.014,position.z+.021+.36*position.x,position.y-.016);');
  const joints=[];
  for(let i=0;i<4;i++){
    const s=i%2===0?-1:1,front=i<2,x=s*(front?.014:.019),z=front?.022:-.044;
    const digit=group(root,x,0,z);
    const limb=group(root,x,.021,z);
    stocking(limb,s,front,material);
    digit.name=front?'Mouse forepaw':'Mouse hindpaw';
    model(limb,({cord,ball})=>{
      // Fur spills over the wrist, leaving a much slimmer, warm ankle.
      cord('#92645b',[[0,-.009,-.00076],[0,-.014,.00013],[0,-.01759,.00061]],front?.00262:.00296,9,9);
      ball('#986e60',0,-.01643,.00028,.00279,.00266,.00237);
    });
    const pads=[];
    model(digit,({ball,cord,add})=>{
      const base=front?.0038:.0063;
      const palm=new T.SphereGeometry(1,19,13);
      const q=palm.attributes.position;
      for(let v=0;v<q.count;v++){
        const x=q.getX(v),y=q.getY(v),z=q.getZ(v);
        q.setXYZ(v,x*(1.+z*.21),y*(1.-.263*z)-.103*z,z);
      }
      palm.computeVertexNormals();
      add(palm,'#af8072',0,.00325,base,.00421,.00274,front?.0054:.0083,[-.068,.04*s,.014]);
      const bone=new T.Color('#b08072'),tip=new T.Color('#d1a796'),hue=new T.Color();
      for(let k=0;k<(front?4:5);k++){
        const f=k-(front?1.5:2),side=f*s;
        const l=base*2+.00671-.00167*Math.abs(f)+.0003*sin(7*k+1.5*s)-(side< -1.9?.0015:0);
        const lobe=f*.00309+s*.00036;
        pads.push([lobe,l]);
        const met=new T.CatmullRomCurve3([
          vec(f*.00132,.00388,base*.83),vec(f*.00188,.00273,l-.0054),
          vec(f*.00254,.00333,l-.00297),vec(lobe,.00148,l-.0003),vec(lobe,.00124,l+.00049)]);
        const tube=new T.TubeGeometry(met,15,1.,7);
        const p=tube.attributes.position,where=vec(),stretch=vec();
        for(let n=0;n<p.count;n++){
          const u=Math.floor(n/8)/15;
          met.getPointAt(u,where);
          const taper=.0011-.00043*u+.000155*Math.sin(PI*3.46*u+.98)*u;
          stretch.fromBufferAttribute(p,n).sub(where).multiplyScalar(taper);
          stretch.y*=.94;stretch.add(where);p.setXYZ(n,stretch.x,stretch.y,stretch.z);
        }
        tube.computeVertexNormals();
        add(tube,bone,0,0,0,1,1,1,[0,0,0],(point,b,j)=>{
          const u=Math.floor(j/8)/15;
          return hue.copy(bone).lerp(tip,.58*u+.167*sin(11*u)).multiplyScalar(.815+.21*step(.00036,.0027,point.y));
        });
        ball('#c99888',f*.00254,.00317,l-.003,.00104,.00114,.00124);
        const nail=new T.ConeGeometry(.000446,.00217,8,6);
        const np=nail.attributes.position;
        for(let j=0;j<np.count;j++){
          const u=clamp(.5+np.getY(j)/.00217);
          np.setZ(j,np.getZ(j)+u*u*.00054);
        }
        nail.computeVertexNormals();
        add(nail,'#dbcbb4',lobe,.00107,l+.0009,1,1,1,[1.754,f*.069,0]);
      }
    });
    const shade=soleShade(root,front,pads);
    joints.push({s,front,x,z,limb,digit,shade});
  }
  const gravity=vec(0,-1,0),fromAnkle=vec();
  return (motion,breath)=>{
    for(let i=0;i<4;i++){
      const {front,s,x,z,limb,digit,shade}=joints[i];
      const foot=motion.feet[i];
      const lift=foot.swing;
      const roll=(foot.left?-1:1)*(front?.149:.267);
      digit.position.set(foot.x,foot.y,foot.z);
      digit.rotation.set(lift*(.16+.176*sin(PI*foot.land)),foot.yaw+roll,.063*lift*s,'YXZ');
      const dy=.021+breath*.00062+.0017*motion.move-.00211*motion.landing;
      const far=step(.009,.031,Math.hypot(foot.x-x,foot.z-z));
      const transfer=.14+.233*far;
      limb.position.set(mix(x,foot.x,transfer),dy,mix(z,foot.z,transfer));
      fromAnkle.set(foot.x,foot.y+.00396,foot.z).sub(limb.position);
      limb.scale.y=fromAnkle.length()/.01716;
      limb.quaternion.setFromUnitVectors(gravity,fromAnkle.normalize());
      const len=front?.0063:.0094;
      shade.position.x=foot.x+sin(foot.yaw+roll)*len;
      shade.position.z=foot.z+cos(foot.yaw+roll)*len;
      shade.position.y=.000059-root.position.y;
      shade.visible=root.position.y<.002;
      shade.material.opacity=.968-.824*step(.0002,.0083,foot.y+root.position.y);
      shade.rotation.z=foot.yaw+roll;
    }
  };
}
function trail(root){
  const n=55,sides=9;
  const g=new T.BufferGeometry(),data=new T.Float32BufferAttribute((n+1)*sides*3,3).setUsage(T.DynamicDrawUsage);
  const indices=[],pigment=[];
  for(let k=0;k<=n;k++)for(let j=0;j<sides;j++){
    if(k<n){
      let a=k*sides+j,b=k*sides+(j+1)%sides;
      indices.push(a,b,a+sides,b,b+sides,a+sides);
    }
    const hue=new T.Color(k%2?'#906a63':'#a77667');
    hue.multiplyScalar(.858+.236*cos(j*PI*2/sides));pigment.push(hue.r,hue.g,hue.b);
  }
  g.setAttribute('position',data);g.setAttribute('color',new T.Float32BufferAttribute(pigment,3));g.setIndex(indices);
  const tail=mesh(root,g,new T.MeshPhongMaterial({side:T.DoubleSide,specular:0x22101b,vertexColors:true,shininess:23}));
  tail.frustumCulled=false;
  const p=vec(),tangent=vec(),side=vec(),normal=vec(),y=vec(0,1,0);
  const shades=Array.from({length:7},()=>shadow(root,.029,.064));
  return (time,u,move,bob)=>{
    p.set(0,.038+bob,-.059);
    let lag=sin(11*u+time*.7);
    for(let k=0;k<=n;k++){
      const v=k/n,angle=.557*sin(6.121*v+5*u-.541)+.41*lag+.14*v*sin(8*v-time*5.26)*move;
      const h=.00249+(.0341+bob)*(1-step(-.063,.416,v))+.00187*v*v*(1+sin(7.3*v+time*1.73));
      tangent.set(.00237*sin(angle),h-p.y,-.00237*cos(angle));
      p.add(tangent);tangent.normalize();
      side.crossVectors(tangent,y).normalize();normal.crossVectors(side,tangent).normalize();
      const r=(.00308*(1-.786*v)+.00016*sin(k*2.98))*Math.sqrt(1-v**48);
      for(let j=0;j<sides;j++){
        let phi=2*PI*j/sides,a=r*cos(phi),b=r*sin(phi);
        data.setXYZ(k*sides+j,p.x+a*side.x+b*normal.x,p.y+a*side.y+b*normal.y,p.z+a*side.z+b*normal.z);
      }
      if(k%8===6){
        const dark=shades[(k-6)/8];
        dark.position.set(p.x,.00082,p.z);dark.visible=root.position.y<.002;dark.material.opacity=.62*(1-step(.006,.031,h));
      }
    }
    data.needsUpdate=true;g.computeVertexNormals();
  };
}
export function mouse(scene){
  const root=group(scene),body=group(root),head=group(body,0,.044,.030);
  root.name='House mouse';head.name='Mouse head';
  const face=group(head,0,-.044,-.03);
  const {dress,material}=pelage(body,head),ears=[ear(face,-1),ear(face,1)];
  const blink={value:0},strings=whiskers(face),kernel=glints(face,blink);
  const track=feet(root,material),tail=trail(root);
  const shade=shadow(root,.126,.217);shade.position.set(0,.00092,-.009);shade.material.opacity=.896;
  const shadowHead=shadow(root,.085,.113);shadowHead.position.set(.013,.00094,.038);shadowHead.material.opacity=.545;
  const floor=shadow(root,.16,.263);floor.position.set(-.021,.00088,.021);floor.material.opacity=.41;
  const locate=floorRun();
  return {root,head,update(t,subdued=false){
    const motion=locate(t);
    const {u,k:stride,yaw,at,move,landing}=motion;
    const still=1-move;
    root.position.copy(at);root.rotation.y=yaw;
    const wave=subdued?0:t,breath=sin(wave*12.4);
    const pulse=sin(stride*PI*2);
    const bob=.00047*breath+move*(.00116+.00206*pulse*pulse)-.00261*landing;
    const floorOn=1-step(.002,.056,at.y);
    floor.position.y=shade.position.y=shadowHead.position.y=.00084-at.y;
    floor.material.opacity=.46+.144*landing;
    shade.material.opacity=.928*(.145+.855*floorOn);
    shadowHead.material.opacity=(.429+.235*floorOn)*(1.-.261*still);
    shadowHead.position.x=-.0092*step(2.49,2.84,t)*(1-step(4.29,4.56,t));
    shadowHead.position.z=.048;
    const aware=step(2.49,2.84,t)*(1-step(4.29,4.56,t));
    const sound=step(3.013,3.138,t)*(1-step(3.693,3.972,t));
    const fidget=(subdued?0:1)*aware;
    const nibble=fidget*(step(3.84,3.923,t)-step(4.219,4.388,t));
    blink.value=subdued?0:1-step(.009,.079,Math.min(Math.abs(t-2.736),Math.abs(t-4.416)));
    body.position.y=bob;
    body.scale.x=1+.014*breath;
    body.scale.z=1+move*.026*cos(stride*PI*2);
    head.position.set(.00052*sin(3.72*wave),.044+still*.0024+.00054*breath,.03);
    head.rotation.set(-.144*still+.088*move*sin(stride*PI*2)+.034*sin(22.7*wave)-.132*sound,
      -.435*aware+.281*sound+.089*sin(4.63*wave),.048*sin(wave*5.31)*still);
    kernel.rotation.z=.148+.094*nibble*sin(35.5*wave);
    kernel.position.y=.0318+.00087*nibble*sin(35.5*wave);
    for(let i=0;i<2;i++){
      const side=2*i-1;
      ears[i].rotation.set(-.267-.394*move+.079*sin(12*wave+i),side*(.574+.248*sound+.148*cos(5.27*wave+3*i)),-side*(.267+.153*move));
      strings[i].rotation.y=side*(.093+.193*sin(wave*35.8+.348*i)*(.28+.72*still));
    }
    track(motion,breath);tail(wave,u,move,bob);dress();
  }};
}
