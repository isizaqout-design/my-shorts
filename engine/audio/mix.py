# usage: mix.py voice.wav music.wav sfx.wav out.wav
# Music = exactly 50 % of the voice's gated RMS (-6 dB). SFX gated RMS <= 50 %, SFX peaks <= 0.7x voice peak.
import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR = 48000
def load(p):
    x, sr = sf.read(p, dtype="float32"); x = x.mean(1) if x.ndim > 1 else x
    return resample_poly(x, SR, sr) if sr != SR else x
def grms(x, gate_db=-40):
    w = int(0.4 * SR); n = len(x) // w
    if n == 0: return float(np.sqrt(np.mean(x ** 2)) + 1e-9)
    r = np.sqrt(np.mean(x[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12)
    g = r[20 * np.log10(r) > 20 * np.log10(r.max()) + gate_db]
    return float(np.sqrt(np.mean(g ** 2)))
v, m, s = (load(p) for p in sys.argv[1:4])
N = len(v); m = np.pad(m, (0, max(0, N - len(m))))[:N]; s = np.pad(s, (0, max(0, N - len(s))))[:N]
vr = grms(v); m *= 0.5 * vr / grms(m)
s *= min(0.5 * vr / grms(s), 0.7 * np.abs(v).max() / (np.abs(s).max() + 1e-9))
db = lambda a: 20 * np.log10(a / vr)
print(f"music {db(grms(m)):+.1f} dB vs voice, sfx {db(grms(s)):+.1f} dB, sfx peak {np.abs(s).max() / np.abs(v).max():.2f}x voice peak")
mix = v + m + s
sf.write(sys.argv[4], mix.astype(np.float32), SR)
