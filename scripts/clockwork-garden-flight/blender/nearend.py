"""The near end of the house, for flying round in: the film's lenses all look the other way."""
import bpy, math, random
from mathutils import Vector
import house
from house import X0, X1, Y0, Y1, WALL, EAVE, RIDGE, XC, BAY, PATH, put
from lib import *
def build(st):
    C = bpy.data.collections; sh, gr, pl = C['shell'], C['ground'], st.pl; old = {o.name: o for o in sh.objects}
    # ---- the gable
    def roof(x): t = min(1, abs(x - XC) / ((X1 - X0) / 2)); return EAVE + (RIDGE - EAVE) * math.sin(math.acos(t ** (1 / .82))) ** .92
    b = Build(); V, F, U = [], [], []; n = 14
    for i in range(n + 1):
        x = X0 + (X1 - X0) * i / n; b.add('p', *tube([(x, Y0, 0 if abs(x - XC) < 1 else WALL), (x, Y0, roof(x))], .022 if i % 2 == 0 else .013, 8))
        if i < n:
            xa, xb = x, X0 + (X1 - X0) * (i + 1) / n; zt = min(roof(xa), roof(xb)); k = max(1, round((zt - WALL) / .55))
            for j in range(k): q = len(V); z0, z1 = WALL + (zt - WALL) * j / k, WALL + (zt - WALL) * (j + 1) / k; V += [(xa, Y0, z0), (xb, Y0, z0), (xb, Y0, z1), (xa, Y0, z1)]; F.append((q, q + 1, q + 2, q + 3)); U += [(0, 0), (1, 0), (1, 1), (0, 1)]
    for z, w in ((WALL, .03), (2.1, .03), (2.75, .035)): b.add('p', *tube([(X0, Y0, z), (X1, Y0, z)], w, 8))
    for rr in (.55, .85): b.add('p', *tube([(XC + rr * math.cos(a), Y0 + .02, 2.1 + rr * math.sin(a) * .75) for a in [math.pi * k / 24 for k in range(25)]], .018, 8))
    v, f, _ = b.parts['p']; mesh_obj('iron_near', v, f, bpy.data.materials['iron_paint'], sh, mm=False); mesh_obj('panes_near', V, F, next(o for k, o in old.items() if k.startswith('panes')).data.materials[0], sh, smooth=False, uvs=U, mm=False)
    # doors' lower panels, so the gable stands on something
    b = Build(); brick = next(o for o in gr.objects if o.name.startswith('g_brick')).data.materials[0]
    for s in (-1, 1): house.box(b, 'k', (XC + s * ((X1 - X0) / 4 + .45), Y0, WALL / 2), ((X1 - X0) / 2 - .9, .24, WALL))
    v, f, _ = b.parts['k']; mesh_obj('g_brick_near', v, f, brick, gr, smooth=False, mm=False)
    # ---- planting
    r = random.Random(9); Lb = house.LIB; L, R = (X0 + .3, PATH[0] - .14), (PATH[1] + .14, X1 - .3)
    def bed(items, n, xr, yr, sr, low=False):
        for _ in range(n):
            x, y = r.uniform(*xr), r.uniform(*yr)
            if not low and y > -.75 and abs(x) < .75: continue      # (round the first flower only low things)
            if low and x * x + y * y < .02: continue
            put(pl, r.choice(items), (x, y, .08), r.uniform(0, 6.28), r.uniform(*sr), (r.gauss(0, .08), r.gauss(0, .08)))
    for S in (L, R):
        for a, k, s in (('fern_02', 9, (.7, 1.3)), ('anthurium_botany_01', 8, (.8, 1.4)), ('calathea_orbifolia_01', 9, (.8, 1.3)), ('shrub_01', 30, (.8, 1.45)), ('shrub_04', 10, (.8, 1.4)), ('nettle_plant', 26, (.8, 1.45))): bed(Lb[a], k, S, (Y0 + .25, .25), s)
        for a, k, s in (('celandine_01', 30, (.8, 1.25)), ('shrub_sorrel_01', 44, (.8, 1.4)), ('weed_plant_02', 24, (.8, 1.3))): bed(Lb[a], k, S, (Y0 + .2, .3), s, True)
    for a, k, s in (('celandine_01', 46, (.8, 1.3)), ('shrub_sorrel_01', 60, (.7, 1.15)), ('weed_plant_02', 26, (.6, 1.0))): bed(Lb[a], k, (-1.3, PATH[0] - .1), (.2, 4.2), s, True); bed(Lb[a], k // 2, (PATH[1] + .1, 2.7), (.2, 4.2), s, True)
    for a, k, s in (('shrub_01', 54, (.42, .68)), ('calathea_orbifolia_01', 16, (.5, .72)), ('fern_02', 18, (.5, .8)), ('anthurium_botany_01', 16, (.5, .8)), ('shrub_04', 12, (.4, .6))): bed(Lb[a], k, (-1.75, PATH[0] - .12), (-1.0, 3.6), s, True); bed(Lb[a], k // 3, (PATH[1] + .12, 2.6), (-.5, 3.0), s, True)
    pach = Lb['pachira_aquatica_01']
    for x, y, i, s in ((-1.75, -2.5, 3, 1.25), (3.05, -1.7, 2, 1.5), (3.0, -3.7, 3, 1.2)): put(pl, pach[i], (x, y, .05), r.uniform(0, 6.28), s)
    for y, s, it in ((-.75, 1, 'potted_plant_01'), (-2.55, -1, 'potted_plant_01'), (-3.6, 1, 'potted_plant_01')): put(pl, Lb[it][0], ((PATH[1] + .24) if s > 0 else (PATH[0] - .27), y, .13), r.uniform(0, 6.28), r.uniform(.9, 1.1))
    shr = Lb['shrub_01'] + Lb['shrub_04']
    for x, y in ((X0 + .95, Y0 + .05), (X1 - .95, Y0 + .05), (X0 + .95, Y0 + BAY), (X1 - .95, Y0 + BAY)):
        for j in range(24): a = r.uniform(0, 6.28); z = .2 + 3.1 * (j / 24) ** 1.15; put(pl, r.choice(shr), (x + .05 * math.cos(a), y + .05 * math.sin(a), z), r.uniform(0, 6.28), r.uniform(.55, .95) * (1.15 - .1 * z), (r.uniform(.5, 1.5), 0))
    for y in (Y0 + BAY, Y0 + 2 * BAY):
        for x in (XC - .95, XC + .95):
            z = r.uniform(2.55, 2.8); b = Build(); b.add('p', *lathe([(0, .02), (.05, .13), (.14, .19), (.2, .2)], (x, y, z - .2), (0, 0, 1), 20)); [b.add('p', *tube([(x + .19 * math.cos(a), y + .19 * math.sin(a), z), (x, y, z + .5)], .003, 5)) for a in (0, 2.1, 4.2)]; b.add('p', *tube([(x, y, z + .5), (x, y, 3.72)], .003, 5)); v, f, _ = b.parts['p']; mesh_obj('basket', v, f, bpy.data.materials['iron_paint'], pl, mm=False)
            for _ in range(3): put(pl, r.choice(Lb['fern_02']), (x, y, z - .02), r.uniform(0, 6.28), r.uniform(.6, .85), (r.gauss(0, .25), r.gauss(0, .25)))
    # greenery beyond the glass at this end
    for _ in range(26): put(pl, r.choice(shr), (r.uniform(-7.5, 9), r.uniform(-27, -11), -.12), r.uniform(0, 6.28), r.uniform(2.6, 4.6))
    for _ in range(10): put(pl, r.choice(pach[2:]), (r.uniform(-7, 9), r.uniform(-29, -15), -.12), r.uniform(0, 6.28), r.uniform(1.3, 2.1))
    print('NEAR END', len(pl.objects))
