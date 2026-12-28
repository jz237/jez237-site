// The Weeping Garden: how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
export default {
  // Terraces: every wall is a stair of ledges, flat above and hollow beneath, that wander like the rims of spring pools; between them the stone
  // hangs in flutes, as if roots had been poured down it.
  sculpt: ({ noise, ridged, smooth }) => (x, y, z, a) => {
    const w = noise(x * .026, y * .012, z * .026), k = Math.sin(y * .055 + w * 3), t = y / 9.2 + 1.35 * w + .28 * noise(x * .085, y * .02 + 5, z * .085), f = t - Math.floor(t);
    const ledge = smooth(.10, .84, f) * (1 - smooth(.88, 1, f)), on = smooth(-.18, .30, noise(x * .016 + 9, y * .011, z * .016 + 4)), root = ridged(x * .058 + k * .55, y * .009, z * .058 - k * .4, 2);
    return a * (3.9 + 1.6 * w - ledge * (1.4 + 3.9 * on) - Math.pow(Math.max(0, root - .22), 1.5) * (6.6 - 3.2 * on));
  },
  surface: /* glsl */`
 // moss, deep as velvet: dark in the pile, bright where you look along it, lightest at the lips of the terraces
 float mg=vnoise(p*.33+3.),vel=pow(1.-sat(dot(V,s.normal)),2.4),reach=uLiquid.w,rise=p.y-uLiquid.x; float mo=max(cov,smoothstep(.36,.66,n.y*.42+mid*.42+A.r*.34)*.8*(1.-cut)); mo*=1.-.85*smoothstep(1.5,-3.,p.y-reach+4.*(mid-.5))*step(.5,abs(reach));
 vec3 mc=mix(vec3(.010,.036,.016),vec3(.085,.185,.030),sat(A.r*1.05+mg*.55-.42)); mc=mix(mc,vec3(.21,.24,.045),smoothstep(.55,.85,mg+A.r*.35-.12)*.55); al=mix(al,mc,mo); al+=mc*vel*mo*1.7; s.rough=mix(s.rough,.96,mo); s.sss=max(s.sss,.45*mo);
 // small flowers in the moss, each with its own light
 if(vDepth<46.&&mo>.2){vec3 fq=p*1.55,fi=floor(fq),fr=h33(fi),d=fract(fq)-.5-(fr-.5)*.5; d-=n*dot(d,n)*.8; float bed=smoothstep(.50,.62,vnoise(p*.10+31.)),l=length(d),ang=atan(dot(d,vec3(.7,.1,-.7)),dot(d,vec3(.7,-.1,.7))),r5=(.13+.07*fr.z)*(.72+.28*cos(ang*5.+fr.y*9.)); float fl=smoothstep(r5,r5*.72,l)*step(.62,fr.x)*bed*mo*smoothstep(46.,20.,vDepth),eye=smoothstep(.055,.03,l)*fl; vec3 fc=mix(vec3(.85,.20,.42),vec3(.86,.80,.62),step(.66,fr.y)); al=mix(al,fc,fl); s.emissive+=(mix(uGlow2,vec3(1.,.82,.5),step(.66,fr.y))*fl*.10+vec3(1.,.72,.25)*eye*.9)*(.5+.5*sin(uTime*.7+fr.x*40.)+uBeat*.8);}
 // threads of the fungi run through the bare stone and carry their light along
 float my=1.-abs(vnoise(p*.42+(M.rgb-.5)*1.3)*2.-1.),my2=1.-abs(vnoise(p*1.25+7.+(A.rgb-.5)*.8)*2.-1.),bare=(1.-mo)*(1.-cut)*smoothstep(.54,.72,vnoise(p*.042+7.)); float web=(smoothstep(.972,.998,my)*(.4+.6*mid)+.45*smoothstep(.96,1.,my2)*smoothstep(.80,.97,my))*bare; s.emissive+=uGlow2*web*(.018+.60*pow(.5+.5*sin(dot(p,vec3(.10,.17,.08))-uTime*1.1),9.)+.25*uBeat); al=mix(al,vec3(.36,.15,.23),web*.4);
 // everything the tide can reach is slick and striped with old water lines; what it has just left still shines
 if(abs(reach)>.5){float low=smoothstep(1.2,-1.2,p.y-reach+(A.r-.5)*1.6); float bands=smoothstep(.55,1.,sin((p.y+(M.r-.5)*2.2)*2.1)*.5+.5); al=mix(al,al*vec3(.42,.60,.50)+vec3(.004,.016,.011),low*.85); al+=vec3(.10,.11,.07)*bands*low*.30*A.r*smoothstep(.85,.35,abs(n.y)); float line=smoothstep(.75,.0,abs(p.y-reach+(A.r-.5)*1.4))*.7; al=mix(al,vec3(.42,.40,.27),line*.6);
  s.rough=mix(s.rough,.10+.16*A.r,low*.8); s.emissive+=mix(uGlow,vec3(.12,1.,.72),.5)*smoothstep(2.6,.0,abs(rise-.4))*(.03+.30*pow(vnoise(p*4.3+uTime*.5),4.))*low*(1.+uBeat);}
 glit=.16+.55*mo;`,
  eco: [
    { k: 'tears', v: 2, m: 'gem', n: 46, s: [3.5, 13], y: [-1, -.45], gap: 12, stand: 'hang', r: [.12, .6], hp: 9, lamp: .9, pow: 1.8, dim: .8 },
    { k: 'dewveil', v: 2, m: 'sea', n: 62, s: [6, 26], y: [-1, -.45], gap: 9, stand: 'hang', lamp: .75, pow: 1.4, far: 190 },
    { k: 'raincup', v: 2, m: 'sea', n: 72, s: [2.4, 9.5], y: [.35, 1], gap: 8, stand: 'up', lamp: .9, pow: 1.8 },
    { k: 'frond', v: 2, m: 'sea', n: 120, s: [2.4, 9], y: [-.15, 1], gap: 5, near: .35, stand: 'up', pow: 1.6, dim: .7 },
    { k: 'raincup', v: 1, m: 'sea', n: 90, s: [.9, 2.4], y: [.1, 1], gap: 2.2, near: .9, stand: 'normal' },
    { k: 'reeds', v: 1, m: 'sea', n: 84, s: [1.6, 5], y: [.5, 1], gap: 3, stand: 'up', pow: 1.5, dim: .8 }],
  motes: { style: 1, count: 1, share: .22, drift: [.05, .34, .04], sway: 1.5, size: .014, rare: .050, lit: .8, color: [.82, 1, .84], self: [.55, 1, .28], self2: [1, .34, .62] }
};
