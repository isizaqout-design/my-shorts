import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/work"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
TWIST, SUB = F(936), F(990)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# pad: A minor, detuned, swelling to the twist
pad = np.zeros(int(TWIST * SR))
for f0 in [55.0, 110.0, 130.81, 164.81]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, TWIST)
pad = lpf(pad, 650) * np.linspace(0.3, 0.75, len(pad)) * env(len(pad), 0.05, 0.05)
music[:len(pad)] += pad * 0.10
# pulsing bass eighths at 104 bpm from the start
bt = 60 / 104 / 2; seq = [55.0, 55.0, 65.41, 55.0, 49.0, 55.0, 65.41, 73.42]
for i, s in enumerate(np.arange(0.0, TWIST, bt)):
    n = lpf(note(seq[i % 8], bt * 0.85, 0.004, 0.06), 480) * 0.5
    place(music, n, s, 0.95 if s > F(543) else 0.65)
# ticking hi-hat clock
for i, s in enumerate(np.arange(0.0, TWIST, bt)): place(music, tick() * (1 if i % 2 else 0.5), s, 0.7)
# heartbeat from the CCTV reveal
for s in np.arange(F(324), TWIST - 0.2, 0.75):
    place(music, heartbeat(), s, 1.2); place(music, heartbeat(), s + 0.21, 0.85)
# twist: everything drops to a low drone until the subscribe line
dr = lpf(saw(41.2, SUB - TWIST + 0.4), 160) * env(int((SUB - TWIST + 0.4) * SR), 0.2, 0.4)
place(music, dr, TWIST, 0.5)
# outro pluck groove
pl = [220.0, 261.63, 329.63, 261.63, 246.94, 293.66, 392.0, 293.66]
for i, s in enumerate(np.arange(SUB, D - 0.3, 0.25)):
    x = t(0.3); p = np.sin(2 * np.pi * pl[i % 8] * x) * expd(len(x), 12) + np.sin(2 * np.pi * pl[i % 8] * 2 * x) * expd(len(x), 18) * 0.3
    place(music, p, s, 0.55)
music = reverb(music, 0.18, 1.4)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
def errbeep():
    out = np.zeros(int(0.5 * SR))
    for k, f0 in enumerate([523.25, 349.23]): place(out, np.sign(np.sin(2 * np.pi * f0 * t(0.16))) * env(int(0.16 * SR), 0.005, 0.03) * 0.35, k * 0.18)
    return lpf(out, 3000)
place(sfx, static(0.35, 61) * 4 * env(int(0.35 * SR), 0.002, 0.2), 0.0, 1.0)   # glitch hit at 0:00
place(sfx, boom(1.2), 0.0, 0.6)
place(sfx, errbeep(), 0.05, 0.9)
place(sfx, errbeep(), F(45), 0.9); place(sfx, errbeep(), F(100), 0.7)
for f in [229, 324]: place(sfx, static(0.25, f) * 3 * env(int(0.25 * SR), 0.002, 0.15), F(f), 0.8)
place(sfx, swoosh(0.3, 500, 4000), F(272), 0.5)
place(sfx, boom(1.5), F(396), 0.5)
for i, s in enumerate(np.arange(F(442), F(470), 0.14)): place(sfx, tap(i) * 1.4, s, 0.8)   # running
mur = bp(noise(F(674) - F(440), 71), 200, 1200) * 0.15
mur *= 1 + 0.4 * np.sin(2 * np.pi * 0.7 * t(len(mur) / SR))
place(sfx, mur * env(len(mur), 0.3, 0.3), F(440), 0.8)                            # platform crowd
place(sfx, lpf(noise(1.2, 81), 300) * env(int(1.2 * SR), 0.4, 0.5) * 0.6, F(600), 0.7)  # distant train rumble
place(sfx, buzz(0.45), F(547), 0.8); place(sfx, pop(True), F(590), 0.6); place(sfx, ding(1318.5), F(626), 0.6)
place(sfx, boom(1.0), F(674), 0.35)
eng = lpf(noise(1.6, 91), 250) * env(int(1.6 * SR), 0.3, 0.6) * 0.8
place(sfx, eng, F(706), 0.8); place(sfx, swoosh(0.4, 1500, 5000, 17), F(734), 0.35)
place(sfx, thud(), F(740), 0.6)
for i, s in enumerate(np.arange(F(742), F(790), 0.16)): place(sfx, tap(i + 7) * 1.4, s, 0.75)
place(sfx, click(), F(809), 0.9)
for k in range(3): place(sfx, errbeep(), F(812) + k * 0.42, 0.85)
place(sfx, boom(1.2), F(865), 0.5)
place(sfx, click(), F(936), 1.0); place(sfx, lpf(noise(0.6, 95), 2000) * env(int(0.6 * SR), 0.01, 0.4) * 0.3, F(936), 1.0)
place(sfx, creak(0.9), F(948), 0.9)
place(sfx, errbeep(), F(992), 0.6)
place(sfx, click(), F(1042), 1.0); place(sfx, pop(True), F(1050), 0.5); place(sfx, ding(2093), F(1046), 0.6)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
