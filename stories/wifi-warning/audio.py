import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/my-shorts/stories/wifi-warning"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: (f + 11 if f >= 150 else f) / 30
music = np.zeros(N); sfx = np.zeros(N)
TENSE_END, TWIST = F(794), F(878)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# suspense pad in E minor, swelling toward the balcony
pad = np.zeros(int(TENSE_END * SR))
for f0 in [82.41, 164.81, 196.0, 246.94]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, TENSE_END)
pad = lpf(pad, 650) * np.concatenate([np.linspace(0.35, 0.9, int(F(603) * SR)), np.full(len(pad) - int(F(603) * SR), 0.6)]) * env(len(pad), 0.02, 0.3)
music[:len(pad)] += pad * 0.10
bt = 60 / 104 / 2; seq = [82.41, 82.41, 98.0, 82.41, 73.42, 82.41, 98.0, 110.0]
for i, s in enumerate(np.arange(0.0, TENSE_END, bt)):
    place(music, lpf(note(seq[i % 8], bt * 0.85, 0.004, 0.06), 480) * 0.5, s, 0.95 if s > F(336) else 0.65)
    place(music, tick() * (1 if i % 2 else 0.5), s, 0.7)
for s in np.arange(F(336), F(603), 0.55):
    place(music, heartbeat(), s, 1.3); place(music, heartbeat(), s + 0.19, 0.9)
# warm morning: soft major pad, then comedy pizzicato from the twist
mp = np.zeros(int((TWIST - F(723)) * SR))
for f0 in [261.63, 329.63, 392.0]: mp += np.sin(2 * np.pi * f0 * t(TWIST - F(723)))
place(music, mp * env(len(mp), 0.3, 0.3) * 0.25, F(723), 1.0)
pl = [392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 659.25, 523.25]
for i, s in enumerate(np.arange(TWIST, D - 0.2, 0.2)):
    x = t(0.25); p = np.sin(2 * np.pi * pl[i % 8] * x) * expd(len(x), 14) + np.sin(2 * np.pi * pl[i % 8] * 2 * x) * expd(len(x), 22) * 0.3
    place(music, p, s, 0.6)
for i, s in enumerate(np.arange(TWIST, D - 0.2, 0.4)): place(music, lpf(note([98.0, 146.83][i % 2], 0.3, 0.005, 0.1), 400), s, 0.5)
music = reverb(music, 0.16, 1.3)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def notif(): return chime(1318.5, 1760.0)
def siren(d):
    x = t(d); f = 750 + 250 * np.sin(2 * np.pi * 0.9 * x); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.2, 0.3) * 0.25
def dtmf(seed):
    fs = [(697, 1209), (770, 1336), (852, 1477)][seed % 3]; return (np.sin(2 * np.pi * fs[0] * t(0.09)) + np.sin(2 * np.pi * fs[1] * t(0.09))) * env(int(0.09 * SR), 0.003, 0.02) * 0.2
def bird(f0):
    x = t(0.12); f = f0 + 1800 * x; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.05) * 0.18
place(sfx, notif(), 0.0, 0.9); place(sfx, boom(1.0), 0.0, 0.55); place(sfx, static(0.25, 61) * 3 * env(int(0.25 * SR), 0.002, 0.15), 0.0, 0.9)
place(sfx, swoosh(0.3, 500, 3000), F(42), 0.5); place(sfx, swoosh(0.3, 300, 2000, 23), F(300), 0.45); place(sfx, swoosh(0.3, 400, 2500, 7), F(102), 0.5)
place(sfx, swoosh(0.35, 300, 2500, 9), F(154), 0.5); place(sfx, swoosh(0.3, 600, 3500, 11), F(194), 0.5)
place(sfx, notif(), F(252), 0.9); place(sfx, boom(1.0), F(250), 0.45); place(sfx, thud(), F(301), 0.9)
place(sfx, swoosh(0.3, 400, 2500, 13), F(334), 0.5)
place(sfx, boom(1.6), F(380), 0.5); place(sfx, static(0.3, 3) * 2.5 * env(int(0.3 * SR), 0.002, 0.2), F(406), 0.8)
place(sfx, notif(), F(429), 1.0); place(sfx, boom(1.2), F(428), 0.55); place(sfx, thud(), F(462), 1.0)
for i, s in enumerate(np.arange(F(540), F(575), 0.16)): place(sfx, dtmf(i), s, 0.8)
place(sfx, flash_whoosh(), F(598), 0.7); place(sfx, siren(F(723 - 603)), F(603), 1.0)
for s in [F(618), F(640), F(668), F(690), F(705)]: place(sfx, thud(), s, 0.8)
place(sfx, flash_whoosh(), F(718), 0.7)
for s in [F(735), F(748), F(760), F(778)]: place(sfx, bird(2600), s, 0.9)
place(sfx, pop(True), F(752), 0.5); place(sfx, swoosh(0.3, 400, 3000, 15), F(792), 0.5)
sc = swoosh(0.25, 3000, 300, 19); place(sfx, sc, F(878), 1.0); place(sfx, pop(False), F(880), 0.6)
place(sfx, pop(True), F(906), 0.5); place(sfx, notif(), F(940), 0.9)
place(sfx, swoosh(0.25, 800, 4000, 17), F(1006), 0.6)
place(sfx, click(), F(1046), 1.0); place(sfx, ding(2093), F(1052), 0.6)
place(sfx, notif(), D - F(12), 0.7)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
