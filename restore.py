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
        if old and any('rotations' in phase for phase in old.get('phases',[])) and not all('rotations' in phase for phase in g['phases']):
            continue
        if old and 'authorFilters' in old and 'authorFilters' not in g:
            g=dict(g,authorFilters=old['authorFilters'])
            if old==g:continue
        index[g['url']]=g
        count+=1
    if count:
        base['items']=list(index.values())
        base['revision']=dt.datetime.now(dt.timezone.utc).isoformat()
    return count


NEWS_URL = 'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=2694490&count=24&maxlength=1&feeds=steam_community_announcements'
NEWS_HOSTS = {'steamstore-a.akamaihd.net','store.steampowered.com','steamcommunity.com','www.pathofexile.com','pathofexile2.com'}

def headlines(raw, now):
    from urllib.parse import urlsplit
    if raw.get('appid') != 2694490:
        raise ValueError('Wrong game')
    rows = {}
    for item in raw.get('newsitems', []):
        if item.get('feedname') != 'steam_community_announcements':
            continue
        url = item.get('url', '')
        target = urlsplit(url)
        if target.scheme != 'https' or target.netloc not in NEWS_HOSTS:
            continue
        title = ' '.join(str(item.get('title') or '').split())[:240]
        date = dt.datetime.fromtimestamp(int(item['date']),dt.timezone.utc)
        if title and date <= now + dt.timedelta(minutes=5):
            rows[url] = dict(title=title,url=url,date=date.isoformat(timespec='seconds'))
    if not rows:
        raise ValueError('No official announcements')
    return sorted(rows.values(),key=lambda r:r['date'],reverse=True)[:24]

def refresh_news():
    import os
    base = read('news')
    now = dt.datetime.now(dt.timezone.utc)
    stamp = now.isoformat(timespec='seconds')
    try:
        old = previous('news')
        if old['status']['captured'] > base['status']['captured'] and old['items']:
            rows = headlines(dict(appid=2694490,newsitems=[
                dict(title=i['title'],url=i['url'],date=dt.datetime.fromisoformat(i['date']).timestamp(),
                     feedname='steam_community_announcements') for i in old['items']]),now)
            base['items'] = rows
            base['status']['captured'] = old['status']['captured']
    except Exception as err:
        print('Using bundled news fallback',type(err).__name__)
    status = base['status']
    status.update(attempt=stamp,commit=os.environ.get('GITHUB_SHA','')[:8])
    try:
        with urllib.request.urlopen(NEWS_URL,timeout=15) as response:
            rows = headlines(json.loads(response.read(2000000))['appnews'],now)
        if base['items'] and rows[0]['date'] < base['items'][0]['date']:
            raise ValueError('Outdated feed')
        if len(rows) < min(8,len(base['items'])):
            raise ValueError('Incomplete feed')
        base['items'] = rows
        status.update(captured=stamp,error=None,details=str(len(rows))+' official announcements')
    except Exception as err:
        status['error'] = type(err).__name__
    save('news',base)
    print('News',len(base['items']),status['captured'],status['error'])

if __name__=='__main__':
    refresh_news()
    try:
        old_watch = previous('forge-watch')
        if old_watch.get('rows') and old_watch['attempt'] > read('forge-watch')['attempt']:
            save('forge-watch',old_watch)
    except Exception as exc:
        print('Keeping bundled craft snapshot',type(exc).__name__)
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
