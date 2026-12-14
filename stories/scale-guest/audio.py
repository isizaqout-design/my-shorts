import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/my-shorts/stories/scale-guest"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def pluck(f, d=0.35):
    x = t(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2 * x)) * expd(len(x), 9)
# creepy part (0 -> 617): low pad + sneaky pizzicato walk; playful part (617 ->): bouncy major pluck + light pad
pad = np.zeros(N)
for f0 in [55.0, 110.0, 130.81, 164.81]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, D)
shape = np.interp(np.arange(N) / SR, [0, F(365), F(447), F(600), F(617), F(818), F(890), D], [0.45, 0.6, 0.9, 1.0, 0.25, 0.3, 0.45, 0.3])
music += lpf(pad, 520) * shape * env(N, 0.01, 0.3) * 0.09
sneak = [110.0, 130.81, 110.0, 146.83, 110.0, 130.81, 164.81, 155.56]
bt = 60 / 100 / 2
for i, s in enumerate(np.arange(0.0, F(605), bt)):
    if F(352) < s < F(365): continue
    place(music, lpf(pluck(sneak[i % 8]), 900), s, 0.9 if s > F(447) else 0.6)
for s in np.arange(F(447), F(605), 0.5): place(music, heartbeat(), s, 1.0)
happy = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23]
for i, s in enumerate(np.arange(F(620), D - 0.3, 60 / 128 / 2)):
    place(music, pluck(happy[i % 8] * (0.5 if i % 2 else 1), 0.25), s, 0.55)
    if i % 4 == 0: place(music, lpf(pluck(65.41 * (1.5 if (i // 8) % 2 else 1), 0.4), 300), s, 1.2)
music = reverb(music, 0.18, 1.3)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def beep(f=2093, d=0.09): x = t(d); return np.sin(2 * np.pi * f * x) * env(len(x), 0.003, 0.03) * 0.5
def dbl(at, g=1.0): place(sfx, beep(), at, g); place(sfx, beep(2637), at + 0.13, g)
def jingle(seed):
    out = np.zeros(int(0.5 * SR))
    for k in range(7): place(out, sum(np.sin(2 * np.pi * fr * t(0.12)) for fr in [3100 + 400 * ((k * 7 + seed) % 5), 4700 + 300 * (k % 3)]) * expd(int(0.12 * SR), 40) * 0.12, k * 0.045 + 0.01 * (seed % 3), 1)
    return out
def tiptoe(seed): return lpf(noise(0.05, seed), 900) * expd(int(0.05 * SR), 70) * 0.9
dbl(0.0, 1.0); place(sfx, boom(1.3), 0.0, 0.6); place(sfx, static(0.3, 61) * 3 * env(int(0.3 * SR), 0.002, 0.2), 0.0, 0.7)
place(sfx, swoosh(0.3, 500, 3000), F(44), 0.5); dbl(F(50), 0.6)
place(sfx, flash_whoosh(), F(110), 0.5); place(sfx, swoosh(0.25, 400, 2500, 7), F(154), 0.45); dbl(F(160), 0.7)
place(sfx, swoosh(0.3, 300, 2000, 9), F(190), 0.45)
for i in range(6): place(sfx, pop(True), F(194 + i * 4), 0.35)
place(sfx, ding(1760), F(221), 0.35); place(sfx, ding(2093), F(251), 0.35)
place(sfx, swoosh(0.3, 400, 2500, 11), F(280), 0.45); place(sfx, click(), F(306), 0.9); place(sfx, ding(2349), F(334), 0.3)
place(sfx, static(0.3, 3) * 2.5 * env(int(0.3 * SR), 0.002, 0.2), F(363), 0.8)
place(sfx, creak(1.6), F(386), 1.1)
for i in range(10): place(sfx, tiptoe(20 + i), F(455) + i * 0.27, 1.0)
dbl(F(528), 0.9); place(sfx, static(0.2, 5) * 2 * env(int(0.2 * SR), 0.002, 0.15), F(600), 0.6)
place(sfx, flash_whoosh(), F(615), 0.55); place(sfx, ding(1568), F(622), 0.4)
for k, s in enumerate([F(626), F(676), F(690), F(704)]): place(sfx, jingle(k), s, 1.0)
place(sfx, swoosh(0.3, 400, 3000, 15), F(722), 0.5); place(sfx, thud(), F(742), 0.5)
place(sfx, swoosh(0.25, 3000, 300, 19), F(766), 0.5); place(sfx, pop(False), F(790), 0.4)
place(sfx, boom(1.4), F(818), 0.6); place(sfx, static(0.25, 7) * 2.5 * env(int(0.25 * SR), 0.002, 0.15), F(818), 0.8); dbl(F(822), 0.8); dbl(F(836), 0.9)
place(sfx, static(0.25, 9) * 2.5 * env(int(0.25 * SR), 0.002, 0.15), F(888), 0.8); dbl(F(900), 0.8)
place(sfx, swoosh(0.25, 800, 4000, 17), F(931), 0.6)
place(sfx, click(), F(975), 1.0); place(sfx, ding(2093), F(981), 0.6)
place(sfx, static(0.3, 13) * 3 * env(int(0.3 * SR), 0.002, 0.2), D - 0.12, 0.7)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
