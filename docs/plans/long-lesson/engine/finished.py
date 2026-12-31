"""final check of a finished film: python vis.py film.mp4 lesson"""
import subprocess,sys,json,os,re,numpy as np,tempfile
f,L=sys.argv[1:3]
p=json.loads(subprocess.run(['ffprobe','-v','error','-print_format','json','-show_format','-show_streams',f],capture_output=True,text=True).stdout)
v=[s for s in p['streams'] if s['codec_type']=='video'][0]; a=[s for s in p['streams'] if s['codec_type']=='audio'][0]
print(L, v['width'],v['height'],v['avg_frame_rate'],'dur v',v['duration'],'a',a['duration'],'MB',round(int(p['format']['size'])/1e6,1))
W,H=480,270; r=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-vf',f'fps=2,crop=300:44:1560:1008,scale=300:44','-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
ref=None;n=0;bad=[]
while True:
    b=r.stdout.read(300*44)
    if len(b)<300*44: break
    x=np.frombuffer(b,np.uint8).reshape(44,300).astype(float)
    if ref is None: ref=x
    d=np.abs(x-ref); 
    if (d>70).sum()>25: bad.append(n/2)
    n+=1
print('corner address looked at on',n,'frames, different on',len(bad),bad[:20])
