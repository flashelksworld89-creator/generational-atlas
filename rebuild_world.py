"""Regenerate World History contacts with pyswisseph 2.10.3.2, numpy and scipy.
Run from the repository root. Use --write to replace computed JSON after review.
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path
import numpy as np
from scipy.optimize import brentq
import swisseph as swe

swe.set_sid_mode(swe.SIDM_LAHIRI)
flags = swe.FLG_MOSEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED
epoch = dt.datetime(1773, 1, 1)
stop = (dt.datetime(2081, 1, 1) - epoch).days
jd = swe.julday(1773, 1, 1, 0)
bodies = [swe.JUPITER, swe.SATURN, swe.URANUS, swe.NEPTUNE, swe.PLUTO, swe.MEAN_NODE]
# Exclude passes belonging to the starting revolution using roughly half an orbit.
exclude = [2100, 5200, 15000, 29000, 44000, 3300]

def position(t, j):
    return swe.calc_ut(jd + float(t), bodies[j], flags)[0]

def snapshot(t, k, direction=''):
    stamp = (epoch + dt.timedelta(days=float(t), seconds=.5)).isoformat(timespec='seconds')
    return [stamp+'Z', k, direction, *[round(position(t, j)[0], 7) for j in range(6)]]

def wrap(x):
    return (x + 180) % 360 - 180

def generate(records):
    dates = {r[0] for r in records if re.fullmatch(r'\d{4}-\d\d-\d\d', r[0])}
    origins = {d: (dt.datetime.fromisoformat(d)-epoch).days+.5 for d in sorted(dates)}
    result = {d:[snapshot(t,-1)] for d,t in origins.items()}
    result['conjunctions'] = []
    for j in range(7):
        def value(t, slot=0):
            if j == 6:
                return position(t,0)[slot]-position(t,1)[slot]
            return position(t,j)[slot]

        # Split daily intervals at stations to retain both close crossings.
        days = np.arange(stop+1)
        speeds = np.array([value(t,3) for t in days])
        stations = [brentq(lambda t:value(t,3), i, i+1)
                    for i in np.flatnonzero(speeds[:-1]*speeds[1:] < 0)]
        times = np.sort(np.r_[days,stations])
        positions = np.array([value(t) for t in times])
        for name, origin in (origins.items() if j < 6 else [('conjunctions',0)]):
            for k in ([5,-2] if j == 5 else [j]):
                target = 0 if j == 6 else value(origin)+(180 if k == -2 else 0)
                delta = wrap(positions-target)
                crossing = (delta[:-1]*delta[1:] <= 0) & (abs(np.diff(delta)) < 2)
                previous = -1
                for i in np.flatnonzero(crossing):
                    t = brentq(lambda t:wrap(value(t)-target), times[i], times[i+1])
                    if t == previous or t >= stop:
                        continue
                    previous = t
                    if 0 <= k < 6 and abs(t-origin) < exclude[k]:
                        continue
                    direction = '' if j == 6 else ('R' if value(t,3) < 0 else 'D')
                    result[name].append(snapshot(t,k,direction))
    for group in result.values():
        group.sort(key=lambda e:(e[1]!=-1,e[0]))
    return result

if __name__ == '__main__':
    path = Path('global-history.js')
    header,old,ui = path.read_text().split('\n',2)
    data = generate(json.loads(header.split('=',1)[1].rstrip(';')))
    if '--write' in sys.argv:
        path.write_text(header+'\nconst worldCycles='+json.dumps(data,separators=(',',':'))+';\n'+ui)
    elif data != json.loads(old.split('=',1)[1].rstrip(';')):
        sys.exit('Computed data differs from global-history.js')
    print(sum(map(len,data.values())), 'snapshots')
