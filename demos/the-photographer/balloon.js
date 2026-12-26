// Three nested angular grids share the exact profile, so no second rim
// or white inlay can break through the rubber in a grazing view.
const steps=(n,s)=>Array.from({length:n/s},(_,i)=>s*i);
const outer=steps(72,6),inner=steps(72,3);
export function spindle(b,s,y,z){
 return (profile,tone,f,edge,mid,n=72)=>{
  const rows=profile.map(([d,r,dye=1])=>{
   const a=s*(.798+d);
   return Array.from({length:n},(_,i)=>{
    const phase=Math.PI*2*i/n;
    return [a,y+r*Math.cos(phase),z+r*Math.sin(phase),dye]
   })
  });
  b.surface(rows,tone,f,true,3,[n===72?outer:steps(n,n/12),edge,n===72?inner:steps(n,n/18),mid])
 }
}

export function tyres(b,s,y,z,enamel,ivory,steel){
 const turn=spindle(b,s,y,z);
 const grade=(y?4:2)+(ivory?1:0);
 turn([[-.073,.197,.33],[-.092,.244,.4],[-.094,.274,.46],[-.086,.318,.53],
  [-.069,.347,.69],[-.052,.361,.724],[-.031,.365,.812],[0,.366,.962],
  [.031,.365],[.051,.361],[.064,.355],[.078,.343],[.086,.329],
  [.092,.313],[.0965,.291],[.097,.266],[.096,.247],[.093,.23,.82],
  [.091,.224,.61],[.086,.219,.42],[.078,.211,.38],[.068,.194,.23]],
   0x262322,grade,[0,3,6,8,12,15,21],[0,2,5,7,9,11,13,15,17,19,21]);
 turn([[.083,.218,.46],[.094,.219,.7],[.101,.216],[.102,.211],[.098,.207],
  [.097,.202],[.094,.194,.72],[.085,.189,.45]],steel,.844,[0,3,7],[0,2,4,6,7]);
 turn([[.089,.199,.41],[.093,.19,.76],[.095,.185],[.099,.179],[.099,.167,.78],
   [.097,.151,.67],[.099,.144,.57],[.106,.133]],enamel,.246,[0,3,7],[0,2,4,6,7],36);
 turn([[.1,.148,.63],[.109,.149],[.113,.147],[.114,.143,.679],[.12,.139],[.128,.131],
   [.138,.115],[.147,.094],[.152,.069],[.155,.051],[.156,.039],[.157,.001]],
   steel,.918,[0,2,5,8,11],[0,2,4,6,8,11]);
 // A black stem bent over a brass ferrule between two wheel nuts.
 const at=(x,r)=>[x*s,y+r*.836,z+r*.549];
 b.rod(at(.884,.185),at(.912,.191),.0056,0x171717,.012,7);
 b.rod(at(.91,.19),at(.919,.191),.004,0xbd9853,.58,8);
 b.rod(at(.919,.191),at(.926,.191),.005,0x322b24,.093,8,.004,true)
}
