import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
def tuba(f, d=0.2): x = t(d); return np.tanh(1.6 * sum(np.sin(2 * np.pi * f * h * x) / h ** 1.3 for h in range(1, 6))) * env(len(x), 0.012, 0.07) * 0.6
def banjo(f, d=0.22): x = t(d); return sum(np.sin(2 * np.pi * f * h * x) * expd(len(x), 9 + 5 * h) / h for h in range(1, 7)) * 0.45
def horn(f, d): x = t(d); v = 1 + 0.008 * np.sin(2 * np.pi * 5.5 * x); s = sum(np.sin(2 * np.pi * np.cumsum(f * h * v) / SR) * a for h, a in ((1, 1), (2, .7), (3, .55), (4, .35), (5, .25), (6, .12))); return bp(np.tanh(s), 400, 3200) * env(len(x), 0.02, 0.06) * 0.5  # muted trumpet
def brush(s=1): return hpf(noise(0.07, s), 4000) * expd(int(0.07 * SR), 45) * 0.35
def kickd(): x = t(0.2); return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-x * 38)) / SR) * expd(len(x), 15)
def pea(d=0.5, s=3): x = t(d); return (np.sin(2 * np.pi * np.cumsum(2350 + 180 * np.sign(np.sin(2 * np.pi * 34 * x))) / SR) * 0.5 + bp(noise(d, s), 2000, 5000) * 0.25) * (0.65 + 0.35 * np.sin(2 * np.pi * 34 * x)) * env(len(x), 0.01, 0.05)  # pea whistle
def crowd(d, s=9): x = t(d); return bp(noise(d, s), 350, 1800) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.3 * x)) * env(len(x), 0.08, 0.3) * 0.5
def wind(d, s=12): x = t(d); return bp(noise(d, s), 200, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * x)) * env(len(x), 0.3, 0.4) * 0.4
def puffs(s=4): return swoosh(0.24, 1800, 250, s) * 1.1
def coo(): x = t(0.5); return np.sin(2 * np.pi * np.cumsum(430 + 60 * np.sin(2 * np.pi * 9 * x)) / SR) * env(len(x), 0.06, 0.15) * 0.3
def laugh(p=1.0): o = np.zeros(int(0.8 * SR)); [place(o, bp(np.sign(np.sin(2 * np.pi * np.cumsum(p * (230 - i * 12) * (1 - 0.8 * t(0.1))) / SR)), 350, 1600) * env(int(0.1 * SR), 0.01, 0.05) * 0.4, i * 0.135) for i in range(5)]; return o
def yank(p=1.0): return slide(0.4, 260 * p, 1500 * p, 0.4)
def hit(fs, d=0.5): return sum(horn(f, d) for f in fs) * 0.7
# ---- 1930s oom-pah two-step, F major, 152 bpm ; minor creep for the shadow
e4 = 60 / 152
TUNE = [(0, 523), (1, 587), (1.5, 523), (2, 440), (3, 349), (4, 392), (5, 440), (6, 466), (6.5, 440), (7, 392)]
def oom(a, b, v=1.0, tune=True, thin=False):
    prog = [(87.3, (349, 440, 523)), (65.4, (330, 392, 466)), (98, (392, 466, 587)), (65.4, (330, 466, 523))]
    for i, s in enumerate(np.arange(F(a), F(b) - 0.05, e4 / 1)):
        r, ch = prog[(i // 4) % 4]
        if i % 2 == 0: place(music, tuba(r * (1 if i % 4 == 0 else 0.75)), s, 0.9 * v); place(music, kickd(), s, 0.5 * v)
        else: [place(music, banjo(c), s, 0.42 * v) for c in ch]; place(music, brush(i % 7), s, 0.9 * v)
        if not thin: place(music, banjo(ch[i % 3] * 2, 0.12), s + e4 * 0.62, 0.25 * v)
    if tune:
        for bar in range(int((F(b) - F(a)) / (8 * e4)) + 1):
            for q_, f in TUNE:
                at = F(a) + (bar * 8 + q_) * e4
                if at < F(b) - 0.15: place(music, horn(f * (1.0 if bar % 2 == 0 else 1.122), 0.24), at, 0.4 * v)
def creep(a, b, v=1.0):
    for i, s in enumerate(np.arange(F(a), F(b) - 0.05, e4)): place(music, tuba([73.4, 77.8, 73.4, 69.3][i % 4], 0.3), s, (0.7 + 0.05 * i) * v); place(music, banjo(294 * [1, 1.06, 1.19, 1.06][i % 4], 0.3), s + e4 / 2, 0.4 * v)
creep(0, 46, 1.2); creep(46, 82, 1.4); oom(108, 281, 1.0); oom(281, 412, 0.75, False); oom(412, 474, 0.9, True, True); creep(474, 563, 1.5); oom(645, 701, 0.7, False); oom(733, 978, 1.0); creep(978, 1024, 1.1)
for a, fs, d in ((82, (220, 277, 330), 0.5), (565, (349, 440, 523, 698), 0.7), (701, (220, 262, 330), 0.8), (1024, (349, 466, 587), 0.5)): place(music, hit(fs, d), F(a), 0.8)
music = reverb(music, 0.12, 0.9); music[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
P(pea(0.35), 0, 1.0); P(boom(0.8), 0, 1.0); P(yank(), 0, 1.0); P(puffs(), 16, 1.2); P(yank(1.12), 20, 1.0); P(thud(), 20, 0.7); P(puffs(5), 33, 1.0); P(yank(1.25), 37, 1.0); P(thud(), 37, 0.7)
for i, f in enumerate((48, 55, 60, 65, 68)): P(yank(1.0 + i * 0.1), f, 0.75); P(puffs(6 + i), f - 2, 0.7)
for i in range(12): P(tick(), 48 + i * 2.6, 1.3)
P(thud(), 82, 0.9); P(wind(0.9), 84, 1.1); P(slide(0.18, 300, 180, 0.4), 96, 0.9)
P(flash_whoosh(), 106, 0.6); P(crowd(1.6), 108, 1.2); P(pea(0.6), 110, 0.9); P(thud(), 112, 0.7); P(pop(True), 117, 0.8)
P(swoosh(1.5, 90, 2200, 11), 133, 1.5); P(boom(1.3), 150, 0.9); P(thud(), 155, 0.8)
for a in (187, 227, 250, 256, 263): P(puffs(a), a, 1.3); P(pop(False), a + 5, 0.7)
P(pea(0.35), 216, 1.0); P(thud(), 203, 0.8); P(thud(), 236, 0.8); P(thud(), 275, 0.8)
P(flash_whoosh(), 279, 0.5); P(tap(3), 287, 1.6); P(tap(4), 299, 1.6); P(thud(), 299, 0.8)
P(wind(1.7), 331, 1.3)
for i in range(8): P(tap(20 + i), 333 + i * 5.5, 0.7)
P(pop(True), 381, 1.1); P(crowd(0.9, 21), 383, 0.8); P(ding(1318), 392, 0.5); P(ding(1568), 398, 0.5)
for i in range(6): P(tick(), 412 + i * 4, 1.5)
P(slide(0.25, 1400, 500, 0.3), 436, 0.8); P(coo(), 441, 1.6); P(tick(), 446, 1.5); P(static(0.4), 451, 2.0); P(ding(2093), 453, 0.5); P(coo(), 460, 1.3)
for i, f in enumerate((476, 486, 495, 503, 511, 518)): P(thud(), f, 0.7 + i * 0.12); P(heartbeat(), f + 4, 1.2)
P(wind(1.6, 40), 474, 1.2); P(slide(0.2, 500, 1100, 0.4), 480, 0.9)
for i in range(3): P(tap(60 + i), 524 + i * 8, 1.6)
P(swoosh(0.7, 200, 5200, 33), 545, 1.6); P(slide(0.6, 300, 1300, 0.3), 546, 0.9)
P(boom(0.9), 565, 1.2); P(thud(), 565, 1.3); P(bp(noise(0.12, 5), 500, 3000) * expd(int(0.12 * SR), 25), 565, 1.2); P(ding(1568), 571, 0.9); P(pop(True), 570, 0.8)
P(pop(False), 600, 1.0); P(slide(0.3, 420, 260, 0.35), 620, 0.8); P(ding(880), 647, 0.6); [P(tick(), 650 + i * 6, 1.5) for i in range(4)]; P(boom(0.8), 676, 0.9); P(slide(0.5, 900, 250, 0.35), 678, 0.9)
P(swoosh(1.0, 2500, 150, 44), 701, 1.1); P(wind(1.1, 50), 703, 1.3); P(thud(), 709, 0.8)
P(flash_whoosh(), 731, 0.7); [P(tap(80 + i), 735 + i * 5, 0.8) for i in range(7)]; P(pop(True), 747, 1.1)
P(laugh(1.0), 772, 1.0); P(laugh(1.5), 776, 0.8); P(laugh(0.75), 780, 0.9); P(laugh(1.2), 793, 0.8); P(laugh(0.9), 800, 0.8); P(creak(0.4), 813, 1.3); P(thud(), 820, 0.7); P(laugh(1.1), 822, 0.9); P(laugh(0.8), 828, 0.9); P(coo(), 838, 1.6)
P(swoosh(0.3, 400, 4500, 61), 856, 1.2); P(thud(), 866, 1.0); P(swoosh(0.3, 400, 4500, 62), 875, 1.2); P(thud(), 888, 0.9); [P(hpf(noise(0.18, 70 + i), 2500) * env(int(0.18 * SR), 0.05, 0.1) * 0.4, 860 + i * 8, 0.9) for i in range(5)]
P(pop(True), 895, 1.0); P(wind(0.9, 66), 905, 1.2)
P(ding(1047), 935, 0.9); P(ding(1318), 939, 0.9); P(ding(1568), 943, 0.9); P(coo(), 955, 1.4); P(crowd(1.2, 90), 933, 0.6)
P(flash_whoosh(), 976, 0.5); P(swoosh(1.3, 120, 900, 71), 984, 1.2); P(click(), 1004, 1.6); P(ding(2093), 1010, 0.6); P(thud(), 1023, 1.2); P(yank(), 1025, 1.2); P(puffs(99), 1034, 1.2)
for i in range(6): P(swoosh(0.07, 500, 2500, 110 + i), 486 + i * 2.2, 1.3)
P(coo(), 486, 1.2)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
