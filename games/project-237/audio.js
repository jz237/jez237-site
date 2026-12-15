/* BELLWETHER / SECOND AUDIO PROGRAM
   All score is original. The local, seekable masters stay outside the Web Audio
   graph so a file:// installation works without a server or CORS exemptions.
   The physical set, tape path, exchange and room are synthesized below. */
(() => {
  "use strict";

  const dir = new URL("assets/sound/", document.currentScript?.src || document.baseURI);
  const songList = Object.freeze([
    ["Neon Ferry", "The Voyagers", 120],
    ["Spare Key", "Mona & the Switches", 112],
    ["The Rain Runs Up", "Ellis North", 84],
    ["Dial Twice", "Half Past", 136],
    ["Borrowed Face", "Grey Parade", 124],
    ["Leave One Light", "June Relay", 96]
  ].map(([title, artist, bpm], i) => Object.freeze({
    title, artist, bpm, start: i * 300, end: (i + 1) * 300
  })));
  const breaks = {2:180, 4:225, 6:255, 7:90, 9:150, 11:210, 13:105,
                  16:270, 20:120, 24:240, 33:165, 237:195};
  const level = {2:.39, 4:.46, 6:.55, 7:.50, 9:.55, 11:.50, 13:.59,
                 16:.94, 20:.32, 24:.31, 33:.37, 237:.54};
  // Re-cue the station libraries at 15-second editorial boundaries from
  // one local programme to the next. A VHS copy follows the same cue sheet.
  const roll = {
    2:[0,5,8,12,15,17], 4:[0,6,11,3,8,16], 6:[0,7,11,3,10,12],
    7:[0,3,6,9,12,16], 9:[0,4,8,11,13,16], 11:[0,5,10,12,15,8],
    13:[0,4,8,12,3,15], 20:[0,3,7,10,14,17],
    24:[0,6,8,12,15,17], 33:[0,3,6,11,14,17], 237:[0,4,6,10,12,14]
  };
  const ads = ["phone", "key", "coffee", "tape", "sign", "reef"];
  const clamp = (n, a=0, b=1) => Math.min(b, Math.max(a, n));
  const mod = (n, d) => ((n % d) + d) % d;
  const track = t => songList[clamp(Math.floor(t / 300), 0, 5)];
  const S = {
    power:true, muted:false, volume:.65, paused:false, tape:false, speaking:false,
    signal:1, ch:2, t:0, shot:"", voice:"", kind:"program", ending:"", endingTime:null
  };
  let started = false, ctx, master, speaker, foley, room, stat, motor, hum, tape,
      air, world, wind, hiss, river, current, prevUpdate = 0, prevScene = "",
      prevT = -1, lastVoice = -1e4, lastShot = "", lastEnding = "", endStart = 0,
      contact = 0;
  const bank = [], buffers = new Map();
  const TAU = 2 * Math.PI, sin = Math.sin, exp = Math.exp;

  // Small reusable CPU-built samples. Each name has its own stable seed.
  function sample(name, seconds, synth, channels = 1, rate = 24000) {
    if (buffers.has(name)) return buffers.get(name);
    const count = Math.ceil(seconds * rate);
    const result = ctx.createBuffer(channels, count, rate);
    for (let c = 0; c < channels; ++c) {
      let seed = 1009 + c * 473;
      for (const ch of name) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
      function white() {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        return seed / 2147483648;
      }
      const fn = synth(white, c, rate), a = result.getChannelData(c);
      for (let i = 0; i < count; ++i) a[i] = fn(i / rate);
    }
    buffers.set(name, result);
    return result;
  }
  function gain(dest, v = 1) {
    const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g;
  }
  function glide(node, v, s = .018) {
    if (!node || Math.abs(node._v - v) < .00008) return;
    node._v = v;
    node.gain.setTargetAtTime(v, ctx.currentTime, s);
  }
  function loop(buf, dest) {
    const g = gain(dest, 0), o = ctx.createBufferSource();
    o.buffer = buf; o.loop = true; o.connect(g); o.start();
    return g;
  }
  function one(buf, vol = 1, speed = 1, dt = 0, dest = foley) {
    if (!ctx || S.muted || S.volume <= 0 || !buf) return;
    const o = ctx.createBufferSource(), g = gain(dest, vol);
    o.buffer = buf; o.playbackRate.value = speed;
    o.connect(g); o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(ctx.currentTime + dt);
  }
  function tone(f, d, vol, dt = 0, dest = speaker, shape = "sine", to = f, attack = .008) {
    if (!ctx || S.muted || S.volume <= 0) return;
    const now = ctx.currentTime + dt, o = ctx.createOscillator(), g = gain(dest, 0);
    o.type = shape; o.frequency.setValueAtTime(f, now);
    if (f !== to) o.frequency.exponentialRampToValueAtTime(to, now + d);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(vol, now + attack);
    g.gain.exponentialRampToValueAtTime(.00001, now + d);
    o.connect(g); o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(now); o.stop(now + d + .01);
  }
  function texture(name, seconds, fast, slow, channels = 1, rate = 24000) {
    return sample(name, seconds, rnd => {
      let x=0, y=0;
      return () => {
        x += fast * (rnd() - x); y += slow * (x - y); return x - y;
      };
    }, channels, rate);
  }
  function initRoom() {
    master = gain(ctx.destination, 0);
    foley = gain(master); speaker = gain(master, 0); world = gain(speaker, 0);
    air = texture("air", 1.67, .74, .075);
    wind = texture("wind", 2.19, .037, .013, 2, 14000);
    hiss = texture("sheen", 1.39, .55, .28, 2);
    river = loop(wind, world);
    stat = loop(air, speaker);
    tape = loop(hiss, speaker);
    // Two independent loop lengths avoid a repeating rhythmic rain pattern.
    room = loop(sample("rain", 4.87, (rnd, c, r) => {
      let x=0, y=0, z=0, a=0, f=0, p=0;
      return t => {
        x += .36 * (rnd() - x); y += .052 * (x - y); z += .004 * (y - z);
        if (rnd() > .9989) { a = .16 + .25 * rnd(); f = 1400 + 520*rnd(); }
        p += TAU*f/r; a *= .9964;
        return .32*x + .85*y + 2*z + a*sin(p) * (.65 + .35*rnd());
      };
    }, 2, 16000), master);
    hum = loop(sample("transformer", 1, () => t => {
      const p = TAU*60*t;
      return .58*sin(p) + .36*sin(2*p+.2) + .14*sin(3*p) +
             .028*sin(6*p + .35*sin(TAU*2*t)) + .009*sin(11*p);
    },1,12000), master);
    motor = loop(sample("capstan", 1, rnd => {
      let x=0;
      return t => {
        x += .13 * (rnd() - x);
        return .26*sin(TAU*97*t + .26*sin(TAU*3*t)) +
            .11*sin(TAU*283*t) + x*(.65 + .25*sin(TAU*11*t));
      };
    },1,12000), master);
  }
  function clack(level = .18, rate = 1, dt = 0) {
    one(sample("clack", .11, rnd => {
      let x = 0;
      return t => {
        x += .57*(rnd()-x);
        const a = TAU*t;
        return (.82*x + .21*sin(1985*a) + .17*sin(1050*a)) * exp(-t*365)
          + (.25*sin(424*a) + .28*sin(184*a) + .15*x) * exp(-t*89)
          + (t > .014 ? (.26*x + .11*sin(954*a))*exp(-360*(t-.014)) : 0);
      };
    }), level, rate, dt);
  }
  function gear(speed, dt = 0, vol = .14, dest = foley, mode = "servo") {
    const spool=mode==="rewind" || mode==="forward", drawer=mode==="carriage";
    one(sample("gear-"+mode, .68, (rnd,c,r) => {
      let p=0, z=0, bass=0, slow=0, teeth=0, tooth=0, skid=0;
      return t => {
        const u=t/.68, a=clamp(u*24)*clamp((1-u)*27);
        const speed = spool ? .57+.43*clamp(u*4.2)*clamp((1-u)*3.6)
          : .83+.17*clamp(u*8.3)*clamp((1-u)*5.6);
        const toothRate = drawer ? 58 : spool ? 113 : 75;
        z += .47*(rnd()-z); bass+=.108*(z-bass); slow+=.024*(bass-slow);
        p += TAU/r * speed*(toothRate*2.18 + 3.6*sin(TAU*8*t)+12*slow);
        teeth += speed*(toothRate+4*rnd())/r;
        if (teeth>=1) { teeth-=1; tooth=.45+.22*rnd(); }
        tooth*=.984;
        if (drawer && rnd()>.9988) skid=.52;
        skid*=.995;
        const friction=(z-bass)*(.18+tooth+skid)+(.88+tooth)*(bass-slow)+.68*slow;
        const body=.052*sin(p)+.021*sin(2.02*p+.2*sin(t*122))+.036*sin(.46*p);
        const spoolNoise=spool ? .036*sin(2.49*p+.5*sin(87*t)) + .083*sin(.34*p) : 0;
        return a*(body+spoolNoise+friction*(.84+.17*sin(p*.109)));
      };
    }), vol, speed, dt, dest);
  }
  function crackle(vol, speed, dt=0, dest=speaker, color=0) {
    one(sample("snow"+color, .49, rnd => {
      let x=0, y=0, z=0;
      const lp=[.72,.54,.77,.61,.68][color], hp=[.10,.067,.146,.091,.072][color];
      return t => {
        x += lp*(rnd()-x); y += hp*(x-y); z += .018*(y-z);
        return (x-y+1.5*z)*clamp(t*550)*clamp((.49-t)*15)
          * (.62 + .26*sin((14+color*2.3)*t+color) + .11*sin(537*t));
      };
    }), vol, speed, dt, dest);
  }
  function bell(f, v, dt, dest = speaker) {
    tone(f, .92, v, dt, dest);
    tone(f*2.008, .5, v*.35, dt, dest);
    tone(f*3.97, .29, v*.23, dt, dest);
  }
  function dial(v, dt = 0, dest = speaker) {
    // Scale degrees 2, 3, 7 in D, the exchange's receive signal.
    bell(329.628,v,dt,dest); bell(369.994,v*.90,dt+.185,dest);
    bell(554.365,v*.78,dt+.413,dest);
  }
  function thunder(vol=.35, rate=1, dest=master) {
    one(sample("thunder", 4.9, rnd => {
      let x=0,y=0,z=0;
      return t => {
        x += .10*(rnd()-x); y += .035*(x-y); z += .009*(y-z);
        const a = exp(-1.6*t) + (t>.32 ? .7*exp(-1.15*(t-.32)) : 0)
          + (t>1.1 ? .6*exp(-1.36*(t-1.1)) : 0);
        return (1.7*y + 2.5*z + x*exp(-5*t))*a*clamp(t*13);
      };
    }, 2), vol, rate, 0, dest);
  }
  function fx(name) {
    if (!ctx || S.muted || S.volume <= 0) return;
    switch (name) {
      case "powerOn":
        clack(.38,.67); clack(.2,.78,.09);
        tone(135,.74,.15,.035,foley,"sine",47);
        tone(2700,.33,.013,.16,foley,"sine",7400);
        crackle(.11,1,.19,foley); break;
      case "powerOff":
        clack(.37,.62); tone(220,.36,.09,.03,foley,"sine",44);
        tone(4180,.23,.011,.06,foley,"sine",985);
        crackle(.05,3,.035,foley); break;
      case "tune": {
        // Contact bounce and lock time vary with each detent.
        const j=(contact++ + Math.abs(S.ch|0))%5, rate=[1.91,1.58,2.24,1.74,2.08][j];
        clack(.18,.97+j*.071);
        crackle(.133,rate,0,speaker,j);
        tone([540,612,392,670,456][j],.29/rate,.024,.012,speaker,"sine",1060+j*37);
        tone(117+j*5,.13,.04,.03); break;
      }
      case "click": clack(.19,1.15); break;
      case "knob": clack(.14,.89); clack(.08,1.23,.039); break;
      case "beep": clack(.12,1.3); tone(1175,.13,.065,.014,foley); break;
      case "record": clack(.29,.61); clack(.21,.8,.069); gear(1.31,.085,.114); clack(.22,.7,.52); break;
      case "play": clack(.28,.74); gear(1.48,.038,.105); clack(.18,.79,.46); break;
      case "stop": clack(.31,.69); gear(1.68,.045,.088); clack(.24,.64,.39); break;
      case "pause": clack(.21,.86); clack(.12,1.1,.055); break;
      case "rewind": case "forward":
        clack(.22,.87);
        gear(name === "rewind" ? 1.12 : .96,.048,.139,foley,name);
        clack(.17,.65,name === "rewind" ? .64 : .73); break;
      case "eject": case "insert": {
        const e = name === "eject";
        clack(.31,.57); gear(e ? .83 : .75,.065,.157,foley,"carriage");
        clack(.15,.74,.33); clack(.19,.58,.62);
        clack(.28,e ? .65 : .54,e ? .83 : .92);
        clack(.17,.88,e ? .89 : .98);
        break;
      }
      case "page":
        one(sample("page", .47, rnd => {
          let x=0,y=0;
          return t => {
            x += .38*(rnd()-x); y += .13*(x-y);
            return (x-y)*sin(Math.PI*t/.47)*(.95+.28*sin(62*t)) +
              (t>.29 ? 1.2*y*exp(-44*(t-.29)) : 0);
          };
        }), .20); break;
      case "printer":
        clack(.15,1.1);clack(.09,.83,.43);
        tone(196,.37,.023,.033,foley,"triangle",234,.025);
        one(sample("video print",.49,rnd=>{
          let low=0;
          return t=>{
            low+=.27*(rnd()-low);
            return low*sin(6.41*t)*(.68+.29*sin(t*156))*(.83+.17*sin(t*38))
          }
        }),.165);break;
      case "pencil":
        one(sample("pencil", .135, rnd => {
          let x=0,y=0;
          return t => {
            x += .69*(rnd()-x); y += .32*(x-y);
            return (x-y)*sin(Math.PI*t/.135)*(.78+.21*sin(126*t));
          };
        }), .083); break;
      case "clue": bell(739.989,.063,0,foley); bell(1108.73,.044,.11,foley); break;
      case "unlock": dial(.10,.02,foley); bell(587.33,.092,.92,foley); break;
      case "shock": crackle(.15,.82); tone(104,.9,.13,0,speaker,"triangle",51); break;
      case "thunder": thunder(); break;
      case "dial": dial(.079); break;
      case "ring": ring(.10); break;
      default: clack(.15,1.14);
    }
  }
  function ring(v, dest = speaker) {
    one(sample("phonebell", 1.19, () => t => {
      const s = t % .102, p = TAU*t;
      return (sin(p*760)+.68*sin(p*1691)+.5*sin(p*2484)) * .41
        * exp(-18*s) * clamp(s*850) * clamp((1.19-t)*7);
    }), v, 1, 0, dest);
  }

  const outdoors = new Set(["town","bridge","tower","alder","street","alley","porch",
    "rain","ferry","heron","moth","starling","dam","woods","nest","ruth","booth","frog"]);
  // Sound on location follows the same absolute clock as the film. In
  // particular, cassette search and a second tuner must find the same noise.
  const kitchen=[
    [7.3,"chair",.41,"[a wooden chair creaks]"],
    [10.35,"latch",.42,"[a switch clicks]"]
  ];
  const cues={
    "2/90":[[.35,"gong",.23,"[trolley bell]"]],
    "2/315":[[1.31,"thanks",.57,"[cameraman] Thank you."]],
    "2/1350":[[2,"button",.29,"[something rolls across the floor]"],...kitchen],
    "2/1740":[[5.78,"gong",.29,"[a trolley bell downstairs]"]],
    "4/390":[[8.79,"splash",.34,"[a splash]"]],
    "4/555":[[6.55,"bank",.32,"[current rippling over stones]"]],
    "4/1200":[[.73,"peeper",.31,"[three short calls from a tree frog]"]],
    "4/1245":[[.39,"cycle",.14,"[a bicycle bell]"],[1.38,"peeper",.25,"[the frog answers]"]],
    "4/1290":[[3.74,"splash",.26,"[a splash among the reeds]"],[11.66,"peeper",.28,"[a call close to the microphone]"]],
    "4/1380":[[.79,"peeper",.26,"[the same three calls]"],[4.1,"frogs",.14],[9.3,"frogs",.2,"[more frogs farther away]"]],
    "4/1455":[[.86,"bank",.28,"[river water and tree frogs]"],[3.5,"frogs",.22],[9.1,"frogs",.17]],
    "4/1635":[[8.7,"wings",.31,"[wings flutter]"]],
    "4/1650":[[3.74,"splash",.2],[6.09,"peeper",.2,"[three notes across the water]"]],
    "6/300":[[9.7,"frost",.19,"[a soft squeak against glass]"]],
    "6/1335":[[1.1,"frost",.18,"[a sleeve rubbing the window]"]],
    "6/1425":[[.54,"fan",.32,"[an uneven mechanical whir]"]],
    "6/1590":[[8.6,"chain",.25,"[a line of relays clicks on]"]],
    "6/1785":[[1.35,"penny",.155,"[a coin rattles]"]],
    "9/360":[[6.54,"bark",.33,"[two low barks]"]],
    "9/1575":[[11.52,"tap",.34,"[a tap on the glass]"],[13.36,"tap",.24,"[a tap answers]"]],
    "11/585":[[1.73,"paper",.29,"[rustling paper]"]],
    "11/615":[[7.18,"latch",.24,"[recorder starts]"],[9.1,"button",.44,"[a small object bounces and rolls]"]],
    "11/645":[[3.75,"latch",.31,"[recorder stops]"]],
    "11/675":[[.38,"spin",.32,"[a small coin spins on the floor]"],[10.83,"penny",.28,"[the rattle quickens]"]],
    "11/780":[[1.65,"fan",.16,"[a motor deep in the house]"]],
    "11/1050":[[.2,"plaster",.57,"[Mara on the other side of the wall]"]],
    "11/1350":kitchen,
    "11/1545":[[3.25,"shears",.39,"[scissors cutting cloth]"],[5.2,"shears",.31]],
    "11/1635":[[6.45,"paper",.31,"[a box lid sliding into place]"]],
    "11/1785":[[6.08,"latch",.23,"[the lamp clicks off]"]],
    "24/315":[[.38,"steps",.2,"[footsteps on the porch]"]],
    "24/480":[[3.66,"steps",.16,"[footsteps coming up the stairs]"]],
    "237/1755":[[8.37,"booth",.25,"[pay phone ringing in the rain]"],[12.03,"booth",.21]]
  };
  const spans={chair:1.86,latch:.39,button:3.14,penny:3.27,gong:2.32,bank:7.74,
    splash:1.54,frogs:3.8,wings:1.24,frost:1.34,fan:4.38,chain:2.3,
    paper:1.65,plaster:7.2,shears:1.39,steps:3.33,booth:1.7,spin:4.48,
    thanks:.55,bark:1.2,tap:.47,peeper:3,cycle:.9};
  function listHere(s){
    if(s.ending||s.insert||s.kind!=="program")return;
    return cues[s.ch+"/"+(Math.floor(s.t/15)*15)];
  }
  function subtitle(a){
    const list=listHere({...a,kind:a.cue.kind});
    if(!list)return "";
    const u=a.t%15;
    const item=list.find(([start,name,,label])=>label&&u>=start&&u<start+Math.min(3.5,Math.max(1.8,spans[name])));
    return item?.[3]||""
  }
  function loadPlaster(){
    if(!window.Through237||!ctx?.decodeAudioData)return;
    const bytes=Uint8Array.from(atob(Through237.echo),ch=>ch.charCodeAt(0));
    ctx.decodeAudioData(bytes.buffer).then(b=>buffers.set("plaster",b)).catch(()=>{});
    if(!Through237.remote)return;
    const other=Uint8Array.from(atob(Through237.remote),ch=>ch.charCodeAt(0));
    ctx.decodeAudioData(other.buffer).then(b=>{
      const r=b.sampleRate,n=Math.round(spans.thanks*r),start=Math.round(3.855*r);
      const take=ctx.createBuffer(1,n,r),line=take.getChannelData(0),source=b.getChannelData(0);
      let air=0;
      for(let i=0;i<n;i++){
        air+=(source[i+start]-air)*(1-exp(-TAU*2780/r));
        line[i]=air*clamp(i/(.014*r))*clamp((n-i)/(.031*r));
      }
      buffers.set("thanks",take);
    }).catch(()=>{});
  }
  function effect(name){
    if(name==="plaster"||name==="thanks")return buffers.get(name);
    const length=spans[name];
    return sample("prop-"+name,length,(rnd,c,r)=>{
      let lo=0,mid=0,high=0,wave=0,knock=0,chatter=0;
      // Glass, porcelain, brass and floorboards have different partials.
      const hit=(t,f,decay,noise=0)=>{
        if(t<0||t>decay*8)return 0;
        const p=TAU*f*t;
        return (.45*sin(p)+.245*sin(2.413*p)+.108*sin(3.93*p))*exp(-t/decay)
          +noise*(high-mid)*exp(-t*184);
      };
      const pulse=(t,w)=>t>=0&&t<w?sin(Math.PI*t/w):0;
      const contacts=[];
      if(name==="button"){
        contacts.push([.018,1,1],[.267,.67,1.19],[.39,.45,.83],[.456,.23,1.13],
          [.49,.15,.91],[.921,.097,1.15],[1.683,.071,.87],[2.19,.2,.73],[2.253,.113,1],[2.292,.108,1.21]);
      }else if(name==="penny"){
        let t=.017;
        while(t<2.44){
          const weight=Math.pow(1-t/2.45,.71);
          contacts.push([t,.071+.83*weight*(.85+.16*rnd()),1+.063*rnd()]);
          t+=(.01+.203*Math.pow(1-t/2.45,1.61))*(1+.151*rnd())
        }
        contacts.push([2.451,.24,1.1],[2.489,.18,1.23],[2.506,.08,1]);
      }
      return t=>{
        high+=.75*(rnd()-high);mid+=.32*(high-mid);lo+=.045*(mid-lo);
        const h=high-mid,m=mid-lo,u=t/length;
        const fade=clamp(t*350)*clamp((length-t)*25);
        let v=0;
        switch(name){
          case "tap":{
            const a=t-.032;
            v=.75*hit(a,342,.023,.66)+.56*hit(a,1021,.038,.38)+.28*hit(a,1620,.055,.17)
              +.13*hit(a-.024,354,.036,.16);
            break
          }
          case "bark":{
            const once=t<.48,a=once?t-.032:t-.553;
            if(a<0||a>.39)break;
            const q=Math.min(1,a/.061);
            const f=(once?211:159)+147*(.1+.9*sin(q*1.57))*exp(-Math.max(a-.061,0)*12)+3*sin(162*a);
            wave+=TAU/r*(f+52*lo);
            const rasp=.67+.21*sin(wave*.47)+lo;
            const mouth=clamp(a*67)*exp(-Math.max(0,a-(once?.074:.104))*(once?22:17));
            let y=.19*sin(wave);
            for(let j=1;j<=10;j++){
              const peak=(freq,width)=>exp(-Math.pow((j*f-freq)/width,2));
              y+=sin(wave*j)*(.42*peak(726-a*1100,312)+.22*peak(1340-a*1350,302)+.081*peak(2700,440));
            }
            v=mouth*(y+.61*m+.82*lo)*rasp+.17*(.32*m+lo)*pulse(a-.013,.192);
            break
          }
          case "spin":{
            const a=t-.016;
            v=.48*hit(a,3810,.029,1.35)+.91*hit(a,264,.021,.6)+.52*hit(a-.138,3060,.014,.92)
              +.37*hit(a-.185,717,.015,.42)+(1-u)*(.54*lo+.13*m+.04*sin(t*19130))*(.56+.38*sin(t*126-7*t*t));
            break
          }
          case "button":case "penny":{
            const metal=name==="penny";
            for(const [at,vol,d]of contacts){
              const a=t-at;if(a<0)break;if(a>.54)continue;
              v+=vol*(.47*hit(a,metal?3106*d:1866*d,metal?.022:.0125,2.05)
                   +.81*hit(a,metal?350:225,.017,.61)+.29*hit(a,931*d,.009,.3)
                   +.14*hit(a-.014,513,.017)+.111*hit(a-.037,605,.031,.31)
                   +(metal?.38*hit(a,4492,.018,.51):.35*hit(a,713*d,.013)));
            }
            v+=.24*lo*sin(112*t+63*t*t)*pulse(t-.53,1.91);
            if(!metal)v+=(lo*.72+m*.14)*(.43+.24*sin(195*t-28*t*t)+.29*sin(t*73))*pulse(t-.27,1.97);
            break
          }
          case "chair":{
            const a=pulse(t-.17,.29)+.85*pulse(t-.35,.57)+.42*pulse(t-.98,.171);
            wave+=TAU/r*(453+102*sin(4*t)+21*sin(58*t)+lo*39);
            if(rnd()>.9977)chatter=.96;
            chatter*=.965;
            v=a*(.15*sin(wave)+.057*sin(2.008*wave)+.029*sin(5.17*wave)+lo+.12*m)*(.43+chatter+.18*sin(211*t+4*sin(69*t)))
               +.43*hit(t-.112,227,.021,.57)+.276*hit(t-.139,197,.014,.27)
               +.6*hit(t-1.185,147,.056,.41)+.39*hit(t-1.279,168,.028,.16);
            break
          }
          case "latch":
            v=.68*hit(t-.014,2145,.005,1.68)+.92*hit(t-.045,503,.011,1.01)+.64*hit(t-.053,204,.016,.68);
            break;
          case "gong":
            v=.78*hit(t,925,.414,.98)+.51*hit(t,938,.351)+.18*hit(t-.072,487,.64);
            break;
          case "splash":
            if(rnd()>.991){knock=.22;wave=rnd()*4;}
            knock*=.971;wave+=TAU/r*(2900-5700*knock);
            v=(1.5*lo+.41*m+.2*h+knock*sin(wave))*clamp(t*26)*exp(-t*2.98)+.28*hit(t-.031,122,.084,.16);
            break;
          case "bank":
            if(rnd()>.99962){knock=.145;wave=rnd()*4;chatter=700+760*rnd()}
            knock*=.995;wave+=TAU/r*(1210+chatter-2090*knock);
            v=(1.45*lo+.26*m+.066*h+knock*sin(wave))*(.71+.11*sin(3.36*t)+.18*sin(6.8*t))*clamp(t*1.4)*clamp((length-t)*1.7);
            break;
          case "cycle":
            v=hit(t-.034,1534,.145,.82)+.63*hit(t-.141,1573,.139,.75)
              +.71*hit(t-.212,1537,.21,.61);
            break;
          case "peeper":{
            const j=t<.86?0:t<1.85?1:2;
            const a=t-[.025,1.074,2.248][j];
            if(a<0||a>.38)break;
            const f=[1580,1641,1508][j]+223*(1-exp(-a*16))+17*sin(29*a);
            wave+=TAU/r*(f+14*lo);
            const sac=clamp(a*31)*exp(-Math.max(0,a-(j===1?.107:.153))*19);
            v=sac*(.22*sin(wave)+.079*sin(wave*2.02)+.03*m)*(.81+.19*sin(208*a));
            break
          }
          case "frogs":
            for(let j=0;j<8;j++){
              const a=t-j*.437;
              v+=(.171*sin(a*TAU*(1225+173*a+(j%2)*431))+.11*sin(a*TAU*(2215-101*a)))*pulse(a,.268)*(.58+.42*sin(161*a));
            }
            break;
          case "wings":
            for(let j=0;j<6;j++)v+=(lo*1.54+m*.49+h*.15)*(1-j*.119)*pulse(t-.179*j,.134);
            break;
          case "frost":
            wave+=TAU/r*(832+312*sin(6.1*t)+lo*205);
            v=(lo*.85+m*.38+h*.074+.102*sin(wave))*pulse(t,.96)*(.77+.23*sin(81*t+sin(t*8)));
            break;
          case "fan":
            wave+=TAU/r*(44+1.9*sin(7*t)+.75*sin(15.66*t));knock+=1/r;
            if(knock>.087+lo*.003){chatter=.44;knock=0}chatter*=.993;
            v=(.13*sin(wave*3)+.073*sin(wave*6)+lo*.76+(h*.3+m)*chatter)*pulse(t,length);
            break;
          case "chain":
            for(let j=0;j<18;j++)v+=hit(t-.107*j,760+j*32,.023,.618)*(.77-j*.029);
            break;
          case "paper":
            v=(.67*lo+.38*m+.18*h)*(.3+Math.abs(sin(t*23)*sin(t*61)*3.2))*pulse(t,1.4)+.19*hit(t-1.33,116,.055,.24);
            break;
          case "shears":
            v=(m*.52+h*.77+.06*sin(10682*t+245*t*t))*pulse(t,.73)*(.74+.24*sin(t*182))+.69*hit(t-.737,1358,.058,.54)+.36*hit(t-.793,396,.045,.3);
            break;
          case "steps":
            for(let j=0;j<5;j++){
              const a=t-j*.632+(j%2)*.037;
              v+=(hit(a,111,.058,.64)+.37*hit(a-.082,173,.036,.46))*(.65+.1*j);
            }
            break;
          case "booth":
            for(let j=0;j<18;j++){
              const a=t-j*.068;
              v+=.29*hit(a,j%2?1182:903,.08,.78)+.23*hit(a,j%2?1423:1313,.118);
            }
            break;
        }
        return Math.tanh(v*1.4)*fade;
      };
    });
  }
  let locationSound=null;
  function syncLocation(s,playing){
    const list=playing&&listHere(s);
    const u=s.t%15,now=ctx.currentTime;
    // Give short transients to the audio clock a few frames early. Otherwise
    // a whole knock can fall between two draws of the picture on a slow set.
    const event=list&&list.find(([start,name])=>u>=start-.105&&u<start+spans[name]);
    const a=event?u-event[0]:0,clip=locationSound;
    if(clip){
      if(clip.event===event&&Math.abs((now-clip.start)-a)<.22)return true;
      clip.bus.gain.cancelScheduledValues(now);
      clip.bus.gain.setTargetAtTime(0,now,.009);
      if(!clip.done)clip.node.stop(now+.05);
      locationSound=null
    }
    if(!event)return false;
    const [,name,vol]=event,buf=effect(name);
    if(!buf||a>=buf.duration-.008)return false;
    const node=ctx.createBufferSource(),bus=gain(world,0);
    node.buffer=buf;
    const next=locationSound={event,bus,node,start:now-a,done:false};
    let output=node;
    if(name==="plaster"){
      // The rim of Alma's glass resonates while wall and distance
      // strip the treble from the Night Desk. Its voice is live at +.2.
      for(const [type,freq,Q]of [["highpass",159,.71],["lowpass",1090,1.1],["lowpass",1220,.85]]){
        const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=Q;
        output.connect(f);output=f;
      }
      const strength=t=>vol*(.026+.974*clamp(1-t/7)**1.48);
      bus.gain.linearRampToValueAtTime(strength(a),now+.028);
      for(let t=a+.125;t<buf.duration;t+=.125)bus.gain.linearRampToValueAtTime(strength(t),now+t-a)
    }else bus.gain.linearRampToValueAtTime(vol,now+.004);
    output.connect(bus);
    node.onended=()=>{next.done=true;node.disconnect();output.disconnect();bus.disconnect()};
    node.start(now+Math.max(0,-a),Math.max(0,a));
    return true
  }
  function scene(s, playing, v) {
    const t = s.t, shot = s.shot || "", ch = +s.ch;
    const storm = .58 + .28*sin(t*.073-.5) + .14*sin(t*.179);
    const slot = Math.floor(t / 15), key = ch + "/" + shot + "/" + slot;
    const moved = prevT >= 0 && t - prevT < .55 && t > prevT;
    glide(world, playing && !s.ending ? v : 0, .045);
    glide(river, outdoors.has(shot) ? .106+.127*storm :
      shot === "cryo" || shot === "cockpit" ? .12 : ch===24 ? .076 : 0, .46);
    if (playing && !s.ending && !interconnect(ch,t) && moved && key !== prevScene &&
        (t % 15 < .45 || shot !== lastShot)) {
        if(shot==="printer"){
          gear(1.08,0,.091,world,"carriage");
          for(let i=0;i<15;i++)crackle(.046,3+i%3,.32+.054*i,world);
        }
        else if (shot === "ruth" || (String(s.voice)==="237" && ch!==237)) dial(.065,.04,world);
      else if (shot === "receiver" || shot === "booth") ring(.054,world);
      else if (shot === "doorbell") {
        bell(660,.061,.06,world); bell(523.25,.047,.41,world);
      } else if (shot === "ferry" || (shot === "bridge" && slot % 3===0)) {
        tone(146.8, 2.5, .074,.05,world,"triangle",145,.31);
        tone(220, 2.8, .039,.05,world,"triangle",218,.29);
      } else if (shot === "radar" || shot === "console" || shot === "patch") {
        bell(880,.028,.05,world); bell(1320,.018,.4,world);
      } else if (shot === "exchange" || shot === "dial") {
        gear(1.94,.01,.08,world);
        tone(350,.9,.021,.08,world); tone(440,.9,.021,.08,world);
      } else if (shot === "heron" || shot === "woods" || shot === "nest" || shot === "starling") {
        const r = (slot%4+8)*.1;
        for (let j=0;j<4;j++) {
          tone((1490+400*(j%2))*r,.2,.019,.12*j,world,"sine",(2400-800*(j%2))*r);
        }
      } else if ((shot === "frog"&&!listHere(s)) || shot === "dam") {
        for (let j=0;j<4;j++) tone(199,.18,.032,.26*j,world,"triangle",103,.035);
      } else if (shot === "chalk" || shot === "workshop") {
        const scratch = texture("chalk", .095, .52,.36);
        for (let j=0;j<3;j++) one(scratch,.05,1.11-.15*j,.16*j,world);
      } else if (ch===24) crackle(.042,3,0,world);
      else if (ch===237 && slot%3===0) dial(.048,.025,world);
    }
    // A low roll over the roof belongs to the room, not a particular program.
    if (playing && moved && !s.tape && !s.ending &&
        (window.Rain237?.times||[37,218,411,584,736,864,1011,1100,1220,1348,1404,1470,1614,1733]).some(
          x => prevT < x && t >= x)) thunder(.146+.086*t/1800,.8+.21*storm);
    prevScene=key; prevT=t; lastShot=shot;
  }

  function interconnect(ch,t) {
    // A single patch cord feeds several channels. The same audio continues
    // under the cut, even when the viewer follows the line to another crew.
    if (t>=930 && t<960 && (ch===2 || ch===11 || ch===237))
      return ["link-call",t-930,.49];
    if (t>=1095 && t<1110 && (ch===7 || ch===11))
      return ["link-table",t-1095,.48];
    if (t>=1215 && t<1230 && (ch===2 || ch===11 || ch===24))
      return ["link-room",t-1215,.38];
    if (t>=1785 && t<1800 && ch===237) return ["link-switch",t-1785,.51];
    return null;
  }
  function selection(s, now) {
    if(s.kind==="connection")return ["link-call",Math.min(s.t,29.97),.226];
    if (s.ending) {
      if (s.ending !== lastEnding) endStart = now;
      const name = ["home","silence","loop"].includes(s.ending) ? s.ending : "loop";
      return ["end-"+name, Math.max(0, s.endingTime ?? (now-endStart)/1000), .78];
    }
    const t = clamp(s.t,0,1799.999), ch = +s.ch, b = breaks[ch], u = t % 300;
    if (b == null || s.kind === "static") return null;
    if (s.kind === "talkback") return ["link-call",t%30,.24];
    const slot = Math.floor(t/300);
    const linked=interconnect(ch,t);
    if (linked) return linked;
    if (s.kind === "id" || (s.kind == null && u >= b+20 && u < b+30)) {
      return ["id-"+ch,clamp(u-b-20,0,9.999),.68];
    }
    if (s.kind === "ad" || (s.kind == null && u >= b && u < b+20)) {
      const product = s.product || s.shot;
      const key = [20,24,237].includes(ch) ? ch : ads.includes(product) ?
        product : ads[(slot+ch)%ads.length];
      return ["ad-"+key,clamp(u-b,0,19.999),.65];
    }
    if (ch === 16) return ["volt-"+(slot+1), Math.min(u,269.98), level[16]];
    const mt = u >= b+30 ? u-30 : u;
    return ["ch-"+ch,mod(mt+roll[ch][slot]*15,270),level[ch]];
  }
  // Only two decks, with a fast crossfade for channel changes, even on a
  // spinning disk. Avoid fetching all audio, decoding whole songs or leaking
  // media players while channel surfing.
  function makeDeck() {
    const a = new Audio();
    a.preload = "auto"; a.volume = 0;
    return {a, key:null, target:0, pending:false, lastSeek:-1e4, failed:false, token:0};
  }
  function load(deck, key) {
    const a=deck.a;
    a.pause(); a.volume=0;
    deck.key=key; deck.token++; deck.failed=false; deck.pending=false; deck.lastSeek=-1e4;
    a.src = new URL(key+".mp3",dir).href;
    a.load();
  }
  function spin(d, pos, now) {
    const a=d.a;
    if (d.failed || a.error) return;
    if (Number.isFinite(a.duration) && a.duration > 0 && pos >= a.duration) {
      if (!a.paused) a.pause();
      return;
    }
    if (d.lastSeek < 0 || (!a.seeking && now-d.lastSeek > 260 && Math.abs(a.currentTime-pos) > .16)) {
      try { a.currentTime=pos; d.lastSeek=now; } catch (_) {}
    }
    if (!a.paused || d.pending) return;
    d.pending=true;
    const tok=d.token;
    const p=a.play();
    Promise.resolve(p).catch(e => {
      if (tok===d.token && e.name !== "AbortError") d.failed=true;
    }).finally(() => { if (tok===d.token) d.pending=false; });
  }
  function mix(s, sounding, now, v) {
    const dt = clamp((now-prevUpdate)/1000,.0005,.1);
    const cue = sounding ? selection(s,now) : null;
    lastEnding=s.ending;
    if (s.speaking || locationSound) lastVoice=now;
    if (cue) {
      const [key, pos, level] = cue;
      if (!current || current.key!==key) {
        current = bank.find(d=>d.key===key) || bank.find(d=>d!==current);
        if (current.key!==key) load(current,key);
      }
      const duck = now - lastVoice < 180;
      const under = s.kind === "id" || s.kind === "ad" ? .208 :
          +s.ch === 16 ? .221 : Math.min(.17,level*.54);
      current.target = (duck ? under : level) * v * (s.tape ? .88 : 1);
      // The schoolroom score has a glassy mallet sound of its own. Let it
      // fall away as Mr. Kit asks the viewer to listen through the pane.
      if(key==='ch-9'&&!s.ending&&!s.insert&&s.t>1584.4&&s.t<1590){
        const gap=clamp((s.t-1584.4)/1.35)*clamp((1590-s.t)/.78);
        current.target*=1-.974*gap;
      }
      spin(current,pos,now);
    }
    for (const d of bank) {
      const a=d.a, active = cue && d===current;
      const target = active ? clamp(d.target*clamp(s.volume)) : 0;
      if (s.muted || s.volume<=0 || !s.power || s.paused) a.volume=0;
      else {
        const tc = !active ? .016 : a.volume > target ? .026 : a.volume < .025 ? .022 :
          now-d.lastSeek < 180 ? .051 : .31;
        if (Math.abs(a.volume-target) > .0005)
          a.volume = clamp(a.volume + (target-a.volume)*(1-exp(-dt/tc)));
        else if (a.volume !== target) a.volume = target;
      }
      if (!active && a.volume < .0008 && !a.paused) { a.volume=0; a.pause(); }
    }
    prevUpdate=now;
  }
  function update(next={}) {
    Object.assign(S,next);
    if (!started) return;
    const s=S, now=performance.now(), vol=clamp(s.volume);
    const locked=s.kind === "static" ? 0 : clamp(s.signal ?? 1);
    const active = !!s.power && !s.paused, playing = active && !s.muted && vol>0;
    const v=locked**1.28;
    if (ctx) {
      glide(master,s.muted || document.hidden ? 0 : vol,.012);
      glide(speaker,active?1:0,.014);
      glide(hum,s.power ? .021 : 0,.1);
      glide(room,(s.paused ? .018 : .046) + .008*sin(s.t*.092),.48);
      glide(tape,s.tape ? .039:.003,.028);
      glide(motor,s.tape && active ? .031 : 0,.065);
      glide(stat,.0017 + .116*(1-locked)**1.05,.022);
      syncLocation(s,playing&&v>.003);
      scene(s,playing,v);
    }
    mix(s,playing && v>.003,now,v);
  }
  function start() {
    if (!started) {
      started=true;
      bank.push(makeDeck(),makeDeck());
      try {
        const AudioAPI = window.AudioContext || window.webkitAudioContext;
        if (AudioAPI) { ctx = new AudioAPI({latencyHint:"interactive"}); initRoom();loadPlaster(); }
      } catch (_) { ctx=null; }
    }
    if (ctx && ctx.state==="suspended") ctx.resume().catch(()=>{});
    for (const d of bank) if (!d.a.error) d.failed=false;
    update();
  }
  window.Sound237 = {start, update, fx, track, songList, subtitle};
})();
