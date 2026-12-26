// The Last Boring Slide • timings include the incoming transition and the reading hold.
// Each cue is [seconds, status, text]. A slash separates two consecutive caption cards.
(() => {
  'use strict';
  const data = {
    office: [
      [4, '', ''],
      [5, '', ''],
      [26, '', ''],
    ],
    tower: [
      [
        10,
        'Measured',
        'How long would this task take a human expert?/METR finds the task length where an AI succeeds half the time.',
      ],
      [
        9,
        'Measured',
        'In 2023, GPT-4 reached four minutes./By late 2025, one model was close to five hours.',
      ],
      [
        14,
        'Measured',
        'On a broader test, METR put GPT-6 Astra at about 40 hours./With so few long tasks to test, the estimate is highly uncertain.',
      ],
      [
        14,
        'What if',
        'Suppose the next jump were fivefold./That last stretch is a line we drew. How much would you bet on it?',
      ],
    ],
    boat: [
      [8, 'Illustration', 'The first number we hear can stick.'],
      [
        20,
        'Illustration',
        'These boats carry imaginary forecasts./A date can make almost anything sound certain./',
      ],
      [8, 'Illustration', 'What would make you let go of yours?'],
    ],
    loop: [
      [9, 'Reported', 'In May 2026, Claude wrote over 80% of the code Anthropic merged.'],
      [
        10,
        'Reported',
        'By August, Claude led 26% of the lab’s model research tasks./People still supervised the work.',
      ],
      [8, 'Estimate', 'At this one lab, progress nearly doubled in pace. How much of that came from AI?'],
      [
        17,
        'Illustration',
        'One machine draws up a design. Another builds it. A third tests it./This only speeds things up if the next design learns from the test.',
      ],
    ],
    swarm: [
      [
        14,
        'Illustration',
        'Watch the eighth span./A load test exposes a weak spot. An AI agent adds the red brace.',
      ],
      [
        10,
        'Reported',
        'That was one agent./Anthropic counted thousands running at once on a single platform.',
      ],
      [
        10,
        'Observed',
        'A team of agents tried to solve a puzzle./They needed permission for each second of computing time.',
      ],
      [
        17,
        'What if',
        'Now imagine a million agents, each working at fifty times human speed./The counter adds up their hours. It can’t tell us how much they get done.',
      ],
    ],
    tuesday: [
      [
        20,
        'Scenario',
        'In the time it takes a drop to fall, a city rises, floods and rises again./Mara used to catch the first bus to the shipyard. Today it leaves without her.',
      ],
      [
        30,
        'Scenario',
        'Mara’s son is learning fractions. He moves a support to the three-quarter mark./He’s in yellow. Mum is in red./He draws the river from memory./His tutor straightens it. He puts the bend back./This time the tutor leaves it alone.',
      ],
      [
        31,
        'Scenario',
        'Mara is designing a footbridge for the old ferry landing./She adds a place to stop halfway across./There’s the red brace from the load test./Mara used to weld joints like these by hand./Today the crane is lifting her design.',
      ],
      [
        14,
        'Scenario',
        'The town needs her bridge. The yard no longer needs her shift./Who gets to decide what stays in the plans?',
      ],
    ],
    dominoes: [
      [
        9,
        'Illustration',
        'What if each machine could build a bigger one?/Start with a one-centimetre domino.',
      ],
      [
        21,
        'Illustration',
        'Watch each piece fall into the next./The multiplier stays the same. Each step gets bigger./How tall will the last one be?',
      ],
      [
        15,
        'Illustration',
        'Thirty dominoes, twenty-nine increases. The last one stands about 1.28 kilometres tall at the default setting.',
      ],
    ],
    lamp: [
      [9, 'Illustration', 'We could calculate the height. Who was standing in its shadow?'],
      [11, 'Illustration', 'One neighbour can see a little farther./Now give everyone a light.'],
      [
        23,
        'What if',
        'Imagine a mind that could see the whole valley./It could trace every road. Would it know where you wanted to go?',
      ],
    ],
    selectall: [
      [
        20,
        'What if',
        'Give a factory one goal. Collect more sunlight./It builds solar panels and machines that make more panels./Where does the next panel go?',
      ],
      [
        18,
        'What if',
        'Above the clouds, there’s room for a fleet./Getting it there would take vast amounts of energy and material./Imagine we could.',
      ],
      [
        32,
        'What if',
        'What falls into shadow?/Rows of panels turn towards the Sun.//That same pointer can now select a solar system.',
      ],
      [
        40,
        'What if',
        'Our Sun shrinks to a pinprick./Those threads are galaxies./Imagine one mind behind all those lights./',
      ],
    ],
    aim: [
      [8, 'Illustration', 'The factory did what we asked. We forgot to say who still needed sunlight.'],
      [8, 'Illustration', 'Over ten metres, a one-degree error puts us about 17.5 centimetres off target.'],
      [
        18,
        'Illustration',
        'Keep the angle fixed. Move the target to the Moon./Now extend both lines to the nearest star.',
      ],
      [8, 'What if', 'A small mistake has travelled a long way./'],
    ],
    futures: [
      [
        12,
        'Scenario',
        'Two cities ask the same AI to expand their port./Only one requires clean water and public access to the shore.',
      ],
      [6, 'Scenario', ''],
      [
        72,
        'Scenario',
        '/Her son, twenty years later./He got the colours right./Drag the divider to compare the landings./Find the paper boat.//Now look at their faces.//Watch the rider cross the line.//Remember the space Mara added halfway across?/One city saved the steel. The other saved her a seat.',
      ],
    ],
    pile: [
      [15, 'Illustration', 'That little pointer has edited a slide, a river and a solar system.'],
      [10, 'Illustration', 'Back at the desk, the curve still looks almost flat.'],
    ],
    questions: [
      [5, '', ''],
      [5, '', ''],
      [13, '', ''],
    ],
  };
  // Slides with deliberate silence still have a description in the text version.
  const descriptions = {
    futures: { 1: 'Both designs pass. Each meets the terms of its own contract.' },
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
      'A plane passes the tower. The 95% confidence interval for the combined benchmark extends from 13 to 2,645 hours.',
    'tower-3':
      'A dashed extension shows what a fivefold increase from 40 hours to 200 hours would look like.',
    'boat-0':
      'The title slide folds into a boat. Its hull still carries the coffee ring and “The Future of AI”.',
    'boat-1':
      'The camera follows the anchor chain past thousands of sunken paper boats. Their headlines promise flying cars by 1980 and moon hotels by 2000.',
    'boat-2':
      'Only the boat with the coffee stain breaks free. The chain falls away as it sails into sunlight.',
    'loop-1': 'In February, the figure was under 1%.',
    'loop-2': 'METR estimated a rate about 1.9 times the pre-October 2025 pace at Anthropic.',
    'loop-3': 'Mechanical arms assemble a succession of machines on a moving production line.',
    'swarm-1': 'Anthropic reported about 30,000 concurrent agents in August 2026.',
    'swarm-3':
      'The clatter of keyboards turns into a rainstorm. The camera passes through a rain-streaked kitchen window.',
    'tuesday-0':
      'The city fits inside a raindrop on the kitchen window. Mara lifts her mug and reveals the coffee ring on a printout of the opening slide.',
    'tuesday-1':
      'The viewer can draw the river. The pointer pauses over the bend and gives way to the pencil.',
    'tuesday-2':
      'The model gains a platform. Robots weld the brace, a truck carries it to the river and a crane fits it into the eighth span.',
    'tuesday-3': 'On the landing, Mara’s son reaches toward the paper boat.',
    'swarm-0':
      'Three screens follow a bridge from design to a load test. A pointer drags a red brace into the eighth span.',
    'swarm-2': 'In the next runs, a change to the instructions broke the bottleneck.',
    'dominoes-0':
      'The cursor corrects the exponent to 29. Thirty dominoes have twenty-nine gaps between them.',
    'dominoes-2':
      'With the default factor of 1.50, the last piece measures about 1.28 kilometres. At 2.00 it would span about 5,369 kilometres. At street level, people look up and birds scatter. A shadow passes over the street. The windows rattle. Everything falls silent before the impact.',
    'selectall-0': 'An assembly arm seats a blue solar panel on a carrier. The roof opens above it.',
    'selectall-1':
      'The camera follows the carrier through a bank of clouds. The horizon curves and Earth falls away.',
    'selectall-2':
      'Collectors eclipse the Sun. Back at the bridge the streetlights turn on one by one. The last fleck of sunlight fades on the paper boat. For a moment the screen goes dark. The camera flies between towering rows of rotating panels. A golden wave lights one row after another as the pipe organ swells. Selection handles appear around the planets.',
    'selectall-3':
      'The galaxy recedes into a web of light. The golden solar array appears again, this time reflected in the eye of an artificial mind. It blinks and turns to face us. Its eyes follow the pointer, then look straight ahead when it stops. Blue selection handles surround the entire player, including the controls.',
    'aim-2':
      'With a one-degree error, the gap is about 6,710 kilometres at the Moon and 4,680 astronomical units at the nearest star.',
    'aim-3': 'The Edit menu opens. Undo is greyed out. The screen asks, “Can we undo it?”',
    'futures-2':
      'The boy begins to reach in 2030. His adult hand finishes the movement in 2050. The camera draws back to reveal Mara beside him, twenty years older. The figures in his childhood drawing dissolve into the two people on the landing. As the divider moves, steel hammers and machinery give way to birds, flowing water, wind and a bicycle bell. The same bridge spans both shores. On the industrial side the paper boat is stranded and the family wears protective masks. On the other side the boat floats past the landing, where Mara and her grown son are watching. A cyclist crosses the divider and becomes a delivery driver in protective clothing. The little bay Mara added to the bridge holds a bench. She and her son sit together in the sunset. A barrier fills that space in the industrial city.',
    'questions-2':
      'A cursor draws a selection around the universe. A dialog asks “Apply changes to reality?” The pointer hesitates over Apply and moves away. Apply arranges the stars into a lattice. On the river, 4,096 identical paper boats sail in formation. The river becomes a ruler-straight canal and the bridge stands over dry ground. Cancel lets the stars scatter. A single handmade boat follows the curve of the drawing and passes under the bridge. The choice stays inside this presentation. A question appears in silence.',
    'pile-1': 'The eleven earlier scenes are still moving on a rising wall of screens.',
  };
  const research = [
    [
      'The benchmark',
      'METR groups tasks by the time human experts need. The chart shows selected 50% success estimates. Through April 2026 it uses TH1.1. The 40-hour GPT-6 Astra estimate uses the broader TH1.1 and TH2 comparison in Figure 26 of the November report. The task mix changed, so the jump is only an approximate comparison. The dashed line multiplies 40 by five as a thought experiment. It predicts no date.',
      [
        ['How METR measures a task', 'https://metr.org/time-horizons/'],
        ['TH1.1 data from METR (YAML, CC BY 4.0)', 'https://metr.org/assets/benchmark_results_1_1.yaml'],
        [
          'November 2026 results and confidence intervals',
          'https://metr.org/blog/2026-11-20-q4-2026-capability-update/',
        ],
      ],
    ],
    [
      'The loop',
      'Anthropic measured the share of merged lines attributed to Claude and the share of supervised model research tasks it led. These measures have different denominators. METR estimated a 1.9-fold change in the pace of capability gains at Anthropic relative to the period before October 2025 (95% interval 1.5 to 2.8). The figures do not establish how much faster any future system will arrive.',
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
      'Working together',
      'Anthropic counted agents on one internal platform. METR reported the coordination bottleneck in some initial GPT-6 Astra runs on a puzzle called Reverse Conway. Changing the instructions and agent names helped. The example with a million agents adds up working time and assumes perfect parallelism. It measures no real productivity gain.',
      [
        ['Anthropic on the size of agent teams', 'https://www.anthropic.com/institute/scaling-agents'],
        [
          'METR on coordinating agents, Figure 67',
          'https://metr.org/blog/2026-11-20-q4-2026-capability-update/',
        ],
      ],
    ],
    [
      'Thirty steps and Aim',
      'Domino n is 1 cm × multiplier raised to the power n − 1. This is a scale model. The animation assumes every piece falls, even when gravity or material strength would make that impossible. The offset from the intended point is the distance to the target plane times the tangent of the angle. A small offset may still hit the Moon. An astronomical unit (AU) is about 149.6 million kilometres.',
      [],
    ],
    [
      'Tuesday, 2030 and the two cities',
      'Mara and the riverside city are fictional. Both ports can move freight. In one version, the builders must also protect the water and preserve public access. The film imagines the choices these two contracts might encourage. The lights, solar collectors and artificial mind are thought experiments.',
      [],
    ],
  ];
  const L = (window.LBS = {
    data,
    research,
    descriptions,
    visuals,
    asset: (path) => window.LBS_ASSETS?.[path] || path + '?v=8',
    ratio: 1.5,
    angle: 1,
    // Hold the split at centre for the rider. Give each side time on screen
    // when the bench appears, unless the viewer has taken control.
    split: 0.5,
    manualShore: false,
    shoreAt(t) {
      if (L.headless || L.keepShore || L.manualShore || !L.autoShore) return L.split;
      const step = (a, b) => {
        const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return x * x * (3 - 2 * x);
      };
      L.split =
        0.5 +
        0.29 * step(18.2, 21.6) -
        0.6 * step(23.4, 27.1) +
        0.31 * step(29.6, 32.4) +
        0.235 * step(37.8, 40.2) -
        0.235 * step(41.2, 43.75) +
        0.37 * step(59.2, 62.15) -
        0.76 * step(63.7, 68.8);
      return L.split;
    },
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
        aim = notes('aim');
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
    },
    distance(m) {
      const unit = m < 0.01 ? [0.001, 'mm'] : m < 1 ? [0.01, 'cm'] : m < 1000 ? [1, 'm'] : [1000, 'km'];
      return (m / unit[0]).toLocaleString('en-US', { maximumSignificantDigits: 4 }) + ' ' + unit[1];
    },
    configure(scenes, headless) {
      L.headless = headless;
      // Redirect old chapter links before either renderer reads the URL.
      if (!headless && /^(#calendar(?:-\d+)?|#tuesday-[56])$/.test(location.hash)) {
        const url = new URL(location.href);
        url.hash =
          location.hash === '#tuesday-5'
            ? 'tuesday-3'
            : location.hash === '#tuesday-6'
              ? 'tuesday-4'
              : 'dominoes';
        url.searchParams.delete('timeline');
        url.searchParams.delete('at');
        history.replaceState(null, '', url);
      }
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
      scene('tower').title = 'The benchmark';
      scene('swarm').title = 'Working together';
      scene('lamp').title = 'In the shadows';
      scene('futures').title = 'Two contracts';
      const voyage = scene('selectall');
      voyage.create = L.voyage;
      voyage.beats = data.selectall.map(([dur]) => ({ dur, page: ' ' }));
      // Keep the notes consistent with silent playback and the evidence panel.
      for (const s of scenes) {
        s.notes = data[s.id].map((cue, i) =>
          (cue[2] || descriptions[s.id]?.[i] || '').split('/').filter(Boolean).join(' '),
        );
      }
      scene('office').notes[2] =
        'Let the pointer interrupt the agenda. Look for the printed copy of the first slide as the chart gives way.';
      scene('tower').notes[0] =
        'The clock shows how long an expert would need. The benchmark asks where the model has a 50% chance of success. This tells us little about the duration of an unattended run.';
      scene('tower').notes[2] =
        'Here the task set expands from TH1.1 to TH1.1 plus TH2. Compare the 40-hour estimate with the 13 to 2,645 hour interval. The uncertainty is part of the finding.';
      scene('tower').notes[3] =
        'We chose a fivefold increase to show what another jump could look like. This is where the measured points end.';
      scene('loop').notes[2] =
        'METR estimated a change in the pace of capabilities at one lab. More code by itself does not explain that change.';
      scene('swarm').notes[2] =
        'In some early Reverse Conway trials one agent became a bottleneck. Changing the instructions helped the group work in parallel.';
      scene('swarm').notes[3] =
        'The counter adds up the work of a fictional million agents. Listen for the last keystroke you can pick out before the sound turns to rain.';
      scene('tuesday').notes[1] =
        'Watch what happens the second time he draws the river. You can drag the bend yourself.';
      scene('tuesday').notes[3] =
        'His hand stops just short of the boat. Look for the same movement when we return to the landing.';
      scene('selectall').notes[2] =
        'When the solar panels block the light, we return to the bridge. Watch which lights come back on.';
      scene('selectall').notes[3] =
        'The cosmic web becoming a mind is a metaphor. Move the pointer, then hold it still.';
      scene('futures').notes[1] =
        'Freight volume alone does not tell the city who can still reach the water.';
      scene('futures').notes[2] =
        'Slide the divider across the landing. Follow the rider, then look for the extra space on the bridge.';
      scene('questions').notes[2] =
        'The slide tilts by one degree. The answer is private and optional. Give the viewer time to choose. Look for the gold watch when the first slide returns.';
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
