import json, re, sys, time, urllib.request, urllib.parse, html, os
OUT = os.path.dirname(os.path.abspath(__file__))
UA = 'GamedayRecordCheck/1.0 (personal hobby project)'
SPECIAL = {'miss': 'Ole Miss Rebels', 'ncst': 'NC State Wolfpack', 'pitt': 'Pittsburgh Panthers', 'mia': 'Miami Hurricanes',
           'usc': 'USC Trojans', 'ucf': 'UCF Knights', 'byu': 'BYU Cougars', 'tcu': 'TCU Horned Frogs', 'smu': 'SMU Mustangs',
           'lsu': 'LSU Tigers', 'tamu': 'Texas A&M Aggies', 'ucla': 'UCLA Bruins', 'hou': 'Houston Cougars', 'm-oh': 'Miami RedHawks'}
SECS = {'py': 'Passing yards', 'ptd': 'Passing touchdowns', 'ry': 'Rushing yards', 'rtd': 'Rushing touchdowns',
        'recy': 'Receiving yards', 'rtd2': 'Receiving touchdowns'}
cache = {}

def get(title, depth=0):
    if title in cache: return cache[title]
    url = 'https://en.wikipedia.org/wiki/Special:Export/' + urllib.parse.quote(title.replace(' ', '_'))
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            raw = urllib.request.urlopen(req, timeout=40).read().decode('utf8')
            break
        except Exception as e:
            code = getattr(e, 'code', None)
            time.sleep(60 if code == 429 else 10)
    else:
        cache[title] = ''; return ''
    time.sleep(1.5)
    m = re.search(r'<text[^>]*>(.*?)</text>', raw, re.S)
    t = html.unescape(m.group(1)) if m else ''
    r = re.match(r'\s*#REDIRECT\s*\[\[([^\]|#]+)', t, re.I)
    if r and depth < 3: t = get(r.group(1), depth + 1)
    cache[title] = t
    return t

def clean(c):
    c = re.sub(r'<ref[^>]*/>', '', c); c = re.sub(r'<ref[^>]*>.*?</ref>', '', c, flags=re.S)
    c = re.sub(r'\{\{[^{}]*\}\}', '', c); c = re.sub(r"'''?", '', c); c = re.sub(r'style="[^"]*"\s*\|', '', c)
    return c.strip()

def link(c):
    m = re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]', c)
    if m: return m.group(1).strip(), (m.group(2) or m.group(1)).strip()
    t = re.sub(r'\[\[|\]\]', '', clean(c)); return None, t.strip()

def years(c):
    ys = re.findall(r'(?<!\d)(19\d\d|20\d\d)(?!\d)', re.sub(r'\[\[[^|\]]*\|', '', c))
    ys = sorted(set(ys))
    if not ys: return ''
    return ys[0] if len(ys) == 1 else ys[0] + '–' + ys[-1][2:]

def tables(sec):
    out = {}
    for tb in re.split(r'\n\{\|', sec)[1:]:
        cap = re.search(r'\|\+\s*([^\n]+)', tb)
        cap = (cap.group(1).strip().lower() if cap else '')
        kind = 'c' if 'career' in cap else 's' if 'season' in cap else 'g' if 'game' in cap else None
        if not kind: continue
        rows = []
        for row in re.split(r'\n\|-[^\n]*', tb.split('\n|}')[0])[1:]:
            row = row.strip()
            if not row.startswith('|') or row.startswith('|+'): continue
            cells = [x for x in re.split(r'\|\|', row.lstrip('|'))]
            if len(cells) == 1: cells = [x for x in re.split(r'\n\|', row.lstrip('|'))]
            if len(cells) < 4: continue
            v = re.sub(r'[^\d]', '', clean(cells[2]).split('.')[0])
            if not v: continue
            tgt, nm = link(cells[1])
            rows.append({'v': int(v), 'tgt': tgt, 'nm': nm, 'y': years(cells[3])})
        if rows: out[kind] = rows
    return out

def section(text, name):
    m = re.search(r'\n=+\s*' + re.escape(name) + r'\s*=+\s*\n(.*?)(?=\n=+[^=\n]+=+\s*\n)', text, re.S | re.I)
    return m.group(1) if m else ''

def confirm(e, kind, key):
    """second source: the holder's own Wikipedia article must show the same number"""
    if not e['tgt']: return False
    t = get(e['tgt'])
    if not t: return False
    v = e['v']; fv = f'{v:,}'
    tok = re.compile(r'(?<![\d,.])(' + re.escape(fv) + '|' + str(v) + r')(?![\d,])')
    rows = re.split(r'\n\|-|\n', t)
    if kind == 's':
        y = e['y'][:4]
        for r in rows:
            if y in r and tok.search(r): return True
    else:
        for r in rows:
            if re.search(r'career|total', r, re.I) and tok.search(r): return True
    if v >= 1000 and (fv in t): return True
    if re.search(r'(?<![\d,])' + str(v) + r'\s+(career\s+)?(passing\s+|rushing\s+|receiving\s+)?(touchdown|TD|yard)', t, re.I): return True
    return False

def main(ids):
    sys.path.insert(0, '/home/user/Gameday')
    res = {}
    teams = json.load(open(os.path.join(OUT, 'teams.json')))
    path = os.path.join(OUT, 'srec_out.json')
    if os.path.exists(path): res = json.load(open(path))
    for tid in ids:
        if tid in res: continue
        t = teams[tid]; prog = SPECIAL.get(tid, t['n'] + ' ' + t['m'])
        text = get(prog + ' football statistical leaders')
        rec = {'page': prog + ' football statistical leaders', 's': {}, 'c': {}, 'miss': []}
        if not text:
            rec['err'] = 'no page'; res[tid] = rec; json.dump(res, open(path, 'w'), indent=0); print(tid, 'NO PAGE', flush=True); continue
        for key, name in SECS.items():
            tb = tables(section(text, name))
            for kind in ('s', 'c'):
                rows = tb.get(kind)
                if not rows: rec['miss'].append(kind + key + ':notable'); continue
                top = max(r['v'] for r in rows); hold = [r for r in rows if r['v'] == top]
                ok = all(confirm(h, kind, key) for h in hold)
                ent = [top, ' / '.join(h['nm'] for h in hold), ' / '.join(h['y'] for h in hold)]
                if ok: rec[kind][key] = ent
                else: rec['miss'].append(kind + key + ':' + json.dumps(ent))
        res[tid] = rec
        json.dump(res, open(path, 'w'), indent=0)
        print(tid, len(rec['s']) + len(rec['c']), 'confirmed', rec['miss'], flush=True)
    print('ALL DONE', flush=True)

if __name__ == '__main__':
    main(sys.argv[1].split(','))
