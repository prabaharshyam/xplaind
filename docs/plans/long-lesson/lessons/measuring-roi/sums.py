"""The four lines of the sheet, the three cases, and what was measured."""
def month(share, saved, avoided, run, hours, n=3900, err=78): return n*share*saved/60*30 + err*avoided*80 - run - hours*90
for k, a in {"bad": (.8,1.5,.25,125,8), "normal": (.9,2,.5,100,4), "good": (.95,2.5,.7,90,2), "only mistakes worse": (.9,2,.25,100,4), "only minutes": (.9,1.5,.5,100,4), "only share": (.8,2,.5,100,4), "only mending": (.9,2,.5,100,8)}.items():
    m = month(*a); print(k, round(m), "payback", round(8100/m, 2), "ROI", round((12*m-8100)/8100, 2))
print("hours", 3510*2/60, "errors", 39*80, "| AI a month", 3900*(2000*.1+400*.5)/1e6)
print("measured", round(96*30 + 43*80 - 107 - 450))
