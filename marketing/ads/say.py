import sys,json,numpy as np,soundfile as sf
from kokoro import KPipeline
p=KPipeline(lang_code="a",repo_id="hexgrad/Kokoro-82M")
for l in json.load(open(sys.argv[1])):
    a=np.concatenate([x[2].numpy() for x in p(l["say"],voice=l["v"],speed=l.get("s",1.06))])
    nz=np.where(abs(a)>0.008)[0]; a=a[max(0,nz[0]-600):nz[-1]+1800]
    sf.write(f'{sys.argv[2]}/{l["id"]}.wav',a,24000); print(l["id"],round(len(a)/24000,2),flush=True)
