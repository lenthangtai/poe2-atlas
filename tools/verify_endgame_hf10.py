#!/usr/bin/env python3
"""Conquerors Hotfix 10: actual enemy ranks, preserved player recruitment and checklist.
Default compares current code to previous release using only actual public catalogue
data in memory. --public uses deployed UI without response overrides.
"""
import argparse, functools, gzip, http.server, json, os, subprocess, threading
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from verify_reader_links import fixture, sdict, assert_no_overflow, go_hash

ROOT=Path(__file__).resolve().parents[1]
BASE='52df9f4127fc8bf0208506aa6d0947b4aee516ac'
PUBLIC='https://lenthangtai.github.io/poe2-atlas/'
HF10='https://pathofexile2.com/community/post/39171'
PLANTS='https://mobalytics.gg/poe-2/builds/plants-lich-deadrabb1t'
GLOBAL='atlas-route-1:global-endgame'
GUIDE='atlas-route-1:'+PLANTS
COMPLETED=['a','supplies-recruit','siege-units-hf9']


def seed(origin,locale):
    vals={'atlas-build-language':locale,'poe2-atlas-v1:builds':json.dumps([
        {'id':99,'title':'QA unsaved marker','class':'Duelist','nodes':[],
         'gear':{},'skills':{},'stats':{},'level':20}])}
    for key in (GLOBAL,GUIDE):
        vals[key]=json.dumps([True,False,True,False,False,False,False])
        vals[key+':active149']='4'
        vals[key+':detail131:4']=json.dumps(COMPLETED)
    return vals,{'cookies':[],'origins':[{'origin':origin,'localStorage':[
        {'name':k,'value':v} for k,v in vals.items()]}]}


def check_panel(section,locale,candidate):
    expect(section.locator('.routeNav124 [data-step="4"]')).to_have_attribute('aria-pressed','true')
    notice=section.locator('.patchNotice149')
    step=lambda k: section.locator(f'[data-task131="{k}"] .taskCopy131')
    recruit=step('supplies-recruit')
    for token in ('Recruitment Outpost','50%','100%','Army Power'):
        expect(recruit).to_contain_text(token)
    for token in ('Execratus Poleaxe','80%','100%','Bloodbound Archer','Siphoning Shot'):
        expect(step('siege-units-hf9')).to_contain_text(token)
    expect(step('g')).to_contain_text('Reattempt Battle')
    expect(step('sevira-fight')).to_contain_text('không giới hạn' if locale=='vi' else 'unlimited')
    if candidate:
        expect(notice.locator('summary')).to_contain_text('8–10')
        expect(notice).to_contain_text('5%/10%')
        expect(notice).to_contain_text('Enemy Power')
        expect(notice.locator('a[href="'+HF10+'"]')).to_be_visible()
        note=section.locator('[data-enemy-rank-hotfix10]')
        expect(note).to_have_count(1)
        expect(note).to_be_visible()
        for token in ('Veteran','Elite','5%','10%','50%/100%','Enemy Power','Army Power','DPS'):
            expect(note).to_contain_text(token)
        if locale=='vi':
            for token in ('Chỉ quân địch','không tính thưởng','Không','lính bạn tuyển'):
                # Sentence case is normalized for the specific comparison below.
                assert token.lower() in note.inner_text().lower(),(token,note.inner_text())
            expect(recruit).to_contain_text('lính bạn tuyển')
            expect(step('c')).to_contain_text('mốc tham khảo')
        else:
            for token in ('Enemy troops only','excludes the rank bonuses','Recruitment Army Power and player DPS are separate'):
                expect(note).to_contain_text(token)
            expect(recruit).to_contain_text('your recruited Veterans')
            expect(step('c')).to_contain_text('as a baseline')
        expect(note.locator('a[href="'+HF10+'"]')).to_be_visible()
    else:
        assert section.locator('[data-enemy-rank-hotfix10], a[href="'+HF10+'"]').count()==0
        expect(notice.locator('summary')).to_contain_text('8 và 9' if locale=='vi' else '8 and 9')
        expect(step('c')).to_contain_text('đúng sức mạnh địch hiển thị' if locale=='vi' else 'against the displayed enemy army power')
    section.locator('.taskSources131 summary').click()
    expect(section.locator('.taskSources131 a[href$="/36526"]')).to_be_visible()
    expect(section.locator('.taskSources131 a[href$="/35082"]')).to_be_visible()
    if candidate:
        expect(section.locator('.taskSources131 a[href="'+HF10+'"]')).to_be_visible()
    assert section.locator('.taskRow131 input:checked').count()==len(COMPLETED)


def collect(section):
    nav=section.locator('.routeNav124 [data-step]')
    assert nav.count()==7
    rows=[]
    for i in range(7):
        nav.nth(i).click()
        rows.append(section.locator('[data-task131]').evaluate_all(
            'es=>es.map(e=>[e.dataset.task131,e.querySelector("input").checked])'))
    nav.nth(4).click()
    return rows


def verify(browser,site,raw,width,locale,original=None,public=False):
    candidate=original is None
    origin=site.split('/poe2-atlas/')[0].rstrip('/')
    values,storage=seed(origin,locale)
    posts,errors,bad=[],[],[]
    ctx=browser.new_context(viewport={'width':width,'height':850},storage_state=storage)
    def gate(r):
        req=r.request
        if req.method not in ('GET','HEAD'):
            posts.append(req.url);r.abort()
        elif urlsplit(req.url).netloc!=urlsplit(site).netloc:
            r.abort()
        elif not public and urlsplit(req.url).path.endswith('/guides28.bin'):
            r.fulfill(body=raw,content_type='application/octet-stream')
        elif original is not None and urlsplit(req.url).path.endswith('/guides28.js'):
            r.fulfill(body=original,content_type='application/javascript')
        else:r.continue_()
    ctx.route('**/*',gate)
    page=ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
    try:
        page.goto(site+'#endgame',wait_until='domcontentloaded')
        section=page.locator('#endgame .atlas115')
        expect(section.locator('.routeNav124 [data-step="4"]')).to_be_visible()
        check_panel(section,locale,candidate)
        records=collect(section)
        assert len(records)==7 and [id for id,done in records[4] if done]==COMPLETED
        assert_no_overflow(page)
        page.reload(wait_until='domcontentloaded')
        check_panel(section,locale,candidate)
        assert sdict(ctx)==values
        go_hash(page,'#guides')
        expect(page.locator('#count28')).to_contain_text('289')
        page.locator('#guides input[type=search]').first.fill('Plants Abyssal Lich')
        page.locator('#results28 [data-guide='+json.dumps(PLANTS)+']').click()
        guide=page.locator('#guides .atlas115')
        expect(guide.locator('.routeNav124 [data-step="4"]')).to_be_visible()
        check_panel(guide,locale,candidate)
        assert sdict(ctx)==values
        assert_no_overflow(page)
        assert not posts and not errors and not bad,(posts,errors,bad)
        print('PASS', 'candidate' if candidate else 'baseline',width,locale,
              'seven sections',sum(map(len,records)),'existing task IDs and marks retained, standalone + per-guide views; no POST/errors/overflow',flush=True)
        return records
    finally:
        ctx.close()


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--public',action='store_true')
    args=parser.parse_args()
    raw=fixture();assert len(json.loads(gzip.decompress(raw))['items'])==289
    original=None if args.public else subprocess.check_output(['git','show',BASE+':guides28.js'],cwd=ROOT)
    srv=None
    if args.public:site=PUBLIC
    else:
        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self,*a):pass
        srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        site=f'http://127.0.0.1:{srv.server_port}/'
    expect.set_options(timeout=30000)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=os.environ.get('ATLAS_CHROME') or None)
            try:
                for w in (390,1440):
                    for lang in ('vi','en'):
                        prev=verify(b,site,raw,w,lang,original) if original else None
                        now=verify(b,site,raw,w,lang,public=args.public)
                        if prev is not None:assert prev==now,(w,lang,'checklist IDs or marks changed')
            finally:b.close()
    finally:
        if srv:srv.shutdown()

if __name__=='__main__':main()
