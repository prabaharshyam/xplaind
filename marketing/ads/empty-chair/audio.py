import json,numpy as np,soundfile as sf
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
R=48000;N=28*R;rng=np.random.default_rng(3);VO='../ads/vo/';SND='/home/user/xplaind/video/public/sound/'
def rd(p):
    x,r=sf.read(p);x=x if x.ndim==1 else x.mean(1);n=int(len(x)*R/r);return np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=R,output='sos'),x)
def click(seed,big=False):
    g=np.random.default_rng(seed);n=int(.09*R);t=np.arange(n)/R
    top=bp(g.normal(size=n),1800+g.uniform(-300,500),7000)*np.exp(-t*g.uniform(260,340))
    body=np.sin(2*np.pi*g.uniform(150,210)*(.75 if big else 1)*t)*np.exp(-t*75)*.35
    up=np.zeros(n);d=int(.052*R);up[d:]=(bp(g.normal(size=n),2600,9000)*np.exp(-t*420))[:n-d]*.4
    x=top/abs(top).max()+body+up/max(1e-6,abs(up).max())*.35;return x*(1.5 if big else 1)
mix=np.zeros((N,2))
def add(x,at,g,pan=0):
    i=int(at*R);x=x[:N-i]*g;mix[i:i+len(x),0]+=x*(1-max(0,pan));mix[i:i+len(x),1]+=x*(1+min(0,pan))
T=np.arange(N)/R
# keys: loud, alone at first; further away in wide shots
for t,k in json.load(open('typing.json')):
    g=.34 if t<2.1 else .17 if t<5.4 else .4 if k<0 else .15 if t<23.6 else .2
    add(click(int(t*1000),k<0),t,g*rng.uniform(.75,1),0 if k<0 else ((k%13)/13-.5)*.6)
# room hum, cut dead when the keys stop, back at 7.4
hum=bp(rng.normal(size=N),60,240);hum/=abs(hum).max();env=np.interp(T,[0,.3,5.3,5.33,7.3,7.8,27,28],[.0,.05,.06,0,0,.025,.025,0]);mix+=(hum*env)[:,None]
# music: low note, then a soft pulse and chords (own synthesis)
def note(f,at,d,g,a=.02,br=4):
    t=np.arange(int(d*R))/R;x=sum(np.sin(2*np.pi*f*h*t+h)*np.exp(-t*h*1.1/d*2)/h**1.7 for h in range(1,br+1));x*=np.minimum(1,t/a)*np.minimum(1,(d-t)/.25);add(x,at,g)
def pad(fs,at,d,g):
    t=np.arange(int(d*R))/R;e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.7)
    for f in fs:
        for det,p in((.997,-.4),(1.003,.4)):add(np.sin(2*np.pi*f*det*t+.3*np.sin(2*np.pi*.3*t))*e,at,g,p)
t=np.arange(int(3.1*R))/R;add((np.sin(2*np.pi*55*t)+.4*np.sin(2*np.pi*110.4*t))*np.minimum(1,t/1.4),2.2,.075)
mix[int(5.3*R):int(5.8*R)]=0
b=60/90;A=[(7.4,[110,130.8,164.8]),(10.8,[87.3,130.8,174.6]),(13.2,[130.8,164.8,196]),(16.2,[98,146.8,196]),(20.6,[110,164.8,220]),(23.6,[130.8,196,261.6])]
E=[x[0] for x in A[1:]]+[27.4]
for (s,c),e in zip(A,E):pad(c,s-.15,e-s+.5,.016)
k=7.42
while k<26.6:
    c=[c for s,c in A if s<=k+.05][-1];thin=16.2<k<18.4
    if not thin:
        t=np.arange(int(.3*R))/R;add(np.sin(2*np.pi*(48*t+3.2*(1-np.exp(-t*28))))*np.exp(-t*13),k,.12)
        note(c[int(round((k-7.42)/b))%3]*2,k+b/2,.9,.035)
    if k>13 and not thin:note(c[(int(round((k-7.42)/b))+1)%3]*4,k,.8,.014)
    k+=b
for f in(261.6,392,523.3):note(f,26.55,1.4,.035)
note(659.3,14.0,1.2,.05);note(987.8,14.13,1.4,.045)
# foley: chair, clock ticks, notebook
def noise(d,lo,hi,at,g,shape):n=int(d*R);x=bp(rng.normal(size=n),lo,hi);x/=abs(x).max();add(x*shape(np.arange(n)/n),at,g)
noise(1.5,120,700,5.45,.05,lambda u:np.sin(np.pi*u)**1.5)
for i in range(16):add(click(900+i)*.5,7.45+i*.2,.05,(-.3,.3)[i%2])
noise(.6,900,5000,11.35,.05,lambda u:np.sin(np.pi*u)**2);x=np.arange(int(.2*R))/R;add(np.sin(2*np.pi*85*x)*np.exp(-x*32)+.2*rng.normal(size=len(x))*np.exp(-x*90),11.95,.28)
# voice
vo=np.zeros(N)
for id,at in dict(f1=1.1,f2=2.4,f3=5.8,f4=8.0,f5=11.2,f6=16.6,f7=21.6,f8=24.0).items():
    x=rd(VO+id+'.wav');x*=.13/np.sqrt((x[abs(x)>.02]**2).mean());i=int(at*R);vo[i:i+len(x)]+=x
act=np.convolve((abs(vo)>.01).astype(float),np.ones(7200)/7200,'same').clip(0,1);mix*=(1-.42*act)[:,None];mix+=vo[:,None]
m=abs(mix).max();print('peak',m);wavfile.write('film.wav',R,(np.clip(mix/max(1,m/.95),-1,1)*32767).astype(np.int16))
