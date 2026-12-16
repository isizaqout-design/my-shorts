import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); 
MAP = [(0, 0), (446, 446), (525, 529), (555, 564), (2991, 3000)]  # story frame -> real frame (see story.js)
def F(f):
    for (a, A), (b, B) in zip(MAP, MAP[1:]):
        if f <= b: return (A + (B - A) * (f - a) / (b - a)) / 30

music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
def marimba(f, d=0.34): x = t(d); return (np.sin(2 * np.pi * f * x) * expd(len(x), 9) + 0.45 * np.sin(2 * np.pi * f * 3.93 * x) * expd(len(x), 26)) * 0.8
def bass(f, d=0.26): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * env(len(x), 0.006, 0.08) * expd(len(x), 5)
def shaker(s=1): return hpf(noise(0.06, s), 4500) * expd(int(0.06 * SR), 60) * 0.35
def conga(f=190): x = t(0.2); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-x * 40))) / SR) * expd(len(x), 17)
def coin(): o = np.zeros(int(0.9 * SR)); [place(o, np.sin(2 * np.pi * f * t(0.7)) * expd(int(0.7 * SR), 7) * 0.4, a) for f, a in ((1976, 0), (2637, 0.07), (5274, 0.07))]; return o
def horn(d=1.1, k=1.0): x = t(d); s = sum(np.sin(2 * np.pi * f * k * x * h) / h for f in (98, 147, 123.5) for h in range(1, 7)); return lpf(s, 900) * env(len(x), 0.08, 0.3) * 0.3
def clack(p=1.0): return np.concatenate([bp(noise(0.03, 3), 1800 * p, 6000) * expd(int(0.03 * SR), 110), np.zeros(int(0.05 * SR)), bp(noise(0.03, 4), 1800 * p, 6000) * expd(int(0.03 * SR), 110)]) * 0.9
def gullcry(p=1.0):
    o = np.zeros(int(0.6 * SR))
    for a in (0, 0.2, 0.36): x = t(0.17); f = p * (1500 - 2600 * x + 500 * np.sin(2 * np.pi * 6 * x)); place(o, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.02, 0.06) * 0.3, a)
    return o
def clunk(): return np.concatenate([thud()[:int(0.3 * SR)], np.zeros(10)]) + np.concatenate([bp(noise(0.3, 12), 300, 1600) * expd(int(0.3 * SR), 18) * 0.9, np.zeros(10)])
def ratchet(n=8, s=1): o = np.zeros(int((n * 0.045 + 0.1) * SR)); [place(o, tap(s + i), i * 0.045, 0.9) for i in range(n)]; return o
def scratchs(s=1): d = 0.12; return bp(noise(d, s), 2200, 8000) * np.sin(np.pi * t(d) / d) * 0.6
def splash(): d = 1.4; return lpf(noise(d, 61), 1200) * np.sin(np.pi * t(d) / d) ** 2 * 0.25
def sting(): o = np.zeros(int(0.8 * SR)); [place(o, marimba(f, 0.6), i * 0.035, 1.0) for i, f in enumerate((523, 659, 784, 1047))]; return o
# ---- sunny calypso groove (C), 126 bpm eighth = .238 s; minor + sparse for the back of the machine ----
e8 = 60 / 126 / 2
def groove(a, b, v=1.0, mode="sun"):
    prog = {"sun": [(130.8, (523, 659, 784)), (174.6, (523, 698, 880)), (196, (587, 784, 988)), (130.8, (523, 659, 784))], "dark": [(110, (440, 523, 659)), (87.3, (440, 523, 698)), (82.4, (415, 494, 659)), (110, (440, 523, 659))]}[mode]
    for i, s in enumerate(np.arange(F(a), F(b) - 0.05, e8)):
        root, ch = prog[(i // 8) % 4]; k = i % 8
        if k in (0, 3, 6): place(music, bass(root / (2 if mode == "dark" else 1)), s, 0.8 * v)
        if k in (0, 2, 3, 5, 7) if mode == "sun" else k in (0, 4, 6): place(music, marimba(ch[(i * 2) % 3] * (2 if k == 5 else 1)), s, 0.42 * v)
        place(music, shaker(i % 9), s, (0.9 if k % 2 else 0.5) * v)
        if k in (2, 6, 7): place(music, conga(190 if k != 7 else 250), s, 0.45 * v)
groove(0, 303); groove(374, 443); groove(446, 552, 0.95, "dark"); groove(555, 581, 1.0); groove(719, 734, 1.0); groove(817, 866); groove(867, 931, 0.9, "dark"); groove(932, D * 30 - 9)
for f in range(311, 332, 7): place(music, marimba(220, 0.3), F(f), 0.5)
for q in (220, 261.6, 329.6): place(music, lpf(np.sin(2 * np.pi * q * t(1.0)), 900) * env(SR, 0.1, 0.5) * 0.3, F(582), 1.0)
for i, f in enumerate(range(610, 660, 6)): place(music, bass(82.4 if i % 4 < 2 else 87.3, 0.18), F(f), 0.8)
for i, f in enumerate(range(661, 716, 7)): place(music, tick(), F(f), 1.1); place(music, bass(110 * 2 ** (i / 12), 0.2), F(f), 0.55)
for i, f in enumerate(range(735, 776, 6)): place(music, conga(150), F(f), 0.7)
for q in (130.8, 155.6, 196): place(music, lpf(np.sin(2 * np.pi * q * t(1.25)) + 0.4 * np.sin(4 * np.pi * q * t(1.25)), 900) * env(int(1.25 * SR), 0.05, 0.4) * 0.4, F(778), 1.0)
music = reverb(music, 0.12, 1.0); music[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
wave = bp(noise(D, 41), 200, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t(D)[:N])) ** 2 * 0.03; sfx += wave[:N]
P(sting(), 0, 1.0); P(coin(), 0, 1.0); P(clack(), 5, 0.9); P(clack(1.2), 17, 0.8); P(coin(), 28, 1.2); P(clack(), 40, 0.7); P(swoosh(0.4, 300, 4000, 8), 51, 0.8); P(gullcry(), 58, 0.7); P(pop(True), 66, 1.0)
P(ratchet(5), 89, 0.7); P(ding(1568), 93, 1.3); P(ding(2093), 98, 0.8); P(swoosh(0.22, 500, 5000, 3), 113, 0.7); P(drip(), 118, 1.4); P(drip(), 130, 1.0); P(pop(True), 115, 0.8)
P(slide(0.7, 620, 210), 150, 0.7); P(slide(0.16, 300, 900), 166, 0.7); P(slide(0.16, 320, 950), 178, 0.6); P(clack(), 186, 0.6)
P(swoosh(0.22, 500, 5000, 4), 196, 0.7); P(pop(False), 198, 0.8); P(creak(0.6), 204, 0.6); P(horn(1.2), 235, 1.3); P(sting(), 240, 0.6); P(splash(), 250, 1.0)
P(pop(True), 281, 0.9); P(coin(), 290, 0.6); P(slide(0.25, 900, 300, 0.5), 303, 1.0); P(swoosh(0.3, 400, 5000, 5), 313, 1.0); P(thud(), 332, 0.9); P(boom(0.8), 332, 0.6); P(swoosh(0.35, 500, 5000, 7), 379, 0.9); P(sting(), 389, 1.0); P(clack(), 396, 0.6)
P(flash_whoosh(), 402, 0.6); P(horn(0.4, 2.2), 412, 0.6); P(ding(1319), 418, 0.5); P(swoosh(0.6, 200, 2000, 9), 446, 0.7); P(pop(False), 462, 0.8); P(slide(0.3, 400, 800), 468, 0.5)
for i in range(13): P(scratchs(i), 490 + i * 1.9, 1.2)
P(ding(1047), 513, 0.6); P(boom(1.0), 525, 0.8); P(pop(False), 531, 0.7); P(horn(0.4, 2.2), 556, 0.6); P(splash(), 558, 1.2); P(pop(True), 558, 0.8)
P(flash_whoosh(), 580, 0.6); P(boom(), 582, 0.9); P(ratchet(7, 30), 588, 0.9); P(crumble(0.7, 5), 611, 0.9); P(swoosh(0.4, 600, 6000, 6), 611, 0.9); P(boom(1.0), 634, 0.8); P(slide(0.3, 500, 1100), 638, 0.6)
P(creak(1.0), 664, 1.2); P(creak(0.5), 690, 1.0); P(ratchet(4), 700, 1.0); P(slide(0.35, 1300, 300, 0.4), 704, 1.0); P(clunk(), 713, 1.6); P(static(0.5), 719, 3.0); P(sting(), 720, 1.0)
P(ratchet(8, 12), 737, 1.1); P(clunk(), 749, 1.6); P(buzz(0.5), 752, 0.8); P(clunk(), 760, 0.9); P(clack(), 768, 0.8)
P(horn(1.2, 0.84), 779, 1.2); P(slide(0.5, 520, 220), 793, 0.6); P(ding(1318), 817, 0.8); P(drip(), 822, 1.0); P(tick(), 846, 1.4); P(tick(), 856, 1.4); P(flash_whoosh(), 863, 0.5); P(ding(1568), 867, 0.8)
for i, f in enumerate(range(880, 928, 8)): P(heartbeat(), f, 0.9 + i * 0.1)
P(ding(1318), 932, 0.8); P(ding(1568), 941, 0.8); P(clack(), 962, 0.8); P(swoosh(0.2, 600, 6000, 2), 972, 1.0); P(coin(), 975, 1.2); P(slide(0.25, 500, 1300, 0.5), 976, 0.8); P(click(), 996, 1.5); P(ding(2093), 1003, 0.6); P(clack(1.2), 1008, 0.8); P(swoosh(0.22, 500, 5000, 8), 1012, 0.8); P(clack(), 1022, 0.7)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
