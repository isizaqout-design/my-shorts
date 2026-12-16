import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
# chiptune voices (original tune)
def sq(f, d, w=0.25): x = t(d); s = np.where(np.mod(f * x, 1) < w, 1.0, -1.0); return lpf(s, 5200) * env(len(x), 0.004, min(0.05, d * 0.4)) * expd(len(x), 2.2) * 0.3
def tri(f, d): x = t(d); return (2 * np.abs(2 * np.mod(f * x, 1) - 1) - 1) * env(len(x), 0.004, 0.03) * 0.75
def hat(s=1): return hpf(noise(0.05, s), 6000) * expd(int(0.05 * SR), 70) * 0.28
def snare(s=2): return bp(noise(0.14, s), 900, 7000) * expd(int(0.14 * SR), 26) * 0.6
def kickd(): x = t(0.2); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 40)) / SR) * expd(len(x), 14)
def bell(f, d=1.6): x = t(d); return sum(np.sin(2 * np.pi * f * k * x) * a for k, a in ((1, 1), (2.0, .4), (3.01, .18))) * expd(len(x), 2.6) * 0.3
def pad(fs, d): x = t(d); return lpf(sum(np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 1.006 * x + 1) for f in fs), 1400) * env(len(x), 0.25, 0.4) * 0.16
def land(p=1.0): x = t(0.22); return np.sin(2 * np.pi * np.cumsum((150 * np.exp(-x * 22) + 62) * p) / SR) * expd(len(x), 13) * 0.9 + sq(330 * p, 0.07, 0.5)[:1].sum() * 0
def blip(f, d=0.08): return sq(f, d, 0.5) * 1.1
def lock(p=1.0): o = np.zeros(int(0.3 * SR)); place(o, land(p), 0); place(o, blip(660 * p, 0.06), 0.0, 0.7); place(o, blip(990 * p, 0.09), 0.05, 0.6); return o
def jingle(fs, st=0.07, g=0.8): o = np.zeros(int((len(fs) * st + 0.4) * SR)); [place(o, blip(f, 0.14), i * st, g) for i, f in enumerate(fs)]; return o
def fail(): o = np.zeros(int(0.8 * SR)); [place(o, sq(f, 0.2, 0.5), i * 0.15, 1.2) for i, f in enumerate((392, 330, 233))]; return o
b = 60 / 138 # beat
PROG = [(130.8, (523, 622, 784)), (103.8, (523, 622, 831)), (116.5, (466, 587, 698)), (98.0, (494, 587, 784))] # C minor, bright loop
LEAD = [(0, 1047, .5), (.75, 932, .25), (1, 784, .5), (2, 622, .5), (2.5, 698, .5), (3, 784, .75)]
def chip(a, z, v=1.0, lead=True, drums=True, up=1.0):
    for i, s in enumerate(np.arange(F(a), F(z) - 0.04, b / 2)):
        r, ch = PROG[(i // 8) % 4]; r *= up
        place(music, tri(r * (2 if i % 4 == 2 else 1), b / 2 * 0.9), s, 0.75 * v); place(music, sq(ch[(i * 2) % 3] * up, b / 4), s, 0.42 * v); place(music, sq(ch[(i * 2 + 1) % 3] * up * (2 if i % 8 == 6 else 1), b / 4), s + b / 4, 0.36 * v)
        if drums: place(music, hat(i), s, 0.9 * v); (place(music, kickd(), s, 0.75 * v) if i % 4 == 0 else place(music, snare(i), s, 0.6 * v) if i % 4 == 2 else None)
    if lead:
        for bar in range(int((F(z) - F(a)) / (4 * b)) + 1):
            for q_, f, d in LEAD:
                at = F(a) + (bar * 4 + q_) * b
                if at < F(z) - 0.1: place(music, sq(f * up * (1 if bar % 2 == 0 else 0.891), d * b, 0.125), at, 0.5 * v)
def lull(a, z, v=1.0): # music-box version for the sleeping scenes
    place(music, pad((130.8, 196, 311), F(z) - F(a) + 0.2), F(a), 1.5 * v)
    for i, s in enumerate(np.arange(F(a), F(z) - 0.04, b)): place(music, bell([523, 784, 622, 932, 523, 831, 698, 587][i % 8] * 1.0), s, 0.95 * v)
chip(0, 38, 1.0); chip(51, 78, 1.1, True, True, 1.122); chip(78, 175, 0.95); lull(175, 232, 1.1); chip(232, 270, 1.0, False); chip(270, 321, 0.85, True); chip(366, 388, 0.7, False)
lull(415, 492, 1.3); chip(492, 566, 0.85, False); lull(566, 650, 1.2); chip(650, 752, 0.95); lull(752, 770, 1.0); chip(770, 814, 1.0, True, False); chip(814, 947, 1.05, True, True, 1.122); lull(947, 1022, 1.1); chip(1022, 1070, 1.0)
music = reverb(music, 0.1, 0.8)[:N]; music[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
P(jingle((784, 1175, 1568), 0.05), 0, 1.0); P(boom(0.7), 0, 0.8); P(slide(0.16, 1300, 500), 0, 0.7)
for f, p in ((3, 1.3), (12, 1.1), (15, 1.0), (22, 1.15), (25, .9), (54, 1.2), (56, 1.0), (59, 1.1), (62, .9), (64, 1.25), (66, 1.05)): P(lock(p), f, 1.0)
P(pop(False), 38, 1.0); P(tick(), 43, 1.5); P(tick(), 47, 1.5); P(flash_whoosh(), 50, 0.6); P(slide(0.25, 1500, 300, 0.4), 63, 0.8); P(thud(), 71, 1.1)
P(flash_whoosh(), 77, 0.4); [P(tap(i), 82 + i * 3.1, 1.2) for i in range(26)]; P(lock(1.0), 98, 0.6); P(lock(1.2), 120, 0.6)
P(pop(True), 133, 0.9); P(ding(1047), 152, 0.6); P(thud(), 152, 0.6); P(ding(784), 163, 0.6); P(thud(), 163, 0.7); P(slide(0.5, 420, 210, 0.3), 165, 0.8)
P(flash_whoosh(), 174, 0.45); P(creak(0.5), 180, 0.8); P(swoosh(0.3, 400, 2500, 31), 183, 0.8); P(tap(50), 196, 1.8); P(jingle((523, 784, 1047), 0.06), 212, 0.8)
for f, p in ((232, 1.0), (246, 1.15), (263, 1.3)): P(lock(p), f, 1.1); P(pop(True), f + 1, 0.7)
P(flash_whoosh(), 269, 0.5); [P(pop(i % 2 == 0), 273 + i * 4, 0.6) for i in range(5)]; [P(blip(440 + i * 24, 0.05), 283 + i * 4.3, 0.55) for i in range(15)]
P(fail(), 349, 1.2); P(thud(), 349, 0.9); [P(pop(False), 350 + i * 2, 0.7) for i in range(5)]
P(flash_whoosh(), 365, 0.5); P(pop(True), 368, 0.8); P(lock(1.0), 378, 0.5); P(pop(True), 388, 1.1); P(slide(0.22, 600, 1200, 0.35), 396, 0.9); P(thud(), 398, 0.6)
P(swoosh(0.9, 2500, 150, 44), 414, 1.1)
for f, p in ((439, 1.0), (455, 1.19), (470, 1.5)): P(jingle((523 * p, 784 * p, 1047 * p), 0.05), f, 1.0); P(ding(1047 * p), f + 2, 0.5)
P(swoosh(0.6, 300, 2500, 12), 495, 0.9)
for f, p in ((520, 1.0), (531, 1.26), (542, 1.5)): P(click(), f, 1.8); P(blip(784 * p, 0.16), f, 1.0); P(ding(784 * p), f, 0.5)
P(jingle((784, 988, 1175, 1568), 0.055), 545, 0.9); P(swoosh(0.35, 500, 4500, 15), 566, 0.9); [P(pop(i % 2 == 0), 572 + i * 4, 0.9) for i in range(3)]; P(slide(0.3, 500, 900, 0.3), 568, 0.8)
P(heartbeat(), 614, 1.6); P(creak(0.55), 620, 1.7); P(pop(True), 630, 1.0); P(tick(), 634, 1.6); P(tick(), 638, 1.6); P(swoosh(0.45, 200, 5200, 33), 637, 1.4)
P(pop(True), 651, 0.8); P(boom(0.6), 662, 0.9); P(jingle((988, 1319), 0.05), 662, 0.9); P(slide(0.2, 500, 1000, 0.35), 659, 0.8); P(tick(), 674, 1.4)
P(swoosh(0.4, 400, 3000, 61), 696, 1.0); P(thud(), 717, 1.1); P(jingle((1047, 1568), 0.06), 720, 0.9); P(bp(noise(0.5, 71), 2500, 8000) * env(int(0.5 * SR), 0.08, 0.2) * 0.5, 725, 1.2)
P(flash_whoosh(), 751, 0.4); P(click(), 769, 1.8); [P(tick(), 771 + i * 1.9, 1.0) for i in range(23)]; P(swoosh(0.5, 200, 3000, 81), 769, 1.0); P(lock(1.2), 782, 0.6); P(lock(1.0), 797, 0.6)
x_ = t(0.4); P((np.sin(2 * np.pi * np.cumsum(2300 + 160 * np.sign(np.sin(2 * np.pi * 32 * x_))) / SR) * 0.5) * env(len(x_), 0.01, 0.06), 821, 0.8); P(creak(0.5), 826, 0.9); P(thud(), 815, 0.7); P(pop(True), 817, 0.8)
P(flash_whoosh(), 848, 0.6); P(swoosh(1.3, 150, 1800, 91), 852, 1.5); [P(tap(90 + i), 852 + i * 4, 1.3) for i in range(10)]; P(slide(0.5, 500, 1300, 0.3), 862, 0.7)
P(pop(True), 894, 0.7); [P(lock(0.9 + i * 0.11), 898 + i * 3.2, 0.85) for i in range(1, 10)]; P(jingle((1047, 1319, 1568, 2093), 0.06), 932, 1.0)
P(pop(False), 947, 0.8); P(tick(), 953, 1.4); P(click(), 968, 1.7); P(ding(2093), 974, 0.7); P(slide(0.9, 500, 180, 0.3), 990, 0.9); P(tick(), 1005, 1.4)
P(jingle((523, 784, 1047), 0.05), 1030, 0.9); P(lock(1.0), 1036, 0.9); P(slide(0.35, 1600, 700, 0.35), 1047, 0.8)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
