import re,sys,os
sys.path.insert(0,'/home/user/xplaind/docs/plans/long-lesson/engine')
from kit import *
s=open(os.environ['FILM_LESSON']+'/scenes.py').read()
bad=0
for m in set(re.findall(r'"([a-z]\d\d(?:[<>])?(?::[^"]*)?)"',s)):
    try: at(m)
    except Exception as e: print(m,repr(e)[:90]); bad+=1
print('bad',bad)
