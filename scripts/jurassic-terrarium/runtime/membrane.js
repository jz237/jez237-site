// A section through the left or right wing in the bind pose. The folds,
// markings and blood vessels all follow the same curved edges. Distances
// are measured from the main spar towards the free edge, in metres.
export const wingPose = `
    float span = abs(aBind.x);
    float outerSpan = max(0., 2.884-span);
    float aft = .098-(.115+.032*outerSpan)*outerSpan-.04*(1.-smoothstep(.27,.67,span));
    float spar = .517+.044*(1.-smoothstep(.755,.898,span))
       -.018*max(0.,span-.878)-.075*max(0.,span-1.5)-.174*max(0.,span-2.143)
       -.314*max(0.,span-2.57)-.47*max(0.,span-2.78);
    vWing = vec2(spar-aBind.z,max(.036,spar-aft));
    // Anchor the pressure bulge at the leading bones. The trailing
    // edge alone has a small independent flutter in a glide.
    float flight=uFlight*smoothstep(.25,.57,span)*(1.-smoothstep(2.46,2.878,span));
    float speed=aBind.x<0.?uFlapW.x:uFlapW.y;
    float chord=clamp(vWing.x/vWing.y,0.,1.);
    float air=flight*(1.-smoothstep(.004,.044,vWing.x-vWing.y))*smoothstep(.018,.115,vWing.x)*smoothstep(.004,.064,vWing.y);
    float flutter=sin(16.4*uTime+uMark.z+6.*aBind.x+11.*chord)+.53*sin(23.8*uTime-uMark.z-9.3*span+4.*aBind.z);
    float lift=clamp(-speed*.0068,-.048,.054)*(.54+.41*span)*vWing.y;
    jd.y+=air*(lift*4.*chord*(1.-chord)+.0052*flutter*smoothstep(.55,1.012,chord));
`;

export const membranePattern = `
  float jtVessel=0.;
  float jtFabric=0.;
  float jtFibre=0.;
  {
    float span=jtSideP.x;
    float chord=clamp(vWing.x/vWing.y,0.,1.);
    float edge=vWing.y-vWing.x;
    float offset=jtSpeck-.5;
    float leather=smoothstep(.162,.405,span)*(1.-smoothstep(.018,.051,-edge));
    // Narrow fibres fan out from the leading bones. Veins divide on
    // the way to the rim instead of making a grid across the wing.
    float flow=vLocal.z+.182*span-.047*span*span+.007*offset+.0048*sin(span*18.+vLocal.z*9.);
    float ray=span-.42*vWing.x-.11*chord*chord+.024*offset+.027*sin(7.1*span+vWing.x*4.8)+.016*sin(16.*span-vWing.x*8.);
    float root=ray*5.26+.11*sin(17.1*ray+uMark.z)+.061*cos(5.1*ray-1.2*chord);
    float furrow=fract(root+.5)-.5;
    float fork=abs(furrow)-max(0.,chord-.29-.17*sin(9.8*ray))*1.03;
    float px=fwidth(root);
    float resolve=1.-smoothstep(.025,.29,px);
    float fine=1.-smoothstep(.001,.009,fwidth(flow));
    if(leather>.0){
      float fleck=jtNoise(vLocal*vec3(49.,33.,57.))-.5;
      float branch=1.-smoothstep(.004,.015+px*.62,abs(furrow));
      float vein=1.-smoothstep(.005,.019+px*.57,abs(fork+.023*fleck));
      vein*=1.-smoothstep(.16,.45,abs(furrow));
      float strand=sin(628.*flow+2.7*fleck+.92*sin(flow*131.+span*9.));
      float forkTip=abs(fork)-max(0.,chord-.47-.15*cos(14.1*ray))*.71;
      float twig=(1.-smoothstep(.006,.016+px*.54,abs(forkTip)))*(1.-smoothstep(.25,.47,abs(furrow)));
      float shell=leather*smoothstep(.017,.104,vWing.x);
      jtFabric=shell;
      jtFibre=pow(.5+.5*strand,4.)*fine*shell*(.72+.58*offset);
      jtVessel=resolve*shell*(branch*(1.-smoothstep(.22,1.029,chord))+.55*vein+.25*twig)*(.67+.42*fleck);
      // Scalloped margin and a broken band of lighter patches.
      float w=.5+.5*uMark.x;
      float scallop=.5+.5*cos(6.283*root);
      float rim=edge-(.041+.073*vWing.y)+.019*scallop+.029*offset;
      float hem=1.-smoothstep(-.022,.027,rim);
      float piping=1.-smoothstep(.002,.021,abs(rim-.037));
      float along=ray+.023*offset+.007*fleck+.085*sin(6.4*vWing.x+uMark.z);
      float dark=smoothstep(2.144,2.574,along+.261*chord);
      float bar=1.-smoothstep(.031,.129,abs(along-1.51-uMark.w*.57));
      float pale=1.-smoothstep(.019,.12,abs(along-1.245-uMark.w*.52));
      float breaks=smoothstep(.126,.74,sin(flow*56.+1.5*offset+uMark.z)+.36*fleck);
      float plume=1.-smoothstep(.04,.16,abs(along-.72-.63*uMark.w));
      float spotting=jtNoise(vec3(span*23.,vLocal.z*29.,uMark.z+offset*1.48));
      float notch=smoothstep(.5,.86,spotting)*smoothstep(.04,.21,chord);
      float marbling=jtNoise(vec3(span*8.9,flow*18.,vLocal.y*8.))-.5;
      vec3 base=mix(vec3(.217,.052,.043),vec3(.345,.075,.024),w);
      vec3 amber=mix(vec3(.422,.162,.107),vec3(.602,.205,.054),w);
      vec3 umber=mix(vec3(.044,.021,.033),vec3(.064,.020,.013),w);
      float sun=(1.-smoothstep(.05,.6,abs(chord-.424)))*(.62-.4*dark);
      vec3 skin=mix(base,amber,sun);
      skin=mix(skin,umber,.89*max(max(hem,dark),max(bar*.95,plume*.49)));
      skin=mix(skin,amber,piping*(.21+.36*breaks));
      skin=mix(skin,vec3(.744,.48,.259),max(pale*(.22+.58*breaks),notch*(.19*plume+.29*piping+.12*bar))*(.90-.72*hem));
      skin*=1.+marbling*.51+offset*.28+resolve*(.31*fleck+.057*scallop-.16*notch);
      skin*=1.-.39*jtVessel-.146*jtFibre;
      vec3 leading=diffuseColor.rgb*mix(vec3(.62,.77,.94),vec3(1.,.78,.55),w);
      vec3 wing=mix(leading,skin,.94*smoothstep(.014,.083,vWing.x));
      diffuseColor.rgb=mix(diffuseColor.rgb,wing,leather);
      jtPass=mix(jtPass,(.57+.40*vThin)*(.91-.48*hem-.16*dark-.20*bar+.086*offset+.127*marbling),shell);
    }
  }
`;
