import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
# sneaky candy-shop swing: plucked bass, pizzicato, toy clarinet, finger clicks (original tune, C minor)
def pizz(f, d=0.35): x = t(d); return (np.sin(2*np.pi*f*x) + .5*np.sin(4*np.pi*f*x)*np.exp(-x*14) + .25*np.sin(6*np.pi*f*x)*np.exp(-x*26)) * env(len(x), .002, .05) * np.exp(-x*10) * .7
def bass(f, d=0.34): x = t(d); return lpf(np.tanh(1.8*np.sin(2*np.pi*f*x) + .5*np.sin(4*np.pi*f*x)), 900) * env(len(x), .005, .08) * np.exp(-x*3) * .85
def clar(f, d): x = t(d); v = 1 + .005*np.sin(2*np.pi*5.5*x)*np.minimum(1, x*5); ph = 2*np.pi*np.cumsum(f*v)/SR; return lpf(np.sin(ph) + .33*np.sin(3*ph) + .14*np.sin(5*ph), 2600) * env(len(x), .02, .06) * .24
def snap(s=1): return bp(noise(.05, s), 1800, 5200) * expd(int(.05*SR), 80) * .8
def brush(s=1): return hpf(noise(.08, s), 4500) * env(int(.08*SR), .01, .05) * .2
def kickd(): x = t(.18); return np.sin(2*np.pi*np.cumsum(50 + 100*np.exp(-x*40))/SR) * expd(len(x), 15)
def pad(fs, d): x = t(d); return lpf(sum(np.sin(2*np.pi*f*x) + .5*np.sin(2*np.pi*f*1.006*x) for f in fs), 900) * env(len(x), .1, .25) * .18
def bell(f, d=1.2): x = t(d); return sum(np.sin(2*np.pi*f*k*x)*a for k, a in ((1, 1), (2.01, .4), (3.02, .18))) * expd(len(x), 3) * .3
b = 60/132; C = 65.4
ROOT = [1, 1, 1.335, 1.498]; CH = [(262, 311, 392), (262, 311, 392), (262, 349, 415), (247, 294, 392)]
LEAD = [(0, 523, .4), (.66, 622, .3), (1, 784, .6), (2, 740, .3), (2.66, 784, .3), (3, 622, .6)], [(0, 698, .4), (.66, 622, .3), (1, 587, .6), (2, 523, .3), (2.66, 494, .3), (3, 523, .8)]
def tune(a, z, v=1.0, lead=True, dr=True, up=1.0):
    n = 0
    for s in np.arange(F(a), F(z) - .04, b):
        k = (n // 4) % 4; r = C * ROOT[k] * up; place(music, bass(r*2 if n % 2 == 0 else r*3), s, .85*v); place(music, bass(r*2, .2), s + b*.66, .4*v)
        for j, f in enumerate(CH[k]): place(music, pizz(f*up*(2 if j == 0 else 1)), s + b*.66, .26*v); place(music, pizz(f*up), s + (b if n % 2 else 0), .2*v)
        if dr: place(music, kickd(), s, .7*v if n % 2 == 0 else .0); place(music, snap(n), s, .7*v if n % 2 else 0); place(music, brush(n), s + b*.66, .9*v)
        n += 1
    if lead:
        for bar in range(int((F(z) - F(a))/(4*b)) + 1):
            for q_, f, d in LEAD[bar % 2]:
                at = F(a) + (bar*4 + q_)*b
                if at < F(z) - .15: place(music, clar(f*up, d*b*1.1), at, .8*v)
def sneak(a, z, v=1.0):
    place(music, pad((131, 156, 196, 233), F(z) - F(a)), F(a), 1.5*v)
    for i, s in enumerate(np.arange(F(a), F(z) - .05, b)): place(music, pizz([262, 311, 294, 247][i % 4]), s, .8*v); place(music, bass([130.8, 123.5][i % 2], .2), s, .5*v); place(music, snap(i), s + b/2, .4*v)
tune(0, 44, 1.15, False, True, 1.122); tune(45, 100, 1.1, False); tune(101, 228, .95); tune(229, 300, 1.1, False, True, 1.122); tune(301, 354, .9, True, False); tune(355, 402, .95, False); sneak(404, 514, 1.2); sneak(541, 566, .9); tune(566, 644, 1.2, True, True, 1.122); sneak(646, 694, 1.2); tune(737, 800, .95, True, True); tune(801, 884, 1.0); tune(886, 903, 1.15, False, True, 1.122)
music = reverb(music, .12, .8)[:N]; music[-int(.03*SR):] *= np.linspace(1, 0, int(.03*SR))
# ---- sfx
def slide(d, f0, f1, g=.35): x = t(d); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(x/d))/SR) * env(len(x), .01, .06) * g
def squeal(d=.5, p=1.0): x = t(d); f = p*(760 + 300*np.exp(-((x-.12)/.1)**2) - 160*x/d + 34*np.sin(2*np.pi*9*x)); ph = 2*np.pi*np.cumsum(f)/SR; return lpf(np.sin(ph) + .5*np.sin(2*ph) + .35*np.sin(3*ph), 3600) * env(len(x), .02, .1) * .26
def coin(p=1.0): o = np.zeros(int(.6*SR)); [place(o, np.sin(2*np.pi*f*p*t(.5)) * expd(int(.5*SR), 9) * a, dt) for f, a, dt in ((2093, .4, 0), (3136, .35, .05), (4699, .15, .05))]; return o
def boing(p=1.0): x = t(.3); return np.sin(2*np.pi*np.cumsum(p*(240 + 180*np.sin(2*np.pi*9*x)*np.exp(-x*7) + 380*x))/SR) * expd(len(x), 8) * .5
def blip(f, d=.1): x = t(d); return (np.sin(2*np.pi*f*x) + .3*np.sin(6*np.pi*f*x)) * expd(len(x), 16) * .5
def jingle(fs, st=.07): o = np.zeros(int((len(fs)*st + .5)*SR)); [place(o, blip(f, .18), i*st, .8) for i, f in enumerate(fs)]; return o
def squeak(p=1.0): x = t(.16); return np.sin(2*np.pi*np.cumsum(p*(900 + 900*np.sin(np.pi*x/.16)))/SR) * env(len(x), .01, .04) * .35
def stampx(): o = np.zeros(int(.6*SR)); place(o, thud(), 0, 1.2); place(o, click(), 0, 1.6); return o
def sob(p=1.0): o = np.zeros(int(.9*SR)); [place(o, squeal(.22, p*k), i*.26, .9) for i, k in enumerate((.9, .8, .7))]; return o
def bark(): x = t(.16); f = 420*np.exp(-x*7) + 190; return lpf(np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR)) + noise(.16, 4)*.4, 2200) * env(len(x), .005, .07) * .6
def register(): o = np.zeros(int(1.6*SR)); place(o, click(), 0, 2); place(o, ding(2093), .05, 1.0); place(o, ding(2637), .12, .8); place(o, coin(), .1, .8); place(o, thud(), .12, .8); return o
P(boom(.5), 0, .8); P(squeal(.7), 0, 1.5); P(coin(), 0, 1.4); P(squeal(.5, 1.4), 5, .9); P(swoosh(.4, 400, 4200, 7), 8, 1.0); P(squeal(.5, 1.2), 16, 1.0); P(coin(1.1), 18, .8); P(squeal(.5, .9), 30, 1.1); P(swoosh(.4, 400, 3800, 8), 24, 1.0); [P(coin(1 + i*.06), 6 + i*7, .4) for i in range(5)]
P(creak(.5), 47, .9); P(swoosh(.4, 250, 3000, 9), 49, 1.2); P(ding(1568), 55, .5); P(pop(True), 57, .9); P(squeal(.35, 1.3), 60, .9); P(squeal(.9, 1.0), 82, 1.5); P(squeal(.8, 1.35), 85, .9); P(thud(), 83, .6)
P(coin(), 101, .9); P(boing(.8), 106, .6); P(flash_whoosh(), 121, .5); P(bark(), 124, 1.3); P(bark(), 130, 1.1); P(blip(1200, .2), 126, .8); P(drip(), 138, .8); P(slide(.5, 900, 300, .3), 140, .7); P(stampx(), 153, 1.4); P(squeal(.35, 1.3), 157, .9); P(bark(), 162, .9)
P(swoosh(.3, 500, 3000, 11), 170, .9); P(lpf(noise(.3, 5), 900)*expd(int(.3*SR), 9), 174, 1.2); P(squeak(), 193, .8); P(squeak(1.2), 199, .8); P(pop(True), 203, 1.0); P(boing(1.2), 213, .6)
P(ding(1568), 230, .7); P(pop(True), 233, .9); P(swoosh(.3, 500, 2500, 12), 246, .7); P(slide(.5, 260, 700, .4), 261, 1.0); P(slide(.5, 300, 820, .4), 276, 1.0); P(creak(1.0), 262, 1.0); P(squeal(.5, 1.2), 265, .9); P(slide(.4, 400, 1300, .45), 289, 1.1); P(squeal(.3, 1.5), 291, .8)
P(thud(), 301, .8); P(sob(), 302, 1.3); P(boing(.9), 328, .7); P(sob(1.25), 331, 1.0); P(swoosh(.3, 400, 2600, 14), 327, .9); [P(coin(1 + i*.1), 334 + i*4, .6) for i in range(3)]; P(pop(True), 337, .8)
P(sob(1.1), 356, .8); [P(tap(i), 360 + i*5, 1.0) for i in range(4)]
for i, f in enumerate((784, 988, 880, 1175)): P(slide(.16, f, f*1.04, .4), 376 + i*6.5, 1.0)
P(bell(2093), 404, .9); P(bell(2637), 409, .7); P(pop(True), 411, .8); P(slide(.35, 900, 420, .35), 421, .9); P(heartbeat(), 428, 1.3); P(heartbeat(), 436, 1.3)
P(click(), 439, 1.8); P(heartbeat(), 448, 1.4); P(heartbeat(), 458, 1.4); P(pop(False), 468, .9); P(hpf(noise(.4, 3), 2500)*env(int(.4*SR), .1, .2)*.3, 470, 1.2)
P(boom(.8), 487, .9); P(stampx(), 492, 1.1); P(stampx(), 503, 1.1); [P(squeak(.7 + i*.1), 496 + i*5, .5) for i in range(4)]
P(stampx(), 517, 2.0); P(boom(.6), 517, 1.0); P(squeal(.6, 1.2), 520, 1.1); P(slide(.7, 1200, 300, .3), 522, .8)
[P(click(), 545 + i*3, 1.2) for i in range(6)]; P(creak(.5), 546, .7); P(register(), 566, 1.9); [P(pop(i % 2 == 0), 568 + i*4, .7) for i in range(4)]
[P(pop(i % 2 == 0), 594 + i*2.2, .55) for i in range(13)]; P(swoosh(.6, 300, 4000, 16), 594, 1.1); P(squeal(.4, 1.3), 622, .9); P(squeal(.45, 1.05), 623, .9); P(squeal(.45, .85), 624, .9); P(jingle((784, 988, 1175, 1568)), 621, .9)
[P(squeak(.6), 648 + i*2, .45) for i in range(6)]; P(slide(.4, 800, 300, .35), 650, .8); P(boom(.7), 669, .9); P(heartbeat(), 680, 1.5); P(heartbeat(), 690, 1.5); P(heartbeat(), 699, 1.2)
P(pop(True), 706, 1.1); [P(squeak(1.0 + .1*i), 707 + i*3, .8) for i in range(5)]; P(boing(1.1), 712, .8); P(fail := jingle((392, 370, 349, 330), .12), 718, 1.0)
P(swoosh(.3, 500, 3000, 18), 733, .9); P(slide(.5, 400, 1200, .35), 755, .9); P(bell(1568), 764, 1.0); P(stampx(), 766, 1.4); P(jingle((1319, 1568, 2093)), 768, .9)
def siren(): x = t(.7); return lpf(np.sin(2*np.pi*np.cumsum(700 + 260*np.sin(2*np.pi*2.6*x))/SR), 2600) * env(len(x), .02, .15) * .3
P(siren(), 801, 1.0); P(pop(True), 805, .9); P(click(), 822, 1.9); P(ding(2093), 829, .7); [P(squeak(1.1), 812 + i*9, .4) for i in range(4)]
P(flash_whoosh(), 849, .4); P(pop(True), 854, .9); P(coin(), 856, .8); P(heartbeat(), 868, 1.0); P(coin(1.1), 886, .8); P(squeal(.5, 1.0), 887, 1.3); P(squeal(.4, 1.3), 891, .9); P(swoosh(.4, 400, 4200, 19), 888, 1.0)
music /= np.abs(music).max() + 1e-9; sfx = np.tanh(sfx / 2.2); sfx /= np.abs(sfx).max() + 1e-9  # never clip on write
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
