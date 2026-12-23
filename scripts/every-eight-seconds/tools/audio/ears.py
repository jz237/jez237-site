"""Second opinion from an audio-capable model (Gemini). A machine's ears, not a person's. Key from the environment (GEMINI_API_KEY).
ears.py sfx f1.mp3 f2.mp3 ...  |  ears.py ask "question" f1.mp3 ..."""
import sys, os, json, base64, time, pathlib, urllib.request, urllib.error
MODEL = os.environ.get('EARS', 'gemini-4-neon')
def listen(files, prompt, js=True, temp=0.2, model=None):
    parts = []
    for i, f in enumerate(files): parts += [{'text': f'CLIP {i + 1}:'}, {'inline_data': {'mime_type': 'audio/mpeg' if str(f).endswith('.mp3') else 'audio/wav', 'data': base64.b64encode(pathlib.Path(f).read_bytes()).decode()}}]
    b = {'contents': [{'role': 'user', 'parts': parts + [{'text': prompt}]}], 'generationConfig': {'temperature': temp}}
    if js: b['generationConfig']['responseMimeType'] = 'application/json'
    r = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model or MODEL}:generateContent', data=json.dumps(b).encode(), headers={'x-goog-api-key': os.environ['GEMINI_API_KEY'], 'Content-Type': 'application/json'})
    for a in range(5):
        try:
            d = json.load(urllib.request.urlopen(r, timeout=400)); t = ''.join(p.get('text', '') for p in d['candidates'][0]['content']['parts']); v = json.loads(t) if js else t; v = v[0] if js and isinstance(v, list) and len(v) == 1 else v
            if v: return v
            print('   empty answer', file=sys.stderr)
        except (KeyError, ValueError) as e: print('   bad answer', repr(e)[:100], file=sys.stderr)
        except urllib.error.HTTPError as e:
            m = e.read()[:300].decode()
            if e.code in (429, 500, 503) and a < 4: time.sleep(12 * (a + 1)); continue
            raise RuntimeError(f'{e.code} {m}')
        except OSError as e: print('   ', repr(e)[:100], file=sys.stderr); time.sleep(5)
    raise RuntimeError('no usable answer')
Q = """These are candidate sound effects for a quiet, photoreal film of a small bay at dusk. ABSOLUTE RULE: nothing in them may be, or be mistaken for, a human voice: no speech, singing, humming, choir, crowd murmur, breaths, laughter. Names in order: %s.
For each clip return an object: "name"; "heard" (literal, one line); "voice" 0-10 (0 = certainly no human voice or anything a listener could take for one); "voice_note"; "music" yes/no; "problems" (artefacts, wrong content, level jumps, with seconds); "real" 0-10 (sounds like a real recording of what the name says). Return a JSON list."""
MIX = """Do NOT transcribe. You are an experienced film sound mixer and composer. This is the final mix of the hero sequence of a real-time film with no dialogue, 80 seconds, meant for good speakers or headphones.
Picture: a hill above a wide bay at dusk, seen from behind a girl. 0:00 the horizon 50 km away has an edge of light. A soft beat every 8 seconds, always the same: at each one the number of lights has doubled. 0:07-0:32 short scenes in town. From 0:32 the camera is locked on the hill: the light crosses the bay towards us, faster and faster by pure arithmetic. At 1:03.3 a held breath. At 1:04.0 it reaches us and passes over: not a blow; a warm wind lays the grass flat; the frightening thing turns out to be gentle and enormous. Then openness.
Rules: no human voice, choir, humming or vocal pad; no trailer cliches (risers, booms, braams, whooshes).
Listen to everything. Return JSON: "hears": literal events with times; "beat": 0-10 is the 8-second beat clearly felt; "dread": 0-10 before 1:03; "hush": 0-10; "arrival": 0-10 how it lands at 1:04; "enormous": 0-10; "gentle": 0-10; "beauty": 0-10; "voice_risk": 0-10 and "voice_where"; "impact": 0-10 emotional impact of the whole; "fixes": the changes that would raise impact most, concrete (time, frequency, level)."""
V = """Part of the soundtrack of a real-time film with NO dialogue. Context: %s
ABSOLUTE RULE: nothing may be heard as a human voice: speech, singing, humming, choir, vocal or 'aah' pad, breath, crowd murmur. Animals are allowed only if nobody would take them for a person.
Listen to all of it. Return JSON: "hears": what you literally hear, in order, with times; "voice_risk": 0-10 (0 = nobody would hear a voice); "voice_where": times and what; "problems": list of {"at": time, "what": short} for anything artificial, too loud, too close, repetitive or cliched; "works": what works best; "mood": three words; "score": 0-10 for the stated purpose."""
if __name__ == '__main__':
    if sys.argv[1] == 'review':
        for m in ('gemini-4-carbon', 'gemini-4-neon'): d = listen([sys.argv[2]], V % sys.argv[3], model=m); print(m, json.dumps(d, indent=1), flush=True)
    elif sys.argv[1] == 'mix':
        
        import concurrent.futures as cf
        def ask(m):
            try: return m, listen([sys.argv[2]], MIX, model=m, temp=.4)
            except Exception as e: return m, {'hears': repr(e)}
        for m, d in cf.ThreadPoolExecutor(4).map(ask, ('gemini-4-neon', 'gemini-4-neon', 'gemini-4-neon', 'gemini-4-carbon')): print(m, {k: v for k, v in d.items() if isinstance(v, (int, float))}, '\n  voice:', d.get('voice_where'), '\n  hears:', str(d.get('hears'))[:1100], '\n  fixes:', str(d.get('fixes'))[:1300], flush=True)
    elif sys.argv[1] == 'ask': print(listen(sys.argv[3:], sys.argv[2], js=False))
    else:
        F = sys.argv[2:]
        for i in range(0, len(F), 8):
            for q in listen(F[i:i + 8], Q % ', '.join(pathlib.Path(f).stem for f in F[i:i + 8])): print(q.get('name'), '| voice', q.get('voice'), q.get('voice_note'), '| real', q.get('real'), '| music', q.get('music'), '|', str(q.get('heard'))[:120], '|', str(q.get('problems'))[:140], flush=True)
