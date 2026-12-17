import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
# cheeky highland jig: fiddle, drone, stomp and bodhran (original tune, D mixolydian)
def saw(f, d, v=.006): x = t(d); ph = np.cumsum(f*(1 + v*np.sin(2*np.pi*5.8*x)*np.minimum(1, x*6)))/SR; return sum(np.sin(2*np.pi*k*ph)/k*(1 if k % 2 else .8) for k in range(1, 8))
def fid(f, d): s = saw(f, d); return bp(s, 300, 4200) * env(len(s), .012, .05) * .34
def drone(f, d): s = saw(f, d, .002) + .7*saw(f*1.498, d, .002); return lpf(s, 750) * env(len(s), .15, .25) * .13
def pluck(f, d=.3): x = t(d); return (np.sin(2*np.pi*f*x) + .5*np.sin(4*np.pi*f*x)*np.exp(-x*12) + .3*np.sin(6*np.pi*f*x)*np.exp(-x*22)) * env(len(x), .002, .05)*np.exp(-x*9)*.6
def bod(s=1, p=1.0): x = t(.2); return np.sin(2*np.pi*np.cumsum(p*(78 + 70*np.exp(-x*45)))/SR)*expd(len(x), 17) + bp(noise(.2, s), 300, 1500)*expd(len(x), 60)*.5
def shake(s=1): return hpf(noise(.06, s), 5000)*env(int(.06*SR), .005, .04)*.18
def bass(f, d=.3): x = t(d); return lpf(np.tanh(1.7*np.sin(2*np.pi*f*x) + .4*np.sin(4*np.pi*f*x)), 800)*env(len(x), .005, .08)*np.exp(-x*4)*.8
def pad(fs, d): x = t(d); return lpf(sum(np.sin(2*np.pi*f*x) + .5*np.sin(2*np.pi*f*1.007*x) for f in fs), 900)*env(len(x), .08, .3)*.2
e8 = 60/132/3*1.0; BAR = e8*6; d4, e4, fs, g4, a4, b4, c5, d5, e5, f5, g5 = 293.7, 329.6, 370, 392, 440, 493.9, 523.3, 587.3, 659.3, 740, 784
TUNE = [[(0, d5, 2), (2, a4, 1), (3, fs, 1), (4, a4, 1), (5, d5, 1)], [(0, e5, 1), (1, f5, 1), (2, e5, 1), (3, d5, 1), (4, b4, 1), (5, a4, 1)], [(0, c5, 2), (2, g4, 1), (3, e4, 1), (4, g4, 1), (5, c5, 1)], [(0, b4, 1), (1, c5, 1), (2, b4, 1), (3, a4, 3)]]
RT = [73.4, 73.4, 65.4, 55]
def jig(a, z, v=1.0, lead=True, up=1.0):
    n = 0
    for s in np.arange(F(a), F(z) - .05, e8):
        i = n % 6; bar = (n // 6) % 4; r = RT[bar]*2*up
        if i in (0, 3): place(music, bod(n, 1 if i == 0 else 1.25), s, .95*v); place(music, bass(r if i == 0 else r*1.5), s, .8*v)
        if i in (2, 5): place(music, pluck(r*4), s, .3*v); place(music, pluck(r*5), s, .25*v); place(music, bod(n, 1.7), s, .3*v)
        place(music, shake(n), s, .8*v); n += 1
    if lead:
        for b in range(int((F(z) - F(a))/BAR) + 1):
            for q, f, d in TUNE[b % 4]:
                at = F(a) + b*BAR + q*e8
                if at < F(z) - .1: place(music, fid(f*up, d*e8*1.05), at, .85*v)
    place(music, drone(146.8*up, F(z) - F(a)), F(a), .7*v)
def dread(a, z, v=1.0): place(music, pad((73.4, 77.8, 110, 155.6), F(z) - F(a)), F(a), 1.6*v); [place(music, bod(i, .7), s, .9*v) for i, s in enumerate(np.arange(F(a), F(z) - .05, .42))]
jig(0, 87, 1.1, False, 1.122); jig(88, 157, .85); jig(158, 196, 1.0, False, 1.06); jig(224, 308, 1.15, True, 1.122)
place(music, drone(146.8, 1.9), F(312), 1.0); [place(music, pluck(f, .4), F(316 + i*12), .7) for i, f in enumerate((d5, a4, fs, d4))]
dread(369, 424, 1.3); jig(425, 448, 1.1, True); [place(music, pluck([d4, a4, fs, g4][i % 4]*.5), s, .9) for i, s in enumerate(np.arange(F(449), F(500), .21))]
[place(music, pluck(f, .5), F(516 + i*6), .9) for i, f in enumerate((c5, b4, 466, a4))]; jig(541, 580, .95, True); [place(music, pluck([d4, e4, fs, g4, a4, b4][i % 6]), s, .8) for i, s in enumerate(np.arange(F(582), F(604), .13))]
place(music, pad((146.8, 185, 220, 293.7, 440), 1.45), F(604), 1.4); jig(645, 701, 1.15, True, 1.0); dread(702, 761, 1.5); jig(762, 836, 1.1, True, 1.122)
music = reverb(music, .13, .9)[:N]; music[-int(.03*SR):] *= np.linspace(1, 0, int(.03*SR))
# ---- sfx
def slide(d, f0, f1, g=.35): x = t(d); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(x/d))/SR)*env(len(x), .01, .06)*g
def corkpop(): x = t(.25); return np.sin(2*np.pi*np.cumsum(260 + 900*np.minimum(1, x/.06))/SR)*expd(len(x), 20)*1.1 + bp(noise(.25, 3), 500, 3000)*expd(len(x), 45)*.7
def splashx(d=1.0, s=4): x = t(d); return (bp(noise(d, s), 500, 6000)*np.exp(-x*4.5) + lpf(noise(d, s+1), 500)*np.exp(-x*7)*1.5)*env(len(x), .004, .2)*.6
def glug(p=1.0): x = t(.34); return np.sin(2*np.pi*np.cumsum(p*(130 + 240*(x/.34)**2))/SR)*env(len(x), .02, .05)*1.0
def whirl(d, s=9): x = t(d); return bp(noise(d, s), 300, 1600)*(.6 + .4*np.sin(2*np.pi*3.2*x))*env(len(x), .15, .25)*.45
def scream(p=1.0, d=.9): x = t(d); f = p*(820 + 240*np.exp(-((x-.15)/.12)**2) - 130*x/d + 40*np.sin(2*np.pi*8*x)); ph = 2*np.pi*np.cumsum(f)/SR; return lpf(np.sin(ph) + .5*np.sin(2*ph) + .35*np.sin(3*ph), 3600)*env(len(x), .03, .15)*.24
def baa(p=1.0, d=.55): x = t(d); ph = 2*np.pi*np.cumsum(p*(300 - 60*x/d))/SR; s = sum(np.sin(k*ph)/k for k in range(1, 9)); return bp(s, 500, 2600)*(.55 + .45*np.sin(2*np.pi*15*x))*env(len(x), .04, .12)*.6
def toysq(p=1.0, d=.3): x = t(d); f = p*(1300 + 1500*np.sin(np.pi*np.minimum(1, x/(d*.8)))); ph = 2*np.pi*np.cumsum(f)/SR; return (np.sin(ph) + .4*np.sin(2*ph))*env(len(x), .008, .05)*.55
def clink(p=1.0): x = t(.6); return sum(np.sin(2*np.pi*f*p*x)*a for f, a in ((1830, .5), (2970, .4), (4410, .25)))*expd(len(x), 10)*.6
def ratchet(n): o = np.zeros(int((n*.05 + .1)*SR)); [place(o, click(), i*.05, .9) for i in range(n)]; return o
def roar(d=1.0, p=1.0): x = t(d); ph = 2*np.pi*np.cumsum(p*(62 + 26*np.sin(np.pi*x/d)))/SR; s = sum(np.sin(k*ph)/k**.7 for k in range(1, 16)); return np.tanh(1.6*lpf(s + noise(d, 5)*.7, 1500))*env(len(x), .1, .3)*.5
def mumble(d, p=1.0): x = t(d); ph = 2*np.pi*np.cumsum(p*(95 + 22*np.sin(2*np.pi*2.6*x)))/SR; s = sum(np.sin(k*ph)/k for k in range(1, 12)); return bp(s, 150, 1200)*(.4 + .6*np.abs(np.sin(2*np.pi*4.2*x)))*env(len(x), .03, .1)*.5
def boing(p=1.0): x = t(.3); return np.sin(2*np.pi*np.cumsum(p*(240 + 180*np.sin(2*np.pi*9*x)*np.exp(-x*7) + 380*x))/SR)*expd(len(x), 8)*.5
def shutter(): o = np.zeros(int(.15*SR)); place(o, click(), 0, 1.2); place(o, click(), .06, .9); return o
P(corkpop(), 0, 1.8); P(splashx(1.1), 0, 1.5); P(boom(.5), 0, .6); P(clink(), 1, .6); P(baa(1.2), 7, .9); P(whirl(2.6), 14, 1.0); P(glug(.9), 46, 1.0); P(glug(1.1), 56, .9); P(scream(.9, .5), 26, .5); P(creak(.5), 62, .5); [P(drip(), 20 + i*9, .35) for i in range(4)]
P(flash_whoosh(), 86, .4); [P(drip(), 95 + i*11, .5) for i in range(2)]; P(ratchet(5), 104, .4); P(baa(.8, .35), 108, .4)
P(splashx(.4, 8), 120, .5); P(slide(.5, 1100, 350, .3), 121, .9); P(clink(), 138, 1.6); P(pop(True), 143, .9); [P(glug(1.6), 124 + i*8, .25) for i in range(4)]; P(clink(1.2), 148, .5)
P(ratchet(22), 158, .8); P(creak(1.1), 159, 1.3); P(slide(1.0, 220, 620, .4), 162, .9); P(baa(1.3), 170, .7)
P(corkpop(), 187, 1.9); P(splashx(.6, 14), 188, 1.0); P(drip(), 203, 1.0); P(pop(False), 210, .8); P(glug(.75), 222, 2.4); P(glug(.6), 230, 1.8); P(splashx(.8, 12), 225, .9); P(whirl(3.0, 11), 226, 1.1)
[P(swoosh(.45, 300, 2600, 20 + i), 241 + i*8, 1.0) for i in range(4)]; P(baa(1.3), 250, .8); P(scream(1.1, .5), 258, .6)
P(scream(1.0, 1.0), 274, 1.4); P(scream(1.3, .8), 278, 1.0); P(scream(.75, .8), 281, 1.0); P(shutter(), 287, 1.6)
P(flash_whoosh(), 307, .7); P(glug(1.3), 316, .9); P(glug(1.6), 324, .7); P(glug(2.0), 331, .5); [P(splashx(.12, 30 + i), 314 + i*10, .7) for i in range(5)]; P(pop(True), 344, .8)
P(boom(1.2), 370, 1.5); P(roar(.9), 372, 1.0); P(baa(1.4, .4), 378, .8); P(heartbeat(), 388, 1.4); P(boom(.8), 399, 1.4); P(roar(.8, 1.4), 400, 1.4)
P(flash_whoosh(), 423, .5); [P(shutter(), 426 + i*7, 1.5) for i in range(3)]; P(scream(1.2, .5), 425, .7); P(jl := ding(1568), 426, .5)
[P(tap(i), 449 + i*5, 1.2) for i in range(5)]; P(baa(.9, .3), 462, .5); P(slide(.8, 500, 900, .2), 478, .9); P(heartbeat(), 482, 1.2); P(heartbeat(), 492, 1.3)
P(toysq(1.0, .42), 507, 2.6); P(toysq(.7, .25), 521, 1.2); P(tick(), 530, 1.2)
P(slide(.28, 1200, 300, .4), 537, 1.0); P(toysq(1.2, .22), 545, 1.6); P(thud(), 545, .9); P(boing(1.0), 552, .8); P(toysq(1.4, .15), 555, .8); P(pop(True), 561, .7)
P(pop(True), 582, .6); P(pop(True), 587, .6); P(pop(True), 592, .6); P(swoosh(.5, 300, 4000, 33), 598, 1.2); P(ding(1046), 604, .8); P(slide(.7, 1500, 300, .3), 607, .8); P(drip(), 628, 1.6)
P(boom(.8), 645, 1.1); P(swoosh(.9, 250, 5000, 35), 647, 1.5); P(toysq(1.0, .2), 652, .4); P(pop(True), 662, .9); P(drip(), 672, .6)
P(creak(.5), 686, .9); [P(thud(), 689 + i*5, 1.1) for i in range(2)]; P(slide(.16, 784, 800, .4), 689, .9); P(slide(.16, 988, 1000, .4), 694, .9); P(scream(.55, .4), 700, 1.2); P(click(), 703, 1.5); P(thud(), 706, .9)
P(boom(.9), 715, 1.5); P(mumble(1.25, .8), 716, .7); P(crumble(.8), 718, .8); P(boom(.6), 738, .9); [P(swoosh(.2, 500, 2500, 40 + i), 740 + i, .6) for i in range(2)]; P(ding(523), 745, .8)
P(jingle := np.concatenate([slide(.08, 784, 790), slide(.08, 988, 992), slide(.2, 1175, 1180)]), 763, .7); P(click(), 782, 2.0); P(ding(2093), 790, .7)
P(baa(.9, .35), 774, .4); P(swoosh(.3, 400, 3000, 43), 796, .8); P(boing(1.2), 802, .5); P(swoosh(.45, 300, 4500, 44), 820, 1.2); P(heartbeat(), 818, .8)
music /= np.abs(music).max() + 1e-9; sfx = np.tanh(sfx/2.2); sfx /= np.abs(sfx).max() + 1e-9
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
