"""Read-only browser regression for separate author references and guide filters.
Run: ATLAS_CHROME=/path/to/chromium python tools/verify_external_reference.py --live
Optional --baseline-ref compares actual unchanged catalogue result rows and counts.
"""
import argparse
import functools
import gzip
import hashlib
import http.server
import json
import os
import subprocess
import threading
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = "https://lenthangtai.github.io/poe2-atlas/guides28.bin"
REFS = {
    "raegrok-crimson": "https://raegrok.com/guides/poe2-exsanguinate-blood-mage/",
    "noxx-frostbolt": "https://pobb.in/IbegVAOaN4j2",
    "talla-entangle": "https://pobb.in/0tzlavLAfryi",
}
R, N, T = REFS.keys()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(browser, url, raw, width, language, original=None):
    context = browser.new_context(viewport={"width": width, "height": 844}, has_touch=width < 600)
    page = context.new_page()
    page.set_default_timeout(30000)
    errors, failures, posts = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: failures.append((response.status, response.url)) if response.status >= 400 else None)

    def gate(route):
        req = route.request
        if req.method not in ("GET", "HEAD"):
            posts.append(req.url)
            route.abort()
        elif urlsplit(req.url).netloc != urlsplit(url).netloc:
            route.abort()
        elif urlsplit(req.url).path.endswith("/guides28.bin"):
            route.fulfill(body=raw, content_type="application/octet-stream")
        elif original is not None and urlsplit(req.url).path.endswith("/guides28.js"):
            route.fulfill(body=original, content_type="application/javascript")
        else:
            route.continue_()

    page.route("**/*", gate)
    try:
        page.goto(url + "#guides", wait_until="domcontentloaded")
        loc = page.locator
        loc("#buildLang17").select_option(language)
        expect(loc("#count28")).to_be_visible()
        search = loc("#guides input[type=search]").first
        panel = loc("#externalSourceRefs28")
        candidate = original is None
        observed = {}
        baseline_has_rae = original is not None and b"externalSourceRefs28" in original
        baseline_has_new = original is not None and b"noxx-frostbolt" in original

        def capture(key, wanted):
            ids = wanted if candidate or baseline_has_new else ([R] if baseline_has_rae and R in wanted else [])
            if ids:
                expect(panel).to_be_visible()
                links = panel.locator("a")
                expect(links).to_have_count(len(ids))
                assert links.evaluate_all("els=>els.map(x=>x.getAttribute('href'))") == [REFS[i] for i in ids]
                if candidate or baseline_has_new:
                    assert panel.locator("[data-source-ref]").evaluate_all("els=>els.map(x=>x.dataset.sourceRef)") == ids
                assert panel.evaluate("(e)=>e.scrollWidth<=e.clientWidth+1")
            elif baseline_has_rae or candidate:
                expect(panel).to_be_hidden()
            else:
                expect(panel).to_have_count(0)
            observed[key] = {
                "count": loc("#count28").inner_text(),
                "coverage": loc("#guides [data-coverage]").evaluate_all(
                    "els=>Object.fromEntries(els.map(x=>[x.dataset.coverage,x.textContent.split('·').at(-1).trim()]))"),
                "rows": loc("#results28 [data-guide]").evaluate_all("els=>els.map(x=>x.dataset.guide)")
            }
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), (key, width, language)

        def pick(name, value):
            button = loc(f'[data-tabs="{name}"] [data-value="{value}"]')
            button.click()
            expect(button).to_have_attribute("aria-pressed", "true")

        capture("all", [R, N, T])
        total = len(json.loads(gzip.decompress(raw))["items"])
        assert total == 289 and observed["all"]["count"] == f"{total} / {total} build"
        assert observed["all"]["coverage"][""] == str(total)
        if candidate:
            for id, href in REFS.items():
                card = panel.locator(f'[data-source-ref="{id}"]')
                expect(card).to_contain_text("Chưa nhập Atlas" if language == "vi" else "Not imported into Atlas")
                expect(card.locator("a")).to_have_attribute("href", href)
                expect(card.locator("a")).to_have_attribute("target", "_blank")
                assert {"noopener","noreferrer"} <= set(card.locator("a").get_attribute("rel").split())
                assert card.locator("button").count() == 0
                assert loc(f'#results28 [data-guide="{href}"]').count() == 0
            rae=panel.locator('[data-source-ref="'+R+'"]')
            for s in (("5 mốc riêng","Ascendancy từ cấp 1","không phải ba bộ vũ khí") if language=="vi" else
                      ("five separate stage snapshots","Ascendancy nodes at level 1","not weapon sets")):
                expect(rae).to_contain_text(s)
            noxx=panel.locator('[data-source-ref="'+N+'"]')
            for s in ("165/165","Beast Chant","Set 1","Spellslinger","Comet","Invocation","Sands of Time","Transience","Suspend in Time","DPS","Set 2/3"):
                expect(noxx).to_contain_text(s)
            expect(noxx).to_contain_text("chủ động dùng" if language=="vi" else "manually use the Invocation")
            expect(noxx).to_contain_text("tay chính" if language=="vi" else "main-hand")
            expect(noxx).to_contain_text("Tay phụ" if language=="vi" else "Off-hand")
            expect(noxx).to_contain_text("Set 2/3 trống" if language=="vi" else "Set 2/3 weapon slots are empty")
            assert "Set 2: Sands of Time" not in noxx.inner_text()
            talla=panel.locator('[data-source-ref="'+T+'"]')
            for s in ("154/155/159","Default","DPS"):
                expect(talla).to_contain_text(s)
            expect(talla).to_contain_text("cây 3, ngọc 2, đồ 2" if language=="vi" else "tree 3, skills 2 and equipment 2")
            assert panel.locator("button,[data-share-copy]").count() == 0

        for key,query,refs in [
            ("authorSearch","raegrok",[R]),("titleSearch","Crimson Sovereign",[R]),
            ("noxxAuthor","Noxx",[N]),("noxxTitle","Frostbolt Chronomancer",[N]),
            ("tallaAuthor","TALLA_RELLIK",[T]),("tallaTitle","Entangle Abyssal Lich",[T]),
            ("unrelatedSearch","Poisonburst",[])]:
            search.fill(query)
            capture(key,refs)
            assert observed[key]["coverage"]==observed["all"]["coverage"]
        for key in ("authorSearch","noxxAuthor","tallaAuthor"):
            assert observed[key]["count"].startswith("0 / ")
        search.fill("")
        pick("class127","Witch"); capture("witch",[R,T])
        pick("asc127","Blood Mage"); capture("bloodMage",[R])
        pick("asc127","Abyssal Lich"); capture("abyssalLich",[T])
        pick("source127","moba"); capture("strictProvider",[])
        pick("source127","")
        pick("data127","ready118"); capture("completeOnly",[])
        pick("data127",""); capture("abyssalRestored",[T])
        pick("class127","Sorceress"); capture("sorceress",[N])
        pick("asc127","Chronomancer"); capture("chronomancer",[N])
        pick("class127","Duelist"); capture("duelist",[])
        pick("class127",""); pick("asc127",""); capture("restored",[R,N,T])
        assert observed["restored"]==observed["all"]
        assert not errors and not failures and not posts, (errors, failures, posts)
        return observed
    finally:
        context.close()


if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--live",action="store_true")
    parser.add_argument("--baseline-ref")
    args=parser.parse_args()
    if args.live:
        with urllib.request.urlopen(PUBLIC,timeout=35) as response:
            assert response.geturl()==PUBLIC
            raw=response.read(8_000_001)
            assert len(raw)<=8_000_000
    else:
        raw=(ROOT/"guides28.bin").read_bytes()
    data=json.loads(gzip.decompress(raw))
    print("CATALOGUE",len(data["items"]),hashlib.sha256(raw).hexdigest(),flush=True)
    original=subprocess.check_output(["git","show",args.baseline_ref+":guides28.js"],cwd=ROOT) if args.baseline_ref else None
    handler=functools.partial(Quiet,directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(executable_path=os.environ.get("ATLAS_CHROME") or None)
                try:
                    url=f"http://127.0.0.1:{server.server_port}/"
                    for width in (390,1440):
                        for language in ("vi","en"):
                            print("START",width,language,flush=True)
                            before=verify(browser,url,raw,width,language,original) if original else None
                            after=verify(browser,url,raw,width,language)
                            if before is not None:
                                assert before==after,(width,language,before,after)
                            print("PASS",width,language,after["all"]["count"],after["all"]["coverage"],
                                  "Blood Mage:",after["bloodMage"]["count"],"baseline_equal:",before==after if before else "not tested",flush=True)
                finally:
                    browser.close()
        finally:
            server.shutdown()
