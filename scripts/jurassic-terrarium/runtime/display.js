// Only the flyers compile this pass. The rostrum, jaw seam and crest
// follow the same longitudinal stations as the two authored shells.
// Fade narrow growth marks before a camera move can alias them.
export const billPattern = `
  float jtHeadPx=length(fwidth(vLocal));
  float jtShell=0.;
  if(jtSideP.x<.15 && vLocal.y>.416 && vLocal.z>.40){
    float z=vLocal.z, y=vLocal.y, x=jtSideP.x;
    float warm=.5+.5*uMark.x;
    float grain=jtSpeck-.5;
    float fine=1.-smoothstep(.002,.010,jtHeadPx);
    float fleck=jtNoise(vLocal*vec3(89.,142.,92.))-.5;
    float irregular=grain*.019+fleck*.006*fine;
    float headFade=1.-smoothstep(.08,.15,x);
    // The lateral mask breaks around the eyelid and sweeps back into
    // the neck. A pale edge separates it from the base of the crest.
    float band=y-.655-(z-1.17)*.079+irregular*.49;
    float mask=(1.-smoothstep(.013,.035,abs(band)))*smoothstep(.81,1.04,z)*(1.-smoothstep(1.21,1.395,z));
    float brow=(1.-smoothstep(.0,.009,abs(band-.028)))*smoothstep(1.008,1.144,z)*(1.-smoothstep(1.21,1.342,z));
    float eye=1.-smoothstep(.15,.50,abs(jtR-1.21));
    vec3 browCol=mix(vec3(.62,.47,.30),vec3(.77,.44,.117),warm);
    vec3 face=diffuseColor.rgb*(1.+(.24*fleck+.05*sin(640.*band+4.*grain))*fine);
    face=mix(face,vec3(.038,.029,.027)*(1.+.68*grain),.77*mask);
    face=mix(face,browCol,.48*brow+.204*eye);
    face*=.62+.38*smoothstep(.89,1.14,jtR);
    // The leading edge is a raised rib. Follow its fan of fine,
    // lengthwise striations as the display narrows at the tip.
    float dorsal=.704+.316*(1.36-z)-y;
    float blade=smoothstep(.664,.724,y+irregular)*(1.-smoothstep(1.26,1.419,z+irregular));
    float h=dorsal/(.052+.112*smoothstep(.50,1.179,z));
    float rib=sin(93.*h+grain*5.+sin(25.*z)*.78);
    float shaft=z-dorsal*.77+irregular*1.5+.014*rib*fine;
    float belt=1.-smoothstep(.022,.057+.031*uMark.w,abs(shaft-.741-.152*uMark.w));
    float tip=1.-smoothstep(.576,.654+.15*uMark.w,shaft);
    float light=1.-smoothstep(.0,.034,abs(dorsal-.013)+irregular*.26);
    float flare=1.-smoothstep(.026,.47,abs(h-.44+grain*.096));
    vec3 red=mix(vec3(.251,.027,.055),vec3(.57,.060,.022),warm);
    vec3 gold=mix(vec3(.61,.263,.176),vec3(.96,.398,.067),warm);
    vec3 bladeCol=mix(red*.54,red,flare+.18);
    bladeCol=mix(bladeCol,gold,light*.86+.087*flare);
    bladeCol=mix(bladeCol,vec3(.046,.018,.015),max(tip*.96,belt*(.79-.19*light)));
    bladeCol*=.95+.41*grain+(.128*rib+.3*fleck)*fine;
    face=mix(face,bladeCol,blade);
    // The two edges of the bill are separate rigid keratin sheaths.
    float mid=.5765+.014365*(z-1.16)-.011345*(z-1.10);
    float lip=y-mid;
    float seam=abs(lip)-.011345*(z-1.10);
    float bill=smoothstep(1.29,1.465,z+irregular+.30*(.66-y));
    float point=smoothstep(1.852-.14*lip,2.023,z+irregular);
    float lines=sin(286.*(z-y*.12)+grain*4.+fleck);
    float lengthwise=sin(744.*(lip+.11*z)+grain*6.);
    float ivory=smoothstep(.017,.082,lip+irregular);
    vec3 horn=mix(vec3(.49,.317,.15),vec3(.607,.282,.067),warm);
    horn=mix(horn,vec3(.77,.548,.276),ivory);
    horn=mix(horn,vec3(.089,.047,.028),point*.97);
    horn*=1.+.32*grain+fine*(.153*fleck+.038*lines+.057*lengthwise);
    face=mix(face,horn,bill);
    jtShell=max(blade,.96*bill);
    float line=1.-smoothstep(.0004,.008,abs(seam));
    float gusset=smoothstep(1.164,1.354,z)*(1.-smoothstep(1.48,1.60,z));
    float mouth=(1.-smoothstep(.003,.013,seam))*gusset*(1.-smoothstep(.013,.029,x));
    face*=1.-.53*line*smoothstep(1.129,1.525,z);
    face=mix(face,vec3(.058,.012,.009)*(1.+.63*grain),mouth*.99);
    // Match the long, tilted recess in the bill instead of painting a
    // second round opening over it.
    vec2 pore=vLocal.zy-uNare.zy;
    pore.y+=.12*pore.x;
    float slot=length(pore/vec2(.029,.0073))/(1.+.13*uFlare);
    float rim=1.-smoothstep(.04,.47,abs(slot-1.28));
    face=mix(face,vec3(.77,.5,.232),rim*.63);
    face=mix(face,vec3(.012,.005,.002),1.-smoothstep(.65,1.13,slot));
    diffuseColor.rgb=mix(diffuseColor.rgb,face,headFade);
  }
`;
