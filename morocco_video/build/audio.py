import json, os, numpy as np, soundfile as sf
SR=48000; TL=json.load(open(os.environ.get('TLF','timeline.json'))); D=TL['duration']+0.5; n=int(D*SR); t=np.arange(n)/SR
rng=np.random.default_rng(3)
def env(a,b,c,d): return np.clip((t-a)/max(b-a,1e-6),0,1)*(1-np.clip((t-c)/max(d-c,1e-6),0,1))
# --- pad: slow chord progression (Dm9, Bbmaj7, Fmaj7, Csus) 9s each, detuned saws -> lowpassed by additive sines
chords=[[146.8,220,261.6,349.2,440],[116.5,233.1,293.7,349.2,440],[174.6,220,261.6,349.2,440],[130.8,196,261.6,329.6,392]]
pad=np.zeros(n)
seg=9.0
for i in range(int(D/seg)+2):
    a=i*seg; ch=chords[i%4]
    e=env(a-1.5,a+2.5,a+seg-0.5,a+seg+2.5)
    for j,f in enumerate(ch):
        for dt in (-0.9,0,0.9):
            pad+=e*np.sin(2*np.pi*(f*(1+dt/1000))*t+j)*(0.5/(1+j*0.35))
pad*=0.5*(1+0.15*np.sin(2*np.pi*t/7.5))
# --- soft plucked arpeggio from t=2
arp=np.zeros(n); notes=[293.7,349.2,440,523.3,440,349.2]
step=0.75
for i,k in enumerate(np.arange(2.0,D-1,step)):
    f=notes[i%len(notes)]*(1.0 if (int(k/seg)%4!=1) else 0.89)
    s=int(k*SR); L=min(int(1.6*SR),n-s); tt=np.arange(L)/SR
    arp[s:s+L]+=(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*2*f*tt))*np.exp(-tt*3.2)*0.10
# simple echo
def echo(x,d,g):
    y=x.copy(); k=int(d*SR); y[k:]+=g*x[:-k]; return y
arp=echo(echo(arp,0.375,.45),0.75,.3)
music=(pad+arp)
# drone sub
music+=0.25*np.sin(2*np.pi*73.4*t)*env(0,3,D-4,D)
music*=env(0,2.5,D-4,D)
# percussion-free pulse: soft low heartbeat during scene 4 (711)
S={s['id']:s for s in TL['scenes']}
def noise(dur): return rng.standard_normal(int(dur*SR))
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); p=0.0
    for i in range(len(x)): p=a*p+(1-a)*x[i]; y[i]=p
    return y
def whoosh(at,dur=1.6,amp=0.5):
    L=int(dur*SR); x=noise(dur)
    # sweep via time-varying gain on band-limited noise: use two lowpassed versions
    lo=lp(x,400); hi=x-lp(x,2500)
    tt=np.linspace(0,1,L); g=np.sin(np.pi*tt)**2
    y=(lo*3+hi*0.8)*g*amp
    return at,y
def ping(at,f=1318.5,amp=0.25):
    L=int(1.8*SR); tt=np.arange(L)/SR
    y=(np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*f*2.01*tt))*np.exp(-tt*3.0)*amp
    return at,y
def boom(at,amp=0.7):
    L=int(2.2*SR); tt=np.arange(L)/SR
    y=np.sin(2*np.pi*(55+40*np.exp(-tt*6))*tt)*np.exp(-tt*2.2)*amp
    return at,y
ev=[]
for sid,s in S.items():
    if sid!='s1': ev.append(whoosh(s['t0']-0.5))
ev.append(whoosh(0.2,3.2,.6)); ev.append(boom(S['s1']['phrases'][1]['t0']))
ev.append(boom(S['s4']['t0']+0.1,.5))
for p in S['s5']['phrases'][1:]: ev.append(ping(p['t0']))
ev.append(ping(S['s5']['phrases'][2]['t0']+(S['s5']['phrases'][2]['t1']-S['s5']['phrases'][2]['t0'])*.38,1568))
ev.append(ping(S['s5']['phrases'][2]['t0']+(S['s5']['phrases'][2]['t1']-S['s5']['phrases'][2]['t0'])*.72,1760))
ev.append(ping(S['s2']['phrases'][1]['t0']+0.9,1046)); ev.append(ping(S['s6']['phrases'][1]['t0']+.2,1175)); ev.append(ping(S['s7']['phrases'][0]['t0']+.3,1318))
ev.append(ping(S['s1']['t0']+2.6,988,.15)); ev.append(ping(S['s1']['t0']+3.1,1175,.15))
ev.append(boom(S['s7']['phrases'][2]['t0']+.3,.5))
sfx=np.zeros(n)
for at,y in ev:
    s=int(max(0,at)*SR); y=y[:max(0,n-s)]; sfx[s:s+len(y)]+=y
# gentle sea/wind bed for scenes 1-3
bed=lp(noise(D),500)*0.9*env(0,3,S['s3']['t1'],S['s3']['t1']+2)*(0.6+0.4*np.sin(2*np.pi*t/9))
mus=music/np.max(np.abs(music))*0.55
sf.write(os.environ.get('SUF','')+'music.wav',np.stack([mus,np.roll(mus,40)],1),SR)
fx=sfx+bed*0.35
fx=fx/ max(1e-6,np.max(np.abs(fx)))*0.6
sf.write(os.environ.get('SUF','')+'sfx.wav',np.stack([fx,fx],1),SR)
print('ok',D)
