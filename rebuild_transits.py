"""Build Lahiri sign and nakshatra passages with pyswisseph, scipy and numpy."""
import datetime as dt
import json
from pathlib import Path

import numpy as np
from scipy.optimize import brentq
import swisseph as swe

swe.set_sid_mode(1)
epoch = dt.datetime(1773, 1, 1)
end = (dt.datetime(2081, 1, 1) - epoch).days
jd = swe.julday(1773, 1, 1, 0)
flags = swe.FLG_MOSEPH | swe.FLG_SIDEREAL | 256  # include speed
# Units of 3 degrees 20 minutes. Sign and nakshatra edges coincide every 120 degrees.
edges = sorted(set(range(0,108,9)) | set(range(0,108,4)))

def pos(t, j):
    return tuple(swe.calc_ut(jd + float(t), j+5, flags)[0])

def build(j):
    days = np.arange(end + 1)
    grid = np.array([pos(t,j)[::3] for t in days])
    x, speed = grid.T
    stations = [brentq(lambda t: pos(t,j)[3], i, i+1)
                for i in np.flatnonzero(speed[:-1]*speed[1:]<0)]
    times = np.r_[days,stations]
    order = times.argsort()
    values = np.r_[x,[pos(t,j)[0] for t in stations]][order]
    times = times[order]
    passages = [[0, int(x[0]*.3), 0]]
    for edge in (sorted(set(edges) | set(range(2,108,4))) if j == 5 else edges):
        def distance(lon):
            return (lon - edge*10/3 + 180)%360-180
        gap = distance(values)
        for i in np.flatnonzero((gap[:-1]*gap[1:]<=0) & (abs(np.diff(gap))<1)):
            t = brentq(lambda u: distance(pos(u,j)[0]), times[i], times[i+1])
            direction = 1 if gap[i+1]>gap[i] else -1
            passages.append([round(t*86400), edge if direction==1 else (edge-1)%108, direction])
    passages.sort()
    for a,b in zip(passages,passages[1:]+[[end*86400]]):
        assert a[0]<b[0]
        mid = int(pos((a[0]+b[0])/172800,j)[0]*.3)
        assert (a[1]//9,a[1]//4)==(mid//9,mid//4)
    return passages

if __name__ == '__main__':
    tracks = [build(j) for j in range(6)]
    tracks.append([[t,(k+54)%108,d] for t,k,d in tracks[5]])
    Path('transits.js').write_text('const passages='+json.dumps(tracks,separators=(',',':'))+';\n')
