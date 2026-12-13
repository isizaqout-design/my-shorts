import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/root/shorts/engine/audio")
from synth import *
PH = json.load(open("/root/shorts/kitchen-text/work/phrases.json"))
D = PH["duration"]; N = int(D * SR)
T = lambda s: s  # seconds
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
# ---------------- music ----------------
TWIST, MORNING, SUB = 30.33, 32.07, 37.29
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# pad: D minor, swelling, detuned
pad = np.zeros(int(TWIST * SR))
for f0 in [73.42, 110.0, 174.61, 220.0]:
    for det in [0.997, 1.003]:
        pad += saw(f0 * det, TWIST)
pad = lpf(pad, 700) * np.linspace(0.25, 0.7, len(pad)) * env(len(pad), 1.5, 0.05)
music[:len(pad)] += pad * 0.10
# clock ticks every 0.5 s (tick/tock)
for i, s in enumerate(np.arange(0.2, TWIST, 0.5)): place(music, tick() * (1 if i % 2 else 0.6), s, 0.9)
# bass ostinato from 8.66 s (eighths at 100 bpm), gets busier after 21 s
bt = 60 / 100 / 2; seq = [73.42, 73.42, 87.31, 73.42, 65.41, 73.42, 87.31, 98.0]
for i, s in enumerate(np.arange(8.66, TWIST, bt)):
    f = seq[i % 8]; n = lpf(note(f, bt * 0.9, 0.005, 0.08), 500) * 0.5
    place(music, n, s, 0.9 if s > 21 else 0.6)
# heartbeat from 21 s
for s in np.arange(21.0, TWIST - 0.2, 0.8):
    hb = np.sin(2 * np.pi * np.cumsum(60 * np.ones(int(0.18 * SR))) / SR) * expd(int(0.18 * SR), 20)
    place(music, hb, s, 1.3); place(music, hb, s + 0.22, 0.9)
# twist: silence, low drone until morning
dr = lpf(saw(36.71, MORNING - TWIST + 0.3), 180) * env(int((MORNING - TWIST + 0.3) * SR), 0.3, 0.4)
place(music, dr, TWIST + 0.15, 0.35)
# morning: music-box motif (C major), then a soft pluck groove for the subscribe outro
mb = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 523.25, 659.25, 783.99, 1046.5]
for i, s in enumerate(np.arange(MORNING + 0.5, SUB, 0.42)):
    place(music, ding(mb[i % len(mb)]) * 0.55, s, 0.7)
pl = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23]
for i, s in enumerate(np.arange(SUB, D - 0.3, 0.25)):
    x = t(0.3); p = np.sin(2 * np.pi * pl[i % 8] * x) * expd(len(x), 12) + np.sin(2 * np.pi * pl[i % 8] * 2 * x) * expd(len(x), 18) * 0.3
    place(music, p, s, 0.55)
    if i % 2 == 0: place(music, np.sin(2 * np.pi * np.cumsum(55 * np.exp(-t(0.25) * 10) + 45) / SR) * expd(int(0.25 * SR), 14), s, 0.7)
music = reverb(music, 0.18, 1.4)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
for a, b in [(2, 50), (262, 298), (round(28.45 * 30), round(29.9 * 30))]:
    place(sfx, buzz(F(b - a)), F(a), 0.8)
MSGS = [(4.45, 1), (10.15, 1), (11.11, 1), (12.14, 1), (18.64, 1), (19.55, 1), (30.33, 1), (31.08, 1)]
for s, k in MSGS: place(sfx, pop(False), s, 0.7)
place(sfx, swoosh(0.3, 800, 5000), 17.2, 0.6)
for i, s in enumerate(np.arange(15.9, 17.15, 0.1)): place(sfx, tap(i), s, 0.6)
for f in [694, 716, 760]: place(sfx, drip(), F(f), 0.9)
place(sfx, creak(), 24.45, 1.0); place(sfx, crumble(0.9, 3), 24.6, 0.5)
place(sfx, boom(), TWIST, 1.0)
place(sfx, flash_whoosh(), F(958), 0.8)
place(sfx, crumble(1.5, 6), 32.4, 0.35)
place(sfx, thud(), F(1100), 1.0)
place(sfx, pop(True), F(1124), 0.6)
place(sfx, click(), F(1170), 1.0); place(sfx, pop(True), F(1180), 0.5); place(sfx, ding(2093), F(1176), 0.6)
place(sfx, lpf(noise(0.6, 31), 2500) * env(int(0.6 * SR), 0.1, 0.3) * 0.3, F(58), 1.0)  # blanket rustle
amb = lpf(noise(D, 41), 400) * 0.03; sfx += amb  # room tone
sf.write("/root/shorts/kitchen-text/work/music.wav", music.astype(np.float32), SR)
sf.write("/root/shorts/kitchen-text/work/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
