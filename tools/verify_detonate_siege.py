"""Regression checks for Detonate and the Castle War Hotfix 9 notes.

Run against a private checkout using an installed Chromium:
  CHROME_PATH=... python tools/verify_detonate_siege.py
Use --static when browser QA is unavailable; static checks alone do not verify rendering.
"""
import argparse
import gzip
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def contracts():
    skill, guide, index = [(ROOT / f).read_text(encoding="utf8") for f in
                          ("skillguide27.js", "guides28.js", "index.html")]
    # The raw snapshot stays intact; the patch overlay takes precedence at render time.
    snap = json.JSONDecoder().raw_decode(skill.partition("const G27=")[2])[0]
    assert "all of your placed Traps" in snap["effects"]["Detonate"]
    assert "patch?.detail??G27.effects[r.name]" in skill
    patch = skill.partition("const patch101Skills={")[2].partition("function source(")[0]
    det = patch.partition("'Detonate':{")[2].partition("\n },")[0]
    for value in ("điểm ngắm", "Stealth", "Darkness", "Ambushing", "placement order", "rearmed traps", "large radius", "spell"):
        assert value in det, value
    assert "Detonate Dead" not in patch
    original = json.loads(gzip.open(ROOT / "skills26.bin").read())
    assert sum(r.get("name") == "Detonate" and r.get("type") == "Skill" for r in original) == 1
    for f in ("skillguide27.js?v=164.2", "skills26.js?v=160.1", "guides28.js?v=158.1"):
        assert f in index
    rows = [json.loads(line.strip().removesuffix(",")) for line in guide.splitlines()
            if line.strip().startswith('["siege-units-hf9",')]
    assert len(rows) == 1
    _, _, _, vi, en = rows[0]
    for text in (vi, en):
        for word in ("Execratus Poleaxe", "80%", "100%", "Bloodbound Archer", "Siphoning Shot"):
            assert word in text
    assert "mọi đơn vị địch đứng thẳng hàng" in vi and "every enemy unit lined up" in en
    for v in ("not a change to player revivals", "Reattempt Battle", "unlimited revivals", "tier 15 or above",
              "https://pathofexile2.com/community/post/36526", '"hotfix8","hotfix9","factionevent"'):
        assert v in guide, v
    print("PASS contracts: untouched raw records, exact skill, targeted notes/tags, source and adjacent rules")


def check_ui(browser, url, width, language):
    from playwright.sync_api import expect
    with browser.new_context(viewport={"width": width, "height": 850}, is_mobile=width < 600,
                             has_touch=width < 600) as ctx:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(url + "#skills", wait_until="domcontentloaded")
        page.locator("#skClass button").first.click(timeout=45000)
        page.locator("#buildLang17").select_option(language)
        page.locator("#skClass button").first.click()
        page.locator("#skSearch").fill("Detonate")
        page.locator("#skList button").filter(has=page.get_by_text("Detonate", exact=True)).first.click()
        detail = page.locator('#skDetail [data-guide-skill="Detonate"]')
        expect(detail.locator("[data-skill-patch]")).to_contain_text("điểm ngắm" if language == "vi" else "chosen point")
        expect(page.locator('#skDetail .skField').filter(has_text="Thuộc tính kỹ năng" if language == "vi" else "Skill tags")).to_contain_text("Phép" if language == "vi" else "Spell")
        detail.locator(".skgSource summary").click()
        expect(detail.locator(".skgTooltip")).to_contain_text("Traps outside it are not selected")
        expect(detail.locator(".skgTooltip")).not_to_contain_text("all of your placed Traps")
        page.locator("#skSearch").fill("Detonate Dead")
        expect(page.locator('#skDetail [data-guide-skill="Detonate Dead"]')).to_be_visible()
        expect(page.locator("#skDetail [data-skill-patch]")).to_have_count(0)
        page.locator('[data-view="endgame"]').click()
        page.locator('#endgame .routeNav124 [data-step="4"]').click()
        step = page.locator('#endgame [data-task131="siege-units-hf9"]')
        expect(step).to_be_visible()
        for word in ("Execratus Poleaxe", "80%", "100%", "Bloodbound Archer", "Siphoning Shot",
                     "người chơi" if language == "vi" else "player revivals"):
            expect(step).to_contain_text(word)
        expect(page.locator('#endgame [data-task131="g"]')).to_contain_text("Reattempt Battle")
        expect(page.locator('#endgame [data-task131="sevira-fight"]')).to_contain_text("không giới hạn" if language == "vi" else "unlimited")
        page.locator("#endgame .taskSources131 summary").click()
        expect(page.locator('#endgame .taskSources131 a[href$="/36526"]')).to_be_visible()
        expect(page.locator('#endgame .taskSources131 a[href$="/35082"]')).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), (width, language, "overflow")
        assert not errors, errors
        print(f"PASS rendered #skills and #endgame {width}px {language}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--static", action="store_true")
    parser.add_argument("--url", help="Existing isolated checkout server; never a live app DB.")
    args = parser.parse_args()
    contracts()
    if not args.static:
        from contextlib import nullcontext
        from playwright.sync_api import sync_playwright
        from verify_patch101_skills import serve
        with (nullcontext(args.url.rstrip("/") + "/") if args.url else serve()) as url, sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.getenv("CHROME_PATH"))
            try:
                for w in (1440, 390):
                    for lang in ("vi", "en"):
                        check_ui(browser, url, w, lang)
            finally:
                browser.close()
