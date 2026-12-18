// Coordinates in the unposed mesh, in metres. From the sockets and nostril
// cutters in blender/species, with Blender's (forward, lateral, up) mapped
// to (lateral, up, forward). One side serves both halves of the skull.
// The T. rex cutter centre is inside the jaw. Project it onto the skin at
// the same longitudinal position. Radius controls the breathing motion.
export const faces = {
  trex: { eye: [0.285, 3.98, 4.29, 0.058], nare: [0.181, 3.797, 5.16, 0.063], type: 1 },
  triceratops: { eye: [0.345, 1.485, 4.193, 0.042], nare: [0.15, 1.055, 4.768, 0.073], type: 2 },
  stegosaurus: { eye: [0.066, 0.825, 2.901, 0.02], nare: [0.034, 0.737, 3.103, 0.022], type: 3 },
  brachiosaurus: { eye: [0.129, 11.042, 10.283, 0.032], nare: [0.062, 10.831, 10.64, 0.042], type: 4 },
  pteranodon: { eye: [0.044, 0.656, 1.17, 0.016], nare: [0.031, 0.656, 1.47, 0.022], type: 5 },
};

// All masks live in the bind pose so the markings follow the skin through
// turns, blinks, the jaw opening and flex of the neck. Thin eyelids, beaks
// and tooth sockets should not transmit sunlight like a wing or a frill.
export const pigment = `
  vec3 jtSideP = vec3(abs(vLocal.x),vLocal.yz);
  vec3 jtSocket = (jtSideP-uSocket.xyz)/uSocket.w;
  vec3 jtSnout = (jtSideP-uNare.xyz)/uNare.w;
  float jtR = length(jtSocket*vec3(1.2,1.,.72));
  float jtFace = smoothstep(-9.,-3.,jtSocket.z);
  float jtDisplay=0., jtKeratin=0.;
  float jtSpeck=jtNoise(vLocal*vec3(17.,37.,26.));
  // Individual pigment lives below mud, seasonal colour and snow.
  // Sharing the same uniforms across quality levels keeps it attached when
  // a lightweight mesh is replaced by the full-detail one.
  diffuseColor.rgb*=uMark.y*(vec3(1.)+vec3(.14,.035,-.135)*uMark.x);
  if(uKind==2){
    // Bony shield with an ivory scalloped edge and narrow radial ridges.
    float shield=smoothstep(3.12,3.25,vLocal.z)*smoothstep(1.51,1.96,vLocal.y)*(1.-smoothstep(3.77,4.11,vLocal.z));
    jtDisplay=shield;
    float ray=atan(vLocal.x,vLocal.y-1.57);
    float channel=sin(ray*32.+jtSpeck*1.45)*.5+.5;
    diffuseColor.rgb*=1.+shield*(channel-.5)*.23;
    // A broad arc of dark rust, broken up by the radial grooves. Restrict
    // the dye to the pigmented face of the shield and leave its rim ivory.
    float dye=smoothstep(.035,.153,diffuseColor.r-diffuseColor.g)*shield;
    float arc=length(vec2(vLocal.x,(vLocal.y-1.72)*.86));
    float uneven=.026*sin(ray*11.+uMark.z)+.047*(jtSpeck-.5);
    float edge=arc-.51-.22*uMark.w+uneven;
    float band=1.-smoothstep(.015,.063+.043*uMark.w,abs(edge));
    float gap=smoothstep(.14,.74,cos(ray*(10.+uMark.w*5.5)+sin(uMark.z)*1.7)+.72*jtSpeck);
    float freckle=1.-smoothstep(.014,.049,abs(edge+.115));
    vec3 lacquer=mix(vec3(.65,.52,.48),vec3(1.09,1.23,.78),uMark.x*.5+.5);
    vec3 crest=diffuseColor.rgb*lacquer*(1.-band*(.48-.26*gap));
    crest+=vec3(.189,.119,.045)*gap*freckle*(.58+.7*jtSpeck);
    diffuseColor.rgb=mix(diffuseColor.rgb,crest,dye);
    float back=smoothstep(.86,1.78,vLocal.y)*(1.-smoothstep(1.83,2.81,vLocal.z));
    float saddle=smoothstep(.49,.93,sin(vLocal.z*6.2+uMark.z+.87*sin(vLocal.y*5.)+jtSpeck*1.61));
    diffuseColor.rgb*=1.-back*(.065+.19*uMark.w)*saddle;
    // Horn sheaths, growing out of the paler boss.
    float brow=smoothstep(1.69,1.85,vLocal.y)*smoothstep(4.12,4.36,vLocal.z)*smoothstep(.06,.18,abs(vLocal.x));
    float nose=smoothstep(1.17,1.32,vLocal.y)*smoothstep(4.57,4.72,vLocal.z)*(1.-smoothstep(.1,.19,abs(vLocal.x)));
    float point=max(brow,nose);
    float dark=max(smoothstep(4.57,5.17,vLocal.z)*brow, smoothstep(1.29,1.55,vLocal.y)*nose);
    float ring=sin(vLocal.z*114.+vLocal.y*73.+jtSpeck*2.8)*.048;
    vec3 horn=mix(vec3(.401,.308,.198),vec3(.078,.052,.034),dark)*(.86+ring+.24*jtSpeck);
    diffuseColor.rgb=mix(diffuseColor.rgb,horn,point*.77);
    jtKeratin=max(point,smoothstep(4.8,4.98,vLocal.z));
  }else if(uKind==3){
    jtDisplay=smoothstep(1.35,1.91,vLocal.y)*(1.-smoothstep(2.19,2.63,vLocal.z));
    jtKeratin=smoothstep(3.02,3.15,vLocal.z);
    // Vascular streaks following the long axis of each plate.
    float fin=smoothstep(.03,.127,diffuseColor.r-diffuseColor.g)*jtDisplay;
    float stria=sin(vLocal.z*45.+vLocal.y*14.+jtSpeck*1.6+uMark.z);
    float ridges=smoothstep(.45,1.,stria)*.18;
    float ember=smoothstep(.3,1.,sin(vLocal.z*4.+uMark.z));
    vec3 plate=mix(vec3(.65,.43,.49),vec3(1.08,.96,.64),uMark.x*.5+.5);
    diffuseColor.rgb*=mix(vec3(1.),plate*(1.0-ridges+.13*ember),fin);
  }else if(uKind==5){
    jtDisplay=max(smoothstep(.11,.46,jtSideP.x),smoothstep(.63,.78,vLocal.y));
    jtKeratin=smoothstep(1.24,1.49,vLocal.z);
    // The same broad bars stretch with the wing even in a steep bank.
    float wing=smoothstep(.12,.42,jtSideP.x);
    float span=jtSideP.x+.068*vLocal.z+.025*(jtSpeck-.5);
    float farTip=smoothstep(2.24,2.92,span);
    float bar=1.-smoothstep(.027,.12,abs(span-1.60-uMark.w*.51));
    float pale=1.-smoothstep(.044,.097,abs(span-1.12-uMark.w*.58));
    vec3 leather=mix(vec3(.64,.87,1.06),vec3(1.01,.92,.73),uMark.x*.5+.5);
    vec3 membrane=diffuseColor.rgb*leather*(1.-.66*farTip-.29*bar);
    membrane+=vec3(.156,.123,.092)*pale*(.39+.5*uMark.w);
    diffuseColor.rgb=mix(diffuseColor.rgb,membrane,wing);
    float top=smoothstep(.64,.75,vLocal.y)*(1.-smoothstep(.81,1.23,vLocal.z));
    diffuseColor.rgb*=mix(vec3(1.),leather,top*(1.-wing));
  }
  // A dark canthus, warm brow and a broken cheek stripe running back into
  // the neck. Preserve the baked eye recess and soften the raised scales.
  float jtLidBand=1.-smoothstep(1.12,2.64,jtR);
  if(jtFace>.01) {
    float z=jtSocket.z;
    float cheek=jtSocket.y-.105*z+(jtSpeck-.5)*.62;
    float stripe=(1.-smoothstep(.32,1.49,abs(cheek)))*(1.-smoothstep(.75,5.,z))*smoothstep(.28,.87,jtSideP.x/uSocket.x);
    vec3 ochre=uKind==1?vec3(.30,.137,.047):vec3(.27,.18,.083);
    float brow=(1.-smoothstep(.28,1.19,abs(cheek-1.34)))*(1.-smoothstep(2.,5.15,abs(z)));
    diffuseColor.rgb*=1.-stripe*.41*jtFace;
    diffuseColor.rgb=mix(diffuseColor.rgb,ochre*(.57+jtSpeck*.64),brow*(uKind==1?.35:.17)*jtFace);
    diffuseColor.rgb*=1.-jtLidBand*.34;
    // Recessed nostrils and the moving soft rim around each opening.
    float opening=length(jtSnout*vec3(1.41,1.92,.96))/(1.+.105*uFlare);
    float nostril=uKind==5?0.:1.-smoothstep(.74,1.13,opening);
    float rim=uKind==5?0.:1.-smoothstep(.02,.32,abs(opening-1.19));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.006,.004),nostril*.95);
    diffuseColor.rgb*=1.+.23*rim;
  }
  float jtPass=jtDisplay*smoothstep(.17,.87,vThin)*(1.-jtLidBand)*(1.-jtKeratin);
`;

export const bounce = `
  {
    // Diffuse skylight on the shadow side, with a warm reflection from the
    // ground and a cool grazing reflection on the edge facing the sky.
    vec3 ref=normalize(vViewPosition);
    vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
    float sky=clamp(dot(normal,up)*.52+.53,0.,1.);
    float edge=pow(1.-clamp(dot(ref,normal),0.,1.),3.);
    vec3 key=normalize((viewMatrix*vec4(uLightDir,0.)).xyz);
    float shade=1.-smoothstep(.02,.94,dot(key,normal));
    float light=(.53+.47*shade)*(1.-uNight*.86)*(1.-uStorm*.36);
    vec3 fill=mix(vec3(.74,.59,.39),vec3(.94,1.,1.09),sky);
    vec3 albedo=max(diffuseColor.rgb,vec3(0.));
    reflectedLight.indirectDiffuse+=fill*light*(.43+.57*sky)*(.215*albedo+.082*sqrt(albedo));
    reflectedLight.indirectSpecular+=edge*(.016+.068*sky)*mix(vec3(.81,.86,.97),uSkyColor,.5)*light;
  }
`;
