// All fields use the local part coordinates. Unlike a screen overlay the marks
// foreshorten, move with the rig and bend the highlights in the material.
export const marks=`
 uniform sampler2D engraving;
 uniform sampler2D deposit;
 uniform float inspection;
 uniform sampler2D panel;
 uniform sampler2D fibreCard;
 // Mirror only inside the usable weave, keeping the yarn direction.
 float knitted(vec2 p){
   vec2 u=.059+.872*(1.-abs(fract(p*.5)*2.-1.));
   float k=texture2D(fibreCard,u).r;
   return clamp((k-.411)*2.46,-.82,.84);
 }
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
   // On a round casting the path of the cutting tool is circular.
   // Unwrap along the axis of the gauge and the axis of the light.
   float cup=smoothstep(.45,.49,abs(p.z))*(1.-smoothstep(.151,.166,length(p.xy-vec2(-.052,.12))));
   float cap=(1.-smoothstep(.101,.107,length(p.zy-vec2(.0,.454))))*smoothstep(.136,.23,p.x);
   vec2 disk=mix(p.xy-vec2(-.052,.12),p.zy-vec2(.0,.454),cap);
   float r=length(disk);
   vec2 turns=vec2(.061*sin(atan(disk.y,disk.x)),r);
   float roundStock=max(cup,cap);
   vec2 pp=insideSheet(mix(axis*1.8+.21,turns*vec2(3.51,3.96)+vec2(.13,.051),roundStock));
   float strand=texture2D(engraving,pp).r;
   float hair=patina(deposit,p*2.81,normalP).r;
   // Remove the illumination of the photographic reference. Retain the
   // structure of each machining pass and each nick in the polished lip.
   float cuts=clamp(strand-textureLod(engraving,pp,4.).r,-.33,.22);
   float nicks=clamp(hair*2.35,0.,.83);
   float pore=smoothstep(.043,.27,-cuts);
   // The photographed specimen has exposed copper salts near its
   // perimeter. Bend a strip of that edge round the actual turned lip.
   vec2 port=abs((p.zy-vec2(0.,.12))/vec2(.386,.22));
   float radial=pow(dot(pow(port,vec2(4.6)),vec2(1.)),1./4.6);
   float bevel=smoothstep(.46,.49,p.x)*(1.-smoothstep(.051,.12,abs(radial-1.)));
   float distanceToLip=abs(radial-1.059);
   vec2 flow=vec2(.5+.417*sin(atan(p.y-.12,p.z)+.76),.039+.77*distanceToLip);
   vec2 grainCoord=.052+.896*(1.-abs(fract((p.zy+p.x*vec2(.23,.83))*1.41+.289)*2.-1.));
   vec2 sheetUV=mix(grainCoord,flow,bevel);
   sheetUV=mix(sheetUV,.5+disk*2.92,roundStock);
   vec3 brass=texture2D(panel,sheetUV).rgb;
   float glaze=brass.r-textureLod(panel,sheetUV,4.).r;
   float verde=clamp((brass.g-brass.r*.81)*4.6,0.,1.);
   float line=cos(radial*479.+4.*glaze)*falloff(radial*83.);
   float inlay=bevel*exp(-abs(radial-.981)*649.);
   float crack=bevel*exp(-abs(radial-1.036)*880.);
   float spinner=sin(3804.*r+.75*sin(650.*r)+glaze*3.5)*falloff(r*589.);
   float facets=pow(abs(dot(normalize(disk+.000001),normalize(vec2(-.29,.928)))),14.);
   float spoke=cos(2.*atan(disk.y,disk.x)+r*.6);
   float ringWear=smoothstep(.076,.127,r)*cup;
   float luma=1.+clamp(cuts*1.142+glaze*1.8,-.52,.61)+nicks*.295;
   luma*=1.+roundStock*(.091*spinner-.228*spoke+.32*facets-.1);
   luma*=1.+bevel*(.032*line-.052)-.44*inlay-.23*crack;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.044,.113,.088),verde*inspection*.83);
   height+=inspection*(.298*glaze-.19*inlay-.127*crack+.016*line*bevel);
   wearRoughness+=inspection*(.31*verde-.27*glaze-.039*bevel);
   diffuseColor.rgb*=mix(1.,luma,inspection);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.12,.083),.54*pore*inspection);
   height+=inspection*(cuts*.61-.12*nicks-.056*pore+.012*spinner*roundStock);
   diffuseColor.rgb*=1.-.33*inspection*ringWear*(1.-smoothstep(.0,.0024,abs(r-.0933)));
   wearRoughness-=inspection*roundStock*(.06+.085*facets);
   wearRoughness+=inspection*(clamp(-cuts,-.076,.19)+nicks*.31+corrosion*.083-.061);
   if(threadUv.y < -1.99){
     // Concentric scoring from the mandrel, with small grains of
     // tarnish. Angular coordinates wrap smoothly around the hole.
     float lat=-2.-threadUv.y;
     float az=6.2831853*threadUv.x;
     vec2 roundUV=vec2(cos(az),sin(az))*(.281+.17*lat);
     float rub=texture2D(engraving,vec2(.5+.26*sin(az),.155+.598*lat)).r;
     float pit=textureLod(deposit,roundUV*1.86+.3,.62).r;
     float film=texture2D(panel,roundUV*.63+.51).g;
     float track=lat*88.+.063*sin(12.*az)+.018*sin(41.*az)+.154*rub;
     float tool=sin(6.2831853*track)*falloff(track*2.);
     float polish=exp(-abs(lat-.68)*9.);
     float speck=clamp(pit*3.4,0.,.79);
     // At this scale the original large-area relief swamps the roll.
     // Keep its slow colour changes and replace the coarse normal.
     height=.11*tool+.24*(rub-.42)-.23*speck+.155*film;
     gain=.00000591;
     wearRoughness=clamp(.004+.086*film+.097*speck-.144*polish+.022*tool,-.145,.19);
     diffuseColor.rgb*=clamp(1.041+.066*tool+.21*film-.426*speck+.427*(rub-.397)+.084*polish,.57,1.28);
   }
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
      vec2 textile=vec2(threadUv.x*13.,threadUv.y*1.27)+vec2(.125,.431);
      textile.x+=.011*sin(p.y*78.+5.2*p.x)+.0042*tuft;
      textile.y+=.035*sin(4.4*p.x+2.1*p.z);
      float yarn=knitted(textile);
      float crevice=smoothstep(.19,.76,-yarn);
      float hem=1.-smoothstep(.001,.0032,abs(st.y-.773-.004*sin(st.x*46.)));
      float needle=hem*smoothstep(.0,.3,sin(st.x*579.));
      float border=1.-smoothstep(.0017,.0028,abs(st.y-.768));
      needle+=border*.29;
      float foldEdge=.6+.4*smoothstep(.045,.209,abs(threadUv.y-.53));
      diffuseColor.rgb*=mix(1.,foldEdge+.063*loops,inspection*.47);
      height+=inspection*(.107*tuft+.043*loops+.27*needle+.675*yarn-.092*crevice);
      // As the three-dimensional loops come into view, look through
      // their gaps at the finer, brushed yarn of the lining.
      float loom=1.-smoothstep(.000118,.000471,fwidth(threadUv.y));
      vec2 across=vec2(threadUv.y*9.83,threadUv.x*118.+.181*sin(threadUv.y*177.));
      float staple=texture2D(flock,across).r-.447;
      float stitch=texture2D(flock,vec2(across.y*.74,across.x*.618+.067*sin(across.y*11.))).r-.416;
      float fuzz=staple*.51+stitch*.49;
      height=mix(height,inspection*(.174*yarn+.126*fuzz),loom);
      gain=mix(gain,mix(.00174,.000227,loom),inspection);
      diffuseColor.rgb*=mix(1.,clamp(.67+2.149*fuzz,.25,1.56),loom);
      diffuseColor.rgb*=mix(1.,(.91+.25*tuft+.12*loose)*max(.18,1.038+.86*yarn-.10*crevice),inspection);
      diffuseColor.rgb+=inspection*vec3(.181,.024,.019)*max(0.,yarn)*(.67+.69*rim);
      diffuseColor.rgb+=vec3(.31,.072,.023)*inspection*(needle+.73*rim*rim*(1.+tuft));
   }else{
      // A narrow warp in the blue backing of the compass badge.
      float crest=smoothstep(.121,.125,abs(p.z))*(1.-smoothstep(.054,.061,length(p.xy+vec2(.0,.074))));
      vec2 woven=vec2(p.x+.34*p.y,p.y-.34*p.x)*vec2(1228.,1149.);
      vec2 uv=fract(woven)-.5;
      vec2 tread=max(vec2(.0),1.-abs(uv)*2.1);
      float lift=mix(tread.x,tread.y,mod(floor(woven.x)+floor(woven.y),2.))-.53;
      float fine=falloff(woven.x)*falloff(woven.y);
      diffuseColor.rgb*=1.+.43*lift*crest*fine;
      height+=.061*lift*fine*crest;
      // Tightly packed diagonal cotton twill is finer than the scarf.
      vec2 bias=vec2(p.x+.712*p.z,p.y)*vec2(542.,673.);
      float rib=cos((bias.x+bias.y*.573)*6.283+tuft*.44)*falloff(bias.x)*falloff(bias.y);
      float stitch=sin(st.x*1993.+.49*tuft)*cos(st.y*1584.+.64*tuft)*falloff(st.y*252.)*falloff(st.x*317.);
      height+=inspection*(.098*tuft+.046*stitch+.142*rim+.09*rim*tuft+.118*rib);
      diffuseColor.rgb*=1.+inspection*(.139*tuft+.084*stitch+.124*rim+.167*rib);
   }
 }
`
