import sys, json, os, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../engine/audio"))
from synth import *
W = sys.argv[1] if len(sys.argv) > 1 else "/tmp/w"
D = json.load(open(f"{W}/phrases.json"))["duration"]; N = int(D * SR); F = lambda f: f / 30
music = np.zeros(N); sfx = np.zeros(N)
P = lambda x, f, g=1.0: place(sfx, x, F(f), g)
# stadium funk: samba whistle + drum line, slap bass, brassy stabs (original, A minor -> C)
def kickd(): x = t(.22); return np.sin(2*np.pi*np.cumsum(48 + 120*np.exp(-x*40))/SR)*expd(len(x), 13)
def snare(s=1): return (bp(noise(.16, s), 900, 7000)*expd(int(.16*SR), 24) + np.sin(2*np.pi*190*t(.16))*expd(int(.16*SR), 30)*.5)*.55
def hat(s=1): return hpf(noise(.05, s), 6500)*expd(int(.05*SR), 90)*.3
def bass(f, d=.2): x = t(d); return lpf(np.tanh(2.2*sum(np.sin(2*np.pi*f*k*x)/k for k in (1, 2, 3))), 900)*env(len(x), .004, .04)*np.exp(-x*5)*.7
def stab(fs, d=.16): x = t(d); s = sum(sum(np.sin(2*np.pi*f*k*x*(1+.002*k))/k for k in range(1, 7)) for f in fs); return bp(s, 250, 3800)*env(len(x), .008, .05)*.12
def mar(f, d=.3): x = t(d); return (np.sin(2*np.pi*f*x) + .35*np.sin(2*np.pi*3.9*f*x)*np.exp(-x*30))*env(len(x), .002, .05)*np.exp(-x*9)*.5
def pad(fs, d): x = t(d); return lpf(sum(np.sin(2*np.pi*f*x) + .5*np.sin(2*np.pi*f*1.006*x) for f in fs), 900)*env(len(x), .08, .3)*.2
S = 60/124/4; CH = [(110, (440, 523.3, 659.3)), (87.3, (349.2, 440, 523.3)), (130.8, (392, 523.3, 659.3)), (98, (392, 493.9, 587.3))]
def groove(a, z, v=1., brass=True, mel=False, up=1.):
    for n, s in enumerate(np.arange(F(a), F(z) - .04, S)):
        i = n % 16; r, c = CH[(n // 16) % 4]
        if i in (0, 6, 8, 14): place(music, kickd(), s, .9*v)
        if i in (4, 12): place(music, snare(n), s, .85*v)
        place(music, hat(n), s, (.9 if i % 4 == 2 else .45)*v)
        if i in (0, 3, 6, 10, 11, 14): place(music, bass(r*up*(2 if i in (6, 14) else 1)), s, .75*v)
        if brass and i in (2, 7, 10): place(music, stab([x*up for x in c]), s, .9*v)
        if mel and i % 2 == 0: place(music, mar(c[[0, 2, 1, 2, 0, 1, 2, 1][i // 2]]*2*up), s, .45*v)
def tense(a, z, v=1.): place(music, pad((110, 116.5, 164.8, 233), F(z) - F(a)), F(a), 1.6*v)
groove(0, 99, 1.0); groove(100, 127, .5, False); groove(129, 263, 1.0, True, True)
[place(music, mar(f), F(266 + i*6), .9) for i, f in enumerate((440, 466, 494, 466))]; groove(294, 373, 1.05, True, True, 1.0595)
groove(374, 445, .9, False, True); [place(music, mar(f, .5), F(450 + i*8), .9) for i, f in enumerate((392, 370, 349, 330))]; tense(484, 511, 1.1)
[place(music, mar(220*(1 + .06*(i % 4)), .2), F(513) + i*S*2, .8) for i in range(13)]; groove(560, 597, 1.1, True, False, 1.0595)
[place(music, mar([523.3, 659.3, 784, 659.3][i % 4]), F(600) + i*S*2, .6) for i in range(8)]; groove(628, 694, .8, False, True)
tense(696, 755, 1.6); groove(757, 784, 1.1, True, True, 1.0595); groove(785, 842, .9, False, True)
tense(844, 888, 2.0); groove(888, 978, 1.15, True, True, 1.0595)
music = reverb(music, .1, .7)[:N]; music[-int(.02*SR):] *= np.linspace(1, 0, int(.02*SR))
# ---- sfx
def slide(d, f0, f1, g=.35): x = t(d); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(x/d))/SR)*env(len(x), .01, .06)*g
def crowd(d, s=3, up=True): x = t(d); n = bp(noise(d, s), 350, 1500) + .6*bp(noise(d, s+1), 1500, 3200); w = np.minimum(1, x/.15)*np.exp(-x*(1.0 if up else 2.2)); return n*w*env(len(x), .04, .25)*.7
def groan(d=.9): x = t(d); s = sum(np.sin(2*np.pi*np.cumsum(f*(1 - .28*x/d))/SR*k)/k for f in (180, 214, 243, 290) for k in (1, 2, 3)); return bp(s, 200, 1400)*env(len(x), .06, .3)*.14
def whistle(d=.5): x = t(d); return np.sin(2*np.pi*np.cumsum(2350 + 90*np.sign(np.sin(2*np.pi*28*x)))/SR)*env(len(x), .01, .05)*.3
def ballkick(): x = t(.2); return np.sin(2*np.pi*np.cumsum(110 + 160*np.exp(-x*50))/SR)*expd(len(x), 22)*1.1 + bp(noise(.2, 5), 400, 2500)*expd(len(x), 60)*.6
def boing(p=1.0): x = t(.35); return np.sin(2*np.pi*np.cumsum(p*(240 + 180*np.sin(2*np.pi*9*x)*np.exp(-x*7) + 380*x))/SR)*expd(len(x), 8)*.6
def yell(p=1., d=.6): x = t(d); ph = 2*np.pi*np.cumsum(p*(520 + 160*np.exp(-((x-.1)/.1)**2) - 130*x/d + 22*np.sin(2*np.pi*7*x)))/SR; return bp(sum(np.sin(k*ph)/k for k in range(1, 7)), 400, 3200)*env(len(x), .02, .15)*.3
def haha(p=1.): o = np.zeros(int(.8*SR)); [place(o, yell(p*(1.5 - i*.08), .1), i*.14, .8) for i in range(5)]; return o
def clap(s=1): return bp(noise(.07, s), 900, 4200)*expd(int(.07*SR), 70)*.7
def blip(f): return np.sin(2*np.pi*f*t(.09))*expd(int(.09*SR), 30)*.5
def err(): x = t(.09); return np.sign(np.sin(2*np.pi*165*x))*env(len(x), .003, .03)*.22
def tada(): o = np.zeros(int(1.1*SR)); [place(o, sum(np.sin(2*np.pi*f*k*t(.7))/k for k in (1, 2, 3))*expd(int(.7*SR), 5), i*.07, .22) for i, f in enumerate((523, 659, 784, 1047))]; return o
def squeak(p=1.): x = t(.14); return np.sin(2*np.pi*np.cumsum(p*(900 + 900*x/.14))/SR)*env(len(x), .01, .04)*.3
P(ballkick(), 0, 1.7); P(crowd(1.7), 0, 1.4); P(yell(1.0, .8), 1, 1.1); P(swoosh(.5, 300, 4000, 3), 2, 1.0); P(slide(1.3, 900, 260, .2), 11, .8); P(haha(1.2), 24, .8)
P(flash_whoosh(), 57, .5); P(pop(True), 63, 1.0); P(pop(False), 68, .7); [P(tap(i), 74 + i*3, .8) for i in range(6)]
P(pop(True), 106, .8); P(swoosh(.45, 300, 2500, 7), 113, .8); P(boing(), 128, 1.7); P(thud(), 128, .9); P(crowd(.7, 9), 130, .8)
for a, n, per in ((153, 7, 46/7), (217, 8, 4)):
    P(swoosh(.35, 300, 3500, a), a + 3, 1.0); P(yell(1.1, .35), a + 5, .6)
    for i in range(n - 1): P(ballkick(), a + i*per, .6); P(err(), a + 6 + i*per, 1.0)
    P(ding(1318), a + 6 + (n-1)*per, .9); P(pop(True), a + 7 + (n-1)*per, .8)
P(whistle(.25), 264, .7); P(ballkick(), 286, 1.2); P(thud(), 300, 1.0); P(err(), 290, .8); P(err(), 294, .8); P(ding(1568), 299, 1.0); P(tada(), 303, 1.2); P(crowd(.9, 12), 300, 1.4)
[P(blip(500 + i*60), 318 + i*.7, .5) for i in range(16)]; P(pop(True), 332, 1.0); P(swoosh(.5, 300, 3000, 18), 342, .9); P(ding(1046), 354, .7)
P(yell(1.0, .4), 374, .9); P(thud(), 383, 1.8); P(groan(.9), 386, 1.3); P(ballkick(), 378, .6); P(pop(False), 396, .8)
[P(clap(i), 420 + i*1.6, .9) for i in range(16)]; P(crowd(.9, 22), 420, 1.2)
P(swoosh(.35, 400, 3500, 24), 456, .9); P(thud(), 467, .8); P(groan(.6), 469, 1.2); P(tick(), 478, 1.0)
P(boom(.9), 484, 1.8); P(crumble(.8), 485, 1.4); P(slide(.16, 1800, 2300, .25), 498, .6); P(slide(.16, 1900, 2400, .25), 504, .6)
P(flash_whoosh(), 511, .5); P(pop(True), 519, .7); [P(tick(), 524 + i*7, 1.2) for i in range(5)]; P(click(), 560, 2.2); P(thud(), 560, 1.2); P(buzz(.35), 561, .6); [P(click(), 570 + i*10, 1.6) for i in range(3)]; P(yell(1.1, .5), 563, .5)
P(flash_whoosh(), 597, .4); P(ding(784), 600, .8); [P(click(), 604 + i*4, 1.1) for i in range(6)]
[P(click(), 628 + i*10, 2.2) for i in range(4)]; [P(blip(600 + i*70), 629 + i*10, .8) for i in range(4)]; [P(click(), 666 + i*4, 2.2) for i in range(6)]; [P(blip(880 + i*80), 667 + i*4, .8) for i in range(6)]; P(ding(1046), 690, .8)
P(flash_whoosh(), 693, .5); [P(heartbeat(), 700 + i*11, 1.5) for i in range(5)]; P(pop(True), 718, 1.2); P(slide(.4, 400, 1500, .3), 718, .8); P(squeak(), 725, .8); P(boom(.7), 736, 1.4); P(swoosh(.3, 300, 3000, 31), 735, 1.0)
P(swoosh(.55, 250, 5000, 35), 754, 1.6); P(boom(.8), 757, 1.5); P(yell(1.3, .4), 758, .7); [P(squeak(1.2 + i*.12), 764 + i*2, .7) for i in range(4)]; P(pop(True), 768, 1.0)
P(blip(784), 787, .9); P(blip(1046), 790, .9); P(creak(.9), 806, .8); [P(squeak(1.1 + i*.1), 815 + i*4, .9) for i in range(6)]; P(pop(True), 820, .9)
[P(heartbeat(), f, 2.0) for f in (846, 854, 861, 867, 872, 877, 881, 884)]; P(creak(1.2), 846, .5); P(slide(1.3, 300, 900, .16), 848, .9)
P(ballkick(), 887, 2.2); P(thud(), 887, 1.4); P(crowd(1.6, 40), 888, 2.2); P(tada(), 890, 1.3); P(whistle(.5), 893, .7)
P(pop(True), 913, .9); P(swoosh(.3, 400, 3000, 43), 916, .7); P(click(), 928, 2.4); P(ding(2093), 934, .7)
P(creak(.4), 941, .7); P(boing(1.2), 951, 1.1); P(yell(1.0, .6), 952, 1.1); P(swoosh(.8, 300, 5000, 47), 952, 1.7)
music /= np.abs(music).max() + 1e-9; sfx = np.tanh(sfx/2.2); sfx /= np.abs(sfx).max() + 1e-9
sf.write(f"{W}/music.wav", music.astype(np.float32), SR); sf.write(f"{W}/sfx.wav", sfx.astype(np.float32), SR); print("ok", D)
