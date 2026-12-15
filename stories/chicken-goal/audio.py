import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
def pluck(f, d=0.28, k=10): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x) + 0.12 * np.sin(6 * np.pi * f * x)) * expd(len(x), k)
def brass(f, d): x = t(d); s = sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8)); return lpf(s, 1500) * env(len(x), 0.02, 0.08) * 0.3
def kickd(): x = t(0.22); return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-x * 28) + 46) / SR) * expd(len(x), 14)
def clap(s=1): return bp(noise(0.12, s), 900, 5000) * expd(int(0.12 * SR), 34) * 0.5
def whistle(d=0.5): x = t(d); return np.sin(2 * np.pi * (2850 * x + 6 * np.sin(2 * np.pi * 38 * x))) * env(len(x), 0.01, 0.05) * 0.35
def crowd(d, seed=1, f0=350, f1=2100): x = t(d); return bp(noise(d, seed), f0, f1) * env(len(x), 0.15, 0.35) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.9 * x))
def ballkick(): return np.concatenate([thud()[:int(0.18 * SR)] * 1.1 + clap(5).repeat(2)[:int(0.18 * SR)] * 0.7, np.zeros(100)])
def cluck(p=1.0):
    o = np.zeros(int(0.42 * SR))
    for a, d, f0, f1 in [(0, .06, 620, 480), (.1, .06, 640, 490), (.2, .2, 560, 1080)]:
        x = t(d); f = p * f0 * (f1 / f0) ** (x / d); ph = np.cumsum(f) / SR; place(o, bp(np.mod(ph, 1) * 2 - 1, 500, 3200) * env(len(x), 0.008, 0.04) * 0.6, a)
    return o
def splat(): d = 0.5; return lpf(noise(d, 77), 900) * expd(int(d * SR), 10) * 1.3 + slide(d, 260, 70, 0.5) * expd(int(d * SR), 8)
# ---- tense stadium stomp-stomp-clap, 120 bpm, E minor ----
bt = 0.25; bs = [82.41, 82.41, 98.0, 82.41, 73.42, 73.42, 98.0, 123.47]
def beat(a, b, v=1.0, lead=False):
    for i, s in enumerate(np.arange(a, b - 0.05, bt)):
        k = i % 8
        if k in (0, 1, 4, 5): place(music, kickd(), s, 0.95 * v)
        if k in (2, 6): place(music, clap(i % 5), s, 1.0 * v)
        place(music, pluck(bs[(i // 2) % 8], 0.24, 9), s, 0.55 * v)
        if lead: place(music, pluck([329.6, 392, 493.9, 392, 440, 392, 370, 293.7][k], 0.18, 15), s, 0.35 * v)
beat(0, F(298), 1.0); 
for a, n in [(300, [164.8, 196, 246.9]), (355, [146.8, 185, 220]), (412, [123.5, 155.6, 185])]:   # sad brass for the closed club
    for q in n: place(music, brass(q, F(54) if a < 412 else F(26)), F(a), 0.42)
beat(F(437), F(582), 1.0, True)
for i in range(12): place(music, kickd(), F(585 + i * 3.4), 0.4 + i * 0.05)
beat(F(625), F(740), 1.15, True)
for i, s in enumerate(np.arange(F(742), F(819), 0.25)): place(music, pluck([329.6, 415.3, 493.9, 659.3][i % 4], 0.3, 8), s, 0.5)
for i in range(6): place(music, heartbeat(), F(821 + i * 11), 1.0)
beat(F(886), F(960), 0.9); beat(F(960), D - 0.1, 1.0, True)
music = reverb(music, 0.14, 1.2); music[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))
# ---- sfx ----
bed = bp(noise(D, 41), 250, 1500) * 0.022; bed[int(F(300) * SR):int(F(437) * SR)] *= 0.12; sfx += bed
place(sfx, cluck(1.1), 0.0, 1.5); place(sfx, crowd(1.6, 2), 0.0, 0.5); place(sfx, boom(0.8)[:int(0.8 * SR)], 0.0, 0.6)
place(sfx, swoosh(0.25, 400, 4000, 21), F(45), 0.8); place(sfx, pop(False), F(52), 1.0); place(sfx, cluck(1.3), F(62), 0.8)
place(sfx, crowd(1.5, 3), F(94), 0.4); place(sfx, boom(1.0), F(143), 0.7); place(sfx, splat(), F(168), 0.9); place(sfx, pop(True), F(171), 0.7)
for i in range(4): place(sfx, slide(0.1, 1500 + 200 * i, 1900 + 200 * i, 0.2), F(176 + i * 8), 0.5)
place(sfx, swoosh(0.5, 300, 2500, 4), F(230), 0.5); place(sfx, pop(True), F(262), 0.8)
place(sfx, flash_whoosh(), F(296), 0.7); place(sfx, creak(0.9), F(304), 0.8); place(sfx, thud(), F(302), 0.7)
for i in range(13): place(sfx, click(), F(357 + i * 2), 0.6)
place(sfx, ding(1046), F(383), 0.6); place(sfx, cluck(0.75), F(415), 0.9)
place(sfx, flash_whoosh(), F(434), 0.6); place(sfx, ballkick(), F(449), 1.6); place(sfx, whistle(0.45), F(459), 0.9); place(sfx, thud(), F(465), 1.0); place(sfx, swoosh(0.35, 500, 5000, 8), F(480), 0.9); place(sfx, thud(), F(490), 0.9)
for i, f in enumerate((511, 530, 552, 566)): place(sfx, crowd(0.9, 20 + i, 500, 2800), F(f), 1.0)
for f in (513, 521, 529, 553): place(sfx, pop(True), F(f), 0.6)
place(sfx, slide(0.35, 400, 900), F(588), 0.6); place(sfx, cluck(1.35), F(597), 1.1); place(sfx, boom(), F(625), 1.0)
for i in range(22): place(sfx, kickd(), F(627 + i * 5.2), 0.5 + (i / 22) * 0.4)   # fox footsteps
place(sfx, swoosh(0.4, 400, 5000, 3), F(658), 0.8); place(sfx, slide(0.4, 700, 420), F(704), 0.5)
place(sfx, flash_whoosh(), F(739), 0.7); place(sfx, ballkick(), F(757), 1.6); place(sfx, whistle(0.25), F(780), 1.0); place(sfx, whistle(0.6), F(790), 1.0); place(sfx, thud(), F(783), 0.8)
place(sfx, slide(0.3, 500, 1700, 0.5), F(826), 1.0); place(sfx, splat(), F(834), 1.7); place(sfx, boom(0.8)[:int(0.8 * SR)], F(834), 0.7)
place(sfx, crowd(1.2, 31, 200, 900), F(862), 1.0); place(sfx, boom(), F(862), 0.9)
for f in (886, 919, 960): place(sfx, ding(1318 if f == 886 else 1568), F(f), 0.8); place(sfx, swoosh(0.2, 500, 4000, f % 9), F(f - 2), 0.7)
place(sfx, click(), F(1016), 1.4); place(sfx, ding(2093), F(1022), 0.6); place(sfx, swoosh(0.3, 400, 4000, 21), F(1032), 0.7); place(sfx, crowd(0.8, 2), F(1034), 0.5)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
