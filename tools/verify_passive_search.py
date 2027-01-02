"""Local browser regression for passive search. No live endpoint or saved Atlas builds.
Install Python Playwright and its Chromium, or set ATLAS_CHROME to a Chromium binary.
Run: python tools/verify_passive_search.py
"""
import functools
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass

def test(b, url, w, lang):
    print('START', w, lang, flush=True)
    ctx = b.new_context(viewport={'width': w, 'height': 800}, has_touch=w < 600)
    page = ctx.new_page()
    page.set_default_timeout(7000)
    errors = []
    posts = []
    bad = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: posts.append(r.url) if r.method == 'POST' else None)
    page.on('response', lambda r: bad.append([r.status, r.url]) if r.status >= 400 else None)
    page.goto(url, wait_until='domcontentloaded')
    L = page.locator
    L('[data-page=home] [data-jump=tree]').click()
    L('#nodeList button').first.wait_for()
    L('#buildLang17').select_option(lang)
    page.evaluate("()=>{ window.qaPosts=[];const fetch0=window.fetch;window.fetch=function(input,init){if((init?.method||input?.method||'GET').toUpperCase()==='POST')window.qaPosts.push(String(input));return fetch0.apply(this,arguments)};}")
    q = L('#nodeQ')
    res = L('#nodeList button')
    peek = L('#nodeInfo')

    def qry(text):
        q.fill(text)
        page.wait_for_timeout(200)
    qry('sat thuong lua')
    assert res.count() == 32
    d = page.evaluate("()=>{let r=id=>document.querySelector(id).getBoundingClientRect();return Math.round(r('#nodeList button').top-r('#nodeQ').bottom)}")
    assert 0 < d < 125, d
    q.press('Tab')
    assert page.evaluate("document.activeElement===document.querySelector('#nodeList button')")
    first = res.first.get_attribute('data-passive-id')
    page.keyboard.press('Enter')
    expect(peek).to_be_focused()
    assert '#' + first in peek.inner_text()
    assert page.evaluate('Math.abs(ox+s*pos13(nodeBy.get(current))[0]-W/2)<1 && Math.abs(oy+s*pos13(nodeBy.get(current))[1]-H/2)<1')
    assert page.evaluate("document.getElementById('nodeInfo').getBoundingClientRect().top<innerHeight")
    expect(L('#passiveHits [aria-current=true]')).to_have_attribute('data-passive-id', first)
    L('#passiveBack').click()
    expect(q).to_be_focused()
    qry('#' + first)
    assert res.count() == 1
    qry(first)
    expect(res.first).to_have_attribute('data-passive-id', first)
    qry('#99999999')
    assert res.count() == 0
    qry('')
    expect(L('#passiveHits')).to_be_hidden()
    assert res.count() == 12 and page.evaluate("document.querySelector('.treeinfo #nodeList')!==null")
    # Open an unsaved build using the actual navigation, edit its passive tree inline.
    L('[data-page=tree] [data-jump=build]').click()
    L('#newBuild').click()
    L('#inlineTree').click()
    q.wait_for()
    active = lambda: page.evaluate('({p:build.activePhase,c:[...selected],w:JSON.parse(JSON.stringify(build.weaponNodes||{})),class:build.class,branch:build.branch})')
    init = active()
    L('#passiveWeapon19').select_option('1')
    assert L('#passiveWeapon19 option[value="3"]').evaluate('o=>o.disabled')
    qry('sat thuong lua')
    assert res.count() > 0
    # Exercise far-node route and its real action, keeping draft untouched until final confirm.
    target = page.evaluate('()=>visible.find(n=>printableNodes19(n)&&!branch19(n)&&nodeAllowed19(n)&&route19(n[0]).length>=4&&route19(n[0]).length<=7)[0]')
    qry('#' + str(target))
    res.first.click()
    expect(peek).to_be_focused()
    assert active() == init
    # Real icon must have actual loaded sprite pixels, not just an allocated blank canvas.
    page.wait_for_function("(()=>{let t=document.querySelector('#nodeInfo .artlead canvas');return !!t && t.getContext('2d').getImageData(18,18,46,46).data.some((v,i)=>i%4===3&&v>0)})()")
    art = page.evaluate('visual15.sheets[visual15.rect[effect19(nodeBy.get(current))?.icon?.[0]??visual15.n[current][2]][0]]')
    peek.locator('.actions button').nth(1).click()
    assert active() == init
    buttons = peek.locator('button')
    confirm = buttons.last
    assert 'điểm' in confirm.inner_text() or 'point' in confirm.inner_text().lower()
    assert page.evaluate('path.length>=4 && target===current')
    confirm.click()
    alloc = active()
    assert int(target) in alloc['w']['1'] and alloc['c'] == init['c'] and (not alloc['w'].get('2'))
    # Change scope, query selected ID, then change phases and go back.
    L('#passiveWeapon19').select_option('2')
    assert active() == alloc
    L('#phaseManage > summary').click()
    L('#phaseNewLabel').fill('QA only')
    L('#phaseSeed').select_option('blank')
    L('#phaseAppend').click()
    newer = active()
    assert newer['p'] != alloc['p'] and (not newer['w'].get('1'))
    L('#phasePrev').click()
    back = active()
    assert back['p'] == alloc['p'] and back['w'].get('1') == alloc['w']['1'] and (back['c'] == alloc['c'])
    # Restrict the result domain to a branch and exclude the common-node exact ID.
    opts = L('#asc option').evaluate_all('e=>e.map(x=>x.value).filter(Boolean)')
    assert opts
    L('#asc').select_option(opts[0])
    L('#treeScope').select_option('branch')
    qry('#' + str(target))
    assert res.count() == 0
    qry('')
    assert page.evaluate('ids=>ids.length>0 && ids.every(id=>branch19(nodeBy.get(+id))===build.branch)', res.evaluate_all('e=>e.map(b=>b.dataset.passiveId)'))
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'overflow'
    assert not errors and (not posts) and (not bad) and (not page.evaluate('qaPosts')), (errors, posts, bad, page.evaluate('qaPosts'))
    print('PASS', dict(width=w, lang=lang, gap=d, first=first, target=target, art=art, points=len(alloc['w']['1']), common=len(alloc['c']), phaseRoundtrip=True, errors=errors, posts=posts, bad=bad), flush=True)
    ctx.close()
if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    handler = functools.partial(Quiet, directory=str(root))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get('ATLAS_CHROME') or None)
                try:
                    for width in (360, 390, 1440):
                        for language in ('vi', 'en'):
                            test(browser, f'http://127.0.0.1:{server.server_port}/', width, language)
                finally:
                    browser.close()
        finally:
            server.shutdown()
