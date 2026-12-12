// ElevenLabs Sound Effects v3. Offsets and lengths in seconds; prompt sheet in the MP3 comment.
const cues={
 "snarl": [0.05, 2.19],
 "breach": [2.365, 2.52],
 "screech": [5.01, 1.7],
 "claw": [6.835, 0.93],
 "clash": [7.89, 0.88],
 "wrench": [8.8951, 1.75],
 "tear": [10.7701, 1.43],
 "fall": [12.3251, 1.89],
 "victory": [14.3401, 2.61],
 "bite": [17.0751, 0.82],
 "bark": [18.0201, 1.56],
 "whine": [19.7051, 1.98],
 "drag": [21.8101, 1.66],
 "slam": [23.5951, 1.16],
 "arc": [24.8802, 0.85],
 "churn": [25.8552, 2.25]
};
// One optional, same-origin download on sound enable. No credentials or
// provider calls in the browser. Decode once; schedule one slice per hit.
const sounds={
 churn:['churn',.66,.43],breach:['breach',.93,.3],call:['screech',.62,.37],answer:['snarl',.79,-.35],
 first:['claw',.99,.21],second:['claw',.86,.15,.81],threat:['screech',.59,.44,.82],
 ram:['clash',.99,.1,.84],check:['clash',.86,0,1.17],bite:['bite',1,0],strain:['drag',.5,.16],
 miss:['claw',1.09,-.08,.72],scrape:['drag',.61,.08,1.16],swish:['wrench',.43,.22,1.42],
 uppercut:['clash',1.03,0,.68],rake:['tear',.8,-.31],spark:['arc',.52,-.34],
 wrench:['wrench',.69,.2],grind:['bite',.73,0,.76],rip:['tear',1,0,.81],
 short:['arc',.51,.39],shortHigh:['arc',.48,.11,.75],drop:['clash',.47,-.2,1.33],
 bark:['bark',.76,-.4],crush:['slam',1.21,0,.79],toss:['tear',.89,.1],drag:['slam',.92,.09,1.23],
 sink:['fall',1.09,.32],victory:['victory',.58,-.28]
};
export function foley(ctx,play){
 let bank;
 fetch(new URL('./blackwater.mp3?v=6',import.meta.url)).then(r=>{
  if(!r.ok)throw Error('HTTP '+r.status);
  return r.arrayBuffer();
 }).then(data=>ctx.decodeAudioData(data)).then(buf=>{
  if(buf.duration<28)throw Error('short audio bank');
  bank=buf;
 }).catch(e=>console.warn('Blackwater: using synthesized sound',e.message));
 function playClip(name,vol,pan,rate){
  const [offset,length]=cues[name];
  play(bank,vol,pan,rate,offset,length);
 }
 return (id,f,rate,position)=>{
  if(!bank)return false;
  const [name,vol,pan,tune=1]=sounds[id];
  const pitch=rate*f.pitch*(.95+Math.random()*.1);
  playClip(id==='victory'?f.cry:name,vol,position??pan,pitch*tune);
  if(id==='rip'||id==='toss'||id==='drag')playClip('whine',.92,.46,pitch);
  return true;
 };
}
