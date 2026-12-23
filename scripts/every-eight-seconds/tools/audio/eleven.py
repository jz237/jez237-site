"""ElevenLabs sound effects and instrumental music for the film. The key comes from the environment (ELEVENLABS_API_KEY).
eleven.py sfx [names...]   |   eleven.py credits"""
import sys, os, json, time, http.client, urllib.request, urllib.error, pathlib, concurrent.futures as cf
OUT = pathlib.Path(__file__).parent / 'masters'
KEY = os.environ.get('ELEVENLABS_API_KEY', '')
def call(path, body=None):
    r = urllib.request.Request('https://api.elevenlabs.io' + path, data=None if body is None else json.dumps(body).encode(), headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    for k in range(5):
        try: return urllib.request.urlopen(r, timeout=300).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500: raise RuntimeError(f'{e.code} {e.read()[:300].decode(errors="replace")}')
        except (OSError, http.client.HTTPException) as e: print('  retry', repr(e)[:120], file=sys.stderr, flush=True)
        time.sleep(4 * (k + 1))
    raise RuntimeError('no answer after 5 tries')
def credits(): return json.loads(call('/v1/user/subscription'))['character_count']
NO = ' Field recording. No people, no voices, no speech, no singing, no humming, no music.'
# name: (seconds, loop, prompt)
SFX = {
 'wind_grass': (26, 1, 'Gentle evening breeze moving through long dry grass with seed heads on an open hill, soft close rustle, steady, no gusts, no whistle.'),
 'wind_warm': (24, 1, 'Strong warm steady wind pressing long grass flat on a hilltop, broad soft rushing of thousands of grass blades, full and low, no whistling, no howling, no thunder.'),
 'water_quay': (24, 1, 'Small calm waves lapping against a stone quay and wooden hulls in a quiet harbour at dusk, close, gentle slaps and gurgles.'),
 'water_bay': (24, 1, 'Wide calm bay heard from a hill far above, very soft distant surf wash, steady and low, evening.'),
 'water_lift': (22, 1, 'A very large mass of calm sea water slowly rising and moving, deep smooth low rushing water, heavy and close, continuous, no crashing waves, no splashes.'),
 'river_clear': (20, 1, 'Clear shallow river running over clean stones, bright and fresh, close, continuous.'),
 'crickets': (20, 1, 'Sparse field crickets on a mild dusk evening in a dry meadow, a few insects, quiet, natural.'),
 'gulls_far': (26, 1, 'A few seagulls calling far away over a harbour at dusk, sparse, distant, long gaps of quiet air.'),
 'birds_many': (28, 1, 'Rich dawn chorus of many small songbirds, swallows and shore birds in open country by water, lively, natural, wide.'),
 'town_hum': (24, 1, 'Small coastal town heard from a hill at dusk, faint low hum of a few distant cars and a distant generator, no horns.'),
 'mill': (20, 1, 'Old paper mill working in the distance, steady low rhythmic thump of heavy machinery and a soft hiss of steam, regular, outdoors.'),
 'boat_engine': (16, 1, 'Small wooden fishing boat with an old single cylinder diesel engine puttering steadily, on calm water, medium distance.'),
 'kite': (16, 1, 'Paper and cloth kite flying in a steady breeze, light quick fluttering of the fabric and tail, close, outdoors.'),
 'sprinkler': (16, 1, 'Garden lawn sprinkler turning at a perfectly regular mechanical rhythm, fine clean water spray on short grass, no birds.'),
 'tractor': (16, 1, 'Old farm tractor working a field far away, soft steady diesel puttering, distant, open air.'),
 'gull_a': (4, 0, 'One herring gull calling three times, close overhead, open air, natural.'),
 'gull_b': (4, 0, 'One seagull giving a short laughing call then a single long call, medium distance over water.'),
 'halyard': (10, 0, 'Metal halyard rope tapping an aluminium sailboat mast in a light breeze, irregular clear metallic taps with small gaps, quiet harbour.'),
 'ferry_horn': (7, 0, 'Small old car ferry blowing one long deep horn across a wide bay, distant, warm, with a natural echo from the hills.'),
 'dog_bark': (2.5, 0, 'Small scruffy terrier dog barking twice, happy, outdoors on an open hill, dry.'),
 'dog_pant': (6, 0, 'Small dog panting happily, close, outdoors.'),
 'school_bell': (7, 0, 'Old brass hand rung school yard bell on a building, eight clear strokes, medium distance, outdoors.'),
 'hammer': (6, 0, 'Wooden mallet driving a wooden fence post into earth, four slow separate solid knocks, outdoors, open field, dry.'),
 'knife': (3, 0, 'Pocket knife cutting a small notch in dry weathered wood, two short crisp cuts, very close.'),
 'anchor': (8, 0, 'Small fishing boat dropping an anchor, iron chain rattles out over a wooden rail, then a splash, then quiet water.'),
 'chain_free': (7, 0, 'Heavy iron chain let go on a small wooden boat, chain running out fast over the rail link by link and the end slipping into the water, then the hull bobbing up free with a soft slap of water.'),
 'chalk': (10, 0, 'Chalk writing quickly and very precisely on a blackboard, tiny quick even taps and strokes, close, quiet room.'),
 'wings': (6, 0, 'A large flock of birds taking off from water together, many soft wing beats rising and passing, no calls.'),
 'buoy': (8, 0, 'Bell buoy at sea, two slow soft bell strokes as it rocks on a gentle swell, far away.'),
 'moor': (10, 0, 'Wooden boat creaking softly against a dock, ropes stretching, gentle, close.'),
 # second round, for takes that were rejected (voice-like, wrong, or too close)
 'pant2': (5, 0, 'Small terrier dog panting very fast with its tongue out, light quick rhythm about five per second, tiny collar tag jingling, outdoors in grass.'),
 'gulls2': (26, 1, 'Harbour gulls, distinct bird calls high above calm water, clear natural keow keow calls every few seconds, soft air, distant.'),
 'crickets2': (20, 1, 'Two or three field crickets chirping separately in dry grass at dusk, clear pulsed chirps with silence between, very low background noise.'),
 'kite2': (16, 1, 'Small paper kite high in a light breeze, soft quick papery flutter of the tail ribbons, gentle and airy, medium distance.'),
 'moor2': (10, 0, 'Old wooden rowing boat rocking on calm water, slow wooden creak of the hull, one rope stretching, small water drips.'),
 'quay2': (24, 1, 'Almost still harbour water at dusk, tiny slow ripples touching a stone wall, very gentle, spacious, quiet.'),
 'knife2': (3, 0, 'Whittling: a knife blade pressed once into hard dry wood with a small crisp crack, then a wood chip snapping off, very close.'),
 'bay2': (24, 1, 'Quiet inland bay heard from a high hill, extremely soft distant water, barely moving air, low and calm, no surf.'),
 'lift2': (22, 1, 'Deep slow body of water rising against a harbour, low heavy smooth swell, dark and full, no foam, no hiss, no splashes.'),
 'dawn2': (28, 1, 'Many different birds singing over open green country in the early morning, blackbird, lark, swallows, warblers, clear separate songs near and far, wide natural space.'),
 'gull2': (5, 0, 'A single herring gull, one long clear call then two short ones, flying past at a distance over quiet water.'),
 'gull3': (5, 0, 'Kittiwake sea bird calling twice far off over calm water, thin and high.'),
 'block': (2.5, 0, 'One tall heavy stone block tips and knocks into another stone block, single dry solid knock, outdoors on grass.'),
 # third round
 'hammer2': (6, 0, 'Heavy sledgehammer striking the top of a thick wooden fence post outdoors in an open meadow, four slow dull earthy thuds, distant, natural open air, no room.'),
 'horn2': (7, 0, 'Large steel ship blowing its deep brass air horn once, very low powerful buzzing blast with rich metallic overtones, far across open water, long echo.'),
 'dog2': (3, 0, 'Dog barking twice far away across a field, open air, distant, natural.'),
 'dog3': (3, 0, 'One single short terrier bark in the distance outdoors, open hillside.'),
 'gulls4': (12, 0, 'Two gulls calling high up and far away over a wide bay at dusk, soft, distant, natural air.'),
 'gust': (12, 0, 'One long warm gust of wind sweeping over tall grass on a hilltop, starts suddenly soft, presses the grass flat, thousands of blades rushing, full deep and close, then slowly easing. No whistle, no howl.'),
 'wader': (6, 0, 'Oystercatcher shore bird, thin very high piping whistles, kleep kleep kleep, flying past over a wide bay at dusk, distant, clean.'),
 'wader2': (6, 0, 'Common sandpiper calling, very high thin quick descending notes twee wee wee, once, then again, far across still water.'),
 'swift': (6, 0, 'Barn swallows twittering high above, tiny very high chips and twitters, light and distant.'),
 'gust2': (12, 0, 'Warm summer wind front arriving over a meadow, close, deep airy pressure and dense dry grass hissing and bending, slowly calming to a breeze.'),
}
MUSIC = {
 'mbuild1': (44, 'Slow cinematic orchestral instrumental. Only low strings: double basses and cellos, very soft bow, joined by low brass (tuba, bass trombones) far in the background. One long continuous swell on a D pedal over 32 seconds, from almost nothing to enormous, warm, dark, gentle and awe inspiring, then at 32 seconds it opens into a huge calm D major chord that breathes. No percussion, no drums, no hits, no risers, no choir, no voices, no vocal pads, no synth pads. 60 BPM.'),
 'mbuild2': (44, 'Instrumental. Bowed double basses and cellos divided in many parts, sustained D and A in the lowest register, slow heavy waves of bowing like a deep tide coming in, frightening and beautiful, warm rosin sound, wide concert hall, growing continuously, no melody, no percussion, no impacts, no choir, no voices, no human sounds.'),
 'mworld': (76, 'Instrumental. Vast slow music for seeing the whole Earth from orbit: low string orchestra, solo piano playing a very simple four note theme A, F sharp, E, D in D major at 60 BPM, deep basses, soft horns far away, growing steadily from quiet to immense and gentle, never triumphant, awe with a trace of fear. No drums, no percussion, no choir, no voices, no vocal pads, no synth arpeggios.'),
}
def music(n):
    d, t = MUSIC[n]; f = OUT / 'music' / f'{n}.mp3'
    if not f.exists() or '--force' in sys.argv: f.write_bytes(call('/v1/music?output_format=mp3_48000_192', {'prompt': t, 'music_length_ms': d * 1000, 'model_id': 'music_v2_5', 'force_instrumental': True}))
    return n, f.stat().st_size
def one(n):
    d, loop, t = SFX[n]; out = []
    for v in ('a', 'b'):
        f = OUT / 'sfx' / f'{n}.{v}.wav'
        if f.exists() and '--force' not in sys.argv: continue
        try:
            f.write_bytes(call('/v1/sound-generation?output_format=wav_48000', {'text': t + NO, 'duration_seconds': d, 'prompt_influence': .45 if v == 'a' else .65, 'model_id': 'eleven_text_to_sound_v3', 'loop': bool(loop)})); out.append(v)
        except Exception as e: out.append(str(e)[:200])
    return n, out
if __name__ == '__main__':
    if sys.argv[1] == 'credits': print(credits())
    elif sys.argv[1] == 'music':
        for n in sys.argv[2:] or MUSIC: print(*music(n), flush=True)
    else:
        names = [a for a in sys.argv[2:] if not a.startswith('-')] or list(SFX); c = credits()
        with cf.ThreadPoolExecutor(2) as x:
            for r in x.map(one, names): print(*r, flush=True)
        print('credits used', credits() - c)
