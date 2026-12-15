import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1]
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
def pluck(f, d=0.5, k=7): x = t(d); return (np.sin(2*np.pi*f*x) + 0.4*np.sin(4*np.pi*f*x) + 0.15*np.sin(6.02*np.pi*f*x)) * expd(len(x), k)
def pad(f, d): x = t(d); s = sum(np.sin(2*np.pi*f*k*x + k) / k**1.6 for k in (1, 1.005, 2, 3.01)); return lpf(s, 900) * env(len(x), 0.25, 0.4) * 0.3
def kickd(): x = t(0.22); return np.sin(2*np.pi*np.cumsum(110*np.exp(-x*28)+44)/SR) * expd(len(x), 14)
def knockw(): x = t(0.2); return (np.sin(2*np.pi*185*x)*expd(len(x), 30) + bp(noise(0.2, 6), 300, 2500)*expd(len(x), 60)*0.7)
def beep(f=1250, d=0.16): x = t(d); return np.sign(np.sin(2*np.pi*f*x)) * 0.25 * env(len(x), 0.004, 0.02)
def paper(seed=3, d=0.28): x = t(d); return bp(noise(d, seed), 2500, 9000) * (0.4 + 0.6*np.abs(np.sin(2*np.pi*13*x))) * env(len(x), 0.01, 0.1) * 0.6
def sting(): 
    o = np.zeros(int(1.3*SR))
    for q in (311.1, 329.6, 466.2, 622.3): place(o, lpf(sum(np.sin(2*np.pi*q*k*t(1.2))/k for k in range(1, 6)), 2600) * expd(int(1.2*SR), 3.2), 0, 0.28)
    return reverb(o, 0.3, 1.4)
def siren(d): x = t(d); f = 700 + 260*np.sin(2*np.pi*1.6*x); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(x), 0.08, 0.35) * 0.3
def whistle(): 
    o = np.zeros(int(1.2*SR))
    for i, q in enumerate((1175, 1319, 1480, 1319)): x = t(0.24); place(o, np.sin(2*np.pi*q*x + 2*np.sin(2*np.pi*6*x)) * env(len(x), 0.02, 0.06), i*0.26, 0.22)
    return o
# ---- sneaky music-box groove, D minor, ticking clock; drops out for the two reveals ----
bt = 0.25; bass = [73.42, 0, 0, 73.42, 0, 0, 69.3, 0, 58.27, 0, 0, 58.27, 0, 55.0, 0, 0]
mel = [587.3, 0, 698.5, 0, 880, 0, 830.6, 0, 698.5, 0, 587.3, 0, 554.4, 0, 0, 0]
def groove(a, b, v=1.0, lead=True, drum=False):
    for i, s in enumerate(np.arange(F(a), F(b) - 0.05, bt)):
        j = i % 16
        if bass[j]: place(music, pluck(bass[j]*2, 0.5, 6), s, 0.85*v)
        if lead and mel[j]: place(music, pluck(mel[j], 0.5, 7), s, 0.3*v)
        place(music, tick(), s, 0.5 if j % 2 else 0.9)
        if drum and j % 4 == 0: place(music, kickd(), s, 0.9)
    for s in np.arange(F(a), F(b), 2.0): 
        for q in (146.8, 174.6, 220): place(music, pad(q, min(2.2, F(b) - s + 0.2)), s, 0.28*v)
groove(0, 205); groove(267, 449, 0.95); groove(493, 530, 0.8, False)
groove(530, 682, 1.1, True, True); groove(682, 834, 0.9); groove(998, int(D*30), 1.0, True, True)
for a, b in ((205, 267), (449, 493), (834, 955)):
    for s in np.arange(F(a), F(b), 0.5): place(music, heartbeat(), s, 0.9); place(music, heartbeat(), s + 0.16, 0.55)
    for q in (73.4, 77.8, 110): place(music, pad(q*2, F(b - a)), F(a), 0.45)
for q in (73.4, 103.8, 155.6): place(music, pad(q*2, 1.5), F(955), 0.7)
music = reverb(music, 0.18, 1.5); music[-int(0.1*SR):] *= np.linspace(1, 0, int(0.1*SR))
# ---- sfx ----
place(sfx, sting(), 0.0, 0.9); place(sfx, boom(1.2), 0.0, 0.5); place(sfx, ding(1046), 0.05, 0.35)
for i in range(5): place(sfx, tap(i + 2), F(6 + i*8), 0.6)
place(sfx, swoosh(0.3, 400, 4000, 8), F(36), 0.6); place(sfx, swoosh(0.35, 500, 5000, 31), F(9), 0.9); place(sfx, thud(), F(15), 0.5); place(sfx, ding(1760), F(104), 0.5); place(sfx, paper(3), F(121), 0.9); place(sfx, paper(4), F(147), 1.0)
for k in (210, 218): place(sfx, knockw(), F(k), 1.0)
for k in (234, 242, 250): place(sfx, knockw(), F(k), 1.2); place(sfx, boom(0.5), F(k), 0.35)
place(sfx, swoosh(0.3, 300, 3000, 9), F(270), 0.7); place(sfx, pop(False), F(280), 0.6); place(sfx, pop(True), F(312), 0.4)
place(sfx, whistle(), F(373), 0.8); place(sfx, paper(6), F(375), 0.8); place(sfx, paper(7), F(448), 1.0)
place(sfx, sting(), F(508), 0.8); place(sfx, swoosh(0.2, 500, 5000, 10), F(504), 0.7)
for k in (534, 541, 548): place(sfx, beep(1400, 0.09), F(k), 0.5)
place(sfx, siren(3.2), F(560), 0.7); place(sfx, thud(), F(570), 0.6)
place(sfx, creak(0.6), F(606), 0.5); place(sfx, boom(1.2), F(625), 0.9); place(sfx, crumble(0.8), F(626), 0.8)
for i in range(4): place(sfx, tap(i + 11), F(640 + i*10), 0.7)
place(sfx, pop(True), F(684), 0.4); place(sfx, ding(2093), F(736), 0.4)
for k in (752, 760, 768): place(sfx, tap(k), F(k), 0.8)
place(sfx, swoosh(0.45, 300, 3500, 12), F(785), 0.8)
for i in range(6): place(sfx, paper(20 + i, 0.12), F(792 + i*6), 0.5)
place(sfx, thud(), F(848), 0.6); place(sfx, sting(), F(865), 0.6); place(sfx, ding(1760), F(869), 0.5); place(sfx, beep(220, 0.25), F(877), 0.7)
for k in (906, 921, 936): place(sfx, beep(), F(k), 1.1)
place(sfx, paper(9), F(914), 0.8); place(sfx, paper(5), F(954), 1.0); place(sfx, sting(), F(955), 1.0); place(sfx, boom(1.5), F(955), 0.8)
place(sfx, pop(True), F(1000), 0.6); place(sfx, click(), F(1034), 1.0); place(sfx, ding(2093), F(1041), 0.5); place(sfx, swoosh(0.4, 400, 5000, 15), D - 0.5, 0.6)
sfx += lpf(noise(D, 41), 500) * 0.015
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
