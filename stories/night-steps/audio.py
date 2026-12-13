# usage: python3 audio.py <work_dir>   (needs phrases.json there) -> music.wav, sfx.wav
import sys, os, json, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1]
PH = json.load(open(f"{W}/phrases.json"))
D = PH["duration"]; N = int(D * SR)
# cues are authored on the v1 voice timeline (frames); map them to the current voice through matching phrases
P1 = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "phrases_v1.json")))
GROUPS = [([0], [0]), ([1], [1]), ([2], [2]), ([3, 4], [3]), ([5], [4]), ([6], [5]), ([7, 8], [6]), ([9], [7]), ([10], [8]), ([11], [9]), ([12], [10]), ([13], [11]), ([14], [12]), ([15], [13]), ([16], [14]), ([17], [15]), ([18], [16]), ([19], [17]), ([20], [18]), ([21], [19, 20]), ([22], [21])]
ANCH = [(0.0, 0.0)]
for o, n in GROUPS:
    ANCH.append((P1["phrases"][o[0]]["start"], PH["phrases"][n[0]]["start"])); ANCH.append((P1["phrases"][o[-1]]["end"], PH["phrases"][n[-1]]["end"]))
ANCH.append((P1["duration"], D))
def F(f):
    s = f / 30
    for (o0, n0), (o1, n1) in zip(ANCH, ANCH[1:]):
        if s <= o1: return n0 + (n1 - n0) * (s - o0) / max(1e-6, o1 - o0)
    return D
music = np.zeros(N); sfx = np.zeros(N)
OFF, MORNING, KEY, SUB = F(1040), F(1056), F(1162), F(1218)
def saw(f, d):
    x = t(d); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, 8))
def note(f, d, a=0.02, r=0.3): return saw(f, d) * env(int(d * SR), a, r)
# ---------------- music ----------------
# A-minor pad swelling until the camera switches off
pad = np.zeros(int(OFF * SR))
for f0 in [55.0, 110.0, 130.81, 164.81]:
    for det in [0.996, 1.004]: pad += saw(f0 * det, OFF)
pad = lpf(pad, 650) * np.linspace(0.25, 0.75, len(pad)) * env(len(pad), 1.2, 0.05)
music[:len(pad)] += pad * 0.10
# soft clock ticks during the hook/map, then pulse bass from the hallway
for i, s in enumerate(np.arange(0.3, F(530), 0.5)): place(music, tick() * (1 if i % 2 else 0.6), s, 0.7)
bt = 60 / 104 / 2; seq = [55.0, 55.0, 65.41, 55.0, 49.0, 55.0, 65.41, 73.42]
for i, s in enumerate(np.arange(F(530), OFF, bt)):
    place(music, lpf(note(seq[i % 8], bt * 0.9, 0.005, 0.08), 480) * 0.5, s, 0.95 if s > F(820) else 0.6)
for s in np.arange(F(884), OFF - 0.2, 0.75):
    place(music, heartbeat(), s, 1.3); place(music, heartbeat(), s + 0.22, 0.9)
# after the camera switches off: silence, then a fragile music box in the morning
mb = [659.25, 523.25, 587.33, 493.88, 523.25, 440.0, 493.88, 415.3]
for i, s in enumerate(np.arange(MORNING + 0.3, KEY - 0.1, 0.4)): place(music, ding(mb[i % 8]) * 0.5, s, 0.7)
dr = lpf(saw(41.2, D - KEY), 170) * env(int((D - KEY) * SR), 0.05, 0.4)
place(music, dr, KEY, 0.45)
pl = [220.0, 261.63, 329.63, 261.63, 246.94, 293.66, 349.23, 293.66]
for i, s in enumerate(np.arange(SUB, D - 0.3, 0.25)):
    x = t(0.3); p = np.sin(2 * np.pi * pl[i % 8] * x) * expd(len(x), 12) + np.sin(2 * np.pi * pl[i % 8] * 2 * x) * expd(len(x), 18) * 0.3
    place(music, p, s, 0.5)
music = reverb(music, 0.18, 1.4)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
# ---------------- sfx ----------------
place(sfx, buzz(0.7), F(4), 0.8); place(sfx, buzz(0.6), F(100), 0.8)
place(sfx, chime(), F(106), 0.6)
for i, s in enumerate(np.arange(F(140), F(160), 0.05)): place(sfx, tap(i), s, 0.35)
place(sfx, swoosh(0.5, 500, 3000), F(312), 0.5)
place(sfx, pop(True), F(403), 0.8); place(sfx, swoosh(0.4, 3000, 600, 7), F(445), 0.45)
for i in range(7): place(sfx, pop(i % 2 == 0), F(486 + i * 3), 0.45)
place(sfx, boom(1.4), F(534), 0.55)
place(sfx, lpf(noise(0.5, 33), 1800) * env(int(0.5 * SR), 0.05, 0.3) * 0.4, F(684), 1.0)  # kid pulled in
place(sfx, flash_whoosh(), F(718), 0.7)
place(sfx, ding(1760), F(790), 0.5); place(sfx, click(), F(788), 0.8)
place(sfx, static(OFF - F(820), 61), F(820), 0.5)
place(sfx, lpf(noise(0.6, 31), 2500) * env(int(0.6 * SR), 0.05, 0.3) * 0.35, F(857), 1.0); place(sfx, thud(), F(857), 0.5)
place(sfx, boom(1.0), F(884), 0.4)
for i, s in enumerate(np.arange(F(930), F(972), 0.42)): place(sfx, lpf(thud(), 900), s, 0.35)
place(sfx, boom(1.6), F(997), 0.8)
place(sfx, click(), OFF - 0.03, 1.2); place(sfx, static(0.2, 77), OFF - 0.2, 1.5)
place(sfx, flash_whoosh(), F(1052), 0.6)
place(sfx, lpf(noise(0.8, 35), 3000) * env(int(0.8 * SR), 0.1, 0.4) * 0.35, F(1095), 1.0)  # pocket rustle
place(sfx, boom(), KEY, 1.0); place(sfx, boom(1.4), F(1187), 0.7)
place(sfx, pop(True), F(1222), 0.6)
place(sfx, click(), F(1258), 1.0); place(sfx, pop(True), F(1268), 0.5); place(sfx, ding(2093), F(1264), 0.6)
sfx += lpf(noise(D, 41), 400) * 0.03
sf.write(f"{W}/music.wav", music.astype(np.float32), SR)
sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR)
print("ok", D)
