import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def pluck(f, d=0.28, k=10): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)) * expd(len(x), k)
def pad(f, d): x = t(d); s = sum(np.sin(2 * np.pi * f * k * x + k) / k ** 1.5 for k in range(1, 5)); return lpf(s, 900) * env(len(x), 0.4, 0.6)
def stab(): x = t(0.9); s = sum(np.sin(2 * np.pi * f * x) for f in [110, 130.81, 164.81, 220]); return lpf(s, 1600) * expd(len(x), 4) * 0.5
def paper(seed=3, d=0.25): x = t(d); return bp(noise(d, seed), 1500, 7000) * env(len(x), 0.01, 0.12) * 0.5
def stampfx():
    o = thud() * 0.9; c = bp(noise(0.12, 4), 200, 2000) * expd(int(0.12 * SR), 30) * 0.6; o[:len(c)] += c; return o
def heartbeat2(): n = int(0.16 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * 55 * x) * np.exp(-x * 25)
# ---- tense pizzicato in A minor, 120 bpm + clock ticks (pauses for the silent beat at 662-689) ----
bt = 60 / 120 / 2
bass = [110.0, 0, 110.0, 0, 130.81, 0, 110.0, 0, 98.0, 0, 98.0, 0, 82.41, 0, 98.0, 0]
mel = [440.0, 0, 523.25, 0, 493.88, 0, 440.0, 0, 392.0, 0, 440.0, 0, 329.63, 0, 0, 0]
def groove(a, b, melOn=True, g=1.0):
    for i, s in enumerate(np.arange(a, b, bt)):
        bb = bass[i % 16]; m = mel[i % 16]
        if bb: place(music, pluck(bb, 0.3, 8), s, 0.8 * g)
        if melOn and m and (i // 16) % 2 == 1: place(music, pluck(m, 0.2, 14), s, 0.35 * g)
        if i % 2 == 0: place(music, tick(), s, 0.6 * g)
groove(0.0, F(650))
place(music, pad(55, F(940 - 650)), F(650), 0.35)
for k in range(5): place(music, heartbeat2(), F(664) + k * 0.55, 0.9); place(music, heartbeat2(), F(664) + k * 0.55 + 0.16, 0.6)
groove(F(758), F(850), melOn=False, g=0.8)
# quiz-show plucks for the choice, then outro groove
for i, f0 in enumerate([523.25, 659.25, 783.99, 1046.5]): place(music, pluck(f0, 0.3, 9), F(852) + i * 0.09, 0.4)
for i, f0 in enumerate([392.0, 493.88, 587.33, 783.99]): place(music, pluck(f0, 0.3, 9), F(899) + i * 0.09, 0.4)
groove(F(945), D - 0.3, melOn=True, g=0.9)
music = reverb(music, 0.15, 1.2)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
place(sfx, stab(), 0.0, 1.0); place(sfx, stampfx(), F(6), 0.9); place(sfx, paper(3), 0.05, 0.8)
place(sfx, swoosh(0.3, 400, 3000, 21), F(46), 0.6); place(sfx, paper(5, 0.4), F(48), 0.8)
place(sfx, stampfx(), F(88), 0.8)
for i in range(8): place(sfx, tap(i + 30), F(132 + i * 6), 0.3)
place(sfx, flash_whoosh(), F(184), 0.4); place(sfx, swoosh(0.35, 800, 5000, 9), F(198), 0.7); place(sfx, paper(7), F(214), 0.7)
for i in range(6): place(sfx, tap(i + 40) * 1.4, F(242 + i * 5), 0.35)  # chalk
place(sfx, boom() * 0.5, F(276), 0.5); place(sfx, pop(False), F(276), 0.6)
for i in range(6): place(sfx, tap(i + 50) * 1.5, F(296 + i * 7), 0.45)  # footsteps
place(sfx, stab(), F(350), 0.6)
place(sfx, flash_whoosh(), F(414), 0.4); place(sfx, stampfx(), F(446), 1.0)
place(sfx, pop(False), F(480), 0.5)
place(sfx, stampfx(), F(512), 0.6); place(sfx, stampfx(), F(518), 0.6); place(sfx, stampfx(), F(548), 1.0); place(sfx, boom() * 0.6, F(548), 0.6)
place(sfx, flash_whoosh(), F(577), 0.4); place(sfx, stampfx(), F(580), 1.0)
for i in range(4): place(sfx, tap(i + 60) * 1.5, F(586 + i * 8), 0.4)
place(sfx, swoosh(0.5, 300, 2000, 17), F(700), 0.6); place(sfx, paper(11, 0.6), F(700), 0.9)
place(sfx, paper(13, 0.4), F(758), 0.7); place(sfx, ding(1318.5), F(770), 0.35)
place(sfx, pop(True), F(850), 0.6); place(sfx, pop(True), F(897), 0.6); place(sfx, pop(True), F(945), 0.5)
place(sfx, click(), F(1030), 1.0); place(sfx, pop(True), F(1040), 0.5); place(sfx, ding(2093), F(1036), 0.5)
sfx += lpf(noise(D, 41), 500) * 0.015   # room tone
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
