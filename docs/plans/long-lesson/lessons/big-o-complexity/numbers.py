import time,random,math
def nested(a):
    for i in range(len(a)):
        for j in range(i+1,len(a)):
            if a[i]==a[j]: return True
    return False
def seen(a):
    s=set()
    for x in a:
        if x in s: return True
        s.add(x)
    return False
for n in (1000,2000,4000,8000,16000):
    a=random.sample(range(10**9),n); t=time.perf_counter(); nested(a); u=time.perf_counter()-t
    t=time.perf_counter(); seen(a); w=time.perf_counter()-t
    print(n, round(u,3),'s', n*(n-1)//2, 'set',round(w*1000,2),'ms')
a=random.sample(range(10**9),1000000); t=time.perf_counter(); seen(a); print('1e6 set',round(time.perf_counter()-t,2)); 
b=sorted(a); 
def bs(a,x):
    lo,hi,c=0,len(a)-1,0
    while lo<=hi:
        m=(lo+hi)//2; c+=1
        if a[m]==x: return m,c
        if a[m]<x: lo=m+1
        else: hi=m-1
    return -1,c
print(max(bs(b,x)[1] for x in random.sample(b,20000)), math.log2(1e6))
for n in (5,10,20,100,1000,40000,1000000): print(n, n*(n-1)//2)
a=random.sample(range(10**9),40000); t=time.perf_counter(); nested(a); print(40000, time.perf_counter()-t)
