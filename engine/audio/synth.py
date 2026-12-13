# Small numpy synth kit for music beds and SFX (48 kHz mono float32).
import numpy as np
SR = 48000
def t(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1, hold=None):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    e[:A] = np.linspace(0, 1, A)
    if hold is None: e[-R:] *= np.linspace(1, 0, R) if R < n else np.linspace(1, 0, n)[-R:]
    return e
def expd(n, k): return np.exp(-np.arange(n) / SR * k)
def noise(d, seed=0): return np.random.default_rng(seed).standard_normal(int(d * SR))
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lpf(x, fc):  # fast one-pole via cumulative filtering in blocks (scipy-free)
    from scipy.signal import lfilter
    a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def hpf(x, fc): return x - lpf(x, fc)
def bp(x, lo, hi): return lpf(hpf(x, lo), hi)
def sine(f, d, ph=0): return np.sin(2 * np.pi * f * t(d) + ph)
def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * gain
def reverb(x, mix=0.25, decay=1.6, seed=3):
    n = int(decay * SR); ir = noise(decay, seed) * expd(n, 4.5 / decay); ir = lpf(ir, 5000); ir /= np.abs(ir).sum() ** 0.5 * 12
    from scipy.signal import fftconvolve
    w = fftconvolve(x, ir)[:len(x)]; return x * (1 - mix) + w * mix * 3
# ---------- SFX ----------
def buzz(d=0.9):
    x = t(d); s = np.sign(np.sin(2 * np.pi * 170 * x)) * 0.5 + np.sin(2 * np.pi * 340 * x) * 0.3
    am = (np.sin(2 * np.pi * 11 * x) > -0.3).astype(float); pulses = ((x % 0.45) < 0.32).astype(float)
    return lpf(s * am * pulses, 1800) * env(len(x), 0.01, 0.05) * 0.8
def pop(up=True):
    d = 0.16; x = t(d); f = np.where(x < 0.06, 880 if up else 660, 1320 if up else 990)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * expd(len(x), 22) * 0.6
def swoosh(d=0.35, f0=600, f1=3500, seed=5):
    n = noise(d, seed); x = t(d); fc = f0 + (f1 - f0) * (x / d)
    y = np.zeros_like(n)
    for i in range(0, len(n), 480): y[i:i + 480] = bp(n[i:i + 480], fc[i] * 0.6, fc[i] * 1.4) if False else n[i:i + 480]
    y = bp(n, f0, f1) * np.sin(np.pi * x / d) ** 2
    return y * 0.5
def tick(): d = 0.03; return hpf(noise(d, 9), 2500) * expd(int(d * SR), 160) * 0.5
def tap(seed): d = 0.04; return bp(noise(d, seed), 1500, 6000) * expd(int(d * SR), 120) * 0.45
def drip():
    d = 0.25; x = t(d); f = 1200 * np.exp(-x * 9) + 500
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * expd(len(x), 18)
    return reverb(s * 0.7, 0.4, 1.2)
def creak(d=1.1):
    x = t(d); f = 95 + 40 * np.sin(2 * np.pi * 0.7 * x) + 25 * x
    ph = np.cumsum(f) / SR; s = (np.mod(ph, 1) - 0.5) * 2
    s = bp(s, 150, 2200) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * x))) * env(len(x), 0.05, 0.3)
    crk = bp(noise(d, 11), 800, 4000) * (np.random.default_rng(2).random(len(x)) > 0.997) * 3
    return reverb(s * 0.6 + lpf(crk, 4000) * 0.3, 0.35, 1.5)
def crumble(d=1.2, seed=4):
    n = noise(d, seed); bits = (np.random.default_rng(seed).random(len(n)) > 0.9985).astype(float)
    from scipy.signal import fftconvolve
    k = expd(1200, 300) * np.sin(2 * np.pi * 900 * t(1200 / SR))
    return (lpf(n, 900) * 0.25 + fftconvolve(bits, k)[:len(n)] * 0.6) * expd(len(n), 2.5)
def boom(d=2.0):
    x = t(d); f = 70 * np.exp(-x * 2) + 35
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * expd(len(x), 1.6)
    return reverb(s + lpf(noise(d, 21), 300) * expd(len(x), 6) * 0.6, 0.3, 2.2)
def thud():
    d = 0.6; x = t(d); s = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-x * 8) + 45) / SR) * expd(len(x), 9)
    return s + crumble(0.6, 8) * 0.8
def ding(f0=1568):
    d = 1.4; x = t(d); s = sum(np.sin(2 * np.pi * f0 * k * x) * a for k, a in [(1, 1), (2.76, 0.35), (5.4, 0.15)])
    return s * expd(len(x), 3.2) * 0.45
def click(): d = 0.05; return (bp(noise(d, 7), 1000, 7000) * expd(int(d * SR), 90)) * 0.7
def flash_whoosh(): return swoosh(0.6, 300, 6000, 13) * 1.2
def chime(f1=659.25, f2=523.25):
    def tone(f, d=1.3):
        x = t(d); return (np.sin(2*np.pi*f*x) + 0.4*np.sin(2*np.pi*f*2.01*x) + 0.15*np.sin(2*np.pi*f*3.0*x)) * expd(len(x), 2.8)
    out = np.zeros(int(2.0*SR)); place(out, tone(f1), 0.0, 0.6); place(out, tone(f2), 0.55, 0.6)
    return reverb(out, 0.3, 1.4)
def static(d, seed=51): return bp(noise(d, seed), 1500, 7000) * 0.12
def heartbeat(): n = int(0.18*SR); return np.sin(2*np.pi*np.cumsum(60*np.ones(n))/SR) * expd(n, 20)
