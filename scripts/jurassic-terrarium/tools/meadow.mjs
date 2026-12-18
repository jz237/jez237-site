// Grass and marginal rushes share the same curved blade surface. Keep the
// overhead small on phones by trading a segment for more, thinner blades.
export function meadow(patch) {
  patch(
    'FC(e.pick(3e3,8e3,16e3),l,c);this.grass=aR(t,h,e.pick(3,4,5))',
    'FC(e.pick(5200,13300,23500),l,c);this.grass=aR(t,h,e.pick(3,4,4))',
    'meadow clumps',
  );
  patch('f=0;for(;l<r*.45&&f++<r*4;', 'f=0;for(;l<r*.73&&f++<r*4;', 'tussock distribution');
  patch(
    'o[A]=M,o[A+1]=at(.009,.017,i())*(.85+p*.3),o[A+2]=i()*Math.PI*2,o[A+3]=at(.12,.55,i()*i())+p*.1',
    'o[A]=M*(.72+n[A+3]*.19),o[A+1]=at(.0038,.0079,i())*(.85+p*.3),o[A+2]=i()*Math.PI*2,o[A+3]=at(.32,1.25,i())+p*.32',
    'grass habit',
  );
  patch(
    'aShape.y * pow(1.0 - pow(vegT, 1.5), 0.8)',
    'aShape.y * (.82+.28*sin(vegT*3.14159)) * pow(max(0.,1.0-vegT),.54)',
    'curved tips',
  );
  patch('return base * 0.64;', 'return base * .89 + vec3(.015,.025,.006);', 'shade colour');
  patch(
    'float vegAo = mix(mix(0.4, 0.14, vegD), 1.0, smoothstep(0.0, 0.85, vegT));',
    'float vegAo = mix(mix(.56,.34,vegD),1.,smoothstep(0.,.72,vegT));',
    'soft roots',
  );
  patch(
    'mix(mix(0.62, 0.36, vegD), 1.0, smoothstep(0.0, 0.7, vegT))',
    'mix(mix(.69,.5,vegD),1.,smoothstep(0.,.62,vegT))',
    'leaf translucency',
  );

  // Blades and seedheads read the same flexed stem, even in strong winds.
  patch(
    'B += face * droop;',
    `B += face * droop;
  vec4 jtWake=texture2D(uJtTrample,fieldUV(aRoot.xz));
  vec2 jtSweep=(jtWake.gb*2.-1.)*jtWake.a;
  B+=jtSweep*1.52;
  float jBend=length(B);
  if(jBend>2.38)B*=2.38/jBend;`,
    'vegetation displacement',
  );
  patch(
    'return g.dist>x*.72&&g.dist<x+.12&&p<g.y+.06',
    'return g.dist>x*.86&&g.dist<x+.124&&p<g.y+.053&&p>g.y-.108&&Math.abs(g.y-e(u+.048,d+.048))<.115',
    'roots on shallow banks',
  );
  patch('A=i()<.09?1:0;s[M]=w', 'A=i()<.058?1:0;s[M]=w', 'seedhead proportion');
  patch(
    'n[M]=at(.14,.32,i())*(1-m/v*.35)*(A?1.12:1),n[M+1]=A?.0075:at(.011,.019,i()),n[M+2]=i()*Math.PI*2,n[M+3]=A?at(.02,.12,i()):at(.08,.5,i()*i())',
    'n[M]=at(.116,.295,i())*(1-m/v*.46)*(A?1.19:1),n[M+1]=A?.0044:at(.005,.013,i()),n[M+2]=x-Math.PI/2+i()*.86-.43,n[M+3]=A?at(.082,.31,i()):at(.21,.88,i())+.55*m/v',
    'arching reeds',
  );
  patch('float t0 = 0.72;', 'float t0 = 0.78;', 'head height');
  patch('float rad = 0.0105 * (1.0 + winter', 'float rad = (.0059+.002*fract(aRoot.w*15.)) * (1.0 + winter', 'head radius');
  patch('float len = 0.06;', 'float len = .036+.023*fract(aRoot.w*3.15);', 'head length');
  patch(
    'vec3 col = mix(vec3(0.2, 0.1, 0.05), vec3(0.3, 0.17, 0.08), fract(vGrass.z * 5.1));',
    `vec3 col = mix(vec3(.078,.038,.02),vec3(.207,.102,.042),fract(vGrass.z*5.1));
  col*=.75+.37*wgNoise(vec2(vGrass.x*51.,vGrass.z*61.));
  col+=vec3(.058,.03,.011)*smoothstep(.62,.99,vGrass.x);`,
    'rust seedheads',
  );
  patch(
    'vec3 col = base * mix(0.35, 0.85, smoothstep(0.0, 0.5, t));',
    `vec3 col = base*mix(.46,.93,smoothstep(.04,.73,t));
  col*=mix(vec3(.95,1.,.75),vec3(.63,.96,1.24),smoothstep(.24,.87,rnd));
  col=mix(col,vec3(.27,.18,.06),smoothstep(.74,.93,t+fract(rnd*9.06)*.24)*.34);`,
    'reed edges',
  );
  // A thin rib glints near the centre of the fold. Keep the far field stable
  // by fading it over the last few pixels of the blade width.
  patch(
    'vertexHead:qy,fragmentHead:Xy,vertex:{beginnormal_vertex:iR',
    'vertexHead:qy+"\\nvarying float jtBlade;\\n",fragmentHead:Xy+"\\nvarying float jtBlade;\\n",vertex:{beginnormal_vertex:iR',
    'midrib interpolator',
  );
  patch('float vegT = position.y;', 'float vegT = position.y; jtBlade=position.x;', 'rib coordinate');
  patch(
    'float vegT = vGrass.x, vegD = vGrassFx.w;',
    `float vegT = vGrass.x, vegD = vGrassFx.w;
    float crease=1.-smoothstep(.012,.084,abs(jtBlade));
    float jRib=1.-smoothstep(.08,.41,fwidth(jtBlade));
    float jFold=(.16*crease+.13*jtBlade+.023*sin(jtBlade*68.))*jRib;
    reflectedLight.directDiffuse*=1.+jFold;
    reflectedLight.indirectDiffuse*=1.+jFold;
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.14,.175,.074)*(.65+vegT*.65)*(1.-.9*uNight);`,
    'foliar scattering',
  );
}
