"""Rebuild public Atlas data using published planners and divine-denominated prices."""
import datetime as dt
import gzip,json,math,re,time,sys
from pathlib import Path
from urllib.parse import urlencode
import requests
from bs4 import BeautifulSoup

def unpack(key):
 return json.loads(gzip.decompress(Path(key+'.bin').read_bytes()))

def write(key,value):
 data=gzip.compress(json.dumps(value,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode(),3,mtime=0)
 tmp=Path(key+'.tmp')
 tmp.write_bytes(data)
 tmp.replace(key+'.bin')

info=unpack('names')
names=info['names']
nodes={r[0] for r in unpack('tree')['nodes']}
def gem(g):
 k=g.get('id','')
 if k not in names:k=k.replace('/Gem/','/Gems/')

 return (names.get(k) or k.split('/')[-1]).replace(': {0}',': '+g['minion'] if g.get('minion') else '')
def passive(v,items):
 active={}
 def change(i,add):
  k,ws=(i,0) if isinstance(i,int) else (i['id'],i.get('set',0))
  if add:active[k]=ws
  elif k in active and (not ws or active[k]==ws):del active[k]
 for i in v['history']:
  if isinstance(i,int) or 'id' in i:change(i,True)
  else:
   for k in i.get('remove',[]):change(k,False)
   for k in i.get('add',[]):change(k,True)
 mapped={k:w for k,w in active.items() if k in nodes}
 return dict(name=v.get('name',''),nodes=[k for k,w in mapped.items() if not w],weaponNodes={str(w):[k for k,j in mapped.items() if j==w] for w in [1,2,3]},missing=len(active)-len(mapped),jewels={k:items[str(j)] for k,j in v.get('jewels',{}).items() if str(j) in items},historyCount=len(v['history']))
slots=info['slots']
def item(i):
 base=names.get(i['base'],i['base'].split('/')[-1])
 return dict(base=base,unique=i.get('unique'),ilvl=i.get('ilvl'),quality=i.get('quality'),rarity=i.get('rarity'),sockets=[names.get(s,str(s).split('/')[-1]) for s in i.get('sockets',[]) if s],stats={k:v for k,v in i.get('stats',{}).items() if v})
def rotations102(p):
 out=[]
 for r in p.get('skillRotations') or []:
  groups=[]
  for part in r.get('groups') or []:
   gems=[]
   for g in part.get('gems') or []:
    if not g or not g.get('id'):continue
    key=g['id'].split('/')[-1]
    name={'SkillGemDodgeRoll':'Dodge Roll','UniqueSkillGemHeraldOfIce':'Herald of Ice','SkillGemAscendancyCommandSandExplodeTeleport':'Kelari / Sand Explode Teleport','SkillGemAscendancyCommandFireDjinnFlameRunes':'Ruzhan / Flame Runes','SkillGemAscendancyCommandWaterDjinnGroundBurst':'Navira / Ground Burst'}.get(key) or gem(g)
    gems.append(name)
   text=(part.get('text') or '').strip()
   if gems or text:groups.append([text,gems])
  if groups:out.append([(r.get('name') or 'Skill Rotation').strip(),groups])
 return out

def profile(p,items):
 cls,asc=('Monk','') if p['class']=='DexIntFourb' and not p.get('ascendancy') else info['classes'][p['ascendancy']]
 sets=[]
 for v in p['equipment']['variants']:
  sets.append(dict(name=v.get('name',''),items={slots.get(k,k):items[str(i)] for k,i in v['items'].items() if str(i) in items}))
 steps=[]
 for v in p['skills']['steps']:
  groups=[[g for g in a.get('gems',[]) if g and g.get('id')] for a in v['skills']]
  groups=[a for a in groups if a]
  steps.append(dict(name=v.get('name',''),groups=[[gem(g) for g in a] for a in groups],levels=[[g.get('level') for g in a] for a in groups],quality=[[g.get('quality') for g in a] for a in groups]))
 return {'rotations':rotations102(p),'name':p['name'],'class':cls,'branch':asc,'level':p.get('level',1),'version':p['version'],'trees':[passive(v,items) for v in p['passives']['variants']],'sets':sets,'steps':steps}
def guide(path,x=None):
 x=x or read(path);d=x['data']
 items={k:item(v) for k,v in d['items'].items()}
 phases=[profile(p,items) for p in d['profiles']]
 return {'url':'https://maxroll.gg/poe2/build-guides/'+path.stem,'planner':'https://maxroll.gg/poe2/planner/'+x['id'],'author':x['user']['username'],'class':phases[0]['class'],'branch':phases[0]['branch'],'title':x['name'],'date':x['date'][:10],'exported':x['date'][:10],'skills':[],'variants':[],'phases':phases,'starter':x['category']=='leveling','endgame':x['category']=='endgame','patch':'Maxroll','provider':'Maxroll'}
BASE='https://maxroll.gg'
def read_remote(session,path):
 if not re.fullmatch(r'/poe2/(?:build-guides(?:/[a-z0-9-]+)?|planner/[a-z0-9]+)',path):
  raise ValueError('Invalid guide URL')
 res=session.get(BASE+path,timeout=20,allow_redirects=False)
 if res.status_code!=200:raise ValueError('HTTP '+str(res.status_code))
 return res.content.decode('utf8')
def author_filters(html):
 from bs4 import BeautifulSoup
 links={}
 for a in BeautifulSoup(html,'html.parser').select('a[href]'):
  url=a['href']
  if re.match(r'https://www\.(filterblade\.xyz/\?|pathofexile\.com/(item-filter/|account/view-profile/[^/]+/item-filters))',url):
   links.setdefault(url,a.get_text(' ',strip=True)[:75])
 return links

def published(text,session):
 from bs4 import BeautifulSoup
 soup=BeautifulSoup(text,'html.parser')
 embeds={b.get('data-poe2-profile') for b in soup.select('.poe2-embed[data-poe2-type="downloadBuildGuide"]')}
 for m in re.finditer('"plannerProfile":',text):
  p=json.JSONDecoder().raw_decode(text[m.end():])[0]
  if p and (p.get('public') or p['id'] in embeds) and p.get('game')=='poe2' and p['data'].get('profiles'):return p
 equip=soup.select_one('.poe2-embed[data-poe2-type="equipment"]')
 if not equip:raise ValueError('Missing planner')
 key=equip['data-poe2-profile']
 page=read_remote(session,'/poe2/planner/'+key)
 p=json.JSONDecoder().raw_decode(page.split('"poe2-planner-by-id":',1)[1])[0]['profile']
 if p['id']!=key:raise ValueError('Planner mismatch')
 if isinstance(p['data'],str):p['data']=json.loads(p['data'])
 return p
def market(session,small):
 groups={}
 for league in unpack('market'):
  for kind in info['exchange']+info['listed']:
   if small and kind not in ('Currency','UniqueWeapons'):continue
   listed=kind in info['listed']
   url='https://poe.ninja/poe2/api/economy/'+('stash/current/item/' if listed else 'exchange/current/')+'overview?'+urlencode(dict(league=league,type=kind))
   try:
    time.sleep(1)
    res=session.get(url,timeout=18,allow_redirects=False)
    if res.status_code in (403,429):return groups
    res.raise_for_status()
    data=res.json()
    if data['core']['primary'].lower()!='divine':continue
    catalog={str(i['id']):i.get('name') for i in data.get('items',[])}
    items={}
    captured=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    for line in data['lines']:
     ident=str(line.get('id') or '')
     v=line.get('primaryValue')
     if not ident or type(v) not in (float,int) or not math.isfinite(v) or v<=0:continue
     name=(line.get('name') if listed else catalog.get(ident)) or ''
     if not name:continue
     if listed:
      for extra in [line.get('baseType'),line.get('variant'),'Corrupted' if line.get('corrupted') else '']:
       if extra and str(extra).lower() not in name.lower():name+=' · '+str(extra)[:120]
     depth=line.get('listingCount' if listed else 'volumePrimaryValue')
     items[ident]=dict(id='live:'+league+':'+kind+':'+ident,league=league,grp=kind,name=name[:400],divine=v,depth=depth,mode='Tin rao' if listed else 'Trao đổi',source=url,captured=captured)
    if items:groups.setdefault(league,{})[kind]=sorted(items.values(),key=lambda i:-(i['depth'] or 0))
   except Exception as e:print('Skipped price group',kind,type(e).__name__)
 return groups

def maxroll(session,small):
 feed=unpack('guides28')
 entries={row['url']:row for row in feed['items']}
 html=read_remote(session,'/poe2/build-guides')
 links=list(dict.fromkeys(a['href'] for a in BeautifulSoup(html,'html.parser').select('a[href]') if re.fullmatch('/poe2/build-guides/[a-z0-9-]+',a['href'])))
 updated=0
 for link in links[:2 if small else 150]:
  time.sleep(1)
  try:
   page=read_remote(session,link)
   data=published(page,session)
   if not re.fullmatch('[a-z0-9]+',data['id']):continue
   row=guide(Path(link),data)
   row['authorFilters']=author_filters(page)
   if not row['phases'] or any(not phase[k] for phase in row['phases'] for k in ('steps','sets','trees')):continue
   old=entries.get(row['url'])
   if old and old['date']>row['date']:continue
   if old and any(t['nodes'] for p in old['phases'] for t in p['trees']) and not any(t['nodes'] for p in row['phases'] for t in p['trees']):continue
   json.dumps(row,allow_nan=False)
   entries[row['url']]=row
   updated+=1
  except Exception as err:
   print('Skipped planner',link,type(err).__name__)
   if str(err) in ('HTTP 403','HTTP 429'):break
 if updated:
  feed['items']=list(entries.values())
  feed['revision']=dt.datetime.now(dt.timezone.utc).isoformat()
  write('guides28',feed)
 return updated

if __name__=='__main__':
 small='--sample' in sys.argv
 with requests.Session() as session:
  if not small:
   try:
    import forge_watch
    forge_watch.run(session)
   except Exception as err:print('Keeping original craft descriptions',type(err).__name__)
  prices=market(session,small)
  if prices:
   from restore import merge_prices
   base=unpack('quotes')
   if merge_prices(base,prices,unpack('market'),info['exchange']+info['listed']):write('quotes',base)
  print('Price groups',sum(map(len,prices.values())),flush=True)
  try:print('Published planners checked',maxroll(session,small))
  except Exception as e:print('Keeping original planners',type(e).__name__)
