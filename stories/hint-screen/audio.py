import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/my-shorts/stories/hint-screen"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# playful-turned-creepy: ticking clock pulse in D minor, pad swells toward the bookcase, drops for the lobby
END = D
pad = np.zeros(int(END * SR))
for f0 in [73.42, 146.83, 174.61, 220.0]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, END)
shape = np.interp(np.arange(len(pad)) / SR, [0, F(300), F(592), F(600), F(714), F(806), F(860), F(946), F(989), END], [0.35, 0.5, 0.95, 0.2, 0.35, 0.3, 0.8, 1.0, 0.55, 0.4])
pad = lpf(pad, 600) * shape * env(len(pad), 0.01, 0.3)
music += pad * 0.10
bt = 60 / 112 / 2; seq = [73.42, 73.42, 87.31, 73.42, 65.41, 73.42, 87.31, 98.0]
for i, s in enumerate(np.arange(0.0, F(580), bt)):
    place(music, lpf(note(seq[i % 8], bt * 0.85, 0.004, 0.06), 480) * 0.5, s, 0.95 if s > F(300) else 0.6)
    place(music, tick() * (1 if i % 2 else 0.5), s, 0.8)
for s in np.arange(F(300), F(580), 0.5):
    place(music, heartbeat(), s, 1.2); place(music, heartbeat(), s + 0.19, 0.85)
# music box (lobby -> end): eerie high plinks
mb = [880.0, 698.46, 587.33, 698.46, 659.25, 523.25, 587.33, 440.0]
for i, s in enumerate(np.arange(F(714), F(860), 0.36)):
    x = t(0.5); p = np.sin(2 * np.pi * mb[i % 8] * x) * expd(len(x), 7) + np.sin(2 * np.pi * mb[i % 8] * 3 * x) * expd(len(x), 14) * 0.2
    place(music, p, s, 0.35)
music = reverb(music, 0.2, 1.5)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def keyclick(seed): d = 0.03; return bp(noise(d, seed), 2000, 7000) * expd(int(d * SR), 140) * 0.45
def buzzer(d=0.7):
    x = t(d); return np.sign(np.sin(2 * np.pi * 220 * x)) * env(len(x), 0.005, 0.05) * 0.25
def knock(seed): return lpf(noise(0.08, seed), 500) * expd(int(0.08 * SR), 45) * 1.6
def rattle(d=0.6):
    out = np.zeros(int(d * SR))
    for k in range(6): place(out, lpf(noise(0.05, 70 + k), 1500) * expd(int(0.05 * SR), 60), k * 0.09, 0.9)
    return out
place(sfx, ding(1568), 0.0, 0.7); place(sfx, boom(1.2), 0.0, 0.6); place(sfx, static(0.25, 61) * 3 * env(int(0.25 * SR), 0.002, 0.15), 0.0, 0.8)
for i in range(18): place(sfx, keyclick(i), 0.02 + i * 0.05, 0.8)
place(sfx, swoosh(0.3, 500, 3000), F(48), 0.5); place(sfx, swoosh(0.3, 300, 2000, 23), F(102), 0.45)
place(sfx, swoosh(0.3, 400, 2500, 7), F(170), 0.45)
# DAN, STOP SMILING: glitch hit + slow typing
place(sfx, boom(1.0), F(232), 0.55); place(sfx, static(0.2, 3) * 2.5 * env(int(0.2 * SR), 0.002, 0.15), F(232), 0.8)
for i in range(18): place(sfx, keyclick(30 + i), F(236) + i / 0.75 / 30, 0.9)
place(sfx, thud(), F(304), 0.9)
for i in range(26): place(sfx, keyclick(60 + i), F(354) + i / 1.3 / 30, 0.8)
for i in range(24): place(sfx, keyclick(90 + i), F(408) + i / 1.3 / 30, 0.8)
for k, s in enumerate([F(420), F(428), F(436), F(446)]): place(sfx, knock(k), s, 1.0)
for s in [F(462), F(471), F(480)]: place(sfx, tick() * 3, s, 1.0)
place(sfx, buzzer(0.9), F(489), 1.0); place(sfx, boom(1.4), F(489), 0.5)
place(sfx, rattle(0.6), F(512), 1.0); place(sfx, rattle(0.6), F(530), 1.0)
place(sfx, creak(1.1), F(598), 1.0); place(sfx, thud(), F(620), 0.9)
place(sfx, swoosh(0.3, 400, 3000, 15), F(638), 0.5); place(sfx, swoosh(0.3, 400, 3000, 17), F(698), 0.45)
place(sfx, pop(True), F(722), 0.4); place(sfx, swoosh(0.3, 300, 2000, 31), F(772), 0.45)
place(sfx, boom(1.4), F(806), 0.5); place(sfx, swoosh(0.25, 3000, 300, 19), F(860), 0.8)
for i in range(20): place(sfx, keyclick(120 + i), F(884) + i / 0.6 / 30, 1.0)
place(sfx, boom(1.6), F(946), 0.65); place(sfx, static(0.25, 5) * 2.5 * env(int(0.25 * SR), 0.002, 0.15), F(944), 0.8)
place(sfx, swoosh(0.25, 800, 4000, 17), F(991), 0.6)
place(sfx, click(), F(1033), 1.0); place(sfx, ding(2093), F(1039), 0.6)
for i in range(8): place(sfx, keyclick(200 + i), D - F(22) + i * 0.05, 0.8)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
