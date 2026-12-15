import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def tri(f, d): x = t(d); return 2 * np.abs(2 * (x * f - np.floor(x * f + 0.5))) - 1
def pad(f0, d, g=0.2): return lpf(tri(f0, d) + 0.5 * tri(f0 * 1.5, d), 900) * env(int(d * SR), 0.4, 0.6) * g
def pluck(f, d=0.3, k=10): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)) * expd(len(x), k)
def whoosh_water(d=1.2, seed=3): return lpf(noise(d, seed), 700) * env(int(d * SR), 0.3, 0.6) * 0.8
def bubbles(d, seed=5):
    o = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(int(d * 9)):
        f0 = 500 + r.random() * 900; dd = 0.06; x = t(dd); b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.5 * x / dd)) / SR) * expd(len(x), 50)
        place(o, b * 0.35, r.random() * (d - 0.1))
    return o
def sonar(): return ding(880) * 0.6
# ---- music: low drone under the dark parts, tense pulse, hopeful swell at the rescue ----
dark_end = F(778)
place(music, lpf(tri(55, dark_end), 200) * env(int(dark_end * SR), 0.05, 0.5) * 0.55, 0.0)
for i, s in enumerate(np.arange(0.0, F(701), 2.4)): place(music, pad([110, 98, 103.8, 92.5][i % 4], 2.4, 0.18), s)
for s in np.arange(F(132), F(264), 0.5): place(music, heartbeat(), s, 0.8)
for s in np.arange(F(470), F(608), 1.0): place(music, pluck(220, 0.5, 6) * 0.5, s, 0.5); place(music, tick(), s + 0.5, 0.4)
for s in np.arange(F(637), F(778), 0.375): place(music, heartbeat(), s, 1.0)
# rescue + ending: warm major progression
prog = [[261.63, 329.63, 392.0], [349.23, 440.0, 523.25], [392.0, 493.88, 587.33], [261.63, 329.63, 392.0]]
for i, s in enumerate(np.arange(F(778), D - 0.3, 0.25)):
    ch = prog[(i // 8) % 4]; place(music, pluck(ch[i % 3] * (2 if i % 4 == 3 else 1), 0.3, 10), s, 0.45)
    if i % 4 == 0: place(music, pad(ch[0] / 2, 1.0, 0.25), s)
music = reverb(music, 0.2, 1.6)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---- sfx ----
place(sfx, boom(), 0.0, 0.7); place(sfx, bubbles(2.6, 1), 0.0, 0.7); place(sfx, sonar(), 0.05, 0.5)
place(sfx, thud(), F(104), 1.0); place(sfx, flash_whoosh(), F(102), 0.6); place(sfx, bubbles(1.0, 2), F(104), 0.9)
place(sfx, lpf(noise(F(264) - F(132), 11), 500) * 0.35, F(132), 1.0)  # storm rumble
place(sfx, boom(), F(161), 0.5)  # thunder
place(sfx, whoosh_water(1.6, 4), F(214), 1.0); place(sfx, crumble(1.2, 6) * 0.6, F(230), 0.8); place(sfx, boom(), F(236), 0.6)
place(sfx, bubbles(2.8, 3), F(264), 0.8); place(sfx, creak(1.4), F(290), 0.6); place(sfx, thud(), F(335), 0.9)
place(sfx, whoosh_water(1.0, 7), F(358), 0.9); place(sfx, swoosh(0.4, 400, 3000, 9), F(351), 0.6)
for s in [F(420), F(445), F(500), F(560)]: place(sfx, drip(), s, 0.7)
place(sfx, ding(1318.5) * 0.5, F(450), 0.5)
place(sfx, swoosh(0.5, 200, 2000, 21), F(612), 0.7); place(sfx, chime(1046.5, 1318.5), F(612), 0.4)
place(sfx, bubbles(2.0, 8), F(637), 0.8)
place(sfx, thud(), F(744), 1.0); place(sfx, flash_whoosh(), F(742), 0.6); place(sfx, bubbles(1.0, 9), F(744), 0.9)
place(sfx, boom(), F(778), 0.5); place(sfx, chime(1318.5, 1568), F(780), 0.6)
place(sfx, buzz(0.5) * 0.5, F(818), 0.5); place(sfx, pop(True), F(860), 0.5)
place(sfx, swoosh(0.45, 300, 5000, 13), F(953), 0.7); place(sfx, pop(True), F(985), 0.5)
place(sfx, bubbles(1.5, 12), F(1040), 0.5)
place(sfx, click(), F(1086), 1.0); place(sfx, ding(2093), F(1092), 0.5); place(sfx, pop(True), F(1096), 0.5)
sfx += lpf(noise(D, 41), 300) * 0.02
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
