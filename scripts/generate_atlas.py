import json, swisseph as s
from datetime import datetime, timedelta, timezone
s.set_sid_mode(s.SIDM_LAHIRI)
flags=s.FLG_MOSEPH|s.FLG_SIDEREAL|s.FLG_SPEED
ids={'Jupiter':s.JUPITER,'Saturn':s.SATURN,'Uranus':s.URANUS,'Neptune':s.NEPTUNE,'Pluto':s.PLUTO,'Rahu':s.MEAN_NODE}
def pos(t,p):
    if p=='Ketu': return (pos(t,'Rahu')+180)%360
    return s.calc_ut(t,ids[p],flags)[0][0]
def delta(t,p,target): return (pos(t,p)-target+180)%360-180
def crossings(p,target,a,b):
    x=a; u=delta(x,p,target)
    while x<b:
        y=min(x+1,b); v=delta(y,p,target)
        if u*v<0 and abs(u-v)<180:
            l,r=x,y
            for _ in range(40):
                m=(l+r)/2
                if delta(l,p,target)*delta(m,p,target)<=0:r=m
                else:l=m
            yield (l+r)/2
        x,u=y,v
def jd(y,m,d):return s.julday(y,m,d,0)
def stamp(t):
    return (datetime(2000,1,1,12,tzinfo=timezone.utc)+timedelta(days=t-2451545)).isoformat()
def snapshot(t):return {p:round(pos(t,p),8) for p in [*ids,'Ketu']}
start=list(crossings('Pluto',270,jd(1772,1,1),jd(1775,1,1)))[-1]
end=list(crossings('Pluto',300,jd(2038,1,1),jd(2042,1,1)))[-1]
axis=pos(start,'Rahu')
origins=[start,*crossings('Rahu',axis,start+1,end)]
names='Sovereignty Discovery Ingenuity Advancement Unity Liberation Foundation Renaissance Expansion Ascension Empowerment Innovation Connection Transformation Visionary'.split()
generations=[]
for i,t in enumerate(origins):
    events=[]
    for p in ids:
        for target,kind in [(pos(t,p),'return')]+([( (axis+180)%360,'opposite')] if p=='Rahu' else []):
            for q in crossings(p,target,t+1,end):
                events.append({'planet':p,'kind':kind,'date':stamp(q),'positions':snapshot(q)})
    events.sort(key=lambda e:e['date'])
    generations.append({'name':names[i] if i<len(names) else str(i+1),'origin':stamp(t),'positions':snapshot(t),'events':events})
with open('atlas-v2.json','w') as f:json.dump({'start':stamp(start),'end':stamp(end),'method':'Swiss Ephemeris Moshier Lahiri mean nodes','generations':generations},f,separators=(',',':'))
