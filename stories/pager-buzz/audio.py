import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/work"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
REVEAL, TWIST, SUB = F(730), F(920), F(976)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# suspense pad in D minor swelling to the peephole reveal
pad = np.zeros(int(REVEAL * SR))
for f0 in [73.42, 146.83, 174.61, 220.0]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, REVEAL)
pad = lpf(pad, 600) * np.linspace(0.3, 0.8, len(pad)) * env(len(pad), 0.05, 0.1)
music[:len(pad)] += pad * 0.10
bt = 60 / 110 / 2; seq = [73.42, 73.42, 87.31, 73.42, 65.41, 73.42, 87.31, 98.0]
for i, s in enumerate(np.arange(0.0, REVEAL, bt)):
    place(music, lpf(note(seq[i % 8], bt * 0.85, 0.004, 0.06), 480) * 0.5, s, 0.95 if s > F(485) else 0.65)
for i, s in enumerate(np.arange(0.0, REVEAL, bt)): place(music, tick() * (1 if i % 2 else 0.5), s, 0.7)
for s in np.arange(F(587), REVEAL - 0.2, 0.6):
    place(music, heartbeat(), s, 1.2); place(music, heartbeat(), s + 0.2, 0.85)
# reveal: low drone until the twist
dr = lpf(saw(36.7, TWIST - REVEAL + 0.3), 160) * env(int((TWIST - REVEAL + 0.3) * SR), 0.1, 0.3)
place(music, dr, REVEAL, 0.5)
# twist: bouncy comedy pizzicato in F major to the end
pl = [349.23, 440.0, 523.25, 440.0, 392.0, 466.16, 587.33, 466.16]
for i, s in enumerate(np.arange(TWIST, D - 0.2, 0.2)):
    x = t(0.25); p = np.sin(2 * np.pi * pl[i % 8] * x) * expd(len(x), 14) + np.sin(2 * np.pi * pl[i % 8] * 2 * x) * expd(len(x), 22) * 0.3
    place(music, p, s, 0.6)
for i, s in enumerate(np.arange(TWIST, D - 0.2, 0.4)): place(music, lpf(note([87.31, 130.81][i % 2], 0.3, 0.005, 0.1), 400), s, 0.5)
music = reverb(music, 0.16, 1.3)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def vib(d):
    x = t(d); s = np.sign(np.sin(2 * np.pi * 120 * x)) * 0.6 + np.sin(2 * np.pi * 240 * x) * 0.3
    pulses = ((x % 0.5) < 0.36).astype(float)
    return lpf(s * pulses, 900) * env(len(x), 0.005, 0.05) * 0.9
def beepbeep(d):
    out = np.zeros(int(d * SR))
    for s in np.arange(0, d - 0.1, 0.5): place(out, np.sin(2 * np.pi * 2093 * t(0.08)) * env(int(0.08 * SR), 0.002, 0.03) * 0.25, s)
    return out
for a, b, g in [(0, 112, 1.0), (398, 485, 1.0), (663, 724, 1.2), (1039, 1053, 1.0)]:
    place(sfx, vib(F(b - a)), F(a), g); place(sfx, beepbeep(F(b - a)), F(a), 0.5)
place(sfx, boom(1.0), 0.0, 0.5); place(sfx, static(0.2, 61) * 3 * env(int(0.2 * SR), 0.002, 0.12), 0.0, 0.9)
place(sfx, flash_whoosh(), F(146), 0.6)
mur = bp(noise(F(228 - 150), 71), 250, 1500) * 0.2
place(sfx, mur * env(len(mur), 0.2, 0.2), F(150), 0.8)   # diner chatter
place(sfx, swoosh(0.3, 500, 3000), F(234), 0.5)
place(sfx, ding(1046.5), F(330), 0.5); place(sfx, ding(1046.5), F(360), 0.35)   # map pings
place(sfx, boom(1.2), F(420), 0.4)
for k, f in enumerate([490, 504, 518]): place(sfx, creak(0.8), F(f), 0.7)
for i, s in enumerate(np.arange(F(590), F(660), 0.42)): place(sfx, tap(i) * 1.6, s, 0.6 + 0.4 * (s - F(590)) / 2.3)   # footsteps nearing
place(sfx, boom(1.4), F(730), 0.55)
for s in [F(830), F(850), F(878), F(898)]: place(sfx, click(), s, 0.8)   # base station buttons
place(sfx, pop(True), F(918), 0.6); place(sfx, ding(1568), F(924), 0.5)
place(sfx, creak(0.6), F(976), 0.6)
place(sfx, swoosh(0.25, 800, 4000, 17), F(1006), 0.6)
place(sfx, click(), F(1024), 1.0); place(sfx, ding(2093), F(1030), 0.6)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
