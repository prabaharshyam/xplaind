"""VID-1, batch 1 (25 Dec 2026): every number the four evaluation science videos show that is not printed in the lesson.
Fixed seeds, numpy only, about 15 seconds: python3 docs/plans/explainer-videos/batch-1-numbers.py"""
import numpy as np
from math import comb, sqrt, erf
P=lambda z:2*(1-.5*(1+erf(abs(z)/sqrt(2))))
def binom_two_sided(k,n): return min(1,2*sum(comb(n,i) for i in range(0,min(k,n-k)+1))/2**n)
print("== eval-statistics")
print("se 80% n=200", sqrt(.8*.2/200), "ci", .8-1.96*sqrt(.16/200), .8+1.96*sqrt(.16/200))
print("half widths", {n:round(196*sqrt(.16/n),2) for n in(50,200,800,1000)})
print("12 v 18 p", binom_two_sided(12,30), " 8 v 26 p", binom_two_sided(8,34))
print("binom30 pmf 5..25", [round(comb(30,k)/2**30,4) for k in range(5,26)])
r=np.random.default_rng(1)
print("same system (true 80%), eight fresh sets of 200:", (r.binomial(200,.8,8)/2).tolist())
b=r.binomial(200,.8,(200000,10))/2
print("best of ten equal systems, mean best", b.max(1).mean(), "chance the best is 83+:", (b.max(1)>=83).mean())
print("kappa", (.85-.6)/.4)
rng=np.random.default_rng(0); d_=np.repeat([1,-1,0],[18,12,170])
gains=[rng.choice(d_,200).mean()*100 for _ in range(2000)]
print("bootstrap interval for the gain", np.percentile(gains,[2.5,97.5]).round(1).tolist())
print("== judge-calibration")
def k(tp,fn,fp,tn):
    n=tp+fn+fp+tn;po=(tp+tn)/n;pe=((tp+fn)*(tp+fp)+(fp+tn)*(fn+tn))/n/n
    return dict(agree=po,chance=pe,kappa=(po-pe)/(1-pe),recall=tp/(tp+fn),precision=tp/(tp+fp) if tp+fp else None)
print("before",k(24,16,10,150));print("after",k(34,6,8,152));print("always pass",k(0,40,0,160))
print("== eval-set-design")
print("n for +-5", {p:1.96**2*p*(1-p)/.05**2 for p in(.5,.8,.9)}, "+-10 at 90%",1.96**2*.09/.01)
# A team tunes on one 80-question set: each try re-rolls 8 random answers of a system that is right 71% of the time,
# so no change truly helps; it is kept when the set's score does not fall.
finals=[]
for s in range(1500):
    g=np.random.default_rng(s); a=np.zeros(80,bool); a[g.choice(80,57,False)]=True
    tr=[a.mean()]
    for t in range(60):
        c=a.copy(); i=g.choice(80,8,False); c[i]=g.random(8)<.71
        if c.sum()>=a.sum(): a=c
        tr.append(a.mean())
    finals.append(tr)
m=np.array(finals).mean(0)*100
print("mean set score by tries", {t:round(float(m[t]),1) for t in range(0,61,4)})
print("== online-experiments")
for l in(.02,.03,.05): print(l,(1.96+.84)**2*(.3*.7+(.3+l)*(.7-l))/l**2)
d=r.binomial(2000,.3,(40000,2,14)).cumsum(2)
n=2000*np.arange(1,15); p=d/n; pool=p.mean(1); z=(p[:,1]-p[:,0])/np.sqrt(2*pool*(1-pool)/n)
sig=np.abs(z)>1.96
print("A/A false alarm by number of daily looks", {j+1:round(float(sig[:,:j+1].any(1).mean()),3) for j in range(14)})
# one identical-versions test that looks like a win on day two and fades
for s in range(400):
    g=np.random.default_rng(s); q=g.binomial(2000,.3,(2,14)).cumsum(1)/n; pl=q.mean(0); zz=(q[1]-q[0])/np.sqrt(2*pl*(1-pl)/n)
    if zz[1]>2.0 and abs(zz[-1])<.5 and zz[2]<1.96 and (q[1]-q[0])[1]>.02:
        print("seed",s,"lift by day",[round(x,1) for x in (100*(q[1]-q[0])).tolist()],"z2",zz[1],"p",P(zz[1]),"rates d2",q[:,1],"end",q[:,-1]); break
se=sqrt(.301*.699/28000+.326*.674/28000); print("lift ci",.025-1.96*se,.025+1.96*se)
