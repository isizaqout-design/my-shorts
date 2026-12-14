import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/my-shorts/stories/valet-miles"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: (f + (12 if f >= 171 else 0)) / 30
music = np.zeros(N); sfx = np.zeros(N)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def pluck(f, d=0.35):
    x = t(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2 * x)) * expd(len(x), 9)
# tense minor pad (A minor -> F at the reveal), pulsing bass, sneaky plucks
pad = np.zeros(N)
for f0 in [55.0, 110.0, 130.81, 164.81]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, D)
shape = np.interp(np.arange(N) / SR, [0, F(171), F(459), F(660), F(700), F(719), F(812), F(872), F(948), D], [0.5, 0.55, 0.65, 0.9, 0.2, 1.0, 0.8, 1.0, 0.8, 0.4])
music += lpf(pad, 560) * shape * env(N, 0.01, 0.3) * 0.085
mel = [220.0, 261.63, 246.94, 220.0, 196.0, 220.0, 261.63, 329.63]
bt = 60 / 112 / 2
for i, s in enumerate(np.arange(0.0, D - 0.4, bt)):
    if F(660) < s < F(719): continue
    g = 0.5 if s < F(509) else 0.75
    place(music, lpf(pluck(mel[i % 8] * (0.5 if s > F(719) and i % 2 else 1)), 1100), s, g)
    if i % 4 == 0: place(music, lpf(pluck(55.0 * (1.122 if s > F(719) and (i // 8) % 2 else 1), 0.5), 260), s, 1.3)
for s in np.arange(F(640), F(719), 0.45): place(music, heartbeat(), s, 1.0)
music = reverb(music, 0.2, 1.4)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def beep(f=2093, d=0.09): x = t(d); return np.sin(2 * np.pi * f * x) * env(len(x), 0.003, 0.03) * 0.5
def dbl(at, g=1.0): place(sfx, beep(), at, g); place(sfx, beep(2637), at + 0.13, g)
def jingle(seed):
    out = np.zeros(int(0.5 * SR))
    for k in range(7): place(out, sum(np.sin(2 * np.pi * fr * t(0.12)) for fr in [3100 + 400 * ((k * 7 + seed) % 5), 4700 + 300 * (k % 3)]) * expd(int(0.12 * SR), 40) * 0.12, k * 0.045 + 0.01 * (seed % 3), 1)
    return out
def glitch(at, seed, g=0.8, d=0.3): place(sfx, static(d, seed) * 3 * env(int(d * SR), 0.002, d * 0.6), at, g)
def engine(d, f0=42):
    x = t(d); return lpf(np.sin(2 * np.pi * f0 * x) + 0.5 * np.sin(2 * np.pi * f0 * 2.02 * x) + 0.3 * noise(d, 5), 300) * 0.25
# cold open: REC beep + hit + glitch, engine hum under the cabin shots
dbl(0.0, 1.0); place(sfx, boom(1.3), 0.0, 0.6); glitch(0.0, 61, 0.7)
place(sfx, engine(F(46)) * env(int(F(46) * SR), 0.01, 0.1), 0.0, 0.8)
place(sfx, flash_whoosh(), F(44), 0.5); place(sfx, jingle(1), F(70), 1.0); place(sfx, jingle(3), F(96), 0.8)
# odometer rolls up
place(sfx, swoosh(0.25, 300, 2500, 7), F(110), 0.45)
for i in range(26): place(sfx, tick(), F(118) + i * 0.033, 0.8)
place(sfx, ding(1760), F(142), 0.5); place(sfx, boom(1.0), F(142), 0.35)
place(sfx, swoosh(0.3, 400, 2500, 9), F(169), 0.5); place(sfx, lpf(noise(1.2, 33), 1800) * env(int(1.2 * SR), 0.2, 0.6) * 0.25, F(196), 1.0)
# restaurant murmur + text
place(sfx, lpf(noise(F(127), 44), 700) * env(int(F(127) * SR), 0.2, 0.3) * 0.12, F(246), 1.0)
place(sfx, ding(2349), F(300), 0.3); place(sfx, pop(True), F(336), 0.6); place(sfx, pop(True), F(340), 0.5)
place(sfx, swoosh(0.3, 3000, 400, 11), F(371), 0.45); place(sfx, jingle(5), F(412), 0.6)
place(sfx, flash_whoosh(), F(457), 0.5); place(sfx, click(), F(480), 0.9)
# dashcam playback
glitch(F(507), 3, 0.8); place(sfx, engine(F(74), 46) * env(int(F(74) * SR), 0.05, 0.2), F(509), 1.0)
glitch(F(581), 5, 0.7); place(sfx, engine(F(80), 38) * env(int(F(80) * SR), 0.05, 0.3), F(583), 0.6)
place(sfx, thud(), F(704), 0.9); place(sfx, thud(), F(712), 0.5)
place(sfx, boom(1.5), F(719), 0.7); glitch(F(719), 7, 0.6, 0.2)
place(sfx, pop(True), F(785), 0.6)
place(sfx, swoosh(0.4, 300, 5000, 15), F(810), 0.6)
for i in range(52): place(sfx, tick(), F(812) + i * 0.038, 0.6)
place(sfx, boom(1.6), F(872), 0.7); dbl(F(872), 0.6); place(sfx, ding(1568), F(890), 0.5); place(sfx, ding(1175), F(912), 0.6)
glitch(F(946), 9, 0.7); place(sfx, boom(1.2), F(999), 0.45)
place(sfx, swoosh(0.25, 800, 4000, 17), F(1034), 0.6)
place(sfx, click(), F(1062), 1.0); place(sfx, ding(2093), F(1068), 0.6)
glitch(D - 0.7, 13, 0.6); place(sfx, engine(0.7) * env(int(0.7 * SR), 0.05, 0.1), D - 0.72, 0.8)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
