// Foot and shoulder tracks, manually digitised in profile. No footage in the game.
// Bishop/Pai/Schmitt s001 + s002 (walking study), Muybridge plate 717,
// Bucco-Lechat, Petit saut de chat (frames 17–40). See motion-source.md.
// Each reach is normalised from toe-off to touchdown. Stance is not a
// spline: under load the contact has zero velocity in the room frame.
import {mix,step,clamp,sin,PI} from './shapes.js';
const walk={
  fore:[[0,.024,.116,.292,.538,.767,.922,.991,1],[0,.36,.836,1,.92,.679,.413,.156,0],[.13,.62,.937,.92,.571,.074,-.32,-.417,-.08]],
  hind:[[0,.072,.289,.548,.701,.825,.914,.971,1],[0,.277,.562,.854,.99,.846,.618,.251,0],[.16,.38,.77,.83,.69,.413,.117,-.154,-.04]]
};
const run={
  fore:[[0,.012,.111,.28,.57,.851,1,1.029,1],[0,.246,.593,.95,1,.772,.388,.113,0],[.21,.59,.899,.942,.66,.159,-.338,-.363,-.038]],
  hind:[[0,.008,.179,.44,.746,.949,1.056,1.046,1],[0,.159,.467,.804,.994,.964,.658,.302,0],[.12,.369,.652,.77,.632,.269,-.016,-.148,-.056]]
};
function cubic(a,t){
  let u=clamp(t)*(a.length-1),i=Math.min(a.length-2,Math.floor(u)),v=u-i;
  let b=a[i],c=a[i+1],m=i===0?0:(c-a[i-1])*.5,n=i===a.length-2?0:(a[i+2]-b)*.5;
  return b+(c-b)*v*v*(3-2*v)+v*(1-v)*((1-v)*m-v*n);
}
export function digitise(s,front,fast,channel){
  const name=front?'fore':'hind';
  return mix(cubic(walk[name][channel],s),cubic(run[name][channel],s),fast);
}
// Profile landmarks over the hurdle, retimed to the existing story beats.
// The advancing forepaw uncurls well before both hocks clear the sill.
const F=[0,.329,.876,1,.956,.79,.57,.271,.107,.033,0];
const H=[0,.016,.064,.21,.444,.74,.971,1,.761,.279,0];
const BACK=[0,-.308,-.338,-.247,-.093,.144,.352,.484,.321,.113,0];
export function vault(c,u,quiet=false){
  if(u<=0||u>=1||quiet)return;
  const weight=step(0,.208,u)*(1-step(.802,1,u));
  const lean=cubic(BACK,u),h= c.skull;
  h.rotation.x+=lean*.403;
  h.position.y-=.019*lean;h.position.z+=.028*weight;
  c.tail.rotation.x+=.62*lean;
  for(let i=0;i<4;i++){
    const foot=c.legs[i],fore=(i&1)>0;
    const phase=clamp(u+(i>1?-.032:.032)*weight);
    const fold=cubic(fore?F:H,phase);
    const ext=fore?.56-.98*step(.13,.369,phase)-.34*step(.341,.552,phase)+.57*step(.558,.875,phase):
      .68+.061*step(.116,.412,phase)-1.06*step(.42,.847,phase);
    const rot=mix(foot.rotation.x,ext,weight);
    foot.rotation.x=rot;
    foot.position.y=mix(foot.position.y,.17*Math.cos(rot)+.024*sin(rot)+fold*(fore?.041:.048),weight);
    foot.userData.stepAngle=rot;foot.userData.swingArc=phase;
    foot.userData.flight=mix(foot.userData.flight,fold,weight);
    foot.userData.pitch=fore?.96-.99*step(.28,.552,phase):.73-.822*step(.52,.88,phase);
  }
}
export const shoulderRoll=t=>cubic([-.19,.6,.967,.759,.164,-.697,-1,-.62,-.19],t-Math.floor(t));
