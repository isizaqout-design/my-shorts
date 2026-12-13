import sys, soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/root/tts/model.onnx','/root/tts/voices.npz')
voice,speed,text,out=sys.argv[1],float(sys.argv[2]),open(sys.argv[3]).read(),sys.argv[4]
a,sr=k.create(text,voice=voice,speed=speed,lang='en-us')
sf.write(out,a,sr); print(out, len(a)/sr)
