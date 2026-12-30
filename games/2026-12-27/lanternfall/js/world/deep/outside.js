// Open ground (biome 14): cliffs in layers, dust in the lee of everything, and the same stone out to the horizon. No three.js in this file.
export default {
  // ledges that stand out of the cliffs, a few metres apart, and boulders bitten out of them
  sculpt: ({ noise, worley }) => (x, y, z, a) => { const n = noise(x * .027, y * .03, z * .027), t = (y + 6 * n) / 6.4, f = t - Math.floor(t), led = f < .7 ? f / .7 : (1 - f) / .3, w = worley(x * .085, y * .11, z * .085), e = Math.min(1, (w[1] - w[0]) * 4); return a * (2.6 * n + 2.7 * (led - .45) + (w[2] - .5) * 2.6 * e + .7 * noise(x * .16, y * .16, z * .16)); },
  surface: /* glsl */`
 { // what a room-sized texture cannot say: great stains of iron and of pale ash, and rays of bright dust thrown out by the young craters. The far ground lives from these
  float L1=vnoise(vec3(p.x*.0065,p.y*.012,p.z*.0065)+3.),L2=vnoise(vec3(p.x*.021,p.y*.03,p.z*.021)+17.),fa=smoothstep(60.,420.,vDepth),up2=smoothstep(.55,.9,n.y);
  al*=mix(.80,1.22,smoothstep(.25,.75,L1*.65+L2*.35)); al=mix(al,al*vec3(1.22,.92,.74),smoothstep(.52,.70,L1+.25*(L2-.5))*.55);
  // the layers of the cliffs, straight across the land as if ruled
  float y1=p.y+(big-.5)*3.5,b1=vnoise(vec3(0.,y1*.42,3.)),b2=vnoise(vec3(4.,y1*1.35,9.)),st=(1.-up2)*(1.-cut); al*=mix(1.,.62+.62*smoothstep(.3,.7,b1*.6+b2*.4),st*.85); al=mix(al,uRockC*(.5+.6*A.g),st*smoothstep(.66,.78,b1)*.7);
  // wind ripples in the dust near the ship
  if(vDepth<70.&&cov>.05){float r1=sin(dot(p.xz,vec2(.83,.55))*3.6+vnoise(p*.30)*8.+vnoise(p*.07)*14.);float rk=cov*smoothstep(70.,18.,vDepth)*smoothstep(.35,.6,vnoise(p*.052+31.)); s.normal=normalize(s.normal+vec3(.83,0.,.55)*cos(dot(p.xz,vec2(.83,.55))*3.6+vnoise(p*.30)*8.+vnoise(p*.07)*14.)*.20*rk); al*=1.+.09*r1*rk;}
  s.normal=normalize(mix(s.normal,n,fa*.55)); s.rough=mix(s.rough,.94,max(fa,cov)); }
`,
  eco: [],
  motes: { style: 0, count: 1, share: .12, drift: [.9, .05, .55], sway: .9, size: .016, rare: .030, lit: 1.0, color: [1, .93, .84], self: [.16, .11, .07], self2: [.10, .12, .20] }
};
