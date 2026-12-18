// Measure outlines and the radial septa in the four pigment studies.
// The chart is available even in non-visual tests of the geometry.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const data=execFileSync('ffmpeg',['-loglevel','error','-i','src/data/skins/micromussa.webp',
 '-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:12000000});
const L=Math.sqrt(data.length/3);
const centres=[[313,329],[938,327],[313,942],[937,938]];
const N=128;
const charts=centres.map(([x,y],i)=>{
 const sample=(a,r)=>{
    const q=3*(Math.round(y+r*Math.sin(a))*L+Math.round(x+r*Math.cos(a)));
    return .35*data[q]+.427*data[q+1]+.223*data[q+2];
 };
 const radii=[],light=[];
 for(let j=0;j<N;j++){
    const a=j*2*Math.PI/N;
    let r=230,average=0;
    for(;r<320;r++){
      if(sample(a,r)<8&&sample(a,r+2)<8)break;
    }
    for(let k=0;k<25;k++)average+=Math.log(10+sample(a,r*(.45+.016*k)))/25.;
    radii.push(r);light.push(average);
 }
 const mean=(s,j,n)=>s.concat(s,s).slice(N+j-n,N+j+n+1).reduce((a,b)=>a+b,0)/(2*n+1);
 const ridges=light.map((y,j)=>Math.round(Math.tanh((y-mean(light,j,5))*3.41)*100));
 console.log(i,Math.min(...radii),Math.max(...radii),Math.min(...ridges),Math.max(...ridges));
 return [x,y,radii,ridges];
});
writeFileSync('src/data/septa.json',JSON.stringify(charts)+'\n')
