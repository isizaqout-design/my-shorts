import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/work"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
REVEAL, WASHEND, STREET = F(722), F(409), F(597)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# suspense pad (E minor) up to the groom reveal
pad = np.zeros(int(REVEAL * SR))
for f0 in [82.41, 164.81, 196.0, 246.94]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, REVEAL)
pad = lpf(pad, 650) * np.linspace(0.35, 0.85, len(pad)) * env(len(pad), 0.03, 0.15)
music[:len(pad)] += pad * 0.10
bt = 60 / 116 / 2; seq = [82.41, 82.41, 98.0, 82.41, 73.42, 82.41, 98.0, 110.0]
for i, s in enumerate(np.arange(0.0, F(700), bt)):
    place(music, lpf(note(seq[i % 8], bt * 0.85, 0.004, 0.06), 480) * 0.5, s, 0.95 if s > F(409) else 0.7)
for i, s in enumerate(np.arange(0.0, F(700), bt)): place(music, tick() * (1 if i % 2 else 0.5), s, 0.6)
for s in np.arange(F(600), F(715), 0.55): place(music, heartbeat(), s, 1.2); place(music, heartbeat(), s + 0.2, 0.85)
# comedy pizzicato from the reveal to the end
pl = [329.63, 392.0, 493.88, 392.0, 349.23, 440.0, 523.25, 440.0]
for i, s in enumerate(np.arange(REVEAL + 0.15, D - 0.2, 0.2)):
    x = t(0.25); p = np.sin(2 * np.pi * pl[i % 8] * x) * expd(len(x), 14) + np.sin(2 * np.pi * pl[i % 8] * 2 * x) * expd(len(x), 22) * 0.3
    place(music, p, s, 0.55)
for i, s in enumerate(np.arange(REVEAL + 0.15, D - 0.2, 0.4)): place(music, lpf(note([82.41, 123.47][i % 2], 0.3, 0.005, 0.1), 400), s, 0.5)
music = reverb(music, 0.16, 1.3)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
# car wash: spray hiss + brush thumps
spray = bp(noise(WASHEND, 31), 700, 6500) * 0.22
spray *= (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t(WASHEND))) * env(len(spray), 0.01, 0.3)
place(sfx, spray, 0.0, 1.0)
for s in np.arange(0.05, WASHEND - 0.2, 0.36): place(sfx, lpf(noise(0.12, int(s * 100)), 300) * expd(int(0.12 * SR), 30) * 0.9, s, 0.7)
def squeak(d, seed):
    x = t(d); fr = 1350 + 450 * np.sin(2 * np.pi * (2.5 + seed % 3) * x) + 150 * np.sin(2 * np.pi * 31 * x)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(x), 0.01, 0.04) * 0.22
for i, f in enumerate([0, 26, 52, 78, 104, 130, 158, 184]): place(sfx, squeak(0.22, i), F(f), 0.8)
for i, f in enumerate(range(366, 390, 3)): place(sfx, squeak(0.09, i + 9), F(f), 0.7)
place(sfx, boom(1.0), 0.0, 0.55); place(sfx, swoosh(0.3, 3000, 400, 21), 0.0, 0.7); place(sfx, static(0.15, 61) * 3 * env(int(0.15 * SR), 0.002, 0.1), 0.0, 0.8)
place(sfx, swoosh(0.4, 400, 3000, 7), F(362), 0.6)   # refoam
place(sfx, boom(1.2), F(409), 0.35); place(sfx, swoosh(0.5, 2500, 300, 3), F(405), 0.6)   # out of the tunnel
place(sfx, click(), F(452), 0.7); place(sfx, click(), F(500), 0.7)   # flashlight
place(sfx, flash_whoosh(), F(597), 0.6)
city = lpf(noise(D - STREET, 44), 500) * 0.06; place(sfx, city, STREET, 1.0)
for f in [652, 660, 668, 694, 702, 710]: place(sfx, thud(), F(f), 1.0); place(sfx, tap(f), F(f), 0.9)
place(sfx, pop(True), F(722), 0.7); place(sfx, ding(1568), F(726), 0.5)
for f in [740, 770, 800, 950, 990]: place(sfx, drip(), F(f), 0.6)
place(sfx, static(0.3, 9) * 2, F(811), 0.6)   # CCTV cut
place(sfx, swoosh(0.25, 800, 4000, 17), F(1028), 0.6)
place(sfx, click(), F(1068), 1.0); place(sfx, ding(2093), F(1074), 0.6)
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
