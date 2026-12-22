#!/usr/bin/env python3
"""Independent double-precision Kerr reference.

Shares no code or formulation with the film. The film integrates Hamilton's equations in Kerr-Schild
Cartesian coordinates. This one uses the constants of motion (E, L, Q) and second-order equations for r and
theta in Mino time, with the azimuth and time of ingoing Kerr coordinates written so they stay regular at the
horizon. The local frame is rebuilt here from the metric in (v, r, theta, phi) coordinates.
"""
import json, sys
import numpy as np
D = np.pi / 180
def metric(r, th, a):
    # ingoing Kerr coordinates (v, r, theta, phi)
    S = r*r + a*a*np.cos(th)**2; s2 = np.sin(th)**2; g = np.zeros((4, 4))
    g[0,0] = -(1 - 2*r/S); g[0,1] = g[1,0] = 1; g[2,2] = S; g[0,3] = g[3,0] = -2*a*r*s2/S
    g[1,3] = g[3,1] = -a*s2; g[3,3] = ((r*r+a*a)**2 - (r*r-2*r+a*a)*a*a*s2)*s2/S
    return g
def frame(r, th, a):
    """Free fall from rest at infinity, L=0: u, then toward the coordinate centre, up, spinward."""
    g = metric(r, th, a); gi = np.linalg.inv(g); S = r*r + a*a*np.cos(th)**2; Q = np.sqrt(2*r*(r*r+a*a))
    ur = (r*r+a*a)/((r*r+a*a)+Q)   # u_v = -1, u_phi = u_theta = 0, dr/dtau = -Q/S, written regular at the horizon
    u = gi @ np.array([-1, ur, 0, 0.0])
    # coordinate directions in the Cartesian Kerr-Schild chart, expressed here at constant Kerr-Schild time (dv = dr)
    def cart(dx, dy, dz):
        x = r*np.sin(th); y = a*np.sin(th); z = r*np.cos(th)   # x+iy = (r+ia) e^{i phi} sin th at phi = 0
        dr = ((r*r*(x*dx+y*dy) + (r*r+a*a)*z*dz) * r)/(r**4 + a*a*z*z); dth = -(dz - np.cos(th)*dr)/(r*np.sin(th))
        w = complex(x, y); dw = complex(dx, dy); q = dw/w - dr/complex(r, a) - dth*np.cos(th)/np.sin(th); return np.array([dr, dr, dth, q.imag])
    x = r*np.sin(th); y = a*np.sin(th); z = r*np.cos(th); e = [u]
    for s in (cart(-x, -y, -z), cart(0, 0, 1), cart(-y, x, 0)):
        for _ in range(2):
            for j, b in enumerate(e): s = s - (s @ g @ b)*(1 if j else -1)*b
        e.append(s/np.sqrt(s @ g @ s))
    return g, e
def shoot(r, th, a, n, far=1e6):
    """Trace many directions n (inward, up, spinward) back in time. Returns fate and direction on the sky."""
    g, e = frame(r, th, a); k = e[0][None] - n[:, :1]*e[1] - n[:, 1:2]*e[2] - n[:, 2:3]*e[3]; p = k @ g
    E, L, pr, pt = -p[:, 0], p[:, 3], p[:, 1], p[:, 2]; K = pt**2 + (L/np.sin(th) - a*E*np.sin(th))**2; S = r*r + a*a*np.cos(th)**2
    # d/dlambda (Mino) = S * contravariant momentum
    R = np.full(len(n), r*1.0); T = np.full(len(n), th*1.0); F = np.zeros(len(n)); Rd = k[:, 1]*S; Td = k[:, 2]*S; rp = 1+np.sqrt(1-a*a); fate = np.zeros(len(n), int); out = np.zeros((len(n), 3)); act = np.arange(len(n))
    def rhs(R, T, Rd, Td, E, L, K):
        P = (R*R+a*a)*E - a*L; De = R*R-2*R+a*a
        r2 = 2*R*E*P - (R-1)*K; s, c = np.sin(T), np.cos(T); W = L/s - a*E*s; t2 = -W*(-L*c/s**2 - a*E*c)
        x = np.where(P > Rd, K/np.where(np.abs(P-Rd) < 1e-300, 1e-300, P-Rd), (P+Rd)/np.where(np.abs(De) < 1e-300, 1e-300, De)); ph = L/s**2 - a*E + a*x
        return r2, t2, ph
    # backward: step dl<0
    for it in range(60000):
        if len(act) == 0: break
        r0, t0, f0, rd, td, E1, L1, K1 = R[act], T[act], F[act], Rd[act], Td[act], E[act], L[act], K[act]
        h = -np.minimum(0.0035/np.maximum(r0*np.sqrt(np.abs(E1)) + np.sqrt(K1)*0.6, 1e-9), 0.02*np.abs(r0/np.where(np.abs(rd) < 1e-12, 1e-12, rd)))
        def f(y): a1, b1, c1 = rhs(y[0], y[1], y[3], y[4], E1, L1, K1); return np.array([y[3], y[4], c1, a1, b1])
        y = np.array([r0, t0, f0, rd, td]); k1 = f(y); k2 = f(y+h/2*k1); k3 = f(y+h/2*k2); k4 = f(y+h*k3); y = y + h/6*(k1+2*k2+2*k3+k4)
        R[act], T[act], F[act], Rd[act], Td[act] = y; r1 = y[0]
        P = (r1*r1+a*a)*E1 - a*L1
        # In Mino time a ray reaches the horizon in finite steps. On the outgoing branch (P and r' of one sign) that
        # arrival takes infinite Kerr-Schild time: it is the light that piles up there. That is the black.
        black = ((r0-rp)*(r1-rp) <= 0) & (np.abs(P - y[3]) < np.abs(P + y[3])); sky = (r1 > 4000) & (y[3] < 0)
        if sky.any():
            i = act[sky]; q = y[:, sky]; # rest of the way: straight in Mino time, theta and phi change by theta'/(E r), L/(E r sin^2)
            dl = 1/(E1[sky]*q[0]); T2 = q[1] - q[4]*dl; F2 = q[2] - (L1[sky]/np.sin(q[1])**2)*dl; out[i] = np.stack([np.sin(T2)*np.cos(F2), np.sin(T2)*np.sin(F2), np.cos(T2)], 1); fate[i] = 1
        act = act[~(black | sky | (r1 < 0.02))]
    # the film places phi with (r - ia); report the sky in its axes
    w = -2*np.arctan2(a, r); c, s_ = np.cos(w), np.sin(w); out = np.stack([c*out[:, 0]-s_*out[:, 1], s_*out[:, 0]+c*out[:, 1], out[:, 2]], 1)
    return fate, out, 1/E
def equal_area(N):
    i = np.arange(N); z = 1-(2*i+1)/N; f = i*np.pi*(3-np.sqrt(5)); s = np.sqrt(1-z*z); return np.stack([z, s*np.cos(f), s*np.sin(f)], 1)
if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 6000; n = equal_area(N); out = {'N': N, 'black': {}, 'dirs': {}}
    for a, rs in ((0.8, [30, 10, 6, 3, 2, 1.6001, 1.2, .8, .5, .42]), (1e-4, [2.0001, 6])):
        for r in rs:
            fate, d, g = shoot(r, 80*D, a, n); b = 1-fate.mean(); _, _, gb = shoot(r, 80*D, a, np.array([[-1., 0, 0]])); print(f'a={a:<6} r={r:<7} black {100*b:6.2f}%  radius {np.arccos(1-2*b)/D:6.2f}  behind {gb[0]:.4f}', flush=True)
            if a == .8: out['black'][str(r)] = [b, float(gb[0])]; out['dirs'][str(r)] = [[*map(float, n[i]), int(fate[i]), *map(float, d[i])] for i in range(0, N, max(1, N//400))]
    json.dump(out, open('out/reference.json', 'w'))
