import sys, os, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = os.path.expanduser("~/work/vac")
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
DAY_A, DAY_B, FLASH, HUSH, SUB = F(362), F(456), F(982), F(1085), F(1191)
def drone(d, f0=55.0):
    x = t(d); s = sum(np.sin(2*np.pi*f0*k*x*(1+0.002*k)) / k for k in range(1, 6))
    return lpf(s, 400) * (0.8 + 0.2*np.sin(2*np.pi*0.15*x))
def cluster(d):
    x = t(d); s = sum(np.sin(2*np.pi*f*x) for f in [880, 932.3, 987.8]) / 3
    return s * (0.5 + 0.5*np.sin(2*np.pi*0.23*x)) * np.linspace(0.2, 1, len(x))
for a, b, f0 in [(0, DAY_A, 55.0), (DAY_B, FLASH, 51.9), (FLASH, HUSH, 49.0), (HUSH + 0.4, SUB, 46.2)]:
    d = b - a; seg = drone(d, f0) * env(int(d*SR), 0.6, 0.4) + cluster(d) * 0.16 * env(int(d*SR), 2, 0.4)
    place(music, seg, a, 1.0)
for i, s in enumerate(np.arange(DAY_A + 0.1, DAY_B - 0.2, 0.3)):
    x = t(0.3); f = [392, 523.25, 440, 587.33][i % 4]; place(music, np.sin(2*np.pi*f*x) * expd(len(x), 14), s, 0.45)
# warped music-box version of the daytime pluck under the flashback
for i, s in enumerate(np.arange(FLASH + 0.1, HUSH - 0.2, 0.42)):
    x = t(0.45); f = [392, 523.25, 440, 587.33][i % 4] * 0.94; place(music, np.sin(2*np.pi*f*x*(1+0.01*np.sin(2*np.pi*5*x))) * expd(len(x), 9), s, 0.4)
for i, s in enumerate(np.arange(0.3, DAY_A, 1.0)): place(music, ding([987.77, 932.33][i % 2]) * 0.22, s, 1.0)
for s in np.arange(F(860), FLASH - 0.2, 0.7): place(music, heartbeat(), s, 1.4); place(music, heartbeat(), s + 0.2, 1.0)
for s in np.arange(F(1130), SUB - 0.2, 0.55): place(music, heartbeat(), s, 1.5); place(music, heartbeat(), s + 0.18, 1.1)
pl = [261.63, 311.13, 392.0, 311.13, 293.66, 349.23, 415.3, 349.23]
for i, s in enumerate(np.arange(SUB + 0.1, D - 0.3, 0.25)):
    x = t(0.3); p = np.sin(2*np.pi*pl[i % 8]*x) * expd(len(x), 12); place(music, p, s, 0.55)
    if i % 2 == 0: place(music, np.sin(2*np.pi*np.cumsum(55*np.exp(-t(0.25)*10)+45)/SR) * expd(int(0.25*SR), 14), s, 0.7)
music = reverb(music, 0.2, 1.6); music[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
# ---- sfx
def hum(d, seed):  # robot vacuum motor + brush
    x = t(d); m = np.sin(2*np.pi*118*x) * 0.25 + bp(noise(d, seed), 300, 2400) * 0.6
    return m * (0.85 + 0.15*np.sin(2*np.pi*3*x)) * env(len(x), 0.15, 0.3)
place(sfx, hum(F(72), 1), 0, 0.35)
place(sfx, hum(F(122), 2), F(456), 0.3)
place(sfx, hum(F(28), 3) * np.linspace(1, 0, int(F(28)*SR)), F(578), 0.15)
def knock(seed):
    n = int(0.14 * SR); x = np.arange(n) / SR
    body = np.sin(2*np.pi*np.cumsum(140*np.exp(-x*25)+70)/SR) * expd(n, 30)
    return body * 0.9 + bp(noise(0.14, seed), 300, 2500) * expd(n, 45) * 0.8
for i, f in enumerate([428, 438, 1040, 1050, 1060]): place(sfx, knock(i + 1), F(f), 0.8)
place(sfx, crumble(1.2, 4) * 0.5, F(610), 0.8); place(sfx, creak(1.1), F(612), 0.7)  # wardrobe scrape
place(sfx, thud(), F(644), 0.8)
for f in [103, 307, 864, 951, 1130]: place(sfx, boom(), F(f), 0.7)
place(sfx, buzz(0.9), F(735), 0.55)
place(sfx, chime(), F(770), 0.5)
place(sfx, flash_whoosh(), FLASH - 0.25, 0.9)
for f in [72, 152, 302, 362, 456, 513, 582, 606, 654, 720, 765, 815, 860, 915, 1085, 1187]: place(sfx, swoosh(0.3, 400, 4000, f) * 0.5, F(f) - 0.15, 1.0)
for f in range(160, 290, 12): place(sfx, tick(), F(f), 0.6)  # map drawing ticks
place(sfx, pop(True), F(SUB*30 + 11), 0.6); place(sfx, click(), F(SUB*30 + 45), 1.0); place(sfx, ding(2093), F(SUB*30 + 51), 0.6); place(sfx, pop(True), F(SUB*30 + 55), 0.5)
sfx += lpf(noise(D, 71), 300) * 0.02
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok")
