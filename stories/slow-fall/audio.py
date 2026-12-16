import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
# bouncy marimba + upright bass + brushes (original tune, G major / E minor); the slow-motion version is the same tune at half speed, an octave down
def mar(f, d=0.4): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * 3.93 * f * x) * np.exp(-x * 22) + 0.12 * np.sin(2 * np.pi * 9.2 * f * x) * np.exp(-x * 50)) * env(len(x), 0.002, 0.05) * np.exp(-x * 7) * 0.7
def bass(f, d=0.32): x = t(d); return lpf(np.tanh(1.7 * np.sin(2 * np.pi * f * x) + 0.5 * np.sin(4 * np.pi * f * x)), 800) * env(len(x), 0.006, 0.08) * np.exp(-x * 2) * 0.8
def whis(f, d): x = t(d); v = 1 + 0.006 * np.sin(2 * np.pi * 6 * x) * np.minimum(1, x * 6); return np.sin(2 * np.pi * np.cumsum(f * v) / SR) * env(len(x), 0.03, 0.06) * 0.26
def brush(s=1, d=0.09): return hpf(noise(d, s), 4200) * env(int(d * SR), 0.012, 0.05) * 0.22
def clap(s=1): return bp(noise(0.1, s), 1100, 4200) * expd(int(0.1 * SR), 34) * 0.7
def kickd(): x = t(0.2); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 40)) / SR) * expd(len(x), 14)
def bell(f, d=1.6): x = t(d); return sum(np.sin(2 * np.pi * f * k * x) * a for k, a in ((1, 1), (2.0, .4), (3.01, .18))) * expd(len(x), 2.6) * 0.3
def pad(fs, d): x = t(d); return lpf(sum(np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 1.006 * x + 1) for f in fs), 1200) * env(len(x), 0.12, 0.25) * 0.18
def boing(p=1.0): x = t(0.28); return np.sin(2 * np.pi * np.cumsum(p * (260 + 190 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 7) + 400 * x)) / SR) * expd(len(x), 9) * 0.5
def blip(f, d=0.1): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(6 * np.pi * f * x)) * expd(len(x), 16) * 0.5
def jingle(fs, st=0.07, g=0.8): o = np.zeros(int((len(fs) * st + 0.5) * SR)); [place(o, blip(f, 0.18), i * st, g) for i, f in enumerate(fs)]; return o
def fail(): o = np.zeros(int(0.8 * SR)); [place(o, np.sign(np.sin(2 * np.pi * f * t(0.2))) * env(int(0.2 * SR), 0.005, 0.05) * 0.3, i * 0.17, 1.0) for i, f in enumerate((220, 165))]; return lpf(o, 2200)
def scream(d=0.6, p=1.0): x = t(d); f = p * (620 + 260 * np.exp(-((x - 0.15) / 0.12) ** 2) - 120 * x / d + 24 * np.sin(2 * np.pi * 7 * x)); ph = 2 * np.pi * np.cumsum(f) / SR; return lpf(np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph), 2600) * env(len(x), 0.03, 0.12) * 0.28
def tapestop(d=0.45): x = t(d); f = 520 * (1 - x / d) ** 1.6 + 45; ph = 2 * np.pi * np.cumsum(f) / SR; return lpf(np.sin(ph) + .6 * np.sign(np.sin(ph)) * .5, 2400) * env(len(x), 0.005, 0.08) * 0.5
def rewind(d=0.5): x = t(d); f = 500 + 1700 * x / d + 180 * np.sign(np.sin(2 * np.pi * 24 * x)); return lpf(np.sin(2 * np.pi * np.cumsum(f) / SR), 5000) * env(len(x), 0.01, 0.06) * 0.35
def splat(): o = np.zeros(int(1.1 * SR)); place(o, boom(0.7), 0, 1.0); place(o, lpf(noise(0.5, 77), 1300) * expd(int(0.5 * SR), 9), 0, 1.3); x = t(0.5); place(o, np.sin(2 * np.pi * np.cumsum(260 * np.exp(-x * 9) + 70 + 50 * np.sin(2 * np.pi * 19 * x)) / SR) * expd(len(x), 8), 0.03, 0.8); return o
b = 60 / 126
PROG = [(98.0, (392, 494, 587)), (82.4, (392, 494, 659)), (130.8, (392, 523, 659)), (73.4 * 2, (370, 440, 587))]
LEAD = [(0, 784, .4), (.5, 988, .25), (.75, 1175, .4), (1.5, 988, .4), (2, 880, .25), (2.25, 988, .25), (2.5, 784, .6), (3.5, 587, .4)]
def tune(a, z, v=1.0, lead=True, drums=True, up=1.0):
    for i, s in enumerate(np.arange(F(a), F(z) - 0.04, b / 2)):
        r, ch = PROG[(i // 8) % 4]
        if i % 8 in (0, 3, 4, 6): place(music, bass(r * up * (1.5 if i % 8 == 6 else 1), b * 0.5), s, 0.85 * v)
        place(music, mar(ch[(i * 2) % 3] * up * (2 if i % 4 == 3 else 1)), s, 0.42 * v); place(music, mar(ch[(i * 2 + 1) % 3] * up), s + b / 4, 0.28 * v)
        if drums: place(music, brush(i), s, 0.9 * v); (place(music, kickd(), s, 0.75 * v) if i % 4 == 0 else place(music, clap(i), s, 0.6 * v) if i % 4 == 2 else None)
    if lead:
        for bar in range(int((F(z) - F(a)) / (4 * b)) + 1):
            for q_, f, d in LEAD:
                at = F(a) + (bar * 4 + q_) * b
                if at < F(z) - 0.1: place(music, whis(f * up * (1 if bar % 2 == 0 else 1.122), d * b), at, 0.8 * v)
def slow(a, z, v=1.0): # the same tune stretched
    place(music, pad((98, 147, 196, 247), F(z) - F(a) + 0.15), F(a), 1.7 * v)
    for i, s in enumerate(np.arange(F(a), F(z) - 0.04, b)): place(music, mar([392, 494, 587, 494, 440, 587, 392, 294][i % 8] / 2 * 1.0, 0.9), s, 0.9 * v); place(music, bell([784, 988, 1175, 988][i % 4], 1.2), s + b / 2, 0.35 * v)
tune(0, 22, 1.2, False, True, 1.122); slow(23, 155, 1.15); tune(156, 246, 1.0); tune(246, 329, 1.0, False, True, 1.122); slow(330, 398, 1.2); tune(400, 445, 1.1, False, True, 1.122); tune(446, 558, 0.95); tune(579, 663, 0.95); tune(665, 718, 1.15, False, True, 1.26); tune(719, 784, 1.05, True, True, 1.122)
tune(786, 804, 1.2, False, True, 1.122); tune(806, 826, 0.9); slow(870, 892, 1.2); tune(925, 984, 1.0); slow(987, 1044, 1.2)
music = reverb(music, 0.12, 0.8)[:N]; music[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
P(boom(0.6), 0, 1.0); P(scream(0.75), 0, 1.5); P(swoosh(0.9, 300, 4200, 5), 0, 1.6); P(swoosh(0.35, 500, 5000, 6), 1, 1.0); P(swoosh(0.4, 400, 3800, 7), 8, 1.0); P(tapestop(0.5), 21, 1.6); P(pop(True), 23, 0.8)
def breath(d, s=9): x = t(d); return bp(noise(d, s), 250, 900) * np.sin(np.pi * x / d) ** 2 * 0.5
P(breath(1.2), 30, 0.9); P(flash_whoosh(), 57, 0.4); P(slide(0.5, 300, 420, .3), 60, 0.8); P(creak(0.5), 74, 0.5); P(pop(True), 74, 0.7)
def coo(p=1.0): x = t(0.42); f = p * (430 + 60 * np.sin(2 * np.pi * 2.6 * x)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * x)) * env(len(x), 0.05, 0.12) * 0.5
P(coo(), 92, 1.5); P(swoosh(0.5, 200, 900, 33), 90, 1.0); P(tick(), 102, 1.3); P(swoosh(0.4, 400, 2200, 34), 112, 1.2); P(boing(0.8), 116, 0.8); P(swoosh(0.6, 250, 4200, 35), 132, 1.5); P(slide(0.5, 1200, 500, .35), 134, 0.9); P(scream(0.4, 1.5), 143, 0.7)
P(flash_whoosh(), 154, 0.5); P(creak(0.6), 160, 1.1); P(tick(), 170, 1.3); P(creak(0.5), 176, 0.8); P(click(), 189, 2.0); P(thud(), 190, 0.8); P(scream(0.9, 0.8), 192, 1.4); P(swoosh(0.9, 2800, 300, 41), 194, 1.4); P(slide(0.9, 1400, 400, .3), 196, 0.7)
P(swoosh(0.7, 300, 3000, 43), 223, 1.2); P(pop(True), 224, 1.0); P(flash_whoosh(), 245, 0.5)
[P(blip(1100 + (i * 7 % 5) * 160, 0.035), 248 + i * 2, 0.55) for i in range(40)]; P(swoosh(1.2, 300, 1800, 44), 250, 0.8); P(swoosh(1.2, 300, 2000, 45), 290, 0.8); P(pop(True), 304, 0.9); P(boing(1.2), 312, 0.5)
P(tapestop(0.45), 329, 1.2); P(pop(True), 333, 0.9); P(breath(1.4, 12), 336, 0.7); P(ding(1047), 352, 0.6); P(jingle((784, 988, 1175, 1568), 0.06), 366, 1.1)
P(fail(), 399, 1.5); P(thud(), 399, 1.1); P(scream(0.55), 401, 1.2); P(swoosh(0.5, 400, 4200, 47), 400, 1.0); [P(blip(1100 + (i * 7 % 5) * 160, 0.035), 418 + i * 2, 0.5) for i in range(13)]; P(thud(), 423, 1.2); P(swoosh(0.2, 800, 4000, 48), 423, 1.1)
P(flash_whoosh(), 444, 0.4); P(slide(0.45, 330, 660, .35), 447, 0.9); P(pop(False), 457, 0.8); P(slide(0.7, 330, 880, .35), 459, 0.9); P(slide(0.45, 880, 1320, .35), 491, 0.9); P(pop(True), 494, 1.1); P(jingle((988, 1319), 0.06), 495, 0.9)
P(pop(True), 530, 0.9); [P(tick(), 526 + i * 7.5, 1.6) for i in range(5)]; P(thud(), 560, 1.2); P(pop(True), 560, 0.8); P(boing(0.7), 562, 0.9); P(jingle((370, 330, 294), 0.08), 563, 0.8)
P(flash_whoosh(), 577, 0.4)
for n in range(5): P(tap(n), 579 + n * 17, 1.3); P(swoosh(0.35, 500, 3000, 50 + n), 583 + n * 17, 1.0); P(thud(), 594 + n * 17, 0.6); P(blip(330 - n * 12, 0.12), 595 + n * 17, 0.7)
def alarm(): x = t(0.5); f = np.where(np.mod(x, 0.25) < 0.125, 880, 660); return lpf(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 3000) * env(len(x), 0.005, 0.04) * 0.28
P(alarm(), 665, 1.5); P(alarm(), 680, 1.4); P(thud(), 665, 1.0); P(swoosh(0.3, 400, 3000, 61), 691, 1.0); P(click(), 698, 2.2); P(thud(), 698, 1.5); P(jingle((1319, 1319), 0.1), 701, 1.2); P(pop(True), 698, 1.0)
P(flash_whoosh(), 717, 0.5); [P(tick(), 720 + i * 2, 0.8) for i in range(30)]; P(pop(True), 720, 0.8); P(jingle((587, 784, 988, 1175), 0.07), 748, 1.2); P(tap(70), 735, 1.0); P(tap(71), 741, 1.0)
P(pop(True), 786, 0.8); P(swoosh(0.45, 5000, 300, 63), 786, 2.0); P(scream(0.4, 1.2), 787, 1.3); P(slide(0.35, 1600, 400, .35), 788, 0.9); P(boing(1.0), 802, 0.7)
P(flash_whoosh(), 805, 0.4); P(jingle((784, 784, 880, 784), 0.1), 807, 0.9); P(heartbeat(), 827, 1.4); P(pop(True), 827, 1.0); P(slide(0.68, 1700, 600, .42), 827, 1.2); P(heartbeat(), 840, 1.4)
P(rewind(0.4), 870, 1.6); P(swoosh(0.5, 300, 3500, 68), 869, 1.1); P(pop(True), 879, 0.9); P(splat(), 848, 2.2); P(pop(True), 849, 0.8); P(thud(), 894, 1.3); P(swoosh(0.4, 400, 1800, 69), 895, 0.9); [P(lpf(noise(0.12, 80 + i), 1600) * expd(int(0.12 * SR), 28), 852 + i * 2.4, 1.0) for i in range(6)]; P(coo(1.1), 908, 1.1)
P(pop(False), 926, 0.7); P(pop(True), 930, 0.9); P(click(), 948, 1.8); P(ding(2093), 954, 0.7); P(slide(0.4, 1500, 700, .3), 953, 0.8); P(lpf(noise(0.25, 91), 1500) * expd(int(0.25 * SR), 14), 966, 1.6); P(boing(0.8), 966, 0.8)
P(rewind(0.3), 986, 1.2); P(swoosh(0.35, 400, 3000, 66), 988, 1.0); P(ding(1568), 996, 0.9); P(jingle((988, 1319), 0.06), 999, 0.9); P(swoosh(0.9, 250, 2500, 67), 1016, 1.0)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
