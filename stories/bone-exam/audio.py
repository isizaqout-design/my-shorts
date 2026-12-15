import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1]
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def pluck(f, d=0.4, k=9): x = t(d); return (np.sin(2*np.pi*f*x) + 0.5*np.sin(4*np.pi*f*x) + 0.2*np.sin(6*np.pi*f*x)) * expd(len(x), k)
def xylo(f): x = t(0.3); return (np.sin(2*np.pi*f*x) + 0.45*np.sin(2*np.pi*f*3.0*x)*expd(len(x), 22) + 0.2*np.sin(2*np.pi*f*6.2*x)*expd(len(x), 45)) * expd(len(x), 13)  # bony xylophone
def kickd(): x = t(0.22); return np.sin(2*np.pi*np.cumsum(110*np.exp(-x*28)+44)/SR) * expd(len(x), 14)
def snap(): x = t(0.12); return bp(noise(0.12, 5), 1200, 6000) * expd(len(x), 45) * 0.7
def bone(k=0): x = t(0.07); f = [920, 1180, 1020, 1390][k % 4]; return (np.sin(2*np.pi*f*x) + 0.6*np.sin(2*np.pi*f*2.7*x)) * expd(len(x), 60) * 0.7
def rattle(n=6, step=0.05): o = np.zeros(int((n*step+0.15)*SR)); [place(o, bone(i*3+i//2), i*step, 0.6+0.4*(i % 2)) for i in range(n)]; return o
def horn(seq, d=0.14): o = np.zeros(int((len(seq)*d+0.5)*SR)); [place(o, sum(np.sign(np.sin(2*np.pi*q*m*t(d*(1 if i < len(seq)-1 else 3))))*0.12 for m in (1, 1.26, 1.5)) * env(len(t(d*(1 if i < len(seq)-1 else 3))), 0.01, 0.06), i*d) for i, q in enumerate(seq)]; return lpf(o, 3200)
def down(): x = t(0.6); return np.sin(2*np.pi*np.cumsum(700*np.exp(-x*5)+70)/SR) * env(len(x), 0.005, 0.2) * 0.7
def cheer(d=1.2, s=4): x = t(d); return bp(noise(d, s), 500, 3500) * env(len(x), 0.08, 0.5) * (0.6 + 0.2*np.sin(2*np.pi*7*x)) * 0.5
def sting(): o = np.zeros(int(0.8*SR)); [place(o, xylo(q), 0.045*i, 0.9) for i, q in enumerate((440, 523, 622, 880))]; place(o, bone(1), 0, 1.2); return o
# spooky-funny A minor "bone dance": tuba-like bass + xylophone
bt = 0.2; bass = [110, 0, 0, 0, 82.4, 0, 0, 0, 110, 0, 0, 0, 98, 0, 82.4, 0]; mel = [440, 0, 523.3, 659.3, 0, 622.3, 659.3, 0, 523.3, 0, 440, 0, 493.9, 523.3, 415.3, 0]
def groove(a, b, v=1, lead=True, drum=True, tr=1.0):
    for i, s in enumerate(np.arange(F(a), F(b) - 0.04, bt)):
        j = i % 16
        if bass[j]: place(music, pluck(bass[j]*tr, 0.4, 6), s, 0.95*v)
        if lead and mel[j]: place(music, xylo(mel[j]*tr), s, 0.4*v)
        if drum and j % 4 == 0: place(music, kickd(), s, 0.65*v)
        if drum and j % 4 == 2: place(music, snap(), s, 0.6*v)
groove(0, 203); groove(203, 291, 0.7, False); groove(291, 357, 0.95); groove(405, 465, 0.8, True, False); groove(484, 600, 1.1, tr=1.122); groove(600, 671, 1.05, tr=1.122)
groove(748, 846, 0.85, tr=0.89); groove(866, 1059, 1.0)
for s in np.arange(F(709), F(748), 0.4): place(music, tick(), s, 0.9)
for s in np.arange(F(357), F(405), 0.1): place(music, snap(), s, 0.25 + 0.3*((s*30-357)/48))
music = reverb(music, 0.12, 1.0); music[-int(0.05*SR):] *= np.linspace(1, 0, int(0.05*SR))
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
P(sting(), 0, 1.0); P(rattle(5), 5, 0.8); P(rattle(4), 18, 0.8); P(swoosh(0.22, 500, 5000, 8), 44, 0.6); P(bone(2), 62, 1.2); P(thud(), 62, 0.4)
P(pop(True), 93, 0.7); P(rattle(3), 108, 0.6); P(pop(False), 132, 1.0); P(ding(1760), 145, 0.5); P(creak(0.5), 172, 0.5); P(thud(), 190, 1.0); P(click(), 190, 1.0)
for k in range(204, 216, 4): P(tap(k), k, 0.6)
P(pop(True), 218, 0.5); P(ding(1319), 251, 0.5); P(click(), 302, 1.3); P(swoosh(1.8, 200, 1800, 12), 306, 0.9); P(rattle(14), 331, 0.9)
for i, k in enumerate((357, 373, 389)): P(bone(i), k, 1.6); P(click(), k, 1.0); P(tap(i), k + 4, 0.8); P(tap(i+5), k + 7, 0.8)
P(horn((392, 523)), 407, 0.5); P(ding(1047), 443, 0.5); P(tick(), 467, 1.2); P(horn((523, 523, 659, 784), 0.11), 484, 1.0); P(cheer(1.0), 484, 1.0)
P(click(), 511, 1.2); P(click(), 530, 1.0); P(ding(1568), 512, 0.6); P(cheer(1.4, 9), 558, 1.2); P(horn((587, 740, 880), 0.12), 560, 0.8)
P(thud(), 603, 1.2); P(swoosh(0.3, 300, 4000, 7), 601, 0.6); P(boom(0.8), 633, 0.5); P(pop(False), 673, 0.8); P(down(), 712, 0.5); P(rattle(5), 730, 1.0)
for k in range(750, 792, 11): P(bone(k), k, 0.6)
P(pop(True), 756, 0.5); P(pop(True), 802, 0.5); P(tap(3), 806, 1.0); P(tap(4), 814, 1.0); P(tap(5), 822, 1.0)
P(boom(0.9), 846, 0.7); P(bone(0), 846, 1.0); P(creak(0.5), 868, 0.5); P(sting(), 867, 0.6)
for i, k in enumerate((927, 935, 943, 951)): P(xylo([523, 587, 659, 784][i]), k, 1.3); P(bone(i), k, 1.0)
P(cheer(0.8, 12), 960, 0.5); P(rattle(6), 964, 0.6); P(pop(True), 988, 0.6); P(click(), 1018, 1.4); P(bone(3), 1018, 1.2); P(ding(2093), 1025, 0.6); P(rattle(5), 1020, 0.7); P(rattle(5), 1047, 0.7)
sfx += lpf(noise(D, 41), 400) * 0.008
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
