import subprocess,sys,numpy as np
"""frames that are almost bare paper, and how long pictures stay the same"""
f=sys.argv[1]; W,H=320,180
r=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-vf',f'fps=10,scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
p=None;n=0;bl=[];still=0;st=[]
while True:
    b=r.stdout.read(W*H)
    if len(b)<W*H: break
    x=np.frombuffer(b,np.uint8).reshape(H,W).astype(int); y=x[26:164]
    if (y<225).mean()<.004: bl.append(n/10)
    if p is not None and np.abs(x-p).max()<8: still+=1
    else:
        if still>40: st.append((round((n-still)/10,1),still/10))
        still=0
    p=x;n+=1
def runs(a):
    o=[]
    for t in a:
        if o and t-o[-1][1]<.15: o[-1][1]=t
        else: o.append([t,t])
    return [(a,round(b-a+.1,1)) for a,b in o]
print('bare',[q for q in runs(bl) if q[1]>=.3],'\nstill over 4 s',st)
