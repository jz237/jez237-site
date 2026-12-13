// Each exposed scale overlaps two neighbours in the next row. A band
// near its free margin forms the glint. Mask with the pixel footprint so
// the crescent merges into a satin finish in wide shots.
export const nacre=/*glsl*/`
#ifndef SWIM_BATCH
varying vec3 bodyX,bodyY,skinN;
vec3 detail(vec3 p,float freq){
 vec3 a=abs(skinN);
 a=a*a;a=a*a;
 a/=max(.0001,a.x+a.y+a.z);
 vec2 phase=vec2(variant*.723,kind*.228);
 return a.x*texture2D(stone,p.zy*freq+phase).rgb+
        a.y*texture2D(stone,p.xz*freq-phase).rgb+
        a.z*texture2D(stone,p.xy*freq+phase.yx).rgb-.5;
}
float rowGleam(inout vec3 c,inout vec3 n,vec3 V,vec3 H,vec2 p,vec2 warp,vec3 mottling,vec3 grain){
 float luster=kind==0.?1.14:kind==7.?.61:kind==2.?.514:kind==1.?.604:.77;
 float front=smoothstep(.196,.325,p.x);
 vec2 tiles=(kind==0.?vec2(55.,65.):kind==2.?vec2(96.,124.):kind==7.?vec2(85.,117.):kind==3.?vec2(51.,72.):vec2(74.,91.));
 vec2 st=(p+.364*warp)*tiles;
 float tail=1.-smoothstep(-.344,-.053,p.x);
 st.y=st.y*(1.+.357*tail)-1.28*sin(4.41*p.x+.88)+.019*st.x;
 st.x+=.126*abs(st.y)-.629*sin(st.y*.263)+mottling.g*.3;
 float pitch=length(fwidth(st));
 float vis=(1.-smoothstep(.293,1.062,pitch))*(1.-front)*smoothstep(.002,.023,abs(local.z));
 float facing=sat(dot(n,V));
 float shine=0.,relief=0.;
 vec2 tilt=vec2(.0);
 if(vis>.001){
   float row=floor(st.y);
   float aa=.036+.34*pitch;
   for(int i=0;i<2;i++){
     float cell=row+float(i);
     float side=st.y-cell;
     float arc=.671-sqrt(max(.0,.452-.432*side*side));
     float x=st.x+.5*mod(cell,2.)-arc;
     float dist=fract(x);
     vec2 ix=vec2(floor(x),cell);
     float individual=hash(ix+variant);
     float weight=1.-smoothstep(.121,.879,abs(side));
     float wake=smoothstep(.0,.16,dist)*(1.-smoothstep(.683,1.,dist));
     float crease=1.-smoothstep(.023,.072+aa,min(dist,1.-dist));
     float lamella=1.-smoothstep(.035,.115+aa,abs(dist-.162));
     float stripe=.031*cos(dist*41.+grain.y)*wake*(1.-smoothstep(.064,.183,pitch));
     relief+=weight*((individual-.5)*.21*wake+.105*lamella-.184*crease+stripe);
     vec2 normal=vec2(.39-.89*dist,.37*side);
     normal+=vec2(individual-.5,hash(ix+vec2(32.,7.))-.5)*.534;
     tilt+=weight*(normal*wake+vec2(.163,-.118*side)*lamella);
     float change=sin(12.23*individual+13.4*facing+.68*side+.492*dist+p.y*17.);
     float window=smoothstep(.041,.21,dist)*(1.-smoothstep(.391,.89,dist));
     float dotting=pow(max(change,.0),17.)*window;
     shine+=weight*(.023*lamella+dotting*(.623+.42*individual));
   }
   float reflective=sat(dot(n,H));
   float glancing=pow(reflective,9.);
   shine*=(kind==0.?.69:kind==1.?.196:.205)+.943*glancing;
   shine*=1.-smoothstep(.15,.81,pitch);
   c*=1.+luster*relief*vis;
   vec3 frontLit=kind==0.?vec3(.321,.382,.405):kind==1.?vec3(.144,.222,.234):vec3(.078,.133,.146);
   c+=shine*luster*vis*frontLit*(.314+.686*sat(dot(n,H)));
   n=normalize(n+(.117*vis*luster)*(tilt.x*bodyX+tilt.y*bodyY));
 }
 n=normalize(n+.041*(grain.x*bodyX+grain.y*bodyY));
 // Iridescent film between scales, with a quiet change of hue at grazing angles.
 vec3 patina=.5+.5*cos(vec3(1.24,2.92,4.13)+11.92*facing+22.82*p.y+mottling.x*2.31);
 c+=vec3(.049,.079,.111)*patina*(.56*sq(1.-facing)+.154+.219*mottling.r);
 return shine*vis*luster;
}

void cheeks(inout vec3 c,vec2 p,vec3 grain,vec3 mottling,float part){
 float head=smoothstep(.139,.326,p.x);
 if(head<=.001)return;
 float pinholes=texture2D(stone,vec2(local.x+.61*abs(local.z),local.y-.17*abs(local.z))*3.1).a;
 c*=1.+head*(.237*(pinholes-.5)+.302*grain.b+.139*mottling.x);
 vec2 anchor=kind==1.?vec2(.307,.043):kind==2.?vec2(.342,.069):kind==3.?vec2(.347,.091):
             kind==7.?vec2(.319,.062):vec2(.368,.021);
 vec2 q=p-anchor;
 float r=length(q);
 float radius=kind==3.?.036:kind==1.?.0279:kind==7.?.0295:kind==0.?.032:.031;
 float dist=r/radius;
 float socket=1.-smoothstep(.82,1.72,dist);
 float annulus=band(dist,1.232,.052,.109)*(.167+.61*sat(-.61*q.y/radius));
 c*=1.-.489*socket-.26*annulus;
 float folds=cos(211.*r+4.*atan(q.y,q.x)+mottling.r*.36+grain.y);
 c*=1.+.063*head*folds*(1.-smoothstep(1.43,4.2,dist));
 float row=length(vec2((q.x+.008)*.876,q.y-.004))-.061;
 float pits=1.-smoothstep(.00061,.00242,length(vec2(.013*(fract(p.x/.013)-.5),row)));
 pits*=1.-smoothstep(-.03,.0,q.y);
 c*=1.-.431*pits;
 c+=vec3(.013,.036,.045)*head*(1.-smoothstep(.036,.077,r))*sat(.43+grain.r);
 if(kind==3.){
    // Broken blue markings and smaller satellite spots on the cheek.
    vec2 b=p+grain.rg*.0021;
    float score=0.;
    for(int j=0;j<2;j++){
       float t=float(j);
       float f=53.7*b.x+2.11*t+.3;
       float wave=.037+.0122*sin(34.*b.x+1.4*t)-.028*t;
       vec2 d=vec2((fract(f)-.5)*.0173,(b.y-wave)*1.57);
       float size=.0029+.0041*hash(vec2(floor(f),t));
       score+=1.-smoothstep(size*.5,size,length(d));
    }
    c=mix(c,vec3(.283,.733,.871),.73*score*smoothstep(.19,.35,p.x)*(1.-smoothstep(.416,.468,p.x)));
    c*=1.+.32*grain.z+.087*mottling.g;
 }
 if(kind==1.)c+=vec3(.118,.042,.004)*smoothstep(.339,.464,p.x);
 if(kind==2.)c+=vec3(.006,.074,.168)*head*sat(.693-4.36*p.y);
}
#endif
`;
