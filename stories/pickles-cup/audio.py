import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def tri(f, d): x = t(d); return 2 * np.abs(2 * (x * f - np.floor(x * f + 0.5))) - 1
def pluck(f, d=0.28, k=10): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)) * expd(len(x), k)
def brass(f, d): x = t(d); s = sum(np.sin(2 * np.pi * f * k * x) / k ** 1.3 for k in range(1, 7)); return lpf(s, 2200) * env(len(x), 0.04, 0.25)
# ---- 1. heist (0 - 14.5 s): sneaky pizzicato in A minor, 120 bpm ----
bt = 0.25; seq = [110, 0, 130.81, 0, 146.83, 0, 155.56, 146.83, 110, 0, 164.81, 0, 155.56, 146.83, 130.81, 0]
for i, s in enumerate(np.arange(0.0, 14.4, bt)):
    f0 = seq[i % 16]
    if f0: place(music, pluck(f0, 0.24, 14), s, 0.9 if s > 7.5 else 0.7)
    if i % 4 == 2: place(music, tick(), s, 0.6)
for i, s in enumerate(np.arange(0.0, 14.4, 2.0)):
    pad = lpf(tri(220 * [1, 1, 1.189, 0.944][i % 4], 2.0), 900) * env(int(2.0 * SR), 0.3, 0.4); place(music, pad, s, 0.12)
# ---- 2. arrest/no trophy (14.5 - 18.6): low pulse then a deflating "wah" ----
for s in np.arange(11.2, 13.4, 0.5): place(music, heartbeat(), s, 1.0)
for i, f0 in enumerate([196, 185, 174.6, 164.8]): place(music, brass(f0, 0.45), 13.6 + i * 0.32, 0.25)
# ---- 3. the walk (13.9 - 20.6): bouncy major ukulele-ish ----
WALK = F(416); REV = F(619)
prog = [[261.63, 329.63, 392.0], [293.66, 349.23, 440.0], [329.63, 392.0, 493.88], [293.66, 349.23, 440.0]]
for i, s in enumerate(np.arange(WALK, F(591), 0.3)):
    ch = prog[(i // 4) % 4]; place(music, pluck(ch[i % 3] * (2 if i % 2 else 1), 0.25, 12), s, 0.55)
    if i % 2 == 0: place(music, pluck(ch[0] / 2, 0.3, 8), s, 0.7)
# suspense hold before the reveal
hold = lpf(tri(196, REV - F(591) + 0.1), 1200) * env(int((REV - F(591) + 0.1) * SR), 0.2, 0.05); place(music, hold, F(591), 0.25)
# ---- 4. reveal + party (20.6 - 25.6): fanfare + march ----
for f0, d0 in [(392, 0), (523.25, 0.15), (659.25, 0.3), (783.99, 0.45)]: place(music, brass(f0, 1.1), REV + d0, 0.35)
WIN = F(662)
mel = [523.25, 523.25, 659.25, 783.99, 659.25, 698.46, 783.99, 880, 783.99, 659.25, 698.46, 587.33, 523.25, 659.25, 783.99, 1046.5]
for i, s in enumerate(np.arange(WIN, F(769), 0.25)):
    place(music, brass(mel[i % 16], 0.22), s, 0.22)
    if i % 2 == 0: place(music, pluck(130.81 if (i // 8) % 2 == 0 else 98.0, 0.3, 8), s, 0.9)
    if i % 4 == 0: place(music, thud() * 0.3, s, 0.5)
# ---- 5. Brazil 1983 + never found (25.6 - 32.3): dark low drone + sad bell notes ----
BR = F(769)
dr = lpf(tri(55, F(970) - BR), 220) * env(int((F(970) - BR) * SR), 0.2, 0.4); place(music, dr, BR, 0.5)
for i, s in enumerate(np.arange(BR, F(880), 0.25)): place(music, pluck([110, 0, 116.54, 0][i % 4] or 1, 0.2, 16) if i % 2 == 0 else np.zeros(10), s, 0.6)
for i, (f0, s) in enumerate([(659.25, F(885)), (587.33, F(905)), (523.25, F(925)), (493.88, F(945))]): place(music, ding(f0) * 0.8, s, 0.6)
# ---- 6. outro (32.3 - end): light pluck groove ----
pl = [392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 659.25, 523.25]
for i, s in enumerate(np.arange(F(970), D - 0.3, 0.25)):
    place(music, pluck(pl[i % 8], 0.3, 12), s, 0.5)
    if i % 2 == 0: place(music, pluck(98.0, 0.3, 8), s, 0.6)
music = reverb(music, 0.16, 1.3)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
def smash(seed=4):
    o = np.zeros(int(1.4 * SR)); place(o, crumble(1.0, seed) * 1.4, 0); place(o, hpf(noise(0.25, seed + 5), 3000) * expd(int(0.25 * SR), 14) * 0.9, 0); place(o, ding(2637) * 0.25, 0); return o
def whistle(d=0.6): x = t(d); f = 2600 + 120 * np.sin(2 * np.pi * 28 * x); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.1) * 0.35
def sniff(seed): d = 0.12; return bp(noise(d, seed), 1500, 6000) * np.sin(np.pi * t(d) / d) * 0.5
def bark(): d = 0.18; x = t(d); f = 520 * np.exp(-x * 6) + 300; s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + bp(noise(d, 77), 400, 2500) * 0.6; return lpf(s, 2500) * env(len(x), 0.005, 0.08)
def cheer(d, seed=88): x = t(d); return bp(noise(d, seed), 300, 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * x) ** 2) * env(len(x), 0.3, 0.8) * 0.7
def paper(d=0.4, seed=33): return bp(noise(d, seed), 1200, 7000) * (np.random.default_rng(seed).random(int(d * SR)) > 0.6) * env(int(d * SR), 0.02, 0.1) * 0.5
place(sfx, smash(), 0.0, 1.0); place(sfx, boom(), 0.0, 0.6)
place(sfx, whistle(0.5), 0.55, 0.8); place(sfx, whistle(0.4), 1.2, 0.6)
place(sfx, swoosh(0.45, 300, 5000, 13), F(49), 0.9); place(sfx, thud(), F(61), 0.6)
place(sfx, flash_whoosh(), F(106), 0.5)
place(sfx, paper(0.5), F(228), 1.0)
for i in range(7): place(sfx, pop(i % 2 == 0) * 0.5, F(232 + i * 6), 0.6)
place(sfx, ding(523.25), F(300), 0.4)
place(sfx, whistle(0.7), F(336), 0.9); place(sfx, thud(), F(345), 0.5)
place(sfx, swoosh(0.3, 400, 3000, 21), F(376), 0.6)
place(sfx, bark(), F(470), 0.9); place(sfx, bark(), F(478), 0.7)
for i, s in enumerate(np.arange(F(530), F(588), 0.22)): place(sfx, sniff(i), s, 0.9)
place(sfx, paper(0.6, 41), F(606), 1.0)
place(sfx, boom(), REV, 0.7); place(sfx, chime(1046.5, 1318.5), REV, 0.6)
place(sfx, bark(), F(648), 0.8)
place(sfx, cheer(3.4), WIN, 1.0)
for s in [F(664), F(672), F(690)]: place(sfx, pop(True), s, 0.6)
place(sfx, bark(), F(735), 0.8); place(sfx, cheer(1.3, 91) * 0.6, F(740), 0.8)
place(sfx, flash_whoosh(), F(767), 0.6)
place(sfx, creak(), F(790), 0.4)
place(sfx, smash(9), F(828), 0.9); place(sfx, thud(), F(829), 0.6)
place(sfx, boom(), F(922), 0.5); place(sfx, thud(), F(934), 1.0)
for i, s in enumerate(np.arange(F(992), F(1010), 0.22)): place(sfx, sniff(i + 20), s, 0.7)
place(sfx, ding(2093), F(1002), 0.5)
place(sfx, click(), F(CLICK := 1015), 1.0); place(sfx, pop(True), F(1025), 0.5); place(sfx, ding(2093), F(1021), 0.5)
sfx += lpf(noise(D, 41), 400) * 0.02
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
