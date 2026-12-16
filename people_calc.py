"""Generate people-data.js with pyswisseph 2.10.3.2 from profiles.json."""
import datetime as dt
import json
from pathlib import Path
import swisseph as swe

swe.set_sid_mode(1)
data=json.loads(Path('profiles.json').read_text())
for p in data:
    if len(p['date'])!=10:
        continue
    birth=dt.datetime.fromisoformat(p['date'])
    jd=swe.julday(birth.year,birth.month,birth.day,0)
    lat,lon=p['lat'],p['lon']
    if p.get('time'):
        h,m=map(int,p['time'].split(':'))
        west=p.get('offset')
        hours=h+m/60+(-lon/15 if west is None else west)
    else:
        # Begin the search at approximate local solar midnight.
        status,times=swe.rise_trans(jd-lon/360,0,1,(lon,lat,0.),1013.25,15.,4)
        assert status==0
        hours=(times[0]-jd)*24
        assert 3<hours+lon/15<10
    p['utc']=(birth+dt.timedelta(hours=hours,seconds=.5)).isoformat(timespec='seconds')+'Z'
    t=jd+hours/24
    asc=swe.houses_ex(t,lat,lon,b'W',65536)[1][0]
    p['sky']=[[round(asc,7),False]]
    for j in range(11):
        x=swe.calc_ut(t,j,65536|256|4)[0]
        p['sky'].append([round(x[0],7),x[3]<0])
    p['sky'].append([round((x[0]+180)%360,7),True])
    if not p.get('time'):
        assert abs((asc-p['sky'][1][0]+180)%360-180)<3
Path('people-data.js').write_text('const peopleData='+json.dumps(data,ensure_ascii=False,indent=1)+';\n')
