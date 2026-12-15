// Brief interruptions are chosen by the live receiver. Recordings remember them.
window.Intercepts237 = {
  printer: {voice:2, shot:'host2', kind:'program', title:'An item held over', line:"You saw those little slips of paper, didn't you? I used to write the news on the backs. I still do."},
  cameras: {voice:2, shot:'host2', kind:'program', title:'Is this thing on?', line:"You were just looking at the hallway. Through the little camera. Did she look up at you, too?"},
  lobby: {voice:2, shot:'host2', kind:'program', title:'Late check-in', line:"That lobby you were looking at. There's a book on the desk. Somebody signed you in at half past eleven."},
  porch: {voice:2, shot:'host2', kind:'program', title:'The front door', line:"Wait. The porch, on Twenty-four. When you switched over to me, I heard the front door close."},
  stairs: {voice:2, shot:'host2', kind:'program', title:'A different landing', line:"Those stairs you were watching go up to my mother's apartment. From which building? That's what I can't tell you."},
  outside: {voice:2, shot:'host2', kind:'program', title:'A wet lens', line:"The rain, on that outside camera. When you turned the channel I could smell it in the studio."},
  atHome: {voice:2, shot:'host2', kind:'program', title:'Remote pickup', line:"There's a lamp on your left. You saw it on the camera too, didn't you? Which side are we on?"},
  playback: {voice:2, shot:'host2', kind:'program', title:'Where you stopped', line:"You played it back. For a minute I could hear two of everything, and then the little wheels stopped."},
  weather: {voice:2, shot:'host2', kind:'program', title:'A small correction', line:"You turned away for the weather. I could tell. The light above my camera went out."},
  tape: {voice:2, shot:'host2', kind:'program', title:'Someone kept a copy', line:"The little red light on your recorder. I can see it from here. Please keep the tape."},
  back: {voice:2, shot:'host2', kind:'program', title:'You came back', line:"It's you. When you turn the dial, I lose the words on the paper in front of me."},
  repeat: {voice:2, shot:'host2', kind:'program', title:'Tomorrow, again', line:"You remember what I said last time, don't you? Would you mind staying for the sign-off?"},
  hold: {voice:237,shot:'host237',kind:'program', title:'Switchboard open',line:"That's it. The circuit is open. It's your decision now. What do I tell the people on Alder Street?"}
};

// A private circuit, heard only after the exchange accepts the outside tape.
// The opening picture is taken from that viewer's own inspected cassette.
window.Connection237=[
  {voice:237,shot:'patch',title:'Outside copy received',line:"There, under your picture. Those three numbers are our reply. They told me all eighteen lines were dead."},
  {voice:237,shot:'host237',title:'Ruth Bell',line:"Ruth Bell, Alder exchange. I have Mara Vale for you. Go ahead, Mara."},
  {voice:2,shot:'host2',title:'Mara Vale',line:"They've got a picture of a riverbank where my mother's house ought to be. She's in there, keeping supper warm."},
  {voice:237,shot:'host237',title:'Ruth Bell',line:"If they send you home, Mara, you won't remember this call. Neither will I."},
  {voice:2,shot:'host2',title:'Mara Vale',line:"Then let me ask you now. Whoever you are, would you stay for supper?"}
].map((c,i)=>({...c,kind:'connection',at:[0,186,300,469,609][i]/24}));

// A two-minute talkback tape on Sutter’s misaligned local modulator.
// It follows the same clock as the main service. The printer feed is live.
window.Talkback237 = [
  [33,"Go to some other station, just for a second. Then come right back here. Watch the bottom of the ticket."],
  [33,"See? I've got one machine in my basement that knows which station you're on. They say it can't work both ways."],
  [237,"Art, that's a recording of the calls coming in. Your little red wire is on the wrong screw."],
  [33,"Well, that makes it worse. It says those stations are calling the person watching television."],
  [2,"Is that the old ticket printer? Mother used to bring the ends of the rolls home for me."],
  [2,"I had a little desk under the kitchen table. I'd read the evening news to my father's knees."],
  [2,"First item, Mr. Vale got his own supper. Second item, he dried every dish. And then I'd wait."],
  [2,"Last item. My mother came home from work. There was never anything to report after that."]
].map(([voice,line],i)=>({kind:'talkback',shot:'printer',title:'Test jack 19 • '+(i<4?'Incoming calls':'Table news'),voice,line}));
