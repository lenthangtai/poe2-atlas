"""Compare public item descriptions without overwriting curated translations."""
from datetime import datetime, timezone
import re
import time

PAGES = ('Stackable_Currency','Rune','Soul_Core','Idol','Abyssal_Eye','Expedition','Essence','Currency')
ORIGIN = 'https://poe2db.tw/us/'
def identity(doc,expected):
    def normal(value):
        return ' '.join(value.casefold().replace("'",'').replace('?','').split())
    tag=doc.select_one('meta[property="og:title"]')
    name=tag.get('content','') if tag else ''
    if not name and doc.title:
        name=re.split(r'\s+[-|?]\s+PoE2?DB',doc.title.get_text(strip=True),flags=re.I)[0]
    if not name:
        raise ValueError('missing-title')
    if normal(name)!=normal(expected):
        raise ValueError('wrong-item')

def get_page(session,page):
    from urllib.parse import urljoin,urlsplit,unquote
    address=ORIGIN+page
    for _ in range(3):
        response=session.get(address,timeout=(5,12),allow_redirects=False)
        if response.status_code not in (301,302,303,307,308):
            return response
        address=urljoin(address,response.headers.get('Location',''))
        target=urlsplit(address)
        if (target.scheme!='https' or target.netloc!='poe2db.tw' or
            unquote(target.path).rstrip('/')!='/us/'+unquote(page)):
            raise ValueError('unexpected-redirect')
    raise ValueError('redirect-loop')

def extract(html,items):
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(html,'html.parser')
    rows = {}
    for a in soup.select('.flex-grow-1 > a[href]'):
        name = a.get_text(strip=True)
        if name not in items or a['href'].split('/')[-1] != items[name][2].split('/')[-1]:
            continue
        lines = []
        for node in a.parent.select('.requirements,.explicitMod,.implicitMod,.bondedMod,.flavourText,.helpText'):
            line = ' '.join(node.stripped_strings)
            if line and len(line)<=400 and len(lines)<32:
                lines.append(line)
        if lines and name not in rows:
            rows[name] = lines
    return rows

def scan(session,items,prior=None,pages=PAGES,delay=1):
    prior = prior or {}
    rows = {k:v for k,v in prior.get('rows',{}).items() if k in items}
    checked = datetime.now(timezone.utc).isoformat(timespec='seconds')
    seen = set()
    errors = {}
    fragments = {v[2]:k for k,v in items.items() if v[0]=='Fragment' and re.fullmatch('[A-Za-z0-9_%.-]+',v[2])}
    extras = {v[2].split('/')[-1]:k for k,v in items.items() if v[2].split('/')[-1] in
              ('Runeseekers_Call','Wisdom_of_the_Maji','Runic_Meridians','Verisium_Inscriptions','Bonded_Modifiers')}
    for page in (*pages,*fragments,*extras):
        if delay: time.sleep(delay)
        try:
            response = get_page(session,page)
            if response.status_code in (403,429):
                errors[page] = str(response.status_code)
                break
            response.raise_for_status()
            if page in extras:
                from bs4 import BeautifulSoup
                doc = BeautifulSoup(response.content,'html.parser')
                title = extras[page].removesuffix(' Runic Fork')
                identity(doc,title)
                box = doc.select_one('.newItemPopup')
                parts = box.select('.keyword-body,.Stats .implicitMod,.Stats .explicitMod') if box else []
                lines = [' '.join(node.get_text(' ',strip=True).split()) for node in parts]
                if not lines or any(not 1<=len(line)<=1500 for line in lines):raise ValueError('Missing description')
                parsed = {extras[page]:lines}
            elif page in fragments:
                from bs4 import BeautifulSoup
                doc = BeautifulSoup(response.content,'html.parser')
                identity(doc,fragments[page])
                node = doc.select_one('.newItemPopup .default.fst-italic') or doc.select_one('.default.fst-italic')
                if not node: raise ValueError('missing-instruction')
                text = ' '.join(node.get_text(' ',strip=True).split())
                if not 3<=len(text)<=500: raise ValueError('Empty instruction')
                parsed = {fragments[page]:[text]}
            else:
                parsed = extract(response.content,items)
            if not parsed: raise ValueError('No item descriptions')
            for name,lines in parsed.items():
                if items[name][0]=="Fragment" and page not in fragments: continue
                if name in seen and page not in fragments: continue
                seen.add(name)
                old = rows.get(name,{})
                entry = dict(old,lines=lines,page=page,checked=checked)
                if old.get('page')==page and old.get('lines') and old['lines']!=lines:
                    entry.update(before=old['lines'],changed=checked)
                rows[name] = entry
        except Exception as exc:
            errors[page] = str(exc) if type(exc) is ValueError and str(exc) in {
                'missing-title','wrong-item','missing-instruction','unexpected-redirect',
                'redirect-loop','No item descriptions','Missing description','Empty instruction'
            } else type(exc).__name__
    return dict(attempt=checked,rows=rows,seen=len(seen),total=len(items),errors=errors)

def run(session):
    from restore import read,save
    from pathlib import Path
    old = read('forge-watch') if Path('forge-watch.bin').exists() else {}
    data = scan(session,read('forge')['items'],old)
    save('forge-watch',data)
    print('Craft descriptions',data['seen'],data['total'],data['errors'],flush=True)
