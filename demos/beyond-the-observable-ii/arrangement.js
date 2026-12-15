// Orchestration for “A hand against the glass”. Each column is a visit;
// the first and last phrases face one another across the five movements.
// A: small ensemble, B: brass, C: choral, D: machine ostinato, E: suspended,
// F: broken canon, G: solo in space, H: negative space. Not a loop or MIDI file.
import {sat,sin,pi,pow,bump,smooth,rng,max,min} from './matter.js'
export const parts=[
 'AACBEDBDEGAE',
 'GBCFEDEACBFG',
 'FAEHGAGDFDBG',
 'FFECDAFDBDEH',
 'AFECDEGHFAGH'
]
// Each movement transposes, stretches, or reverses one four-note cell.
// [fractional entrance, length in a twelve-beat span, semitones from the root]
const themes=[
 [[0,3.25,0],[.23,2.5,7],[.44,1.42,5],[.53,2.34,3],[.76,3.68,2]],
 [[0,4.3,7],[.24,1.48,9],[.33,3.2,12],[.58,3.8,16],[.81,2.61,14]],
 [[0,2.7,2],[.18,2.13,3.03],[.4,5.12,10],[.73,3.31,6.96]],
 [[0,2.35,0],[.12,2.43,6],[.37,2.82,7],[.68,3.4,3],[.85,2.8,1]],
 [[0,3.22,2],[.22,2.55,3],[.4,1.94,5],[.53,3.85,7],[.79,3.2,0]]
]
const desks={
 A:['felt','pearl',24,.28],B:['horn','cello',12,.214],C:['inst-choir','alto',24,.233],
 D:['wire','felt',24,.175],E:['alto','inst-choir',24,.149],F:['inst-glass','wire',24,.136],
 G:['reed','felt',12,.157],H:['mist','pearl',0,.116]
}
export function arrange(r,list,note){
 const {id,act,key:k}=r,form=parts[act][(id-1)%12],end=r.duration-r.cross
 const [player,answer,register,level]=desks[form]
 const breath=(r.seed%7)*.047,start=end*(.11+breath)
 const f=rng(r.seed^0x262541)
 let phrase=themes[act]
 // In infinite flight a different desk takes up the line, without
 // changing the identity of the place or the gaps in the composition.
 let invert=r.endless&&f()>.5
 const bass=new Set(['cello','horn','keel']),light=new Set(['felt','inst-glass','pearl','wire','reed','silver'])
 for(let i=list.length-1;i>=0;i--){
   const e=list[i],q=e.at/end,inPocket=bump(.04+breath,.12+breath,.39+breath,.53+breath,q)
   let velocity=.84
   if(form==='A')velocity=light.has(e.name)?1.04:bass.has(e.name)?.62:.54
   if(form==='B')velocity=bass.has(e.name)?1.06:light.has(e.name)?.54:.77
   if(form==='C')velocity=e.name==='inst-choir'?1.31:e.name==='silver'?1.:.72
   if(form==='D')velocity=e.name==='skin'?1.03:bass.has(e.name)?.86:.54
   if(form==='E')velocity=light.has(e.name)||e.name==='skin'?.41:.77
   if(form==='F')velocity=light.has(e.name)?.79:bass.has(e.name)?.58:.42
   if(form==='G')velocity=e.name==='keel'?.39:e.name==='alto'?.68:.32
   if(form==='H')velocity=(1.-bump(.13,.3,.52,.9,q))*.48
   // The unaccompanied interval and a measured sequence both need air.
   if(id===10&&q>.705)velocity=0
   if(id===13)velocity*=1.-.89*bump(.39,.53,.93,1.,q)
   if(id===40||id===47)velocity*=1.-.68*bump(.13,.26,.52,.73,q)
   if(id===59||id===60)velocity*=1.-smooth(.18,.57,q)
   if(id===56||velocity<.06){list.splice(i,1);continue}
   if(light.has(e.name)&&inPocket>.66&&!['E','H'].includes(form)){list.splice(i,1);continue}
   e.level*=velocity*(1.-.31*inPocket)
 }
 if([10,13,28,48,56,59,60].includes(id))return
 let span=end*(form==='D'?.32:form==='E'?.53:.39)
 for(let [i,[fraction,length,pitch]] of phrase.entries()){
   const n=invert?answer:player
   const at=start+span*fraction,dur=max(.62,span*length/12),short=['wire','felt','pearl','inst-glass'].includes(n)
   const midi=k+register+pitch,attack=short?.013:dur*.206
   note(n,at,dur,midi,level*(1-.16*i/phrase.length),-.31+.64*fraction,attack)
   if(form==='F'){
     let offset=.57+fraction*.76
     note(invert?player:answer,at+offset,dur*.62,midi+7,.119,.56-.34*fraction,.056)
   }else if(form==='C'&&i%2===0)note('alto',at+.64,dur*1.32,midi-12,level*.67,.47,attack)
   else if(form==='D'){
     for(let j=1;j<4;j++)note('skin',at+span*j/19,1.04,k+4+7*(j%2),.136-.023*j,-.41+.23*j,.023)
   }
 }
 if(form==='B'||id===19||id===57){
    // Open fifths broaden into the stereo field as the camera gains altitude.
    for(let j=0;j<3;j++)note(j===2?'alto':'horn',end*(.656+j*.061),end*.196,k+[0,7,24][j],
      [.33,.221,.18][j],[-.11,.22,.41][j],end*.054)
 }
}
