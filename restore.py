"""Merge verified, newer public snapshots into the checkout before publishing."""
import datetime as dt
import gzip
import json
import math
from pathlib import Path
import re
import time
import urllib.request

ROOT = 'https://lenthangtai.github.io/poe2-atlas/'
def read(key):
    return json.loads(gzip.decompress(Path(key+'.bin').read_bytes()))

def save(key, data):
    path = Path(key+'.bin')
    raw = json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode()
    temp = path.with_suffix('.partial')
    temp.write_bytes(gzip.compress(raw,3,mtime=0))
    temp.replace(path)

def previous(key):
    with urllib.request.urlopen(ROOT+key+'.bin?v='+str(int(time.time())),timeout=20) as res:
        if not res.geturl().startswith(ROOT): raise ValueError('Unexpected host')
        raw = res.read(8_000_001)
    if len(raw)>8_000_000: raise ValueError('Snapshot too large')
    import io
    with gzip.GzipFile(fileobj=io.BytesIO(raw)) as f:
        data=f.read(40_000_001)
    if len(data)>40_000_000: raise ValueError('Unpacked snapshot too large')
    return json.loads(data)

def merge_prices(base, incoming, leagues, kinds):
    count=0
    for league, groups in incoming.items():
        if league not in leagues or not isinstance(groups,dict):continue
        for kind,rows in groups.items():
            if kind not in kinds or not isinstance(rows,list) or not rows:continue
            try:
                stamp=dt.datetime.fromisoformat(rows[0]['captured'])
                if stamp>dt.datetime.now(dt.timezone.utc)+dt.timedelta(minutes=10):continue
                old=base.get(league,{}).get(kind,[])
                if old and dt.datetime.fromisoformat(old[0]['captured'])>=stamp:continue
                if not all(row['grp']==kind and row['league']==league and row['captured']==rows[0]['captured']
                    and row['source'].startswith('https://poe.ninja/') and isinstance(row['name'],str)
                    and math.isfinite(row['divine']) and row['divine']>0 for row in rows):continue
            except (ValueError,TypeError,KeyError,AttributeError):continue
            base.setdefault(league,{})[kind]=rows
            count+=1
    return count

def merge_guides(base, incoming):
    index={g['url']:g for g in base['items']}
    count=0
    for g in incoming['items']:
        if g.get('provider')!='Maxroll' or not re.fullmatch(r'https://maxroll\.gg/poe2/build-guides/[a-z0-9-]+',g.get('url','')):continue
        if not re.fullmatch(r'https://maxroll\.gg/poe2/planner/[a-z0-9]+',g.get('planner','')):continue
        old=index.get(g['url'])
        if old and (not old.get('planner') or old['date']>g['date'] or old==g):continue
        if not g.get('phases') or not all(p.get('steps') and p.get('trees') and p.get('sets') for p in g['phases']):continue
        if not any(t.get('nodes') for p in g['phases'] for t in p['trees']):continue
        index[g['url']]=g
        count+=1
    if count:
        base['items']=list(index.values())
        base['revision']=dt.datetime.now(dt.timezone.utc).isoformat()
    return count

if __name__=='__main__':
    for key in ['quotes','guides28']:
        try:
            base=read(key)
            prior=previous(key)
            if key=='quotes':
                info=read('names')
                changed=merge_prices(base,prior,read('market'),info['exchange']+info['listed'])
            else:changed=merge_guides(base,prior)
            if changed:save(key,base)
            print('Restored',key,changed)
        except Exception as exc:
            print('Kept checkout',key,type(exc).__name__)
