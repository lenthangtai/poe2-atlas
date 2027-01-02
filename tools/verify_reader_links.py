#!/usr/bin/env python3
"""Exercise the public Atlas reader via real browser actions and public catalogue.
No authenticated browser state or write endpoints are used. --public tests deployed
files read-only; default --live fixture exercises the proposed local code and
revalidation failures with disposable in-memory catalogue variants.
"""
import argparse, copy, functools, gzip, hashlib, http.server, json, os, threading
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = 'https://lenthangtai.github.io/poe2-atlas/'
GUIDE = 'https://mobalytics.gg/poe-2/builds/fgkorbyn21-eviscerate-duelist'
EXTERNAL = 'https://raegrok.com/guides/poe2-exsanguinate-blood-mage/'
MAX_BYTES = 8_000_000

def j(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))

def sha(value):
    return hashlib.sha256(value.encode()).hexdigest()

def link(url, phase=None):
    pre = '#guides?v=1&g=' + sha(url) + '&kind='
    return pre + ('guide' if phase is None else 'phase-v1&s=' + sha(j(phase)))

def fixture(url=PUBLIC):
    with urlopen(url + 'guides28.bin', timeout=35) as response:
        raw = response.read(MAX_BYTES+1)
    assert len(raw) <= MAX_BYTES
    return raw

def revise(data, mutate, token):
    changed = copy.deepcopy(data)
    changed['revision'] = 'reader-qa-' + token
    guide = next(x for x in changed['items'] if x['url'] == GUIDE)
    mutate(changed, guide)
    return gzip.compress(j(changed).encode())

def sdict(context):
    return {e['name']: e['value'] for origin in context.storage_state()['origins']
            for e in origin['localStorage']}

def seed(origin, locale):
    values = {
        'atlas-build-language': locale,
        'atlas-build-reader-tracks-v1': j({GUIDE: {'choice': {'rawLabel':'Act 1','kind':'export'},
                 'updated':1000,'checked':{'sentinel':['source-read']}}}),
        'poe2-atlas-v1:builds': j([{'id':42,'class':'Duelist','title':'QA saved draft','nodes':[],
                                      'gear':{},'skills':{},'stats':{},'level':20}]),
        'atlas-reader-focus133':'true', 'atlas-route-1:global-endgame:active149':'2',
        'atlas-reader-qa-sentinel':'untouched'
    }
    return values, {'cookies': [], 'origins': [{'origin': origin, 'localStorage': [
        {'name': name,'value': value} for name,value in values.items()]}]}

def go_hash(page, fragment):
    page.evaluate('(hash)=>{location.hash=hash}', fragment)

def on_reader(page, kind, phase=None, index=None):
    expect(page.locator('[data-share-viewer='+kind+']')).to_be_visible()
    if phase is not None:
        page.wait_for_function('([kind,index])=>document.querySelector(\'[data-share-viewer=\'+kind+\']\')&&document.querySelector(\'.detail28\')?.workflow133?.index===index',arg=[kind,index])
    meta = page.locator('.detail28').evaluate('(e)=>e.workflow133')
    if phase is not None:
        assert meta['kind'] == 'export' and meta['rawLabel'] == phase['name'], meta
        assert meta['index'] == index and meta['missing'] == 0, meta
        assert meta['gearCount'] > 0 and meta['gemCount'] > 0 and meta['nodeCount'] > 0, meta
        for k in ('gear','gems','passive'):
            expect(page.locator('[data-section75='+k+']')).to_be_visible()
            expect(page.locator('[data-reader-coverage='+k+']')).to_be_visible()
    assert page.locator('#atlasSharedStatus').count() == 0
    return meta

def unavailable(page):
    expect(page.locator('#atlasSharedStatus[data-share-state=unavailable]')).to_be_visible()
    assert page.locator('.detail28').count() == 0

def browse(page, url, query):
    expect(page.locator('#count28')).to_be_visible()
    page.locator('#guides input[type=search]').first.fill(query)
    page.locator('#results28 button[data-guide='+json.dumps(url)+']').click()
    expect(page.locator('[data-share-copy=guide]')).to_be_enabled()

def assert_no_overflow(page):
    # The app has internal scrolling panels; document-level horizontal scrolling must not appear.
    sizes = page.evaluate('()=>[document.documentElement.scrollWidth, innerWidth]')
    assert sizes[0] <= sizes[1]+2, sizes

def recheck(page):
    page.locator('#guides button').filter(
        has_text=__import__('re').compile(r'^(Ki.m tra l.i d. li.u|Recheck catalogue)$')).click()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--public', action='store_true')
    parser.add_argument('--aux-only', action='store_true', help='Run only refresh and isolation tests for development')
    args=parser.parse_args()
    raw=fixture()
    data=json.loads(gzip.decompress(raw))
    assert len(data['items'])==289
    guide=next(x for x in data['items'] if x['url']==GUIDE)
    assert guide['phases'][8]['name']=='Eviscerate Mid Investment'
    assert guide['phases'][9]['name']=='Eviscerate High Investment'
    mid,high=guide['phases'][8:10]
    mid_hash,high_hash=link(GUIDE,mid),link(GUIDE,high)
    guide_hash=link(GUIDE)
    state={'raw':raw,'fail':False}
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
    srv=None
    if args.public:
        site=PUBLIC
    else:
        srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),
                           functools.partial(Quiet,directory=str(ROOT)))
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        site=f'http://127.0.0.1:{srv.server_port}/'
    origin=site.split('/poe2-atlas/')[0].rstrip('/')
    expect.set_options(timeout=30000)
    writes,errors,bad=[],[],[]
    try:
        with sync_playwright() as p:
            launch={'headless':True}
            if os.getenv('ATLAS_CHROME'): launch['executable_path']=os.environ['ATLAS_CHROME']
            browser=p.chromium.launch(**launch)
            def gate(route):
                req=route.request
                if req.method not in ('GET','HEAD'):
                    writes.append((req.method,urlsplit(req.url).path));route.abort();return
                if urlsplit(req.url).netloc!=urlsplit(site).netloc:
                    route.abort();return
                if not args.public and urlsplit(req.url).path.endswith('/guides28.bin'):
                    if state['fail']: route.fulfill(status=503,body='Synthetic unavailable')
                    else: route.fulfill(body=state['raw'],content_type='application/octet-stream')
                else: route.continue_()
            def context(width,locale):
                values,storage=seed(origin,locale)
                ctx=browser.new_context(viewport={'width':width,'height':850},storage_state=storage)
                ctx.route('**/*',gate)
                ctx.add_init_script("""(()=>{window.qaStorageWrites=[];window.qaPosts=[];
                 for(const k of ['setItem','removeItem','clear']){const f=Storage.prototype[k];
                  Storage.prototype[k]=function(...a){qaStorageWrites.push([k,String(a[0])]);return f.apply(this,a)}}
                 const f=window.fetch.bind(window);window.fetch=(url,o)=>{
                  if(o?.method?.toUpperCase()==='POST'||o?.body)qaPosts.push(String(url));return f(url,o)} })()""")
                def page():
                    tab=ctx.new_page()
                    tab.on('pageerror',lambda err:errors.append(str(err)))
                    tab.on('response',lambda r:bad.append((r.status,urlsplit(r.url).path)) if
                           r.status>=400 and not (state['fail'] and r.status==503) else None)
                    return tab
                return ctx,page,values
            def no_personal(ctx,values,*pages):
                assert sdict(ctx)==values, (sdict(ctx),values)
                for page in pages:
                    assert page.evaluate('()=>qaStorageWrites')==[],page.evaluate('()=>qaStorageWrites')
                    assert page.evaluate('()=>qaPosts')==[],page.evaluate('()=>qaPosts')

            for width in (() if args.aux_only else (390,1440)):
                for locale in ('vi','en'):
                    # Ordinary reader copying does not switch routes nor re-label a phase.
                    ctx,new,values=context(width,locale)
                    ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
                    tab=new();tab.goto(site+'#guides',wait_until='domcontentloaded')
                    browse(tab,GUIDE,'Flash Step Eviscerate Duelist')
                    tab.locator('.readerStage133 select').select_option('stage:8')
                    expect(tab.locator('[data-share-copy=phase-v1]')).to_be_enabled()
                    tab.locator('[data-share-copy=phase-v1]').click()
                    box=tab.locator('#atlasShareURL')
                    expect(box).to_have_value(site+mid_hash)
                    assert box.evaluate('e=>e.readOnly&&e.selectionStart===0&&e.selectionEnd===e.value.length')
                    tab.wait_for_function('async expected=>(await navigator.clipboard.readText())===expected',arg=site+mid_hash)
                    assert urlsplit(tab.url).fragment=='guides'
                    tab.locator('[data-share-copy=guide]').click()
                    expect(box).to_have_value(site+guide_hash)
                    tab.wait_for_function('async expected=>(await navigator.clipboard.readText())===expected',arg=site+guide_hash)
                    assert_no_overflow(tab)
                    # Tracking preference still works in the normal reader; a fresh share
                    # session below is seeded independently and must not modify it.
                    ctx.close()

                    ctx,new,values=context(width,locale)
                    a,b=new(),new()
                    a.goto(site+mid_hash,wait_until='domcontentloaded')
                    b.goto(site+high_hash,wait_until='domcontentloaded')
                    m=on_reader(a,'phase-v1',mid,8); h=on_reader(b,'phase-v1',high,9)
                    expect(a.locator('.readerStage133 select')).to_be_disabled()
                    assert a.locator('.atlas115').count()==0
                    assert b.locator('.atlas115').count()==0
                    assert_no_overflow(a); assert_no_overflow(b)
                    a.locator('.readerFocusBtn133').click()
                    a.locator('.readerFocusBtn133').click()
                    go_hash(a,high_hash); on_reader(a,'phase-v1',high,9)
                    a.go_back(); on_reader(a,'phase-v1',mid,8)
                    a.go_forward(); on_reader(a,'phase-v1',high,9)
                    a.reload(wait_until='domcontentloaded');on_reader(a,'phase-v1',high,9)
                    on_reader(b,'phase-v1',high,9)
                    a.locator('[data-share-browse]').click()
                    on_reader(a,'guide')
                    expect(a.locator('.readerStage133 select')).to_be_enabled()
                    a.locator('.readerStage133 select').select_option('stage:8')
                    on_reader(a,'guide',mid,8)
                    assert a.url.endswith(guide_hash)
                    a.go_back();on_reader(a,'phase-v1',high,9)
                    a.locator('.readerBack133').click()
                    expect(a.locator('#count28')).to_contain_text('289')
                    a.go_back();on_reader(a,'phase-v1',high,9)
                    for bad_hash in (
                        '#guides?v=2&g='+sha(GUIDE)+'&kind=guide',
                        '#guides?v=1&g='+'a'*64+'&kind=guide',
                        guide_hash+'&g='+sha(GUIDE),
                        guide_hash+'&url=https://example.com/',
                        mid_hash[:-64]+'f'*64,
                        link(EXTERNAL),
                    ):
                        go_hash(a,bad_hash);unavailable(a)
                    no_personal(ctx,values,a,b)
                    print(width,locale,'ordinary copy and public dual-tab/malformed/history OK',
                           'mid/high counts',[(m[x],h[x]) for x in ('gearCount','gemCount','nodeCount')],flush=True)
                    ctx.close()

            if not args.public:
                # Raw identity is stable under phase reordering, not under changes or
                # duplicates. Refresh deliberately receives a synthetic failure, never
                # updates the real catalogue nor sends data to an external endpoint.
                ctx,new,values=context(390,'en')
                tab=new();tab.goto(site+mid_hash,wait_until='domcontentloaded')
                on_reader(tab,'phase-v1',mid,8)
                state['raw']=revise(data,lambda d,g:g['phases'].reverse(),'reordered')
                recheck(tab);on_reader(tab,'phase-v1',mid,len(guide['phases'])-9)
                def changed(d,g): g['phases'][8]['level']=987
                state['raw']=revise(data,changed,'changed')
                recheck(tab);unavailable(tab)
                state['raw']=revise(data,lambda d,g:g['phases'].append(copy.deepcopy(g['phases'][8])),'duplicate-phase')
                recheck(tab);unavailable(tab)
                state['raw']=revise(data,lambda d,g:d['items'].append(copy.deepcopy(g)),'duplicate-guide')
                recheck(tab);unavailable(tab)
                state['raw']=raw
                recheck(tab);on_reader(tab,'phase-v1',mid,8)
                state['fail']=True
                recheck(tab);unavailable(tab)
                state['fail']=False
                recheck(tab);on_reader(tab,'phase-v1',mid,8)
                no_personal(ctx,values,tab);ctx.close()
                print('Refresh/reorder/change/duplicate-snapshot/HTTP-failure/retry OK',flush=True)
            # Unsupported planner/missing-stage and source-only controls remain explicit.
            ctx,new,values=context(390,'en')
            tab=new();tab.goto(site+'#guides',wait_until='domcontentloaded')
            planner=next(x for x in data['items'] if x.get('planner'))
            go_hash(tab,link(planner['url']))
            on_reader(tab,'guide')
            expect(tab.locator('[data-share-copy=phase-v1]')).to_be_disabled()
            tab.locator('.readerBack133').click()
            expect(tab.locator('#count28')).to_contain_text('289')
            test=next((x for x in data['items'] if 'tesdey-cyclone-knight-duelist-starter' in x['url'].lower()
                 and not x.get('phases') and x.get('author','').lower()=='tesdey'),None)
            assert test is not None
            go_hash(tab,link(test['url']))
            on_reader(tab,'guide')
            expect(tab.locator('[data-share-copy=phase-v1]')).to_be_disabled()
            tab.locator('.readerBack133').click()
            expect(tab.locator('#count28')).to_contain_text('289')
            fub='https://mobalytics.gg/poe-2/builds/shadow-league-starter-leveling-guide'
            go_hash(tab,link(fub))
            on_reader(tab,'guide')
            for key in ('@1','@5'):
                tab.locator('.readerStage133 select').select_option('webStage:'+key)
                meta=on_reader(tab,'guide')
                assert meta['kind']=='webref' and meta['webKey']==key,meta
                expect(tab.locator('[data-share-copy=phase-v1]')).to_be_disabled()
            assert tab.url.endswith(link(fub))
            tab.locator('.readerBack133').click()
            expect(tab.locator('#count28')).to_contain_text('289')
            tab.locator('#guides input[type=search]').first.fill('Crimson Sovereign')
            expect(tab.locator('#externalSourceRefs28')).to_be_visible()
            expect(tab.locator('#externalSourceRefs28')).to_contain_text('Crimson Sovereign')
            assert tab.locator('[data-share-copy]').count()==0
            print('Planner and source-only guide restrictions OK',flush=True)
            # Same-tab MyBuild unsaved form draft is not changed by URL reader.
            go_hash(tab,'#build')
            expect(tab.locator('#buildTitle')).to_be_visible()
            tab.locator('#buildTitle').fill('QA unsaved draft')
            tab.locator('[data-planner=stats]').click()
            tab.locator('#buildNote').fill('Synthetic note retained')
            tab.locator('#level').fill('37')
            before=tab.evaluate('()=>JSON.stringify(gather())')
            stored=sdict(ctx)
            tab.evaluate('()=>{qaStorageWrites.length=0;qaPosts.length=0}')
            go_hash(tab,mid_hash);on_reader(tab,'phase-v1',mid,8)
            assert tab.evaluate('()=>JSON.stringify(build)')==before
            assert sdict(ctx)==stored
            assert tab.evaluate('()=>qaStorageWrites')==[]
            tab.go_back()
            expect(tab.locator('#buildTitle')).to_have_value('QA unsaved draft')
            expect(tab.locator('#buildNote')).to_have_value('Synthetic note retained')
            expect(tab.locator('#level')).to_have_value('37')
            assert sdict(ctx)==stored
            assert tab.evaluate('()=>qaPosts')==[]
            ctx.close()
            print('Planner and source-only guide/ordinary routes and unsaved MyBuild isolation OK',flush=True)
            browser.close()
            assert not writes, writes
            assert not errors, errors
            assert not bad, bad
            print('PASS; 289 unchanged; zero network writes, JS errors, unexpected HTTP errors, overflow',flush=True)
    finally:
        if srv: srv.shutdown()

if __name__=='__main__':
    main()
