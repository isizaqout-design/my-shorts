# usage: voiceover.py script.txt out_dir voice speed
# one line per phrase; splits lines at sentence ends; writes voice.wav + phrases.json with exact times
import sys, json, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/root/tts/model.onnx','/root/tts/voices.npz')
src,out,voice,speed=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4])
LG=float(sys.argv[5]) if len(sys.argv)>5 else .38; SG=float(sys.argv[6]) if len(sys.argv)>6 else .22  # optional gaps after a line / a sentence
lines=[l.strip() for l in open(src) if l.strip()]
sr=24000; buf=[np.zeros(int(.02*sr),np.float32)]; t=.02; ph=[]
def trim(a):
    i=np.where(np.abs(a)>0.01)[0]
    return a[max(0,i[0]-120):i[-1]+240] if len(i) else a
for li,l in enumerate(lines):
    if l.startswith('~'):
        gap=float(l[1:]); buf.append(np.zeros(int(gap*sr),np.float32)); t+=gap; continue
    sents=re.findall(r'[^.!?]+[.!?]+["”]?|[^.!?]+$',l)
    for si,s in enumerate(sents):
        s=s.strip()
        if not s: continue
        a,_sr=k.create(s,voice=voice,speed=speed,lang='en-us'); a=trim(a.astype(np.float32))
        d=len(a)/sr; ph.append({"text":s,"line":li,"start":round(t,3),"end":round(t+d,3)})
        buf.append(a); t+=d
        gap=SG if si<len(sents)-1 else LG
        buf.append(np.zeros(int(gap*sr),np.float32)); t+=gap
audio=np.concatenate(buf); sf.write(f'{out}/voice.wav',audio,sr)
json.dump({"duration":len(audio)/sr,"phrases":ph},open(f'{out}/phrases.json','w'),indent=1)
print(len(audio)/sr, len(ph))
