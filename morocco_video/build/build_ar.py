import json, subprocess, numpy as np, soundfile as sf
SP='/tmp/claude-0/-home-user-creez-un-dashboard/13ff135d-6771-56b4-9a9c-73bf367d00ba/scratchpad/dar/'
F=1.11; SR=48000; LEAD=0.35; TAIL=0.25; END=1.15
# phrases = logical units (indices match the visual cues); subs = subtitle chunks. times from ElevenLabs word timestamps (original speed)
S=[
 [("واش كنتي عارف بلي المغرب هو البلاد الوحيدة فإفريقيا اللي عندها شاطئ على المحيط الأطلسي وعلى البحر الأبيض المتوسط؟",0,8.88,[("واش كنتي عارف بلي المغرب هو البلاد الوحيدة فإفريقيا",0,3.68),("اللي عندها شاطئ على المحيط الأطلسي وعلى البحر الأبيض المتوسط؟",4.0,8.88)]),("هادي هي بلادنا.",8.96,10.56,None)],
 [("كاينة فالركن الشمالي الغربي ديال إفريقيا،",0,3.04,None),("وكتفصلها على أوروبا غير 14 كيلومتر.",3.12,6.96,None),("هاد الممر الضيق هو مضيق جبل طارق.",7.0,10.4,None)],
 [("ومن قديم الزمان، اللي كيعدي من هنا كيبدل التاريخ.",0,4.52,None),("الفينيقيين بناو موانئ هنا من تقريبا 3000 عام.",4.72,8.96,None),("ومن بعد، الرومان حكمو الشمال تحت اسم موريطانيا الطنجية.",9.0,13.52,None)],
 [("وفعام 711، طارق بن زياد دا الجيش ديالو وعدا من هاد المضيق نحو شبه الجزيرة الإيبيرية.",0,8.08,[("وفعام 711، طارق بن زياد دا الجيش ديالو",0,4.08),("وعدا من هاد المضيق نحو شبه الجزيرة الإيبيرية.",4.24,8.08)])],
 [("من بعد جاو الدول.",0,1.36,None),("الأدارسة بناو فاس فعام 789.",1.68,5.2,None),("جاو المرابطين، الموحدين، السعديين،",5.28,8.48,None),("والعلويين كيحكمو من 1666 حتى لليوم.",8.6,13.36,None)],
 [("وداخل البلاد، الطبيعة بزاف مختلفة.",0,3.44,None),("جبال الأطلس كتوصل لـ 4167 متر فتوبقال،",3.56,8.08,None),("أعلى قمة فشمال إفريقيا، ومن الجنوب كتبدا الصحراء.",8.16,12.64,None)],
 [("ومن 1956 رجع المغرب مستقل.",0,4.16,None),("وبقا جسر بين القارات:",4.28,6.24,None),("بحرين، قارتين، وآلاف السنين ديال التاريخ فبلاد وحدة.",6.36,11.12,None)],
]
T=LEAD; chunks=[np.zeros(int(LEAD*SR),dtype=np.float32)]; tl=[]
for i,sc in enumerate(S,1):
    out=SP+f's{i}_t.wav'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',SP+f's{i}.mp3','-af',f'atempo={F}','-ar',str(SR),'-ac','1',out],check=True)
    a,_=sf.read(out,dtype='float32'); d=len(a)/SR; st=T
    ph=[]
    for text,a0,a1,subs in sc:
        p={'text':text,'t0':round(st+a0/F,3),'t1':round(st+a1/F,3)}
        if subs: p['subs']=[{'text':x,'t0':round(st+s0/F,3),'t1':round(st+s1/F,3)} for x,s0,s1 in subs]
        ph.append(p)
    tail=END if i==len(S) else TAIL
    chunks+= [a, np.zeros(int(tail*SR),dtype=np.float32)]; T+=d+tail
    tl.append({'id':f's{i}','t0':round(st,3),'t1':round(T,3),'phrases':ph})
sf.write('narration_ar.wav',np.concatenate(chunks),SR)
json.dump({'duration':round(T,3),'scenes':tl},open('timeline_ar.json','w'),ensure_ascii=False,indent=1)
print('total',T)
for s in tl: print(s['id'],s['t0'],s['t1'])
def ts(x):
    h=int(x//3600);m=int(x%3600//60);s=x%60;return f"{h:02d}:{m:02d}:{int(s):02d},{int((s-int(s))*1000):03d}"
n=1;o=[]
for s in tl:
    for p in s['phrases']:
        for q in (p.get('subs') or [p]):
            o.append(f"{n}\n{ts(q['t0'])} --> {ts(q['t1']+0.1)}\n{q['text']}\n");n+=1
open('../out/morocco_subtitles_darija.srt','w').write("\n".join(o))
