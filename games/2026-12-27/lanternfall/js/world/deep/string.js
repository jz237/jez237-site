// The Open String (biome 15), wood shader by place.md. Was: cliffs in layers, dust in the lee of everything, and the same stone out to the horizon. No three.js in this file.
export default {
  // ledges that stand out of the cliffs, a few metres apart, and boulders bitten out of them
  sculpt: ({ noise, worley }) => (x, y, z, a) => { return a * 1.2 * noise(x * .06, y * .06, z * .06); const n = noise(x * .027, y * .03, z * .027), t = (y + 6 * n) / 6.4, f = t - Math.floor(t), led = f < .7 ? f / .7 : (1 - f) / .3, w = worley(x * .085, y * .11, z * .085), e = Math.min(1, (w[1] - w[0]) * 4); return a * (2.6 * n + 2.7 * (led - .45) + (w[2] - .5) * 2.6 * e + .7 * noise(x * .16, y * .16, z * .16)); },
  surface: /* glsl */`
 { const float HW[44]=float[44](0.0,0.0,70.0,87.5,98.0,105.5,111.0,114.5,116.5,117.5,117.5,116.5,114.5,112.0,109.5,106.0,102.0,93.5,87.0,85.0,83.5,83.0,83.5,85.0,88.0,94.5,105.5,120.0,127.5,133.0,137.5,141.0,143.5,144.5,144.5,142.5,139.5,134.5,127.5,118.0,104.5,85.0,39.5,0.0); vec3 q=p; float ax=abs(q.x),zi=clamp((q.z+150.)/10.,0.,43.),bz=mix(HW[int(zi)],HW[min(int(zi)+1,43)],fract(zi))-ax; float g1=vnoise(vec3(q.x*1.1,q.y*.9,q.z*.02)),g2=vnoise(vec3(q.x*.23,q.y*.2,q.z*.011)+7.),ring=.5+.5*sin(q.x*2.1+2.2*g2+q.y*.6);
  float low=smoothstep(-60.,-50.,q.y),inb=step(-1.5,bz)*step(-151.,q.z); vec3 wood=mix(vec3(.30,.085,.018),vec3(.66,.27,.06),ring*.55+.45*g1)*(.75+.5*g2),dust=vec3(.80,.77,.75)*(.86+.2*A.r),c1=dust; float r1=.94,sh=0.;
  if(inb>.5){ c1=wood; r1=.34+.2*g1; c1=mix(c1,vec3(.035,.018,.012),smoothstep(1.6,.8,abs(abs(bz-7.)-2.2))*step(-20.,q.y)*step(.5,n.y)); if(q.y<-8.&&bz>1.){c1=mix(vec3(.30,.17,.085),vec3(.50,.31,.16),ring*.6+.4*g1); r1=.8;} c1=mix(c1,dust*.62,smoothstep(.55,.8,n.y)*(1.-low)*smoothstep(.35,.62,big)*.8); }
  float up3=smoothstep(8.,9.,q.y);
  if(abs(q.z-70.)<7.&&ax<42.&&q.y>3.2){c1=mix(vec3(.62,.42,.20),vec3(.86,.66,.38),vnoise(vec3(q.x*.5,q.y*.12,q.z*2.)));r1=.6;}
  else if(q.z<-7.&&q.z>-270.&&ax<23.&&q.y>-30.){ float bt=mix(62.,19.,clamp((-10.-q.z)/212.,0.,1.)); if(q.y>bt-8.5||q.z>-100.&&q.y>20.){c1=vec3(.022,.020,.022)*(1.+g1);r1=.28;} else if(q.z<-124.){c1=wood*1.05;r1=.36;} }
  if(q.z<-215.&&ax>14.4&&ax<60.&&q.y>-4.&&q.y<20.){c1=vec3(.03,.026,.028);r1=.25;} if(q.z<-256.&&q.y>-12.&&ax<20.){c1=wood*1.05;r1=.36;}
  if(q.z>150.&&q.z<264.&&ax<40.&&q.y>6.8){c1=vec3(.024,.021,.022)*(1.+g1);r1=.26;} if(length(q.xz-vec2(-86.,222.))<28.5&&q.y>4.5){c1=vec3(.024,.021,.022);r1=.20;}
  if(q.x>140.){ if(abs(q.x-mix(232.,176.,clamp((q.z+235.)/415.,0.,1.)))<7.&&q.y>-14.){c1=vec3(.24,.045,.022)*(.7+.6*g1);r1=.35;} if(abs(q.z-186.)<18.5&&abs(q.x-176.)<7.5){c1=vec3(.03);r1=.3; float e=length((q.yz-vec2(-10.,186.))/vec2(1.,1.)); if(e<5.){c1=mix(vec3(.7,.85,.86),vec3(.95,.70,.82),vnoise(q*.7));r1=.15;}} }
  if(q.x<-150.&&length(q.xz-vec2(-212.,110.))<41.5&&q.y>-20.){c1=vec3(.80,.30,.035)*(.8+.4*g2);r1=.22;s.sss=.9;s.emissive+=vec3(.30,.085,.008)*(.4+.6*open);}
  if(q.x>60.&&q.z>140.&&q.z<200.&&q.y>3.6&&bz>1.){ float cs=.927,sn=.375;vec2 w1=q.xz-vec2(94.,168.);float uu=w1.x*cs+w1.y*sn,vv=q.y-29.; c1=vec3(.80,.73,.58)*(.93+.1*A.r);r1=.95; float ln=fract((vv+25.)/6.4),st2=0.; for(int i=0;i<5;i++)st2=max(st2,smoothstep(.030,.012,abs(ln-.22-.11*float(i)))); float cell=floor((uu+26.)/3.4),row=floor((vv+25.)/6.4),hh=h11(cell*3.7+row*17.1); vec2 nh=vec2(fract((uu+26.)/3.4)-.5,ln-.22-.11*floor(hh*5.)); st2=max(st2,step(hh,.8)*max(smoothstep(.20,.14,length(nh*vec2(1.,1.9)))*1.,smoothstep(.05,.02,abs(nh.x-.13))*step(0.,nh.y)*step(nh.y,.42))); st2*=step(abs(uu),22.5)*step(abs(vv),24.5); c1*=1.-.93*st2; s.sss=.7; }
  if(inb>.5&&q.z<-55.&&q.z>-135.&&q.x>40.&&q.x<100.&&q.y>4.6){ c1=vec3(.80,.73,.58);r1=.95;float l2=fract(q.y*.42+q.x*.04);c1*=1.-.85*smoothstep(.10,.05,abs(l2-.5))*step(.4,vnoise(q*.05)); }
  if(inb>.5&&q.x<-20.&&q.z<-4.&&q.z>-130.&&n.y<.62&&q.y>1.&&q.y<48.&&bz>4.){c1=mix(vec3(.018,.045,.022),vec3(.05,.10,.035),g1);r1=.95;}
  if(inb<.5&&q.x<-112.&&q.x>-336.&&(q.y<-18.5||length(q.xz-vec2(-212.,110.))>41.5)){ float west=smoothstep(-112.,-138.,q.x),y1=q.y+(big-.5)*3.5,b1=vnoise(vec3(0.,y1*.42,3.)),b2=vnoise(vec3(4.,y1*1.35,9.)),up2=smoothstep(.62,.9,n.y); vec3 rk=mix(vec3(.36,.205,.135),vec3(.62,.50,.44),smoothstep(.3,.7,b1*.6+b2*.4))*(.75+.5*A.g); rk=mix(rk,vec3(.17,.085,.06),smoothstep(.66,.78,b1)*.7); c1=mix(c1,mix(rk,dust*.92,up2),west); r1=.92; }
  c1=mix(c1,vec3(.86,.66,.42)*(.7+.5*A.g),cut*(inb>.5?1.:.35)); al=c1*mix(.7,1.,smoothstep(.1,.75,open)); s.rough=mix(r1,.9,cut); cov=1.; s.normal=normalize(mix(s.normal,n,.80));
 }
`,
  eco: [],
  motes: { style: 0, count: 1, share: .12, drift: [.9, .05, .55], sway: .9, size: .016, rare: .030, lit: 1.0, color: [1, .93, .84], self: [.16, .11, .07], self2: [.10, .12, .20] }
};
