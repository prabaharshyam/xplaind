import sys,json,re,numpy as np,soundfile as sf
from kokoro import KPipeline
# Words the voice reads wrongly, with the sounds spelled out. Print x[1] to see how a line is read.
FIX=[["\\bIT\\b", "[IT](/ˌItˈi/)"], ["\\bAI\\b", "[AI](/ˌAˈI/)"], ["\\bGitHub\\b", "[GitHub](/ɡˈɪthˌʌb/)"], ["\\btheory\\b", "[theory](/θˈiəɹi/)"], ["\\bresume\\b", "[resume](/ɹˈɛzəmˌA/)"], ["\\bread logs\\b", "[read](/ɹˈid/) logs"], ["\\bXplaind\\b", "[Xplaind](/ɪksplˈAnd/)"]]
def fix(t):
    for a,b in FIX:t=re.sub(a,b,t)
    return t
p=KPipeline(lang_code="a",repo_id="hexgrad/Kokoro-82M")
def say(t,**k):
    for x in p(t,**k):print("  ",x[1]);yield x
for l in json.load(open(sys.argv[1])):
    a=np.concatenate([x[2].numpy() for x in say(fix(l["say"]),voice=l["v"],speed=l.get("s",1.06))])
    nz=np.where(abs(a)>0.008)[0]; a=a[max(0,nz[0]-600):nz[-1]+1800]
    sf.write(f'{sys.argv[2]}/{l["id"]}.wav',a,24000); print(l["id"],round(len(a)/24000,2),flush=True)
