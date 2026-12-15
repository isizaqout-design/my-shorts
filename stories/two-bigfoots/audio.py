import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def pluck(f, d=0.28, k=10): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x) + 0.12 * np.sin(6 * np.pi * f * x)) * expd(len(x), k)
def bassoon(f, d): x = t(d); s = sum(np.sin(2 * np.pi * f * k * x) * a for k, a in [(1, .7), (2, 1), (3, .6), (4, .3), (5, .15)]); return s * env(len(x), 0.02, 0.06) * 0.35
def slide(d, f0, f1): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * 0.35
def stomp(g=1.0): return boom(0.7)[:int(0.7 * SR)] * g
def coin(): o = np.zeros(int(0.5 * SR)); place(o, ding(1975.5) * 0.7, 0); place(o, ding(2637) * 0.8, 0.07); return o
def cricket(): x = t(0.35); return np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 28 * x) > 0) * env(len(x), 0.02, 0.1) * 0.12
def growl(d=1.0): x = t(d); f = 62 + 8 * np.sin(2 * np.pi * 3 * x); s = np.mod(np.cumsum(f) / SR, 1) * 2 - 1; return lpf(s, 420) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * x)) * env(len(x), 0.12, 0.35)
# ---- sneaky bassoon + pizzicato groove in D minor, 126 bpm ----
bt = 60 / 126 / 2
bs = [73.42, 0, 110, 0, 87.31, 0, 110, 0, 98.0, 0, 116.54, 110, 0, 98.0, 87.31, 82.41]
ml = [587.33, 0, 698.46, 0, 880, 0, 698.46, 659.25, 587.33, 0, 554.37, 0, 587.33, 0, 440, 0]
def groove(a, b, vol=1.0, mel=True):
    for i, s in enumerate(np.arange(a, b, bt)):
        B = bs[i % 16]; m = ml[i % 16]
        if B: place(music, bassoon(B * 2, bt * 0.8), s, 0.75 * vol); place(music, pluck(B, 0.3, 8), s, 0.5 * vol)
        if m and mel and (i // 16) % 2 == 1 or (m and mel and i % 32 < 8): place(music, pluck(m, 0.22, 14), s, 0.4 * vol)
        if i % 4 == 2: place(music, tick(), s, 0.6 * vol)
groove(0, F(592))
x = t(F(172)); dr = (np.sin(2 * np.pi * 55 * x) + 0.6 * np.sin(2 * np.pi * 58.3 * x) + 0.4 * np.sin(2 * np.pi * 110.5 * x)) * env(len(x), 0.4, 0.2) * 0.5   # suspense drone for the live feed
place(music, dr, F(592), 0.9)
for f in range(600, 760, 20): place(music, heartbeat(), F(f), 0.8)
for i, s in enumerate(np.arange(F(763), F(838), bt / 2)): place(music, pluck([293.66, 349.23, 440, 349.23, 311.13, 369.99, 466.16, 369.99][i % 8], 0.15, 16), s, 0.6); (i % 2 == 0) and place(music, pluck(73.42, 0.2, 10), s, 0.8)  # chase
groove(F(846), F(1000), 0.9)
for i in range(16): place(music, tick(), F(998 + i * 2), 0.25 + i * 0.03)  # roll before the footprint
groove(F(1056), D - 0.2, 1.0)
music = reverb(music, 0.12, 1.1); music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---- sfx ----
place(sfx, chime(987.8, 1318.5)[:int(1.2 * SR)], 0.0, 0.9); place(sfx, pop(True), 0.0, 0.9); place(sfx, stomp(), 0.0, 0.7)
for f in (19, 38): place(sfx, stomp(), F(f), 0.45)
place(sfx, swoosh(0.3, 400, 4000, 21), F(52), 0.7); place(sfx, slide(0.3, 400, 1100), F(62), 0.6)
place(sfx, slide(0.45, 700, 260), F(112), 0.5); place(sfx, pop(False), F(124), 0.8)
place(sfx, coin(), F(178), 1.0)
for i in range(7): place(sfx, click(), F(214 + i * 5), 0.8)
for i in range(5): place(sfx, bp(noise(0.9, 60 + i), 500 + 200 * i, 2600) * env(int(0.9 * SR), 0.2, 0.4) * 0.12, F(212 + i * 3), 0.8)  # crowd
place(sfx, static(0.2), F(253), 2.0); place(sfx, click(), F(270), 1.0); place(sfx, click(), F(285), 1.0); place(sfx, pop(True), F(270), 0.7)
for f in (306, 330, 480, 500, 520, 700, 722): place(sfx, cricket(), F(f), 1.0)
for f in (312, 324, 336): place(sfx, stomp(), F(f), 0.35)
place(sfx, creak(0.5), F(346), 0.5); place(sfx, pop(True), F(366), 1.3); place(sfx, slide(0.5, 300, 1500), F(366), 0.8)
place(sfx, ding(1318.5), F(392), 0.6); place(sfx, coin(), F(446), 1.0)
for i in range(7): place(sfx, slide(0.12, 520 + 40 * (i % 2), 380), F(474 + i * 8), 0.28)
place(sfx, buzz(0.5), F(543), 0.9); place(sfx, ding(1760), F(545), 0.6)
place(sfx, static(1.2), F(592), 0.8); place(sfx, pop(True), F(594), 0.7); place(sfx, pop(True), F(610), 0.7)
place(sfx, static(0.15, 9), F(627), 3.0); place(sfx, boom(), F(628), 1.0); place(sfx, buzz(0.3), F(642), 0.5); place(sfx, growl(1.1), F(660), 0.55)
place(sfx, slide(0.3, 300, 1300), F(763), 0.9)
for i in range(12): place(sfx, thud()[:int(0.25 * SR)], F(766 + i * 3), 0.3)
place(sfx, swoosh(0.5, 300, 5000, 13), F(796), 1.0); place(sfx, growl(0.5), F(822), 0.4)
place(sfx, ding(1046.5), F(846), 0.4); place(sfx, slide(0.25, 600, 420), F(932), 0.5); place(sfx, swoosh(0.35, 800, 6000, 17), F(953), 0.8); place(sfx, coin(), F(996), 0.7)
place(sfx, boom(), F(1031), 1.1); place(sfx, lpf(noise(0.35, 33), 1200) * expd(int(0.35 * SR), 12), F(1031), 1.1)
place(sfx, pop(True), F(1056), 0.7); place(sfx, click(), F(1084), 1.2); place(sfx, ding(2093), F(1090), 0.6)
n = int(F(300) * SR); birds = np.zeros(N)
for i in range(6): place(birds, slide(0.09, 2600 + 300 * (i % 3), 3400), F(6 + i * 15), 0.15); place(birds, slide(0.09, 3000, 2500), F(1060 + i * 9), 0.15)
sfx += birds + lpf(noise(D, 41), 400) * 0.015
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
