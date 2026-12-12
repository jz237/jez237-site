#!/usr/bin/env python3
"""Talonfall 2026 sound effects (v3.5).

Two steps, both run from anywhere:

  python make_sfx.py gen  <raw_dir>                 generate every clip in CLIPS with ElevenLabs sound effects
  python make_sfx.py pack <raw_dir> <game_dir>      trim, level and pack them into the game

`gen` needs ELEVENLABS_API_KEY in the environment (it is never printed or written anywhere) and skips clips that
are already in <raw_dir>, so one clip can be redone by deleting its file. `pack` needs ffmpeg and numpy. It writes

  assets/audio/sfx_pack.mp3     every one-shot effect, back to back, mono
  js/sfx_pack.js                where each one starts and how long it is
  assets/audio/amb_<zone>.mp3   the looping ambiences (the loop points are in js/sfx_pack.js too)
"""
import json, os, subprocess, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

DRY = 'dry, close, no reverb, no echo, no music, no voice'
BR = 'bright and crisp, clear mid and high frequencies, audible on small speakers'
# id: (seconds, prompt, prompt influence, target level in dBFS RMS of the loudest 50 ms, loop)
CLIPS = {
    # ---- the craft ----
    'gun_a1': (0.5, f'Single short futuristic plasma blaster shot: tight punchy low-mid thump with a crisp bright electric snap, very short tail, {DRY}', 0.6, -17, False),
    'gun_a2': (0.5, f'One quick sci-fi pulse-laser shot from a fighter craft: snappy attack, compact body, slight downward pitch zip, very short, {DRY}', 0.6, -17, False),
    'gun_a3': (0.5, f'Single high-pitched laser pistol shot: sharp bright crack with a fast descending zap, thin and snappy, very short, {DRY}', 0.6, -17, False),
    'gun_b1': (0.6, f'Single heavy futuristic plasma cannon shot: deep thick thump with a sizzling bright electric edge, short tail, {DRY}', 0.6, -15, False),
    'gun_b2': (0.6, f'One powerful twin plasma cannon blast, fat low punch with crackling energy on top, short, {DRY}', 0.6, -15, False),
    'cannon_1': (0.6, f'Single shot from a heavy tank autocannon: metallic mechanical clank, hard chest-thumping boom, short, {DRY}', 0.6, -15, False),
    'cannon_2': (0.6, f'One armoured vehicle cannon shot: loud sharp crack and hard metallic clang with a punchy body, {BR}, short, {DRY}', 0.6, -15, False),
    'drone': (0.5, f'Tiny quick high-pitched laser zap from a small drone, soft and light, very short, {DRY}', 0.6, -24, False),
    'bomb_drop': (0.8, f'Mechanical bomb-bay release clunk followed by a short falling whistle, {DRY}', 0.5, -20, False),
    'seeker': (0.9, f'Small homing missile launched from a fighter: fast airy whoosh with a high-pitched sizzle, short, {DRY}', 0.5, -19, False),
    'seeker_hit': (0.9, f'Small missile impact explosion: tight sharp blast with bright crackle and a short tail, {BR}, no music, no voice', 0.5, -15, False),
    'morph_down': (1.0, f'A jet aircraft transforming into a ground vehicle: fast servo motors whirring down in pitch, armour panels locking with heavy clunks, a landing thud on a metal deck, {DRY}', 0.5, -15, False),
    'morph_up': (1.0, f'A ground vehicle transforming back into a jet: servo whir rising in pitch, panels snapping into place, a turbine spooling up into a burst of thrust, {DRY}', 0.5, -15, False),
    'special': (2.4, 'Screen-clearing shockwave weapon: quick rising charge, then a huge bright energy blast with a wide sweeping whoosh and a deep boom, no music, no voice', 0.5, -11, False),
    'overdrive': (1.8, 'Power surge activation: electric charge rising fast into a bright explosive energy burst with shimmering high harmonics, no music, no voice', 0.5, -13, False),
    'overdrive_end': (0.9, f'Energy system powering down: descending electric whine fading out, {DRY}', 0.5, -20, False),
    'ram': (0.9, f'Armoured vehicle ramming and crushing a metal machine: loud crunching, screeching sheet metal and a hard thud, {BR}, no music, no voice', 0.5, -13, False),
    # ---- things blowing up ----
    'bomb_hit_1': (1.6, 'Bomb exploding on a metal deck: hard deep bass thump, sharp crack, spray of metal debris, short tail, no music, no voice', 0.5, -13, False),
    'bomb_hit_2': (1.6, f'Aerial bomb impact explosion: sharp crack, punchy boom, gritty crunch and scattering shrapnel, {BR}, short tail, no music, no voice', 0.5, -13, False),
    'bomb_hit_3': (1.6, 'Explosive charge detonating on steel plating: tight heavy blast, metallic clang, falling fragments, short tail, no music, no voice', 0.5, -13, False),
    'air_pop_1': (1.1, 'Small robot aircraft exploding in mid-air: sharp crack, electric fizz, short burst of flame, quick tail, no music, no voice', 0.5, -15, False),
    'air_pop_2': (1.1, 'Light drone destroyed in flight: snappy pop explosion with sparks and a brief sizzle, quick tail, no music, no voice', 0.5, -15, False),
    'air_pop_3': (1.1, 'Small flying machine bursting apart: crisp blast, glassy shatter, fizzing electrics, quick tail, no music, no voice', 0.5, -15, False),
    'ground_kill_1': (2.0, f'Armoured gun turret exploding: loud crack and heavy boom, ripping metal, crackling secondary pops, debris clattering down, {BR}, no music, no voice', 0.5, -12, False),
    'ground_kill_2': (2.0, 'Large ground installation blowing up: weighty low explosion, groaning twisted steel, clattering wreckage, no music, no voice', 0.5, -12, False),
    'chain_boom': (3.0, f'Fuel depot chain reaction: three huge explosions one after another, each with a sharp crack, roaring crackling fire and a deep boom, {BR}, no music, no voice', 0.5, -10, False),
    'boss_boom': (5.0, f'Colossal war machine destroyed: enormous layered explosion with a violent crack, tearing and shrieking metal, cascading secondary blasts and a long roaring tail, {BR}, no music, no voice', 0.5, -9, False),
    'player_hit': (1.7, 'A fighter craft destroyed: violent crunching explosion, electrical short-circuit crackle, descending power-down, no music, no voice', 0.5, -11, False),
    # ---- hits, warnings, enemies ----
    'shield_hit': (0.7, f'Energy shield absorbing a hit: bright electric zap with a glassy resonant ring and crackle, {BR}, short, {DRY}', 0.5, -15, False),
    'reflect': (0.5, f'Projectile deflecting off thick armour: sharp metallic ricochet ping, short, {DRY}', 0.6, -19, False),
    'enemy_missile': (1.0, 'Surface-to-air missile launch: sharp ignition and a whoosh rising quickly, short, no music, no voice', 0.5, -19, False),
    'warden_fire': (0.7, f'Enemy energy bolt launched: snarling buzzy electric burst that drops in pitch, {BR}, short, {DRY}', 0.5, -18, False),
    'boss_warn': (3.0, 'Ominous sci-fi warning klaxon: three slow harsh brassy horn blasts with a buzzing edge over a low drone, clear and loud, no voice', 0.5, -13, False),
    'warden_alarm': (2.0, 'Urgent two-tone futuristic alert siren, four fast pulses, tense, no voice', 0.5, -15, False),
    'gate_warn': (1.0, f'Hazard barrier warning: three quick harsh electronic buzzer pulses, {DRY}', 0.5, -17, False),
    'gate_hit': (0.9, 'Flying into an energy barrier: loud electric shock burst with crackling sparks, no music, no voice', 0.5, -13, False),
    'gate_pass': (0.6, f'Passing cleanly through a scanner gate: quick soft swoosh with a positive blip, {DRY}', 0.5, -20, False),
    # ---- rewards and interface ----
    'sight_lock': (0.5, f'Targeting computer lock-on: two quick high electronic beeps, clean, {DRY}', 0.6, -22, False),
    'cache_reveal': (1.4, 'Hidden vault revealed: metal hatch sliding open with a shimmering sci-fi chime, no voice', 0.5, -16, False),
    'pickup': (0.7, f'Power-up collected: bright rising synth sparkle with a satisfying soft thump, {DRY}', 0.5, -16, False),
    'salvage': (1.0, 'Collecting a glowing energy core: warm ascending crystalline chime with a soft bass bloom, no voice', 0.5, -16, False),
    'extra_life': (1.3, 'Short bright triumphant arcade reward sting, four quick ascending synth notes, no voice', 0.5, -15, False),
    'achievement': (1.3, 'Medal awarded: bright metallic ding followed by a warm short triumphant shimmer, no voice', 0.5, -15, False),
    'checkpoint': (1.0, 'Checkpoint reached: soft clean two-note ascending confirmation chime with an airy tail, no voice', 0.5, -18, False),
    'ui_click': (0.5, f'Short crisp futuristic interface click, soft and clean, {DRY}', 0.6, -22, False),
    # ---- stages ----
    'zone_in': (2.6, 'Flying fast into a huge tunnel: deep rushing whoosh as the open air cuts off into a boomy enclosed rumble, no music, no voice', 0.5, -13, False),
    'zone_out': (2.4, 'Bursting out of a tunnel into open air: rushing whoosh that opens up into wide bright wind, no music, no voice', 0.5, -14, False),
    'zone_sky': (3.0, 'A jet climbing steeply high above the clouds: rising engine roar and a long wind whoosh thinning out, no music, no voice', 0.5, -14, False),
    'rock_warn': (1.3, 'Cave ceiling about to collapse: cracking stone, a shower of gravel and dust, a low groan, no music, no voice', 0.5, -17, False),
    'rock_impact': (1.5, f'A huge boulder smashing onto a stone floor: hard crack, heavy crunching thud, scattering rubble, {BR}, no music, no voice', 0.5, -12, False),
    'denied': (0.5, f'Short low double buzz of a refused command, soft, {DRY}', 0.6, -20, False),
    'amb_tunnel': (12.0, 'Deep industrial tunnel ambience: low steady rumble, distant machinery hum, faint electrical buzz, no music, no voice', 0.4, -24, True),
    'amb_cave': (12.0, 'Huge underground cavern ambience: hollow low wind, distant dripping water echoes, deep resonant rumble, no music, no voice', 0.4, -24, True),
    'amb_hall': (12.0, 'Vast factory hall interior ambience: steady ventilation hum, distant rhythmic machinery, faint metallic echoes, no music, no voice', 0.4, -24, True),
    'amb_sky': (12.0, 'High altitude wind ambience above the clouds: steady airy rushing wind, cold and open, no other sounds, no music, no voice', 0.4, -24, True),
}
SR = 44100


def gen_one(cid, raw_dir, key):
    out = os.path.join(raw_dir, cid + '.mp3')
    if os.path.exists(out) and os.path.getsize(out) > 2000:
        return cid, 'kept'
    secs, text, infl, _lvl, loop = CLIPS[cid]
    bodies = [
        {'text': text, 'duration_seconds': secs, 'prompt_influence': infl, 'model_id': 'eleven_text_to_sound_v2', 'loop': loop},
        {'text': text, 'duration_seconds': secs, 'prompt_influence': infl},
    ]
    last = ''
    for body in bodies:
        for attempt in range(4):
            req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
                                         data=json.dumps(body).encode(), method='POST',
                                         headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
            try:
                with urllib.request.urlopen(req, timeout=180) as r:
                    data = r.read()
                with open(out, 'wb') as f:
                    f.write(data)
                return cid, f'ok {len(data)} bytes' + ('' if body is bodies[0] else ' (plain request)')
            except urllib.error.HTTPError as e:
                last = f'HTTP {e.code} {e.read()[:200]!r}'
                if e.code in (429, 500, 502, 503, 504):
                    time.sleep(3 + attempt * 4)
                    continue
                break            # a 4xx about the request itself: try the plainer body
            except Exception as e:   # noqa: BLE001
                last = repr(e)[:200]
                time.sleep(3 + attempt * 4)
    return cid, 'FAILED ' + last


def gen(raw_dir):
    key = os.environ.get('ELEVENLABS_API_KEY', '')
    if len(key) < 40:
        sys.exit('ELEVENLABS_API_KEY is not set to a secret key')
    os.makedirs(raw_dir, exist_ok=True)
    bad = 0
    with ThreadPoolExecutor(max_workers=3) as ex:
        for cid, msg in ex.map(lambda c: gen_one(c, raw_dir, key), CLIPS):
            print(f'{cid:16s} {msg}', flush=True)
            bad += msg.startswith('FAILED')
    print('done,', bad, 'failed')
    sys.exit(1 if bad else 0)


def decode(path):
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def encode(x, path, kbps):
    import numpy as np
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', path],
                   input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)


def peak_rms(x, win=0.05):
    import numpy as np
    n = max(1, int(win * SR))
    if len(x) <= n:
        return float(np.sqrt(np.mean(x * x) + 1e-12))
    c = np.cumsum(np.concatenate([[0.0], x * x]))
    return float(np.sqrt(np.max(c[n:] - c[:-n]) / n + 1e-12))


def shape_shot(x, target_db, max_low=0.62):
    """Cut the silence before the attack, fade the tail, bring it to its level."""
    import numpy as np
    x = x - np.mean(x)
    a = np.abs(x)
    pk = a.max() if len(a) else 0
    if pk < 1e-4:
        return None
    start = int(np.argmax(a > pk * 0.04))
    start = max(0, start - int(0.002 * SR))
    env = np.maximum.accumulate(a[::-1])[::-1]              # loudest sample from here to the end
    live = np.nonzero(env > pk * 0.006)[0]
    end = min(len(x), (int(live[-1]) if len(live) else len(x)) + int(0.03 * SR))
    y = x[start:end].copy()
    spec = np.fft.rfft(y)
    hz = np.fft.rfftfreq(len(y), 1 / SR)
    spec[hz < 32] = 0                                         # rumble nobody can hear only eats headroom
    lo = hz < 190
    e_lo, e_hi = float(np.sum(np.abs(spec[lo]) ** 2)), float(np.sum(np.abs(spec[~lo]) ** 2)) + 1e-12
    if e_lo / (e_lo + e_hi) > max_low:                        # pull the lows down until the rest can be heard
        spec[lo] *= np.sqrt(max_low / (1 - max_low) * e_hi / e_lo)
    y = np.fft.irfft(spec, len(y))
    fi, fo = int(0.002 * SR), min(len(y) // 3, int(0.06 * SR))
    y[:fi] *= np.linspace(0, 1, fi)
    y[-fo:] *= np.linspace(1, 0, fo) ** 2
    g = 10 ** (target_db / 20) / peak_rms(y)
    y *= g
    m = np.abs(y).max()
    if m > 0.97:                                             # soft-limit instead of clipping
        y = np.tanh(y / m * 1.6) / np.tanh(1.6) * 0.97
    return y


def shape_loop(x, target_db, xf=1.5, tail=1.0):
    """A loop the game can play gaplessly: [intro] [body] [the first `tail` seconds again]."""
    import numpy as np
    x = x - np.mean(x)
    x = x[int(0.3 * SR): len(x) - int(0.3 * SR)]
    n = int(xf * SR)
    body = x[:-n].copy()
    t = np.linspace(0, np.pi / 2, n)
    body[:n] = body[:n] * np.sin(t) + x[-n:] * np.cos(t)     # the end melts into the start
    rms = float(np.sqrt(np.mean(body * body) + 1e-12))
    body *= 10 ** (target_db / 20) / rms
    m = np.abs(body).max()
    if m > 0.9:
        body *= 0.9 / m
    out = np.concatenate([body, body[: int(tail * SR)]])
    return out, len(body) / SR


def pack(raw_dir, game_dir):
    import numpy as np
    gap = np.zeros(int(0.12 * SR))
    parts, table, loops, t = [gap], {}, {}, len(gap) / SR
    for cid, (secs, _text, _infl, lvl, loop) in CLIPS.items():
        src = os.path.join(raw_dir, cid + '.mp3')
        if not os.path.exists(src):
            print('MISSING', cid)
            continue
        x = decode(src)
        if loop:
            y, period = shape_loop(x, lvl)
            encode(y, os.path.join(game_dir, 'assets', 'audio', cid + '.mp3'), 96)
            loops[cid[4:]] = round(period, 4)
            print(f'{cid:16s} loop {period:6.2f} s  rms {20 * np.log10(np.sqrt(np.mean(y * y))):6.1f} dB')
            continue
        y = shape_shot(x, lvl, 0.42 if cid.startswith(('gun', 'cannon', 'drone')) else 0.72 if 'boom' in cid or cid.startswith(('zone', 'ground', 'bomb_hit')) else 0.6)
        if y is None:
            print('SILENT', cid)
            continue
        lo = float(np.sum(np.abs(np.fft.rfft(y))[: int(200 * len(y) / SR)] ** 2))
        al = float(np.sum(np.abs(np.fft.rfft(y)) ** 2)) + 1e-9
        table[cid] = [round(t, 4), round(len(y) / SR, 4)]
        print(f'{cid:16s} {len(y) / SR:5.2f} s  peak {np.abs(y).max():.2f}  loud {20 * np.log10(peak_rms(y)):6.1f} dB  below 200 Hz {100 * lo / al:4.0f}%')
        parts += [y, gap]
        t += (len(y) + len(gap)) / SR
    encode(np.concatenate(parts), os.path.join(game_dir, 'assets', 'audio', 'sfx_pack.mp3'), 112)
    with open(os.path.join(game_dir, 'js', 'sfx_pack.js'), 'w', newline='\n') as f:
        f.write('// Written by scripts/talonfall/make_sfx.py: do not edit by hand.\n')
        f.write('// SFX: id -> [start, length] in seconds inside assets/audio/sfx_pack.mp3. AMB: looping ambience -> loop length.\n')
        f.write('export const SFX = ' + json.dumps(table, separators=(',', ':')) + ';\n')
        f.write('export const AMB = ' + json.dumps(loops, separators=(',', ':')) + ';\n')
    print(f'pack: {len(table)} effects, {t:.1f} s; {len(loops)} loops')


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'gen':
        gen(sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == 'pack':
        pack(sys.argv[2], sys.argv[3])
    else:
        sys.exit(__doc__)
