"""UI regression for link-only author references, without publishing or importing.
Run: ATLAS_CHROME=/path/to/chromium python tools/verify_external_reference.py
With --live, use the current public catalogue read-only for the disposable browser.
With --baseline-ref REV, compare existing filtered result rows and counters against REV.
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
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = "https://lenthangtai.github.io/poe2-atlas/guides28.bin"
AUTHOR = "https://raegrok.com/guides/poe2-exsanguinate-blood-mage/"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(browser, url, raw, width, language, original=None):
    context = browser.new_context(viewport={"width": width, "height": 844}, has_touch=width < 600)
    page = context.new_page()
    page.set_default_timeout(20000)
    errors, failures, posts = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: failures.append((response.status, response.url)) if response.status >= 400 else None)
    page.on("request", lambda request: posts.append(request.url) if request.method == "POST" else None)
    # Keep the public snapshot out of the source tree. The real page renders its
    # actual compressed payload through the normal Pages fetch/runtime.
    page.route("**/guides28.bin*", lambda route: route.fulfill(body=raw, content_type="application/octet-stream"))
    if original is not None:
        page.route("**/guides28.js*", lambda route: route.fulfill(body=original, content_type="application/javascript"))
    try:
        page.goto(url + "#guides", wait_until="domcontentloaded")
        loc = page.locator
        loc("#buildLang17").select_option(language)
        expect(loc("#count28")).to_be_visible()
        search = loc("#guides input[type=search]").first
        panel = loc("#externalSourceRefs28")
        candidate = original is None
        observations = {}

        def capture(key, show):
            if candidate:
                if show:
                    expect(panel).to_be_visible()
                    expect(panel).to_contain_text("RÆGROK")
                else:
                    expect(panel).to_be_hidden()
            else:
                expect(panel).to_have_count(0)
            observations[key] = {
                "count": loc("#count28").inner_text(),
                "coverage": loc("#guides [data-coverage]").evaluate_all(
                    "els=>Object.fromEntries(els.map(x=>[x.dataset.coverage,x.textContent.split('·').at(-1).trim()]))"
                ),
                "rows": loc("#results28 [data-guide]").evaluate_all("els=>els.map(x=>x.dataset.guide)")
            }
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), (key, width, language)

        def pick(filter_name, value):
            loc(f'[data-tabs="{filter_name}"] [data-value="{value}"]').click()
            expect(loc(f'[data-tabs="{filter_name}"] [data-value="{value}"]')).to_have_attribute("aria-pressed", "true")

        capture("all", True)
        total = len(json.loads(gzip.decompress(raw))["items"])
        assert observations["all"]["count"] == f"{total} / {total} build"
        assert observations["all"]["coverage"][""] == str(total)
        if candidate:
            expect(panel).to_contain_text("Chưa nhập Atlas" if language == "vi" else "Not imported into Atlas")
            expect(panel).to_contain_text("5 mốc riêng" if language == "vi" else "five separate stage snapshots")
            expect(panel).to_contain_text("Ascendancy từ cấp 1" if language == "vi" else "Ascendancy nodes at level 1")
            expect(panel).to_contain_text("không phải ba bộ vũ khí" if language == "vi" else "not weapon sets")
            expect(panel.locator("a")).to_have_count(1)
            expect(panel.locator("a")).to_have_attribute("href", AUTHOR)
            expect(panel.locator("a")).to_have_attribute("target", "_blank")
            assert "noopener" in panel.locator("a").get_attribute("rel")
            assert "noreferrer" in panel.locator("a").get_attribute("rel")
            assert panel.locator("button").count() == 0
            assert loc(f'#results28 [data-guide="{AUTHOR}"]').count() == 0
            assert panel.evaluate("(el)=>el.getBoundingClientRect().width>0 && el.scrollWidth<=el.clientWidth+1")

        search.fill("raegrok")
        capture("authorSearch", True)
        assert observations["authorSearch"]["count"].startswith("0 / ")
        assert observations["authorSearch"]["coverage"] == observations["all"]["coverage"]
        search.fill("Crimson Sovereign")
        capture("titleSearch", True)
        search.fill("Poisonburst")
        capture("unrelatedSearch", False)
        search.fill("")
        pick("class127", "Witch")
        capture("witch", True)
        pick("asc127", "Blood Mage")
        capture("bloodMage", True)
        pick("source127", "moba")
        capture("strictProvider", False)
        pick("source127", "")
        pick("data127", "ready118")
        capture("completeOnly", False)
        pick("data127", "")
        capture("bloodMageRestored", True)
        pick("class127", "Duelist")
        capture("duelist", False)
        pick("class127", "")
        pick("asc127", "")
        capture("restored", True)
        assert observations["restored"] == observations["all"]
        assert not errors and not failures and not posts, (errors, failures, posts)
        return observations
    finally:
        context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--baseline-ref")
    args = parser.parse_args()
    if args.live:
        with urllib.request.urlopen(PUBLIC, timeout=35) as response:
            assert response.geturl() == PUBLIC
            raw = response.read(8_000_001)
            assert len(raw) <= 8_000_000
    else:
        raw = (ROOT / "guides28.bin").read_bytes()
    snapshot = json.loads(gzip.decompress(raw))
    print("CATALOGUE", len(snapshot["items"]), hashlib.sha256(raw).hexdigest(), flush=True)
    original = subprocess.check_output(["git", "show", args.baseline_ref + ":guides28.js"], cwd=ROOT) if args.baseline_ref else None
    handler = functools.partial(Quiet, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get("ATLAS_CHROME") or None)
                try:
                    url = f"http://127.0.0.1:{server.server_port}/"
                    for width in (390, 1440):
                        for language in ("vi", "en"):
                            print("START", width, language, flush=True)
                            before = verify(browser, url, raw, width, language, original) if original else None
                            after = verify(browser, url, raw, width, language)
                            if before is not None:
                                assert before == after, (width, language, before, after)
                            print("PASS", width, language, after["all"]["count"], after["all"]["coverage"],
                                  "Blood Mage:", after["bloodMage"]["count"], "baseline_equal:", before == after if before else "not tested", flush=True)
                finally:
                    browser.close()
        finally:
            server.shutdown()
