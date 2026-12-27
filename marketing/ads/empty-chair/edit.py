import json,sys,subprocess,os,numpy as np
from PIL import Image
S=json.load(open('shots.json'));W,H=1080,1920;NF=672
capt=[('hook',.6,2.05),('c0',2.4,4.7),('c1',5.8,7.3),('c2',8.0,10.6),('c3',11.15,12.55),('c4',12.6,13.8),('c5',13.85,15.7),('c6',16.6,18.5),('c7',18.55,20.4),('c8',21.55,23.55)]
P={n:Image.open(f'cap/{n}.png') for n in[c[0] for c in capt]+['end']}
def src(s,f):
    if s=='s3':return min(f,52)
    if s.startswith('s4'):return min(f//2*2,26 if s=='s4c' else 24)
    if s=='s5':return min(28,max(13,f))
    if s=='s6':return 17 if 16<=f<=19 else 0
    if s=='s7':return 0
    if s=='s8a':return f if 9<=f<=14 else 0
    if s=='s9':return f%53
    return f
PUSH=dict(s3=(1,1.035),s4a=(1.02,1.05),s4b=(1.03,1.06),s4c=(1.04,1.07),s5=(1,1.05),s6=(1,1.05),s7=(1.02,1.09),s8a=(1,1.04),s9=(1,1.09))
yy,xx=np.mgrid[0:H,0:W];VG=(1-.30*(((xx/W-.5)/.75)**2+((yy/H-.5)/.72)**2).clip(0,1))[...,None].astype(np.float32);rng=np.random.default_rng(1);GR=[rng.normal(0,2.1,(H,W,1)).astype(np.float32) for _ in range(8)]
def coef(dst,sw,sh):
    s=[(0,sh),(sw,sh),(sw,0),(0,0)];A=[];B=[]
    for (x,y),(u,v) in zip(dst,s):A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float))
cache={}
def load(fn):
    if fn not in cache:
        if len(cache)>6:cache.clear()
        cache[fn]=Image.open(fn).convert('RGB').resize((W,H),Image.LANCZOS)
    return cache[fn]
def frame(n):
    t=n/24;s=next(k for k,(a,b) in S.items() if round(a*24)<=n<round(b*24));a,b=S[s];f=n-round(a*24);im=load(f'fr/{s}_{src(s,f):04d}.jpg')
    if s in('s6','s7'):
        sc=Image.open(f'scr/{s}_{f:04d}.jpg').convert('RGB')
        if s=='s6':sc=Image.eval(sc,lambda v:int(v*.93))
        q=[(x*W,(1-y)*H) for x,y in json.load(open(s+'_quad.json'))];c=coef(q,sc.width,sc.height);wp=sc.transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC);mk=Image.new('L',sc.size,255).transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC);im=im.copy();im.paste(wp,(0,0),mk)
    if s in PUSH:
        z=PUSH[s][0]+(PUSH[s][1]-PUSH[s][0])*f/max(1,round((b-a)*24)-1);w,h=W/z,H/z;cx,cy=W/2,H*(.42 if s in('s6','s7') else .5);x0,y0=(W-w)/2,(H-h)*(cy/H);im=im.transform((W,H),Image.EXTENT,(x0,y0,x0+w,y0+h),Image.BICUBIC)
    A=np.asarray(im,np.float32)
    if s in('s2','s3'):A=255*(A/255)**(.80 if s=='s3' else .88)
    A=A*VG+GR[n%8]
    if t>=23.9:A*=1-.62*min(1,(t-23.9)/.3)
    im=Image.fromarray(A.clip(0,255).astype(np.uint8))
    for c,x,y in capt+[('end',24.0,99)]:
        if x<=t<y:
            k=min(1,(t-x)/.12+.25);p=P[c]
            if k<1:p=p.copy();p.putalpha(p.getchannel('A').point(lambda v:int(v*k)))
            im.paste(p,(0,0),p)
    return im
if len(sys.argv)>1 and sys.argv[1]=='still':
    ns=[int(float(x)*24) for x in sys.argv[3:]];o=Image.new('RGB',(len(ns)*300,533))
    for i,n in enumerate(ns):o.paste(frame(n).resize((296,526)),(i*300+2,3))
    o.save(sys.argv[2]);sys.exit()
os.makedirs('out',exist_ok=True)
def enc(fn,h):return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{h}','-r','24','-i','-','-i','film.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=14','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-t','28',fn],stdin=subprocess.PIPE)
a=enc('out/empty-chair-reel-9x16.mp4',1920);b=enc('out/empty-chair-feed-4x5.mp4',1350)
for n in range(NF):
    im=frame(n);a.stdin.write(im.tobytes());b.stdin.write(im.crop((0,285,W,1635)).tobytes())
for p in(a,b):p.stdin.close();p.wait()
print('done')
