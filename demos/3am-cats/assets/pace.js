// Measure display cadence behind the loading screen, separate from scene cost.
export function pace(){
  const samples=[];
  let last=null,budget=1000/60,ready=false;
  function sample(t){
    if(last!==null&&t-last>4&&t-last<58)samples.push(t-last);
    last=t;
    if(samples.length<12){requestAnimationFrame(sample);return}
    samples.sort((a,b)=>a-b);
    budget=Math.max(1000/60,Math.min(1000/24,samples[2]));
    ready=true;
  }
  requestAnimationFrame(sample);
  let factor=1,windowMs=0,bad=0,frames=0,pressure=0,clean=0,wait=2200;
  let retry=3200,sinceRaise=1e5;
  function reset(){
    windowMs=bad=frames=pressure=clean=0;
    wait=2200;
  }
  function next(ms){
    if(ms<=0||ms>190||!ready){reset();return factor}
    sinceRaise+=ms;
    if(wait>0){wait-=ms;return factor}
    frames++;windowMs+=ms;
    if(ms>budget*1.43)bad++;
    if(windowMs<765)return factor;
    const drop=bad/frames;
    if(drop>.365){pressure+=windowMs;clean=0}
    else if(drop<.052){clean+=windowMs;pressure=0}
    else clean=pressure=0;
    windowMs=bad=frames=0;
    if(pressure>1490&&factor>.64){
      if(sinceRaise<6950)retry=Math.min(24000,retry*1.65);
      factor=Math.max(.64,Math.round(factor*100-12)/100);reset();wait=1820;
    }else if(factor<1&&clean>=retry){
      factor=Math.min(1,Math.round(factor*100+8)/100);reset();wait=930;sinceRaise=0;
    }
    if(clean>9500&&factor===1)retry=3200;
    return factor;
  }
  return {next,reset,get cadence(){return 1000/budget}};
}
