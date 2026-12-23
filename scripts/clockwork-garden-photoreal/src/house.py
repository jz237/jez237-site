"""The glasshouse: painted cast iron, old panes set by hand, brick, flagstones, beds, and scanned planting. Metres; the house runs along +Y."""
import bpy, math, random, os
import numpy as np
from mathutils import Vector, Matrix, noise, Euler
from lib import *
import render_setup as rs
X0, X1, Y0, Y1, WALL, EAVE, RIDGE = -2.3, 3.7, -4.2, 21.0, 0.72, 2.75, 5.0
XC = (X0 + X1) / 2; BAY = 2.52; BAR = 0.42; PATH = (0.62, 1.72)

def tex_material(asset, scale=1.0, tint=None, wet=0.0, name=None, grey=0.0):
    """A Poly Haven surface, box-projected from world position so nothing needs UVs."""
    d = os.path.join(rs.ASSETS, asset, 'textures'); fs = os.listdir(d); m = Mat(name or asset)
    def img(keys, data):
        f = next((f for f in fs if any(k in f.lower() for k in keys) and f.lower().endswith(('.jpg', '.png', '.exr'))), None)
        if not f: return None
        i = bpy.data.images.load(os.path.join(d, f), check_existing=True)
        if data: i.colorspace_settings.name = 'Non-Color'
        g = m.n('NewGeometry'); mp = m.n('Mapping'); m.t.links.new(g.outputs['Position'], mp.inputs[0]); mp.inputs['Scale'].default_value = (scale,) * 3
        return m.n('TexImage', {'Vector': mp.outputs[0]}, image=i, projection='BOX', projection_blend=0.25).outputs[0]
    col = img(('diff', 'col'), False); rough = img(('rough', 'arm'), True); disp = img(('disp',), True)
    if grey:       # worn bare stone, the moss keeping to its patches
        bw = m.n('RGBToBW', {0: col}).outputs[0]; gp = m.n('NewGeometry').outputs['Position']; col = m.mix(m.rng(m.noise(gp, 2.6, 6, .65), .36, .60, grey, .15), col, m.mix(1.0, m.ramp(bw, [(0, (0, 0, 0)), (1, (1, 1, 1))]), (1.15, 1.02, .88), 'MULTIPLY'))
    if tint: col = m.mix(1.0, col, tint, 'MULTIPLY')
    g = m.n('NewGeometry').outputs['Position']; w = m.rng(m.noise(g, 1.3, 4), 0.42, 0.62, 0, wet); up = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Normal']}).outputs[2]
    w = m.math('MULTIPLY', w, m.rng(up, .5, .95, 0, 1))
    col = m.mix(w, col, m.mix(1.0, col, (.42, .42, .42), 'MULTIPLY')); r = m.mix(w, rough if rough else (.7, .7, .7), (.10, .10, .10))
    nb = m.bump(disp, 0.8, 0.012) if disp else None
    k = {'Base Color': col, 'Roughness': r}; 
    if nb: k['Normal'] = nb
    return m.done(m.n('BsdfPrincipled', k))

def paint_material():
    m = Mat('iron_paint'); P = m.n('NewGeometry').outputs['Position']; big = m.noise(P, 2.2, 6, .62); mid = m.noise(P, 17, 7, .66); fine = m.noise(P, 120, 4)
    ch = m.math('ADD', m.math('MULTIPLY', big, .5), m.math('MULTIPLY', mid, .5)); chip = m.rng(ch, .575, .60, 0, 1, True); halo = m.rng(ch, .50, .60, 0, 1, True)
    paint = m.mix(m.rng(big, .3, .7, 0, 1), (.060, .095, .070), (.030, .055, .042)); paint = m.mix(m.math('MULTIPLY', halo, .55), paint, (.20, .12, .06))
    rust = m.mix(m.rng(fine, .35, .65, 0, 1), (.15, .058, .022), (.055, .028, .017)); col = m.mix(chip, paint, rust)
    nb = m.bump(m.math('SUBTRACT', m.math('MULTIPLY', fine, .3), chip), .7, .0012)
    return m.done(m.n('BsdfPrincipled', {'Base Color': col, 'Roughness': m.rng(chip, 0, 1, .42, .85), 'Normal': nb}))

def glass_material():
    m = Mat('pane'); uv = m.n('TexCoord').outputs['UV']; s = m.n('SeparateXYZ', {0: uv}); g = m.n('NewGeometry').outputs['Position']
    wav = m.noise(g, 5.5, 2, .4); nb = m.bump(wav, .22, .006); lw = m.n('LayerWeight', {'Blend': .28, 'Normal': nb})
    st = m.n('Mapping'); m.t.links.new(g, st.inputs[0]); st.inputs['Scale'].default_value = (9, 9, 1.1); streak = m.noise(st.outputs[0], 1.4, 6, .65); blotch = m.noise(g, 1.7, 5, .6)
    low = m.rng(s.outputs[1], .0, .28, 1, 0, True); side = m.rng(m.math('ABSOLUTE', m.math('SUBTRACT', s.outputs[0], .5)), .40, .5, 0, 1, True)
    dirt = m.math('ADD', m.math('MULTIPLY', m.math('MAXIMUM', low, side), m.rng(streak, .3, .65, .06, .55)), m.math('MULTIPLY', m.rng(streak, .50, .78, 0, .26), m.rng(blotch, .4, .65, .3, 1)), clamp=True); dirt = m.math('ADD', dirt, .012, clamp=True)
    clear = m.n('MixShader', {0: lw.outputs['Fresnel'], 1: m.n('BsdfTransparent', {'Color': (.93, .965, .94)}).outputs[0], 2: m.n('BsdfGlossy', {'Roughness': .03, 'Normal': nb}).outputs[0]})
    dc = m.mix(m.rng(blotch, .4, .6, 0, 1), (.30, .33, .20), (.46, .43, .33)); grime = m.n('MixShader', {0: .6, 1: m.n('BsdfDiffuse', {'Color': dc}).outputs[0], 2: m.n('BsdfTranslucent', {'Color': dc}).outputs[0]})
    return m.done(m.n('MixShader', {0: dirt, 1: clear.outputs[0], 2: grime.outputs[0]}))

def profile(side, n=10):
    """The roof's curve from the eave to the ridge."""
    xe = X0 if side < 0 else X1; return [Vector((XC + (xe - XC) * math.cos(t) ** .82 if t < math.pi / 2 - 1e-6 else XC, 0, EAVE + (RIDGE - EAVE) * math.sin(t) ** .92)) for t in [math.pi / 2 * k / n for k in range(n + 1)]]

def box(b, mat, c, s, rot=None):
    c = Vector(c); V = [Vector((x * s[0] / 2, y * s[1] / 2, z * s[2] / 2)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; V = [tuple(c + (rot @ v if rot else v)) for v in V]
    b.add(mat, V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], False)

def shell(c):
    r = random.Random(11); M = {'paint': paint_material(), 'pane': glass_material()}; b = Build(); panes = ([], [], [])
    ys = [Y0 + BAR * k for k in range(int((Y1 - Y0) / BAR) + 1)]
    def pane(a, b_, y, y2):
        if r.random() < .012: return
        n = len(panes[0]); jit = lambda: Vector((r.gauss(0, .0022), 0, r.gauss(0, .0022)))
        for p, yy in ((a, y), (a, y2), (b_, y2), (b_, y)): q = p + jit(); panes[0].append((q.x, yy, q.z))
        panes[1].append((n, n + 1, n + 2, n + 3)); panes[2].extend([(0, 0), (1, 0), (1, 1), (0, 1)])
    for s in (-1, 1):
        xe = X0 if s < 0 else X1; pf = profile(s); up = [Vector((xe, 0, WALL + (EAVE - WALL) * k / 3)) for k in range(4)]
        for k, y in enumerate(ys):
            main = abs(((y - Y0) / BAY) - round((y - Y0) / BAY)) < .01; w = .034 if main else .011
            b.add('paint', *tube([(xe, y, WALL), (xe, y, EAVE)] + [(p.x, y, p.z) for p in pf[1:]], w, 6 if not main else 10))
            if k < len(ys) - 1:
                for i in range(3): pane(up[i], up[i + 1], y, ys[k + 1])
                for i in range(len(pf) - 1): pane(pf[i], pf[i + 1], y, ys[k + 1])
        for z, w in ((WALL + .02, .035), (EAVE, .05), (WALL + (EAVE - WALL) * .62, .018)): b.add('long', *tube([(xe, Y0, z), (xe, Y1, z)], w, 8))
        for i in (3, 6): b.add('long', *tube([(pf[i].x, Y0, pf[i].z), (pf[i].x, Y1, pf[i].z)], .022, 8))
    b.add('long', *tube([(XC, Y0, RIDGE), (XC, Y1, RIDGE)], .06, 10))
    # columns down both edges of the path's nave, with arched braces, scrolls and a tie across
    for k in range(int((Y1 - Y0) / BAY) + 1):
        y = Y0 + BAY * k
        for s, x in ((-1, X0 + .95), (1, X1 - .95)):
            if abs(y) < 1.6 and s < 0: continue      # (none in front of the lens)
            zt = 3.72; b.add('paint', *lathe([(0, .10), (.05, .10), (.09, .072), (.5, .062), (.52, .074), (.56, .074), (.58, .055), (2.6, .046), (2.62, .062), (2.68, .066), (2.70, .05), (2.78, .085), (2.84, .09), (2.86, .04), (zt, .04)], (x, y, 0), (0, 0, 1), 20))
            for dy in (-1, 1): b.add('paint', *tube(bezier((x, y, 2.8), (x, y + dy * .12, 3.3), (x, y + dy * .55, 3.66), (x, y + dy * 1.26, 3.70), 16), .02, 8))
            for dx in (-1, 1):
                sc = [Vector((x + dx * (.30 + (.21 - .0065 * t) * math.cos(t * .33 + 2.6)), y, 3.22 + (.21 - .0065 * t) * math.sin(t * .33 + 2.6))) for t in range(30)]; b.add('paint', *tube(sc, [.016 - .0003 * t for t in range(30)], 8))
            b.add('paint', *tube(bezier((x, y, 2.85), (x - s * .1, y, 3.6), (x - s * .8, y, 4.28), (XC, y, 4.42), 24), .026, 8))
        b.add('paint', *tube([(X0 + .95, y, zt), (X1 - .95, y, zt)], .016, 8)); b.add('paint', *tube([(XC, y, zt), (XC, y, RIDGE)], .012, 8))
    for x in (X0 + .95, X1 - .95): b.add('long', *tube([(x, Y0, 3.72), (x, Y1, 3.72)], .026, 8))
    # the far gable: mullions, rails and a pair of doors with a fanlight
    def roof(x): 
        t = min(1, abs(x - XC) / ((X1 - X0) / 2)); return EAVE + (RIDGE - EAVE) * math.sin(math.acos(t ** (1 / .82))) ** .92
    n = 14
    for i in range(n + 1):
        x = X0 + (X1 - X0) * i / n; b.add('paint', *tube([(x, Y1, 0 if abs(x - XC) < 1 else WALL), (x, Y1, roof(x))], .022 if i % 2 == 0 else .013, 8))
        if i < n:
            xa, xb = x, X0 + (X1 - X0) * (i + 1) / n; zt = min(roof(xa), roof(xb)); k = max(1, round((zt - WALL) / .55))
            for j in range(k):
                q = len(panes[0]); z0, z1 = WALL + (zt - WALL) * j / k, WALL + (zt - WALL) * (j + 1) / k; panes[0].extend([(xa, Y1, z0), (xb, Y1, z0), (xb, Y1, z1), (xa, Y1, z1)]); panes[1].append((q, q + 1, q + 2, q + 3)); panes[2].extend([(0, 0), (1, 0), (1, 1), (0, 1)])
    for z, w in ((WALL, .03), (2.1, .03), (2.75, .035)): b.add('paint', *tube([(X0, Y1, z), (X1, Y1, z)], w, 8))
    for rr in (.55, .85): b.add('paint', *tube([(XC + rr * math.cos(a), Y1 - .02, 2.1 + rr * math.sin(a) * .75) for a in [math.pi * k / 24 for k in range(25)]], .018, 8))
    for m, (V, F, S) in b.parts.items():
        o = mesh_obj('iron', V, F, M['paint'], c, mm=False)
        if m == 'long': o.visible_shadow = False      # (a bar the length of the house throws one long sheet of shade through the haze)
    mesh_obj('panes', panes[0], panes[1], M['pane'], c, smooth=False, uvs=panes[2], mm=False)

def ground(c):
    r = random.Random(5); brick = tex_material('mossy_brick', .62, (1.25, 1.12, 1.0)); stone = tex_material('concrete_moss', .8, (1.0, .98, .95), wet=.9, name='flag', grey=.95); soil = tex_material('forest_leaves_03', .75, (.36, .31, .27), wet=.35)
    b = Build()
    for x in (X0, X1): box(b, 'brick', (x, (Y0 + Y1) / 2, WALL / 2), (.24, Y1 - Y0, WALL)); box(b, 'stone', (x, (Y0 + Y1) / 2, WALL + .03), (.32, Y1 - Y0, .06))
    for s in (-1, 1): box(b, 'brick', (XC + s * ((X1 - X0) / 4 + .45), Y1, WALL / 2), ((X1 - X0) / 2 - .9, .24, WALL))
    for x in PATH: box(b, 'brick', (x, (Y0 + Y1) / 2, .06), (.10, Y1 - Y0, .24))
    y = Y0
    while y < Y1 + 3:
        d = r.uniform(.45, .8); cuts = [PATH[0] + .05, PATH[0] + .05 + r.uniform(.38, .66), PATH[1] - .05]
        for i in range(2): box(b, 'stone', ((cuts[i] + cuts[i + 1]) / 2, y + d / 2, -.03 + r.uniform(-.004, .004)), (cuts[i + 1] - cuts[i] - .012, d - .012, .08), Euler((r.gauss(0, .006), r.gauss(0, .006), r.gauss(0, .004))).to_matrix())
        y += d
    M = {'brick': brick, 'stone': stone}
    for k, (V, F, S) in b.parts.items():
        o = mesh_obj('g_' + k, V, F, M[k], c, smooth=False, mm=False); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .008; bv.segments = 3
    for x0, x1 in ((X0, PATH[0]), (PATH[1], X1)):
        nx, ny = 40, 320; V = [(x0 + (x1 - x0) * i / nx, Y0 + (Y1 - Y0) * j / ny, .10 + .10 * noise.noise((x0 + i * .07, j * .1, 2)) + .03 * noise.noise((i * .3, j * .3, 7))) for j in range(ny + 1) for i in range(nx + 1)]
        mesh_obj('soil', V, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], soil, c, mm=False)
    # the walled garden outside: old brick on three sides, so the glass looks onto something
    w = Build()
    for c0, sz in (((-9.0, 2, 1.45), (.4, 68, 3.1)), ((10.5, 2, 1.45), (.4, 68, 3.1)), ((.7, -31, 1.45), (20, .4, 3.1)), ((.7, 35.5, 1.45), (20, .4, 3.1))): box(w, 'brick', c0, sz); box(w, 'stone', (c0[0], c0[1], 3.05), (sz[0] + .16, sz[1] + .1, .12))
    for k, (V, F, S) in w.parts.items(): mesh_obj('wall_' + k, V, F, M[k], c, smooth=False, mm=False)
    lawn = Mat('lawn'); g = lawn.n('NewGeometry').outputs['Position']; mesh_obj('lawn', [(-60, -60, -.12), (60, -60, -.12), (60, 90, -.12), (-60, 90, -.12)], [(0, 1, 2, 3)], lawn.done(lawn.n('BsdfDiffuse', {'Color': lawn.mix(lawn.ramp(lawn.noise(g, 38), [(.36, (1, 1, 1)), (.62, (0, 0, 0))]), lawn.mix(lawn.noise(g, 1.5), (.018, .034, .008), (.045, .060, .016)), (.008, .014, .004))})), c, mm=False)

def leaf_fix(mat):
    """The scans' leaves ship opaque or nearly so: let light through them."""
    t = mat.node_tree
    if not t: return
    p = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None); out = next((n for n in t.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
    if not p or not out or any(n.type == 'BSDF_TRANSLUCENT' for n in t.nodes): return
    bc = p.inputs['Base Color']
    if not bc.is_linked: return
    p.inputs['Specular IOR Level'].default_value = .10; rg = p.inputs['Roughness']      # (as shipped they glare white in a low sun)
    if rg.is_linked:
        q = rg.links[0].from_socket; mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .58; mr.inputs[4].default_value = 1.0; t.links.new(q, mr.inputs[0]); t.links.new(mr.outputs[0], rg)
    src = bc.links[0].from_socket; tr = t.nodes.new('ShaderNodeBsdfTranslucent'); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (1.5, 1.65, .55, 1); t.links.new(src, mx.inputs[6]); t.links.new(mx.outputs[2], tr.inputs[0])
    s = t.nodes.new('ShaderNodeMixShader'); s.inputs[0].default_value = .38; t.links.new(p.outputs[0], s.inputs[1]); t.links.new(tr.outputs[0], s.inputs[2]); last = s.outputs[0]
    al = p.inputs['Alpha']
    if al.is_linked:
        a = al.links[0].from_socket; tp = t.nodes.new('ShaderNodeBsdfTransparent'); s2 = t.nodes.new('ShaderNodeMixShader'); t.links.new(a, s2.inputs[0]); t.links.new(tp.outputs[0], s2.inputs[1]); t.links.new(last, s2.inputs[2]); last = s2.outputs[0]
        for l in list(al.links): t.links.remove(l)
        al.default_value = 1
    t.links.new(last, out.inputs[0])

LIB = {}
def load(asset, groups, scale=1.0, leaves=True):
    """groups: lists of object names that belong together. Each becomes a hidden collection to instance."""
    f = os.path.join(rs.ASSETS, asset, asset + '.blend'); names = [n for g in groups for n in g]
    with bpy.data.libraries.load(f, link=False) as (src, dst): dst.objects = [n for n in src.objects if n in names]
    have = {o.name.split('.0')[0] if o.name not in names else o.name: o for o in dst.objects if o}; out = []
    for g in groups:
        c = bpy.data.collections.new(asset + '_' + g[0]); base = have[g[0]].location.copy()
        for n in g:
            o = have[n]; o.parent = None; o.location = o.location - base; c.objects.link(o)
            for md in list(o.modifiers):
                if md.type == 'SUBSURF': md.levels = md.render_levels = min(1, md.render_levels)
            if leaves:
                for sl in o.material_slots:
                    if sl.material and 'pot' != sl.material.name[-3:] and 'bark' not in sl.material.name: leaf_fix(sl.material)
        out.append((c, scale))
    LIB[asset] = out; return out

def put(c, item, loc, yaw=0.0, s=1.0, tilt=(0, 0)):
    col, k = item; e = bpy.data.objects.new(col.name + '_i', None); e.instance_type = 'COLLECTION'; e.instance_collection = col; e.empty_display_size = .05
    e.matrix_world = Matrix.LocRotScale(Vector(loc), Euler((tilt[0], tilt[1], yaw)), Vector((s * k,) * 3)); c.objects.link(e); return e

def planting(c, quick=False):
    r = random.Random(21); g1 = lambda p, ks, suf='': [[f'{p}_{k}{suf}'] for k in ks]
    fern = load('fern_02', g1('fern_02', 'abcd'), 1.0); anth = load('anthurium_botany_01', [['anthurium_botany_01_a'], ['anthurium_botany_01_b'], ['anthurium_botany_01_c'], ['anthurium_botany_04_d']], 1.0)
    cal = load('calathea_orbifolia_01', g1('calathea_orbifolia_01', 'abc'), 1.5); net = load('nettle_plant', g1('nettle_plant', ['tall_a', 'tall_b', 'medium_a', 'medium_b'], '_LOD0'), 1.6); shr = load('shrub_01', g1('shrub_01', 'abcdh', '_LOD1'), 1.6)
    sh4 = load('shrub_04', g1('shrub_04', 'abcd', '_LOD1'), 1.8); weed = load('weed_plant_02', g1('weed_plant_02', 'abcde', '_LOD0'), 1.2); sor = load('shrub_sorrel_01', g1('shrub_sorrel_01', 'abcde'), 1.6); cel = load('celandine_01', g1('celandine_01', 'abcde', '_LOD1'), 1.1)
    pach = load('pachira_aquatica_01', [[f'pachira_aquatica_01_leaves_{k}', f'pachira_aquatica_01_bark_{k}'] for k in 'abcd'], 1.5); pot = load('planter_pot_clay', [['planter_pot_clay']], 1.0, False)
    p1 = load('potted_plant_01', [[f'potted_plant_01_{k}' for k in ('pot', 'leaves', 'stem', 'pebbles')]], 1.0); p2 = load('potted_plant_02', [[f'potted_plant_02_{k}' for k in ('pot', 'leaves', 'dirt')]], 1.0)
    clear = lambda x, y, m: (x - 0) ** 2 + (y - 0) ** 2 < m * m or (y < .02 and abs(x) < .5)       # room for the bloom and the lens
    def bed(items, n, xr, yr, sr, z=.08, keep=.45):
        for _ in range(n):
            x, y = r.uniform(*xr), r.uniform(*yr)
            if clear(x, y, keep): continue
            put(c, r.choice(items), (x, y, z), r.uniform(0, 6.28), r.uniform(*sr), (r.gauss(0, .08), r.gauss(0, .08)))
    L, R = (X0 + .3, PATH[0] - .12), (PATH[1] + .12, X1 - .3)
    for S in (L, R):
        bed(fern, 46, S, (.9, Y1 - .5), (.7, 1.35), keep=.8); bed(anth, 40, S, (.7, Y1 - .5), (.8, 1.5), keep=.75); bed(cal, 46, S, (.6, Y1 - .5), (.8, 1.4), keep=.7); bed(shr, 150, S, (.3, Y1 - .5), (.8, 1.5), keep=.45); bed(sh4, 50, S, (.3, Y1), (.8, 1.5), keep=.45); bed(net, 120, S, (.2, 12), (.8, 1.6), keep=.42)
        bed(cel, 90, S, (-.4, 12), (.7, 1.2), keep=.3); bed(sor, 110, S, (-.5, 7), (.8, 1.5), keep=.15); bed(weed, 60, S, (-.4, 10), (.8, 1.5), keep=.25)
    for x, y, i, s in ((-1.75, 1.9, 3, 1.25), (-1.3, 4.6, 2, 1.7), (-1.7, 7.6, 3, 1.35), (-1.2, 11, 3, 1.25), (-1.6, 15, 3, 1.4), (3.1, 3.2, 2, 1.6), (3.05, 6.4, 3, 1.25), (2.7, 9.8, 2, 1.9), (3.1, 13.5, 3, 1.35), (2.8, 17.5, 3, 1.3), (-1.0, 18.5, 2, 1.8)): put(c, pach[i], (x, y, .05), r.uniform(0, 6.28), s)
    # shrubs and small trees between the glass and the wall
    for k in range(120):
        s = -1 if k % 2 else 1; x = r.uniform(-8.3, -4.6) if s < 0 else r.uniform(5.9, 9.8); y = r.uniform(-14, 34); put(c, r.choice(shr + sh4), (x, y, -.12), r.uniform(0, 6.28), r.uniform(2.6, 4.6))
    for k in range(34):
        s = -1 if k % 2 else 1; x = r.uniform(-8.0, -6.2) if s < 0 else r.uniform(7.2, 9.6); put(c, r.choice(pach[2:]), (x, r.uniform(-8, 33), -.12), r.uniform(0, 6.28), r.uniform(1.3, 2.1))
    for k in range(16): put(c, r.choice(pach[2:] + shr), (r.uniform(-7, 8.5), r.uniform(26, 34), -.12), r.uniform(0, 6.28), r.uniform(1.5, 2.4))
    for k in range(9):      # pots along the path's edge
        y = 1.15 + k * 1.75 + r.uniform(-.25, .25); s = 1 if k % 2 else -1; x = PATH[1] + .02 if s > 0 else PATH[0] - .05; it = (p2 if k % 3 == 0 else p1)[0]; put(c, it, (x + s * .22, y, .13), r.uniform(0, 6.28), r.uniform(.85, 1.1))
    for k in range(int((Y1 - Y0) / BAY)):  # hanging baskets of fern from the ties
        y = Y0 + BAY * (k + .0)
        if y < 1.8: continue
        for x in (XC - .95, XC + .95):
            z = r.uniform(2.55, 2.8); b = Build(); b.add('p', *lathe([(0, .02), (.05, .13), (.14, .19), (.2, .2)], (x, y, z - .2), (0, 0, 1), 20)); [b.add('p', *tube([(x + .19 * math.cos(a), y + .19 * math.sin(a), z), (x, y, z + .5)], .003, 5)) for a in (0, 2.1, 4.2)]; b.add('p', *tube([(x, y, z + .5), (x, y, 3.72)], .003, 5))
            V, F, S = b.parts['p']; mesh_obj('basket', V, F, bpy.data.materials['iron_paint'], c, mm=False)
            for _ in range(3): put(c, r.choice(fern), (x, y, z - .02), r.uniform(0, 6.28), r.uniform(.6, .85), (r.gauss(0, .25), r.gauss(0, .25)))
    for x in (X0 + .95, X1 - .95):     # climbers up the columns
        for k in range(int((Y1 - Y0) / BAY) + 1):
            y = Y0 + BAY * k
            if y < 1.6 or r.random() < .25: continue
            for j in range(26): a = r.uniform(0, 6.28); z = .2 + 3.3 * (j / 26) ** 1.15; put(c, r.choice(shr + sh4), (x + .05 * math.cos(a), y + .05 * math.sin(a), z), r.uniform(0, 6.28), r.uniform(.55, .95) * (1.15 - .1 * z), (r.uniform(.5, 1.5), 0))
