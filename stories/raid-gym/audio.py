import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, "/home/claude/my-shorts/engine/audio")
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR)
F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def pluck(f, d=0.28, k=10): x = t(d); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)) * expd(len(x), k)
def pad(f, d): x = t(d); s = sum(np.sin(2 * np.pi * f * k * x + k) / k ** 1.5 for k in range(1, 5)); return lpf(s, 900) * env(len(x), 0.4, 0.6)
def stab(): x = t(0.9); s = sum(np.sin(2 * np.pi * f * x) for f in [103.83, 123.47, 155.56, 207.65]); return lpf(s, 1600) * expd(len(x), 4) * 0.5
def blip(f0, d=0.12): x = t(d); return np.sign(np.sin(2 * np.pi * f0 * x)) * expd(len(x), 22) * 0.25
def heartbeat2(): n = int(0.16 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * 55 * x) * np.exp(-x * 25)
def vib(d=0.6, seed=3): x = t(d); return lpf(noise(d, seed), 260) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 14 * x))) * env(len(x), 0.01, 0.05) * 1.6
# ---- creepy chiptune arpeggio in G# minor (game feel) over a dark pad, 112 bpm ----
bt = 60 / 112 / 2
arp = [415.3, 493.88, 622.25, 493.88, 415.3, 493.88, 587.33, 493.88]
bass = [103.83, 0, 0, 103.83, 98.0, 0, 0, 98.0]
def groove(a, b, g=1.0, arpOn=True):
    for i, s in enumerate(np.arange(a, b, bt)):
        if arpOn: place(music, blip(arp[i % 8], 0.1), s, 0.45 * g)
        bb = bass[i % 8]
        if bb: place(music, pluck(bb, 0.35, 7), s, 0.9 * g)
        if i % 4 == 2: place(music, tick(), s, 0.5 * g)
groove(0.0, F(740))
place(music, pad(51.9, F(740)), 0.0, 0.3)
for k in range(4): place(music, heartbeat2(), F(752) + k * 0.5, 0.9); place(music, heartbeat2(), F(752) + k * 0.5 + 0.16, 0.6)
place(music, pad(51.9, F(978 - 740)), F(740), 0.45)
groove(F(980), D - 0.3, g=0.85)
music = reverb(music, 0.18, 1.3)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
place(sfx, stab(), 0.0, 1.0); place(sfx, chime(830.6, 622.25), 0.0, 0.6); place(sfx, swoosh(0.3, 300, 3000, 7), 0.0, 0.4)
for i in range(6): place(sfx, blip(880 + i * 110, 0.08), F(6 + i * 5), 0.5)
place(sfx, flash_whoosh(), F(70), 0.4); place(sfx, ding(1318.5), F(78), 0.4); place(sfx, pop(True), F(96), 0.5)
place(sfx, swoosh(0.4, 500, 3000, 11), F(132), 0.5)
for i in range(4): place(sfx, vib(0.5, 20 + i), F(208 + i * 11), 0.8)
for i in range(4): place(sfx, tap(i + 30) * 1.3, F(252 + i * 8), 0.4)   # slow footsteps
place(sfx, creak(1.0), F(278), 0.6); place(sfx, stab(), F(284), 0.8); place(sfx, boom() * 0.5, F(284), 0.6)
for i in range(3): place(sfx, vib(0.3, 40 + i), F(296 + i * 9), 0.45)
place(sfx, pop(False), F(366), 0.5)
place(sfx, swoosh(0.4, 400, 4000, 15), F(420), 0.5); place(sfx, chime(1046.5, 1318.5), F(424), 0.5)
place(sfx, pop(True), F(485), 0.6); place(sfx, ding(1568), F(492), 0.35)
for i in range(12): place(sfx, click(), F(546 + i * 2), 0.35)   # typing name
place(sfx, stab(), F(546), 0.5)
place(sfx, pop(True), F(599), 0.5); place(sfx, pop(False), F(615), 0.6)
place(sfx, swoosh(0.5, 200, 1500, 19), F(640), 0.5); place(sfx, boom() * 0.4, F(660), 0.5)
place(sfx, click(), F(706), 1.0)
place(sfx, click(), F(748), 1.0); place(sfx, flash_whoosh(), F(748), 0.6); place(sfx, stab(), F(750), 1.0); place(sfx, boom() * 0.7, F(750), 0.8)
place(sfx, swoosh(0.4, 300, 2000, 23), F(806), 0.4)
place(sfx, pop(False), F(857), 0.6); place(sfx, ding(1046.5), F(862), 0.3)
place(sfx, static(0.5), F(900), 0.8); place(sfx, buzz(0.5) * 0.4, F(900), 0.4)
place(sfx, stab(), F(936), 1.0); place(sfx, boom() * 0.8, F(936), 0.9)
place(sfx, click(), F(1022), 1.0); place(sfx, pop(True), F(1032), 0.5); place(sfx, ding(2093), F(1028), 0.5)
sfx += lpf(noise(D, 41), 500) * 0.012
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
