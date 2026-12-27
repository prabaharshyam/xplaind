import json,numpy as np,soundfile as sf
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
R=48000;B=60/128;NB=76;D=NB*B+.6;N=int(D*R);rng=np.random.default_rng(2)
SC=json.load(open('scenes.json'))
def flt(x,k,f):return sosfilt(butter(2,f,k,fs=R,output='sos'),x)
L=np.zeros((N,2));DR=np.zeros((N,2));FX=np.zeros((N,2))
def add(bus,x,at,g,pan=0):
    i=int(at*R)
    if i>=N:return
    x=x[:N-i]*g;bus[i:i+len(x),0]+=x*(1-max(0,pan));bus[i:i+len(x),1]+=x*(1+min(0,pan))
t=np.arange(int(.32*R))/R;KICK=np.sin(2*np.pi*(46*t+7.5*(1-np.exp(-t*32))))*np.exp(-t*10)+.25*np.exp(-t*420)
t=np.arange(int(.22*R))/R;cl=flt(rng.normal(size=len(t)),'band',[900,6500]);env=sum(np.where(t>=o,np.exp(-(t-o)*(130 if o<.025 else 22)),0) for o in(0,.011,.026));CLAP=cl/abs(cl).max()*env
def hat(d):t=np.arange(int(.14*R))/R;x=flt(rng.normal(size=len(t)),'high',7500);return x/abs(x).max()*np.exp(-t*d)
def saw(f,t):return sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,14) if f*k<9000)
def bass(f,d):t=np.arange(int(d*R))/R;x=np.tanh(1.6*flt(saw(f,t),'low',420));return x*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)
def stab(fs,d,cut):
    t=np.arange(int(d*R))/R;x=sum(saw(f*q,t) for f in fs for q in(.996,1.004));x=flt(x,'low',cut);return x/len(fs)*np.minimum(1,t/.004)*np.exp(-t*5.5)
def pluck(f):t=np.arange(int(.35*R))/R;return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*10)*np.minimum(1,t/.003)
CH=[(55,[220,261.6,329.6]),(43.65,[174.6,220,261.6]),(65.4,[196,261.6,329.6]),(49,[196,246.9,293.7])]  # Am F C G
BRK=(44,48) # quiet beats when the interviewer appears
for b in range(NB-4):
    at=b*B;bar=b//4;r,c=CH[bar%4];q=BRK[0]<=b<BRK[1];intro=b<8;big=b>=12 and not q
    if not q and not(intro and b%2):add(DR,KICK,at,.62)
    if b%2 and not q and b>=4:add(DR,CLAP,at,.30)
    if b>=8 and not q:add(DR,hat(34),at+B/2,.15,.2);[add(DR,hat(80),at+k*B/4,.06,-.25) for k in(1,3)]
    if not q:
        for k in([0,.5] if intro else [.5,.75] if b%2 else [0,.5,.75]):add(L,bass(r*(2 if r<50 else 1),B*.24),at+k*B,.17)
    for k in([0] if intro and b%4==0 else [] if intro else [0,.75] if b%4==0 else [.5] if b%4 in(1,2) else [.25]):add(L,stab(c,.42,900 if q else 2600+30*b),at+k*B,.055 if not q else .03)
    if big:
        for k in range(4):add(L,pluck(c[(b*4+k)%3]*(4 if (b+k)%5==0 else 2)),at+k*B/4,.045,(-.4,.4)[k%2])
# side chain
e=np.ones(N)
for b in range(NB-4):
    if not BRK[0]<=b<BRK[1]:i=int(b*B*R);n=int(B*R);s=np.arange(n)/n;e[i:i+n]=np.minimum(1,.35+1.3*s)[:len(e[i:i+n])]
L*=e[:,None]
def riser(a,b,g):n=int((b-a)*B*R);u=np.arange(n)/n;x=flt(rng.normal(size=n),'high',1500);x=x/abs(x).max()*u**2.5;x+=.35*np.sin(2*np.pi*np.cumsum(200*2**(u*2.2))/R)*u**2;add(FX,x,a*B,g)
riser(5,8,.20);riser(45,48,.18);riser(60,64,.22)
def crash(b,g):t=np.arange(int(1.6*R))/R;x=flt(rng.normal(size=len(t)),'high',3500);add(FX,x/abs(x).max()*np.exp(-t*3),b*B,g)
def sub(b,g):t=np.arange(int(.9*R))/R;add(FX,np.sin(2*np.pi*(38*t+4*(1-np.exp(-t*9))))*np.exp(-t*4),b*B,g)
def whoosh(at,g):n=int(.34*R);u=np.arange(n)/n;x=flt(rng.normal(size=n),'band',[500,4500]);add(FX,x/abs(x).max()*np.sin(np.pi*u)**2,at-.2,g)
for b in(8,48,64):crash(b,.13);sub(b,.4)
for s in SC[2:]:whoosh(s*B,.10)
# last hit rings out
add(L,np.exp(-np.arange(int(2.4*R))/R*2.2)*stab([220,261.6,329.6,440],2.4,4000)*1.0,(NB-4)*B,.12);sub(NB-4,.5);crash(NB-4,.12)
M=np.tanh(1.1*(DR*.8+L*1.15+FX))*.62
vo=np.zeros(N)
for id,at in json.load(open('voice.json')).items():
    x,r=sf.read(f'vo/{id}.wav');n=int(len(x)*R/r);x=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x);x=x+.35*flt(x,'high',2800);x*=.17/np.sqrt((x[abs(x)>.02]**2).mean());x=np.tanh(x*1.2)/1.2;i=int(at*R);vo[i:i+n]+=x
act=np.convolve((abs(vo)>.01).astype(float),np.ones(6000)/6000,'same').clip(0,1);M*=(1-.55*act)[:,None];M+=vo[:,None]
M[-int(.4*R):]*=np.linspace(1,0,int(.4*R))[:,None];print('peak',abs(M).max(),D);wavfile.write('launch.wav',R,(np.clip(M/max(1,abs(M).max()/.96),-1,1)*32767).astype(np.int16))
