#!/usr/bin/env python3
"""Real browser check of reader comparison labels; no source downloads or writes.
Default serves the current code with the live public catalogue held in memory.
--public exercises deployed files without a response override.
"""
import argparse, functools, gzip, http.server, json, os, threading
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from verify_reader_links import fixture, link, seed, sdict, on_reader, go_hash, assert_no_overflow

ROOT=Path(__file__).resolve().parents[1]
PUBLIC='https://lenthangtai.github.io/poe2-atlas/'
PLANTS='https://mobalytics.gg/poe-2/builds/plants-lich-deadrabb1t'
KY='https://mobalytics.gg/poe-2/builds/cold-caster-chronomancer-ky'
OLDER='https://mobalytics.gg/poe-2/builds/deadrabbit-crossbow-lich'
FULL_REF='https://mobalytics.gg/poe-2/builds/avatar-of-fire-smith-of-kitava-lexd'
PARTIAL_KEY='@1972014a-4a8f-4e88-9d48-bf6693a87355'
FULL_KEY='@4f7f8236-b0ca-4c86-aeb5-3a6fef2da214'


def check_scope(tab,locale,assigned,total,unknown):
    label=tab.locator('[data-weapon-scope-count]')
    expect(label).to_have_attribute('data-weapon-scope-count',str(assigned))
    expect(label).to_have_attribute('data-weapon-scope-total',str(total))
    expect(label).to_contain_text(f'{assigned}/{total}')
    phrase='không có nghĩa là dùng chung' if locale=='vi' else 'not necessarily shared'
    assert (phrase in label.inner_text()) == unknown
    expect(label).to_contain_text('không lọc nhóm ngọc' if locale=='vi' else 'do not filter gems')
    assert tab.locator('.gemLine28 .gemText28').count()==total
    return label


def stage_meta(tab):
    return tab.locator('.detail28').evaluate('(e)=>e.workflow133')


def gem_names(tab):
    return tab.locator('.gemLine28 .gemText28 > b').all_inner_texts()


def gear_slots(tab):
    return tab.locator('.detail28 [data-slot77]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.slot77))]')


def tree_counts(tab):
    return tab.locator('.summary75 .stat75 strong').all_inner_texts()


def select_weapon(tab,number):
    tab.locator(f'[data-tabs=equipment-weapon158] [data-value="{number}"]').click()
    expect(tab.locator('[data-share-weapon-view]')).to_have_attribute('data-share-weapon-view',str(number))


def check_limits(tab,locale,view,default):
    expect(tab.locator('[data-share-limits]')).to_contain_text('không lưu bộ vũ khí đang xem' if locale=='vi' else 'not the game version or selected weapon view')
    expect(tab.locator('[data-share-limits]')).to_contain_text('Không phải mô phỏng lịch sử' if locale=='vi' else 'not a historical simulation')
    note=tab.locator('[data-share-weapon-view]')
    expect(note).to_have_attribute('data-share-weapon-view',str(view))
    expect(note).to_contain_text('Set '+str(view))
    expect(note).to_contain_text(('bắt đầu từ Set ' if locale=='vi' else 'starts with Set ')+str(default))


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--public',action='store_true')
    args=parser.parse_args()
    raw=fixture()
    data=json.loads(gzip.decompress(raw))
    assert len(data['items'])==289
    guides={x['url']:x for x in data['items']}
    plant=guides[PLANTS]['phases'][5]
    ky=guides[KY]['phases'][5]
    assert plant['name']=='Early Endgame' and len(plant['groups'])==7 and not plant.get('weapons')
    assert len(ky['groups'])==9 and not ky.get('weapons')
    assert guides[PLANTS]['webStages'][PARTIAL_KEY]['unassigned'] and guides[FULL_REF]['webStages'][FULL_KEY]['unassigned']
    srv=None
    if args.public:
        site=PUBLIC
    else:
        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self,*a):pass
        srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        site=f'http://127.0.0.1:{srv.server_port}/'
    origin=site.split('/poe2-atlas/')[0].rstrip('/')
    expect.set_options(timeout=30000)
    posts,errors,bad=[],[],[]
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get('ATLAS_CHROME') or None)
            def gate(route):
                req=route.request
                if req.method not in ('GET','HEAD'):
                    posts.append(req.url);route.abort()
                elif urlsplit(req.url).netloc!=urlsplit(site).netloc:
                    route.abort()
                elif not args.public and urlsplit(req.url).path.endswith('/guides28.bin'):
                    route.fulfill(body=raw,content_type='application/octet-stream')
                else:route.continue_()
            def context(width,locale):
                values,storage=seed(origin,locale)
                tracked=json.loads(values['atlas-build-reader-tracks-v1'])
                tracked[PLANTS]={'choice':{'rawLabel':'ACT 1','kind':'export'},'checked':{'qa':['source-read']},'updated':1000}
                values['atlas-build-reader-tracks-v1']=json.dumps(tracked)
                for x in storage['origins'][0]['localStorage']:
                    if x['name']=='atlas-build-reader-tracks-v1':x['value']=values[x['name']]
                ctx=browser.new_context(viewport={'width':width,'height':850},storage_state=storage)
                ctx.route('**/*',gate)
                ctx.add_init_script("""(()=>{window.qaStorageWrites=[];for(const k of ['setItem','removeItem','clear']){
                    const f=Storage.prototype[k];Storage.prototype[k]=function(...a){qaStorageWrites.push([k,String(a[0])]);return f.apply(this,a)}}})()""")
                def new():
                    tab=ctx.new_page()
                    tab.on('pageerror',lambda e:errors.append(str(e)))
                    tab.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
                    return tab
                return ctx,new,values

            for width in (390,1440):
                for locale in ('vi','en'):
                    ctx,new,values=context(width,locale)
                    ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
                    tab=new();tab.goto(site+'#guides',wait_until='domcontentloaded')
                    expect(tab.locator('#count28')).to_contain_text('289')
                    tab.locator('#guides input[type=search]').first.fill('Plants Abyssal Lich')
                    tab.locator('#results28 button[data-guide='+json.dumps(PLANTS)+']').click()
                    tab.locator('.readerStage133 select').select_option('stage:5')
                    expect(tab.locator('[data-share-copy=phase-v1]')).to_be_enabled()
                    check_limits(tab,locale,1,1)
                    check_scope(tab,locale,0,7,True)
                    assert tab.evaluate('()=>[AtlasPassive101.applied(),nodeBy.size]')==[True,5460]
                    expect(tab.locator('[data-guide-tree-rules=applied]')).to_contain_text('1.0.1')
                    expect(tab.locator('[data-guide-tree-rules=applied]')).to_contain_text('không mô phỏng phiên bản lịch sử' if locale=='vi' else 'not a historical simulation')
                    expect(tab.locator('[data-tree-union]')).to_contain_text('không phải cây đang hoạt động' if locale=='vi' else 'not the active allocation')
                    assert tree_counts(tab)==['164','112','8','24','24']
                    gems=gem_names(tab);gear1=gear_slots(tab)
                    assert stage_meta(tab)['gearCount']==15 and stage_meta(tab)['nodeCount']==164
                    select_weapon(tab,2)
                    expect(tab.locator('[data-share-copy=phase-v1]')).to_be_enabled()
                    check_limits(tab,locale,2,1);check_scope(tab,locale,0,7,True)
                    gear2=gear_slots(tab)
                    assert gear1!=gear2 and gem_names(tab)==gems and tree_counts(tab)==['164','112','8','24','24']
                    assert stage_meta(tab)['weaponView']==2 and stage_meta(tab)['weaponViews']==[1,2]
                    tab.locator('[data-share-copy=phase-v1]').click()
                    target=site+link(PLANTS,plant)
                    expect(tab.locator('#atlasShareURL')).to_have_value(target)
                    tab.wait_for_function('async s=>(await navigator.clipboard.readText())===s',arg=target)
                    assert_no_overflow(tab);ctx.close()

                    ctx,new,values=context(width,locale)
                    a,b=new(),new()
                    a.goto(target,wait_until='domcontentloaded')
                    on_reader(a,'phase-v1',plant,5)
                    check_limits(a,locale,1,1);check_scope(a,locale,0,7,True)
                    select_weapon(a,2);check_limits(a,locale,2,1);check_scope(a,locale,0,7,True)
                    assert a.url==target and tree_counts(a)==['164','112','8','24','24']
                    b.goto(target,wait_until='domcontentloaded')
                    on_reader(b,'phase-v1',plant,5)
                    check_limits(b,locale,1,1)
                    assert stage_meta(a)['weaponView']==2 and stage_meta(b)['weaponView']==1

                    # Same source guide has a separately unassigned gem table. Its
                    # four explicit assignments must never fill the phase's missing values.
                    go_hash(a,link(PLANTS));on_reader(a,'guide')
                    a.locator('.readerStage133 select').select_option('webStage:'+PARTIAL_KEY)
                    expect(a.locator('[data-weapon-scope-count]')).to_have_attribute('data-weapon-scope-count','4')
                    check_scope(a,locale,4,7,True)
                    assert stage_meta(a)['kind']=='webref' and stage_meta(a)['nodeCount']==0
                    expect(a.locator('[data-share-copy=phase-v1]')).to_be_disabled()
                    a.locator('.readerStage133 select').select_option('stage:5')
                    check_scope(a,locale,0,7,True)
                    assert gem_names(a)==gems and tree_counts(a)==['164','112','8','24','24']
                    go_hash(a,link(KY,ky));on_reader(a,'phase-v1',ky,5)
                    check_scope(a,locale,0,9,True)
                    expect(a.locator('[data-guide-tree-rules=applied]')).to_contain_text('1.0.1')
                    go_hash(a,link(FULL_REF));on_reader(a,'guide')
                    a.locator('.readerStage133 select').select_option('webStage:'+FULL_KEY)
                    check_scope(a,locale,8,8,False)
                    expect(a.locator('[data-share-copy=phase-v1]')).to_be_disabled()
                    go_hash(a,link(OLDER));on_reader(a,'guide')
                    a.locator('.readerStage133 select').select_option('stage:0')
                    expect(a.locator('[data-guide-tree-rules=applied]')).to_contain_text('0.5.5')
                    expect(a.locator('[data-guide-tree-rules=applied]')).to_contain_text('1.0.1')
                    assert_no_overflow(a);assert_no_overflow(b)
                    assert sdict(ctx)==values,(sdict(ctx),values)
                    assert a.evaluate('()=>qaStorageWrites')==[] and b.evaluate('()=>qaStorageWrites')==[]
                    ctx.close()
                    print('PASS',width,locale,'0/7 exact vs 4/7 unassigned and 8/8 explicit, Set2 copy -> Set1, union164, Ky0/9, historical patch labeled; two-tab storage unchanged',flush=True)
            browser.close()
            assert not posts and not errors and not bad,(posts,errors,bad)
            print('PASS all 4; 289; zero writes, JS/HTTP errors or overflow',flush=True)
    finally:
        if srv:srv.shutdown()

if __name__=='__main__':
    main()
