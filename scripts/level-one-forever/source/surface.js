// All fields use the local part coordinates. Unlike a screen overlay the marks
// foreshorten, move with the rig and bend the highlights in the material.
export const marks=`
 uniform sampler2D engraving;
 uniform sampler2D deposit;
 uniform float inspection;
 uniform sampler2D panel;
 // The photographed brass coupon has a dark edge outside the cut area.
 // Reflect the usable interior before filtering, including the coarser mip.
 vec2 insideSheet(vec2 p){
   return vec2(.031)+.938*(1.-abs(fract(p*.5)*2.-1.));
 }
 // Anti-aliased v-shaped split in the stamped letters.
 float stroke(vec2 p,vec2 a,vec2 b){
   vec2 v=b-a;
   return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
 }
 float issueNumber(vec2 p){
   vec2 q=abs(p+vec2(.292,.0))-vec2(.143,.319);
   float zero=abs(length(max(q,0.))+min(0.,max(q.x,q.y))-.123);
   float one=min(stroke(p,vec2(.151,.253),vec2(.321,.451)),
      min(stroke(p,vec2(.321,.451),vec2(.321,-.43)),stroke(p,vec2(.128,-.43),vec2(.512,-.43))));
   float w=max(.009,fwidth(p.y)*.55);
   return 1.-smoothstep(.054-w,.054+w,min(zero,one));
 }
`
export const bronze=`
 if(inspection>.0){
   vec3 p=itemP;
   vec2 axis=p.xy+p.z*vec2(.64,.012);
   vec2 pp=insideSheet(axis*1.8+.21);
   float strand=texture2D(engraving,pp).r;
   float hair=patina(deposit,p*2.81,normalP).r;
   // Remove the illumination of the photographic reference. Retain the
   // structure of each machining pass and each nick in the polished lip.
   float cuts=clamp(strand-textureLod(engraving,pp,4.).r,-.33,.22);
   float nicks=clamp(hair*2.35,0.,.83);
   float pore=smoothstep(.043,.27,-cuts);
   float luma=1.+clamp(cuts*2.65,-.64,.41)+nicks*.32;
   diffuseColor.rgb*=mix(1.,luma,inspection);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.12,.083),.54*pore*inspection);
   height+=inspection*(cuts*.83-.16*nicks-.056*pore);
   wearRoughness+=inspection*(clamp(-cuts,-.076,.19)+nicks*.31+corrosion*.083-.061);
 }
`
export const paint=`
 if(inspection>.0){
   vec3 p=itemP;
   // Stay clear of the photographed sheet boundary. Mirror the central
   // surface instead and bias chipped patches toward the rolled edges.
   vec3 u=abs(fract(p*.89+vec3(.24,.44,.06))-.5)*1.92+.021;
   vec3 k=pow(abs(normalP),vec3(6.));
   k/=max(dot(k,vec3(1.)),.0001);
   vec3 abrasion=k.x*texture2D(panel,u.zy).rgb+k.y*texture2D(panel,u.xz).rgb+k.z*texture2D(panel,u.xy).rgb;
   float grooves=patina(deposit,p*1.44,normalP).r;
   vec3 sheet=k.x*texture2D(engraving,insideSheet(p.zy*2.7+.3123)).rgb+
              k.y*texture2D(engraving,insideSheet(p.xz*2.7+.1952)).rgb+
              k.z*texture2D(engraving,insideSheet(p.xy*2.7+.6801)).rgb;
   float field=sheet.r;
   float f=clamp(grooves*2.91,.0,.93);
   float crack=smoothstep(.054,.24,abrasion.b)+1.-smoothstep(.092,.267,abrasion.r);
   float stone=clamp(max(crack,smoothstep(.41,.76,f)),0.,1.);
   float grit=texture2D(wearTap,(p.xy+p.z*.23)*9.7+.13).g;
   float occl=exp(-abs(p.x-.326)*86.)+.51*exp(-abs(p.x-.417)*57.);
   float port=length(p.xy-vec2(-.052,.12));
   occl+=smoothstep(.29,.405,abs(p.z))*.76*exp(-max(0.,port-.153)*51.);
   float age=clamp((field-.69)*.45+(n-.519)*.53+(grit-.16)*.5,-.22,.17);
   vec3 body=diffuseColor.rgb*(.99+age+f*.14);
   vec3 pat=vec3(.67,.381,.127)*(.55+field);
   vec3 cut=mix(pat,vec3(.055,.024,.012),smoothstep(.29,.79,stone));
   // The small stenciled 01 is applied before the clear coat wears away.
   vec2 stamp=(p.xy-vec2(.222,.17))*23.;
   if(p.z<.0)stamp.x*=-1.;
   float mark=issueNumber(stamp)*smoothstep(.411,.422,abs(p.z));
   body=mix(body,vec3(.881,.705,.429),mark*clamp(.92-2.*f,.22,.94));
   float scuffed=clamp(stone+.26*f+smoothstep(.13,.23,abrasion.b)*.66,0.,1.);
   body=mix(body,cut,scuffed*.81);
   body*=1.-clamp(.62*occl,0.,.75);
   diffuseColor.rgb=mix(diffuseColor.rgb,body,inspection);
   wearRoughness+=inspection*(.14*scuffed-.07*mark+.125*age-.06+.133*f);
   exposed+=inspection*(.401*stone-.03*mark);
   height+=inspection*(.15*mark-.25*scuffed+.108*age-.35*f+.179*grit);
 }
`
export const knit=`
 if(inspection>.0){
   vec3 p=itemP;
   bool scarf=diffuseColor.r>diffuseColor.g*4.2&&p.y>.722&&p.y<.961;
   vec2 st=scarf?vec2(threadUv.x*2.21,.751+.169*threadUv.y):p.xy+p.z*.37;
   float wool=patina(panel,p*6.,normalP).r;
   float tuft=clamp((wool-.59)*2.82,-.65,.55);
   // Two arcs crossing the edge of each stitch form interlaced loops.
   vec2 knot=st*vec2(139.,212.);
   float line=6.283*(knot.y+.37*abs(sin(knot.x*3.14159))+.127*tuft);
   float loops=(sin(line)*.55+.45*cos(knot.x*6.283))*
      falloff(knot.x)*falloff(knot.y);
   float loose=clamp(.67+.53*wool+loops*.172,.31,1.43);
   float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
   if(scarf){
      float hem=1.-smoothstep(.001,.0032,abs(st.y-.773-.004*sin(st.x*46.)));
      float needle=hem*smoothstep(.0,.3,sin(st.x*579.));
      float border=1.-smoothstep(.0017,.0028,abs(st.y-.768));
      needle+=border*.29;
      float foldEdge=.6+.4*smoothstep(.045,.209,abs(threadUv.y-.53));
      diffuseColor.rgb*=mix(1.,foldEdge+.063*loops,inspection*.47);
      height+=inspection*(.15*tuft+.26*loops+.22*needle);
      diffuseColor.rgb*=mix(1.,loose+.24*tuft,inspection);
      diffuseColor.rgb+=vec3(.31,.072,.023)*inspection*(needle+.73*rim*rim*(1.+tuft));
   }else{
      float stitch=sin(st.x*1993.+.49*tuft)*cos(st.y*1584.+.64*tuft)*falloff(st.y*252.)*falloff(st.x*317.);
      height+=inspection*(.11*tuft+.071*stitch);
      diffuseColor.rgb*=1.+inspection*(.134*tuft+.119*stitch);
   }
 }
`
