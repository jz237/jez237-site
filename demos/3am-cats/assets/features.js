import * as T from './three.module.min.js';
import {fitHead} from './likeness.js';
import {group,model,mesh,vec,sin,cos,PI,step} from './shapes.js';
import {eyes,nap} from './coat.js';
import {filaments} from './feelers.js';
import {grooming} from './groom.js';

function grid(w,h,at){
  const p=[],ix=[],uv=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const u=2*i/w-1,v=j/h;
    p.push(...at(u,v));uv.push(u,v);
    if(i<w&&j<h){const a=j*(w+1)+i;ix.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  return g;
}
import {glowLevel,sensitivity} from './optics.js';
const membrane=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x1d1015,shininess:22});
membrane.onBeforeCompile=s=>{
  s.uniforms.heat=glowLevel;s.uniforms.sight=sensitivity;s.uniforms.grain={value:nap};s.uniforms.strands={value:grooming()};
  s.vertexShader='varying vec3 ear,world;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ear=position;world=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader='uniform float heat,sight;uniform sampler2D grain,strands;varying vec3 ear,world;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 windowAt=world.x< -3.8?vec3(-7.94,1.92,-2.94):world.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23);
    vec3 V=normalize(cameraPosition-world),F=vec3(3.08,.47,-2.55)-world;
    float farSide=smoothstep(.04,.95,-dot(V,normalize(windowAt-world)));
    float bonfire=heat*smoothstep(.01,.93,-dot(V,normalize(F)))/(1.+dot(F,F));
    float thin=smoothstep(.007,.032,ear.y)*(1.-smoothstep(.041,.057,ear.y));
    float vein=texture2D(grain,vec2(ear.x-.37*ear.y,ear.y)*vec2(6.,1.1)).r;
    vec2 along=vec2(.792*ear.x+.611*ear.z-.091*ear.y,.946*ear.y+.226*ear.z);
    vec4 lock=texture2D(strands,along*vec2(14.3,9.1))-.5;
    float nap=.72*lock.r+.328*lock.b+.21*lock.g;
    float hair=1.-smoothstep(.037,.111,diffuseColor.r);
    float halfArc=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
    float glimmer=pow(halfArc,2.4)*(.879+nap);
    float whiteLight=clamp(1.-farSide*.23+normal.y*.29,.37,1.15);
    outgoingLight*=.784+vein*.317+nap*(.27+.82*hair);
    outgoingLight+=hair*(.0037+.0094*nap)*whiteLight;
    outgoingLight+=vec3(.042,.083,.146)*glimmer*hair*(.44+.56*farSide);
    outgoingLight+=vec3(.16,.055,.023)*glimmer*bonfire;
    float veins=sin(ear.y*441.+ear.x*1361.+.94*sin(291.*ear.y+1.87*sin(318.*ear.x)));
    float membrane=(1.-hair)*thin;
    float fork=sin(ear.x*874.-ear.y*321.+1.37*sin(425.*ear.y+200.*ear.x));
    outgoingLight.gb*=1.-.31*membrane*(.54*smoothstep(.71,.988,veins)+.46*smoothstep(.834,.958,fork));
    outgoingLight+=vec3(.034,.016,.013)*membrane*(.38+vein*.5+nap*.48);
    outgoingLight+=vec3(1.,.137,.066)*(.032*farSide+.169*bonfire)*thin*(.58+.58*vein);
    outgoingLight*=sight;
    #include <opaque_fragment>`);
};
function pinna(head,s,id,base){
  // The back rolls around the inside of a wide cone. Both lips start
  // below the temple; at rest only its upper two thirds are visible.
  const g=group(head,s*.043,.032,-.0007);
  g.name='Pinna';
  const fit=fitHead(id);
  const tips=fit.height+(id==='cosmo'?.0663:id==='luca'?.0581:.0653)-s*(id==='taco'?-.00139:.00171);
  const tort=id==='taco'&&s>0;
  const fur=tort?'#756052':base;
  const lining=new T.Color(id==='taco'?'#aa7363':'#6e4849'),margin=new T.Color(fur),shade=new T.Color();
  function surface(u,v,back=false){
    const taper=(1-.519*v)*Math.sqrt(Math.max(0,1-v**5.4));
    const lip=Math.pow(Math.max(0,1-u*u),.51);
    const fold=Math.exp(-((v-.31)**2)*98)*Math.exp(-((u-.74)**2)*69);
    const arc=sin(PI*v);
    const tip=step(.58,1,v);
    const x=s*(-.00965+((id==='luca'?.03341:.0306)+fit.span)*v+.00429*arc+.00162*s*v+
       (.0289+.0038*arc)*u*taper-.0046*fold-.0017*u*tip*(1-v)+
       (back?.0076:-.0006)*lip*taper*arc-.00337*step(.802,1,u)*taper-.00234*step(.78,1,v));
    const y=-.0188+(tips+.0188)*v-.0126*(1-v)*u+.00251*(1-u*u)*step(.771,.923,v)*(1-step(.934,1,v))
        +(.00189*sin(3.9*u)-.00155*u*u)*taper*(1-tip*.829)-.00328*fold+.0011*arc*u*s;
    const depth=(back?.0412-.0132*v:.0155-.0037*v)*lip*taper;
    const z=.0224-.0263*v-.0033*tip-.0237*u*taper-.0011*s*arc
       -depth-.0051*fold+.00314*arc*cos(4*u)+.0039*arc*(1-u*u)*(back?0:1)+.0024*arc*step(.83,1,u);
    return [x,y,z];
  }
  model(g,({add,cord,ball})=>{
    const shell=grid(34,30,(u,v)=>surface(u,v,true));
    add(shell,fur);
    const inside=grid(48,34,surface);
    add(inside,fur,0,0,0,1,1,1,[0,0,0],(q,a,k)=>{
      const u=inside.attributes.uv.getX(k),v=inside.attributes.uv.getY(k);
      const bare=step(.274,.605,v)*step(.97,.648,v)*step(.918,.14,Math.abs(u+.071));
      return shade.copy(margin).lerp(lining,bare*(.794+.159*sin(6.*u+v)));
    });
    for(const a of [-1,1]){
      const rim=Array.from({length:41},(_,i)=>surface(a,1-(1-i/40)**1.54));
      const curl=new T.CatmullRomCurve3(rim.map(p=>vec(...p)));
      const edge=new T.TubeGeometry(curl,49,.00149,8);
      const at=vec(),v=vec(),p=edge.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=Math.floor(i/9)/49;
        curl.getPointAt(t,at);
        v.fromBufferAttribute(p,i).sub(at).multiplyScalar(1.37-.679*t-.588*step(.854,1,t));
        v.z*=1.11;v.add(at);p.setXYZ(i,v.x,v.y,v.z);
      }
      edge.computeVertexNormals();add(edge,fur);
      const ridge=grid(10,22,(u,v)=>{
        const q=surface(a*(.74-.163*v+.077*u),.218+.471*v);
        q[2]+=.0036*Math.sqrt(1-u*u)*sin(PI*v)-.0006;
        return q;
      });
      add(ridge,a===1?'#65433c':'#462e2e');
    }
    // A second lip at the outside bottom edge (cutaneous marginal pouch).
    const pocket=grid(18,12,(u,v)=>{
      const q=surface(.832+.165*u,.199+v*.226);
      const wide=sin(v*PI)*(1-u*u);
      return [q[0]+s*.0061*wide,q[1],q[2]+.0031*wide-.0003];
    });
    add(pocket,fur);
    let seed=87331+(s+1)*634;
    const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const pos=[],norms=[],hues=[];
    const col=new T.Color(),dir=vec(),axis=vec(),a=vec(),b=vec(),root=vec();
    // Narrow tapered fans instead of thick intersecting tubes. Pale
    // inner furnishings sweep across the opening, the dark nap climbs.
    for(let j=0;j<8118;j++){
      const inner=j<2151,back=j>=3461,edge=j>=4812,ridge=j>=5826;
      const v=inner?.263+.587*r()**1.21:ridge?.251+.731*r():.124+.871*r();
      const sign=r()>.523?1:-1;
      const u=sign*(ridge?.911+.089*r():edge?.954+.046*r():back?r():(inner?.51+.489*r():.73+.27*r()));
      root.fromArray(surface(u,v,back&&!ridge));
      let l=inner?.0038+.0192*r()**1.56:.0031+.007*r()*(1-v*.39);
      const thin=(.000071+.000119*r())*(inner?.975:1);
      if(inner){
        dir.set(-s*u*(.681+.737*r()),.011+.912*r()+.221*sign,.37+r()*.581);
        col.set(j%6===0?'#e4cdbb':j%3?'#a99382':fur).multiplyScalar((.491+.622*r())*(id==='taco'?1.28:.46)*(.319+.681*step(.814,.451,v)));
      }else{
        dir.set(s*(.265+.36*u+.24*r()),.73+.311*r(),back?-.4-r()*.34:-.097+.32*r());
        col.set(fur).multiplyScalar(.669+1.35*r());
      }
      if(edge){
        // Outward guard hairs break the cartilage silhouette; a much
        // smaller number grow into fine tufts just below the apex.
        const turn=u*.366+.25*(1-v);
        dir.set(s*(turn+.3*(r()-.5)),.84+.27*r(),.24-.32*r()-.36*v);
        l*=.67+(j%13===0?.72:.13);
        if(!(j%11))col.multiplyScalar(2.16);
      }
      if(ridge){
        root.x+=s*(r()-.474)*.00326;
        root.z+=.00126+.00241*r();
        dir.set(-s*(.703*sign+.28*r()),.267+r()*.674,.138+.34*r());
        l=.0036+.012*r()*(1-v);
        col.set(fur).multiplyScalar(.831+1.08*r());
      }
      if(id==='taco'&&j%5!==1){
        const auburn=step(.081,.794,sin(12*v-2.1*u+6*s)*.41+.35*sin(23*u+6*v)+.45*(r()-.26)+.132*s);
        col.lerp(shade.set('#c38652'),auburn*(inner?.53:.71)*step(.967,.637,v));
      }
      dir.normalize();
      axis.set(s*u*.85,.12,back?-1:.55).normalize();
      a.crossVectors(dir,axis).normalize().multiplyScalar(thin);
      for(let i=0;i<3;i++){
        b.copy(root).addScaledVector(a,i===2?0:i?1:-1).addScaledVector(dir,i===2?l:0);
        pos.push(b.x,b.y,b.z);norms.push(axis.x,axis.y,axis.z);
        hues.push(col.r,col.g,col.b);
      }
    }
    const fibre=new T.BufferGeometry();
    fibre.setAttribute('position',new T.Float32BufferAttribute(pos,3));fibre.setAttribute('normal',new T.Float32BufferAttribute(norms,3));
    add(fibre,fur,0,0,0,1,1,1,[0,0,0],(p,a,k)=>shade.fromArray(hues,3*k));
  },membrane);
  // Three short fans arise at different depths of the pinna. Sample the
  // living cartilage surface for every root, then bow the bright tips
  // across it. The pale hairs in the portrait cross the lip, not the head.
  const gold=id==='taco',count=gold?534:429;
  const xy=[],directions=[],widths=[],colours=[],index=[];
  let seed=(s+2)*81173+(gold?29531:id==='luca'?1024:829);
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const root=vec(),control=vec(),tip=vec(),point=vec(),tangent=vec(),tint=new T.Color();
  for(let j=0;j<count;j++){
    const edge=random()<.568?-1:1,kind=j%11;
    const higher=kind<3,hidden=kind>8;
    const v0=higher?.638+random()*.239:hidden?.254+random()*.202:.334+.293*random();
    const u0=edge*(.846+.115*random()-(hidden?.193:.133)*random());
    const sweep=(.431+.649*random())*(higher?.85:1.);
    const top=v0+(.047+.146*random())*(higher?.407:1)*(edge>0?.74:1);
    const roll=(random()-.5)*.046+.037;
    root.fromArray(surface(u0,v0));
    root.z+=.00017+random()*.0016;
    control.fromArray(surface(u0*(1.-.46*sweep),.5*(v0+top)+roll));
    tip.fromArray(surface(u0*(1.-sweep),top));
    control.z+=.0031+.0051*random();tip.z+=.0014+.0068*random();
    const nearBlack=random()<.21;
    const even=gold?1.48:.822;
    const pale=(.181+.784*random())*(higher?.58:1)*even;
    tint.set(nearBlack?'#694e42':random()<.4?'#f9dfc9':'#dacabe');
    if(gold&&random()>.64)tint.set('#d8a167');
    const radius=.000061+.000072*random();
    for(let m=0;m<=4;m++){
      const f=m*.25,k=1.-f;
      point.copy(root).multiplyScalar(k*k).addScaledVector(control,2*f*k).addScaledVector(tip,f*f);
      tangent.copy(control).sub(root).multiplyScalar(k).addScaledVector(tip,f).addScaledVector(control,-f);
      const h=xy.length/3,b=pale*(.17+.69*step(0,.48,f))*(.54+.46*k);
      for(let side of [-1,1]){
        xy.push(point.x,point.y,point.z);directions.push(tangent.x,tangent.y,tangent.z);
        colours.push(tint.r*b,tint.g*b,tint.b*b);
        widths.push(side*radius*(1.-.954*f*f));
      }
      if(m<4)index.push(h,h+1,h+2,h+1,h+3,h+2);
    }
  }
  const guard=new T.BufferGeometry();
  for(let [key,a,w] of [['position',xy,3],['course',directions,3],['color',colours,3],['r',widths,1]])
    guard.setAttribute(key,new T.Float32BufferAttribute(a,w));
  guard.setIndex(index);
  filaments(g,guard).name='Pinna furnishings';
  return g;
}
import {reflectionFields,polishGLSL} from './polish.js';
const nose=new T.MeshPhongMaterial({vertexColors:true,color:0xffffff,shininess:29,specular:0x070707,side:T.DoubleSide});
nose.onBeforeCompile=s=>{
  Object.assign(s.uniforms,reflectionFields,{detail:{value:nap}});
  const fields='varying vec3 hide,leatherWorld;\n';
  s.vertexShader=fields+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    hide=position;
    leatherWorld=(modelMatrix*vec4(position,1.)).xyz;
  `);
  s.fragmentShader=fields+'uniform sampler2D detail;uniform float exposure,embers;\n'+polishGLSL+'\n'+
  s.fragmentShader.replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    // Every island of keratin has its own curved top. Evaluate this in
    // the animal's frame, not in the view or reflected-light frame.
    vec2 mm=(hide.xy+hide.zz*vec2(.033,-.393))*vec2(1652.,1948.);
    vec2 tile=floor(mm),home=fract(mm);
    float d1=4.,d2=4.,tone=.5;
    vec2 offset=vec2(0.);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 c=vec2(float(x),float(y));
      vec2 k=(tile+c+.5)/128.;
      vec2 r=vec2(textureLod(detail,k,.0).r,textureLod(detail,k+vec2(.25,.5),.0).r);
      vec2 p=home-c-(.11+.78*r);
      float d=dot(p,p);
      if(d<d1){d2=d1;d1=d;offset=p;tone=r.x;}
      else d2=min(d2,d);
    }
    float live=1.-smoothstep(.255,1.34,length(fwidth(mm)));
    float ridge=smoothstep(.005,.167,d2-d1);
    float pore=texture2D(detail,mm*.034).r-.5;
    float wet=smoothstep(.0827,.0861,hide.z)*smoothstep(.00176,.011,diffuseColor.r);
    float groove=exp(-3060.*abs(hide.x+.000086));
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec2 mx=dFdx(mm),my=dFdy(mm);
    vec3 tx=cross(dy,normal),ty=cross(normal,dx);
    vec3 U=mx.x*tx+my.x*ty,W=mx.y*tx+my.y*ty;
    float scale=inversesqrt(max(1.e-17,max(dot(U,U),dot(W,W))));
    vec3 slope=(offset.x*U+offset.y*W)*scale;
    normal=normalize(normal+wet*live*(.148+.197*ridge)*slope);
    diffuseColor.rgb*=1.+wet*(live*((tone-.5)*.236+.139*(ridge-.878))+.184*pore-.26*groove);
    if(hide.z<.0814)normal=normalize(mix(normal,vec3(.0,-.863,.509),.762));
  `).replace('#include <opaque_fragment>',`
    vec3 N=normal*mat3(viewMatrix);
    vec3 V=normalize(cameraPosition-leatherWorld);
    vec3 L=normalize((leatherWorld.x< -3.8?vec3(-7.94,1.92,-2.94):leatherWorld.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23))-leatherWorld);
    vec3 room=environmentAt(leatherWorld,reflect(-V,N),2.1+.59*pore,false);
    float glint=pow(max(0.,dot(N,normalize(V+L))),47.);
    float shine=pow(max(0.,dot(N,normalize(V+vec3(-.36,.8,.48)))),18.);
    float coat=wet*(1.-groove*.77)*(.81+.43*pore+live*(.29*(ridge-.813)+.27*(tone-.5)));
    outgoingLight*=.57+.37*wet;
    outgoingLight+=coat*(room*room*.041+vec3(.14,.187,.22)*glint+
      vec3(.028,.033,.041)*shine+vec3(.0011,.0015,.0022));
    vec3 cover=normalize(V+normalize(vec3(-.088,.693,.792)));
    float pebbles=1.+live*(.593*(tone-.49)+.371*(ridge-.761));
    float arch=pow(max(.0,dot(cover,N)),23.);
    float crest=pow(max(.0,dot(cover+vec3(.035,-.02,-.024),N)),95.);
    float gleam=clamp(.5+hide.y*19.+.631,.039,.986);
    outgoingLight+=vec3(.061,.073,.088)*wet*pebbles*(arch+.49*crest)*gleam;
    outgoingLight+=vec3(.004,.0036,.0041)*coat*pebbles*gleam;
    outgoingLight*=exposure;
    #include <opaque_fragment>
  `);
};

// Supraorbital vibrissae start inside the ridge and curve out towards
// the sides. Use the same analytic coverage as the muzzle, including at
// a distance where a tube is narrower than a single pixel.
function brows(head,id){
  const p=[],c=[],d=[],r=[],idx=[],n=14;
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const f=j/6,pitch=cos(j*13.68+s);
    const a=vec(s*(.015+j*.00346),.025+.0051*pitch,.061-.005*f);
    const b=vec(a.x*1.27,.05+pitch*.0034,.076-.007*f);
    const end=vec(a.x+s*(.013+.021*f+.006*sin(j+s)),
      .077-.017*f+.006*cos(5.1*j+s),.049+.013*f+.004*pitch);
    const curve=new T.QuadraticBezierCurve3(a,b,end),base=p.length/3;
    const tint=new T.Color(j%3===0?'#a69b8d':id==='taco'?'#88715c':'#727588');
    for(let k=0;k<=n;k++){
      const t=k/n,point=curve.getPoint(t),axis=curve.getTangent(t);
      const wide=(.000113+.000037*sin(j+2*s))*(1-.819*t);
      const glow=(.31+.59*t)*(j%2?.65:1.);
      for(const side of [-1,1]){
        p.push(...point.toArray());c.push(tint.r*glow,tint.g*glow,tint.b*glow);
        d.push(...axis.toArray());r.push(side*wide);
      }
      const x=base+k*2;
      if(k<n)idx.push(x,x+1,x+2,x+1,x+3,x+2);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,w] of [['position',p,3],['course',d,3],['color',c,3],['r',r,1]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,w));
  geo.setIndex(idx);filaments(head,geo).name='Brow fans';
}

export function face(head,id,{base,iris},reduced=false){
  const ears=[pinna(head,-1,id,base),pinna(head,1,id,base)];
  const planum=model(head,({add,ball,cord})=>{
    const leather=id==='taco'?'#302727':'#211f23';
    // The central trough divides the planum without cutting a notch in
    // the top of it. Each nostril turns into a small, curved alar slit.
    const spot=grid(112,61,(u,v)=>{
      const width=.00118+.00868*sin(v**.791*1.981);
      const x=u*width-.00031*(1-v);
      const y=-.02653+.01077*v+.00137*u*u-.00041*v**5*Math.exp(-u*u*5.21)
          -.00209*v**2*u**6-.00028*u-.00031*u*v;
      const a=(Math.abs(x)-.0058)/.00355,b=(y+.02209)/.00127-.813*a+.459*a*a;
      const hollow=Math.exp(-2.85*(a*a+b*b));
      const z=.08661+.00408*(1-u*u*.395)*sin(.415+v*2.653)-.00026*Math.exp(-u*u*128)-
        .00113*u**8-.00097*hollow-.00202*v**5+.00039*Math.exp(-4*(Math.sqrt(a*a+b*b)-.958)**2);
      return [x,y,z];
    });
    const dye=new T.Color(leather),jet=new T.Color('#050307'),blush=new T.Color('#b27063'),glaze=new T.Color();
    add(spot,leather,0,0,0,1,1,1,[0,0,0],p=>{
      const a=(Math.abs(p.x)-.0058)/.00355;
      const b=(p.y+.02209)/.00127-.813*a+.459*a*a;
      const open=step(1.071,.381,a*a+b*b);
      const fold=step(.852,.124,Math.abs(b))*step(.49,.77,a);
      const vintage=step(-.019,-.024,p.y)*step(-.001,.009,p.x);
      const rosy=id==='taco'?.236*vintage:.039*vintage;
      return glaze.copy(dye).lerp(blush,rosy).lerp(jet,Math.max(open,fold));
    });
    cord('#281719',[[-.00026,-.026,.08656],[-.00014,-.0271,.08574],[0,-.031,.0823],[0,-.036,.0803],[0,-.038,.0752]],.000265,14,5);
  },nose);
  planum.name='Nasal leather';
  planum.position.y=-(id==='luca'?.00161:id==='cosmo'?.00132:.00225);
  planum.position.y-=fitHead(id).stop;
  planum.position.z=.00044;
  brows(head,id);
  const blink=group(head,0,.0074,0);
  const watch=eyes(head,blink,iris,id==='cosmo',id);
  // Deform the alae, not the whole nose. The groove down the middle
  // stays anchored. These offsets also drive the lips in the pelt shader.
  const position=planum.geometry.attributes.position,rest=position.array.slice(),shifts=[];
  const baseY=planum.position.y;
  for(let k=0;k<rest.length;k+=3){
    const x=rest[k],y=rest[k+1],a=(Math.abs(x)-.0064)/.0029,b=(y+.0213)/.0024-.702*a;
    const w=Math.exp(-1.46*(a*a+b*b));
    if(w>.003)shifts.push([k,Math.sign(x)*w*.00083,w*.00057]);
  }
  function light(dt,t,interest,cam){
    watch(dt,t,interest,cam);
    // The lid shader divides by opening to cancel its parent's scale.
    // The pose restores the open envelope on the next frame.
    if(reduced)return;
    const breath=sin(t*2.221+.245*cos(t*1.05));
    const sniff=Math.max(0,sin(t*22.7+.817*sin(4.7*t)))*Math.min(1,interest);
    const flare=.147+.213*breath+.787*sniff;
    for(const [k,x,y] of shifts){
      position.array[k]=rest[k]+x*flare;
      position.array[k+1]=rest[k+1]+y*flare;
    }
    position.needsUpdate=true;
    planum.position.y=baseY+.00029*breath+.00036*sniff;
    const face=head.getObjectByName('Ruff');
    if(face)face.material.uniforms.murmur.value.set(breath,sniff,sin(1.5*t+2.5*sniff));
    planum.userData.flare=flare;
  }
  return {blink,ears,light};
}
