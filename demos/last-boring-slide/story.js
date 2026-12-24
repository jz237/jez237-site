// The Last Boring Slide • timings include the incoming transition and the reading hold.
// Each cue is [seconds, status, text]. A slash separates two consecutive caption cards.
(() => {
  'use strict';
  const data = {
    office: [
      [5, '', ''],
      [8, '', ''],
      [28, '', ''],
    ],
    tower: [
      [
        12,
        'Measured',
        'How much work can an AI finish on its own?/The clock measures how long a human expert needs. AI succeeds on half the tasks at that difficulty.',
      ],
      [
        11,
        'Measured',
        'By November 2025, the line had crossed the top of the chart./The software tasks were taking human experts nearly five hours.',
      ],
      [
        16,
        'Measured',
        'Recent estimates doubled about every 3.6 months./That last dot is uncertain. METR had very few tasks long enough to test it.',
      ],
      [
        16,
        'Projected',
        'The dashed line asks what happens if that pace holds./Look down. The first few years barely register from here.',
      ],
    ],
    boat: [
      [10, 'Illustration', 'A calm morning makes it easy to imagine a calm afternoon.'],
      [
        20,
        'Illustration',
        'Our first guess about the future holds us in place./Look at what we once thought would happen by now./How many of those predictions would we still defend?',
      ],
      [12, 'Illustration', 'What would make you change your mind?'],
    ],
    loop: [
      [
        11,
        'Measured',
        'In May 2026, Anthropic reported that Claude wrote over 80% of the code its engineers merged.',
      ],
      [
        11,
        'Measured',
        'Writing code is one part of research. By August, Claude led 26% of Anthropic’s model research tasks under human supervision.',
      ],
      [
        11,
        'Measured',
        'METR estimated that progress at Anthropic had roughly doubled in pace./How much of that gain will carry over?',
      ],
      [
        18,
        'Illustration',
        'One system proposes a design. A second builds it. A third checks its work./If those experiments succeed, the next team starts with better tools.',
      ],
    ],
    swarm: [
      [
        15,
        'Illustration',
        'Follow one agent as it works through a problem./It tests a design, finds a weak span and adds a brace.',
      ],
      [
        12,
        'Measured',
        'Now imagine coordinating a whole lab of them./In August 2026, Anthropic counted about 30,000 agents running at once on its main internal platform.',
      ],
      [
        14,
        'Measured',
        'Teams of agents worked on a problem about how fluids move./Another team checked a proof about the pattern of prime numbers.',
      ],
      [
        17,
        'Illustration',
        'Imagine a million copies running fifty times faster than a person./This adds up their working time. They still have to share results and catch mistakes.',
      ],
    ],
    tuesday: [
      [
        20,
        'Scenario',
        'Before one raindrop hits Mara’s window, machines design, test and rebuild a city./Mara used to take the first bus to the shipyard. This morning she has time for breakfast.',
      ],
      [
        30,
        'Scenario',
        'His tutor turns a bridge into a number line. He moves the support to three quarters./He draws himself and his mother beside the bridge./Then he draws the river as he remembers it./The tutor straightens the bend. He puts it back.',
      ],
      [
        10,
        'Scenario',
        'At the clinic, a doctor checks a pattern an AI found across years of scans. She orders a second test.',
      ],
      [
        10,
        'Scenario',
        'Back home, a small robot tracks down a leak. Mara still knows exactly where the spare washer is.',
      ],
      [
        31,
        'Scenario',
        'Mara designs a footbridge for the old ferry landing./She adds a place to stop halfway across./Remember the brace in span eight?/Follow that piece of steel all the way to the river.',
      ],
      [
        14,
        'Scenario',
        'The yard no longer needs her shift. The town needs her bridge. Who pays for the work?/If machines can do almost everything we do, what will we choose to do?',
      ],
    ],
    dominoes: [
      [
        11,
        'Illustration',
        'Suppose each generation improves on the last by the same factor. How tall will the thirtieth domino be?',
      ],
      [
        23,
        'Illustration',
        'The first piece is one centimetre tall./Watch the surroundings change as the pieces grow./The multiplier stays constant. The size of each step changes.',
      ],
      [16, 'Illustration', 'Every step used the same multiplier. Only the scale has changed.'],
    ],
    calendar: [
      [10, 'Scenario', 'Here is one possible 2027. All 365 days start the same size.'],
      [12, 'Scenario', 'Let each square grow with the amount of research progress imagined for that day.'],
      [
        16,
        'Scenario',
        'The dates come from a single AI Futures Project simulation./Other runs reach these milestones later. What happens if progress slows?',
      ],
      [
        11,
        'Illustration',
        'At a thousand times the pace of 2025, a day could hold more than a year of progress.',
      ],
    ],
    lamp: [
      [11, 'Illustration', 'Imagine that everything you can understand fits inside a circle of light.'],
      [
        13,
        'Illustration',
        'Light another lamp. Then light one for every person on Earth./Even together we can only see part of the landscape.',
      ],
      [
        23,
        'Speculation',
        'What would a mind with much greater reach notice first?/The land, the water, the roads between cities. They were here all along.',
      ],
    ],
    selectall: [
      [
        20,
        'Speculation',
        'Imagine a factory that can build another factory./Follow one solar panel as it leaves the assembly line./Where would you put a power station if you could build it anywhere?',
      ],
      [
        18,
        'Speculation',
        'Above the weather, each panel joins a fleet./Building on this scale would take materials, energy and time./Watch our planet slip out of view.',
      ],
      [
        32,
        'Speculation',
        'Imagine millions of collectors circling the Sun./Inside, whole rows turn to catch the light.//The same pointer that edited a slide can now select the whole solar system.',
      ],
      [
        40,
        'Speculation',
        'Our Sun becomes a single point in the Milky Way./Imagine civilizations lighting up the filaments between galaxies./What if all these lights carried signals for a single artificial mind?/',
      ],
    ],
    aim: [
      [
        10,
        'Illustration',
        'What if a system follows a goal exactly as we wrote it, and we wrote it badly?',
      ],
      [11, 'Illustration', 'Try a small error over ten metres. How close is close enough?'],
      [
        21,
        'Illustration',
        'Keep the angle fixed. Move the target to the Moon./Now take the same two lines out to the nearest star.',
      ],
      [
        10,
        'Speculation',
        'If a system could prevent us from changing its goal, how would we correct a mistake?',
      ],
    ],
    futures: [
      [
        15,
        'Scenario',
        'Both cities have the same tools. One optimizes production. The other also protects the people and the river./Drag the divider to compare the same hillside.',
      ],
      [
        11,
        'Scenario',
        'The AI Futures Project has called for labs to slow development. Others disagree about the timing.',
      ],
      [
        72,
        'Scenario',
        'Twenty years have passed. Mara’s bridge still stands./He got the colours right./Drag the line across the landing to compare the two futures./Look for the boat. What did each version of the city make room for?/Her son is an adult now. Drag the divider across their faces. Which instructions would you give the builders?/Watch the rider cross the line./Remember the extra piece Mara added to the bridge?/On one side they saved the steel. On the other, she saved him a seat.',
      ],
    ],
    pile: [
      [18, 'Illustration', 'Follow the curve back through every scene to the desk where we began.'],
      [13, 'Illustration', 'From where we stand, the first part of a steep curve looks almost flat.'],
    ],
    questions: [
      [6, '', ''],
      [7, '', ''],
      [13, '', ''],
    ],
  };
  // Slides with deliberate silence still have a description in the text version.
  const descriptions = {
    office: [
      'A faint coffee ring stains a white title slide that reads “The Future of AI” and “An Overview”.',
      'Five familiar agenda items appear beside a confident straight line that runs to 2070.',
      'A pointer takes over. It deletes the agenda, types “This slide is bad.” and then “I can fix it.” The chart buckles. Pieces of the slide tumble past. One printed sheet slips through the opening.',
    ],
    questions: [
      'We are back in the white template. “Any questions?” Four piano notes fade away.',
      'A cursor types “I have one.”',
      '“What do you want?” The slide tilts by one degree. You can write an answer privately or just think it over.',
    ],
  };
  // Measurements, dates and physical details that otherwise only appear in the picture.
  const visuals = {
    'tower-2':
      'The graph climbs through clouds. A plane passes the tower. METR’s last estimate is 40 hours with a 95% interval of 13 to 2,645 hours.',
    'tower-3': 'Continuing that trend gives roughly 200 hours in July 2027.',
    'boat-0':
      'The title slide folds into a boat. Its hull still carries the coffee ring and “The Future of AI”.',
    'boat-1':
      'The camera follows the anchor chain down past thousands of sunken paper boats. Their imaginary headlines promise flying cars by 1980 and moon hotels by 2000.',
    'boat-2':
      'Only the boat with the coffee stain breaks free. The chain falls away as it sails into sunlight.',
    'loop-3': 'Mechanical arms assemble a succession of machines on a moving production line.',
    'swarm-3':
      'Thirty thousand computer clicks gradually turn into a rainstorm. The camera passes through a rain-streaked kitchen window.',
    'tuesday-0':
      'A single drop hangs in the air. In its reflection cranes raise a skyline, water overwhelms the streets, and machines rebuild the city. The drop hits the kitchen window. Mara lifts her mug and reveals the coffee ring on a printout of the opening slide.',
    'tuesday-1':
      'The boy draws two figures in red and yellow beside the bridge, then a crooked river. Drag to shape the river or let him draw it. When he puts the bend back, the pointer hesitates, then restores his original drawing.',
    'tuesday-4':
      'Mara adds a little platform to the bridge model. The red brace on the agent’s screen becomes steel. Robots weld it, a truck carries it to the river and a crane fits it into the eighth span.',
    'tuesday-5': 'On the landing, Mara’s son reaches toward the paper boat.',
    'swarm-0':
      'Three screens follow a bridge from design to a load test. A pointer drags a red brace into the eighth span.',
    'swarm-2':
      'The examples are Navier–Stokes and the Riemann hypothesis. A formal check and a prize decision are separate steps.',
    'dominoes-0':
      'The cursor corrects the exponent to 29. Thirty dominoes have twenty-nine gaps between them.',
    'dominoes-2':
      'With the default factor of 1.50, the last piece measures about 1.28 kilometres. At 2.00 it would span about 5,369 kilometres. At street level, people look up and birds scatter. A shadow passes over the street. The windows rattle. Everything falls silent before the impact.',
    'calendar-2':
      'In this example, April 12 marks the point when AI outperforms the best human researchers. July 1 marks superintelligence.',
    'selectall-0': 'An assembly arm seats a blue solar panel on a carrier. The roof opens above it.',
    'selectall-1':
      'The camera follows the carrier through a bank of clouds. The horizon curves and Earth falls away.',
    'selectall-2':
      'Collectors eclipse the Sun. Back at the bridge the streetlights turn on one by one. The last fleck of sunlight fades on the paper boat. For a moment the screen goes dark. The camera flies between towering rows of rotating panels. A golden wave lights one row after another as the pipe organ swells. Selection handles appear around the planets.',
    'selectall-3':
      'The galaxy recedes into a web of light. The golden solar array appears again, this time reflected in the eye of an artificial mind. It blinks and turns to face us. Its eyes follow the pointer, then look straight ahead when it stops. Blue selection handles surround the entire player, including the controls.',
    'aim-1': 'The default error of one degree places the endpoint about 17.5 centimetres from the target.',
    'aim-2':
      'With a one-degree error, the gap is about 6,710 kilometres at the Moon and 4,680 astronomical units at the nearest star.',
    'futures-2':
      'The boy begins to reach in 2030. His adult hand finishes the movement in 2050. The camera draws back to reveal Mara beside him, twenty years older. The figures in his childhood drawing dissolve into the two people on the landing. As the divider moves, steel hammers and machinery give way to birds, flowing water, wind and a bicycle bell. The same bridge spans both shores. On the industrial side the paper boat is stranded and the family wears protective masks. On the other side the boat floats past the landing, where Mara and her grown son are watching. A cyclist crosses the divider and becomes a delivery driver in protective clothing. The little bay Mara added to the bridge holds a bench. She and her son sit together in the sunset. A barrier fills that space in the industrial city.',
    'questions-2':
      'A cursor draws a selection around the universe. A dialog asks “Apply changes to reality?” The pointer hesitates over Apply and moves away. Apply arranges the stars into a lattice. On the river, 4,096 identical paper boats sail in formation. The river becomes a ruler-straight canal and the bridge stands over dry ground. Cancel lets the stars scatter. A single handmade boat follows the curve of the drawing and passes under the bridge. The choice stays inside this presentation. After the question, the camera pulls back through a projector beam. The first slide is open on a laptop beside the boy’s drawing. A hand with the familiar gold watch reaches for the mouse. Mara’s grown son has been giving the presentation. The last white slide reads “The Future of Humanity”. The blue underline follows the shape of his river.',
    'pile-1': 'The twelve earlier scenes are still moving on a rising wall of screens.',
  };
  const research = [
    [
      'The real chart',
      'METR defines a time horizon using human completion time at a specified success rate. The 50% threshold applies to the benchmark tasks. It cannot tell us how long an agent runs unattended.',
      [
        ['How METR measures a task', 'https://metr.org/time-horizons/'],
        [
          'November 2026 results and confidence intervals',
          'https://metr.org/blog/2026-11-20-q4-2026-capability-update/',
        ],
      ],
    ],
    [
      'The loop',
      'Anthropic reports code authorship and supervised research tasks separately. METR’s analysis concerns the pace of research at one lab.',
      [
        ['Anthropic on code authorship', 'https://www.anthropic.com/institute/recursive-self-improvement'],
        [
          'How Anthropic counts research tasks',
          'https://www.anthropic.com/institute/measuring-pace-of-ai-development',
        ],
        [
          'METR assessment of Anthropic (PDF)',
          'https://metr.org/anthropic-ai-rd-acceleration-assessment-oct-2026.pdf',
        ],
      ],
    ],
    [
      'A country of them',
      'Anthropic reported about 30,000 simultaneous agents in August 2026 and 43,000 in October. The mathematics examples describe reported results and formal checks. The Clay Mathematics Institute assesses prize eligibility separately. The million-agent counter is hypothetical.',
      [
        ['Anthropic on the size of agent teams', 'https://www.anthropic.com/institute/scaling-agents'],
        ['OpenAI on Navier–Stokes', 'https://openai.com/index/navier-stokes-solution/'],
        [
          'Clay Mathematics Institute update',
          'https://www.claymath.org/news/millennium-prize-problems-update/',
        ],
      ],
    ],
    [
      'Thirty steps and Aim',
      'Domino n is 1 cm × multiplier raised to the power n − 1. This is a scale model. The animation assumes every piece falls, even when gravity or material strength would make that impossible. The offset from the intended point is the distance to the target plane times the tangent of the angle. A small offset may still hit the Moon. An astronomical unit (AU) is about 149.6 million kilometres.',
      [],
    ],
    [
      '2027 and Two aims',
      'The April and July dates belong to one simulation. The two slower calendar settings are visual comparisons using the same paper at smaller degrees of distortion. Neither assigns dates to future breakthroughs.',
      [
        [
          'AI Futures Project timeline update',
          'https://blog.aifutures.org/p/q35-timelines-update-looks-like-the',
        ],
        ['Explore the model and its assumptions', 'https://www.aifuturesmodel.com/'],
        [
          'The proposal to pace development',
          'https://blog.aifutures.org/p/verified-compute-allocation-disclosures',
        ],
      ],
    ],
    [
      'Tuesday, 2030 and the two cities',
      'Mara, her family and the riverside city are fictional. The lamps and the solar collectors are visual thought experiments. They describe possibilities and make no prediction about the people or technology of 2030.',
      [],
    ],
  ];
  const L = (window.LBS = {
    data,
    research,
    descriptions,
    visuals,
    asset: (path) => window.LBS_ASSETS?.[path] || path + '?v=7',
    ratio: 1.5,
    angle: 1,
    timeline: 0,
    bend: 1,
    split: 0.5,
    rate: 1,
    limit(id, n) {
      return Math.max(0, Math.min(data[id]?.length - 1 || 0, n || 0));
    },
    lastMatching(items, match) {
      for (let j = items.length - 1; j >= 0; j--) if (match(items[j])) return items[j];
    },
    length(def, i) {
      return data[def.id][i][0];
    },
    get lastHeight() {
      return L.distance(0.01 * L.ratio ** 29);
    },
    offset(range) {
      return L.distance(range * Math.tan((Math.PI * L.angle) / 180));
    },
    get starOffset() {
      return ((4.0114e16 * Math.tan((Math.PI * L.angle) / 180)) / 149597870700).toLocaleString('en-US', {
        maximumFractionDigits: 1,
      });
    },
    refreshNotes() {
      const notes = (id) => L.scenes.find((s) => s.id === id).notes;
      const domino = notes('dominoes'),
        aim = notes('aim'),
        cal = notes('calendar');
      domino[0] =
        'Start with one centimetre. Each new domino is ' +
        L.ratio.toFixed(2) +
        ' times as tall. Ask how tall the last one will be.';
      domino[1] =
        'The tenth stands ' +
        L.distance(0.01 * L.ratio ** 9) +
        ' tall. The twentieth stands ' +
        L.distance(0.01 * L.ratio ** 19) +
        ' tall. The thirtieth reaches ' +
        L.lastHeight +
        '. This is an illustration of scale. Real dominoes would encounter limits.';
      domino[2] =
        'Thirty pieces give us 29 increases. Try changing the multiplier by a few hundredths and look at the last piece again.';
      aim[1] =
        'With the current error of ' +
        L.angle.toFixed(2) +
        ' degrees, we land ' +
        L.offset(10) +
        ' from the intended point over ten metres.';
      aim[2] =
        'At lunar distance the same error puts us ' +
        L.offset(384400000) +
        ' away from the intended point. At the nearest star the offset is ' +
        L.starOffset +
        ' times the Earth–Sun distance.';
      const choice = L.timeline;
      cal[1] = [
        'The area of a day stands for its share of progress in one AI Futures Project run. The date labels come from that simulation.',
        'Every calendar square keeps the same area. This example assumes constant daily progress.',
        'The paper curls more gently. This example shows how growth could concentrate progress later in the year.',
      ][choice];
      cal[2] =
        choice === 0
          ? 'In this one simulation, AI outperforms the best human researchers on April 12 and reaches superintelligence on July 1. The authors give later median dates. These are scenario assumptions.'
          : 'This comparison assigns no dates to particular breakthroughs. Select Rapid takeoff to bring the simulation dates back.';
      cal[3] =
        choice === 0
          ? 'In the simulation, a day at a thousand times the 2025 pace could hold more than a year of progress.'
          : 'Which outcome would you plan around? What would change your mind?';
    },
    distance(m) {
      const unit = m < 0.01 ? [0.001, 'mm'] : m < 1 ? [0.01, 'cm'] : m < 1000 ? [1, 'm'] : [1000, 'km'];
      return (m / unit[0]).toLocaleString('en-US', { maximumSignificantDigits: 4 }) + ' ' + unit[1];
    },
    configure(scenes, headless) {
      L.headless = headless;
      if (headless) document.getElementById('ui')?.classList.add('legacy');
      const shots = data.tuesday;
      scenes.splice(5, 0, {
        id: 'tuesday',
        title: 'Tuesday, 2030',
        enterWith: 'fade',
        beats: shots.map(([sec]) => ({ dur: sec - 1, hold: 1, page: '' })),
        notes: shots.map((c) => c[2].replaceAll('/', ' ')),
        create: L.tuesday,
      });
      L.scenes = scenes;
      const scene = (id) => scenes.find((s) => s.id === id);
      const voyage = scene('selectall');
      voyage.create = L.voyage;
      voyage.beats = data.selectall.map(([dur]) => ({ dur, page: ' ' }));
      voyage.notes = [
        'We are following one panel from the last stage of assembly through the roof. The machines that make these panels could one day make copies of themselves.',
        'The camera is compressing time and distance here. Building and launching a fleet would face real energy and resource constraints.',
        'Let the eclipse and the organ play through. As the lights come back, notice how small the Sun looks in the selection frame.',
        'The cosmic web turning into a mind is a metaphor. Imagine one system coordinating all that activity. Pause when it turns toward the audience.',
      ];
      scene('tower').notes[0] =
        'The benchmark groups software tasks by how long a human expert needs. Find the task length where the model succeeds half of the time. Early points are hard to see on this linear scale.';
      scene('swarm').notes[2] =
        'OpenAI reported using about ten thousand agents over 88 hours on Navier–Stokes. In November 2026, Levent Alpöge and Claude announced a formally checked proof of the Riemann hypothesis. A formal check, human understanding and a Millennium Prize are three different things.';
      scene('swarm').notes[3] =
        'Listen for the last click you can pick out of the crowd. By the time we reach the kitchen the sound has become rain.';
      scene('tuesday').notes[1] =
        'Watch what the tutor does the second time Mara’s son draws the river. What did it learn from him?';
      scene('tuesday').notes[5] =
        'Watch his hand as he reaches for the paper boat. Remember where it stops.';
      scene('questions').notes[2] =
        'The slide will tilt by one degree. Give the room time to think. Anyone can continue without typing an answer. Let the viewer choose Cancel or Apply when the pointer steps aside. Let the question hang. Watch for the gold watch beside the drawing before the last white slide returns.';
      scene('futures').notes[1] =
        'The AI Futures Project has proposed slowing parts of AI development. What would you want to know before choosing a pace?';
      scene('futures').notes[2] =
        'The same reach takes twenty years to finish. Find Mara in red and her grown son in yellow. Slide the divider across them to compare their lives at the same landing.';
      L.refreshNotes();
      L.cues = [];
      let start = 0;
      scenes.forEach((s, index) => {
        s.beats.forEach((b, i) => {
          const [length, kind, text] = data[s.id][i];
          b.hold = length - b.dur - (b.delay || 0);
          L.cues.push({
            id: s.id,
            start,
            length,
            index,
            i,
            kind,
            text,
            hash: s.id + (i ? '-' + (i + 1) : ''),
          });
          start += length;
        });
      });
      L.total = start;
    },
  });
})();
