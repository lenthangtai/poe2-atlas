"""Isolated browser regression for the Corrupted Blood reference. No build writes.
Run: python tools/verify_corrupted_blood.py [--baseline]
Set ATLAS_CHROME to an installed Chromium binary and ATLAS_QA_ROOT to a clean base
for --baseline. Requires Python Playwright. All non-GET/HEAD requests are blocked.
"""
import argparse
import functools
import http.server
import os
import threading
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

RULE = '[data-corrupted-blood-rules="1.0"]'
SOURCE = 'https://pathofexile2.com/community/post/683/comment/1831'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def test(browser, url, width, language, baseline):
    context = browser.new_context(viewport={'width': width, 'height': 850})
    origin = urlsplit(url).netloc
    post = []
    exceptions = []
    bad = []

    def gate(route):
        r = route.request
        if r.method not in ('GET', 'HEAD'):
            post.append([r.method, r.url])
            route.abort()
        elif urlsplit(r.url).netloc != origin:
            route.abort()
        else:
            route.continue_()

    context.route('**/*', gate)
    page = context.new_page()
    page.set_default_timeout(25000)
    page.on('pageerror', lambda error: exceptions.append(str(error)))
    page.on('response', lambda res: bad.append([res.status, res.url]) if res.status >= 400 else None)
    L = page.locator

    def inspect(scope, art=None):
        box = L(scope + ' ' + RULE)
        if baseline:
            expect(box).to_have_count(0)
            return
        expect(box).to_be_visible()
        text = box.inner_text()
        words = (['Corrupted Blood', 'Bleeding', 'Decay', '100', '30', '130', '200',
                  'Một lần đánh trúng', 'không thể đồng thời tiêu', 'nửa máu tối đa', 'Không mặc định DPS tăng gấp đôi']
                 if language == 'vi' else
                 ['Corrupted Blood', 'Decay', '100', '30', '130', '200',
                  'cannot spend the pool', 'half maximum Life', 'Do not assume 2× DPS'])
        assert all(word in text for word in words), (scope, text)
        expect(box.locator('a[href="' + SOURCE + '"]')).to_be_visible()
        expect(box.locator('a[href="' + SOURCE + '"]')).to_have_attribute('rel', 'noopener noreferrer')
        if art == 'Exsanguinate':
            assert all(word in text for word in ['Blood Mage', 'Blood Barbs', 'Bonestorm'])
            expect(box.locator('a[href*="raegrok.com/guides/poe2-exsanguinate"]')).to_be_visible()
        if art == 'Blood Boil':
            assert all(word in text for word in ['Corrupted Lifeforce', 'Ritualist', 'Blood Hunt'])

    try:
        page.goto(url + '#skills', wait_until='domcontentloaded')
        L('#skClass button').first.wait_for()
        L('#buildLang17').select_option(language)
        L('#skClass button').first.click()
        L('#skTypes [value=Class]').click()
        for name in ('Exsanguinate', 'Blood Boil'):
            L('#skSearch').fill(name)
            scope = '#skDetail [data-guide-skill="' + name + '"]'
            expect(L(scope)).to_be_visible()
            expect(L(scope + ' .skgHeader [data-skill-art="' + name + '"]')).to_have_attribute('data-art-status', 'exact')
            inspect(scope, name)
        # No accidental notes on unrelated skill details.
        L('#skTypes [value=Skill]').click()
        L('#skSearch').fill('Flame Wall')
        expect(L('#skDetail [data-guide-skill="Flame Wall"]')).to_be_visible()
        expect(L('#skDetail ' + RULE)).to_have_count(0)

        # Real MyBuild Skills entry point, no save or import.
        page.goto(url + '#build', wait_until='domcontentloaded')
        L('[data-planner="skills"]').click()
        snapshot = lambda: page.evaluate("""()=>JSON.stringify({phase:build.activePhase,
            nodes:[...selected],weaponNodes:build.weaponNodes||{},skills:[...document.querySelectorAll('#skills input[data-key]')].map(x=>x.value)})""")
        before = snapshot()
        L('#atlasComboPlanner > summary').click()
        L('#atlasComboBranches > summary').click()
        L('#atlasComboBranches button[data-branch=Ritualist]').click()
        inspect('#atlasComboBranches .acp-branch-note', 'Blood Boil')
        L('#atlasComboBranches button[data-branch=Infernalist]').click()
        expect(L('#atlasComboBranches ' + RULE)).to_have_count(0)
        L('#atlasObservedCombos > summary').click()
        L('#atlasObservedSearch').fill('Blood Boil')
        expect(L('#atlasObservedDetail .aoc-group-detail')).to_be_visible()
        expect(L('#atlasObservedDetail .aoc-group-detail')).to_contain_text('Blood Boil')
        inspect('#atlasObservedDetail .aoc-group-detail', 'Blood Boil')
        expect(L('#atlasObservedApply')).to_be_disabled()
        assert snapshot() == before
        assert page.evaluate("localStorage.getItem('poe2-atlas-v1:builds')===null")
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'horizontal overflow'
        # The unmodified static-site base requests this legacy branch sprite URL
        # when the Ritualist note is opened. It resolves to a 404 in this flat
        # local Pages fixture. Do not confuse this existing request with a new
        # mechanic-note regression; reject every other HTTP failure.
        legacy = [r for r in bad if r[0] == 404 and urlsplit(r[1]).path == '/tree-art/ggg-skills.webp']
        assert not post and not exceptions and bad == legacy, (post, exceptions, bad)
        print('PASS', 'baseline' if baseline else 'candidate', width, language,
              '2 skill cards / Ritualist / recorded source group; exact art, zero writes and overflow',
              'existing local sprite 404:', len(legacy), flush=True)
    finally:
        context.close()

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--baseline', action='store_true')
    args = parser.parse_args()
    root = Path(os.environ.get('ATLAS_QA_ROOT', Path(__file__).resolve().parents[1]))
    handler = functools.partial(Quiet, directory=str(root))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get('ATLAS_CHROME') or None)
                try:
                    for width in (390, 1440):
                        for language in ('vi', 'en'):
                            test(browser, f'http://127.0.0.1:{server.server_port}/', width, language, args.baseline)
                finally:
                    browser.close()
        finally:
            server.shutdown()
