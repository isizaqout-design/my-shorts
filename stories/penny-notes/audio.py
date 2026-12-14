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
def coin(): o = np.zeros(int(0.5 * SR)); place(o, ding(1975.5) * 0.7, 0); place(o, ding(2637) * 0.8, 0.07); return o
def water(d, seed=5, lo=300, hi=3000): x = t(d); return bp(noise(d, seed), lo, hi) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * x)) * env(len(x), 0.1, 0.3) * 0.5
def slide(d=0.5, f0=400, f1=1400): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.08) * 0.35
def wah(f0, d=0.45): x = t(d); f = f0 * (1 - 0.06 * x / d); s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k ** 1.2 for k in range(1, 6)); return lpf(s, 1500) * env(len(x), 0.03, 0.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * x))
def clipper(d): x = t(d); return (np.sign(np.sin(2 * np.pi * 120 * x)) * 0.3 + bp(noise(d, 12), 2000, 6000) * 0.2) * env(len(x), 0.02, 0.05) * 0.5
# ---- playful pizzicato groove in C major, 132 bpm (whole video, ducks under the payoff) ----
bt = 60 / 132 / 2
bass = [130.81, 0, 196.0, 0, 174.61, 0, 196.0, 0, 110.0, 0, 164.81, 0, 146.83, 0, 196.0, 0]
mel = [523.25, 0, 659.25, 587.33, 0, 523.25, 783.99, 0, 698.46, 659.25, 0, 587.33, 523.25, 0, 587.33, 659.25]
END = F(848)
for i, s in enumerate(np.arange(0.0, END, bt)):
    b = bass[i % 16]; m = mel[i % 16]
    if b: place(music, pluck(b, 0.3, 8), s, 0.8)
    if m and (i // 16) % 2 == 1: place(music, pluck(m, 0.22, 14), s, 0.4)
    if i % 4 == 2: place(music, tick(), s, 0.5)
# payoff: sad trombone, then outro groove
for i, f0 in enumerate([293.66, 277.18, 261.63, 246.94]): place(music, wah(f0, 0.5 if i < 3 else 1.1), F(872) + i * 0.48, 0.5)
for i, s in enumerate(np.arange(F(960), D - 0.3, bt)):
    b = bass[i % 16]; m = mel[(i + 4) % 16]
    if b: place(music, pluck(b, 0.3, 8), s, 0.8)
    if m: place(music, pluck(m, 0.22, 14), s, 0.4)
music = reverb(music, 0.14, 1.2)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
place(sfx, coin(), 0.0, 1.0); place(sfx, pop(True), 0.0, 0.7)
for i in range(1, 9): place(sfx, coin() * 0.6, F(i * 6), 0.6)
for i in range(6): place(sfx, coin() * 0.55, F(62 + i * 7), 0.6)
for i in range(6): place(sfx, pop(i % 2 == 0), F(128 + i * 9), 0.5)
place(sfx, clipper(1.1), F(150), 0.5); place(sfx, clipper(0.8), F(205), 0.6)
place(sfx, swoosh(0.3, 400, 3000, 21), F(296), 0.5)
for at in [334, 348, 360, 372, 384]: place(sfx, coin() * 0.6, F(at), 0.6)
place(sfx, flash_whoosh(), F(330), 0.4)
place(sfx, water(1.8, 7, 400, 4000), F(402), 0.9)
for i in range(4): place(sfx, drip(), F(452 + i * 11), 0.7)
place(sfx, water(1.6, 9, 200, 1500), F(455), 0.8)
place(sfx, water(4.0, 13, 200, 2000) * 0.5, F(502), 0.5)
place(sfx, slide(0.45, 350, 1500), F(608), 0.8); place(sfx, swoosh(0.35, 300, 5000, 13), F(620), 0.7)
for i in range(6): place(sfx, tap(i + 3), F(630 + i * 5), 0.6)
place(sfx, water(11.0, 17, 200, 2500) * 0.6, F(668), 0.6)
for i in range(10): place(sfx, drip(), F(672 + i * 13), 0.5)
for at in [748, 762, 776]: place(sfx, coin() * 0.6, F(at), 0.6)
place(sfx, buzz(0.6), F(822), 0.7)
place(sfx, boom(), F(848), 0.6); place(sfx, thud(), F(849), 0.8)
place(sfx, ding(1568), F(918), 0.5); place(sfx, pop(True), F(960), 0.6)
place(sfx, click(), F(1036), 1.0); place(sfx, pop(True), F(1046), 0.5); place(sfx, ding(2093), F(1042), 0.5)
sfx += lpf(noise(D, 41), 400) * 0.02
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
