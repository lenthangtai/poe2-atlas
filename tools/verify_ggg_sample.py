"""Local isolated UI test. Requires Playwright for Python and a Chromium executable."""
import functools
import json
import os
from pathlib import Path
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def snapshot(page):
    return page.evaluate("""()=>({draft:gather(),storage:{...localStorage},session:{...sessionStorage}})""")

def exercise(browser, base, width, height):
    context = browser.new_context(viewport={"width": width, "height": height}, accept_downloads=True)
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    page = context.new_page()
    try:
        page.goto(base, wait_until="domcontentloaded")
        if width == 390:
            menu = page.locator("#menu29")
            expect(menu).to_be_visible()
            menu.click()
            expect(menu).to_have_attribute("aria-expanded", "true")
        page.locator('button[data-view="build"]').click()
        body, status, demo = map(page.locator, ["#gggPreviewBody", "#gggPreviewStatus", "#gggPreviewDemo"])
        page.wait_for_function("typeof gather==='function' && typeof dbtree!=='undefined' && !!dbtree?.classes")
        # Nonempty saved state catches regressions that an empty storage snapshot cannot.
        page.locator("#buildTitle").fill("Previously saved synthetic build")
        page.locator("#saveBuild").click()
        # Saving writes browser storage before the UI assigns build.id and refreshes
        # the saved-build selector. Capture a baseline only after that Save has settled.
        page.wait_for_function("""() => build.id != null &&
          document.querySelector('#savedBuild').value === String(build.id) &&
          JSON.parse(localStorage.getItem('poe2-atlas-v1:builds') || '[]')
            .some(b => b.id === build.id && b.title === 'Previously saved synthetic build')""")
        page.locator("#buildTitle").fill("Disposable Atlas QA")
        for lang, label, heading, notice in [
            ("vi","Thử tệp .build mẫu","Ví dụ cấu trúc .build","không phải build khuyến nghị"),
            ("en","Try sample .build","Example .build structure","not a recommended or game-tested build"),
        ]:
            page.locator("#buildLang17").select_option(lang)
            expect(demo).to_have_text(label)
            expect(page.locator("#gggPreviewHint")).to_contain_text("Documents › My Games › Path of Exile 2 › BuildPlanner")
            before = snapshot(page)
            demo.click()
            expect(status).to_contain_text(notice)
            expect(body.locator("h3")).to_have_text(heading)
            assert body.locator(".ggg-id").all_text_contents() == [
                "strength89","Metadata/Items/Gems/SkillGemEarthquake",
                "Metadata/Items/Gems/SupportGemFastForward","Weapon1"]
            assert body.locator("details").count() == 3 and body.locator(".ggg-count").inner_text().count("1") == 4
            assert body.locator(".ggg-record .ggg-field").filter(has_text="weapon_set").count() == 0
            assert page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 2
            assert snapshot(page) == before
            page.locator("#gggPreviewClose").click()
            expect(demo).to_be_focused()
            assert snapshot(page) == before
        # A real private input (invented here), never a native or third-party fixture from the user.
        demo.click()
        with page.expect_file_chooser() as chooser:
            page.locator("#gggPreviewPick").click()
        chooser.value.set_files({"name":"local.build","mimeType":"application/json",
                                 "buffer":json.dumps({"name":"Test local path","passives":["example_read_only"]}).encode()})
        expect(body.locator("h3")).to_have_text("Test local path")
        expect(status).not_to_contain_text("sample")
        page.locator("#gggPreviewClose").click()
        expect(page.locator("#gggPreviewPick")).to_be_focused()
        assert snapshot(page) == before
        # Optional: save the public GGG "Titan Warrior" documentation example as a
        # local .build file, then pass that disposable path in ATLAS_GGG_DOC_EXAMPLE.
        # Do not use private builds for this test. No fixture is fetched or redistributed.
        fixture = os.environ.get("ATLAS_GGG_DOC_EXAMPLE")
        if fixture:
            with page.expect_file_chooser() as picker:
                page.locator("#gggPreviewPick").click()
            picker.value.set_files(fixture)
            expect(body.locator("h3")).to_have_text("Titan Warrior")
            expect(body.locator(".ggg-count")).to_contain_text("34 passives")
            expect(body.locator(".ggg-count")).to_contain_text("4 skills")
            expect(body.locator(".ggg-count")).to_contain_text("8 supports")
            expect(body.locator(".ggg-count")).to_contain_text("9 equipment hints")
            expect(body.locator(".ggg-id")).to_have_count(55)
            expect(body).to_contain_text("Grinding Gear Games")
            page.locator("#gggPreviewClose").click()
            expect(page.locator("#gggPreviewPick")).to_be_focused()
            assert snapshot(page) == before
            print(f"{width}x{height}: on-disk documented Titan Warrior .build = 34/4/8/9, saved build and dirty draft unchanged.")
        # Confirm the independent Atlas import can still preview an export and cancel without a save.
        with page.expect_download() as exported:
            page.locator("#exportBuild").click()
        backup = json.loads(Path(exported.value.path()).read_text(encoding="utf-8"))
        assert backup["title"] == "Disposable Atlas QA" and backup["atlasBackupVersion"] == 1
        before_backup = snapshot(page)
        with page.expect_file_chooser() as picker:
            page.locator("#atlasBackupPick").click()
        picker.value.set_files({"name":"atlas.json","mimeType":"application/json","buffer":json.dumps(backup).encode()})
        expect(page.locator("#atlasBackupOpen")).to_be_visible()
        expect(page.locator("#atlasBackupPreview")).to_contain_text("Disposable Atlas QA")
        expect(page.locator("#gggPreviewPanel")).to_be_hidden()
        page.locator("#atlasBackupCancel").click()
        assert snapshot(page) == before_backup
        print(f"{width}×{height}: passed VI/EN, 1/1/1/1, no inferred scope, real .build, backup, storage/draft and overflow.")
    finally:
        context.close()

if __name__ == "__main__":
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or shutil.which("chromium"))
        for viewport in [(1366,900),(390,844)]:
            exercise(browser, f"http://127.0.0.1:{server.server_port}/", *viewport)
        browser.close()
        server.shutdown()
