import sys, os, json, numpy as np, soundfile as sf
sys.path.insert(0, os.path.expanduser("~/../home/claude/my-shorts/engine/audio"))
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = os.path.expanduser("~/work/pizza")
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
DAY_A, DAY_B, HUSH, SUB = F(366), F(452), F(892), F(1188)
def drone(d, f0=55.0):
    x = t(d); s = sum(np.sin(2*np.pi*f0*k*x*(1+0.002*k)) / k for k in range(1, 6))
    return lpf(s, 400) * (0.8 + 0.2*np.sin(2*np.pi*0.15*x))
def cluster(d):
    x = t(d); s = sum(np.sin(2*np.pi*f*x) for f in [880, 932.3, 987.8]) / 3
    return s * (0.5 + 0.5*np.sin(2*np.pi*0.23*x)) * np.linspace(0.2, 1, len(x))
for a, b, f0 in [(0, DAY_A, 55.0), (DAY_B, HUSH, 51.9), (F(936), SUB, 49.0)]:
    d = b - a; seg = drone(d, f0) * env(int(d*SR), 0.6, 0.4) + cluster(d) * 0.16 * env(int(d*SR), 2, 0.4)
    place(music, seg, a, 1.0)
for i, s in enumerate(np.arange(DAY_A + 0.1, DAY_B - 0.2, 0.3)):
    x = t(0.3); f = [392, 523.25, 440, 587.33][i % 4]; place(music, np.sin(2*np.pi*f*x) * expd(len(x), 14), s, 0.45)
for i, s in enumerate(np.arange(0.3, HUSH, 1.0)):
    if not (DAY_A < s < DAY_B): place(music, ding([987.77, 932.33][i % 2]) * 0.22, s, 1.0)
for s in np.arange(F(755), HUSH - 0.2, 0.7): place(music, heartbeat(), s, 1.4); place(music, heartbeat(), s + 0.2, 1.0)
pl = [261.63, 311.13, 392.0, 311.13, 293.66, 349.23, 415.3, 349.23]
for i, s in enumerate(np.arange(SUB + 0.1, D - 0.3, 0.25)):
    x = t(0.3); p = np.sin(2*np.pi*pl[i % 8]*x) * expd(len(x), 12); place(music, p, s, 0.55)
    if i % 2 == 0: place(music, np.sin(2*np.pi*np.cumsum(55*np.exp(-t(0.25)*10)+45)/SR) * expd(int(0.25*SR), 14), s, 0.7)
music = reverb(music, 0.2, 1.6); music[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
# ---- sfx
def knock(seed):
    n = int(0.14 * SR); x = np.arange(n) / SR
    body = np.sin(2*np.pi*np.cumsum(140*np.exp(-x*25)+70)/SR) * expd(n, 30)
    wood = bp(noise(0.14, seed), 300, 2500) * expd(n, 45)
    return body * 0.9 + wood * 0.8
place(sfx, creak(1.0), F(2), 0.5); place(sfx, creak(1.1), F(893), 0.8)
place(sfx, swoosh(0.3, 500, 3000, 7) * 0.6, F(133), 1.0); place(sfx, swoosh(0.3, 500, 3000, 8) * 0.6, F(1073), 1.0)
place(sfx, boom(), F(182), 0.8); place(sfx, boom(), F(1150), 1.0)
for f in [457, 936]: place(sfx, flash_whoosh(), F(f) - 0.25, 0.9)
place(sfx, buzz(0.9), F(486), 0.6); place(sfx, buzz(0.6), F(548), 0.5); place(sfx, pop(True), F(488), 0.6)
for f in [812, 840]: place(sfx, pop(True), F(f), 0.4)
place(sfx, ding(1318), F(862), 0.5)
for f in [130, 214, 266, 366, 571, 755, 795, 890, 1012, 1072, 1188]: place(sfx, swoosh(0.3, 400, 4000, f) * 0.5, F(f) - 0.15, 1.0)
place(sfx, pop(True), F(1229), 0.6); place(sfx, click(), F(1269), 1.0); place(sfx, ding(2093), F(1275), 0.6); place(sfx, pop(True), F(1279), 0.5)
sfx += lpf(noise(D, 71), 300) * 0.02
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok")
