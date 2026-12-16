import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
# sneaky-funk kit: pizzicato, tuba, clarinet-ish lead, finger snaps (original tune, F minor)
def pizz(f, d=0.32): x = t(d); return sum(np.sin(2 * np.pi * f * k * x) * a * np.exp(-x * (7 + 5 * k)) for k, a in ((1, 1), (2, .5), (3, .28), (4, .12))) * env(len(x), 0.002, 0.03) * 0.6
def tuba(f, d=0.3): x = t(d); return lpf(np.tanh(2.2 * np.sin(2 * np.pi * f * x) + 0.6 * np.sin(4 * np.pi * f * x)), 700) * env(len(x), 0.015, 0.07) * 0.75
def reed(f, d): x = t(d); v = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * x); ph = 2 * np.pi * np.cumsum(f * v) / SR; return lpf(np.sin(ph) + .45 * np.sin(3 * ph) + .2 * np.sin(5 * ph), 2800) * env(len(x), 0.02, 0.06) * 0.3
def snap(s=1): return bp(noise(0.06, s), 1600, 5200) * expd(int(0.06 * SR), 55) * 0.8
def hat(s=1): return hpf(noise(0.05, s), 6500) * expd(int(0.05 * SR), 70) * 0.25
def kickd(): x = t(0.2); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 40)) / SR) * expd(len(x), 14)
def bell(f, d=1.6): x = t(d); return sum(np.sin(2 * np.pi * f * k * x) * a for k, a in ((1, 1), (2.0, .4), (3.01, .18))) * expd(len(x), 2.6) * 0.3
def pad(fs, d): x = t(d); return lpf(sum(np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 1.007 * x + 1) for f in fs), 1300) * env(len(x), 0.15, 0.3) * 0.18
def boing(p=1.0): x = t(0.28); return np.sin(2 * np.pi * np.cumsum(p * (260 + 190 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 7) + 400 * x)) / SR) * expd(len(x), 9) * 0.5
def blip(f, d=0.1): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(6 * np.pi * f * x)) * expd(len(x), 16) * 0.5
def coin(p=1.0): o = np.zeros(int(0.5 * SR)); place(o, blip(1976 * p, 0.07), 0, 1); place(o, ding(2637 * p)[:int(0.4 * SR)], 0.05, 0.8); return o
def jingle(fs, st=0.07, g=0.8): o = np.zeros(int((len(fs) * st + 0.5) * SR)); [place(o, blip(f, 0.18), i * st, g) for i, f in enumerate(fs)]; return o
def knock(): o = np.zeros(int(0.5 * SR)); x = t(0.16); k = np.sin(2 * np.pi * np.cumsum(90 + 190 * np.exp(-x * 60)) / SR) * expd(len(x), 24) * 1.5 + bp(noise(0.16, 3), 300, 1600) * expd(len(x), 45) * 1.2; place(o, k, 0); return reverb(o, 0.25, 0.8)
b = 60 / 132
PROG = [(87.3, (349, 415, 523)), (87.3, (349, 415, 523)), (69.3 * 1, (349, 415, 554)), (65.4, (330, 392, 523))]
LEAD = [(0, 698, .5), (.5, 831, .25), (.75, 784, .25), (1, 698, .5), (2, 523, .4), (2.5, 587, .25), (3, 659, .25), (3.5, 698, .4)]
def funk(a, z, v=1.0, lead=True, drums=True, up=1.0):
    for i, s in enumerate(np.arange(F(a), F(z) - 0.04, b / 2)):
        r, ch = PROG[(i // 8) % 4]
        if i % 8 in (0, 3, 4, 6): place(music, tuba(r * up * (1.5 if i % 8 == 6 else 1), b * 0.42), s, 0.8 * v)
        if i % 2: [place(music, pizz(c * up), s, 0.34 * v) for c in ch]
        else: place(music, pizz(ch[(i // 2) % 3] * 2 * up), s, 0.4 * v)
        if drums: place(music, hat(i), s, 0.9 * v); (place(music, kickd(), s, 0.8 * v) if i % 4 == 0 else place(music, snap(i), s, 0.8 * v) if i % 4 == 2 else None)
    if lead:
        for bar in range(int((F(z) - F(a)) / (4 * b)) + 1):
            for q_, f, d in LEAD:
                at = F(a) + (bar * 4 + q_) * b
                if at < F(z) - 0.1: place(music, reed(f * up * (1 if bar % 2 == 0 else 1.1225), d * b), at, 0.75 * v)
def spooky(a, z, v=1.0):
    place(music, pad((87.3, 130.8, 207.7, 247), F(z) - F(a) + 0.1), F(a), 1.7 * v)
    for i, s in enumerate(np.arange(F(a), F(z) - 0.04, b / 2)): place(music, pizz([698, 659, 698, 831][i % 4] / 2), s, 0.3 * v)
funk(0, 90, 1.1, True, True, 1.1225); funk(90, 234, 0.9); funk(234, 304, 1.0, True, True, 1.1225); funk(304, 436, 0.95); spooky(440, 522, 1.2); funk(522, 551, 0.8, False)
x0 = F(551)
for i, s in enumerate(np.arange(F(551), F(646), b)): place(music, bell([698, 1047, 831, 1047, 784, 1175, 831, 1047][i % 8]), s, 1.0); place(music, pad((174.6, 261.6, 349), b * 1.1), s, 0.6)  # supermarket muzak
funk(646, 667, 1.0, False); place(music, pad((174.6, 207.7, 261.6), 0.9), F(667), 1.2); spooky(688, 750, 1.1); spooky(750, 802, 1.4); funk(802, 908, 1.05); funk(908, 944, 1.1, False, True, 1.1225)
music = reverb(music, 0.12, 0.8)[:N]; music[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
P(boom(0.8), 0, 1.1); P(thud(), 0, 1.1); P(swoosh(1.3, 200, 3500, 5), 0, 1.3); [P(boing(0.8 + (i * 7 % 5) * 0.16), 3 + i * 6, 0.6) for i in range(8)]; [P(pop(i % 2 == 0), 5 + i * 6, 0.7) for i in range(7)]
[P(swoosh(0.4, 300, 4000, 90 + i), k, 1.5) for i, k in enumerate((0, 12, 27))]; P(flash_whoosh(), 39, 0.9); P(crumble(1.1, 14), 42, 1.4); [P(boing(1.0 + (i * 3 % 5) * 0.12), 50 + i * 5, 0.5) for i in range(7)]; [P(coin(0.8 + i * 0.05), 54 + i * 6, 0.35) for i in range(5)]
P(flash_whoosh(), 89, 0.5); P(slide(0.25, 1500, 500, .3), 91, 0.8); P(boing(1.2), 98, 1.1); P(tap(1), 98, 1.6); P(pop(True), 101, 1.0); P(slide(0.2, 500, 1100, .35), 112, 0.9)
P(thud(), 124, 0.9); P(creak(0.4), 123, 0.7); [P(tap(i), 125 + i * 1.45, 1.1 + (i % 3 == 0) * 0.5) for i in range(26)]; [P(tick(), 126 + i * 1.6, 0.9) for i in range(15)]; P(ding(1319), 149, 0.7)
[P(boing(0.9 + (i % 4) * 0.14), 163 + i * 3.7, 0.6) for i in range(9)]; [P(thud(), 197 + i * 3, 0.45) for i in range(4)]; P(jingle((392, 370, 349, 330), 0.1), 207, 0.9); P(slide(0.5, 300, 170, .3), 214, 0.8)
[P(coin(0.9 + (i * 5 % 7) * 0.05), 236 + i * 3.4, 0.5) for i in range(20)]; P(coin(1.0), 281, 1.0); P(jingle((698, 880, 1047, 1397), 0.06), 282, 1.1); P(thud(), 286, 0.6)
[P(blip(900 + (i * 5 % 8) * 90, 0.06), 312 + i * 1.5, 0.7) for i in range(20)]; P(swoosh(0.3, 400, 3000, 41), 341, 0.9); P(jingle((1047, 1319, 1568, 2093), 0.05), 344, 1.2); P(boing(1.4), 344, 0.7)
P(flash_whoosh(), 364, 0.5); P(creak(0.4), 366, 0.6); [P(tap(30 + i), 368 + i * 5, 1.6) for i in range(7)]
def woof(p=1.0): x = t(0.16); return lpf(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(p * (330 * np.exp(-x * 9) + 120)) / SR)) + noise(0.16, 8) * 0.25, 1500) * env(len(x), 0.008, 0.07) * 0.8
P(woof(), 398, 1.2); P(woof(1.08), 403, 1.0); P(pop(True), 412, 0.9); P(jingle((659, 784, 1047), 0.07), 418, 0.9)
P(slide(0.5, 500, 120, .35), 438, 0.9); [P(knock(), k, g) for k, g in ((448, 1.5), (461, 1.6), (474, 2.0))]; P(heartbeat(), 454, 1.3); P(heartbeat(), 468, 1.3); P(heartbeat(), 482, 1.3)
P(creak(0.6), 487, 1.2); P(bell(1047, 1.5), 492, 1.6); P(bell(1397, 1.5), 496, 1.4); P(swoosh(0.7, 300, 4500, 21), 489, 0.9); P(pop(True), 506, 0.9); P(thud(), 522, 0.9); P(pop(True), 524, 0.7); P(pop(False), 532, 0.8); P(slide(0.25, 500, 1200, .35), 536, 0.9)
P(flash_whoosh(), 549, 0.8); P(ding(784), 556, 0.6); P(ding(659), 563, 0.6); P(pop(True), 571, 0.9); [P(tap(60 + i), 613 + i * 2.2, 1.5) for i in range(6)]; P(swoosh(0.25, 500, 3500, 51), 624, 1.0); P(pop(False), 626, 1.0); P(jingle((784, 1047, 1319), 0.06), 628, 1.0)
[P(tap(80 + i), 646 + i * 2.4, 1.6) for i in range(9)]; P(swoosh(0.6, 250, 3000, 55), 650, 1.2); P(jingle((466, 440, 415, 349), 0.13), 669, 1.1); P(tick(), 678, 1.5)
P(flash_whoosh(), 687, 0.6); P(swoosh(0.4, 400, 2500, 61), 692, 0.8); P(pop(True), 693, 1.2); P(thud(), 697, 1.2); P(bell(311, 1.6), 697, 1.8); P(bell(440, 1.6), 698, 1.4)
P(thud(), 750, 1.5); P(boom(0.9), 750, 1.0); P(creak(0.6), 752, 1.2); [P(tap(100 + i), 753 + i * 2.4, 1.2) for i in range(9)]; P(thud(), 776, 1.0); P(coin(0.6), 783, 0.7); P(pop(True), 783, 0.9)
def beep(): x = t(0.14); return np.sign(np.sin(2 * np.pi * 1760 * x)) * env(len(x), 0.004, 0.02) * 0.3
P(beep(), 790, 1.0); P(thud(), 802, 1.0); P(swoosh(1.2, 200, 2200, 71), 802, 1.3); [P(tap(120 + i), 803 + i * 3, 1.3) for i in range(13)]; P(slide(0.6, 700, 1500, .3), 806, 0.7); P(pop(True), 810, 0.9)
P(flash_whoosh(), 843, 0.5); P(pop(False), 846, 0.8); P(click(), 866, 1.7); P(ding(2093), 872, 0.7); P(boing(1.3), 880, 0.4); P(boing(1.1), 894, 0.4)
[P(knock(), k, 0.9) for k in (909, 913, 917, 921, 925)]; P(creak(0.5), 910, 0.9); P(slide(0.6, 180, 420, .3), 910, 0.9); P(thud(), 928, 1.3); P(swoosh(0.6, 200, 3500, 5), 927, 1.2)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
