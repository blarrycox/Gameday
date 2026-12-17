import json, os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import srec
D = os.path.dirname(os.path.abspath(__file__))
recs = json.load(open(os.path.join(D, 'conf.json')))
out = []
def art(nm):
    for t in (nm, nm + ' (American football)', nm + ' (running back)', nm + ' (wide receiver)', nm + ' (quarterback)'):
        x = srec.get(t)
        if x and not re.search(r'may (also )?refer to', x[:3000]) and re.search(r'football', x[:6000], re.I): return t
    return None
for r in recs:
    nms = [n.strip() for n in r['nm'].split('/')]; ys = [y.strip() for y in r['y'].split('/')]
    res = []
    for i, n in enumerate(nms):
        t = art(n)
        y = ys[i] if i < len(ys) else ys[0]
        ok = bool(t) and srec.confirm({'tgt': t, 'v': r['v'], 'y': y[:4]}, r['t'], r['k'])
        res.append([n, t, ok])
    r['art'] = res; out.append(r)
    print(r['sc'], r['t'], r['k'], r['v'], res, flush=True)
json.dump(out, open(os.path.join(D, 'conf_out.json'), 'w'), indent=0)
print('ALL DONE')
