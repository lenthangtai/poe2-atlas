"""Browser regression: python tools/verify_patch101_skills.py [--live-baseline].
With Playwright/Chromium installed, uses the real #skills entrypoint. CHROME_PATH is optional.
"""
import argparse
import functools
import os
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote

from playwright.sync_api import expect, sync_playwright


@contextmanager
def serve():
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def translate_path(self, path):
            path = path.removeprefix("/poe2-atlas")
            return super().translate_path(path)

    root = Path(__file__).resolve().parents[1]
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/poe2-atlas/"
    finally:
        server.shutdown()
        thread.join()
        server.server_close()


def check(browser, url, width, baseline=False):
    options = {}
    if url.startswith("https://") and os.environ.get("HTTPS_PROXY"):
        proxy = urlsplit(os.environ["HTTPS_PROXY"])
        config = {"server": f"{proxy.scheme}://{proxy.hostname}:{proxy.port or 80}"}
        if proxy.username:
            config.update(username=unquote(proxy.username), password=unquote(proxy.password or ""))
        options["proxy"] = config
    ctx = browser.new_context(**options, viewport={"width": width, "height": 850}, is_mobile=width < 600,
                              has_touch=width < 600)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    try:
        page.goto(url + "#skills", wait_until="domcontentloaded", timeout=60000)
        page.locator("#skClass button").first.click(timeout=45000)
        for language in ("vi", "en"):
            page.locator("#buildLang17").select_option(language)
            for skill in ("Concussive Trap", "Contagion", "Essence Drain", "Contagion"):
                page.locator("#skSearch").fill(skill)
                guide = page.locator("#skDetail .skg27")
                expect(guide).to_have_attribute("data-guide-skill", skill)
                summary = guide.locator(".skgSource")
                if summary.get_attribute("open") is None:
                    summary.locator("summary").click()
                body = summary.locator(".skgTooltip")
                expect(body).to_be_visible()
                note = guide.locator("[data-skill-patch]")
                if skill == "Essence Drain":
                    expect(note).to_have_count(0)
                    expect(summary.locator("summary")).to_contain_text("tooltip")
                    continue
                trap = skill == "Concussive Trap"
                old = "cone of embers" if trap else "one target in range"
                if baseline:
                    expect(body).to_contain_text(old)
                    expect(note).to_have_count(0)
                    continue
                expect(note).to_have_count(1)
                expect(note).to_be_visible()
                expect(body).not_to_contain_text(old)
                expect(summary.locator("summary")).to_contain_text("1.0.1")
                expect(guide.locator('a[href*="/community/post/24252"]').first).to_have_attribute("rel", "noopener noreferrer")
                phrases = (["explosive projectiles", "at that target", "previous damage and ignited ground",
                            "frozen target", "gas clouds"] if trap else
                           ["Each poison", "3–5", "1–20", "death while affected", "all eligible targets", "corpse"])
                for phrase in phrases:
                    expect(body).to_contain_text(phrase)
                expect(note).to_contain_text(("đang bốc cháy" if trap else "chỉ áp dụng cho Poison") if language=="vi"
                                             else ("an ignited enemy" if trap else "specific to poison"))
                if not trap:
                    expect(guide.locator(".skgCombo").filter(has_text="Essence Drain")).to_have_count(1)
        assert not errors, errors
        print(f"{'public pre-fix' if baseline else ('deployed' if url.startswith('https://') else 'staged')} at {width}px: PASS (VI+EN, detail disclosure, return navigation)", flush=True)
    finally:
        ctx.close()


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("--live-baseline", action="store_true",
                      help="Also reproduce the old UI on GitHub Pages (before deploying this fix)")
    args.add_argument("--deployed", action="store_true", help="Check the new version on GitHub Pages after publication")
    args = args.parse_args()
    if args.live_baseline and args.deployed:
        raise SystemExit("Choose pre-fix or post-fix checks for the live site, not both.")
    with serve() as local, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME_PATH"), args=["--disable-dev-shm-usage"])
        try:
            if args.live_baseline:
                for width in (1365, 390):
                    check(browser, "https://lenthangtai.github.io/poe2-atlas/", width, baseline=True)
            for width in (1365, 390):
                check(browser, local, width)
            if args.deployed:
                for width in (1365, 390):
                    check(browser, "https://lenthangtai.github.io/poe2-atlas/", width)
        finally:
            browser.close()
