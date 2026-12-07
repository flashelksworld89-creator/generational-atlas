import swisseph as s
import json, math
from datetime import datetime, timedelta
s.set_sid_mode(s.SIDM_LAHIRI)
flags=s.FLG_MOSEPH|s.FLG_SIDEREAL|s.FLG_SPEED
ids=[s.JUPITER,s.SATURN,s.URANUS,s.NEPTUNE,s.PLUTO,s.MEAN_NODE,s.MEAN_NODE]
start=s.julday(1865,1,1,0)
end=s.julday(2081,1,1,0)
def pos(t,p):
    a=s.calc_ut(t,ids[p],flags)[0]
    return ((a[0]+(180 if p==6 else 0))%360,a[3])
def diff(a,b): return (a-b+180)%360-180
def iso(t): return (datetime(1865,1,1)+timedelta(days=t-start)).isoformat(timespec='seconds')+'Z'
origins=[s.julday(1865+18*i,1,1,0) for i in range(12)]
out=[]
for p in range(7):
    targets=[pos(t,p)[0] for t in origins]
    step=180 if p>=5 else 360
    rows=[[] for _ in origins]
    t=start
    prev=pos(t,p)[0]
    u=prev
    anchors=[None]*12
    while t<end:
        nt=min(t+0.5,end)
        v=pos(nt,p)[0]
        nu=u+diff(v,prev)
        for i,o in enumerate(origins):
            if t<=o<nt: anchors[i]=u+diff(targets[i],prev)
            a=anchors[i]
            if a is None: continue
            for k in range(math.ceil((min(u,nu)-a)/step),math.floor((max(u,nu)-a)/step)+1):
                if k==0 or (p>=5 and k>0) or (p<5 and k<0): continue
                goal=a+k*step
                if not min(u,nu)<=goal<=max(u,nu): continue
                lo,hi=t,nt
                for _ in range(35):
                    m=(lo+hi)/2
                    q=u+diff(pos(m,p)[0],prev)
                    if (q<goal)==(nu>u): lo=m
                    else: hi=m
                root=(lo+hi)/2
                if root<=o or root>=end: continue
                date=iso(root)
                if rows[i] and rows[i][-1]['date']==date: continue
                longitude,speed=pos(root,p)
                rows[i].append(dict(date=date,cycle=abs(k),longitude=longitude,direction='R' if speed<0 else 'D',rahu=pos(root,5)[0],saturn=pos(root,1)[0]))
        t,prev,u=nt,v,nu
    out.append([dict(origin=iso(o),longitude=targets[i],events=rows[i]) for i,o in enumerate(origins)])
with open('returns.json','w') as f: json.dump(dict(method='Swiss Ephemeris Moshier Lahiri mean nodes; half-day brackets',planets=out),f,separators=(',',':'))
print('Events:',sum(len(x['events']) for p in out for x in p))
