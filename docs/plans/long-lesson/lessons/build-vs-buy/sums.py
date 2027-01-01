"""Two years of building, and what a vendor may cost before and after."""
from math import comb
n = 6000 * 21; build = {"team": 3*3*10000, "test": 4000, "security": 4000, "model": .05*n, "hosting": 450*21, "maintenance": 5000*21, "sampling": 1200*21, "migration": 15000}
t = sum(build.values()); print(build, t, "per letter", round(t/n, 2), "model share", round(build["model"]/t, 3), "people", round((90000+4000+105000+25200+15000)/t, 3))
print("before:", round((t-15000-48000)/(6000*23), 2), "| after:", round((7575-2000-19000/24)/6000, 2))
def ci(k, n, a=.025):
    f = lambda p: sum(comb(n, i)*p**i*(1-p)**(n-i) for i in range(k+1)); g = lambda p: sum(comb(n, i)*p**i*(1-p)**(n-i) for i in range(k))
    s = lambda h, v: min((abs(h(x/1e4)-v), x/1e4) for x in range(1, 9999))[1]
    return s(g, 1-a), s(f, a)
print("2 of 40:", ci(2, 40))
