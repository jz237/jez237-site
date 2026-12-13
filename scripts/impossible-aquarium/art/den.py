"""Bake the octopus' soft head, eye sockets and mantle, and a small signed
distance volume of the actual den for its arms. Units are metres."""
from pathlib import Path
import struct
import gzip
import subprocess
import numpy as np
from scipy import ndimage as ndi
from skimage.measure import marching_cubes

out = Path(__file__).resolve().parents[1] / 'src' / 'data'
rng = np.random.default_rng(30231)


def contact():
    # Transform the *display* triangles into the local frame of the den.
    data = gzip.decompress((out/'stone.gz').read_bytes())
    n, nf = struct.unpack_from('<II', data)
    p = np.frombuffer(data, '<i2', 3*n, 8).reshape(3, -1).T/5200.
    t = np.frombuffer(data, 'i1', 2*n, 8+6*n).reshape(2, -1).T/127.
    normals = np.column_stack([t, 1-np.abs(t).sum(1)])
    neg = normals[:, 2] < 0
    normals[neg, :2] = (1-np.abs(t[neg, ::-1])) * np.where(t[neg] < 0, -1, 1)
    normals /= np.linalg.norm(normals, axis=1)[:, None]
    diff = np.frombuffer(data, 'u1', 12*nf, 8+9*n).reshape(4, -1).T.copy()
    triangles = np.cumsum(diff.view('<i4')).reshape(-1, 3)
    origin = np.array([-2.84, -2.57, 2.17])
    c, s = np.cos(.79), np.sin(.79)
    axes = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    p = (p-origin) @ axes
    normals = normals @ axes
    # Each near-surface sample uses the closest point on the triangle, with
    # a normal interpolated at the closest point to sign the distance.
    pitch = .014
    lower = np.array([-.63, -.644, -.532])
    shape = np.array([91, 79, 105])
    upper = lower + (shape-1)*pitch
    band = .084
    mag = np.full(shape, 1.e3)
    signed = np.zeros(shape)
    centre = np.indices(shape).transpose(1, 2, 3, 0) * pitch + lower
    tiles = (p[triangles].min(1)<upper+band).all(1) & (p[triangles].max(1)>lower-band).all(1)
    print('Den triangles', tiles.sum(), flush=True)

    def dot(a, b):
        return (a*b).sum(-1)

    for ids in triangles[tiles]:
        abc = p[ids]
        a, b, c = abc
        normal_a, normal_b, normal_c = normals[ids]
        lo = np.maximum(0, np.floor((abc.min(0)-band-lower)/pitch).astype(int))
        hi = np.minimum(shape, np.ceil((abc.max(0)+band-lower)/pitch).astype(int)+1)
        sl = tuple(map(slice, lo, hi))
        q = centre[sl]-a
        e, f = b-a, c-a
        A, B, C = dot(e, e), dot(e, f), dot(f, f)
        L = max(1.e-16, A*C-B*B)
        du, dv = dot(q, e), dot(q, f)
        u, v = (du*C-dv*B)/L, (dv*A-du*B)/L
        # For points outside the face, compare projections onto all three edges.
        outside = (u<0)|(v<0)|(u+v>1)
        w = np.clip(du/A, 0, 1)
        x = np.clip(dv/C, 0, 1)
        y = np.clip((dv-du+A-B)/(A+C-2*B), 0, 1)
        m1 = A*w*w-2*w*du
        m2 = C*x*x-2*x*dv
        m3 = A*(1-y)**2+2*B*(1-y)*y+C*y*y-2*(du*(1-y)+dv*y)
        third = m3<np.minimum(m1, m2)
        u = np.where(outside, np.where(third, 1-y, np.where(m1<m2, w, 0)), u)
        v = np.where(outside, np.where(third, y, np.where(m1<m2, 0, x)), v)
        side = q - u[..., None]*e - v[..., None]*f
        d = dot(side, side)
        winning = d<mag[sl]
        if not np.any(winning):
            continue
        nu = normal_a+(normal_b-normal_a)*u[..., None]+(normal_c-normal_a)*v[..., None]
        mag[sl][winning] = d[winning]
        signed[sl][winning] = np.where(dot(side, nu)[winning]>0, 1., -1.)*np.sqrt(d[winning])
    far = mag>band*band
    nearest = ndi.distance_transform_edt(far, return_distances=False, return_indices=True)
    signed[far] = np.sign(signed[tuple(nearest[:, far])])*band
    # Smooth unresolved sub-cell pores. One unit of the packed field is 0.7 mm.
    signed = ndi.gaussian_filter(signed, .43)
    encoded = np.round(signed/.0007).clip(-120, 120).astype('i1')
    header = struct.pack('<IIIffff', *shape, pitch, *lower)
    return header + encoded.tobytes()


def head():
    pitch = .00225
    lo = np.array([-.171, -.079, -.349], 'f')
    shape = (153, 149, 218)
    x, y, z = np.ogrid[tuple(slice(0, n) for n in shape)]
    x, y, z = [a.astype('f')*pitch+l for a, l in zip((x, y, z), lo)]
    field = np.ones(shape, 'f')

    def ball(x0, y0, z0, a, b, c, smoothing, lean=0, cut=False, tilt=0):
        # Blended ellipsoidal muscles. Negative brushes cut the mantle seam,
        # paired orbital folds and the opening behind the siphon.
        nonlocal field
        xx, yy, zz = x-x0, y-y0, z-z0
        d = (np.sqrt(((xx-tilt*yy)/a)**2+((yy-lean*zz)/b)**2+(zz/c)**2)-1.)*min(a, b, c)
        if cut:
            field *= -1
        field = np.minimum(d, field) - np.maximum(0., smoothing-abs(d-field))**2/(4*smoothing)
        if cut:
            field *= -1

    # Broad mantle behind a narrower collar. The eyes sit high on opposite
    # sides of the head, framed by a fleshy raised brow and a pair of horns.
    ball(-.004, .108, -.153, .112, .099, .161, .009, lean=-.171)
    ball(.003, .084, -.071, .089, .065, .107, .023)
    ball(0., .082, -.003, .106, .077, .089, .026)
    ball(0., .034, .011, .099, .077, .083, .035, lean=-.21)
    ball(0., .005, .001, .106, .048, .096, .021)
    ball(.002, .101, .018, .089, .053, .059, .016)
    for side in (-1, 1):
        ball(side*.07, .126, .026, .045, .043, .047, .024)
        ball(side*.075, .145, .038, .037, .029, .034, .012)
        ball(side*.078, .17, .025, .016, .021, .018, .010, tilt=.18*side)
        ball(side*.079, .184, .022, .008, .016 if side>0 else .013, .009, .007, tilt=-.26*side)
        ball(side*.061, .166, .043, .009, .013, .013, .008, tilt=-.18*side)
        # The high fold breaks into pointed papillae. Keep them attached
        # right down into the muscle so the brow can flatten as a unit.
        ball(side*.084, .164, .046, .011, .013, .009, .006, lean=-.23)
        ball(side*.087, .171, .047, .0057, .011 if side<0 else .008, .005, .004, tilt=.23*side)
        ball(side*.054, .163, .022, .014, .011, .014, .008, lean=.22)
        ball(side*.052, .171, .021, .0081, .0094, .0062, .006, tilt=-.52*side)
        ball(side*.069, .178, .009, .009, .012, .013, .005, lean=-.42)
        ball(side*.066, .112, -.006, .042, .036, .055, .017)
        ball(side*.083, .123, .052, .028, .023, .028, .0023, cut=True)
        ball(side*.1, .074, -.058, .027, .035, .022, .006, cut=True, lean=.63)
    # Coarse chromatophore regions rest on a field of fine, asymmetric papillae.
    def fractal(scale):
        a = rng.standard_normal(np.maximum(3, np.rint(np.array(shape)*pitch/scale).astype(int))).astype('f')
        return ndi.zoom(a, np.array(shape)/np.array(a.shape), order=2, mode='reflect')

    eye = ((np.abs(x)-.083)**2+(y-.123)**2+(z-.052)**2)**.5
    fade = np.clip((eye-.028)/.021, 0., 1.)
    rough = .0024*fractal(.033)+.00168*fractal(.014)+.00088*fractal(.0062)
    density = fractal(.013)
    raised = np.clip(density-.19, 0., 2.)
    field -= (rough + .00249*raised**1.7) * fade
    field -= .00054*fractal(.0045)
    occ, k = ndi.label(field<0)
    field[(occ>0)&(occ!=np.argmax(np.bincount(occ.ravel())[1:])+1)] = .002
    field = ndi.gaussian_filter(field, .515)
    for axis in range(3):
        assert field.take([0, -1], axis=axis).min()>0., "Clipped silhouette"
    verts, faces, _, _ = marching_cubes(field, level=0, allow_degenerate=False)
    source = struct.pack('<II', len(verts), 61300)+verts.astype('<f4').tobytes()+faces.astype('<u4').tobytes()
    compacted = subprocess.check_output(['node', str(Path(__file__).with_name('reduce.mjs'))], input=source)
    used, remap = np.unique(np.frombuffer(compacted, dtype='<u4'), return_inverse=True)
    assert len(used)<65535, 'Octopus head exceeds the 16-bit index limit'
    v0 = verts[used]
    f = remap.reshape((-1, 3))
    edges = np.sort(np.concatenate([f[:, [j, (j+1)%3]] for j in range(3)]), axis=1)
    _, counts = np.unique(edges, axis=0, return_counts=True)
    assert np.all(counts==2), 'Missing or shared faces'
    def at(g):
        return ndi.map_coordinates(g, v0.T, order=1)
    grad = np.array([at(a) for a in np.gradient(field)]).T
    grad /= np.maximum(.000001, np.linalg.norm(grad, axis=1))[:, None]
    ao = np.ones(len(v0))
    for blur, weight in [(2.5,.63), (6.,.71), (15.,.52)]:
        density = ndi.gaussian_filter((field<0).astype('f'), blur)
        hood = ndi.map_coordinates(density, (v0+grad*blur*.83).T, order=1)
        ao -= weight*np.clip(hood-.185, -.032, .5)
    papilla = np.clip(at(raised*fade)*.51, 0., 1.)
    pos = (v0*pitch+lo)
    coord = np.rint(pos*80000.).astype('<i2')
    # Keep nearly coincident crossings on different grid edges distinct.
    delta = v0-np.rint(v0)
    corner = np.all(coord==np.rint((np.rint(v0)*pitch+lo)*80000.), axis=1)
    ids = np.flatnonzero(corner)
    axis = np.argmax(abs(delta[ids]), axis=1)
    coord[ids, axis] += np.sign(delta[ids, axis]).astype('<i2')
    assert len(np.unique(coord, axis=0))==len(coord)
    # A very thin triangle can flatten when positions are rounded to
    # 12.5 microns. Move one corner by the nearest free lattice step that
    # preserves the orientation of every triangle sharing that corner.
    def area(points):
        a, b, c = points.transpose(1, 0, 2)
        return np.cross(b-a, c-a)
    exact = area(pos[f].astype('f8'))
    def aligned(face):
        return (area(coord[face].astype('i8'))*exact).sum(-1)
    bad = np.nonzero(aligned(f)<=0)[0]
    if bad.size:
        busy = {tuple(x) for x in coord}
        indices = np.mgrid[-2:3,-2:3,-2:3].reshape(3,-1).T
        for k in bad:
            if (area(coord[f[[k]]].astype('i8'))*exact[k]).sum()>0:
                continue
            moved = False
            for u in f[k]:
                base = coord[u].copy()
                near = np.nonzero((f==u).any(axis=1))[0]
                distance = ((indices+base-pos[u]*80000.)**2).sum(1)
                for i in distance.argsort():
                    new = base+indices[i]
                    if tuple(new) in busy:
                        continue
                    coord[u] = new
                    sides = area(coord[f[near]].astype('i8'))
                    if ((sides*exact[near]).sum(-1)>0).all():
                        busy.remove(tuple(base))
                        busy.add(tuple(new))
                        moved = True
                        break
                if moved:
                    break
                coord[u] = base
            assert moved, "Could not quantize a narrow face"
    assert np.all(aligned(f)>0), 'Collapsed or inverted face'
    diff = np.diff(f.ravel(), prepend=0).astype('<i4')
    octa = grad[:, :2]/np.sum(np.abs(grad), axis=1)[:, None]
    neg = grad[:, 2]<0
    octa[neg] = (1-abs(octa[neg, ::-1])) * np.where(octa[neg]<0, -1, 1)
    assert np.isfinite(octa).all()
    print('Head', len(v0), 'vertices and', len(f), 'triangles', flush=True)
    return (struct.pack('<II', len(v0), len(f)) +
            coord.T.tobytes() + np.round(octa.T*127).astype('i1').tobytes() +
            np.round(255*np.clip(ao, .22, 1.)).astype('u1').tobytes() +
            np.round(255*papilla).astype('u1').tobytes() +
            diff.view(np.uint8).reshape(-1, 4).T.tobytes())


if __name__ == '__main__':
    sculpt = head()
    distance = contact()
    data = gzip.compress(sculpt + distance, compresslevel=9, mtime=0)
    (out/'den.gz').write_bytes(data)
    print('Compressed den', len(data))
