# timings + envelopes + audio mix for each video
import json,wave,numpy as np,subprocess,sys
from scipy.io import wavfile
SND='/home/user/xplaind/video/public/sound/'
V={ # (line, gap before)
'interviewer':dict(lines=[('a1',.5),('a2',.35),('a3',.35),('a4',.35),('a5',.5),('a6',.4),('a7',1.2)],tail=2.6),
'no-code':dict(lines=[('b1',.25),('b2',.35),('b3',.25),('b4',.2),('b5',.2),('b6',.4),('b7',.45)],tail=2.4),
'order':dict(lines=[('c1',.3),('c2',.4),('c3',.45),('c4',.3),('c5',.45),('c6',.4)],tail=2.4),
'quiz':dict(lines=[('d1',.2),('d2',.3),('d3',6.3),('d4',.25),('d5',.25),('d6',.25),('d7',.5)],tail=2.6),
'lift':dict(lines=[('l1',.4),('l2',1.1),('l3',.5),('l4',.8),('l5',.4),('l6',.5)],tail=2.6),
'night':dict(lines=[('n1',.4),('n2',.3),('n3',.35),('n4',.5),('n5',.35),('n6',.35),('n7',.45)],tail=2.6),
'eight-years':dict(lines=[('y1',.4),('y2',.5),('y3',.4),('y4',.3),('y5',.3),('y6',.4),('y7',.4)],tail=2.6),
'first-job':dict(lines=[('e1',.4),('e2',.4),('e3',.5),('e4',.3),('e5',.3),('e6',.45)],tail=2.8)}
def rd(p):
    r,x=wavfile.read(p); x=x.astype(np.float32)/32768
    if x.ndim>1:x=x.mean(1)
    n=int(len(x)*48000/r); return np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)
out={}
for k,v in V.items():
    t=0;T={};E={}
    segs=[]
    for id,g in v['lines']:
        x=rd(f'vo/{id}.wav'); x*= .11/np.sqrt((x[abs(x)>.02]**2).mean()); t+=g; T[id]=[round(t,3),round(t+len(x)/48000,3)]
        segs.append((t,x)); f=1600; E[id]=[round(float(np.sqrt((x[i:i+f]**2).mean())/.16),2) for i in range(0,len(x),f)]
        t+=len(x)/48000
    D=t+v['tail']; N=int(D*48000); vo=np.zeros(N)
    for s,x in segs: i=int(s*48000); vo[i:i+len(x)]+=x
    m=np.resize(rd(SND+'music.wav'),N); m*=.045/np.sqrt((m**2).mean())
    act=np.convolve((abs(vo)>.01).astype(float),np.ones(9600)/9600,'same').clip(0,1); m*=1-.5*act
    m[:4800]*=np.linspace(0,1,4800); m[-48000:]*=np.linspace(1,0,48000)
    fx=[]; a=lambda n,at,g:fx.append((n,at,g))
    if k=='interviewer': a('pop',T['a3'][0]-.1,.25);a('whoosh',T['a5'][0]-.2,.2);a('chime',T['a6'][0]+1.0,.22);a('logo',T['a7'][0]-.1,.25)
    if k=='no-code': a('hit',T['b2'][0],.25);[a('pop',T[i][0],.25) for i in('b3','b4','b5')];a('chime',T['b6'][0]+.5,.2);a('whoosh',T['b7'][0]-.2,.2);a('logo',D-2.5,.25)
    if k=='order': [a('pop',.15*i+.1,.12) for i in range(10)];a('whoosh',T['c3'][0]-.3,.25);a('hit',T['c5'][0],.3);a('logo',T['c6'][0],.25)
    if k=='quiz': [a('tick',T['d2'][1]+.35+i,.5) for i in range(6)];a('chime',T['d3'][0]-.15,.25);[a('pop',T[i][0],.25) for i in('d4','d5','d6')];a('logo',T['d7'][1]-.2,.25)
    if k=='lift': [a('tick',T['l1'][1]+.2+i*.4,.4) for i in range(3)];[a('pop',T['l3'][0]+i*.75,.2) for i in range(4)];a('chime',T['l3'][1]-.4,.2);a('whoosh',T['l5'][0]-.2,.2);a('logo',T['l6'][0],.25)
    if k=='night': [a('tick',.1+i,.3) for i in range(5)];a('whoosh',T['n4'][0]-.2,.2);a('chime',T['n6'][1]-.6,.2);a('logo',T['n7'][0],.25)
    if k=='eight-years': a('hit',T['y2'][0],.28);[a('pop',T[i][0],.25) for i in('y3','y4','y5')];a('chime',T['y6'][0]+.3,.2);a('logo',T['y7'][0],.25)
    if k=='first-job': a('hit',T['e1'][0]+1.5,.2);[a('pop',T[i][0],.25) for i in('e3','e4','e5')];a('logo',T['e6'][1]-.3,.25)
    mix=vo+m
    for n,at,g in fx:
        x=rd(SND+n+'.wav'); x=x/abs(x).max()*g; i=max(0,int(at*48000)); x=x[:N-i]; mix[i:i+len(x)]+=x
    wavfile.write(f'{k}.wav',48000,(np.clip(mix,-.98,.98)*32767).astype(np.int16))
    out[k]=dict(T=T,E=E,D=round(D,3)); print(k,round(D,2))
open('plan.js','w').write('const PLAN='+json.dumps(out))
