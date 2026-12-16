import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def slide(d, f0, f1, g=0.35): x = t(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, 0.06) * g
def bass(f, d=0.26): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)) * env(len(x), 0.006, 0.08) * expd(len(x), 5)
def pluck(f, d=0.3): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * 2 * f * x) * expd(len(x), 12) + 0.2 * np.sin(2 * np.pi * 5 * f * x) * expd(len(x), 30)) * expd(len(x), 8) * 0.7
def theremin(f0, f1, d): x = t(d); f = (f0 * (f1 / f0) ** np.clip(x / (d * 0.5), 0, 1)) * (1 + 0.018 * np.sin(2 * np.pi * 6 * x)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.08, 0.2) * 0.3
def shaker(s=1): return hpf(noise(0.05, s), 5000) * expd(int(0.05 * SR), 70) * 0.35
def kickd(): x = t(0.22); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 38)) / SR) * expd(len(x), 14)
def snap(): return bp(noise(0.12, 77), 1300, 6500) * expd(int(0.12 * SR), 34) * 0.5
def motor(d, p=1.0, seed=5):  # electric mower whirr + blade chop
    x = t(d); f = p * (92 + 4 * np.sin(2 * np.pi * 1.7 * x)); ph = np.cumsum(f) / SR; s = (np.mod(ph, 1) - 0.5) * 0.7 + 0.35 * np.sin(2 * np.pi * ph * 4.02) + bp(noise(d, seed), 700, 4200) * (0.25 + 0.25 * np.sin(2 * np.pi * 23 * x))
    return lpf(s, 2600) * env(len(x), 0.05, 0.12) * 0.17
def beepr(f=1250, n=2): o = np.zeros(int((n * 0.12 + 0.1) * SR)); [place(o, np.sin(2 * np.pi * f * t(0.07)) * env(int(0.07 * SR), 0.004, 0.02) * 0.45, i * 0.12) for i in range(n)]; return o
def powerdown(): x = t(0.6); return lpf((np.mod(np.cumsum(300 * np.exp(-x * 4) + 30) / SR, 1) - 0.5), 1800) * env(len(x), 0.01, 0.2) * 0.8
def horn(d=0.7): x = t(d); s = sum(np.sin(2 * np.pi * f * h * x) / h for f in (311, 392, 466) for h in range(1, 8)); return np.tanh(s * 0.9) * env(len(x), 0.012, 0.09) * 0.85
def rotor(d): x = t(d); return bp(noise(d, 31), 400, 3500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 46 * x))) * env(len(x), 0.15, 0.3) * 0.16 + np.sin(2 * np.pi * np.cumsum(210 + 60 * x / d) / SR) * env(len(x), 0.15, 0.3) * 0.12
def hum(d): x = t(d); return (np.sin(2 * np.pi * 55 * x) + 0.6 * np.sin(2 * np.pi * 82.6 * x) + 0.4 * np.sin(2 * np.pi * 110.7 * x)) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * x)) * env(len(x), 0.5, 0.25) * 0.2
def laugh(p=1.0): o = np.zeros(int(0.8 * SR)); [place(o, bp(np.sign(np.sin(2 * np.pi * np.cumsum(p * (230 - i * 12) * (1 - 0.8 * t(0.1))) / SR)), 350, 1600) * env(int(0.1 * SR), 0.01, 0.05) * 0.4, i * 0.135) for i in range(5)]; return o
def crickets(d): x = t(d); return np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 27 * x) > 0) * (np.mod(x, 0.9) < 0.42) * 0.05
# ---- music: sneaky pizzicato, D minor, 116 bpm; bouncier by day, sparse dread when the lights die ----
e8 = 60 / 116 / 2
def groove(a, b, v=1.0, mode="sneak"):
    prog = {"sneak": [(73.4, (294, 349, 440)), (73.4, (294, 370, 440)), (58.3, (294, 349, 466)), (55, (277, 330, 440))], "day": [(87.3, (349, 440, 523)), (73.4, (294, 349, 440)), (58.3, (349, 466, 587)), (65.4, (330, 392, 523))], "dread": [(36.7, (147, 175, 220)), (36.7, (147, 175, 233)), (34.6, (139, 175, 208)), (36.7, (147, 175, 220))]}[mode]
    for i, s in enumerate(np.arange(F(a), F(b) - 0.04, e8)):
        root, ch = prog[(i // 8) % 4]; k = i % 8
        if k in (0, 3, 6) or (mode == "day" and k == 5): place(music, bass(root), s, 0.95 * v)
        if k in ((0, 2, 4, 5, 7) if mode != "dread" else (0, 6)): place(music, pluck(ch[(i * 2 + k) % 3]), s, 0.5 * v)
        if mode != "dread": place(music, shaker(i % 9), s, (0.9 if k % 2 else 0.5) * v)
        if k in (0, 4) and mode != "dread" or k == 0: place(music, kickd(), s, 0.6 * v)
        if k in (2, 6) and mode != "dread": place(music, snap(), s, 0.5 * v)
groove(0, 181); groove(198, 298, 1.0); groove(298, 364, 1.15); groove(364, 643, 0.95, "day"); groove(643, 682, 0.8); groove(686, 808, 1.0, "dread"); groove(845, 993, 0.95, "day"); groove(993, D * 30 - 8, 1.15)
for a, f0, f1, d in ((46, 440, 587, 1.5), (263, 587, 466, 1.0), (712, 294, 622, 1.8), (766, 622, 440, 1.3), (1027, 440, 880, 1.6)): place(music, theremin(f0, f1, d), F(a), 1.0)
music = reverb(music, 0.14, 1.1); music[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
P(beepr(1320, 2), 0, 1.3); P(boom(0.9), 0, 0.8); P(motor(3.4), 0, 1.0); P(swoosh(0.5, 300, 4500, 8), 44, 0.8); P(ding(1175), 78, 0.9); P(ding(1568), 82, 0.6)
P(beepr(900, 3), 107, 1.0); P(static(0.6), 110, 2.5); P(creak(0.4), 136, 0.9); P(pop(True), 149, 1.2); P(click(), 149, 1.8); P(powerdown(), 150, 1.1); P(ding(1568), 156, 0.5)
P(crickets(0.35), 181, 1.2); P(beepr(1500, 1), 186, 1.6); P(boom(0.8), 187, 0.9); P(motor(1.0, 1.15), 190, 1.3)
P(flash_whoosh(), 213, 0.7); P(motor(1.7, 1.05, 9), 216, 1.1); P(swoosh(0.35, 400, 5000, 7), 262, 0.9); P(boom(0.8), 264, 0.8); P(ding(587), 276, 0.6)
for i in range(4): P(motor(2.2, 0.9 + i * 0.12, 20 + i), 298 + i * 3, 0.55)
for i in range(5): P(beepr(1100 + i * 90, 1), 299 + i * 3, 0.7)
P(swoosh(0.5, 300, 5000, 3), 330, 0.9); P(flash_whoosh(), 362, 0.6); P(beepr(1700, 2), 367, 0.7); P(rotor(2.2), 370, 1.3); P(swoosh(0.9, 200, 5000, 6), 402, 1.0)
for i in range(9): P(tick(), 429 + i * 2, 1.4); 
P(ding(1318), 445, 0.8); P(boom(1.0), 457, 0.9); P(slide(0.5, 300, 900, 0.3), 458, 0.8); P(swoosh(0.6, 5000, 300, 4) if False else swoosh(0.6, 300, 5000, 4), 493, 0.9)
for i in range(4): P(beepr(1400 + i * 120, 1), 506 + i * 5, 0.9)
P(thud(), 526, 0.7); P(tap(3), 541, 1.0); P(tap(4), 547, 1.0); P(tap(5), 552, 1.0); P(pop(False), 559, 1.1); P(pop(True), 577, 1.1); P(swoosh(0.35, 500, 5000, 2), 592, 1.0); P(click(), 604, 1.8); P(ding(1047), 604, 0.9); P(ding(1568), 607, 0.8)
P(laugh(1.0), 622, 0.9); P(laugh(1.6), 625, 0.7); P(laugh(0.75), 628, 0.8)
P(crickets(1.2), 643, 1.2); P(tick(), 647, 1.2); P(tick(), 655, 1.2); P(click(), 662, 2.0); P(ding(440), 662, 0.9)
for i, f in enumerate((686, 691, 696)): P(clk := click(), f, 1.8); P(powerdown(), f, 0.5)
P(hum(4.4), 700, 1.3); P(swoosh(1.2, 100, 1500, 12), 712, 1.0); P(boom(1.2), 740, 1.0); P(thud(), 768, 0.8); P(beepr(700, 2), 806, 0.8)
P(horn(0.28), 820, 1.5); P(horn(0.55), 830, 1.6); P(swoosh(0.4, 300, 4500, 22), 832, 0.8)
P(gullish := slide(0.12, 2200, 3000, 0.25), 848, 0.6); P(gullish, 852, 0.6); P(pop(True), 846, 1.0); P(swoosh(0.22, 800, 6000, 14), 883, 1.2); P(slide(0.3, 500, 1000), 895, 0.6)
P(swoosh(0.25, 600, 6000, 15), 911, 0.9); P(scr := bp(noise(0.3, 44), 2200, 8000) * np.sin(np.pi * t(0.3) / 0.3) * 0.6, 918, 1.2); P(thud(), 941, 0.9); P(creak(0.8), 964, 1.2); P(thud(), 975, 0.6); P(thud(), 987, 0.6)
P(tick(), 995, 1.6); P(tick(), 1003, 1.6); P(tick(), 1011, 1.6); P(heartbeat(), 999, 1.2); P(heartbeat(), 1007, 1.3); P(heartbeat(), 1015, 1.4); P(heartbeat(), 1022, 1.4)
P(hum(1.8), 1026, 1.3); P(crumble(1.0, 5), 1028, 1.0); P(swoosh(1.2, 150, 3000, 17), 1028, 0.9); P(click(), 1052, 1.5); P(ding(2093), 1058, 0.6); P(beepr(1320, 1), 1066, 1.2)
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
