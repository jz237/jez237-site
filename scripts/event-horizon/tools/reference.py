"""A second calculation of the seven-lantern test, independent of the JS flow.

This script uses SciPy's adaptive DOP853, time-first 4-vectors and a
complex-step derivative of the inverse metric contraction. The falling
eye is a separate massive trajectory in proper time. The JS table only
chooses a starting branch for the root finder. A small offset moves even
the exact coincidence off that root before solving it again.
"""
from pathlib import Path
from itertools import combinations
from math import atan2, asin, cos, sin, sqrt, degrees, radians
import json
import os
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import root, brentq

A, SEC = .8, 366.30
T = radians(80)
P, Q = 1 + sqrt(1 - A*A), 1 - sqrt(1 - A*A)
OMEGA = A / (2*P)
ETA = np.diag([-1., 1., 1., 1.])
EMITTERS = [(1, 0, .35), (1.7, .3, .15), (2.4, .3, -.2), (3.1, 0, -.4),
            (3.8, -.3, -.25), (4.5, -.33, .1), (5.2, .12, -.05)]
ROOT = Path(__file__).resolve().parents[1]
H = 1e-20
STEP = np.eye(3) * (1j*H)
TOL = dict(method='DOP853', rtol=2e-11, atol=2e-13)


def radius(x):
    b = np.sum(x*x, axis=-1) - A**2
    return np.sqrt(.5*(b + np.sqrt(b*b + 4*A*A*x[..., 2]**2)))


def fields(x):
    r = radius(x)
    f = 2*r**3 / (r**4 + A**2*x[..., 2]**2)
    lx = (r*x[..., 0] + A*x[..., 1])/(r*r+A*A)
    ly = (r*x[..., 1] - A*x[..., 0])/(r*r+A*A)
    lz = x[..., 2]/r
    return f, lx, ly, lz


def metric(x):
    f, *space = fields(x)
    return ETA + f*np.outer([1, *space], [1, *space])


def rhs(_, y):
    # Compute dH/dp from the inverse metric, and -dH/dx by differentiating
    # only the Kerr-Schild correction. No gradient from the renderer is used.
    x, p = y[1:4], y[4:]
    f, lx, ly, lz = fields(x + STEP)
    s = -p[0] + lx*p[1] + ly*p[2] + lz*p[3]
    dp = (f*s*s).imag/(2*H)
    l = np.array([-1., lx[0].real, ly[0].real, lz[0].real])
    velocity = ETA @ p - (f[0]*s[0]).real*l
    return np.concatenate([velocity, [0.], dp])


def by_time(t, y):
    dy = rhs(t, y)
    return dy/dy[0]


def frame(x):
    r = radius(x)
    g = metric(x)
    ur = -2*r/(2*r+sqrt(2*r*(r*r+A*A)))
    ucov = np.r_[-1, ur*radius(x+STEP).imag/H]
    u = np.linalg.solve(g, ucov)
    basis = [u]
    for b in (np.r_[0, -x], np.array([0., 0, 0, 1]), np.array([0., -x[1], x[0], 0])):
        for e in basis:
            b = b - e*(e@g@b)/(e@g@e)
        basis.append(b/sqrt(b@g@b))
    return u, np.array(basis[:0:-1]), g


def launch(t, up, az, offset=0.):
    psi = OMEGA*t + offset
    xy = sqrt(P*P+A*A)*sin(T)
    x = np.array([xy*cos(psi), xy*sin(psi), P*cos(T)])
    u, basis, g = frame(x)
    moving = (u + up*basis[1] + az*basis[0])/sqrt(1-up*up-az*az)
    return np.r_[t, x, g@moving]


def advance(start, t):
    if abs(start[0] - t) < 1.e-14:
        return start
    sol = solve_ivp(by_time, (start[0], t), start, **TOL)
    if not sol.success:
        raise RuntimeError(sol.message)
    return sol.y[:, -1]


def towards(lon, lat):
    return np.array([sin(lon)*cos(lat), sin(lat), cos(lon)*cos(lat)])


def observe(eye, source, seed):
    u, basis, g = frame(eye[1:4])

    def endpoints(v):
        lon, lat, em = v
        photon = np.r_[eye[:4], g@(u - towards(lon, lat)@basis)]
        return advance(photon, em), advance(source, em)

    def difference(v):
        p, q = endpoints(v)
        return p[1:4] - q[1:4]

    result = root(difference, seed, tol=5.e-10)
    p, q = endpoints(result.x)
    d = np.linalg.norm(p[:4]-q[:4])
    assert d < 3e-8 and result.x[2] < eye[0], (result, d)
    shift = -1/(p[4:] @ rhs(q[0], q)[:4])
    return result.x, towards(*result.x[:2]), float(shift), float(d)


def angle(a, b):
    return degrees(atan2(np.linalg.norm(np.cross(a, b)), a@b))


def main():
    rows = np.fromfile(ROOT/'assets/geodesics.f64', dtype='<f8').reshape(-1, 52)
    col = rows[:, 0]
    zero = launch(0, 0, 0)
    past = solve_ivp(rhs, (0, -10.01), zero, dense_output=True, **TOL).sol
    future = solve_ivp(rhs, (0, .656), zero, dense_output=True, **TOL).sol
    at_r = lambda r: brentq(lambda t: radius(future(t)[1:4])-r, 0, .656)*SEC
    approx = at_r(.46)
    answers = dict(duration=at_r(Q), radiusTime=approx, samples=[])
    print('Proper seconds to inner', answers['duration'], 'to r=0.46', approx, flush=True)
    for time in [0, 234, approx, -3663, -1465, -183, -46, 54, 126, 198]:
        eye = (past if time < 0 else future)(time/SEC)
        results = []
        for j, (D, up, az) in enumerate(EMITTERS):
            k = 3 + 7*j
            interp = lambda i: np.interp(time/SEC, col, rows[:, k+i])
            seed = [atan2(interp(0), interp(2))+.00001, asin(interp(1))-.00001, interp(4)+.00005]
            results.append(observe(eye, launch(-D, up, az), seed))
        directions = [m[1] for m in results]
        spread = max(angle(a, b) for a, b in combinations(directions, 2))
        row = dict(sec=time, r=float(radius(eye[1:4])), spread=spread, g=[m[2] for m in results],
                   residual=max(m[3] for m in results), emission=[float(m[0][2]) for m in results])
        if time == 0:
            row['fromIn'] = angle(directions[0], np.array([0., 0., 1.]))
            guess = results[0][0]
            for step in range(1, 6):
                moved = launch(-1, 0, .35, radians(step))
                guess, changed, _, _ = observe(eye, moved, guess)
            row['changed'] = angle(changed, directions[1])
        answers['samples'].append(row)
        print(f"{time:10.4f}  r {row['r']:.7f}  spread {spread:.8f}  residual {row['residual']:.3g}", flush=True)
    assert abs(answers['duration']-240) < .1
    assert answers['samples'][0]['spread'] < 1e-6
    assert answers['samples'][0]['changed'] > 10
    path = Path(os.getenv('EVIDENCE', ROOT.parents[2]/'evidence'))
    path.mkdir(parents=True, exist_ok=True)
    (path/'independent.json').write_text(json.dumps(answers, indent=2), encoding='utf8')


if __name__ == '__main__':
    main()
