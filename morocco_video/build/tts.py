import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
SP='/tmp/claude-0/-home-user-creez-un-dashboard/13ff135d-6771-56b4-9a9c-73bf367d00ba/scratchpad/tts/'
k=Kokoro(SP+'kokoro-v1.0.onnx',SP+'voices-v1.0.bin')
sc=json.load(open('script.json'))['scenes']
SR=24000; pad=lambda s:np.zeros(int(SR*s),dtype=np.float32)
T=0.0; narr=[pad(0.0)]; tl=[]
lead=0.35  # silence at very start
narr.append(pad(lead)); T+=lead
for s in sc:
    st=T; ph=[]
    for i,p in enumerate(s['phrases']):
        a,_=k.create(p,voice='bm_george',speed=1.0,lang='en-gb')
        a=a.astype(np.float32); d=len(a)/SR
        ph.append({'text':p,'t0':round(T,3),'t1':round(T+d,3)})
        narr.append(a); T+=d
        gap=0.18 if i<len(s['phrases'])-1 else 0.0
        narr.append(pad(gap)); T+=gap
    tail=0.5
    narr.append(pad(tail)); T+=tail
    tl.append({'id':s['id'],'t0':round(st,3),'t1':round(T,3),'phrases':ph})
sf.write('narration.wav',np.concatenate(narr),SR)
json.dump({'duration':round(T,3),'scenes':tl},open('timeline.json','w'),indent=1)
print('total',T)
for s in tl: print(s['id'],s['t0'],s['t1'])
