"""Second solver for all individual slider positions and the two watches.

The horizon generator supplies the starting ray for every launch. The
solver continues independently in either direction, using the previous
DOP853 solution as its guess. For the station comparison the application
only supplies the coordinate observation time and a perturbed branch seed.
"""
from math import atan2, asin, radians, sqrt
from pathlib import Path
import json
import os
import re
import numpy as np
from scipy.optimize import brentq
from scipy.integrate import solve_ivp
from reference import (angle, frame, observe, rhs, launch, radius, ROOT, SEC,
                       EMITTERS, P, Q, OMEGA, TOL)


def max_errors(rows):
    return {k: max(abs(x[k]) for x in rows) for k in rows[0]}


def measure_launches(eye, settings):
    # A future-directed null tangent on the generator at t=0, psi=0.
    u, basis, g = frame(eye[1:4])
    k = np.array([1., 0., OMEGA*eye[1], 0.])
    assert abs(k@g@k) < 1e-12 and abs(radius(eye[1:4]) - P) < 1e-14
    generator = (basis@g@k)/(u@g@k)
    outputs = []
    assert len(settings) == len(EMITTERS)
    for i, (d, up, az) in enumerate(EMITTERS):
        actual = settings[i]
        assert len(actual) == 101
        initial = [atan2(generator[0], generator[2]), asin(generator[1]), -d]
        solutions = {}
        for direction in (1, -1):
            guess = initial
            for j in range(51):
                tick = direction * j
                start = launch(-d, up, az, radians(tick/10))
                guess, image, shift, residual = observe(eye, start, guess)
                seen = actual[50+tick]
                assert seen['deg'] == tick/10
                solutions[tick] = dict(directionDeg=angle(image, np.array(seen['d'])),
                                       spreadDeg=abs(angle(image, generator)-seen['spread']),
                                       frequency=abs(shift-seen['g']),
                                       ksSeconds=abs(float(guess[2])-seen['em'])*SEC,
                                       residual=residual)
        worst = max_errors(list(solutions.values()))
        print('Lantern', i+1, len(solutions), 'directions', worst, flush=True)
        assert worst['directionDeg'] < 2e-6 and worst['spreadDeg'] < 2e-6
        assert worst['ksSeconds'] < .00001 and worst['frequency'] < 2e-7
        outputs.append(worst)
    return dict(count=sum(map(len, settings)), byLantern=outputs, max=max_errors(outputs))


def measure_station(zero, data):
    # Independent falling world line in proper time. Invert its time and
    # radius here, without using any sampled position from the browser.
    left = solve_ivp(rhs, (0, -12), zero, dense_output=True, **TOL).sol
    right = solve_ivp(rhs, (0, .657), zero, dense_output=True, **TOL).sol
    def event(tau):
        return left(tau) if tau < 0 else right(tau)
    def at_r(r):
        return brentq(lambda tau: radius(event(tau)[1:4])-r, -12, .657)
    def at_t(ks):
        return brentq(lambda tau: event(tau)[0]-ks, -12, .657)
    start = at_r(8.65)
    end = at_r(Q)
    coast = (end-at_r(1.312))*SEC
    station = event(start)
    origin = float(station[0])
    u, basis, g = frame(station[1:4])
    static = np.array([1/sqrt(-g[0, 0]), 0., 0., 0.])
    axes = basis + np.outer(basis@g@static, u + static)/(1-u@g@static)
    assert np.allclose(axes@g@axes.T, np.eye(3), atol=1e-11)
    assert np.max(np.abs(axes@g@static)) < 1e-11
    errors = []
    for item in data:
        eye = station.copy()
        eye[0] = item['ks']
        # Convert the initial ray to the infalling reference frame. Solve
        # the full boundary problem, then measure frequency at the station.
        ray = static-np.array(item['d'])@axes
        rain = (basis@g@ray)/(u@g@ray)
        seed = [atan2(rain[0], rain[2])+1e-5, asin(rain[1])-1e-5, item['em']+5e-5]
        root, image, shift, residual = observe(eye, zero, seed)
        sent = at_t(root[2])
        seen = event(sent)
        light = u - image@basis
        direction = (axes@g@light)/(static@g@light)
        factor = -float(static@g@light)*shift
        stopped = end if eye[0] >= event(end)[0] else at_t(eye[0])
        assert root[2] < eye[0] and radius(seen[1:4]) > P
        errors.append(dict(directionDeg=angle(direction, np.array(item['d'])),
                           frequency=abs(factor-item['g']),
                           sentSeconds=abs((sent-start)*SEC-item['seen']),
                           fallingSeconds=abs((stopped-start)*SEC-item['falling']),
                           stationSeconds=abs((eye[0]-origin)*SEC/static[0]-item['station']),
                           radius=abs(radius(seen[1:4])-item['r']), residual=residual))
    worst = max_errors(errors)
    print('Station', len(data), 'signals', worst, 'coast', coast, flush=True)
    assert worst['sentSeconds'] < .0001 and worst['frequency'] < 2e-7
    assert worst['stationSeconds'] < .00001 and worst['fallingSeconds'] < .00001
    assert worst['directionDeg'] < 2e-5 and worst['radius'] < 1e-6
    return dict(count=len(data), max=worst, coast=coast)


if __name__ == '__main__':
    folder = Path(os.getenv('EVIDENCE', ROOT.parents[2]/'evidence'))
    player = json.loads((folder/'editor-sweep.json').read_text(encoding='utf8'))
    page = (ROOT.parents[1]/'demos/event-horizon/index.html').read_text(encoding='utf8')
    assert re.search(r'data-build="(\w+)"', page)[1] == player['build']
    zero = launch(0, 0., 0.)
    report = dict(build=player['build'], station=measure_station(zero, player['station']),
                  editor=measure_launches(zero, player['settings']))
    (folder/'trial-reference.json').write_text(json.dumps(report, indent=2), encoding='utf8')
