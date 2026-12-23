"""Blind comparison of two renders of the same 80 seconds, both orders, two models."""
import sys, json, collections; sys.path.insert(0, 'tools/audio'); from ears import listen
P = """Two alternative soundtracks for the same 80 seconds of a real-time film, no dialogue. Picture: a hill above a bay at dusk, seen from behind a girl. A thin line of light on the horizon 48 km away. It doubles every 8 seconds and crosses the water towards us. At 1:04 of the clip the front reaches us: not a blow, a warm wind that lays the grass flat. Then openness. At 0:58 a fisherman, small and far out, lets his chain run out.
What it must do: grow honestly and continuously; feel frightening and beautiful at once; far and thin first, then near, wide, physical; warm, never harsh; no trailer cliches (no risers, booms, whooshes, braams); and contain NOTHING that could be heard as a human voice, choir, humming or a vocal pad.
Listen to each clip in full. For each: scores 0-10 for growth, fear, beauty, distance (far to near), arrival (is 1:04 the moment, does it land), warmth, restraint (free of cliche), and voice_risk 0-10 (0 = nobody would hear a voice or choir). Also "hears": literal description with times; "worst": the most damaging flaw with a time; "at_104": what exactly happens at 1:04.
Return JSON {"clips":[{"clip":1,...},{"clip":2,...}],"better":1 or 2,"why":"..."}"""
T = collections.defaultdict(lambda: collections.defaultdict(list)); W = collections.Counter(); files = sys.argv[1:3]
for m in ('gemini-4-neon', 'gemini-4-carbon'):
    for o in ((0, 1), (1, 0)):
        try: d = listen([files[i] for i in o], P, model=m)
        except Exception as e: print(m, str(e)[:200]); continue
        for c in d['clips']:
            n = 'AB'[o[int(c['clip']) - 1]]
            for k, v in c.items():
                if isinstance(v, (int, float)) and k != 'clip': T[n][k].append(v)
            print(f"{m} {n}: hears: {c.get('hears')}\n   worst: {c.get('worst')}\n   1:04: {c.get('at_104')}")
        W['AB'[o[int(d['better']) - 1]]] += 1; print('  better:', 'AB'[o[int(d['better']) - 1]], d['why'], flush=True)
print(dict(W)); [print(n, {k: v for k, v in t.items()}) for n, t in sorted(T.items())]
