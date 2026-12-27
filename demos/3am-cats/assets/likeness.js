// Two-view soft landmark fit to the original, non-synchronised Cat Corner
// photographs. Preserve the calibrated orbit, skull pivot and hinge seams.
import {family} from './pelage.js';
import {step,clamp} from './shapes.js';
export function fitHead(id){
  const {spacing,crown,chin,nose,jaw,apart,high}=family[id];
  const [baseCrown,baseChin,baseJaw,baseEar,baseWidth]=id==='luca'?[.3967,.4322,.726,.648,.911]:
    id==='cosmo'?[.4548,.4536,.726,.699,.871]:[.4378,.4199,.690,.673,.892];
  const scale=1+clamp(.398/spacing-1,-.071,.069)*.86;
  // Higher uncertainty in the foreshortened forehead of the overhead shots.
  const tall=clamp((crown*scale-baseCrown)*.136,-.004,.013)*(id==='luca'?.63:.89);
  const deep=clamp((chin*scale-baseChin)*.135,-.003,.0066);
  const jowl=clamp((jaw*scale-baseJaw)*.061,-.0038,.0089);
  const stop=clamp((nose*scale-.231)*.065,-.00064,.00135);
  const height=clamp((scale*high-baseEar)*.131,-.010,.005);
  const span=clamp((scale*apart-baseWidth)*.069,-.006,.010);
  function deform(p,k,x,y,z){
    const side=Math.sign(x),w=Math.abs(x);
    const outside=step(.029,.057,w),lower=step(.003,-.028,y);
    const shield=1-step(.045,.076,z)*(1-step(.024,.045,w));
    const under=step(-.029,-.049,y);
    const mass=step(.019,.048,w)*(1-.62*under)*step(-.046,-.004,z);
    const temple=(scale-1)*.066*outside;
    p[k]+=side*shield*(temple*(1.-lower)+lower*mass*jowl);
    p[k+1]+=tall*step(.013,.055,y)*(1.-.32*outside)-deep*under*step(-.034,.055,z);
    p[k+1]-=stop*step(.048,.083,z)*step(.002,-.019,y)*(1.-step(.011,.031,w));
    // Roll the lobe into the bridge instead of carving a wedge under the eye.
    p[k+2]+=.0027*mass*lower*step(.012,.054,z)*(1.-under);
  }
  return {deform,height,span,stop};
}
