import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/my-shorts/stories/trailer-home"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: (f if f < 100 else (100 + (f - 100) * 39 / 46 if f < 146 else f - 7)) / 30  # story frames are v1 timeline; voice v2 is 7 frames shorter after the hook
music = np.zeros(N); sfx = np.zeros(N)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def pluck(f, d=0.35):
    x = t(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2 * x)) * expd(len(x), 9)
def braam(d=1.6, f0=55.0):
    x = t(d); s = sum(saw(f0 * m * det, d) for m in [1, 1.5, 2] for det in [0.995, 1.005])
    return lpf(s, 700) * env(len(x), 0.02, 0.9) * 0.35
# tense pad (minor) + ticking pulse; drops out in the pause, swells at the reveal
pad = np.zeros(N)
for f0 in [55.0, 82.41, 98.0, 130.81]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, D)
shape = np.interp(np.arange(N) / SR, [0, F(240), F(341), F(447), F(540), F(600), F(720), F(744), F(821), F(932), D],
                  [0.55, 0.6, 0.8, 1.0, 0.7, 0.6, 0.9, 0.15, 0.7, 1.0, 0.6])
music += lpf(pad, 480) * shape * env(N, 0.005, 0.3) * 0.09
notes = [110.0, 130.81, 123.47, 98.0]
for i, s in enumerate(np.arange(0.0, F(720), 60 / 104 / 2)):
    if F(244) < s < F(279): continue
    place(music, lpf(pluck(notes[(i // 2) % 4] * (2 if i % 2 else 1), 0.3), 1100), s, 0.5 if s < F(341) else 0.75)
for s in np.arange(F(744), F(821), 0.55): place(music, heartbeat(), s, 1.3)
for i, s in enumerate(np.arange(F(821), D - 0.3, 60 / 120 / 2)):
    place(music, lpf(pluck([110.0, 164.81, 146.83, 130.81][(i // 2) % 4] * (2 if i % 2 else 1), 0.28), 1500), s, 0.8)
    if i % 4 == 0: place(music, lpf(pluck(55.0, 0.5), 250), s, 1.4)
place(music, braam(1.8), F(447), 1.0); place(music, braam(1.5, 49.0), F(514), 1.2); place(music, braam(1.4, 61.7), F(821), 0.9)
music = reverb(music, 0.2, 1.4)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def projector(d):
    x = t(d); return (bp(noise(d, 3), 300, 2500) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 24 * x)))) * 0.25
def crowd_laugh(d=1.2, seed=7):
    out = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for k in range(14):
        f0 = r.uniform(180, 420); dd = r.uniform(0.6, d - 0.1); x = t(dd)
        am = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(5, 8) * x)
        v = bp(noise(dd, seed + k), f0, f0 * 4) * am * env(len(x), 0.05, 0.35)
        place(out, v * 0.5, r.uniform(0, 0.15), 1)
    return out
def step(seed): return lpf(noise(0.07, seed), 500) * expd(int(0.07 * SR), 50) * 1.2
def jingle(seed):
    out = np.zeros(int(0.5 * SR))
    for k in range(6): place(out, sum(np.sin(2 * np.pi * fr * t(0.12)) for fr in [3100 + 400 * ((k * 7 + seed) % 5), 4700 + 300 * (k % 3)]) * expd(int(0.12 * SR), 40) * 0.12, k * 0.05, 1)
    return out
def ringback(d=0.9): x = t(d); return (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)) * 0.12 * env(len(x), 0.01, 0.05)
def dtmf(seed): x = t(0.1); a, b = [(697, 1209), (941, 1336), (697, 1209)][seed % 3]; return (np.sin(2 * np.pi * a * x) + np.sin(2 * np.pi * b * x)) * 0.15 * env(len(x), 0.003, 0.02)
# cold open: boom + projector flicker + sting
place(sfx, boom(1.6), 0.0, 0.8); place(sfx, ding(1046), 0.0, 0.35); place(sfx, projector(1.6), 0.0, 0.6)
place(sfx, swoosh(0.3, 500, 3000), F(44), 0.5); place(sfx, boom(1.0), F(66), 0.35)
place(sfx, flash_whoosh(), F(98), 0.5); place(sfx, static(0.25, 4) * 2.5 * env(int(0.25 * SR), 0.002, 0.15), F(100), 0.6)
for fr in [146, 175, 211]: place(sfx, tick(), F(fr), 0.8); place(sfx, swoosh(0.2, 600, 2500, fr), F(fr) - 0.08, 0.25)
place(sfx, crowd_laugh(1.3), F(246), 1.4)
place(sfx, static(0.2, 6) * 2 * env(int(0.2 * SR), 0.002, 0.12), F(341), 0.6)
place(sfx, creak(1.3), F(345), 1.0)
for i in range(6): place(sfx, step(20 + i), F(354) + i * 0.33, 1.0)
place(sfx, jingle(1), F(398), 1.0); place(sfx, jingle(2), F(412), 0.8)
place(sfx, boom(1.8), F(447), 0.6); place(sfx, thud(), F(514), 1.0); place(sfx, boom(1.4), F(514), 0.7)
place(sfx, swoosh(0.3, 3000, 400, 21), F(540), 0.5)
for i in range(3): place(sfx, dtmf(i), F(548) + i * 0.15, 0.9)
place(sfx, ringback(0.9), F(566), 0.8)
place(sfx, flash_whoosh(), F(598), 0.5); place(sfx, static(0.35, 8) * 2 * env(int(0.35 * SR), 0.002, 0.2), F(604), 0.5)
place(sfx, swoosh(0.25, 400, 2500, 23), F(636), 0.4)
place(sfx, thud(), F(681), 0.8); place(sfx, ding(1318), F(690), 0.25)
place(sfx, boom(1.6), F(821), 0.7); place(sfx, ding(988), F(821), 0.3)
place(sfx, swoosh(0.45, 5000, 300, 27), F(848), 0.7); place(sfx, static(0.3, 9) * 2.5 * env(int(0.3 * SR), 0.002, 0.2), F(851), 0.6)
place(sfx, jingle(3), F(896), 1.0); place(sfx, thud(), F(892), 0.6)
place(sfx, swoosh(0.25, 800, 4000, 17), F(932), 0.6)
place(sfx, click(), F(972), 1.0); place(sfx, ding(2093), F(978), 0.6)
place(sfx, boom(1.0), D - 0.5, 0.4); place(sfx, projector(0.5), D - 0.5, 0.5)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
