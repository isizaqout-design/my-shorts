import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/root/shorts/engine/audio")
from synth import *
PH = json.load(open("/root/shorts/doorbell/work/phrases.json"))
D = PH["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
# ---- music: eerie drone + detuned high cluster, light pluck for the neighbor beat, silence before the reveal, outro groove
DAY_A, DAY_B, HUSH, HIT, SUB = F(345), F(428), 31.0, 32.55, F(1036)
def drone(d, f0=55.0):
    x = t(d); s = sum(np.sin(2*np.pi*f0*k*x*(1+0.002*k)) / k for k in range(1, 6))
    return lpf(s, 400) * (0.8 + 0.2*np.sin(2*np.pi*0.15*x))
def cluster(d):
    x = t(d); s = sum(np.sin(2*np.pi*f*x) for f in [880, 932.3, 987.8]) / 3
    return s * (0.5 + 0.5*np.sin(2*np.pi*0.23*x)) * np.linspace(0.2, 1, len(x))
for a, b in [(0, DAY_A), (DAY_B, HUSH)]:
    d = b - a; seg = drone(d) * env(int(d*SR), 0.6, 0.5) + cluster(d) * 0.18 * env(int(d*SR), 2, 0.5)
    place(music, seg, a, 1.0)
for i, s in enumerate(np.arange(DAY_A + 0.1, DAY_B - 0.2, 0.3)):
    x = t(0.3); f = [392, 523.25, 440, 587.33][i % 4]; place(music, np.sin(2*np.pi*f*x) * expd(len(x), 14), s, 0.5)
for i, s in enumerate(np.arange(0.3, HUSH, 1.0)): place(music, ding([987.77, 932.33][i % 2]) * 0.25, s, 1.0)  # slow eerie bell
for s in np.arange(19.8, HUSH - 0.3, 0.75): place(music, heartbeat(), s, 1.4); place(music, heartbeat(), s + 0.2, 1.0)
place(music, drone(SUB - HIT, 41.2) * env(int((SUB - HIT)*SR), 0.05, 0.4), HIT, 1.3)
pl = [261.63, 311.13, 392.0, 311.13, 293.66, 349.23, 415.3, 349.23]
for i, s in enumerate(np.arange(SUB + 0.1, D - 0.3, 0.25)):
    x = t(0.3); p = np.sin(2*np.pi*pl[i % 8]*x) * expd(len(x), 12); place(music, p, s, 0.55)
    if i % 2 == 0: place(music, np.sin(2*np.pi*np.cumsum(55*np.exp(-t(0.25)*10)+45)/SR) * expd(int(0.25*SR), 14), s, 0.7)
music = reverb(music, 0.2, 1.6); music[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
# ---- sfx
place(sfx, chime(), F(18), 1.0); place(sfx, chime(), F(685), 1.1)
for a, b in [(0, 155), (225, 345), (737, 783), (863, 1036)]: place(sfx, static(F(b - a)) * env(int(F(b - a)*SR), 0.02, 0.05), F(a), 1.0)
for f in [155, 225, 345, 737, 863]: place(sfx, swoosh(0.3, 400, 4000, f) * 0.7, F(f) - 0.15, 1.0)
place(sfx, click(), F(488), 1.0)
place(sfx, pop(True), F(790), 0.8); place(sfx, pop(True), F(796), 0.6)
place(sfx, boom(), HIT, 1.0)
place(sfx, lpf(noise(0.5, 61), 1800) * env(int(0.5*SR), 0.05, 0.3) * 0.4, F(686), 1.0)  # couch jolt
place(sfx, pop(True), F(1046), 0.6); place(sfx, click(), F(1090), 1.0); place(sfx, ding(2093), F(1096), 0.6); place(sfx, pop(True), F(1100), 0.5)
sfx += lpf(noise(D, 71), 300) * 0.02
sf.write("/root/shorts/doorbell/work/music.wav", music.astype(np.float32), SR)
sf.write("/root/shorts/doorbell/work/sfx.wav", sfx.astype(np.float32), SR)
print("ok")
