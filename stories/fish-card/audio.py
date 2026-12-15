import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1]
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def pluck(f, d=0.4, k=9): x = t(d); return (np.sin(2*np.pi*f*x) + 0.5*np.sin(4*np.pi*f*x) + 0.2*np.sin(6*np.pi*f*x)) * expd(len(x), k)
def mari(f): x = t(0.35); return (np.sin(2*np.pi*f*x) + 0.3*np.sin(2*np.pi*f*3.9*x)*expd(len(x), 30)) * expd(len(x), 11)
def kickd(): x = t(0.22); return np.sin(2*np.pi*np.cumsum(110*np.exp(-x*28)+44)/SR) * expd(len(x), 14)
def snap(): x = t(0.12); return bp(noise(0.12, 5), 1200, 6000) * expd(len(x), 45) * 0.7
def blip(f=880, d=0.09): x = t(d); return np.sign(np.sin(2*np.pi*f*x)) * 0.22 * env(len(x), 0.003, 0.03)
def bloop(f0=300, f1=900, d=0.14): x = t(d); return np.sin(2*np.pi*np.cumsum(f0 + (f1-f0)*(x/d)**2)/SR) * env(len(x), 0.008, 0.06) * 0.6
def beep(): x = t(0.2); return (np.sin(2*np.pi*1760*x) + 0.3*np.sign(np.sin(2*np.pi*1760*x))) * env(len(x), 0.004, 0.03) * 0.5
def cash(): o = np.zeros(int(0.9*SR)); place(o, click(), 0, 1); place(o, ding(2093), 0.07, 0.8); place(o, ding(2637), 0.15, 0.8); return o
def error(): o = np.zeros(int(0.8*SR)); place(o, blip(196, 0.2), 0, 1.6); place(o, blip(147, 0.4), 0.22, 1.8); return o
def down(): x = t(0.6); return np.sin(2*np.pi*np.cumsum(900*np.exp(-x*5)+60)/SR) * env(len(x), 0.005, 0.2) * 0.7
def splash(s=4): x = t(0.4); return bp(noise(0.4, s), 400, 3500) * np.sin(np.pi*x/0.4)**2 * 0.5
def whistle(seq=(1175, 1319, 1480, 1319)):
    o = np.zeros(int(1.5*SR))
    for i, q in enumerate(seq): x = t(0.25); place(o, np.sin(2*np.pi*q*x + 2*np.sin(2*np.pi*6*x)) * env(len(x), 0.02, 0.06), i*0.27, 0.28)
    return o
# sneaky-funny C major/A minor heist bounce: upright bass + marimba + finger snaps
bt = 0.2; bass = [130.8, 0, 0, 98.0, 0, 0, 110.0, 0, 0, 82.4, 0, 0, 87.3, 0, 98.0, 0]; mel = [523.3, 0, 659.3, 0, 784, 0, 740, 784, 0, 659.3, 0, 523.3, 0, 587.3, 493.9, 0]
def groove(a, b, v=1, lead=True, drum=True):
    for i, s in enumerate(np.arange(F(a), F(b) - 0.04, bt)):
        j = i % 16
        if bass[j]: place(music, pluck(bass[j], 0.4, 6), s, 0.9*v)
        if lead and mel[j]: place(music, mari(mel[j]), s, 0.42*v)
        if drum and j % 4 == 0: place(music, kickd(), s, 0.7*v)
        if drum and j % 4 == 2: place(music, snap(), s, 0.6*v)
groove(0, 316); groove(343, 575, 0.9); groove(641, 836, 1.05); groove(870, 905, 1.0); groove(1013, int(D*30)+1, 1.1)
for s in np.arange(F(575), F(641), 0.1): place(music, snap(), s, 0.15 + 0.5*(s-F(575))/2.2)   # roll up to the flip
for i, s in enumerate(np.arange(F(575), F(641), 0.2)): place(music, pluck(98*2**(i/12), 0.3, 8), s, 0.8)
for s in np.arange(F(905), F(1013), 0.4): place(music, pluck(130.8, 0.4, 8), s, 0.45); place(music, tick(), s + 0.2, 0.6)
for s in np.arange(F(836), F(870), 0.4): place(music, tick(), s, 1.0)
music = reverb(music, 0.12, 1.0); music[-int(0.06*SR):] *= np.linspace(1, 0, int(0.06*SR))
place(sfx, beep(), 0.0, 1.0); place(sfx, cash(), 0.04, 0.8); place(sfx, splash(), F(8), 0.8); place(sfx, beep(), F(22), 0.9); place(sfx, swoosh(0.25, 500, 5000, 8), F(38), 0.6); place(sfx, pop(True), F(58), 0.6)
place(sfx, splash(5), F(78), 0.7); place(sfx, pop(True), F(122), 0.6); place(sfx, pop(False), F(134), 0.6); place(sfx, ding(1568), F(172), 0.6)
for p, q in ((92, 660), (108, 880), (168, 660), (186, 740), (222, 660), (258, 880), (324, 330), (335, 294), (392, 660), (396, 740), (411, 988), (430, 587), (444, 587)): place(sfx, blip(q), F(p), 1.0); place(sfx, bloop(), F(p) - 0.03, 0.6)
place(sfx, bloop(250, 1000, 0.3), F(224), 0.8); place(sfx, swoosh(0.2, 800, 6000, 11), F(257), 1.0); place(sfx, thud(), F(259), 0.7)
place(sfx, creak(0.5), F(279), 0.4); place(sfx, click(), F(309), 0.9)
place(sfx, error(), F(317), 1.2); place(sfx, static(0.4), F(316), 1.6)
for k in (350, 366, 452, 468, 908, 920): place(sfx, bloop(220, 520, 0.18), F(k), 0.6)
for k in range(451, 477, 4): place(sfx, tap(k), F(k), 0.5)
place(sfx, cash(), F(486), 0.6); place(sfx, swoosh(0.3, 400, 4500, 12), F(512), 0.8); place(sfx, ding(988), F(514), 0.7)
for k in (520, 530, 548, 558): place(sfx, pop(k % 4 == 0), F(k), 0.6)
place(sfx, swoosh(0.9, 300, 4000, 14), F(603), 0.9); place(sfx, splash(9), F(600), 0.9); place(sfx, splash(10), F(629), 1.0)
place(sfx, blip(988, 0.14), F(634), 1.2); place(sfx, cash(), F(643), 1.2); place(sfx, boom(0.8), F(634), 0.5)
for i in range(10): place(sfx, ding(2093 + 180*(i % 4)), F(662 + i*4), 0.25)
for i, p in enumerate((718, 726, 734, 742, 750, 757, 764, 772, 779, 786, 793)): place(sfx, blip([523, 587, 659, 587][i % 4]), F(p), 0.9); place(sfx, splash(20 + i), F(p) - 0.05, 0.35)
place(sfx, ding(1760), F(799), 0.6); place(sfx, pop(True), F(805), 0.5); place(sfx, pop(True), F(836), 0.6); place(sfx, pop(False), F(852), 0.7)
place(sfx, cash(), F(871), 1.0)
place(sfx, whistle(), F(906), 0.8); place(sfx, blip(587), F(938), 0.9); place(sfx, blip(440), F(947), 0.9); place(sfx, click(), F(950), 1.4); place(sfx, down(), F(950), 1.0)
place(sfx, whistle((1319, 1480, 1175)), F(978), 0.7); place(sfx, creak(0.4), F(976), 0.4)
place(sfx, pop(True), F(1015), 0.6); place(sfx, splash(31), F(1036), 0.8); place(sfx, click(), F(1046), 1.2); place(sfx, bloop(300, 1200, 0.16), F(1046), 0.8); place(sfx, ding(2093), F(1053), 0.6)
sfx += lpf(noise(D, 41), 400) * 0.01
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
