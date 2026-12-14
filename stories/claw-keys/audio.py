import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = "/home/claude/my-shorts/stories/claw-keys"
PH = json.load(open(W + "/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
TWIST = F(919)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
def blip(f0, d=0.09):
    x = t(d); return np.sign(np.sin(2 * np.pi * f0 * x)) * env(len(x), 0.002, 0.03) * 0.12
# arcade-ish 8-bit loop that turns sinister: minor arpeggio, bass pulse
END = F(1092)
arp = [220.0, 261.63, 329.63, 261.63, 207.65, 246.94, 311.13, 246.94]
step = 60 / 116 / 2
for i, s in enumerate(np.arange(0.0, END, step)):
    g = 0.55 if s < F(519) else 0.75
    if F(692) < s < F(715): continue
    place(music, lpf(blip(arp[i % 8] * (2 if s < F(519) else 1), step * 0.8), 3000), s, g)
    if i % 2 == 0: place(music, lpf(note(arp[(i // 4) % 8] / 4, step * 1.6, 0.004, 0.08), 300) * 0.5, s, 0.9)
    place(music, tick() * (1 if i % 2 else 0.4), s, 0.6)
pad = np.zeros(int(END * SR))
for f0 in [110.0, 130.81, 164.81]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, END)
pad = lpf(pad, 600) * np.linspace(0.3, 1.0, len(pad)) * env(len(pad), 0.02, 0.4)
music[:len(pad)] += pad * 0.09
for s in np.arange(F(715), F(919), 0.6):
    place(music, heartbeat(), s, 1.3); place(music, heartbeat(), s + 0.19, 0.9)
music = reverb(music, 0.15, 1.2)
music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
# ---------------- sfx ----------------
def clunk():
    c = thud() * 1.2; k = click(); c[:len(k)] += k; return c
def motor(d):
    x = t(d); return bp(noise(d, 77), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)) * env(len(x), 0.02, 0.05) * 0.5
def jingle():
    out = np.zeros(int(0.7 * SR))
    for k, f0 in enumerate([523.25, 659.25, 783.99, 1046.5]):
        x = t(0.16); out[int(k * 0.12 * SR):int(k * 0.12 * SR) + len(x)] += np.sign(np.sin(2 * np.pi * f0 * x)) * env(len(x), 0.002, 0.05) * 0.18
    return out
def jangle(seed=3):
    out = np.zeros(int(0.5 * SR))
    for k in range(6): place(out, ding(2400 + 300 * ((k * 7 + seed) % 5)) * 0.4, k * 0.06, 0.5)
    return out
def grind(d):
    x = t(d); return bp(noise(d, 31), 2500, 8000) * (0.7 + 0.3 * np.sin(2 * np.pi * 40 * x)) * env(len(x), 0.05, 0.1) * 0.6
def lockalert(): return chime(987.77, 739.99)
place(sfx, clunk(), 0.0, 1.0); place(sfx, boom(1.0), 0.0, 0.5); place(sfx, motor(1.6), 0.02, 0.7); place(sfx, jangle(), 0.05, 0.8)
place(sfx, swoosh(0.3, 500, 3000), F(54), 0.5); place(sfx, jangle(5), F(70), 0.8)
place(sfx, jingle(), F(108), 1.0); place(sfx, clunk(), F(124), 0.8)
place(sfx, swoosh(0.3, 400, 2500, 7), F(154), 0.45); place(sfx, jangle(9), F(180), 0.7)
place(sfx, swoosh(0.3, 600, 3500, 11), F(218), 0.5); place(sfx, ding(2637), F(232), 0.5); place(sfx, ding(3136), F(250), 0.4)
place(sfx, swoosh(0.35, 300, 2500, 9), F(268), 0.5); place(sfx, boom(1.4), F(300), 0.45)
place(sfx, jangle(2), F(362), 0.8); place(sfx, swoosh(0.3, 400, 2500, 13), F(422), 0.45)
place(sfx, boom(1.0), F(452), 0.5); place(sfx, pop(False), F(478), 0.6); place(sfx, jangle(4), F(482), 0.6)
for k, s in enumerate(np.arange(F(525), F(600), 0.36)): place(sfx, tap(k), s, 0.9)
place(sfx, swoosh(0.3, 800, 4000, 17), F(609), 0.5)
place(sfx, boom(1.6), F(696), 0.6); place(sfx, flash_whoosh(), F(713), 0.6)
place(sfx, grind(1.1), F(716), 0.8)
place(sfx, swoosh(0.3, 300, 2500, 21), F(748), 0.45); place(sfx, thud(), F(838), 1.0); place(sfx, boom(1.2), F(838), 0.5)
place(sfx, thud(), F(876), 0.9)
place(sfx, lockalert(), F(924), 1.0); place(sfx, boom(1.6), F(919), 0.6)
place(sfx, motor(0.9), F(967), 0.6); place(sfx, click(), F(985), 1.0); place(sfx, jangle(7), F(995), 0.9)
place(sfx, swoosh(0.25, 800, 4000, 19), F(1023), 0.6)
place(sfx, click(), F(1068), 1.0); place(sfx, ding(2093), F(1074), 0.6)
place(sfx, clunk(), F(1092), 0.8); place(sfx, jangle(), F(1094), 0.7)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(W + "/music.wav", music.astype(np.float32), SR)
sf.write(W + "/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
