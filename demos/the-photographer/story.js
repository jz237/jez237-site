// Market Street, one exposure. Voice timing follows the seven original takes.
// Hold the portraits in the first natural gap in the final take.
export const portraitHold=4.96;
export const lines = {
 intro: [[0, '1946. A photograph survives where nothing else does.'],
 [5.1,'Everything you are about to walk through was kept by paper alone.'], [9.85,'Step in.']],
 c1: [[0,'A lens cap, gone grey in the gutter.'],[2.8,'He never minded losing the things that could be replaced.']],
 c2: [[0,'A dry-cleaning ticket, faded to whispers.'],[3.3,'Tuesday. She would have worn the blue dress.']],
 c3: [[0,'A wedding band, dropped by the jeweler’s door and never claimed.']],
 c4: [[0,'A letter, sealed and unsent.'],[2.7,'Some news is better carried by hand.']],
 c5: [[0,'One trolley token.'],[2,'The last morning car rang its bell, and pulled away without him.']],
 final: [[0,'You have reached the edge of what survived.'],
 [2.71,''],
 [3.043+portraitHold,'The man you never saw… was the one holding the camera.'],
 [7.50+portraitHold,'Walter took that picture because the street was about to change,'],
 [11.56+portraitHold,'and he wanted tomorrow to be able to visit today.']]
};
export const durations = {intro:11.33,c1:6.78,c2:6.78,c3:4.64,c4:5.85,c5:6.46,final:14.91+portraitHold};
export const clues = [
 ['Lens cap','Outside the camera shop','Someone scratched a W into the leather. The same W is pressed into the edge of the print.','A portrait lights up in the window.'],
 ['Cleaning ticket','By the blue dress','No. 417 • Miss Rose Bell. Blue silk. To be collected Tuesday, before nine.','Voices drift across Market Street.'],
 ['Wedding band','Beside the jeweler’s','One of a pair. Inside: “W to R.” The jeweler’s envelope is dated today.','The morning crowd stirs.'],
 ['Sealed letter','Beside the post office','To Rose Bell. No stamp. Tucked under the flap, a clipping: “Last block on Market to come down Wednesday.”','The engines turn over.'],
 ['Trolley token','At the Market Street stop','One fare. The last car for City Hall left at nine. Someone stayed behind for one more exposure.','The bell rings. Nine o’clock again.']
].map(([name,where,note,effect],i)=>({name,where,note,effect,i,key:'c'+(i+1),x:i===0?-6.64:i===4?-6.688:i%2?7.7:-7.7,z:i===0?-6.85:-8-16*i}));
export const ending = {
 title:'Walter, behind the lens.',
 detail:'He met Rose at Table 17. One slice of cherry pie, two forks. On their wedding morning, he let the trolley go by to photograph the street the wreckers would take tomorrow.',
 letter:'Rose — I was late because I wanted us to be able to walk home again.',
 signed:'Walter'
};
